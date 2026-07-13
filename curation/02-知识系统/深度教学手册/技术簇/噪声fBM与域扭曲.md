# 技术簇：Hash、噪声、fBM 与域扭曲

[返回技术簇目录](README.md)

对应章节：[Hash、随机、噪声与 fBM](../01-基础语言/03-Hash随机噪声与fBM.md)

噪声不是一个视觉效果，而是一类程序信号。学习时不要只标注“用了 noise”，要追问：随机源是否稳定、噪声是否连续、octave 如何叠加、坐标是否被扭曲、最后被转成了颜色、法线、密度、位移还是状态。

## 43 个条目的人工子路线

噪声章节按“信号生成 -> 连续插值 -> 多尺度 -> 坐标扭曲 -> 语义映射”来学，避免把所有 noise 作品混成一类：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| Hash/RNG 质量与诊断 | `Hash without Sine`、`Hash Functions for GPU Rendering` | `noise distributions`、`A faster triangle noise` | 主体是随机函数、seed、低位质量、分布和跨平台稳定性。 |
| Value/Gradient/Simplex 基础噪声 | `1D, 2D & 3D Value Noise`、`Noise - value - 2D` | `Noise - value - 3D`、`Noise - gradient - 2D`、`3d simplex noise`、`Noise - simplex - 2D`、`Noise Lab` | 重点是 lattice、floor/fract、插值、梯度点乘、skew simplex 和维度扩展。 |
| fBM、ridged 与材质语义 | `Noise Lab`、`2D Clouds` | `Noise Holes`、`Rorschach test`、`Beautypi`、`Noise 3D Fly Through` | 同一噪声经过 octave、abs/ridge、阈值、量化、调色后变成云、纸层、虹膜或隐式几何。 |
| Domain warp 与嵌套 fBM | `Warping - procedural 1`、`Warping - procedural 2` | `Base warp fBM`、`Warping - procedural 4`、`Noise animation - Lava`、`Noise animation - Electric`、`Noise animation - Flow` | 核心是用低频噪声改下一次采样坐标，而不是直接把噪声加到颜色。 |
| Voronoi/Worley 基础与边界距离 | `Voronoi - basic`、`Voronoi - distances` | `Voronoise`、`Voronoi - smooth`、`Voronoi - metrics`、`Rounded Voronoi Borders` | 重点是 feature point、F1/F2、cell id、边界距离、metric 和 smooth-min。 |
| Cellular/tiling/crack 材质 | `3D Cellular Tiling`、`Vorocracks marble` | `Spherical voronoi`、`Digital Brain`、`Blocks`、`Soap bubbles 2D` | Voronoi 输出被进一步转成裂纹、泡泡、cellular surface、wireframe 或材质通道。 |
| 噪声导数、curl 与反馈流线 | `Visualizing Curl Noise`、`Noise Flow Lines` | `Swirly Thing`、`Dynamism`、`Gradient Flow` | 对噪声求梯度/curl 或写入反馈状态，看起来像流体但学习入口是向量场。 |
| Tileable 3D 噪声和体积资产 | `Tileable Perlin-Worley 3D`、`Noise 3D Fly Through` | `3D Cellular Tiling`、`Noise Lab` | 噪声是给体积云、烟、3D 材质或 atlas 使用的中间资产，不是最终画面。 |
| 噪声转图形设计语义 | `Noise Holes`、`Rorschach test` | `Gradient Flow`、`Beautypi`、`2D Clouds`、`Fractal Tiling` | 重点是 cutoff、mirror、polar、量化、mask、层级颜色和阴影如何把噪声变成可识别图案。 |
| 噪声辅助 SDF/空间结构边界 | `Quasi Infinite Zoom Voronoi`、`Noise 3D Fly Through` | `3D Cellular Tiling`、`Voronoi - metrics` | 噪声/细胞场只是几何、隧道、体积或折叠空间的辅助信号，主分类要看最终学习问题。 |

边界判断：hash 不是连续噪声；domain warp 必须改变采样坐标；Voronoi cell 边界不是最近点距离；curl noise/feedback 不等于真实流体；tileable 3D noise 是资产层，完整云还需要体积积分和光照。

## 噪声学习判别地图

