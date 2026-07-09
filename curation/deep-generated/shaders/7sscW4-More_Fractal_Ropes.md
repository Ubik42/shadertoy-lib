# More Fractal Ropes

```yaml
id: 7sscW4
name: More Fractal Ropes
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/7sscW4
local_folder: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes
thumbnail: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_fractal_rope_fold_cubemap_reflection_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一团高反射、金属/陶瓷质感的分形绳索。大量白色、蓝色、棕色弯曲条带交织，像管线、肌腱、缆绳或抽象雕塑。它不是普通圆柱阵列，而是通过反复折叠和旋转坐标，把同一个距离函数递归成复杂绳状结构。

这个案例的亮点是把 Art of Code 风格的 raymarch 模板和一个短小的 folding distance function 结合起来。几何本身由 `GetDist` 中的 abs mirror、旋转、偏移和尺度递减生成；材质则主要靠 cubemap 反射和 palette 调色，因此画面显得像抛光材质。

它适合放在“分形绳索与反射材质”章节。学习重点是折叠如何制造复杂形体，以及 cubemap 如何让抽象几何迅速变得有材质。

依赖输入：`iChannel0` 是 cubemap，用于反射采样。

## 代码理解

Common 里提供几个工具：`pal` 是 IQ 风格余弦调色板，`thc/ths` 是 tanh 压缩的 cos/sin，`h21` 是 hash。这份 shader 实际主线主要用到 `pal`。

`GetDist(vec3 p)` 是几何核心。它取 `p.xz` 作为截面：

```glsl
vec2 uv = p.xz;
uv.x = abs(uv.x);
float th = 0.4 * p.y - 0.6 * time;
float n = 9.;
float m = 1.8;
```

`uv.x = abs(uv.x)` 先做左右镜像。循环 9 次，每次把 uv 向一个方向偏移、按 y 和时间旋转、再镜像：

```glsl
uv -= m * q;
th += 0.5 * p.y + 0.05 * time;
uv = Rot(th) * uv;
uv.x = abs(uv.x);
m *= 0.05 * cos(8. * length(uv)) + 0.55;
```

这是一种迭代 folding：每轮把空间折回一侧，再旋转和缩小尺度。`m` 决定下一轮偏移尺度，并被 `cos(8*length(uv))` 轻微调制，因此绳索半径和间距会产生波纹。

最终距离是：

```glsl
float d = length(uv) - 2. * m;
return 0.5 * d;
```

也就是到当前折叠后圆形截面的距离。乘 0.5 让 raymarch 更保守。

Raymarch、normal 和 camera 都是标准模板：`RayMarch` 累加 `GetDist`，`GetNormal` 三轴差分，`GetRayDir` 根据相机位置和目标生成射线。相机当前固定在半径 5.5 的位置，y 随时间上升，目标也随 y 上升，因此画面像沿绳索结构向上移动。

材质命中后先做 diffuse：

```glsl
float dif = max(dot(n, normalize(vec3(1,2,3))), 0.);
col = vec3(dif*difPower + ambient);
```

然后用反射方向采样 cubemap：

```glsl
vec3 r = reflect(rd, n);
col *= texture(iChannel0, r).rgb;
col *= 1. + r.y;
col *= pal(r.y, e, e, e, 0.35 * vec3(0.,0.33,0.66));
```

抽象绳索之所以显得像金属或玻璃，很大程度来自 cubemap 反射和 `r.y` 调色，而不是复杂 BRDF。

## 重写简介

一个分形绳索 raymarch shader。它在 xz 截面上反复执行 abs mirror、旋转、偏移和尺度递减，把简单圆形距离迭代成多股交织绳索；命中后用差分法线、简单漫反射、cubemap 反射和余弦调色板生成高反射材质。几何复杂度来自 folding，材质复杂度来自环境反射。

在学习地图里，它是“折叠形体 + 反射材质”的案例。它说明抽象分形不一定要靠颜色花哨，给它稳定法线和 cubemap 后就会具备雕塑质感。

## 教学拆解

建议按六步读：

1. 先读 `uv = p.xz`，确认几何主要在截面空间生成。
2. 再读 `uv.x=abs(uv.x)`，理解镜像 folding。
3. 再读循环里的 `uv -= m*q` 和 `Rot(th)`，理解绳索为何弯曲交织。
4. 再读 `m *= ...`，理解尺度递减和波纹调制。
5. 再读 `length(uv)-2*m`，理解折叠后仍然是圆形截面距离。
6. 最后读 cubemap 采样，理解材质感和几何感的分工。

练习时可以把循环次数从 9 改成 1、3、6，观察复杂度增长；也可以把 `texture(iChannel0,r)` 改成纯色，比较 cubemap 对材质的贡献。

## 可复用技巧

- 复杂绳索可以由 2D 截面 folding 生成，不一定要扫掠曲线。
- `abs` 镜像加旋转是构造 kaleidoscopic/fractal 结构的基本积木。
- 对不严格距离函数乘小于 1 的系数能提高 raymarch 稳定性。
- 抽象几何加 cubemap 反射能快速获得金属/玻璃质感。
- Common pass 适合放调色板、hash、数学工具，主 pass 更清晰。

## 局限

- 几何没有真实绳股拓扑，只是折叠距离场形成的视觉绳索。
- cubemap 决定了很多质感，换环境贴图会明显改变画面。
- 没有阴影、AO 或多次反射，结构层次主要靠法线和反射。
- `MAX_STEPS=400` 对复杂折叠较重，低端设备可能需要降步数。

## 二次复查记录

这条应放在“截面 folding 生成绳索”的章节。几何主体几乎都发生在 `p.xz` 截面中：`uv.x=abs(uv.x)` 做镜像折叠，循环内先按尺度 `m` 平移，再按 `p.y` 和时间旋转，然后再次镜像。多轮之后，一个简单圆形截面被折成多股互相缠绕的绳索视觉。

`m *= 0.05*cos(8*length(uv))+0.55` 是尺度递减和波纹调制的关键。它让每轮偏移半径不是固定衰减，而是随当前折叠坐标轻微起伏，绳索粗细和间距因此更有节奏。最终 `length(uv)-2*m` 仍然是折叠后圆截面的距离，乘 `0.5` 让 march 更保守。

材质成立很大一部分来自 cubemap。命中后只做简单 diffuse，再用反射方向 `r=reflect(rd,n)` 采样 `iChannel0`，并用 `pal(r.y,...)` 加色。教学时可以把 cubemap 关掉看纯几何，再打开反射，理解抽象折叠形体如何靠环境反射变成抛光雕塑。

## 质量审计记录

- 分类确认：应归入空间折叠/分形绳索/反射材质章节。它不是真实绳股拓扑，而是截面 folding 形成的绳索视觉。
- 技术可信度：已有分析准确覆盖 xz 截面、abs 镜像、旋转/偏移循环、尺度调制、保守距离和 cubemap 反射调色。需要提示 cubemap 对材质观感占比很高。
- 学习价值：适合讲“复杂雕塑可以来自低维截面折叠”。读者能通过循环次数和反射开关理解形体复杂度与材质完成度。
- 对照关系：可与 Möbius balls、KIFS、Neon Tunnel 和严格 SDF rope/curve sweep 对照；本例代表分形折叠绳索视觉。
