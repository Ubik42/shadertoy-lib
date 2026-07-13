# 技术簇：2D 形状、Mask、描边与抗锯齿

[返回技术簇目录](说明.md)

对应章节：[2D 形状函数、mask 与抗锯齿](../01-基础语言/02-二维形状Mask与抗锯齿.md)

这一簇是零基础学习 shader 的核心工具箱。它看起来只是“画圆、画线、画格子”，但真正训练的是 fragment shader 的基本思维：把屏幕坐标变成局部坐标，把形状变成连续距离或标量场，再用 `step/smoothstep/fwidth` 转成稳定覆盖率。后面所有 2D UI、风格化插画、文字、图案、屏幕特效、甚至很多 3D SDF 调试视图，都会反复用到这一层能力。

## 63 个条目的人工子路线

不要按热度把 63 个条目一路读完。先判断它训练的是哪一种绘制能力：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| shape mask 与 smoothstep 语法 | `2d signed distance functions`、`Smiley Tutorial` | `2D SDF Toy`、`Heart - 2D`、`Shiny Circle` | 重点是局部坐标、距离值、填充/描边/软边，而不是图案复杂度。 |
| 曲线、线段、描边与路径距离 | `Bezier - Signed Distance`、`Glorious Line Algorithm` | `NEON LOVE`、`cube wave 3`、`Waves` | 主要问题是最近点、线宽、端点、虚线、路径参数和像素单位线条。 |
| 解析过滤、带限和导数抗锯齿 | `Filtered grid`、`filtered checker` | `Bandlimited Synthesis 1`、`Isoline triangle`、`Smooth Noise Contours`、`isovalues 3` | 画面看似简单，但主题是 footprint、`fwidth`、解析积分和高频稳定性。 |
| tile、cell id 与规则图案系统 | `Hexagons - distance`、`Straight Flagstone Tiles` | `Favela`、`Isometric City 2.5D`、`Cyberspace data warehouse`、`Hexagonal Maze Flow` | 如果 cell id、局部坐标和边界距离是核心，就按图案系统读，而不是按最终题材读。 |
| 极坐标、log-polar、齿轮与螺旋 | `Planetary gears`、`Ring Twister` | `Weird Truchet`、`Jeweled Vortex`、`Hexagon X5`、`Segmented spiral whirlpool`、`Deform - square tunnel` | 复杂度来自坐标空间变换，把直线重复变成环、螺旋、隧道或齿形。 |
| 时间函数、Fourier 与运动参数化 | `Smoothsteps`、`Smoothstep Integral` | `Fourier - interpolation`、`square wave`、`Cellular` | 学的是函数如何控制速度、路径、周期和相位，不只是画一条曲线。 |
| glow、halo、粒子和轻量 VFX 图形 | `Glowing Offset Triangles`、`Discoteq 2` | `smoke rings`、`Bubbles`、`Snow`、`Light Circles` | 形状函数负责可读轮廓，亮度衰减、叠层和噪声负责能量感。 |
| 2.5D、UI 和假深度平面组织 | `Isometric City 2.5D`、`Favela` | `Time Coordinates`、`Supah frosted glass`、`Bokeh Paralax`、`Raymarched Hexagonal Truchet` | 仍是 2D 形状，但用排序、层级、透明或浅挤出制造空间错觉。 |

边界判断：如果重点是 hit test、持久状态或控件交互，应转到 Shader 应用/GUI；如果 2D 图案被挤出成真实 raymarch 几何，应转到 SDF 或空间重复；如果重点是插画构图、色板和叙事，应转到风格化插画；如果图案靠反馈状态演化，应转到模拟/多 Pass。

