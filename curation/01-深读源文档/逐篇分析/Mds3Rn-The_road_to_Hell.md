# The road to Hell

```yaml
id: Mds3Rn
name: The road to Hell
author: rez
source_url: https://www.shadertoy.com/view/Mds3Rn
local_folder: assets/love-top-1000/000131-Mds3Rn-The_road_to_Hell
thumbnail: assets/love-top-1000/000131-Mds3Rn-The_road_to_Hell/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_periodic_boolean_tube_tunnel_deep
```

## 简介

一个周期 tube/hole 布尔隧道 shader。它用 `mod` 在不同坐标平面上重复圆形距离场，生成 tunnel、hole、tube、bubble 等基础结构，再用 `min/max/mix` 和符号翻转做并集、交集和裁切；相机沿 z 前进并旋转，固定步数 march 后用近似法线和距离调色，形成 64k intro 风格的地狱道路。

在学习地图里，它是“布尔组合如何堆出复杂隧道”的案例。它说明早期 demoscene shader 常靠周期 primitive 干涉，而不是大段噪声或贴图。

## 视觉理解

画面是一条高速穿行的异形隧道，里面充满重复管道、孔洞、球泡和鳞片状表面。颜色偏金黄、黑绿和粉灰，带明显 demoscene/64k intro 风格。它不是自然洞穴，而是由很多周期 tube 和 sphere 距离函数做布尔组合得到的程序机械/地狱通道。

这个案例的亮点是实现非常直接：`draw_scene` 里没有复杂噪声，也没有贴图，只有 `mod` 周期重复、圆形距离和 `min/max/mix` 布尔运算。作者把 tube、hole、bubble 等多个周期结构互相相交/相减，得到看似复杂的隧道。

它适合放在“周期距离场与布尔隧道”章节。学习重点是如何用少量重复 primitives 做出 64k intro 式高密度画面。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

基础相机从屏幕坐标得到 ray：

```glsl
vec3 dir = normalize(vec3(p*vec2(1.77,1.0),1.0));
dir.zx = rotate(dir.zx,-PI*speed*0.25);
dir.xy = rotate(dir.xy,-speed*0.5);
vec3 ray = vec3(ground_x,ground_y,ground_z-speed*2.5);
```

相机沿 z 方向前进，同时 ray 做 y/z 与 x/y 旋转，制造坠入隧道的旋转感。

`draw_scene(vec3 p)` 中每个结构都是周期距离。比如 `tunnel1`：

```glsl
float tunnel1 = length(mod(p.xy,tunnel1_p)-tunnel1_p*0.5)-tunnel1_w;
```

这表示 xy 平面上以 `tunnel1_p` 为周期重复的圆形管结构。`tunnel2` 类似，但半径随 y 和 z 的 cosine 波动：

```glsl
tunnel2_w = tunnel2_p*0.2125
          + tunnel2_p*0.0125*cos(PI*p.y*8.0)
          + tunnel2_p*0.0125*cos(PI*p.z*8.0);
```

`hole1/hole2/hole3` 分别在 xz、yz、xy 平面上生成不同周期和半径的孔洞。`tube` 是更细的周期管，半径随 z 高频震荡；`bubble` 是很小的周期泡状结构。

最终布尔组合集中在一行：

```glsl
return max(
    min(min(-tunnel1, mix(tunnel2,-bubble,0.375)),
        max(min(-hole1,hole2),-hole3)),
    -tube);
```

这里 `min` 倾向并集，`max` 倾向交集/裁切，负号把内外翻转。虽然可读性压缩，但可以理解为：用两个大 tunnel 定义主结构，用 hole 系列挖穿和裁切，再用 `-tube` 限制/叠入细管。复杂感主要来自多个不同周期结构相互干涉。

主函数固定 march 96 步：

```glsl
for(int i=0;i<ray_n;i++) {
    float k = draw_scene(ray+dir*t);
    t += k*0.75;
}
```

