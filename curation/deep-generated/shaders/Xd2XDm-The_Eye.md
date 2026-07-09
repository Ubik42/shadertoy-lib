# The Eye

```yaml
id: Xd2XDm
name: The Eye
author: srtuss
source_url: https://www.shadertoy.com/view/Xd2XDm
local_folder: assets/love-top-1000/000127-Xd2XDm-The_Eye
thumbnail: assets/love-top-1000/000127-Xd2XDm-The_Eye/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_polar_box_motion_blur_eye_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个复古迷幻的“眼睛/隧道”图案：中心黑洞被一圈圈放射状白色矩形围住，外围还有不断旋转和模糊的重复块。它不是写实眼球，也没有生物材质；“眼”的感觉来自极坐标圆环、径向分段、暗中心和运动模糊。

这个 shader 的亮点是纯 2D 程序图案，但动态很强。它用极坐标把屏幕变成 `(angle, radius)`，再用 triangle wave 同时切角度和半径，得到一圈圈盒状/窗格状重复；随后做 20 次时间抖动采样形成 motion blur，再用 RGB 三通道稍微错位采样，得到复古色散。

它适合放在“极坐标图案与时间采样模糊”章节，而不是写实眼睛或角色章节。

它没有外部媒体依赖。

## 代码理解

基础波形是 `tri(float x, float s)`：

```glsl
return (abs(fract(x / s) - 0.5) - 0.25) * s;
```

它把输入坐标折成三角波，适合做周期条纹。`pix(vec2 p, float t, float s)` 先根据时间更新种子，再把点转极坐标：

```glsl
vec2 pol = vec2(atan(p.y, p.x), length(p));
float id = floor(pol.y * 2.0 * scl);
```

`id` 是径向 ring 编号。每个 ring 用 hash 决定角速度、角向重复数量和条纹厚度：

```glsl
pol.x += t * (hash(id + s) * 2.0 - 1.0) * 0.4;
float si = hash(id + s * 2.0);
float rp = floor(hash(id + s * 4.0) * 5.0 + 4.0);
```

真正的图案距离由两个方向取最大值：角向 triangle wave 负责放射扇区，径向 triangle wave 负责圆环格线：

```glsl
v = (abs(tri(pol.x, pi2 / rp)) - si * 0.1) * pol.y;
v = max(v, abs(tri(pol.y, 1.0 / scl)) - (1.0 - si) * 0.11);
v = smoothstep(0.01, 0.0, v);
```

`* pol.y` 让角向线宽随半径变化，否则靠中心角度线会过密。`smoothstep` 把距离转成白色块。

`pix2` 叠了三层：

```glsl
pix(p,t,s) - pix(p,t,s+8) + pix(p*0.1,t,s+80)*0.2
```

第一层是主图案，第二层做差挖掉一部分，第三层低频大结构让画面不只是一圈硬格子。

`blur(vec2 p)` 是运动模糊。它循环 20 次，用 hash2 对时间做微小随机抖动：

```glsl
ite += pix2(p, globaltime * 3.0 + (hash2(p + float(i)) - 0.5).x * tc, 5.0);
ite /= 20.0;
```

这不是屏幕后处理读取历史帧，而是在单帧内多次评估不同时间相位，近似 temporal blur。随后加一个随时间指数衰减的闪白脉冲：

```glsl
ite += exp(fract(globaltime * 0.25 * 6.0) * -40.0) * 2.0;
```

主函数还做了三件风格化：屏幕整体随机抖动；RGB 三通道从略微不同位置采样 `blur`，形成色差；最后用不同 gamma、径向衰减和 sRGB gamma 让中心亮块更像复古发光图案。

## 重写简介

一个极坐标重复盒子加时间采样模糊的 2D shader。它把屏幕坐标转成角度和半径，用 triangle wave 在角向和径向切出矩形环格；每个 ring 的旋转速度、重复数和宽度由 hash 决定；20 次时间抖动采样形成 motion blur，再加 RGB 位置错采、闪白脉冲和径向衰减，得到迷幻眼状 tunnel 图案。

在学习地图里，它是“极坐标图案如何做动态”的案例。它说明强烈运动感不一定需要 3D，相位、ring id、hash 和时间多采样就足够。

## 教学拆解

建议按五步读：

1. 先读 `tri`，理解周期三角波如何生成条纹。
2. 再读 `pol = vec2(atan,length)`，理解眼状图案来自极坐标。
3. 再读 `id = floor(radius*scl)`，理解每个圆环如何获得独立随机参数。
4. 再读 `max(angular, radial)`，理解矩形/窗格是两组条纹交集。
5. 最后读 `blur` 和 RGB 错位采样，理解运动模糊和复古色散。

练习时可以把 `blur` 循环从 20 改成 1，只看清晰图案；再逐渐增加次数，观察运动模糊如何让硬边变成拖影。

## 可复用技巧

- 极坐标适合制作眼睛、隧道、雷达、唱片、虫洞等径向图案。
- ring id 加 hash 可以让每圈拥有独立速度和重复数。
- `max(角向距离, 径向距离)` 能得到盒状环格，而不是单纯射线或圆环。
- 单帧多次评估不同时间相位，可以近似 motion blur。
- RGB 通道错位采样是低成本复古色散。

## 局限

- 它是 2D 图案，不是写实眼球材质或虹膜结构。
- 20 次 blur 采样会提高成本，移动端需要降低次数。
- 图案完全由 hash 控制，局部形状难以像手工设计那样精确。
- 高亮脉冲和 gamma 很强，长时间观看可能显得闪烁。

## 二次复查记录

这个条目应放在“极坐标图案与时间采样”章节。它不是眼球渲染，而是把屏幕坐标转成角度和半径后，用 triangle wave 在两个方向切格子，再通过中心暗洞和运动模糊让人读成“眼/隧道”。教学中要先纠正视觉命名和技术实现的差异。

`id = floor(pol.y * 2.0 * scl)` 是关键。每个半径 ring 有独立 hash 参数，所以角速度、重复数、厚度都能不同；这比全局统一旋转更有生命力。很多雷达、唱片、虫洞、UI 环形扫描都可以复用这个 ring-id 思路。

`blur` 不是后处理历史帧，而是单帧内对同一个图案用 20 个抖动时间相位重复求值。这个做法很适合 Shadertoy：没有 history buffer 也能得到 temporal smear，但成本线性增加。手册里可以把它和真正 feedback motion blur 区分开。

## 质量审计记录

审计结论：这是极坐标 ring-id 图案和单帧时间采样 motion blur 的案例，应放在 material.postprocess-color / polar procedural motion blur 节点。它不是写实眼睛，而是用放射环格、暗中心、RGB 色散和 temporal smear 让观众读成“眼/隧道”。

教学拆解应按四个信号讲：`tri()` 生成周期三角波条纹；`pol=(atan,length)` 把屏幕变成角度/半径空间；`id=floor(radius*scl)` 为每个 ring 分配独立 hash 参数，控制旋转速度、角向重复数和厚度；`max(angular, radial)` 组合角向和径向距离，形成矩形窗格。`blur()` 不是读历史帧，而是在当前帧内对不同时间相位重复求值 20 次，再配合 RGB 位置错采和闪白脉冲完成复古动感。

质量边界：20 次重评估成本线性增加，图案也不具备生物虹膜语义。手册中应把它归入极坐标动态图案和 temporal supersampling，而不是角色/眼球材质。