## 学习判别地图

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 基础形状与遮罩 | 当前像素怎么判断在形状内外？ | [2d signed distance functions](../../../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md)、[Smiley Tutorial](../../../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md) | `2d signed distance functions` 更像距离函数词典；`Smiley Tutorial` 更像语义部件拆分示范。 | `uv` 局部化、circle/box/capsule、填充、描边、圆角、平滑合并。 |
| 可视化调试 | 是否需要先看见 distance 数值，而不是直接看最终图？ | [2D SDF Toy](../../../01-深读源文档/逐篇分析/XsyGRW-2D_SDF_Toy.md) | 它把等距线、符号和形状边界显式画出来，适合作为教学面板，而不只是一个效果。 | distance isoline、inside/outside、参数调试、可解释 UI。 |
| 曲线与描边 | 形状是否来自线段、Bezier 或路径？ | [Bezier - Signed Distance](../../../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md)、[Glorious Line Algorithm](../../../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md) | Bezier 案例解决“曲线最近点”；Glorious Line 解决“工程化线段描边和虚线”。 | closest point、端点处理、圆角、线宽、虚线、像素单位 stroke。 |
| 过滤与抗锯齿 | 图案是否在缩放或远处闪烁？ | [Filtered grid](../../../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md)、[filtered checker](../../../01-深读源文档/逐篇分析/XlcSz2-filtered_checker_box_2D_.md)、[Bandlimited Synthesis 1](../../../01-深读源文档/逐篇分析/WtScDt-Bandlimited_Synthesis_1.md) | 这些案例不是炫技图案，而是在教“采样 footprint 比形状公式更重要”。 | `fwidth`、box filter、解析积分、带限函数、mipmap 前的程序纹理过滤。 |
| 等值线和标量场 | 线条是否来自某个连续函数的等值面？ | [Isoline triangle](../../../01-深读源文档/逐篇分析/Xt3yDS-Isoline_triangle.md)、[Smooth Noise Contours](../../../01-深读源文档/逐篇分析/ldscWH-Smooth_Noise_Contours.md)、[isovalues 3](../../../01-深读源文档/逐篇分析/ldfczS-isovalues_3.md) | 它们的共同点不是“线条多”，而是先生成 scalar field，再抽取等值线并抗锯齿。 | field -> contour、导数线宽、值域量化、噪声等高线。 |
| Tile 与 cell 系统 | 图案是否依赖稳定的格子身份？ | [Hexagons - distance](../../../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md)、[Straight Flagstone Tiles](../../../01-深读源文档/逐篇分析/7tKGRc-Straight_Flagstone_Tiles.md) | cell id 不是辅助变量，而是颜色、随机、动画、材质和邻域查找的主索引。 | `floor/fract/mod`、hex grid、tile id、local UV、边界距离、随机种子稳定性。 |
| 2.5D 平面空间 | 是否用纯 2D 排序制造假三维？ | [Isometric City 2.5D](../../../01-深读源文档/逐篇分析/MljXzz-Isometric_City_2_5D.md)、[Favela](../../../01-深读源文档/逐篇分析/ldGcDh-Favela.md) | 它们不是完整 3D 场景，而是等距 tile、绘制顺序、局部面片和颜色层级共同成立。 | isometric transform、tile depth sort、假立方体、层级遮挡。 |
| 极坐标和空间变形 | 是否通过坐标重映射获得复杂结构？ | [Planetary gears](../../../01-深读源文档/逐篇分析/MsGczV-Planetary_gears.md)、[Ring Twister](../../../01-深读源文档/逐篇分析/Xt23z3-Ring_Twister.md)、[Weird Truchet](../../../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md) | 公式本身可能很短，但读法是“坐标空间被怎样折弯”，不是最终画面像什么。 | polar/log-polar、角度量化、环展开、螺旋、隧道变形。 |
| 时间函数和相位 | 动画是否由函数而非物理状态驱动？ | [Smoothsteps](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md)、[Smoothstep Integral](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md)、[Fourier - interpolation](../../../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md) | `Smoothsteps` 解释过渡函数；`Smoothstep Integral` 解释速度积分；Fourier 案例解释路径如何由频率叠加重建。 | easing、速度/位置区别、phase、周期路径、DFT 曲线重建。 |
| Glow 和轻量粒子 | 亮度是否来自距离衰减而不是真实光照？ | [Glowing Offset Triangles](../../../01-深读源文档/逐篇分析/flt3zl-Glowing_Offset_Triangles.md)、[Discoteq 2](../../../01-深读源文档/逐篇分析/DtXfDr-Discoteq_2.md)、[Bubbles](../../../01-深读源文档/逐篇分析/4dl3zn-Bubbles.md) | 这类要先看 mask 和距离，再看 `1/d`、叠加、tone mapping 和颜色相位。 | glow falloff、halo、无状态粒子、能量图案、层叠透明。 |

