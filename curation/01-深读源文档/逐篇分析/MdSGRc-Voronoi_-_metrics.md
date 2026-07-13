# Voronoi - metrics

```yaml
id: MdSGRc
name: Voronoi - metrics
author: iq
source_url: https://www.shadertoy.com/view/MdSGRc
local_folder: assets/love-top-1000/000130-MdSGRc-Voronoi_-_metrics
thumbnail: assets/love-top-1000/000130-MdSGRc-Voronoi_-_metrics/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voronoi_metrics_restricted_deep
```

## 简介

一个展示 Voronoi 距离度量影响的基础 shader。它在 5x5 邻域中寻找动画 feature point，分别计算欧氏、曼哈顿和三角距离，并随时间在三种 metric 间平滑切换；返回最近距离、cell id、辅助方向和 F2-F1 边界差，再用这些信号生成带明暗和边界的细胞/石块图案。

在学习地图里，它是 Voronoi 学习的关键条目：Voronoi 不只是随机点最近分区，metric 选择会直接改变 cell 的几何语言。

## 视觉理解

缩略图是细胞/石块状 Voronoi 分区。每个 cell 有不同色调和柔和明暗，边界暗而清晰，某些区域呈现近似三角形或菱形的形态，而不是普通圆形距离下的经典 Voronoi 多边形。画面像湿石块、细胞膜或抽象拼贴。

这个 shader 的教学重点是“距离度量改变 Voronoi 形状”。同样的随机 feature point，如果使用欧氏距离、曼哈顿距离、三角度量或它们之间的插值，最近点分区的边界会明显变化。画面随时间在不同度量间过渡。

它适合放在 Voronoi/Worley 基础章节。很多 shader 只把 Voronoi 当一种固定噪声，但这个案例说明 Voronoi 的视觉风格主要由 metric、feature point 动画和 F1/F2 差值共同决定。

## 代码理解与教学拆解

### 当前代码阅读

源码有严格的教育用途限制说明。`hash1` 生成 cell 颜色种子，`hash2` 为每个 lattice cell 生成 feature point 的随机偏移。

`voronoi(x, mode)` 先分解输入坐标：

```glsl
vec2 n = floor(x);
vec2 f = fract(x);
```

然后扫周围 `[-2,2]` 的 5x5 邻域。普通 Voronoi 常用 3x3 即可，但这里 feature point 会动画，并且不同 metric 可能改变最近关系，所以更保守地扫更大邻域。

每个 feature point 先由 hash 生成，再动画：

```glsl
o = 0.5 + 0.5*sin(iTime + 6.2831*o);
```

`r = g - f + o` 是当前像素到该 feature point 的局部向量。接着计算三种距离：

- `d0`：欧氏距离 `sqrt(dot(r,r))`。
- `d1`：曼哈顿距离 `abs(r.x)+abs(r.y)`，乘 0.71 做尺度匹配。
- `d2`：三角度量，用投影和 `step` 构造带三角方向信息的距离。

`mode = mod(iTime/5.0,3.0)` 控制三种距离之间过渡，且用 `smoothstep` 在每段末尾平滑切换。代码通过多次 `mix` 在 `d0/d1/d2` 之间插值。

函数维护最近距离 `m.x`、第二近距离 `m2`、随机颜色种子 `m.y` 和三角度量辅助方向 `m.z`。返回的 `c.w = m2 - m.x` 是 F2-F1 差值，常用于画 Voronoi 边界。

最终着色：

```glsl
col = 0.5 + 0.5*sin(c.y*2.5 + vec3(...));
col *= sqrt(clamp(1.0 - c.x, 0, 1));
col *= ... c.z ...
col *= 0.4 + 0.6*sqrt(clamp(4.0*c.w, 0, 1));
```

颜色来自 cell id，亮度受最近距离、三角方向和 F2-F1 边界差影响。边界暗、cell 中心亮，形成石块/细胞质感。

### 教学拆解

建议按五步读：

1. 先读 `floor/fract` 的 lattice 分解。Voronoi 都从当前 cell 和局部坐标开始。
2. 再读 5x5 邻域。理解为什么需要检查周围 feature point。
3. 再读 `d0/d1/d2`。同一向量在不同 metric 下距离不同。
4. 再读最近/第二近更新。`F2-F1` 是边界和裂缝的基础信号。
5. 最后读着色。cell id、距离、方向和边界差各自贡献不同视觉层。

练习时可以固定 `mode=0/1/2` 分别观察欧氏、曼哈顿和三角度量；再关闭 feature point 动画，理解静态分区；最后只显示 `c.w` 看边界信号。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 1，定位：教程样本。

学习说明：

一个展示 Voronoi 距离度量影响的基础 shader。它在 5x5 邻域中寻找动画 feature point，分别计算欧氏、曼哈顿和三角距离，并随时间在三种 metric 间平滑切换；返回最近距离、cell id、辅助方向和 F2-F1 边界差，再用这些信号生成带明暗和边界的细胞/石块图案。

在学习地图里，它是 Voronoi 学习的关键条目：Voronoi 不只是随机点最近分区，metric 选择会直接改变 cell 的几何语言。

学习要点：
- 改 Voronoi metric 可以得到完全不同的图案风格。
- F2-F1 是画 cell 边界、裂缝、泡沫膜的常用信号。
- feature point 动画可让 cell 有流动感，但会增加邻域搜索要求。
- cell id hash 可直接生成每个 cell 的颜色或材质变化。