没有 early break，符合 64k intro 的紧凑写法。命中后用三个偏移点估计法线：

```glsl
vec3 n = normalize(vec3(draw_scene(hit+h.xyx),
                        draw_scene(hit+h.yxy),
                        draw_scene(hit+h.yyx)));
```

这不是标准中心差分，因为没有减去基准值，但在这个高对比风格里足够得到表面方向变化。最终颜色由法线分量、距离 `t` 和屏幕 y 混合得到，没有真实材质模型。

### 教学拆解

建议按六步读：

1. 先读 `mod(p.xy,period)`，理解周期圆形结构。
2. 再分别看 `tunnel/hole/tube/bubble`，把每个 primitive 单独画出来。
3. 再读最终 `return max(min(...),-tube)`，逐层拆布尔关系。
4. 再读相机旋转，理解为什么画面像向前坠落。
5. 再读固定 96 步 march，理解这种 demo 写法的取舍。
6. 最后读颜色公式，观察法线、距离和屏幕 y 如何制造金属/地狱色调。

练习时可以把最终 return 改成只返回 `tunnel1` 或 `hole1`，逐个恢复各结构；再逐步加回布尔组合，学习复杂隧道如何累积出来。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、火焰、极光、闪电、等离子与能量线。难度 2，定位：案例样本。

学习说明：

一个周期 tube/hole 布尔隧道 shader。它用 `mod` 在不同坐标平面上重复圆形距离场，生成 tunnel、hole、tube、bubble 等基础结构，再用 `min/max/mix` 和符号翻转做并集、交集和裁切；相机沿 z 前进并旋转，固定步数 march 后用近似法线和距离调色，形成 64k intro 风格的地狱道路。

在学习地图里，它是“布尔组合如何堆出复杂隧道”的案例。它说明早期 demoscene shader 常靠周期 primitive 干涉，而不是大段噪声或贴图。

学习要点：
- `mod(p.xy, period)` 加圆形距离是周期管道和孔洞的基础，切换到 xz/yz/xy 平面就能得到不同方向的重复结构。
- 复杂隧道来自 `tunnel/hole/tube/bubble` 等多个周期 primitive 的相互布尔，而不是噪声或贴图细节。
- 最终 `max(min(...), -tube)` 是压缩布尔树，需要拆成主体格架、挖洞、裁切和小尺度密度几层来看。
- 固定 96 步、无 early break、近似法线和经验调色体现 64k intro 取舍：短、密、高节奏，但不追求物理精确。
- 相机沿 z 前进并旋转，比给几何做复杂动画更便宜，也能制造“坠入隧道”的运动压迫感。

练习方向：
- 第一阶段把 `tunnel1/tunnel2/hole1/hole2/hole3/tube/bubble` 单独可视化。每个结构只显示自己的距离场或 mask，标注它使用的是 xy、xz 还是 yz 平面里的 `mod + circle distance`，先看懂方向和周期。
- 第二阶段给每个周期结构加颜色或符号标记。调整周期、半径、cosine 扰动和相位，观察不同尺度如何互相干涉并打破机械重复。这个阶段不要急着合成最终地狱隧道。
- 第三阶段把最终 `max(min(...), -tube)` 拆成布尔树。逐步加回主体格架、扣洞、裁切、小尺度管线和 bubble 密度，每一步都保存图像，训练从压缩布尔表达式还原几何层级的能力。
- 第四阶段保留 64k intro 取舍做一版原味版本：固定 96 步、无 early break、近似法线和经验调色。再写一版可维护版本，加入 early break、标准中心差分法线、清晰材质 ID 和步数统计，对比短代码密度与工程可读性。
- 第五阶段单独调相机。保持几何完全不动，只改变沿 z 前进速度、xy/zx 旋转、FOV 和屏幕 y 调色，观察镜头运动如何制造坠入隧道的速度感和压迫感。
- 最后在学习文档中把它定位为周期 primitive 干涉和 demoscene 布尔拆解样本。它不是噪声纹理、不是完整生产级 SDF 场景，核心是重复管洞结构之间的相互裁切。
- 增加周期 primitive 目录。为 tunnel1、tunnel2、hole1、hole2、hole3、tube、bubble 列出所在平面、周期、半径扰动、符号方向和单独预览图。
- 做布尔树可视化。把最终 `max(min(...), -tube)` 展开成主体、挖洞、裁切、小尺度细节四层，并显示每层距离场和 mask。
- 建 march 稳定性面板。比较保守系数、固定 96 步、early break、标准法线和原始近似法线对穿透、banding、色彩边缘的影响。
- 做镜头运动剥离。几何静止/相机前进/相机旋转/调色随屏幕 y 变化四版并排，解释坠落感不是来自几何动画。
- 前端展示建议：提供 primitive toggles、boolean tree、march steps、normal compare、camera motion controls 和 64k-intro 取舍提示。