学习本簇时先不要问“有没有 noise”，而要判断噪声信号处于哪一层：随机基元、连续场、octave 叠加、坐标扭曲、距离细胞、体积资产、向量场/反馈，还是视觉语义映射。很多高阶 shader 都会同时出现这些词，但真正的学习入口通常只有一个。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| Hash/RNG 基元 | 随机来自哪个 seed，是否关心低位质量和跨平台稳定性？ | [Hash without Sine](../../../01-深读源文档/逐篇分析/4djSRW-Hash_without_Sine.md)、[Hash Functions for GPU Rendering](../../../01-深读源文档/逐篇分析/XlGcRh-Hash_Functions_for_GPU_Rendering.md) | 前者给出 no-sine 的 `hash11` 到 `hash44` 工具族，后者用 bitplane/RGB 网格比较 PCG、TEA、Wang、xxHash 等候选函数。 | seed 设计、输出维度、低位相关性、WebGL/GLSL 平台取舍。 |
| 连续噪声 | 离散 hash 如何插值成可连续采样的场？ | [1D, 2D & 3D Value Noise](../../../01-深读源文档/逐篇分析/4dS3Wd-_1D_2D_3D_Value_Noise.md)、[Noise - value - 3D](../../../01-深读源文档/逐篇分析/4sfGzS-Noise_-_value_-_3D.md) | value noise 从格点随机值插值；3D 版本用八角点和切片/球体展示三维采样，不等于三张 2D noise 叠起来。 | `floor/fract`、插值曲线、2D/3D 采样、value 与 gradient/simplex 的边界。 |
| fBM 与材质语义 | 单层噪声如何经 octave、abs、ridge、sin、palette 变成云、火、大理石或纸层？ | [Noise Lab (3D)](../../../01-深读源文档/逐篇分析/4sc3z2-Noise_Lab_3D_.md)、[2D Clouds](../../../01-深读源文档/逐篇分析/4tdSWr-2D_Clouds.md) | `noise_sum`、`noise_sum_abs`、`noise_sum_abs_sin` 的差异比“用了几层 noise”更重要；同一噪声场经过不同阈值、法线和调色会变成不同材质。 | octave 频谱、ridged/turbulence、噪声到高度/密度/mask/颜色的语义映射。 |
| Domain Warp | 是否用噪声改下一次采样坐标？ | [Warping - procedural 1](../../../01-深读源文档/逐篇分析/4s23zz-Warping_-_procedural_1.md)、[Warping - procedural 2](../../../01-深读源文档/逐篇分析/lsl3RH-Warping_-_procedural_2.md) | 关键链路是 `q -> o -> n -> p -> f`；复杂感来自低频 offset 扭曲后续采样坐标，不是把噪声值直接加到颜色里。 | offset field、warp 强度、warp 前后对照、2D 高度纹理法线。 |
| Voronoi/Cellular | 是否围绕 feature point、最近距离、边界距离或随机值加权？ | [Voronoi - distances](../../../01-深读源文档/逐篇分析/ldl3W8-Voronoi_-_distances.md)、[Voronoise](../../../01-深读源文档/逐篇分析/Xd23Dh-Voronoise.md) | `Voronoi - distances` 解决 cell 边界几何；`Voronoise` 把 feature point 的随机值按距离权重混合成连续纹理。 | F1/F2、cell border、cell ID、距离权重、硬细胞到平滑噪声的连续过渡。 |
| Tileable 3D 体积资产 | 这个 noise 是最终画面，还是给云/烟/体积用的中间资产？ | [Tileable Perlin-Worley 3D](../../../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md)、[VOLUMETRIC CLOUD](../../../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md) | Perlin-Worley/Worley erosion 往往先被打包成 3D texture 或 slice atlas，再进入体积云 raymarch；它的重点是可平铺和密度形状，不是单帧美术图案。 | tileability、shape texture、RGBA 通道语义、云密度预计算和渲染管线分工。 |
| Derivative/Curl/Feedback | 是否对噪声求梯度或 curl，并写入 buffer 状态？ | [Visualizing Curl Noise](../../../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md)、[Noise Flow Lines](../../../01-深读源文档/逐篇分析/lsyfDV-Noise_Flow_Lines.md) | scalar noise 经过中心差分变成向量场，反馈版本会读取上一帧积分历史；这类效果看起来像流体，但通常不是物理解算。 | gradient/curl、反馈 buffer、历史衰减、流线近似和真实流体边界。 |
| Noise to graphic semantics | 噪声是否经过阈值、量化、调色和阴影变成明确图形物件？ | [Noise Holes](../../../01-深读源文档/逐篇分析/XdyXz3-Noise_Holes.md)、`Just snow` | `Noise Holes` 的纸层洞来自 cutoff、深度量化、HSV 分层和偏移阴影；无状态雪片则用 hash+时间重建粒子，不靠 buffer 状态。 | mask、等高线、层级颜色、纸感/雪粒等设计语义。 |
| Noise-assisted SDF/Organic boundary | 噪声只是辅助 SDF、折叠或地形主结构吗？ | [Taste of Noise 7](../../../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md)、[Sphere FBM Terrain](../../../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md) | `Taste of Noise 7` 的主线是 repeated cell、abs folding、sphere SDF 和 smooth union；noise/hash 更像有机扰动和风格来源。 | 分类边界、核心技术和辅助信号区分、抽象有机 SDF 的读法。 |