推荐学习顺序：

1. 先读 `2d signed distance functions` 和 `Smiley Tutorial`，把“每个像素如何根据距离变成 mask”打通。
2. 再读 `2D SDF Toy`，学会把 distance、等距线、inside/outside 画出来。
3. 再读 `Bezier - Signed Distance` 和 `Glorious Line Algorithm`，建立线段、曲线、描边的工程工具箱。
4. 再读 `Filtered grid`、`filtered checker` 和 `Bandlimited Synthesis 1`，理解为什么很多简单图案真正难点是过滤。
5. 再读 hex/tile/isometric/polar 系列，把局部坐标、cell id 和坐标变形连成图案系统。
6. 最后读 glow、Fourier、2.5D 和 UI 变体，把形状函数扩展到动效、插画和工具界面。

常见误分边界：

- 有 `SDF` 字样不等于 3D raymarch；2D SDF 的输出通常是覆盖率、描边或 UI 图形。
- 有六边形/Truchet 不一定是分形；如果没有递归距离估计，应优先按 tile/cell 系统读。
- 有城市/楼房不一定是大型场景；等距 2.5D 城市的主知识点仍是平面排序和 tile 局部坐标。
- 有 glow 不等于光照；很多 glow 是 `1 / distance` 或窄带 mask 的后期式亮度组织。
- 有粒子画面不一定是模拟；无状态粒子每帧由 hash 重建，不需要反馈 buffer。
- 有曲线不一定要学 Fourier；Bezier/segment 是几何最近距离，Fourier 是频域重建路径，学习入口不同。
- 抗锯齿不是最后抹一层 blur；对程序纹理，正确做法通常是先估计像素 footprint，再计算覆盖率。

## 簇 1：Shape Mask 和 2D SDF 基础

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何把坐标转成距离，再把距离转成填充、描边和软边。 |
| 最小案例 | `Shiny Circle`、`Heart - 2D` |
| 标准案例 | `2d signed distance functions` |
| 变体案例 | `Smiley Tutorial` |
| 边界案例 | `2D SDF Toy`：更偏调试教学面板，不是单个视觉作品。 |

核心读法：

1. 先找 `uv` 怎么归一化，是否修正宽高比。
2. 再找基础距离函数：circle、box、segment、capsule、heart、ring。
3. 看 `d < 0`、`smoothstep`、`abs(d)` 分别对应填充、软边和描边。
4. 看多个形状如何组合：`min/max`、alpha blend、按部件函数合成。
5. 最后看颜色如何接入 mask，而不是一开始盯调色。

练习路线：

1. 写一个圆形 mask，并显示 distance 灰度。
2. 加描边，把 `abs(d)` 转成线。
3. 加圆角矩形和胶囊。
4. 把五个 primitive 组合成一个表情图标。
5. 给每个部件加调试开关：显示 fill、stroke、soft edge。

前端展示建议：

- distance heatmap。
- inside/outside 二值层。
- fill/stroke/soft edge 分层。
- 当前 primitive 参数。

## 簇 2：曲线、线段和工程化描边