## 其他信息

### 可复用技巧

- `mod` 加圆形距离是周期管道和孔洞的基础。
- 不同平面的周期结构相互布尔，会产生很高的视觉密度。
- 64k intro 风格常用固定步数、短公式和经验调色。
- 小幅半径 cosine 扰动能让重复结构不那么死板。
- 相机旋转比几何动画更便宜，也能制造强运动感。

### 局限

- 距离函数经过复杂布尔和符号翻转后不严格，march 稳定性依赖保守系数。
- 没有 early break，固定 96 步在空白区域也会计算。
- 法线估计不标准，适合风格化但不适合真实光照。
- 画面高密度且公式耦合，局部修改容易影响整体隧道结构。

### 二次复查记录

这个 shader 是“周期 primitive 干涉”章节的强案例。它没有依赖噪声、贴图或复杂分形，只是把 `mod` 重复出来的 tunnel、hole、tube、bubble 放在不同坐标平面里，再用符号翻转和 `min/max/mix` 组合。画面之所以像高速坠入复杂机械地狱，是因为多个周期尺度彼此打架，而不是因为单个 primitive 很复杂。

教学手册里应把最终 `return max(min(...), -tube)` 拆成层级图。先讲 `tunnel1/tunnel2` 给出主体格架，再讲 `hole1/hole2/hole3` 从不同平面挖穿，最后讲 `tube/bubble` 如何用更小周期制造细碎密度。这个案例特别适合让读者练习“把一行压缩布尔表达式重新展开成可读结构”。

它的独特亮点是 64k intro 式取舍：固定 96 步、无 early break、近似法线、经验调色。对学习者来说，这不是要模仿成生产级渲染器，而是理解 demo scene 如何用非常少的状态制造运动压迫感。和更现代的 SDF 场景相比，它牺牲可维护性，换来高密度、短代码和强节奏。

### 质量审计记录

审计结论：这是周期 primitive 布尔组合隧道的强案例，应放在 geometry.sdf-primitives-composition / periodic boolean tunnel 节点。它的复杂感主要来自多个 `mod` 重复圆形距离场在不同坐标平面的相互裁切，而不是噪声、贴图或复杂模型。

教学拆解应把最终一行布尔表达式展开成结构图：`tunnel1/tunnel2` 建立主体格架，`hole1/hole2/hole3` 从 xz、yz、xy 平面挖穿，`tube/bubble` 叠加更小尺度的密度；相机沿 z 前进并旋转，固定 96 步 march 后用近似法线、距离和屏幕 y 调色。它非常适合训练读者把压缩 demoscene 公式还原为可理解的几何层级。

质量边界：距离场经过大量符号翻转和布尔后并不严格，固定步数和近似法线偏风格化。手册中应强调它是 64k intro 式密度构成案例，学习重点是周期结构干涉与布尔拆解。