推荐学习顺序：

1. 先读 hash：理解 shader 里的随机不是全局状态，而是坐标和 seed 的确定性函数。
2. 再读连续噪声：把格点随机、插值、2D/3D 采样和可视化调试打通。
3. 再读 fBM 与材质语义：同一套噪声如何通过 octave、阈值、法线和调色变成不同视觉对象。
4. 再读 domain warp 和 Voronoi：学习“改变坐标”和“改变距离结构”这两类程序纹理放大器。
5. 最后按用途分流到体积云资产、curl/feedback、图形设计语义或 SDF/地形等章节。

常见误分边界：

- Hash 是随机源，不是连续噪声；连续噪声至少要有格点、插值和采样语义。
- fBM 不是“加很多层 noise”就结束；频率、振幅、变换和最终映射决定它是在做云、山、火、纸还是 mask。
- Domain warp 改的是采样坐标；只把 noise 值叠到颜色上不是 domain warp。
- Voronoi 最近点距离不等于真实 cell 边界距离；`Voronoise` 又是 feature 随机值的连续混合，不是单纯画细胞边。
- Tileable 3D noise asset 不等于完整云渲染器；云渲染还需要密度采样、光照、相函数、步长和稳定策略。
- Curl/feedback 视觉可以很像流体，但学习时要区分“噪声导数驱动的历史纹理”与 Navier-Stokes 求解。
- `Taste of Noise 7` 这类条目名字里有 noise，但主学习入口更接近 SDF、空间折叠和有机造型。

## 簇 1：Hash 与随机函数质量

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何在 GPU 上得到稳定、低相关、可复用的伪随机数。 |
| 最小案例 | `Hash without Sine` |
| 标准案例 | `Hash Functions for GPU Rendering` |
| 变体案例 | `noise distributions` |
| 边界案例 | `A quine`：代码技巧很强，但不是随机质量教学的主线。 |

核心读法：

1. 看函数签名：`hash11`、`hash12`、`hash33` 分别表示输入/输出维度。
2. 看是否依赖 `sin(dot())`，以及作者是否刻意规避跨平台精度问题。
3. 看输出分布：灰度图、bitplane、RGB 网格、相邻像素相关性。
4. 看 seed 如何来自 cell id、像素坐标、时间或 pass 状态。

常见误解：

- 随机值范围在 0-1 不代表质量好。
- 视觉上“像噪声”不代表低位 bit 可用于采样。
- hash 是工具函数，不应和连续 noise 混为一谈。

练习路线：

1. 写 `hash11(float)` 和 `hash12(vec2)`。
2. 用灰度图显示输出。
3. 显示相邻像素差值或 bitplane。
4. 用同一个 hash 驱动星点、Voronoi feature point 和采样 jitter。

前端展示建议：

- hash 输出灰度图。
- bitplane/低位质量视图。
- seed 输入维度切换。
- sine hash 与非 sine hash 分屏。

## 簇 2：Value、Gradient、Simplex 噪声

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何从离散随机格点得到连续可采样的噪声场。 |
| 最小案例 | `Noise - value - 2D` |
| 标准案例 | `1D, 2D & 3D Value Noise` |
| 变体案例 | `Noise - value - 3D`、`3d simplex noise`、`Noise Lab (3D)` |
| 边界案例 | `Tileable Perlin-Worley 3D`：更适合进入体积云 shape texture。 |

核心读法：

1. `floor` 得到格点坐标，`fract` 得到 cell 内局部坐标。
2. value noise 混合格点随机值；gradient noise 混合随机方向 dot 局部位移。
3. smooth/quintic 曲线控制插值平滑程度。
4. 3D noise 的价值在体积、球体材质、云和烟，不只是“平面纹理更复杂”。

常见误解：

- value noise、gradient noise、simplex noise 不是同一个东西换名字。
- 3D noise 不等于三张 2D noise 简单叠加。
- 平滑插值能消除格子感，但也会改变频谱和边界细节。

练习路线：

1. 实现 2D value noise。
2. 显示单层 noise 与 smoothstep 插值权重。
3. 扩展到 3D，用球体或切片显示。
4. 改成 gradient noise，对比块状感和方向性。