| 字段 | 内容 |
|---|---|
| 学习问题 | 任意方向线段、Bezier 曲线和路径如何稳定描边。 |
| 最小案例 | `Glorious Line Algorithm` |
| 标准案例 | `Bezier - Signed Distance` |
| 变体案例 | `NEON LOVE`、`cube wave 3` |
| 边界案例 | 3D SDF 中的 tube/curve：如果 curve 进入 raymarch `map`，学习入口转到 SDF 曲线局部坐标。 |

核心读法：

1. 线段先投影到局部坐标，再处理长度、宽度和端点。
2. 曲线要找最近点；采样近似、解析求根和分段 Bezier 的稳定性不同。
3. 描边最好输出覆盖率，不要只用硬阈值。
4. 虚线、箭头、霓虹线都可以建立在 path progress 上。
5. 像素单位线宽和 UV 单位线宽要分清，否则缩放后视觉会变。

练习路线：

1. 写一条可调端点线段。
2. 加 round cap、bevel cap、square cap。
3. 加虚线和渐变。
4. 写一个 quadratic Bezier 最近距离。
5. 画一串沿曲线分布的小图形。

前端展示建议：

- 最近点位置。
- path progress。
- 端点/控制点拖拽。
- line width 以像素和 UV 两种单位对照。

## 簇 3：过滤、带限与抗锯齿

| 字段 | 内容 |
|---|---|
| 学习问题 | 程序图案为什么会闪烁、锯齿、摩尔纹，以及如何在 shader 内稳定它。 |
| 最小案例 | `Isoline triangle`、`isovalues 3` |
| 标准案例 | `Filtered grid`、`filtered checker` |
| 变体案例 | `Bandlimited Synthesis 1`、`Smooth Noise Contours` |
| 边界案例 | 后处理 blur：它能变软，但不能恢复正确覆盖率，也不能替代带限采样。 |

核心读法：

1. 先找被采样的连续函数：grid、checker、cosine、noise field、contour scalar。
2. 再找像素 footprint：`fwidth`、ray differential、邻近射线或手写 box filter。
3. 高频图案要在生成阶段过滤，而不是最后糊掉。
4. `smoothstep` 的宽度应来自屏幕导数或解析 footprint。
5. 远处稳定性比近景锐度更能说明代码质量。

练习路线：

1. 写一个硬边 checker，观察缩小时闪烁。
2. 用 `fwidth` 加抗锯齿。
3. 用解析 box filter 重写 grid。
4. 对比固定宽度、`fwidth`、解析积分三种方法。
5. 给噪声等高线加导数控制线宽。

前端展示建议：

- 原始硬阈值和过滤结果左右对比。
- footprint 宽度可视化。
- 固定 AA / fwidth / analytic filter 切换。
- 缩放滑杆。

## 簇 4：Tile、Cell ID 和规则图案系统

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何让重复图案既规则又有稳定局部身份。 |
| 最小案例 | `Hexagons - distance` |
| 标准案例 | `Straight Flagstone Tiles` |
| 变体案例 | `Hexagonal Maze Flow`、`Favela`、`Cyberspace data warehouse` |
| 边界案例 | 递归分形或 3D traversal：如果有递归 DE、DDA 或体素 cell boundary，应转到对应章节。 |

核心读法：

1. `floor/fract/mod` 把全局坐标拆成 cell id 和 local UV。
2. cell id 应该能稳定驱动颜色、随机、动画相位和材质。
3. hex grid 常常需要同时处理邻近候选中心。
4. tile 边界距离可以同时用于描边、沟槽、发光和材质混合。
5. 2.5D tile 要额外读绘制顺序和遮挡规则。

练习路线：

1. 写方格 local UV 和 cell id。
2. 改成六边形最近中心。
3. 每个 cell 随机颜色和旋转。
4. 加边界距离描边。
5. 把 tile 变成等距立方体或迷宫路径。

前端展示建议：

- cell id 伪彩色。
- local UV。
- boundary distance。
- 随机种子和邻域候选。

