# 技术簇：Hash、噪声、fBM 与域扭曲

[返回技术簇目录](README.md)

对应章节：[Hash、随机、噪声与 fBM](../01-foundation/03-hash-random-noise.md)

噪声不是一个视觉效果，而是一类程序信号。学习时不要只标注“用了 noise”，要追问：随机源是否稳定、噪声是否连续、octave 如何叠加、坐标是否被扭曲、最后被转成了颜色、法线、密度、位移还是状态。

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