前端展示建议：

- cell grid、四角/八角随机值。
- 插值权重曲线。
- 2D 切片与 3D 球体映射。
- value/gradient/simplex 分屏。

## 簇 3：fBM、Ridged、Turbulence 与多尺度语义

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把单层噪声叠成云、山、岩石、火焰、木纹和纸层。 |
| 最小案例 | `1D, 2D & 3D Value Noise` |
| 标准案例 | `Noise Lab (3D)` |
| 变体案例 | `Noise Holes`、`Just snow`、`2D Clouds` |
| 边界案例 | `Elevated`：使用 fBM 做地形，但学习重点更偏高度场和自然场景组织。 |

核心读法：

1. 找 octave 循环：频率如何增加，振幅如何衰减。
2. 看是否使用 `abs`、平方、阈值、反相或 ridge 变换。
3. 看噪声最后变成什么：颜色、mask、高度、法线、密度、粒子位置。
4. 检查每层是否有旋转、偏移或不同速度，避免层间同步滑动。

常见误解：

- fBM 不是“加很多 noise 就完了”，关键是频率、振幅和语义映射。
- 云和岩石可能都用 fBM，但阈值、调色、法线和光照完全不同。
- 无状态粒子也能由 hash + 时间重建，不一定需要 buffer 保存粒子。

练习路线：

1. 写 4 octave fBM。
2. 对比普通 fBM、`abs(noise)` turbulence 和 ridged 版本。
3. 用 fBM 做高度，再用差分得到法线。
4. 用阈值把 fBM 转成云层或纸层 mask。

前端展示建议：

- 每个 octave 单独显示。
- 频率/振幅 slider。
- 普通/ridged/turbulence 切换。
- 噪声到 mask、法线、密度的中间结果。

## 簇 4：Domain Warping

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用一个噪声场扭曲另一个噪声场的坐标，生成大理石、烟雾、流体褶皱和有机纹理。 |
| 最小案例 | `Warping - procedural 1` |
| 标准案例 | `Warping - procedural 2` |
| 变体案例 | `Warping - procedural 4`、`Base warp fBM` |
| 边界案例 | `Noise animation - Electric`：视觉上是扭曲能量场，但学习重心偏动画和能量线。 |

核心读法：

1. 找第一层 noise 输出的 offset。
2. 看 offset 是否作为下一层 noise 的输入坐标。
3. 找中间 warp 向量是否也参与调色、法线或 mask。
4. 检查 warp 强度过大时是否产生折叠、闪烁或 aliasing。

常见误解：

- Domain warp 不是把噪声值加到颜色上，而是改采样坐标。
- 低频 warp 控制大形， 高频 noise 控制细节。
- warp 后的图案很复杂，但底层可能只有两三个函数。

练习路线：

1. 单独显示基础 fBM。
2. 用低频 fBM 生成二维 offset。
3. 用 `p + offset * strength` 重新采样 fBM。
4. 用差分法线给 2D 纹理加浮雕光照。

前端展示建议：

- 原始坐标网格和 warp 后网格。
- offset 向量场。
- warp 强度 slider。
- warp 前/后噪声分屏。

## 簇 5：Voronoi、Worley 与 Cellular

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何从 feature point、最近距离和边界距离生成细胞、泡沫、石块、裂缝和抽象结构。 |
| 最小案例 | `Voronoi - basic` |
| 标准案例 | `Voronoi - distances` |
| 变体案例 | `Voronoise`、`Voronoi - smooth`、`Voronoi - metrics` |
| 边界案例 | `Cross-Galactic Ocean`：用 Voronoi 网格做海感图形，但不是水体模拟。 |

核心读法：

1. 当前 cell 周围 3x3 或更大邻域里找 feature point。
2. `F1` 是最近点距离，`F2-F1` 常用于边界。
3. feature point 的随机 ID 可驱动 cell 颜色、速度和材质。
4. smooth-min 或距离加权平均可以在硬细胞与平滑噪声之间过渡。

常见误解：

- 普通 Worley 最近点距离不等于 cell 边界距离。
- Voronoi 不是只能做二维图案，也可以做高度、材质、泡沫和空间结构。
- feature point 动画会改变拓扑，处理不好会跳变。

练习路线：

1. 实现 2D Voronoi F1。
2. 加 F2 并画出 `F2-F1` 边界。
3. 用 cell ID 随机上色。
4. 改距离 metric，对比圆形、菱形、方形细胞。

前端展示建议：

- feature point 和当前像素连线。
- F1、F2、F2-F1 分屏。
- metric 切换。
- cell ID 颜色图。