## 簇 5：极坐标、Log-Polar 与坐标变形

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何通过坐标重映射把简单图案变成环、螺旋、隧道、齿轮。 |
| 最小案例 | `Shiny Circle`、`Planetary gears` |
| 标准案例 | `Ring Twister` |
| 变体案例 | `Weird Truchet`、`Jeweled Vortex`、`Hexagon X5` |
| 边界案例 | 真 3D 隧道：如果存在 raymarch 命中或体积积分，不能只按 2D 极坐标读。 |

核心读法：

1. `length` 和 `atan` 把平面转成半径/角度。
2. 半径、角度可以像普通二维坐标一样 `fract/mod/floor`。
3. `log(length)` 会把缩放变成平移，是 log-polar 图案的关键。
4. 齿轮、花结、螺旋通常是角度相位和半径量化共同作用。
5. tunnel 感可能只是 2D 映射，不一定有真实深度。

练习路线：

1. 画圆环和角向分区。
2. 用 `sin(n*angle)` 做齿轮。
3. 把方格图案映射到极坐标。
4. 加 `log(r)` 做向中心递归。
5. 把 Truchet tile 放入 log-polar 空间。

前端展示建议：

- 原始 UV 和 polar UV 对照。
- angle/radius 分量显示。
- log-polar 开关。
- tile before/after 视图。

## 簇 6：时间函数、Easing 和 Fourier 路径

| 字段 | 内容 |
|---|---|
| 学习问题 | 运动曲线、周期路径和相位如何从函数控制，而不是从物理模拟控制。 |
| 最小案例 | `Smoothsteps` |
| 标准案例 | `Smoothstep Integral` |
| 变体案例 | `Fourier - interpolation`、`square wave` |
| 边界案例 | 反馈模拟：如果位置来自上一帧状态，应转到多 Pass 或模拟系统。 |

核心读法：

1. `smoothstep` 可以是 mask，也可以是时间函数。
2. 速度曲线要积分才是位置曲线。
3. 周期运动要看 phase 如何 wrap。
4. Fourier 路径是用频率分量重建曲线，不是普通 Bezier 描边。
5. 可视化一阶导和二阶导能帮助理解运动是否突然。

练习路线：

1. 画 `step/smoothstep/smootherstep` 曲线。
2. 用曲线驱动一个点移动。
3. 把速度积分成位置。
4. 用几组 sine 合成方波。
5. 用 Fourier 系数重建一个闭合路径。

前端展示建议：

- value / derivative / second derivative 三联图。
- 速度和位置曲线对照。
- phase scrubber。
- Fourier 频率项逐个开关。

## 簇 7：Glow、Halo 和轻量图形 VFX

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用距离衰减、窄带 mask 和叠层制造能量感。 |
| 最小案例 | `Discoteq 2`、`Light Circles` |
| 标准案例 | `Glowing Offset Triangles` |
| 变体案例 | `smoke rings`、`Bubbles`、`Snow` |
| 边界案例 | 真实体积光或粒子模拟：如果有密度积分或反馈状态，应转到体积/模拟。 |

核心读法：

1. 先找基础形状距离，不要先看颜色。
2. glow 往往来自 `1 / max(d, eps)`、窄带 `smoothstep` 或多层 alpha。
3. 叠层错位比单层强度更容易有厚度。
4. 无状态粒子通常由 cell id/hash 每帧重建。
5. tone mapping 决定高亮是否好看，也决定是否糊成一片。

练习路线：

1. 用圆环 distance 做 halo。
2. 加 `1/d` 发光并做 clamp。
3. 多层 ring 错位。
4. 用 hash 每个 cell 放一个泡泡或雪点。
5. 把三角 cell 打开成机械裂缝 VFX。

前端展示建议：

- base mask、glow contribution、final color 分屏。
- 发光分母 epsilon 滑杆。
- tone map 前后对照。
- 粒子 cell id 可视化。