练习方向：
- 第一阶段固定 feature point 不动，只显示欧氏距离 F1、最近点位置和 cell id，建立最基础的 Voronoi 分区调试视图。
- 第二阶段分别切换欧氏、曼哈顿和三角 metric，用同一组 feature point 对比 cell 边界、方向偏置和距离色带如何变形；不要同时改变点分布，避免混淆 metric 影响。
- 第三阶段扫描 3x3 与 5x5 邻域各一版，观察动画 feature point、metric 插值和大位移时最近点是否会跳错；记录邻域搜索范围与成本的关系。
- 第四阶段同时返回 F1、F2、cell id 和最近点 hash，单独显示 `F2-F1`，把它作为边界、裂缝、泡沫膜和细胞膜信号；再测试 threshold、smoothstep 和宽度参数。
- 第五阶段给 feature point 加 `sin(time+hash)` 动画，再做 metric 过渡，录制边界闪烁情况；分析跳变来自最近点切换、邻域不足还是 metric 本身不连续。
- 第六阶段把 cell id hash 接到颜色、粗糙度或高度偏移，观察同一个 Voronoi 结构如何从算法图变成石材、细胞、泡沫或地图分区。
- 第七阶段和多 octave Worley 做对照：先只叠两层 F1/F2 信号，观察尺度混合如何改变图案语义。明确本例的核心仍是 metric，而不是复杂材质。
- 第八阶段标注源码为教育用途限制，并把本例归为 2D Voronoi metric 教学；它不覆盖距离场法线、三维 Worley 或写实材质全流程。

### 学习拆解与前端展示补充

- 这篇应作为 Voronoi metric 概念页。前端要固定同一组 feature points，同时切换欧氏、曼哈顿、三角 metric，让用户直接看到形状变化来自距离度量。
- lattice 调试要完整：`floor/fract`、当前 cell、5x5 邻域、feature point 动画、最近点和第二近点都应可视化。
- F1/F2 信号要拆开：F1 距离、F2 距离、`F2-F1` 边界、cell id hash、辅助方向 `c.z` 分别输出，再合成最终细胞/石块图。
- 邻域范围要做实验：3x3 与 5x5 对比，展示动画点和 metric 插值时最近点跳错、边界闪烁和成本变化。
- 前端展示建议：做成“Voronoi Metrics 教学页”，包含 metric 三分屏、feature point 动画、F1/F2/F2-F1 调试、邻域范围对照、cell id 材质映射和教育用途限制提示。

## 其他信息

### 可复用技巧

- 改 Voronoi metric 可以得到完全不同的图案风格。
- F2-F1 是画 cell 边界、裂缝、泡沫膜的常用信号。
- feature point 动画可让 cell 有流动感，但会增加邻域搜索要求。
- cell id hash 可直接生成每个 cell 的颜色或材质变化。

### 局限

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 这是 2D Voronoi metric 教学，不包含多 octave Worley、距离场法线或物理材质。
- 三角度量的 `d.y` 带有定制方向信息，移植时需要理解用途后再改。

### 二次复查记录

这个条目是 Voronoi 学习路线里的“概念转折点”。在它之前，读者通常只会把 Voronoi 理解成“随机点最近分区”；这个 shader 要教的是：feature point 不变时，距离度量本身就是形状设计工具。欧氏距离给圆滑细胞感，曼哈顿距离给菱形/城市格网感，三角度量会把边界推向更明确的方向性。

源码的 5x5 邻域搜索值得单独讲。普通静态 2D Voronoi 常见 3x3 搜索，但这里 feature point 会随时间在 cell 内摆动，metric 也在插值切换，最近点关系更容易跨出近邻范围。这个实现牺牲一些成本，换来 metric 过渡时更稳定的边界。

手册中应把 `c.w = F2 - F1` 作为重点图示。它是 cell 边界、裂缝、泡沫膜、龟裂纹理常用的底层信号；而 `c.y` 是 cell id，适合接颜色、材质或随机属性。这个 shader 的独特亮点在于它同时把“分区形状”和“边界信号”都展示清楚，适合作为后面 Worley 石材、细胞、泡沫和体积孔洞章节的前置案例。

### 质量审计记录

审计结论：这是 Voronoi metric 选择的核心教学样本，应放在 foundation.hash-random-noise / voronoi metrics 节点。它不只是生成细胞图案，而是展示同一组 feature points 在欧氏、曼哈顿、三角等距离度量下会形成完全不同的分区语言。

教学拆解应从 lattice 开始：`floor/fract` 得到 cell 和局部坐标，5x5 邻域扫描动画 feature points；对同一向量 `r` 分别计算 `d0/d1/d2`，再随时间在三种 metric 间过渡；更新最近距离 F1、第二近距离 F2、cell id 和辅助方向。最终 `c.w = F2-F1` 是边界/裂缝信号，`c.y` 是随机 cell 属性，`c.x` 控制中心到边界的明暗。它应作为 Worley 石材、泡沫、细胞膜和体积孔洞的前置理论页。

质量边界：源码带教育用途限制，直接复用要谨慎；本条只讲 2D metric 和 F1/F2，不覆盖多 octave 或真实材质。手册中应让读者固定 mode 分别观察三种距离，建立“metric 是形状设计工具”的直觉。
