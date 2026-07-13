# 1.2 2D 形状函数、mask 与抗锯齿

[返回教学手册目录](../说明.md)

所属阶段：基础语言：坐标、形状、随机与读代码

用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

## 学习定位

### 要掌握的概念

- shape mask
- smoothstep
- 2D SDF
- 局部坐标
- fwidth
- 导数抗锯齿

### 练习目标

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 2D 形状到工具的分层读法

本章的重点是“稳定地画出可控图形”，从基础 mask 逐步走到动画、图案和调试工具：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 基础 SDF/mask | #78 2d signed distance functions、#227 Smiley Tutorial | 圆、盒、线段、smoothstep、填充/描边和局部坐标。 |
| 曲线与线段 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | 最近点、线宽、端点、虚线、导数抗锯齿和像素单位线条。 |
| 过滤与带限 | #560 Filtered grid、#415 Bandlimited Synthesis 1 | 不同分辨率下线宽和网格如何不闪烁，何时需要解析积分或导数。 |
| 时间/缓动函数 | #790 Smoothsteps、#967 Smoothstep Integral | smoothstep 不只是 mask，也可以理解为速度曲线和位移积分；适合动画节奏、UI 过渡和 motion blur。 |
| 程序图案/VFX | #979 Glowing Offset Triangles、#344 Isoline triangle | 用三角网格、局部 cell、距离边界和 glow 把基础形状变成可动裂缝或能量图案。 |

### 63 个条目的人工子路线

这章是零基础进入 shader 的工具箱。不要把所有 2D 图案都当“花纹”，要按它们训练的绘制能力拆开：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| shape mask 与 smoothstep 语法 | #78 2d signed distance functions、#227 Smiley Tutorial | #930 2D SDF Toy、#424 Heart - 2D、#385 Shiny Circle | 重点是局部坐标、距离值、填充/描边/软边，而不是图案复杂度。 |
| 曲线、线段、描边与路径距离 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | #216 NEON LOVE、#486 cube wave 3、#552 Waves | 主要问题是最近点、线宽、端点、虚线、路径参数和像素单位线条。 |
| 解析过滤、带限和导数抗锯齿 | #560 Filtered grid、#934 filtered checker | #415 Bandlimited Synthesis 1、#344 Isoline triangle、#429 Smooth Noise Contours、#122 isovalues 3 | 画面看似简单，但主题是 footprint、`fwidth`、解析积分和高频稳定性。 |
| tile、cell id 与规则图案系统 | #173 Hexagons - distance、#657 Straight Flagstone Tiles | #694 Favela、#522 Isometric City 2.5D、#558 Cyberspace data warehouse、#204 Hexagonal Maze Flow | 如果 cell id、局部坐标和边界距离是核心，就按图案系统读，而不是按最终题材读。 |
| 极坐标、log-polar、齿轮与螺旋 | #625 Planetary gears、#442 Ring Twister | #325 Weird Truchet、#487 Jeweled Vortex、#854 Hexagon X5、#400 Segmented spiral whirlpool、#841 Deform - square tunnel | 复杂度来自坐标空间变换，把直线重复变成环、螺旋、隧道或齿形。 |
| 时间函数、Fourier 与运动参数化 | #790 Smoothsteps、#967 Smoothstep Integral | #844 Fourier - interpolation、#153 square wave、#323 Cellular | 学的是函数如何控制速度、路径、周期和相位，不只是画一条曲线。 |
| glow、halo、粒子和轻量 VFX 图形 | #979 Glowing Offset Triangles、#141 Discoteq 2 | #943 smoke rings、#111 Bubbles、#736 Snow、#959 Light Circles | 形状函数负责可读轮廓，亮度衰减、叠层和噪声负责能量感。 |
| 2.5D、UI 和假深度平面组织 | #522 Isometric City 2.5D、#694 Favela | #738 Time Coordinates、#329 Supah frosted glass、#410 Bokeh Paralax、#133 Raymarched Hexagonal Truchet | 仍是 2D 形状，但用排序、层级、透明或浅挤出制造空间错觉。 |

边界判断：如果重点是 hit test、持久状态或控件交互，应转到 Shader 应用/GUI；如果 2D 图案被挤出成真实 raymarch 几何，应转到 SDF 或空间重复；如果重点是插画构图、色板和叙事，应转到风格化插画；如果图案靠反馈状态演化，应转到模拟/多 Pass。

#967 适合和 #790 连读：#790 看函数本身，#967 看平滑速度积分后如何变成位移。#979 则是 2D 形状函数进入 VFX 的好例子，它的“机械裂缝”来自三角 cell、内心 wedge 和局部开合，而不是真正 3D 装甲。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #54 2d signed distance functions / 2D SDF 教程型 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality） | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 | [doc](../../../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md) |
| #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。 | [doc](../../../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md) |
| #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。 | [doc](../../../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md) |
| #101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_fourier_interpolation_mit） | 一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。 | [doc](../../../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md) |
| #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 | [doc](../../../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md) |
| #826 Hexagons - distance / 二维六边形距离函数演示 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 | [doc](../../../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md) |
| #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_glorious_line_sdf_cc0_deep） | 一个面向实用绘制的 2D SDF 线段库示例。它用 LineDistField 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 dFdy 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线… | [doc](../../../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md) |
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep） | 一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲… | [doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md) |

### 横向比较顺序

- 坐标系统、时间驱动与调色：13 个。先读 #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#481 ice and fire / 抖动三角晶格着色器、#959 Ring Twister / 完全 2D 的扭转环带 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- Hash、随机、噪声与 fBM：11 个。先读 #826 Hexagons - distance / 二维六边形距离函数演示、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#313 Favela / “六边形网格里的等距城市生成器”，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 读 ShaderToy 工程、拆函数与调试：5 个。先读 #54 2d signed distance functions / 2D SDF 教程型 shader、#101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader、#177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例，比较代码命名、函数拆分、可视化调试输出和最小可运行骨架，优先抽取可复用学习模板。
- SDF 基元、布尔组合与 Raymarching：5 个。先读 #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#957 2D SDF Toy / 2D SDF 调试与教学 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 空间重复、镜像、折叠与分形距离估计：5 个。先读 #573 Planetary gears / 2D 程序齿轮动画、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep） | 一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲… | [doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md) |
| #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep） | 一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 smoothstep 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而… | [doc](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md) |
| #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 已深读，建议二次审计（reviewed_visual_and_code_sigmoids_sines_2d） | 一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。 | [doc](../../../01-深读源文档/逐篇分析/ltfXzj-_SIG15_sigmoids_n_sines.md) |

本章学习目标：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

## 本章技术分布

- Shader 数量：63
- 难度范围：1-4
- 角色结构：教程 29，案例 20，核心 14
- 预览能力：完整可预览 63
- 整理质量：初次深读 63，二次复查 58，二次审计候选 23

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 63 |
| 技术实现/几何生成/SDF_Raymarching | 44 |
| 技术实现/后处理/抗锯齿 | 30 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 29 |
| 技术实现/渲染与材质/法线_阴影_AO | 22 |
| 技术实现/几何生成/曲线_线段距离 | 20 |
| 技术实现/程序信号/Hash_随机 | 19 |
| 技术实现/音视频与输入/纹理采样 | 14 |
| 技术实现/音视频与输入/鼠标 | 11 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 11 |
| 技术实现/运行能力/依赖外部媒体 | 11 |
| 技术实现/后处理/Bloom_Glow | 10 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 坐标系统、时间驱动与调色（13）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 3 | 教程 | 对周期函数，先对函数本身带限，往往比渲染后模糊更干净。；sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子。；可以把带限看成频率 LOD：像… |
| #481 ice and fire / 抖动三角晶格着色器 | 3 | 教程 | 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 insid… |
| #959 Ring Twister / 完全 2D 的扭转环带 shader | 2 | 核心 | 极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。；伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。；aaSiz… |
| #199 square wave / Fourier epicycle 方波/三角波构造示意 shader | 2 | 教程 | Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费… |
| #266 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 3 | 核心 | exp(log(r)/e) 比直接 pow(r,1/e) 更便于在极端指数下控制。；ceil(radius-angle) 可把连续螺旋切成有节奏的分段珠串。；鼠标控制核心指数，再… |
| #926 Heart - 2D / 极简 2D 心形公式 shader | 1 | 教程 | 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系… |

### Hash、随机、噪声与 fBM（11）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #826 Hexagons - distance / 二维六边形距离函数演示 | 2 | 教程 | 六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中… |
| #219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 3 | 教程 | 程序 tile 不只输出颜色，最好同时输出 id、size、local UV 和边界距离，后续材质会更好接。；从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的… |
| #313 Favela / “六边形网格里的等距城市生成器” | 4 | 核心 | 六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。；用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2… |
| #326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 3 | 教程 | fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；… |
| #961 Isoline triangle / fwidth 等值线三角图案 shader | 3 | 教程 | 画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周… |
| #131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 3 | 教程 | 平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。… |

### 读 ShaderToy 工程、拆函数与调试（5）

合并读法：这一组的价值在可读性。优先抽取函数拆分、命名、调试显示和最小骨架，而不是追求最终画面复杂度。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #54 2d signed distance functions / 2D SDF 教程型 shader | 2 | 教程 | 2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数… |
| #101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 3 | 教程 | 2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。；对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。；用距离到线段的 sig… |
| #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 2 | 教程 | 任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。；把圆角半径限制在 thick.y 内，可以防止圆角超过线宽导致形状翻转。；用 dFdy 做覆盖率尺度，可以让线条在… |
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 1 | 教程 | smoothstep 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。；inverse smoothstep 适合做重参数化，把输出值反推回输入空间。；一阶导数… |
| #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 3 | 教程 | 平滑进入匀速运动时，应对速度 easing 积分得到位置。；smoothstep 常常是速度门控，不一定能直接当位置曲线使用。；过渡期结束后的线性段需要带位移 offset，保证… |

### SDF 基元、布尔组合与 Raymarching（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 3 | 教程 | 曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed d… |
| #957 2D SDF Toy / 2D SDF 调试与教学 shader | 2 | 教程 | 距离场教学应该先画出数值，而不是只画最终形体。；mod(d, interval) 可以快速绘制等距线。；鼠标 trace 是解释 sphere tracing 最直观的方式。；用… |
| #278 Glowing Offset Triangles / 程序化发光三角裂缝 shader | 3 | 核心 | 先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。；三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。；裂缝 glow 可以放在板块背后，以距离场边… |
| #181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 3 | 核心 | 2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚… |
| #39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2 | 案例 | 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shad… |

### 空间重复、镜像、折叠与分形距离估计（5）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #573 Planetary gears / 2D 程序齿轮动画 | 2 | 教程 | 规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数… |
| #364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 3 | 核心 | getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可… |
| #37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 3 | 核心 | Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。；log(length) 加 atan 可以把普通平铺图案变成螺旋隧道。；对描边和填充… |
| #40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader | 2 | 核心 | log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。；六边形网格可用两套错位矩形网格比较最近中心实现。；tile id hash 是生成 Truchet 变化的… |
| #56 Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader | 1 | 案例 | cube hex 坐标适合生成六边形、三角、花形和晶格类图案。；在不同距离度量之间插值，可以让图案在硬几何和柔和波纹之间变化。；RGB 通道轻微错时采样，是制造色差和光谱边缘的简… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（5）

合并读法：这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/抗锯齿、技术实现/程序信号/分形_空间折叠。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #473 tiles, interesting patterns / 短小的旋转 tile pattern shader | 1 | 案例 | fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同… |
| #555 rosace 3c / 短代码极坐标花结 shader | 2 | 案例 | ceil(U) 分格后把格子索引当参数，可以一屏展示大量公式变体。；K.x/K.y*a 是生成不同闭合花结/绕数的紧凑方式。；极坐标 ribbon 只需比较半径和 sin(ang… |
| #982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader | 2 | 案例 | 极坐标里的半径减角度可以快速生成螺旋重复。；ceil / fract 可以把任意连续参数空间切成 cell，再在 cell 内做局部图案。；dot(U, cos(angle + … |
| #508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader | 1 | 案例 | 无状态粒子可以由 cell hash 每帧重建，适合雪、星点、灰尘、火花等背景效果。；多个 cellSize 层叠能模拟视差和深度，不一定需要真实 3D。；用少量像素噪声叠在背景… |
| #30 crumpledWave / 极简坐标反馈 shader | 1 | 案例 | 在循环中直接改写坐标，可以用很少代码制造非线性褶皱。；频率按 i*i 增长时，图案会快速获得细节密度。；用同一个标量驱动 RGB 三个偏移，可以快速得到统一色调的抽象图案。；对水… |

### 风格化插画、海报、笔触与非真实感渲染（4）

合并读法：这一组先找风格来源：轮廓、色板、笔触、纸张/屏幕材质、固定构图或后处理。不要只按题材相似度比较。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #532 Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 4 | 核心 | 等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。；对 2.5D 元素，tile.x+tile.y 是简单可用的绘制深度排序依据。；水岸、道路和建筑 AO 都可以在 ti… |
| #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2 | 案例 | x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输… |
| #953 70s Melt / 正弦迭代 warp 的迷幻色场 | 2 | 案例 | 递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色… |
| #829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader | 2 | 案例 | 科幻 UI 可以由圆、点、线段三类 2D primitive 组合出来。；sin/cos 生成的单位圆向量是最简单的轨道/指针动画。；mod + 条件加速可以做机械式 tick，… |

### 火焰、极光、闪电、等离子与能量线（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/Bloom_Glow、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | 2 | 教程 | 复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。；sdBezier 可用于高质量曲线描边，比折线距离更平滑。；霓虹 glow 可以从 pow(rad… |
| #78 Waves / 极简发光波形 shader | 1 | 案例 | 1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需… |
| #264 Discoteq 2 / 18 行的极简发光线条 shader | 1 | 教程 | smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条… |
| #429 Shiny Circle / 低复杂度的 2D 发光圆环 | 1 | 教程 | 用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图… |

### Bloom、景深、运动模糊、色调映射与风格化后期（3）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/后处理/Bloom_Glow。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #119 Bokeh Paralax / 程序化 2D bokeh 背景 | 2 | 案例 | Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔… |
| #221 Supah frosted glass / 极简 frosted glass 遮罩实验 | 1 | 教程 | 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。… |
| #548 Light Circles / 19 行极简日食 halo shader | 1 | 案例 | 极简 halo 可从 1 / distanceToEdge 开始，再逐步加 clamp 或 tone mapping。；distance(normalize(uv), uv) 是… |

### 相机射线与解析几何求交（2）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 技术实现/后处理/抗锯齿、技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 3 | 教程 | 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳… |
| #883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader | 3 | 教程 | 程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。；Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。；… |

### Shader 内应用、小游戏、GUI 与文字系统（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2 | 教程 | 卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoot… |
| #642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 3 | 核心 | 六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增… |

## 案例详解

### #54 2d signed distance functions / 2D SDF 教程型 shader

- 原站：https://www.shadertoy.com/view/4dfXDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_sdf_soft_shadow_playground_quality）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、抗锯齿、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

**做法拆解**

### 当前代码阅读 代码分得很清楚：先定义 smooth merge、union、subtract、intersect 等组合函数，再定义圆、三角、半圆、盒、线段等距离函数。sceneDist 把多个形状组合成测试场景，sceneSmooth 对周围采样做粗糙平滑，用于 AO。 shadow 是 2D cone marching：从像素向光源方向推进，用距离场估计遮挡和半影。drawLight 结合光源距离衰减、软阴影和光源实体圆。主函数先画背景/grid/AO，再叠加三盏光，最后根据距离场填充橙色物体。 ### 教学拆解建议 - 可抽一页 2D SDF 组合表：union/subtract/intersect/smooth merge。 - 可为 shadow() 画出 cone marching 示意。 - 前端源码重点跳转 sceneDist()、shadow()、drawLight()。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：教程样本。 学习说明： 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 学习要点： - 2D SDF 的价值在统一表示：圆、盒、线段、三角形都返回 signed distance，布尔组合只需要操作距离值。 - 同一个 sce…

**独特亮点**

2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数非常适合作为知识库基础条目。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#957 2D SDF Toy / 2D SDF 调试与教学 shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现

**边界与注意**

- 这是 playground，视觉目标不是单一完整作品。
- 像素坐标写死较多，响应式构图需要改造。
- 软阴影步数固定，复杂场景会有性能和精度取舍。

### #452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现

- 原站：https://www.shadertoy.com/view/ltXSDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是求点到二次 Bezier 的有符号距离。testCross 先做线段侧向测试，signBezier(A,B,C,p) 把采样点放进 Bezier 的重心/参数化关系里，得到稳定的符号判断。 距离部分由 sdBezier 完成。它先在控制点接近共线时轻微扰动 B，避免退化导致求根不稳定；随后根据二次 Bezier 到点距离的导数构造三次方程。solveCubic 分别处理判别式正负两种情况，求出候选根。候选 t 被 clamp 到 [0,1] 后，代码评估三个候选点到 p 的距离，取最小值并乘以符号。 主函数固定 A 和 C，B 由鼠标或时间控制。绘制阶段把 signed distance 映射成橙蓝两侧，用周期函数叠加 iso-lines，并用小圆点和线段显示控制多边形。 ### 教学拆解建议 - 标签建议：Bezier SDF、closest point、cubic equation、signed distance、degenerate case、iso-line debug。 - 手册中建议配公式说明“距离平方求导 -> 三次方程 -> 候选 t -> 最近点”。 - 前端可标注“算法教学型 shader”，避免被误归到普通抽象图案。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。 学习说明： 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程…

**独特亮点**

曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed distance 可视化时同时画控制点、曲线和 iso-lines，能快速验证算法正确性。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#957 2D SDF Toy / 2D SDF 调试与教学 shader、#651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader、#54 2d signed distance functions / 2D SDF 教程型 shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 这里只覆盖二次 Bezier，三次 Bezier 或 spline 需要不同的最近点求解策略。
- solveCubic 的数值稳定性足够教学和实时视觉，但工程字体渲染场景仍需更严格测试。

### #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

- 原站：https://www.shadertoy.com/view/XtBfzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。

**做法拆解**

### 当前代码阅读 单 Image pass，主题是不用 supersampling 或 mipmap，直接解析过滤程序化 2D grid。gridTexture(p) 是朴素版，用 fract(p) 和 step 判断格线，远处或斜视角下会 alias。gridTextureGradBox(p, ddx, ddy) 是过滤版，先估计一个像素在纹理空间里的覆盖宽度 w=max(abs(ddx),abs(ddy))+0.01，再解析积分格线在 [p-w/2, p+w/2] 内覆盖了多少比例。 过滤函数的关键式是把坐标端点 a、b 拆成 floor 与 fract，并用 min(fract(x)*N,1) 计算每个周期内格线占比。最终返回 (1-i.x)*(1-i.y)，相当于 box filter 下的格子填充率。 场景部分是常规解析 raytrace：一个平面和四个球，配软阴影、AO 和简单光照。更重要的是它手动计算 ray differentials：对邻近像素的相机射线求交，再转成当前命中面的纹理坐标差分 ddx_uv/ddy_uv。这样即使不是 rasterizer pipeline，也能给程序化纹理提供过滤 footprint。 屏幕分割由 iMouse.x 或默认阈值控制，左/右分别显示 naive 与 filtered 结果，方便直接比较。 ### 教学拆解建议 - 标签建议：procedural AA、ray differentials、box filter、grid texture、MIT、sampling theory。 - 手册中建议配公式说明 p +- w/2 的 box 覆盖率如何替代 s…

**独特亮点**

程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳定。；教学型 shader 可用屏幕分割同时显示错误版和修正版。；平面和球体都能统一到 texCoords + differentials 接口。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

**边界与注意**

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。

### #101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

- 原站：https://www.shadertoy.com/view/4lGSDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fourier_interpolation_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。

**做法拆解**

### 当前代码阅读 这是单 Image pass，源码为 MIT License。核心数据是 kPath[38]，一组 2D 点坐标。 前半段用 sdSegmentSq() 和 sdPointSq() 绘制原始折线和红色采样点。随后在每个像素里计算路径的离散 Fourier 变换：对 k=0..19，遍历 38 个点，把 x 和 y 坐标分别投影到复指数 vec2(cos(an), sin(an)) 上，得到 fcsX[k] 和 fcsY[k] 两组复系数。 反变换部分按时间 ani 控制进度，在 256 个插值点上求和 20 个频率项：q.x/q.y += w*dot(fcsX/Y[k], ex)/NUM。每个新点和上一个点组成线段，用 sdSegmentSq() 判断当前像素离插值曲线的距离并绘制黑线。最后加轻微 vignette。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 归入 math-visualization、fourier、line-rendering 主题。 - 和 epicycle / Fourier drawing 类条目建立关联。 - 可在前端加一张原始点、折线、插值线的对比说明。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本…

**独特亮点**

2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。；对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。；用距离到线段的 signed-distance 风格测试，可以无贴图绘制细线。；动画只需控制反变换采样上限，就能展示曲线逐步绘制过程。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#54 2d signed distance functions / 2D SDF 教程型 shader、#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#957 2D SDF Toy / 2D SDF 调试与教学 shader、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

**边界与注意**

- 每像素都重新计算 DFT，性能上不是生产写法；真实工具应预计算系数。
- 曲线是周期闭合插值，处理开放路径或尖锐转角时会有 Fourier 过冲。
- 授权为 MIT，可复用时保留版权和许可文本。

### #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

- 原站：https://www.shadertoy.com/view/lsXcWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、SDF_Raymarching、鼠标、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

**做法拆解**

### 当前代码阅读 代码按面部组件拆分：Head 画头部圆形、阴影和高光，Eye 画眼白/瞳孔/高光，Brow 画眉毛，Mouth 画嘴形，Smiley 负责把这些部件组合并镜像左右眼。辅助函数 remap、remap01、within 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。 这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。 ### 教学拆解建议 - 教学书中和 2D SDF glyph、UI HUD、logo shader 放在同一大章。 - 可补“全局 uv -> 局部 rect -> 部件 alpha 合成”的流程图。 - 前端标签建议补 procedural-2d-illustration、smoothstep-mask、noncommercial-license。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 学习要点： - 这篇是 2D procedural illustration 的入门样本：不要先看颜色效果，先看全局 uv 如何被 within 映射到头、眼、眉、嘴等局部矩形。 - 每…

**独特亮点**

卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoothstep mask 加渐变，比硬圆形更接近插画质感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环、#221 Supah frosted glass / 极简 frosted glass 遮罩实验

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。

### #826 Hexagons - distance / 二维六边形距离函数演示

- 原站：https://www.shadertoy.com/view/Xd2GR3
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。

**做法拆解**

### 当前代码阅读 单 Image pass。hexagon 是重点：它先把 2D 坐标变换到倾斜的六边形格坐标 q，通过 floor/fract 得到格子 id 和局部坐标。v = mod(pi.x + pi.y, 3.0) 用于处理三类错位单元，ca/cb/ma 决定当前点属于哪种六边形区域。 函数返回四个量：2D cell id、到边界的距离、到中心的距离。主图用它先画一层灰色蜂窝，再用 noise 生成红色区域遮罩；同一 distance 值还驱动格子内部的同心线和阴影层。 ### 教学拆解建议 - 教学书中标注 restricted，保留机制解释，不派生源码模板。 - 可和 Full Spectrum Cyber、Hexagonal Maze Flow、Digital Brain 对照，整理 hex/Voronoi/grid 三类程序网络。 - 前端标签建议增加 restricted、hex-grid-distance、cell-id-coordinate。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 学习要点： - 六边形网格最好同时输出 cell id、局部 uv、边界距离和中心距离，后续颜色、噪声、动画、hover 都会更方便。 - mod(p…

**独特亮点**

六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中心可以分别控制外轮廓与内部装饰线。；先画灰层再用噪声图层覆盖，是做六边形地图热区的简单方法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#629 Overly satisfying / 极坐标同心弧动画 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 代码是“dirty maths”风格，偏数学技巧展示，不是完整 UI 组件。
- 只做二维图案，没有交互选格、寻路或语义数据绑定。

### #177 Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例

- 原站：https://www.shadertoy.com/view/4tc3DX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_glorious_line_sdf_cc0_deep）
- 技术标签：读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个面向实用绘制的 2D SDF 线段库示例。它用 LineDistField 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 dFdy 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线、填充线、描边线和虚线，mainImage 则把这些能力摆成测试板。 在学习地图里，它适合放在“2D SDF 图形与 UI 绘制”分支。相比复杂场景，它更像一个可以直接搬进工具、调试界面和游戏 HUD 的基础组件。

**做法拆解**

### 当前代码阅读 源码开头明确声明 CC0，并在注释里列出功能：抗锯齿、矩形/正方形/线/圆/圆角矩形、方形或圆形端点、描边、虚线动画、分辨率相关或无关单位。核心函数是 LineDistField，其余 FillLinePix、DrawOutlinePix、FillLine、FillLineDash、DrawOutline 都是围绕它的包装。 LineDistField(vec2 uv, vec2 pA, vec2 pB, vec2 thick, float rounded, float dashOn) 的思路很清楚： 1. 先根据端点 pA/pB 得到线段中点 mid、方向向量 unit、长度 lenD 和垂直方向 perp。 2. 把当前像素 uv 投影到线段局部坐标：dpx 是沿线方向距离，dpy 是垂直线段方向距离。 3. distx 描述超过线段长度端点的距离，disty 描述超过线宽的距离。 4. length(vec2(max(0, distx), max(0, disty))) - rounded 负责圆角区域，min(dist, max(distx, disty)) 则把内部矩形和圆角外部组合成统一 SDF。 5. 如果启用 dash，就用 repeat(dpx/dashScale + iTime) 生成沿线方向的三角波，并通过 max 和原线段距离场相交，切出虚线段。 抗锯齿来自导数。像素单位函数里先取 scale = abs(dFdy(uv).y)，把用户输入的像素线宽换算到当前 UV 空间；最终用 saturate(df / scale) 把 SDF 距离变成覆盖率。UV 单位函数则直接…

**独特亮点**

任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。；把圆角半径限制在 thick.y 内，可以防止圆角超过线宽导致形状翻转。；用 dFdy 做覆盖率尺度，可以让线条在不同分辨率下保持平滑边缘。；描边、虚线、圆端点都能作为同一个 SDF 的变体，而不需要维护多套绘制函数。；端点调试标记对这类几何工具很有价值，能快速发现坐标和单位问题。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader、#54 2d signed distance functions / 2D SDF 教程型 shader、#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

**边界与注意**

- 作者注释里也提示 outline 形状可能仍有小 bug，实际工程使用前要按目标场景测试。
- dFdy(uv).y 假设局部尺度较规整，复杂非均匀变换下可能需要更稳健的 fwidth。
- 这是 2D 屏幕图形工具，不是 3D SDF raymarching 场景。

### #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

- 原站：https://www.shadertoy.com/view/st2BRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep）
- 技术标签：读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲率变化，让学习者能比较 polynomial、rational、piecewise 和 trigonometric 过渡在端点平滑度、中心斜率和连续性上的差异。 在学习地图里，它应作为“塑形函数与边缘控制”的基础参考。很多高级 shader 的材质边缘、体积淡出、动画曲线和 SDF 软边，最后都会落到这类 0..1 过渡函数的选择。

**做法拆解**

### 当前代码阅读 核心函数是： 返回值 .x 是 smoothstep 函数值，.y 是 inverse smoothstep，.z 是一阶导数。九个 id 对应九类曲线： 1. Cubic Polynomial：经典 x*x*(3-2*x)。 2. Quartic Polynomial：非对称四次式。 3. Quintic Polynomial：常见 smootherstep，端点更平滑。 4. Quadratic Rational。 5. Cubic Rational。 6. General Rational，带参数 k。 7. Piecewise Polynomial。 8. Piecewise Quadratic。 9. Trigonometric：0.5-0.5*cos(pi*x)。 这个函数的教学重点是：smoothstep 不是单一公式，而是一类“从 0 到 1、端点可控、导数形状不同”的过渡函数。不同公式在端点速度、中心斜率、对称性、是否有闭式 inverse、二阶导数连续性上都不同。 mainImage 先把屏幕分成 3x3： 每个格子再分成左右两块。左块 pa 画 identity 灰线、smoothstep 蓝线和 inverse 绿线。曲线到像素的距离不是简单 abs(y-f)，而是除以 sqrt(1+df*df)，等价于按曲线斜率修正的近似法向距离，让不同斜率下线宽更稳定。 右块 pb 画导数。dy1 = f.z 是一阶导数，缩放后用黄色曲线显示；dy2 通过对一阶导数做有限差分得到，用红色曲线显示；代码还算了 dy3 来给二阶导数曲线做斜率修正。piecewise 变体在中点有二阶导…

**独特亮点**

smoothstep 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。；inverse smoothstep 适合做重参数化，把输出值反推回输入空间。；一阶导数描述速度，二阶导数描述曲率，调动画时比只看函数值更可靠。；画函数曲线时使用斜率修正距离，可以避免斜率大处线条变粗。；MIT 许可让这篇成为可复用基础公式库的好来源。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#54 2d signed distance functions / 2D SDF 教程型 shader、#957 2D SDF Toy / 2D SDF 调试与教学 shader、#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#101 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

**边界与注意**

- 这是函数图谱，不是最终视觉效果案例，需要结合其它 shader 才能看到实际美术影响。
- 部分 inverse 没有闭式解，源码用 -1 占位，不能直接用于所有变体。
- Piecewise 变体在中点可能有导数连续性问题，使用时要根据视觉需求选择。

### #883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

- 原站：https://www.shadertoy.com/view/XlcSz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlcSz2-filtered_checker_box_2D_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_analytic_checker_filtering_deep）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、纹理采样、抗锯齿
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画面用竖直分割线对比未滤波点采样和解析滤波结果。 在学习地图里，它是“程序纹理也需要 mipmap 思维”的案例。没有贴图不等于没有采样问题，pattern 函数必须知道当前像素覆盖范围。

**做法拆解**

### 当前代码阅读 未滤波版本非常简单： 它直接按整数格子做 xor，结果只有 0 或 1。问题是当一个像素覆盖多个棋盘格时，这个函数仍然只采一个点，必然 alias。 滤波版本 checkersTextureGradBox 接受 UV 和两个导数： w 是当前像素在 UV 空间里的 footprint 近似宽度。后面的公式可以理解为对周期 checker 函数做 box filter 积分，得到当前像素覆盖区域内黑白格的平均值。w 越大，结果越接近 0.5；w 越小，结果越接近锐利 checker。 这个 shader 没有只依赖 dFdx(uv)，而是演示了 ray tracing 场景里的 ray differentials。主函数先计算当前像素、右侧像素、上方像素对应的相机射线： 命中表面后，把相邻像素的射线与当前命中点切平面相交，得到 ddx_pos 和 ddy_pos。再通过同一个 texCoords 函数把这些位置转成 UV 差分： 这一步很重要：在 ray traced / raymarched 表面上，纹理 footprint 不是简单屏幕坐标导数，尤其是球面、斜面和远距离地面。显式 ray differentials 能更准确地估算当前像素覆盖多少 UV。 场景本身由解析球和地面组成。intersect 做 ray-sphere/ray-plane 求交，texCoords 对地面使用 xz，对球使用经纬坐标，doLighting 加上软阴影、环境遮蔽和基础光照。鼠标控制分割线位置，分割线左侧用未滤波 checker，右侧用解析滤波 checker。 ### 教学拆解 建议按六步读： 1. 先…

**独特亮点**

程序 checker、stripes、grid 等高频 pattern 都需要解析过滤。；Ray traced 表面可以通过相邻像素射线和切平面估算 UV footprint。；当 footprint 很大时，checker 平均值应趋向 0.5，而不是继续黑白跳变。；用屏幕分割线对比滤波前后，是展示抗锯齿算法的有效方式。；程序纹理函数最好设计成接收导数或 footprint 参数。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#221 Supah frosted glass / 极简 frosted glass 遮罩实验

**边界与注意**

- 这是 box filter 近似，不是任意形状 footprint 的精确积分。
- 经纬球面 UV 在极区和 seam 仍有映射问题，滤波不能解决所有畸变。
- 只演示 checker，一般 procedural noise/图案需要各自推导滤波方式。

### #957 2D SDF Toy / 2D SDF 调试与教学 shader

- 原站：https://www.shadertoy.com/view/XsyGRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsyGRW-2D_SDF_Toy.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_2d_sdf_debug_distance_trace_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、2D SDF 图形、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracing 的简洁可视化工具。 在学习地图里，它是“距离场概念可视化”的基础案例。它不追求美术复杂度，而是把调试图本身做成学习材料。

**做法拆解**

### 当前代码阅读 开头两个宏控制实验内容： SCENE 选择采样函数，DISPLAY 选择显示方式。当前 SCENE==3： 也就是两个运动圆的 hard union。SCENE==4 则使用 shape_circles_smin 做 smooth union。 基础 SDF 很标准： smin 是平滑并集： 显示层分四类。draw_distance 用距离值做蓝黄渐变，再叠加等距线： d2 是零等值线，d0/d1 是粗细不同的 distance contour。draw_solid 只显示形体内外；draw_polarity 用不同小图案表示正负区域；draw_line 负责抗锯齿边线。 draw_trace 是教学重点。它从鼠标位置 ro 出发，方向指向原点： 每一步读取当前位置到最近表面的距离 t，画出这个安全半径圆，然后沿 ray 前进 t。这就是 sphere tracing 在 2D 中的直观版本。鼠标按下时，主函数把这条 trace 叠加到当前显示模式上。 ### 教学拆解 建议按六步读： 1. 先读 shape_circle，理解 length(p)-r 的正负意义。 2. 再读 min(circleA,circleB)，理解 hard union。 3. 再读 smin，理解 smooth union 如何改变连接处。 4. 再读 draw_distance，理解等距线和零等值线如何画。 5. 再读 draw_solid/draw_polarity，区分实体 mask 和 signed distance。 6. 最后按住鼠标读 draw_trace，理解 raymarch 每步为什么可以走当前…

**独特亮点**

距离场教学应该先画出数值，而不是只画最终形体。；mod(d, interval) 可以快速绘制等距线。；鼠标 trace 是解释 sphere tracing 最直观的方式。；用宏切换 scene/display 很适合小型 shader 实验台。；2D SDF 的工具函数可以直接迁移到 UI、图标、mask 和调试 overlay。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#54 2d signed distance functions / 2D SDF 教程型 shader、#651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 它是调试工具，不是完整美术场景。
- 宏切换需要改源码，前端没有运行时菜单。
- draw_trace 是 2D 演示，不包含 3D 法线、阴影或相机问题。

### #219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader

- 原站：https://www.shadertoy.com/view/7tKGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tKGRc-Straight_Flagstone_Tiles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_mit_component）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、解析几何求交、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

**做法拆解**

### 当前代码阅读 这是 Common + Image。Common 提供 smin/smax、iq cosine palette 和 David Hoskins 的 MIT hash12()；Image 实现 asymmetric rectangular flagstone tiling。 关键路径： - randSpan(p) 根据 tile grid 点返回一个 0.2 到 0.8 左右的 span；启用 ANIMATED 时 span 随时间变化。 - mainImage() 先把屏幕坐标转成 tiling 空间，SCROLLING 时整体随时间平移。 - 通过两次随机 span 判断当前点落在哪个不规则矩形区域，并算出 id。代码先确定 tile id，再由 id 周围四个 corner 的 span 推导尺寸。 - puv = (uv - id - s0) / s 是当前 tile 的局部 UV；这样每块砖都能独立采样同一张纹理，避免全局纹理贯穿所有块。 - b = (.5 - abs(puv - .5)) * s 计算到砖边界的距离，用 smin() 做圆角/软边。 - texture(iChannel0, puv) 给每块砖内部叠加材质纹理，palette(hash12(id)) 用 tile id 生成稳定色相。 - GLOW、SHOW_CHECKER、SHOW_GRID、SHOW_ID、SHOW_UV 等宏提供调试视图。 这个样本适合学习“procedural tiling 的数据输出”：不仅要知道边界距离，还要得到 tile id、tile size 和 local UV，这样后续才能给每块…

**独特亮点**

程序 tile 不只输出颜色，最好同时输出 id、size、local UV 和边界距离，后续材质会更好接。；从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。；局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。；调试宏如 SHOW_ID、SHOW_UV、SHOW_GRID 对写 tiling 算法很有价值，建议保留。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#84 smoke rings / 2D 程序烟环、#826 Hexagons - distance / 二维六边形距离函数演示、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

**边界与注意**

- Common 中 hash12() 来自 David Hoskins 的 MIT Hash without Sine，复用时保留许可文本。
- 这是 2D pattern demo，不含真实法线、位移、光照或 3D raytraced 厚度。
- 当前 ANIMATED 会让砖块尺寸随时间变化，做静态材质时需要关闭或固定随机 span。

### #313 Favela / “六边形网格里的等距城市生成器”

- 原站：https://www.shadertoy.com/view/ldGcDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldGcDh-Favela.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_musicstream_unused）
- 技术标签：Hash、随机、噪声与 fBM、大型场景组织、材质 ID、模块化与镜头、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Image，复杂度为 medium/high。Common 提供 hash、value noise、fBm 和调色函数；Image 负责六边形坐标、tile 分类、窗户/门/树/水箱绘制、面片阴影和日夜后处理。 主要技术归类为：hexagonal tiling、isometric 2D drawing、procedural city generation、hash-based tile variation、distance-field shapes、fBm wall texture、day-night palette/light transition。 - GLSL 行数：508 - GLSL 字节数：17754 - 主要函数名：dfDiamond, fbm, getHex, hash, hash2, hex, mainImage, noise, palette, rect, rem, stripes - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 20 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://sound…

**独特亮点**

六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。；用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2D 中画出立体小方块。；条纹函数相交能快速生成窗户阵列，再用偏移 mask 做内缩和 bevel。；局部 hash 控制 tile 类型，能在没有数据结构的情况下生成复杂城市分布。；day/night 不必重算几何，只需在最终颜色层混合并对窗户 mask 加亮。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#961 Isoline triangle / fwidth 等值线三角图案 shader、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#798 Triangle Grid Contouring / 三角网格等值线绘制实验

**边界与注意**

- 源码头部声明 CC BY-NC-SA 3.0，复用需署名、非商用和同方式共享。
- JSON 中的 musicstream 缺失不会影响当前源码画面，但会让能力矩阵标记为 资源缺口；后续可考虑在预览能力中识别“声明输入但未采样”的情况。
- 几何完全是 2D 绘制，无法自由旋转相机或导出真实模型。

### #326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

- 原站：https://www.shadertoy.com/view/ldscWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldscWH-Smooth_Noise_Contours.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

**做法拆解**

### 当前代码阅读 单 Image pass。作者的目标是不用超采样也得到接近抗锯齿的 contour line。关键函数是 sFract：它用 fwidth(x) 估计屏幕空间变化宽度，再把普通 fract 变成边界平滑的 fractional value；sFloor 则由 x - sFract(x) 得到平滑 floor。 噪声部分使用 hash33、r2 和 tetraNoise 生成类似 simplex 的三维噪声。func 把噪声值做轻微量化/锥形处理，mainImage 在原点周围取四个偏移采样，用差值推导边缘和高光，再通过 rotHue 和多段混色得到当前的暖色等高线外观。 ### 教学拆解建议 - 标签建议：fwidth、smooth fract、smooth floor、contour AA、程序等高线、Shane noise。 - 手册中可补一个 fract 跳变与 sFract 平滑边界的曲线图。 - 应与 raymarch cone AA 区分：本条过滤的是 2D/函数域 discontinuity。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。 学习要点： - fwi…

**独特亮点**

fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；用几次邻域采样估计边缘高光，成本比完整法线/光照低。；颜色映射可放在最后，先保证 contour mask 本身稳定。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

**边界与注意**

- 抗锯齿质量依赖导数函数，极端缩放或非标准渲染管线下可能变化。
- 它是视觉化等高线，不是带真实高度单位的地形数据。
- 大部分技巧服务于 2D 程序纹理，不能直接解决 3D raymarch 表面的 aliasing。

### #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

- 原站：https://www.shadertoy.com/view/WtScDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtScDt-Bandlimited_Synthesis_1.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、抗锯齿、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。fcos 实现 box-filtered cosine：cos(x) * sin(0.5*w)/(0.5*w)，当一个像素内振荡频率过高时衰减该频率。mcos 根据鼠标/模式选择 raw cosine 或 filtered cosine。 getColor 把多个不同频率的 cosine 分量叠加成调色函数。mainImage 用扭曲坐标生成大量高频线网，左/右区域分别展示 naive 与 band-limited 结果。 ### 教学拆解建议 - 标签建议：bandlimiting、analytic filtering、fwidth、cosine palette、反演高频、MIT。 - 手册中应保留公式推导，并解释 sin(w/2)/(w/2) 为什么会衰减高频。 - 可加入与 supersampling 的对比：解析过滤更便宜，但需要知道函数形式。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 学习要点： - 对周期函数，先对函数本身带限，往往比渲染后模糊更干净，因为 alias 在生成阶段就被抑制。 - sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子，w=fwidth(x) 表示当前…

**独特亮点**

对周期函数，先对函数本身带限，往往比渲染后模糊更干净。；sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子。；可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉。；这类演示图应保留 naive/filtered 对比，便于学习者直观看差异。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

**边界与注意**

- 示例只覆盖 cosine 合成，对任意程序纹理需要推导对应过滤公式。
- 鼠标模式会影响分屏/对比，截图只记录当前默认状态。
- 高级过滤概念需要配合公式解释，单看画面容易误认为普通模糊。

### #961 Isoline triangle / fwidth 等值线三角图案 shader

- 原站：https://www.shadertoy.com/view/Xt3yDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt3yDS-Isoline_triangle.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。

**做法拆解**

### 当前代码阅读 源码核心是用 fwidth 画抗锯齿 isoline。tetraNoise 是 simplex-ish 三维噪声；为了让噪声重复移动而不出现硬接缝，smoothRepeatStart/End 对同一轴采两组错相位坐标，再用正弦权重混合。多层不同尺度/方向的噪声相乘后，再和线性梯度混合，使等高线有统一流向。 线条生成流程很清楚：spacing=1/50 将连续噪声取模分成等值带，随后把 sawtooth 变成 triangle wave，再除以 fwidth(noise/spacing) 得到屏幕空间宽度稳定的线。sTri 给出一个尖角三角形距离，smoothstep 把三角形周围的线宽从粗到细过渡，形成三角形剪影附近的挤压感。 ### 教学拆解建议 - 标签建议：等值线、标量场、fwidth 抗锯齿、可平滑重复噪声、SDF 控制线宽、黑白图案。 - 教学中应单独解释为什么对连续场求导，而不是对最终线条求导。 - 可扩展练习：把三角形换成文字或任意 SDF，让线条围绕形状发生密度变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。 学习说明： 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。 学习要点： - 这篇的核心是连续标量…

**独特亮点**

画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周围场。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#798 Triangle Grid Contouring / 三角网格等值线绘制实验、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 只输出黑白图案，没有材质和空间光照。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例

- 原站：https://www.shadertoy.com/view/4sdXDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sdXDX-Smooth_Voronoi_Contours.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、高度场追踪、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。smoothVoronoi 遍历周围 -1..2 的 4x4 cell，对每个 feature point 计算距离平方后累积 1/pow(d, falloff)，最后再取反幂，得到类似 metaball 的平滑 Voronoi 值。func2D 混合两层不同频率的 smooth Voronoi，并 sqrt 改变分布。 抗锯齿核心不是多采样，而是数值梯度。主函数用两个偏移点估算 f 的梯度长度 g，然后取 1/max(g,0.001)。等值线由 cos(f*freq*TAU) 产生，线宽再乘上 g*iResolution.y*0.0125，让函数变化快的地方自动变窄、变化慢的地方自动变宽。最后按 contour value 混合灰白、荧光绿和局部红色。 ### 教学拆解建议 - 标签建议：smooth Voronoi、inverse power field、contour AA、数值梯度、等值线、Shane。 - 手册中应对比硬 Voronoi min 与 inverse-power smooth Voronoi 的场形状。 - 可作为“contour 线宽等于像素宽度除以标量场梯度”的公式案例。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值…

**独特亮点**

平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。；cos(f*freq*TAU) 比直接 fract 更容易做亮线 band。；单独保留 func2D，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#313 Favela / “六边形网格里的等距城市生成器”、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

**边界与注意**

- 每像素会多次调用 4x4 邻域 Voronoi，虽然是 2D，成本仍高于普通噪声。
- 颜色是展示型调色，不包含材质或空间信息。
- 数值梯度 epsilon 与分辨率、频率相关，换尺度后要重调平滑因子。

### #532 Isometric City 2.5D / 纯 2D 片元实现的等距城市

- 原站：https://www.shadertoy.com/view/MljXzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MljXzz-Isometric_City_2.5D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理作为 tile noise。代码先定义水、建筑、道路、草地、树木等固定调色板，以及 tile 类型常量。TileID(tile) 通过采样 iChannel0 决定水/草/岛，再按 tile 坐标每 4 格生成 x/y 道路和交叉口。 主函数把屏幕像素转换成等距坐标：iso = ((x+2y)/ISO_TILE, (x-2y)/-ISO_TILE)。同一像素还会计算用于水边界的 waterIso 和右移半格的 isoR。基础层先绘制水面、岸边阴影、草地、道路和车道线，并根据周围 tile 类型处理海岸接缝。 建筑和树通过手写 painter/zbuffer 完成。DrawBuilding 接收候选 building tile 和高度 h，把像素重新投影到建筑局部等距坐标，分别判断 roof、right wall、left wall，并按 depth=tile.x+tile.y 更新 zbuffer。DrawTree 用类似方式画树冠和树干。主函数对 2x2、3x3、4x4、5x5 网格候选楼房依次测试，最后在空草地上画树。 ### 教学拆解建议 - 标签建议：isometric tile、2.5D rendering、manual zbuffer、tile rules、water edge、procedural city。 - 手册中建议拆出“屏幕坐标 -> 等距 tile -> tile 类型 -> 对象候选 -> zbuffer”流程。 - 前端可标注“非 raymarch/非 mesh”，方便和 SDF 城市、体素城市区分。 ### 学习拆解与改写 …

**独特亮点**

等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。；对 2.5D 元素，tile.x+tile.y 是简单可用的绘制深度排序依据。；水岸、道路和建筑 AO 都可以在 tile 邻域里用规则判断完成，成本很低。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader、#798 Triangle Grid Contouring / 三角网格等值线绘制实验

**边界与注意**

- 场景规则固定，建筑类型和城市布局变化有限。
- 手写 zbuffer 只覆盖预设元素，扩展到复杂遮挡需要继续增加规则。

### #573 Planetary gears / 2D 程序齿轮动画

- 原站：https://www.shadertoy.com/view/MsGczV
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsGczV-Planetary_gears.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码定义 Gear 结构，包含时间、齿轮半径、齿高、齿圆润度、齿数、内/外边界半径和颜色。 GearFunction 是核心形状函数：先把点转成极坐标 r 和 a，再用 sin(g.t + g.teethCount*a) 生成周期齿形，通过 logistic 形式压缩成较圆润的齿顶/齿根。gearR 和 diskR 的大小关系决定这是外齿轮还是内边界。GearDe 对 GearFunction 做数值梯度，使用 f/|grad(f)| 得到更稳定的边界距离估计。 GearShadow 用偏移后的半径距离生成软阴影，DrawGear 用 smoothstep(eps,-eps, GearDe(...)) 把距离转成覆盖率，再把当前颜色和齿轮颜色混合。mainImage 先画 8 个围绕中心旋转的内齿轮，再画外圈齿轮，形成行星齿轮结构。 ### 教学拆解建议 - 补一节“隐式函数、距离估计、抗锯齿覆盖率”的小教程。 - 对比 polar gear、regular polygon、flower/rose curve 的共同写法。 - 标注它是视觉啮合，不是严格机械运动约束。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计。难度 2，定位：教程样本。 学习说明： Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为…

**独特亮点**

规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数做数值梯度，可用 f/|grad(f)| 得到可抗锯齿的距离估计。；2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。；用 eps = 2.0/iResolution.y 把边缘宽度绑定到像素尺寸，能保持分辨率稳定。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader

**边界与注意**

- 齿轮啮合是视觉近似，不是严格机械约束或物理模拟。
- 使用数值梯度会增加函数调用次数，复杂图案中要留意性能。
- 没有明确源码许可证标记，作为改写参考时应保留来源链接并避免直接复制完整函数。

### #278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

- 原站：https://www.shadertoy.com/view/flt3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/flt3zl-Glowing_Offset_Triangles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_glowing_offset_triangles）
- 技术标签：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

**做法拆解**

### 当前代码阅读 单 Image pass。源码里有一个纹理输入，但默认 TEXTURE 宏是注释掉的，因此当前主要效果不依赖外部图片；画面由程序三角网格生成。 代码先用 skewXY/unskewXY 把屏幕坐标映射到偏斜三角网格，再通过 sdTri、sdTriR、inCentRad 等函数得到每个三角单元及其内心结构。核心做法是把大三角拆成围绕内心的 3 个 wedge 小三角，用 hash 和 iTime 控制边是否打开，以及中心点向对边偏移的程度。 裂缝发光由 GLOW 分支和噪声扰动控制，板块表面用法线近似、diffuse/specular 和 face decoration 增加立体感。OFFSET_TRIS、OUTER_FACE_DECO、ANIMATE 等宏决定是否启用偏移三角、外圈装饰和动画。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture shared image texture, default code path not used | 0:4dfGRr | ### 教学拆解建议 - 运行时打开/关闭 TEXTURE 和 FACE_DECO，比较纹理分支对最终观感的影响。 - 把三角网格拆分逻辑单独整理成可复用算法卡。 - 记录哪些宏适合暴露给前端 shader 实验面板。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、…

**独特亮点**

先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。；三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。；裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。；用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#313 Favela / “六边形网格里的等距城市生成器”、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习

**边界与注意**

- 单 pass 代码很长，宏分支较多，阅读时需要先确定实际启用的定义。
- 默认没有用外部纹理，但 metadata 仍记录了 texture 输入，知识库里要标注“输入存在但默认不采样”。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

- 原站：https://www.shadertoy.com/view/llSyDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llSyDh-Hexagonal_Maze_Flow.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

**做法拆解**

### 当前代码阅读 hex 是基础六边形等值函数，getHex 返回当前点在最近 hex cell 的局部坐标和唯一 cell ID。dots 生成背景点阵，dfPol 定义圆弧距离，df 则把点阵/纹理应用到 Truchet 弧线上。 主函数先把屏幕坐标缩放并随时间平移，取出 hex cell 后用 cell ID hash 决定是否翻转局部坐标。每个六边形里比较三条候选弧 da/db/dc 的距离，选择最近的一条作为 Truchet 路径；随后用 dBord、arcBord 和多层距离阈值生成管道边框、迷宫墙、点阵和伪光照。流动感来自沿弧的 polar coordinate 动画。 ### 教学拆解建议 - 教学书中和 Hexagons - distance 形成“hex coordinate -> hex Truchet”的递进。 - 可补“arc distance + polar angle 作为流动 UV”的解释图。 - 前端标签建议增加 hex-truchet、flowing-pattern、pseudo-3d-layering。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。 学习要点： - getHex 同时…

**独特亮点**

getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。；沿弧的 polar angle 可作为纹理/流动动画坐标。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#56 Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#961 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 它是二维伪 3D，没有真实深度或可绕行几何。
- 图案规则性强，作为自然纹理使用会显得过于装饰化。
- 迷宫连通性来自局部随机翻转，不是解谜意义上的路径规划。

### #481 ice and fire / 抖动三角晶格着色器

- 原站：https://www.shadertoy.com/view/MdfBzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdfBzl-ice_and_fire.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码先定义三角晶格和笛卡尔坐标互转矩阵 tri2cart/cart2tri，再用 randCircleSpline 为每个整数格点生成随时间平滑移动的扰动点。这个 spline 基于 Catmull-Rom，在整数时间取 hash 出来的圆内随机点，保证格点位置不会突跳。 主函数把像素转换到三角晶格坐标，预计算周围 3x3 共 9 个扰动点，然后遍历 2x2 个 quad，每个 quad 拆成上下两个三角。tri_color 对每个三角计算 barycentric 坐标、到三条边的距离和有符号内外距离，只在距离边界半个像素范围内参与加权。颜色由三角顶点 hash 混合出 palette index，再用 barycentric 插值得到平滑色彩。 ### 教学拆解建议 - 标签建议：三角晶格、Catmull-Rom 随机动画、barycentric、程序 AA、palette interpolation。 - 手册中应画出 cart2tri 定位 -> 邻域顶点 -> quad 拆三角 -> barycentric 上色。 - 可与 Delaunay/Voronoi 区分：本条是扰动规则三角格，不是拓扑会翻边的剖分。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。 学习说明： 一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿…

**独特亮点**

三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。；以距离三角边界的 smoothstep 做权重，可以给程序化三角剖分提供稳定 AA。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader、#313 Favela / “六边形网格里的等距城市生成器”、#959 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 这是 2D triangulation 演示，没有真实 Delaunay 翻边优化。
- 颜色完全由 hash 和 palette 决定，语义层次较少。
- 三角邻域范围固定，极端扰动或尺度变化时需要重新验证覆盖范围。

### #642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader

- 原站：https://www.shadertoy.com/view/NlK3Wt
- 深读：[doc](../../../01-深读源文档/逐篇分析/NlK3Wt-Cyberspace_data_warehouse.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Hash_随机、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 hex grid 到等距 cube 的赛博数据仓库 shader。它把每个六边形 cell 拆成方块顶面和侧面，在格子上生成开合孔洞、升降发光球和闪烁数据像素，形成无限滚动的蓝色数据空间。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是把 2D hex grid 变成等距立方体。getHex 来自 Shane 的极简六边形网格工具，返回当前 hex cell 和局部坐标。HexToSqr 再把 hex 局部坐标划分成 cube top/right/left 三个面，使一个六边形 tile 看起来像等距立方体。 sphere(hx, st, sm, R) 给每个 cell 生成数据球和孔洞动画。局部时间 T 用 cell hash 错开相位；孔洞直径先打开、保持、再关闭，发光球的 y 高度同步升起、停留、下沉。函数同时负责孔洞内壁、孔边亮线、球体高光和颜色过渡。 pixel(hh, sm, st, s, n, R, C) 在 cube 面上绘制 10x10 风格的数字块。每个像素块由局部 id 和 hash 决定是否亮起，颜色受面朝向影响，侧面还会混入球体反射。tile(uv, C) 组合当前 cell 和邻近几个 cell 的像素块，并在顶面或侧面放置球/反射。 主函数先做屏幕坐标归一化、缩放脉冲、径向畸变和随时间平移，再绘制 tile。因为所有内容都基于 cell id/hash，本质上是一张无限滚动的等距数据地面。 ### 教学拆解建议 - 标签建议：isometric tile、hex grid、cyberspace UI、cell hash animation、data pixels、fake cube。 - 手册中建议画出 hex local coord -> cube face -> sphere/pixel modules。 - 可和 Isometric City 对比：本条是 …

**独特亮点**

六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增加空间感。；数据块这类 UI 细节适合用小网格 id/hash 绘制，不需要纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#264 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- 等距立体是 2D 构造，不是真实 3D camera 或 raymarch 场景。
- 视觉依赖蓝色发光调色，换主题需要重写 face lightness 和 ramp。
- 局部遮挡关系由绘制顺序近似，复杂物体叠加会受限制。

### #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader

- 原站：https://www.shadertoy.com/view/sdBSWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、抗锯齿、Blur_Gaussian_Bokeh、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 smoothstep 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而不是把 easing 函数直接套到位置上。 在学习地图里，它是“shader 动画要分清位置、速度和加速度”的案例。蝴蝶只是载体，真正可复用的是 position_good 这种时间函数。

**做法拆解**

### 当前代码阅读 核心对比只有两个函数。错误写法： 这看起来合理：smoothstep 从 0 到 1，乘上 t 后好像从静止过渡到 position=t。问题是 smoothstep 在这里相当于速度系数，但代码却把它直接乘到位置上。过渡结束时位置已经走到 T，而正确的“速度从 0 积分到 1”的位移只应该是 0.5*T 左右。它会导致运动相位不连续或提前。 正确写法是 smoothstep 的积分： 如果速度是 smoothstep(0,T,t) = 3f^2 - 2f^3，对时间积分得到 T*(f^3 - 0.5*f^4)，也就是源码里的 f*f*f*(T - 0.5*t)。当 t>=T 后，速度已经恒定为 1，位置应继续线性增加，但要减去过渡期少走的 0.5*T。 butterfly 函数负责画蝴蝶。它用左右对称、极坐标角度、半径阈值、若干点距离场和 fwidth 抗锯齿生成翅膀、黑边、白点和橙色纹路。它本身也值得学习 2D 形状绘制，但在本条目里是承载运动对比的视觉对象。 主函数把屏幕分成左右两边： 然后用 wing 计算翅膀角度： 这意味着左右蝴蝶使用同样的绘制代码，只是驱动翅膀运动的 position function 不同。shader 还做了 AA 次子采样，并给时间加入一点随机抖动，减少快速翅膀运动的锯齿和 strobing。 ### 教学拆解 建议按五步读： 1. 先读 position_bad。指出它把速度门控误当成位置门控。 2. 再手推 position_good。把 3f^2-2f^3 对时间积分到 f^3*(T-0.5t)。 3. 再读 t>=T 分支。过渡结束后位置应继续匀速，…

**独特亮点**

平滑进入匀速运动时，应对速度 easing 积分得到位置。；smoothstep 常常是速度门控，不一定能直接当位置曲线使用。；过渡期结束后的线性段需要带位移 offset，保证位置连续。；左右并排比较错误/正确版本，是讲清时间函数的好方式。；快速周期动画可以用子采样和时间抖动降低闪烁。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#452 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#957 2D SDF Toy / 2D SDF 调试与教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

**边界与注意**

- 蝴蝶绘制代码较长，容易掩盖真正教学重点；阅读时应先抓两个 position 函数。
- 该积分只对应 smoothstep 速度，换成其他 easing 需要重新积分。
- 它讲运动曲线，不是生物学翅膀模拟或物理动力学。

### #738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

- 原站：https://www.shadertoy.com/view/WdK3Dz
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdK3Dz-NEON_LOVE.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、2D SDF 图形、Bloom_Glow、色调映射、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

**做法拆解**

### 当前代码阅读 getHeartPosition 使用经典 heart curve 参数方程生成心形点。getSegment 每帧沿心形轨迹取 8 个点，使用相邻点的中点构造多段 quadratic Bezier，并通过 sdBezier 计算当前像素到这些曲线段的最小距离。两个 segment 使用不同 offset，因此显示成两条相隔的心形笔划。 getGlow(dist, radius, intensity) 用 pow(radius/dist, intensity) 生成霓虹外发光，核心则用 smoothstep 做白色细线。主函数先渲染粉色段，再渲染蓝色段，最后做 1-exp(-col) tonemap 和 gamma。 ### 教学拆解建议 - 教学书中和 2D SDF glyph、Bezier neon、trail glow 放在一组。 - 可补“参数曲线采样点如何变成连续 Bezier 距离场”的过程图。 - 前端标签建议补 bezier-sdf、parametric-curve、neon-glow-template。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。 学习要点： - 复杂曲线可先采样成点，再用相邻中点组成连续…

**独特亮点**

复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。；sdBezier 可用于高质量曲线描边，比折线距离更平滑。；霓虹 glow 可以从 pow(radius/dist, intensity) 开始，再加白色核心。；多个 offset segment 能制造“沿路径流动”的动画。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#78 Waves / 极简发光波形 shader、#264 Discoteq 2 / 18 行的极简发光线条 shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环

**边界与注意**

- Common 里是 MIT 风格许可，复用时保留版权和许可文本。
- 源码注释提到锐角处远场 SDF 会有 crease，作者也引用了修复方向。
- 当前效果是局部心形笔划，不是完整文字排版系统。

### #439 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目

- 原站：https://www.shadertoy.com/view/ltfXzj
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfXzj-_SIG15_sigmoids_n_sines.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sigmoids_sines_2d）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期、抗锯齿、Blur_Gaussian_Bokeh、可完整预览、反馈 Buffer、流体模拟、时间累积
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。代码很短，核心只有 sigmoid()、iter()、scene() 和 mainImage()。 sigmoid(x) 使用 x/(1+abs(x))，把任意值压到有限范围。iter(p, a, wt, ws, t, m, stereo) 构造四个 phase，使用时间频率 wt、空间频率 ws、角度 a、局部 zoom 和 stereo/pan 偏移生成四组 sine，再把它们求和后过 sigmoid。 scene() 不是循环写法，而是手工串起 p0 到 p13：反复把上一次的函数值当成下一次的 m 或除数，形成非线性反馈感。颜色由若干 p 值组合成 r/g/b，并用 canary = min(abs(p1), abs(p2), ...) 找接近零的边界，再用很陡的 sigmoid 把边界压暗/提边。mainImage() 对 scene() 采样 9 次，既做抗锯齿也做极小时间偏移的 motion blur。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与真正 self-feedback shader 对比，整理“单 pass 非线性递归 vs 多 pass 历史反馈”。 - 归到 2D procedural / psychedelic / sigmoid-shaping 主题。 - 若做前端展示，可补充动态预览，因为静态…

**独特亮点**

x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输出作为下一步参数，能在单 pass 内模拟“递归反馈”的视觉。；9 次轻微空间和时间偏移采样，可以同时处理抗锯齿和 motion blur。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#953 70s Melt / 正弦迭代 warp 的迷幻色场、#798 Triangle Grid Contouring / 三角网格等值线绘制实验、#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 参数高度即兴，缺少可解释的场景语义，适合作视觉参考多于工程模板。
- 没有明确 license，知识库中按学习分析条目处理。
- 自动分类曾误判为 temporal feedback，需要在索引里区分“数学反馈感”和“真实 buffer feedback”。

### #959 Ring Twister / 完全 2D 的扭转环带 shader

- 原站：https://www.shadertoy.com/view/Xt23z3
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt23z3-Ring_Twister.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、色调映射、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

**做法拆解**

### 当前代码阅读 单 Image pass。mainImage 把像素转为以屏幕中心为原点的坐标，再用 vec2(length(uv), atan(...)) 得到极坐标。半径方向减去 OUT_RADIUS 后，环带被当成沿角度展开的一条窄 strip。 NUM_FACES = 4 决定四个面。每个面用当前角度 angle = uvr.y + 2.0*iTime + sin(uvr.y)*sin(iTime)*pi 计算两个边界 x0/x1，再交给 slice。slice 根据局部参数 u 做青橙渐变、近似 lighting、边缘 smoothstep 和滚动 checker。alpha/clip 用平滑窗口裁掉区间外区域，主循环按 face alpha 混合到背景，从而获得“前后面覆盖”的错觉。 ### 教学拆解建议 - 标签建议：极坐标、伪 3D、twisted ring、slice alpha、checker、resolution-aware AA。 - 可与 torus SDF 对比，说明本条没有真实体积、法线和遮挡。 - 手册中应把“圆环展开成 strip”作为主要图解。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：核心样本。 学习说明： 一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。 学习要点： - 极坐标不只适合画圆，也可以…

**独特亮点**

极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。；伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。；aaSize = 2.0 / iResolution.y 让 smoothstep 抗锯齿随分辨率稳定。；棋盘纹理可直接基于局部 u 和滚动的 uv.y，不用额外纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#961 Isoline triangle / fwidth 等值线三角图案 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习

**边界与注意**

- 深度关系来自循环顺序和区间覆盖，不是真实几何相交。
- 只适合中心环形构图；要做复杂相机或遮挡需要换成 SDF/mesh 思路。
- NUM_FACES、半径和速度都是宏常量，交互参数化较弱。

### #37 Weird Truchet | New Keyboard / log-polar Truchet 图案练习

- 原站：https://www.shadertoy.com/view/4ccfRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

**做法拆解**

### 当前代码阅读 这是单 pass 纯程序 2D shader。pattern(vec2 p, float sc) 先把坐标按 tile 分格，用 hash21(id) 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 box 和 length 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。 主函数把屏幕坐标先整体慢速旋转，再做 vec2(log(length(uv)), atan(...)) 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 fwidth 做抗锯齿，并用 hue 给不同深度层染色。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA、Truchet tile、log-polar、SDF 描边、图案语法、多层缩放。 - 教学中可把 pattern 与主函数坐标变换分成两个小节。 - 可与 tunnel shader、kaleidoscope、polar repeat 放在同一坐标变换谱系里。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。 学习要点： - p…

**独特亮点**

Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。；log(length) 加 atan 可以把普通平铺图案变成螺旋隧道。；对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#56 Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#953 70s Melt / 正弦迭代 warp 的迷幻色场

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。

### #40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader

- 原站：https://www.shadertoy.com/view/4cVfWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4cVfWG-Hexagon_X5.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_truchet_log_polar_deep）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、鼠标、纹理采样、抗锯齿、色调映射、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 log-polar 六边形 Truchet 图案 shader。它先把屏幕坐标映射到对数极坐标，让普通平铺图案向中心形成螺旋递归；再用双网格最近中心法构造六边形 tile，基于 tile id 随机旋转和选择不同线段/圆弧图案；最后用统一的距离绘制函数加描边、高光、木纹底板和 gamma，形成装饰盘式的复杂图案。 在学习地图里，它是 2D pattern 的进阶案例：局部 tile 规则不复杂，但经过极坐标变换后，整体会呈现远超单个 tile 的复杂度。

**做法拆解**

### 当前代码阅读 第一步是坐标变换。屏幕坐标先归一化，然后转成 log-polar： log(length) 把径向距离变成线性坐标，越靠中心重复越密；atan 把角度变成另一维。时间推动 uv，让图案缓慢旋转/滑动。鼠标偏移直接加到极坐标空间里，可以平移图案的相位。 六边形网格在 hexgrid(vec2 uv) 中完成。它同时测试两套错位矩形网格，选择离当前点更近的中心： 返回值 H.xy 是当前 tile 内局部坐标，H.zw 是 tile id。tile id 进入 hash21，决定每个六边形里的图案类型和旋转方向。 局部图案由几组距离值构成。p0/p1/p2 是相对三个六边形关键点的局部坐标，d3=length(...) 用来判断当前点离哪个节点更近，再选择 pp 作为主图案参考。基础线宽 tk 随 uv 和时间轻微变化： 这让线条有一点呼吸感。 背景六边形边界用六边形 SDF 近似： 它在六边形内部采样木纹纹理并染成橙红色，边缘和不同方向叠加明暗，形成像压边 tile 的质感。 draw(float d,float px,inout vec3 C) 是统一画线函数。它用当前距离 d、线宽 tk、描边宽 ln 和 fwidth 反走样，依次混合暗边、主色、高光和黑色 trim： 不同 hs 分支会把 b/g/t 设置成直线、圆弧或双圆弧距离。最后三次 draw(t/g/b) 和可选的实心圆，构成每个 tile 的 Truchet 图案。 ### 教学拆解 建议按六步读： 1. 先读 log-polar 坐标。log(length) 和 atan 是螺旋中心的来源。 2. 再读 hexgrid。它返回…

**独特亮点**

log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。；六边形网格可用两套错位矩形网格比较最近中心实现。；tile id hash 是生成 Truchet 变化的核心。；统一的距离绘制函数便于复用描边、暗边和高光。；外部纹理只用于底板材质，主图案仍保持程序化可控。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader

**边界与注意**

- 当前是 2D 图案，不是三维 raymarch 结构。
- 图案类型由硬编码分支控制，扩展 tile 语法需要继续写距离函数。
- log-polar 中心附近会产生极密重复，细节依赖抗锯齿和分辨率。

### #84 smoke rings / 2D 程序烟环

- 原站：https://www.shadertoy.com/view/4dVXDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dVXDt-smoke_rings.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_smoke_ring_texture_noise）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

**做法拆解**

### 当前代码阅读 这是单 Image pass，但依赖一张噪声纹理。waves() 用两组 dot/sin/cos 生成周期扰动。ringMultiplier() 从 iChannel0 取两处噪声样本，把噪声通道映射到波形频率、相位和扭曲方向，再把当前坐标沿归一化扰动方向偏移，最后用 smoothstep() 和 pow(abs(length(...) - radius), falloffPower) 得到一个软环。 mainImage() 从屏幕中心构造等比 uv，白色作为初始背景。循环 RING_COUNT=30 次，每一层用不同 ringsFraction 调整扭曲强度、噪声相位和 tint，在乘法累积中把白底逐渐压出绿色、深色的烟环纹理。baseXOffset 随时间轻微摆动，使烟环缓慢呼吸。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | ### 教学拆解建议 - 增加多环位置参数，验证它能否作为程序墨迹/烟雾笔刷。 - 与真实流体/feedback smoke 条目区分：本条是 layered 2D mask。 - 在索引里标明外部资源为噪声 texture，不是模型或照片主体。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、…

**独特亮点**

多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。；噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。；乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。；falloffPower < 1 可以让环边缘更宽、更像扩散介质。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 没有 feedback 或速度场，烟圈不会真实扩散。
- 依赖外部噪声纹理；换纹理会明显改变边缘形态。
- 颜色和构图固定，默认只能生成单个居中的烟环。

### #181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

- 原站：https://www.shadertoy.com/view/4td3zj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4td3zj-Raymarched_Hexagonal_Truchet.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_truchet_heightfield_relief_quality）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、高度场追踪、SDF_Raymarching、2D SDF 图形、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。

**做法拆解**

### 当前代码阅读 单 Image pass。heightMap 先把平面点变换到六边形坐标，找到最近 hex center，并按 hex id 随机翻转局部坐标；再比较几个邻接点距离，得到 Truchet 式曲线/圆弧距离。map 把这个 2D 图案折叠成高度值，用 1 - p.z - height * 0.025 变成一个带微小起伏的 XY 平面距离场。 raymarch 部分只需要 32 步，因为它本质上是在追一个被高度图抬起的平面。getNormal 同时计算法线、边缘强度和曲率，用于黑色轮廓和浮雕感；Voronoi、噪声、环境映射和调色把高度图进一步包装成闪亮、复杂的表面纹理。这个 shader 的重点不是真实 3D 结构，而是把 2D hex Truchet 图案转成可光照的 raymarched relief。 ### 教学拆解建议 - 可抽取“2D pattern -> height map -> relief shading”技术页。 - 源码跳转重点为 heightMap()、map()、getNormal()。 - 与 UV Mapping Truchet Tiles 和 hex grid 条目建立专题索引。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格…

**独特亮点**

2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚点。；法线采样时顺便计算 edge/curvature，可以一套采样服务于光照、描边和旧化。；复杂装饰感来自多层小纹理叠加，不一定需要复杂几何。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场

**边界与注意**

- 几何厚度很浅，视觉复杂度主要是材质和描边，不是实际可碰撞结构。
- 调色和风格强绑定，作为通用 Truchet 模块时需要拆掉大量美术层。
- 单 pass 里混合了图案、raymarch、纹理和调色，教学复用前最好拆分。

### #199 square wave / Fourier epicycle 方波/三角波构造示意 shader

- 原站：https://www.shadertoy.com/view/4tXSzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tXSzM-square_wave.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fourier_epicycle_square_wave_visualization_quality）
- 技术标签：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、可完整预览、时间累积
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 1/i 半径形成方波、1/i^2 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

**做法拆解**

### 当前代码阅读 单 Image pass，短代码。circle 负责画一个半径为 rr、旋转由 cc/ss 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。ima 是主图形构造：循环奇次谐波 i=1,3,5...，对每个谐波根据 1/i 得到方波 epicycle 半径，或根据 1/i^2 得到三角波半径，再用 lerpy 在二者之间过渡。 每个谐波都会把局部 uv 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。mainImage 做 4 次轻量 motion blur 时间采样，让线条更柔。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 1/i 半径形成方波、1/i^2 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。 学习要点： - Fourier series 可以用一串 epicycle 圆直观可视化。 - 奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。 - 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。 - 少量 temporal sample 就能让线条演示更顺滑。 练习方向： - 第一阶段用奇次谐波 1/i 半径串联 epicycle，逐个画出圆、连杆和当前端点轨迹。先只画 1、3、5 阶，…

**独特亮点**

Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。；少量 temporal sample 就能让线条演示更顺滑。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#548 Light Circles / 19 行极简日食 halo shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader

**边界与注意**

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

### #266 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡

- 原站：https://www.shadertoy.com/view/fdjfDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdjfDc-Jeweled_Vortex.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、鼠标、纹理采样、分形_空间折叠、可完整预览、依赖外部媒体
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

**做法拆解**

### 当前代码阅读 Image pass 加 Common。Common 只是字体工具：从字体 atlas 取字符，鼠标交互时显示数值。Image 主体把鼠标或时间转换成角度 t，再通过 n = sin(t) 或 1/sin(t) 得到指数，z = clamp(pow(500., n),...) 得到极端 zoom。屏幕坐标乘 zoom 后转极坐标，核心变量是 r = exp(log(length(u))/e)、sc=ceil(r-i) 和 vd=cos((sc*TAU+a)/n)。 螺旋结构来自“半径的幂变换 + 角度分段 + ceil 轮廓”。ts = cr+s/n*TAU 让 segment 随时间反向旋转，颜色由 vd 和 abs(sin(t)) 生成。亮度先用 sin(ts/2)*cos(ts) 形成两组螺旋，再用 pow(abs(sin((r-i)*PI)), abs(e)+5) 收窄边缘，并用 min(c, pow(length(u)/z, -1/n)) 做中心梯度。 ### 教学拆解建议 - 标签建议：极坐标、幂变换、ceil segmentation、数学漩涡、参数显示、字体 atlas。 - 手册中应把短公式展开成 t -> n/e/z -> polar -> ceil contour -> color 流程。 - 可与粒子 vortex 区分：本条没有粒子状态，全部是解析 2D 函数图案。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Shader 内应用、小游戏、GUI 与文字系统。难度 …

**独特亮点**

exp(log(r)/e) 比直接 pow(r,1/e) 更便于在极端指数下控制。；ceil(radius-angle) 可把连续螺旋切成有节奏的分段珠串。；鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参。；对极端 zoom 要用 clamp 限制上下界，避免 NaN/Inf 污染画面。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#959 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 数学表达式高度压缩，视觉变化和变量含义不直观。
- 主要是 2D 函数图案，没有空间光照或真实粒子状态。
- 字体显示依赖外部 texture channel，缺失时交互数值不可见。

### #308 isovalues 3 / 短小的噪声等值线反馈 shader

- 原站：https://www.shadertoy.com/view/ldfczS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfczS-isovalues_3.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_noise_isolines_fwidth_feedback_quality）
- 技术标签：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览、布料_软体模拟、反馈 Buffer
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

**做法拆解**

### 当前代码阅读 两 pass。Image pass 只把 Buffer A 贴到屏幕。Buffer A 用短代码生成动画等值线：noise3 是三维伪 Perlin 噪声，输入的 z 轴是时间，n = noise(vec3(U*8/R.y, .1*iTime)) 得到连续标量场。 等值线来自 v = sin(2*pi*10*n)，也就是在噪声值上重复 10 个周期。fwidth(v) 被用来把 abs(v) 附近的零交叉抗锯齿化，得到细线 mask。输出时混合上一帧贴图的轻微衰减/偏移和当前彩色线条，于是线条有残影和流动感。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。 学习说明： 一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。 学习要点： - 这篇讲的是“连续标量场如何变成可视化等值线”，噪声只是标量场来源，不是最终目的。 - sin(k * scalarField) 的零交叉会在值域上重复出现，能把任意连续 field 切成多条 contour。 - fwidth(v) 用屏幕导数估计当前像素覆盖的值域宽度，是防止等值线闪烁、断裂和 alias 的关键。 - 颜色应尽量绑定原始标量值或层编号，而不是绑定屏幕坐标，这样色带才表达等值线层级。 - 轻反馈只负责残影和流动感，主体仍由当前标量…

**独特亮点**

sin(k * scalarField) 的零交叉可以快速生成等值线。；fwidth 是屏幕空间等值线抗锯齿的关键。；给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#481 ice and fire / 抖动三角晶格着色器、#84 smoke rings / 2D 程序烟环、#639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 只输出 2D 等值线纹理，没有对应的地形或几何表面。
- 颜色是噪声值调色，不代表真实高度分类。
- 代码很短，适合作为 contour 技巧样本，不是完整可交互工具。

### #397 Circle pattern / 交错双网格程序图案

- 原站：https://www.shadertoy.com/view/lss3Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/lss3Df-Circle_pattern.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体、布料_软体模拟
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 fwidth 保持柔和、稳定的边缘。

**做法拆解**

### 当前代码阅读 代码只有一个 image pass。noise 从纹理取平滑噪声，map 用噪声和时间控制每个格子的半径。shapes 是核心，它用可变指数 p = pow(32.0, r - 0.5) 构造 superellipse 距离，半径变化时形状会在圆、圆角方、菱形感之间过渡；fwidth 被用来做屏幕空间抗锯齿。 主函数分两层格子：teal 层使用 floor(uv*NUM)，orange 层使用 floor(uv*NUM+0.5) 做半格偏移。两层分别用 map 和 1.0-map 控制半径，因此颜色和形状会互补地呼吸。最后加轻微噪声扰动和 vignette。 ### 教学拆解建议 - 标签建议：受限源码、程序图案、superellipse、双层错位网格、fwidth 抗锯齿、噪声驱动半径。 - 授权处理：只保留文字理解、来源链接和非训练索引；不要把源码片段并入可复用代码库。 - 可在教学书中与 Voronoi、hex tiling、truchet tile 对比，说明“网格组织”和“cell 内 SDF”是两层独立设计。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM。难度 2，定位：核心样本。 学习说明： 一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 fwidth 保持柔和、稳定的边缘。 学习要点： - 这篇的重点不是画圆，而是“网格组织 + cell 内 superellipse SDF”的程序纹样结构。 - 半格偏…

**独特亮点**

半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。；superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。；fwidth 是这类细密图案抗锯齿的关键。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 源码声明限制托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖噪声纹理输入。

### #639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader

- 原站：https://www.shadertoy.com/view/NdKyDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/NdKyDw-Hex_marching.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交、SDF_Raymarching、抗锯齿、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

**做法拆解**

### 当前代码阅读 Buffer A 是主体图案。hextile 把平面映射到六边形格子，返回单元内局部坐标和 cell id；effect 再结合极坐标、hash、offset 和多层线条，生成每个六边形面上的动态纹样。color 沿视线穿过多个平面，把每层平面的图案按距离和 fade 累积起来，形成“向内行进”的空间感。 Buffer B 用 dblur 做方向性模糊/后期拖影，Image pass 只负责显示 Buffer B。这个结构说明作者把复杂图案和后期表现分开，让主逻辑更容易调试。 ### 教学拆解建议 - 教学书中和 tunnel shader、hex tiling、postprocess bloom/blur 三个章节交叉引用。 - 可补“离散平面层叠与 SDF raymarch 的差异”对照图。 - 前端标签建议补 hex-tiling、layered-plane-marching、multipass-glow。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。 学习要点： - hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。 -…

**独特亮点**

hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。；多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。；主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。；HSV 调色适合这种高饱和几何动画。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

**边界与注意**

- 源码主声明偏 CC0，但注释中引用的辅助片段有 WTFPL、Unknown、MIT/CC-BY-NC 等混合来源，复用时要逐段确认。
- 画面强依赖后期模糊；只看 Buffer A 会比最终图更硬。
- 技法适合抽象隧道，不适合直接表达实体场景。

### #926 Heart - 2D / 极简 2D 心形公式 shader

- 原站：https://www.shadertoy.com/view/XsfGRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGRn-Heart_-_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、抗锯齿、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。

**做法拆解**

### 当前代码阅读 单 Image pass。背景 bcol 根据 y 坐标和离中心距离做暖色衰减。动画段用 mod(iTime, 1.5) 得到周期，再通过指数衰减的正弦项模拟心跳式缩放，且 x/y 方向缩放相反，让形状有弹性。 形状本身不是贴图，而是极坐标公式：先计算 a = atan(p.x, p.y) / pi、r = length(p) 和 h = abs(a)，再用有理多项式 d = (13h - 22h^2 + 10h^3)/(6 - 5h) 得到给定角度下的心形半径。smoothstep(d-r) 做边缘混合，内部颜色按 x、r 和靠近边缘程度调整。 ### 教学拆解建议 - 标签建议：2D 极坐标形状、heart formula、smoothstep AA、非均匀缩放、版权受限学习材料。 - 手册中应把 a/r/d 的关系画成“角度到目标半径”的图。 - 可与 SDF boolean 形状对比，说明公式轮廓适合特定图形，不一定适合通用组合。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。 学习说明： 一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。 学习要点： - 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少，但适用范围更偏特定形状。 - 这篇的关键是 a/r/d：角度决定目标半径，当前半径与目标半径的差决定是否在心形内部。 - …

**独特亮点**

规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系做轻微 shading，能让纯 2D 形状更有体积感。；公式类 shader 的文档应记录轮廓函数，而不是只描述最终形状。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 原作声明有严格使用限制，只适合做本地学习和链接引用。
- 它是平面图形公式，不包含通用 SDF boolean 或复杂 UI icon 系统。
- 自动截图只能捕捉心跳周期中的一个相位。

### #464 A Spiral of Circles / 极简螺旋圆点动画 shader

- 原站：https://www.shadertoy.com/view/Md2yWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md2yWR-A_Spiral_of_Circles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、2D SDF 图形、色散_RGB Shift、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

**做法拆解**

### 当前代码阅读 单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 iCircle=1..63。每个圆的归一化序号 circleN 与时间相加后取 t=fract(circleN+iTime*.2)，控制圆点在生命周期内从外到内或从内到外变化。 圆心位置由两个参数决定：offset=-180-330*t 给出沿局部 x 方向的距离，angle=fract(iCircle/16 + iTime*.01 + circleN/8) 给出旋转角。把当前像素 p 旋转到该圆的局部坐标后平移 -offset，再计算 length(p2)-radius。radius 使用 mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))，让圆在生命周期中间变大、两端缩小。 循环中保留所有圆的最小 SDF，同时记录命中最近圆的 dirX=p2.x/radius。颜色方面，背景是深色 colorA，圆是白色 colorB；边缘附近根据 dirX 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。 ### 教学拆解建议 - 标签建议：2D SDF animation、spiral circles、phase offset、chromatic edge、minimal GIF style。 - 手册中建议展示 index -> phase -> offset/angle/radius 三个时间函数。 - 可和 KITTIES 对比：两者都是 2D 阵列/动画，本条极简几何，KITTIES 是参数化角色。 ### 学习拆解与改写 主学习章…

**独特亮点**

多圆点图案可用单循环取 min SDF，不需要数组或纹理。；fract(indexOffset + time) 很适合做每个元素错相生命周期。；记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。；极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#290 cube wave 3 / 极简的线框立方体波、#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。

### #629 Overly satisfying / 极坐标同心弧动画 shader

- 原站：https://www.shadertoy.com/view/Mts3zM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mts3zM-Overly_satisfying.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。

**做法拆解**

### 当前代码阅读 源码说明基础 gif 效果本身大约十行，额外部分主要展示作者称为 triangle noise 的纹理扰动。主函数把屏幕坐标转极坐标，lp 决定半径，id=floor(lp*NUM+.5)/NUM 量化到 20 个环。每个环按 id*11 旋转偏移，再用 sin(plr.x*pi*NUM) 画同心圆，用 enp = angle + sin(time+id*5.5)*1.52 - 1.5 切成随时间开合的短弧。 triangleNoise 用 tri/fract 构造廉价三角噪声，多层旋转叠加后调制弧线亮度。颜色来自 sin(PALETTE+id*5+time)，因此不同半径自然分出彩色相位。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA、极坐标、同心环、角度窗口、triangle noise、HUD 动效、正弦调色板。 - 教学中应把“半径量化”和“角度裁切”拆开讲。 - 可与 kaleidoscope、radial waveform、loading spinner、polar tunnel 放在同一图案章节。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：核心样本。 学习说明： 一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。 学习要点： - 极坐标是这篇的骨架…

**独特亮点**

用半径量化 floor(length*p) 可以快速生成同心环层。；每个环用不同旋转/相位，静态公式也能产生复杂机械感。；tri(fract()) 多层叠加是比完整噪声更便宜的亮度扰动。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#826 Hexagons - distance / 二维六边形距离函数演示、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#397 Circle pattern / 交错双网格程序图案

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 主要是 2D 动态图案，没有场景空间、材质或真实光照。

### #798 Triangle Grid Contouring / 三角网格等值线绘制实验

- 原站：https://www.shadertoy.com/view/WtfGDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtfGDX-Triangle_Grid_Contouring.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simplex_triangle_contour_algorithm_quality）
- 技术标签：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

**做法拆解**

### 当前代码阅读 单 Image pass，是 marching squares 的三角网格变体。isoFunction 是被取等值线的噪声场，simplexContour 把平面点映射到 2D simplex/三角格，找到当前三角形三个顶点及其函数值。 isoLine 根据三个顶点是否高于 isovalue 得到一个 3-bit case，然后在对应边上用 inter 插值出轮廓线端点。由于每个三角形最多只画一段线，轮廓比方格 marching squares 更自然。代码还叠加了三角单元内部的同心三角纹理、草地/干地/水体配色、边界描边和白色节点，用于解释和美化等值线构造。 ### 教学拆解建议 - 教学书中应与 marching squares、heightfield contour、Voronoi partition 放在同一算法专题里。 - 可补一张 case 表，展示 3-bit 顶点状态如何决定线段端点。 - 前端标签建议增加 marching-triangles、simplex contour、algorithm visualization。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：案例样本。 学习说明： 一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案…

**独特亮点**

三角格 contour 每个 cell 的线段更少，适合生成平滑且不太方格化的等值线。；顶点阈值 case + 边插值是 contour 生成的核心，可迁移到矢量线输出。；把算法可视化成地图风格，有助于理解 marching 类算法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#961 Isoline triangle / fwidth 等值线三角图案 shader、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#953 70s Melt / 正弦迭代 warp 的迷幻色场

**边界与注意**

- 这是 2D 算法演示，不是实际 GIS 或地形高度数据。
- 白色节点和三角填充是解释/美术层，不属于必要 contour 计算。
- 代码注释很多，后续可拆成“simplex 定位”和“triangle isoline case”两个教学文档。

### #39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

- 原站：https://www.shadertoy.com/view/4ctcRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ctcRl-Segmented_spiral_whirlpool.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计、曲线_线段距离、SDF_Raymarching、Bloom_Glow、法线_阴影_AO、可完整预览、时间累积
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。map 先把 u.xy 转为极坐标：角度和半径组成新的平面坐标；随后用循环分段 y 行、对角度 x 做 2*pi 重复，并用 sdRoundBox 生成每个发光段的圆角盒距离。 mainImage 用相机射线做短 raymarch，命中后根据步进距离、法线近似和距离场值调色。核心技巧是“极坐标展开 + 行列分段”：普通网格在极坐标下变成旋涡。 ### 教学拆解建议 - 标签建议：极坐标重复、螺旋网格、圆角盒 SDF、发光积分、短代码结构、whirlpool。 - 可补一张从 Cartesian grid 到 polar spiral 的映射图。 - 如果后续做练习，可让读者替换 sdRoundBox 为圆柱、线段或文字块观察变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计。难度 2，定位：案例样本。 学习说明： 一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。 学习要点： - 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂；这里的视觉主体先来自坐标设计，再来自圆角盒 primitive。 - round 分段比 mod 更容易做居中重复块，适合沿半径和角度把连续空间切成灯珠段。 - 小体块用 sdRoundBox 能自然形成发光牌/灯珠效果，但真正的空间感来自径向密度和角向重复。 - 主…

**独特亮点**

极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shader 可以先拆成 polar transform -> repetition -> primitive 三步讲解。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#573 Planetary gears / 2D 程序齿轮动画、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 结构主要是规则重复，长时间观看会暴露周期性。
- 几何和调色耦合在短代码里，改色时容易影响明暗层次。
- 无外部资源和交互，视觉变化主要依赖时间驱动。

### #74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

- 原站：https://www.shadertoy.com/view/4dSfDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dSfDK-glow_shader_test_2.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、鼠标、Bloom_Glow、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。

**做法拆解**

### 当前代码阅读 polarMap 把屏幕 uv 转成以中心为轴的极坐标，并用鼠标控制内径/强度。fire 和 shade 用多层噪声扰动产生火焰状梯度，ramp/color 将标量梯度映射成紫、蓝、白的高亮色。 mainImage 生成两套不同 shift 的极坐标图案，再按 ff 混合，得到环形 glow 的流动纹理。它没有真实 SDF 物体，只是把极坐标噪声当成边缘发光测试。 ### 教学拆解建议 - 教学书中和 lens flare、bokeh、neon glow 区分：这是 2D procedural ring glow。 - 可补“cartesian uv -> polar band -> noise fire ramp”的流程图。 - 前端标签建议补 polar-glow-ring、fire-noise-ramp、ui-energy-shield。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。 学习要点： - polarMap 把笛卡尔 uv 转成角度和半径，inner 再把半径压成环形带宽；这是所有圆环 glow、传送门和护盾 mask 的基础。 - 火焰…

**独特亮点**

极坐标映射可以快速把 2D 噪声变成环形边缘效果。；两套不同相位的噪声图案混合，能避免 glow 看起来太静态。；颜色 ramp 比直接乘单色更容易做出电浆感。；鼠标调节参数适合这类视觉实验。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#481 ice and fire / 抖动三角晶格着色器、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环、#264 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- 这是测试 shader，不包含真实几何或对象选择逻辑。
- 中心结构很简单，复用时通常要叠到具体物体轮廓上。
- 未在源码中看到明确许可声明。

### #78 Waves / 极简发光波形 shader

- 原站：https://www.shadertoy.com/view/4dsGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsGzH-Waves.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、抗锯齿、色调映射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 1/abs(y) 亮度函数叠加出粉紫色光带。

**做法拆解**

### 当前代码阅读 单 Image pass，是本批最短的 2D 效果之一。 背景先使用归一化 uv。BLOCK_WIDTH=.01，mod(uv.x, 2*BLOCK_WIDTH) 和 mod(uv.y, 2*BLOCK_WIDTH) 经过 step 形成棋盘/网格开关。bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)，所以不同格区会在深蓝和暗红渐变之间切换。 波形阶段把 uv 映射到 [-1,1]，并略微上移。循环 10 次，每次用 uv.y += 0.07*sin(uv.x+i/7.+iTime) 叠加相位不同的正弦扰动。随后 wave_width = abs(1.0/(150.0*uv.y))，当扰动后的 uv.y 接近 0 时会产生很高亮度，形成一条发光曲线。 每次循环把 vec3(wave_width*1.9, wave_width, wave_width*1.5) 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 1/y 亮线拉宽成带状光波。 ### 教学拆解建议 - 标签建议：2D waves、mod grid、sine displacement、inverse-distance glow、minimal shader、no AA。 - 手册中建议展示 uv.y 被多次正弦偏移前后的曲线。 - 可和 Plasma Waves 对比：本条极简直接，Plasma Waves 有更完整的 fade/线束层次。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、…

**独特亮点**

1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需要纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#264 Discoteq 2 / 18 行的极简发光线条 shader、#119 Bokeh Paralax / 程序化 2D bokeh 背景

**边界与注意**

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。

### #119 Bokeh Paralax / 程序化 2D bokeh 背景

- 原站：https://www.shadertoy.com/view/4s2yW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s2yW1-Bokeh_Paralax.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。Circle 是圆形 SDF，Rand 为 cell 生成稳定随机，BokehLayer 在网格 cell 内决定圆斑位置、半径、亮度和颜色。mainImage 先给背景调渐变，再对同一个坐标连续 Rotate 并调用多次 BokehLayer。 每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。 ### 教学拆解建议 - 标签建议：程序 bokeh、cell random、圆形 SDF、指数 glow、2D 视差层、UI 背景。 - 可与真实 bokeh blur/DOF shader 对比，区分生成光斑和模糊已有图像。 - 前端搜索同义词里应补 Parallax，避免原文件拼写影响检索。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 2，定位：案例样本。 学习说明： 一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。 学习要点： - 这条是程序生成 bokeh 背景，不是对已有图像做真实景深卷积。 - BokehLayer 用固定尺寸 cell、奇偶行半格错位和 Rand(cell) 生成稳定但不死板的圆斑分布。 - 圆斑核心来自 Circle 距离场，柔边来自 smoothstep，外圈亮晕来自指数衰减。 - 多层视差来自同一坐标系的多次旋转、平移和不同速度，而不是场景深度…

**独特亮点**

Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔边。；可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

**边界与注意**

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 Paralax，检索时要注意和 Parallax 的拼写差异。

### #290 cube wave 3 / 极简的线框立方体波

- 原站：https://www.shadertoy.com/view/lcSGDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcSGDD-cube_wave_3.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、SDF_Raymarching、可完整预览、布料_软体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。segment 计算点到线段距离，用来画线。T(vec3 p) 是简化投影函数：对 3D 点依次做 xy、xz、yz 旋转后返回 p.xy，没有真正透视，整体更像等距/正交投影。 主函数把屏幕分成大小 M=vec2(2,2.3) 的 tile。外层 k<4 检查当前 tile 周围 2x2 个 cube，保证跨边界线条不断。每个 cube 的相位 t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10)-1.6)*.785，使旋转波沿网格传播。内层 a 每 90 度取一组顶点 A/B，宏 L(A,B) 用 smoothstep 根据线段距离累加三类边，画出完整 cube。 ### 教学拆解建议 - 标签建议：线框 cube、2D segment distance、伪 3D 投影、tile 邻域、tanh wave、短代码图形。 - 手册中应画出 3D corner -> T projection -> segment distance -> line alpha。 - 可与真实 3D raymarch/mesh 区分：本条只做无深度的线段绘制。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。 学习说明： 一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成…

**独特亮点**

线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。；对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。；tanh(phase)*angle 能让旋转波有柔和进入和饱和停止。；宏封装线段绘制能让短代码中的重复边绘制更清晰。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#264 Discoteq 2 / 18 行的极简发光线条 shader、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

**边界与注意**

- 没有透视、遮挡和深度排序，线框只是 2D 绘制结果。
- 立方体边没有材质或颜色编码，视觉重点单一。
- 适合作短代码图案，不适合作复杂 3D 场景基础。

### #473 tiles, interesting patterns / 短小的旋转 tile pattern shader

- 原站：https://www.shadertoy.com/view/mdBSRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/mdBSRt-tiles_interesting_patterns.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、抗锯齿、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的旋转 tile pattern shader。它用 fract 得到 tile 内距离、floor 得到 tile id，再按 tile id 的径向距离驱动相位，让每个方块在边缘/中心填充之间切换，形成旋转嵌套方块图案。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 29 行。主函数先按 iResolution.x 归一化 uv，并减去中心，随后用 rot=radians(-30-iTime) 构造旋转矩阵，让整张 tile field 缓慢旋转。scaled_uv=20*uv 后，tile=fract(scaled_uv) 表示当前 tile 内坐标，floor(scaled_uv) 表示 tile id。 tile_dist 是当前像素到 tile 边界的最近距离：min(tile.x,1-tile.x,tile.y,1-tile.y)。square_dist=length(floor(scaled_uv)) 用 tile id 到原点的距离给每个方块一个径向相位。 edge=sin(iTime - square_dist*20) 生成由中心向外传播的相位。随后一行 edge = mod(edge * edge, edge / edge) 利用 edge/edge 约等于 1 的性质保留一个折叠后的边缘值。value=mix(tile_dist,1-tile_dist, step(1,edge)) 在 tile 边缘距离与中心距离之间切换，再用 smoothstep(edge-.05, edge, .95*value) 变成黑白/灰阶块。 最后加上 square_dist*.1 做径向亮度变化，并以不同指数输出 RGB，得到蓝灰色调。 ### 教学拆解建议 - 补一张教学示意图，拆成 uv、fract、floor、square_dist 四个中间结果。 - 给出一个稳定版改写，替换掉 edge/edge，用于教学手册里的…

**独特亮点**

fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同指数，是简单灰阶图案转蓝灰调色的办法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#264 Discoteq 2 / 18 行的极简发光线条 shader、#30 crumpledWave / 极简坐标反馈 shader、#290 cube wave 3 / 极简的线框立方体波、#555 rosace 3c / 短代码极坐标花结 shader

**边界与注意**

- 源码作者也说明数学可能比需要的复杂；这一版更像视觉实验。
- edge/edge 在 edge 接近 0 时数值不稳，依赖 GPU 容忍。
- 没有抗锯齿控制，高频方块在缩放时可能闪烁。

### #555 rosace 3c / 短代码极坐标花结 shader

- 原站：https://www.shadertoy.com/view/Ms3SzB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms3SzB-rosace_3c.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、SDF_Raymarching、鼠标、抗锯齿、法线_阴影_AO、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

**做法拆解**

### 当前代码阅读 这是短代码 rosace/ribbon 变体。主函数把屏幕按 ceil(U) 分成小格，局部坐标转为极坐标 a 和 r。每个格子的 K.x/K.y 决定角度倍频，也就是闭合回路的翼数/绕数。循环 7 次把 a += 6.28，相当于沿多个 turn 检查同一条 ribbon。 亮度 v 由 (1+.8*cos(A))/1.8 做深度阴影，再乘 smoothstep(... abs(r-.2*sin(A)-.5)) 作为抗锯齿带状距离。结果是由极坐标公式直接画出的伪 3D 绳结/花结矩阵。 ### 教学拆解建议 - 教学书中与其他 polar/parametric/ribbon shader 合并，讲公式图案和伪 3D 阴影。 - 可补 K.x/K.y 对闭合花结的影响表。 - 前端标签建议补 polar-ribbon、rosace-pattern、formula-family-grid、short-code-2d。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。 学习说明： 一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。 学习要点： - 这篇是极坐标公式族展示，不是 3D 管线绳结；所有花结都在 2D 局部格子里用 r 与目标半径曲线比较画出来。 - ceil(U) 得到格子索引 K，fract(U) 回到格…

**独特亮点**

ceil(U) 分格后把格子索引当参数，可以一屏展示大量公式变体。；K.x/K.y*a 是生成不同闭合花结/绕数的紧凑方式。；极坐标 ribbon 只需比较半径和 sin(angle) 的距离。；短代码 demo 适合做公式族可视化。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#264 Discoteq 2 / 18 行的极简发光线条 shader、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#290 cube wave 3 / 极简的线框立方体波

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 2D 伪 3D ribbon，不是真正管线 raymarch。
- 分类时应标为 polar ribbon / rosace short-code。

### #794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader

- 原站：https://www.shadertoy.com/view/wtcSzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtcSzN-DVD_Bounce.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、解析几何求交、高度场追踪、SDF_Raymarching、2D SDF 图形、鼠标、纹理采样、分形_空间折叠
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

**做法拆解**

### 当前代码阅读 dvd_d、dvd_v、dvd_c 和 dvd 用 2D SDF 拼出 DVD 字样和下方椭圆盘。calcHitPos 根据移动向量、方向和画面尺寸计算上一次/下一次撞墙位置，drawHit 和 drawReflectedHit 把这些碰撞点画成扩散波纹。flip 与 ref 把坐标按屏幕边界折叠，形成多次反射后的路径感。 最终画面分两层：前景是当前弹跳位置处清晰的 DVD logo，背景是由历史碰撞位置、镜像空间和调色函数 spectrum/pal 生成的柔化光带。这让一个很简单的屏保规则变成了带有波传播和反射错觉的视觉系统。 ### 教学拆解建议 - 教学书中和 2D SDF UI、event ripple、analytic motion 放在交互/小系统章节。 - 可补“无限直线运动通过 mirror cell 折叠成屏幕反弹”的图解。 - 前端标签建议补 analytic-bounce-motion、event-ripple-heightfield、sdf-logo-reference。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：案例样本。 学习说明： 一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。 学习要点： - DVD 标志由 2D SDF 字形和椭圆盘组合出来，适合学习如何不用贴图也能拼出简单 logo 或 UI 标记。 - flip 把无限直…

**独特亮点**

2D logo 可以直接由 SDF 字形组合出来，不必依赖贴图。；对边界碰撞做解析求解，比逐帧积分更稳定。；镜像坐标能自然表现屏幕边界反射。；把“事件点”画成波纹，可以让简单运动留下丰富历史感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#266 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡、#914 Pretty Hip / 极简 2D 菱形方格动效、#481 ice and fire / 抖动三角晶格着色器、#959 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 源码中未看到明确许可声明。
- DVD 标志本身涉及真实品牌/格式标识，后续用于素材库时应作为复刻/致敬类处理。
- 视觉重点是屏保运动和碰撞痕迹，不适合归为一般 logo shader。

### #953 70s Melt / 正弦迭代 warp 的迷幻色场

- 原站：https://www.shadertoy.com/view/XsX3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsX3zl-70s_Melt.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_source）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Domain Warping、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。

**做法拆解**

### 当前代码阅读 单 Image pass。cosRange 用 cos 把时间映射到指定范围，用来控制扰动强度。主函数把像素坐标归一化成 p，然后循环 39 次，每次根据当前 p.x/p.y、循环序号和时间，把一小段正弦偏移加回 p。因为每次都使用前一次结果，最终得到多频非线性 warp。 颜色直接来自变形后的坐标：sin(3*p.x)、sin(3*p.y) 和 sin(p.x+p.y) 分别进入 RGB，形成强烈互补色块。alpha 不是透明逻辑，而是用颜色平均值乘 vignette 计算出的 extrusion，大概服务于早期 Shadertoy 的材质/模型元数据。 源码的 SHADERDATA 写着 title/description/model，metadata 描述里还明确写了使用限制：Not for personal or professiaonal use. 因此这里按受限源码标记。 ### 教学拆解建议 - 给出三步练习：无 warp、单次 warp、迭代 warp，对比复杂度增长。 - 记录受限源码标记，在前端详情和手册里保持授权提示。 - 和 domain warp noise、reaction-diffusion、fluid sim 类抽象图案区分清楚。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：风格化插画、海报、笔触与非真实感渲染。难度 2，定位：案例样本。 学习说明： 一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。 学…

**独特亮点**

递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色，适合做抽象背景和音乐可视化底图。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#798 Triangle Grid Contouring / 三角网格等值线绘制实验、#961 Isoline triangle / fwidth 等值线三角图案 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 没有几何/材质分层，所有效果都来自屏幕空间颜色场。
- alpha 通道语义不清，普通渲染管线中应直接忽略或重定义。
- 作者描述含使用限制，不能当成无约束素材或训练数据。

### #982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader

- 原站：https://www.shadertoy.com/view/XtSBDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtSBDK-wave_greek_frieze_5_animated_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_polar_frieze_spiral_shortcode_deep）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、风格化插画、海报、笔触与非真实感渲染、纹理采样、抗锯齿、Voronoi_Cellular、可完整预览、布料_软体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标螺旋饰带 shader。它先把屏幕坐标转成角度和半径，再用 U.y -= U.x 把径向重复扭成大螺旋；随后沿螺旋方向切 cell，在每个 cell 内用随距离衰减的旋转投影生成小涡旋，最后用 smoothstep 和 fwidth 输出黑白抗锯齿纹样。代码短，但很好地展示了坐标重映射如何把简单重复变成复杂装饰图案。 在学习地图里，它适合作为“坐标空间比形状函数更重要”的例子：真正的图案复杂度不来自很多 primitive，而来自一步步改变坐标的含义。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，主体只有几十行，后面保留了多个 golfed 版本。当前展开版最容易读。l(a) = 2.6*a*a 是螺旋 arc-length 的近似，用来把极坐标角度和半径转换成沿螺旋方向的参数。 主函数先做屏幕归一化： 然后转成极坐标： U.x 是归一化角度，U.y 是半径。接着 U.y -= U.x 把半径和角度耦合，形成螺旋带坐标。这个操作可以理解为：原本同心圆的径向层，被角度偏移后变成绕中心旋转的螺旋层。 U.x = l(ceil(U.y)+U.x) - iTime 用当前螺旋层编号和角度估计沿螺旋的长度，并随时间平移。随后： 生成大螺旋带之间的黑白间隔。fract(U.y) 提供重复条带，pow(...,10.) 让条带边缘更硬。 V = ceil(U); U = fract(U)-.5; 把螺旋坐标切成 cell：V 是 cell id，U 是 cell 内局部坐标。小涡旋来自这一段： 它没有显式构造旋转矩阵，而是用 dot(U, cos(...)) 只计算旋转后需要的一维分量。旋转量随时间、cell id 和到 cell 中心距离变化，中心转得更明显，边缘转得少，于是每个 cell 内形成类似小漩涡的弯曲黑白边界。fwidth 负责抗锯齿。 ### 教学拆解 建议按五步读： 1. 先读屏幕到极坐标的转换。确认 atan 和 length 分别提供角度和半径。 2. 再读 U.y -= U.x。这是把圆环重复变成螺旋重复的关键。 3. 再读 l(ceil(U.y)+U.x)。它近似沿螺旋方向的长度，并让动画沿纹带流动。 4. 再读 fract(U)-.5。大螺…

**独特亮点**

极坐标里的半径减角度可以快速生成螺旋重复。；ceil / fract 可以把任意连续参数空间切成 cell，再在 cell 内做局部图案。；dot(U, cos(angle + vec2(...))) 可作为短代码旋转投影技巧。；fwidth 对黑白硬边图案很重要，尤其是全屏高频纹样。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#30 crumpledWave / 极简坐标反馈 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader

**边界与注意**

- 源码未看到明确许可声明，复用时需要做授权过滤。
- 这是短代码图案，不包含完整图案编辑参数或可控设计系统。
- 视觉只有黑白值，没有材质、光照或深度信息。

### #264 Discoteq 2 / 18 行的极简发光线条 shader

- 原站：https://www.shadertoy.com/view/DtXfDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtXfDr-Discoteq_2.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_minimal_smoothstep_glow_curve_quality）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、Bloom_Glow、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 18 行。Line 接收 UV、速度、高度和颜色，先用 smoothstep 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 smoothstep 在 abs(uv.y) 附近画出极细曲线。线条强度还乘上随 abs(uv.x) 变化的衰减，因此两端会拖成柔光。 mainImage 把屏幕坐标中心化后循环 6 次，每次给 Line 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。 ### 教学拆解建议 - 在教学书中归入 2D glow curve/code-golf 小节，作为 smoothstep 画线的最短案例。 - 可和 UI noise halo、Total Noob 对照，形成“线、环、halo”的入门 UI 形状组。 - 前端标签建议增加 smoothstep-line、minimal-glow、procedural-curve。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。 学习说明： 一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。 学习要点： - smoothstep(width, 0, abs(distance)) 是画发…

**独特亮点**

smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。；很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#290 cube wave 3 / 极简的线框立方体波

**边界与注意**

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

### #429 Shiny Circle / 低复杂度的 2D 发光圆环

- 原站：https://www.shadertoy.com/view/ltBXRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltBXRc-Shiny_Circle.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、2D SDF 图形、鼠标、抗锯齿、Bloom_Glow、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

**做法拆解**

### 当前代码阅读 单 Image pass，没有外部资源。代码里 paintCircle 负责根据半径距离生成圆形边缘强度，variation 提供随时间变化的扰动，rotate2d 用来给采样坐标做旋转。mainImage 把归一化屏幕坐标送入这些函数，再把结果映射到蓝紫色 glow。 这里的关键不是 lighting，而是距离函数到颜色的映射：先得到“离圆边多近”的标量，再用非线性增强、渐变色和时间扰动把这个标量做亮。 ### 教学拆解建议 - 标签建议：2D SDF、环形 mask、smoothstep 带宽、动态边缘扰动、渐变着色、HUD 特效。 - 可补充对 smoothstep(a,b,x)-smoothstep(b,c,x) 的图解，说明圆环厚度如何形成。 - 若用于练习，可要求读者添加鼠标控制半径、音频控制宽度或调色板切换。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。 学习说明： 一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。 学习要点： - 这篇是 2D SDF/UI glow 入门：先得到“离圆环边缘多近”的单通道强度，再做颜色、扰动和高亮。 - paintCircle 用两个 smoothstep 相减形成有宽度的 ring mask，比硬圆边更适合 glow。 - variation 用方向点积和时…

**独特亮点**

用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图标感。；适合作为 HUD、传送门、音频响应圆环等效果的最小模板。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#264 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- 结构只有一个圆，耐看度主要依赖调色和动画。
- 没有抗锯齿策略时，高分辨率缩放外的边缘品质可能不稳定。
- 缺少外部输入，若要做交互需要把半径、扰动或色相绑定到鼠标/音频。

### #829 Time Coordinates / Doctor Who 风格的时间坐标线框 shader

- 原站：https://www.shadertoy.com/view/Xd2XWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2XWR-Time_Coordinates.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_drwho_time_coordinates_deep）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Doctor Who 风格的时间坐标线框 shader。它用圆环、实心节点和点到线段距离函数构成科幻仪表盘，再用多组 sin/cos(iTime * rate + phase) 生成轨道节点和指针位置；部分时间变量经过 mod 分段处理，形成停顿、跳动和突然加速的 tick 运动。画面是黑底白线的程序 UI/星图，不依赖外部资源。 在学习地图里，它适合作为“2D primitive 如何被时间编排成复杂界面”的案例。它不难，但能说明图形复杂度可以来自大量简单图元的层次、连接和时间节奏。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。核心工具函数有四个： - rot(p,a)：二维旋转。 - circle(pos,radius)：画一个细圆环。 - circleFill(pos,radius)：画实心点或小圆盘。 - line(p,a,b)：来自 iq 的点到线段距离函数，返回一条抗锯齿感较硬的白线 mask。 circle 和 line 都用类似： 把距离变成 0..1 mask。写法不如 SDF + fwidth 通用，但对于黑白线框足够直接。源码里还保留了 EvilLine，作者称这是早期“特殊”的线段函数，文档价值在于能对比标准投影式线段距离更稳健。 主函数先把屏幕坐标变成居中的 aspect-corrected p，然后累加变量 c。静态部分先画大圆、中心圆、半圆、固定节点等构图骨架。动态部分大量使用： 这相当于把时间转成圆周运动。不同节点使用不同速度和相位：t、t*0.5、t*-0.01、t*0.03、t3+4.0 等，让各个圆环和指针不同步。 “tick”效果来自分段时间： 它先把时间拆成周期内小数部分，再在周期末尾加速推进，形成停顿后跳动的机械感。后面多个 tangle 都用类似方法生成离散或不匀速的指针。 最后代码把这些动态点之间连线，并添加小圆点。c = clamp(c,0,1) 后输出白色线框。整个画面没有复杂状态，所有运动都由当前 iTime 即时计算。 ### 教学拆解 建议按五步读： 1. 先读 circle、circleFill 和 line…

**独特亮点**

科幻 UI 可以由圆、点、线段三类 2D primitive 组合出来。；sin/cos 生成的单位圆向量是最简单的轨道/指针动画。；mod + 条件加速可以做机械式 tick，而不是连续匀速。；多个不同速度和相位的节点连线，比单个旋转图形更有“系统感”。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#798 Triangle Grid Contouring / 三角网格等值线绘制实验、#953 70s Melt / 正弦迭代 warp 的迷幻色场、#961 Isoline triangle / fwidth 等值线三角图案 shader、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 许可为 CC BY-NC-SA 3.0，复用需保留署名、非商用和相同方式共享约束。
- 线条抗锯齿较原始，移植时可改成 SDF + fwidth。
- 这是单帧时间函数驱动，不保存历史，也没有真实交互或数据输入。

### #56 Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader

- 原站：https://www.shadertoy.com/view/4dGGzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dGGzc-Flower_of_life_RGB.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_rgb_flower_pattern_deep）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、色散_RGB Shift、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader。它把屏幕坐标旋转并转换为 cube hex 坐标，在多个周期 cell 中计算 hex 距离和中心距离的混合值，再送入正弦波形成花形/晶格纹样；RGB 三个通道用轻微不同的时间采样生成色差式彩边。画面像 Flower of Life、曼陀罗和光谱干涉的混合。 在学习地图里，它适合作为“hex 坐标如何塑造二维图案”的入门案例，尤其适合和普通 square grid、polar coordinate 图案对比。

**做法拆解**

### 当前代码阅读 rotate 是标准二维旋转。coordToHex(coord, scale, angle) 先旋转输入坐标，再把笛卡尔坐标转换为 cube hex 坐标 (q,r,-q-r)。这种坐标满足三个分量相加为 0，适合处理六边形格和三方向对称。 hexToCell(hex, m) 使用 fract(hex/m)*2.0-1.0 把 hex 空间按周期折回到 -1..1 的局部 cell。absMax 取三个 hex 分量绝对值的最大值，类似 hex 格中的 Chebyshev 距离。hexToFloat(hex, amt) 在两种度量之间插值： - absMax(hex) 更像六边形/菱形边界。 - 1.0 - length(hex)/sqrt(3.0) 更像从中心向外的圆形衰减。 amt 随时间变化，因此图案会在不同几何感之间呼吸。 主图案在 calc(tx,time) 中生成。它先计算旋转角： 再用 gridSize * nsin(time * 0.1) 控制 hex 网格尺度。len = 1.0 - length(tx)*nsin(time) 把到中心的距离引入波相位，让中心和外围有不同节奏。 循环三次： 每次取不同 offset 和不同 cell 周期 1.0 + float(i)，把多个 hex 周期叠加。核心强度是： 也就是说：hex 局部距离 -> 波形相位 -> 归一化正弦 -> 三层平均。最后 mainImage 对 RGB 三通道分别调用 calc(tx, time + i*displace)，再平方增强对比度： 这个微小的 displace=0.01 让三个通道在时间上略微错…

**独特亮点**

cube hex 坐标适合生成六边形、三角、花形和晶格类图案。；在不同距离度量之间插值，可以让图案在硬几何和柔和波纹之间变化。；RGB 通道轻微错时采样，是制造色差和光谱边缘的简单方法。；多个 cell 周期叠加能让短代码图案避免单调重复。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 源码只有 (c) 2016 xoihazard，没有看到明确开放许可。
- 这是视觉图案，不是严格的 Flower of Life 几何构造教程。
- 色彩强烈且依赖 RGB 通道错位，复用到 UI 或低饱和场景需要重新调色。

### #67 Bubbles / 极简二维气泡动画

- 原站：https://www.shadertoy.com/view/4dl3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dl3zn-Bubbles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_2d_bubble_particles_quality）
- 技术标签：半透明、次表面散射与有机材质、Hash_随机、反射_折射_Fresnel、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。

**做法拆解**

### 当前代码阅读 单 Image pass，核心只有一个循环。每个气泡由循环索引 i 通过多个正弦种子生成相位、大小和横向位置。气泡半径由 siz 的高次幂控制，因此大部分气泡较小，少数会变得很大。 位置的 y 值使用 mod(pha + time * speed, 1.0) 从底部向上滚动，速度随大小变化。绘制时计算像素到圆心的距离，sqrt(1.0 - f*f) 近似球面厚度/透明度，再从背景颜色里减去气泡颜色的反向通道，形成半透明叠色。最后加一个简单 vignette。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：半透明、次表面散射与有机材质。难度 1，定位：教程样本。 学习说明： 一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。 学习要点： - 这是“无状态 2D 程序粒子”的基础样本：每个泡泡都由循环索引直接生成身份，不需要粒子 buffer 或历史状态。 - 索引 seed 分别控制相位、横向位置、半径和颜色；同一个 i 每帧生成同一个泡泡，只是生命周期相位随时间推进。 - pow(seed, 4.0) 把均匀随机压成“大量小泡泡、少数大泡泡”的分布，比直接线性半径自然很多。 - sqrt(1-r^2) 是低成本球冠厚度近似，能让平面圆有中心厚、边缘薄的半透明体积感。 - 叠色方式不是严格 alpha blending，而是从背景中减去反向颜色通道；这解释了重叠处为什么会变暗、变脏。 练习方向： - 第一阶段写 10 …

**独特亮点**

只用索引正弦种子就能稳定生成一组可重复的 2D 粒子。；sqrt(1-r^2) 可快速给圆形增加球面厚度感。；大小影响速度和透明度，能让简单粒子显得更自然。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#953 70s Melt / 正弦迭代 warp 的迷幻色场、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 没有真实折射、高光或碰撞，气泡只是半透明圆。
- 所有粒子都在单 pass 内解析计算，数量固定为 40。

### #221 Supah frosted glass / 极简 frosted glass 遮罩实验

- 原站：https://www.shadertoy.com/view/7tyyDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tyyDy-Supah_frosted_glass.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统、解析几何求交、SDF_Raymarching、Cubemap、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

**做法拆解**

### 当前代码阅读 源码非常短。Cir 根据圆心距离返回圆形 mask，当 blur=true 时扩大 smoothstep 的过渡范围，形成模糊边缘。主函数用正弦时间偏移让两个圆相对运动，定义背景灰、蓝色圆和灰白玻璃色三组颜色。合成顺序是先用模糊圆 mask 把蓝色区域混到玻璃色，再用另一个圆覆盖背景，最后用两个圆 mask 的差值恢复被遮挡的蓝色部分。 它并没有采样背后图像做真实 blur/refraction，而是用 analytic mask 和颜色混合模拟“磨砂玻璃在纯色图形上滑过”的视觉要点。这个条目适合归到 2D masking/compositing 教学。 ### 教学拆解建议 - 标签建议：2D UI、frosted glass 近似、圆形 SDF mask、smoothstep 合成、无真实折射。 - 教学中应明确它是合成技巧，不是 cubemap/refraction/blur pipeline。 - 可与真实屏幕空间模糊、液态玻璃、薄膜干涉案例区分。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。 学习说明： 一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。 学习要点： - 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似…

**独特亮点**

透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。；这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader、#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

**边界与注意**

- 没有真实背景采样、折射或多次模糊；只适合作为视觉近似。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader

- 原站：https://www.shadertoy.com/view/Ms2SWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2SWW-Deform_-_square_tunnel.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_square_tunnel_texturegrad_derivatives_deep）
- 技术标签：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、分形_空间折叠、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 方形 tunnel 平面变形 shader。它把屏幕像素映射到 (depth, angle) 纹理坐标：1/r 产生向中心延伸的深度，atan 产生环绕墙面的坐标，高阶 Lp norm 让圆形 tunnel 变成方形 tunnel。为了解决 atan 分支导致的纹理导数不连续，它使用 textureGrad，用折叠后的角度坐标计算导数、用原始坐标采样颜色，从而修复接缝 mip artifact。 在学习地图里，它是“为什么 shader 需要理解导数”的案例。很多平面变形效果不是公式本身错，而是隐式纹理梯度不适合不连续坐标。

**做法拆解**

### 当前代码阅读 屏幕坐标先归一化到中心： 角度坐标来自： 圆形 tunnel 可直接用 length(p) 作为半径；当前 SHAPE=1 使用 square-ish 半径： 这相当于 Lp norm，p 的指数很高时，等距线趋近方形。指数 8 让 tunnel 横截面比圆更接近方形，但边角仍然有一点圆润。 纹理坐标： 0.3/r 让越靠中心的点采样越远处的纹理，相当于沿隧道深度前进；0.2*iTime 让隧道向前移动；a/kPi 是环绕墙面的角度坐标。 如果直接： 在 atan 分支处，uv.y 会突然跳变，GPU 自动估算的 dFdx/dFdy 会认为纹理坐标变化极大，选择错误 mip 层，产生接缝。 修复版构造了一个只用于导数的 uv2： atan(p.y,abs(p.x)) 把左右两侧折到没有分支跳变的一侧，用它计算导数；真正采样坐标仍然是原始 uv。也就是说颜色位置正确，mip/过滤梯度更合理。最后 col *= r 让隧道中心变暗，增强深度。 ### 教学拆解 建议按五步读： 1. 先读 p、a、r。它们分别是中心坐标、角度、方形半径。 2. 再读 uv=(0.3/r+time, a/pi)。这就是 tunnel 变形的核心。 3. 再把 IMPLEMENTATION 改成 0。观察普通采样在 atan 分支处的问题。 4. 再读 uv2。它只用于导数，不用于实际采样位置。 5. 最后读 textureGrad。显式传入梯度可以控制 mip/filter 行为。 练习时可以把 SHAPE 改成 0 比较圆形隧道；把 Lp 指数从 8 改成 4 或 16，观察方形程度；也可以用高频棋盘纹理替换墙面，…

**独特亮点**

atan + 1/r 是 tunnel/极坐标变形的基本公式。；高阶 Lp norm 可以把圆形距离平滑推向方形距离。；纹理坐标不连续时，隐式导数会影响 mip 选择。；textureGrad 允许采样坐标和导数坐标分离。；对称折叠坐标可用于构造连续导数。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#883 filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader、#221 Supah frosted glass / 极简 frosted glass 遮罩实验

**边界与注意**

- 这不是真实 3D 隧道，不能处理几何遮挡或灯光。
- 修复主要针对 atan 分支接缝，其他变形仍需单独分析导数。
- tunnel 质感强依赖外部墙面纹理。

### #805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader

- 原站：https://www.shadertoy.com/view/Wts3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wts3DB-Synth_waves.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simplex_noise_wave_contours_deep）
- 技术标签：Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、抗锯齿、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个由 simplex noise 驱动的彩色波形线场 shader。它在单 Image pass 中取 3D simplex noise 的横向切片，把每个切片转成一条随时间滑动的曲线，再用两个 smoothstep 的差值画出抗锯齿窄带线条。20 条曲线按高度偏移排列，并用 mask 裁切制造层叠遮挡，最后按曲线编号映射彩虹色。 在学习地图里，它适合作为“短小抽象 shader”样本：没有资源依赖，没有复杂 pass，几乎所有画面都能从三件事解释清楚：噪声、窄带距离、颜色相位。

**做法拆解**

### 当前代码阅读 源码只有 65 行，是一个很适合作为“短 shader 如何组织图案”的案例。开头定义了 COUNT 20.，表示要画 20 条左右的波线；COL_BLACK 定义背景色；SF 是按较短屏幕边计算的像素级抗锯齿尺度；SS(l,s) 用反向 smoothstep 生成细线边缘；hue(h) 把 0..1 的相位映射成彩虹色。 hash33 和 simplex_noise 是 3D simplex noise 实现。这里使用 3D 噪声不是为了三维空间，而是为了把时间作为噪声坐标的一部分。mainImage 中的 t = iTime * .5 会推进噪声场，让波形随时间缓慢滑动。 主循环从 COUNT 向 0 递减。每一层的曲线高度来自： 这行可以拆成三部分理解：uv.x 负责横向位置，t + i*.15 让不同曲线取噪声场里的不同切片，(.5/COUNT)*i + .25 给每条曲线一个基础高度偏移。因为 uv * vec2(2., 0.) 把 uv.y 归零，曲线形状只随 x 和时间变化，不会产生真正的二维纹理面。 细线由两个平滑阶跃相减得到： 可以把 edge 理解成曲线中心线的高度，edge + .005 是线的另一侧边界。两个 mask 相减后只留下很窄的一条带。随后： 这一段给多条线制造遮挡感。新的线加入前，已有 mask 会被当前曲线附近裁掉一点，于是线条之间不是完全透明叠加，而像层层覆盖的波形带。if(mi > 0.) col = hue(i/COUNT).rgb; 则让当前像素采用对应曲线的彩虹色。 最终 mix(COL_BLACK, col, m) 把 mask 外区域保持为深…

**独特亮点**

用 3D noise 的第三维承载时间，可以让 2D 曲线平滑动画。；用两个 smoothstep 相减画窄带线，比直接判断距离更容易抗锯齿。；用循环编号控制基础高度和色相，可以快速生成规则但不呆板的多线图案。；对已有 mask 做裁切再叠加新线，可以制造线条互相覆盖的空间感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#798 Triangle Grid Contouring / 三角网格等值线绘制实验

**边界与注意**

- 源码未看到明确许可声明，复用时需要按项目规则做授权过滤。
- 画面是抽象波形，不包含真实音频输入；不要误归为音频可视化或水体模拟。
- col 只在当前像素命中某条线时被赋值，当前写法依赖 mask 区域使用，移植时最好显式初始化颜色。

### #910 [SH2014] Cellular / 简洁的 2D 细胞图案动画

- 原站：https://www.shadertoy.com/view/Xs2GDd
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2GDd-_SH2014_Cellular.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、抗锯齿、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览、流体模拟、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。

**做法拆解**

### 当前代码阅读 代码非常短。disk 用 smoothstep 画抗锯齿圆盘。主函数先把屏幕坐标做波浪和径向放大，再按 side = 0.5 分成网格。每个 cell 的整数坐标 i/j 和连续坐标 ii/jj 都参与动画相位。 每格先画一个红色底圆，半径随 sin(t+ii*jj) 变化；再计算 tt，通过 floor(tt)+smoothstep(...) 让角度按 PI/2 分段旋转，中间有停顿，于是蓝色子圆做离散转向运动；最后叠加一层黄色/红色脉冲并加全局 vignette。 ### 教学拆解建议 - 标签建议：2D 圆形 mask、网格动画、离散旋转、相位错开、程序细胞图案。 - 教学中要说明它是图案动画，不涉及流体、粒子或生物力学。 - 可作为 floor/fract/mod 网格切分章节的练习案例。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。 学习说明： 一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。 学习要点： - 这篇是 2D 网格动画，不是生物模拟；细胞感来自圆盘层级、相位错开和离散转向。 - disk 是基础笔画：圆盘 mask 加 smoothstep 抗锯齿，足以构成细胞核和细胞质。 - floor/fract/mod 把屏幕切成 cell，同时保留整数 cell id 和局部坐标，是网格动画的基本套路。 - floor(tt) + smoothstep(.…

**独特亮点**

规则网格内的局部相位差能快速生成“群体但不完全同步”的动画。；floor + smoothstep 可以做带停顿的离散旋转，而不是连续匀速转动。；少量圆盘叠色就能表达细胞感，不需要复杂噪声。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#481 ice and fire / 抖动三角晶格着色器、#808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 这是轻量 2D 图案，不应和真实生物模拟混淆。

### #914 Pretty Hip / 极简 2D 菱形方格动效

- 原站：https://www.shadertoy.com/view/XsBfRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsBfRW-Pretty_Hip.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。

**做法拆解**

### 当前代码阅读 代码非常短。它把屏幕坐标按宽度归一化，绕中心旋转 45 度，再放大成 10x10 方格。fract(pos) 得到每个格子内坐标，dist 表示到最近格子边界的距离，squareDist 表示当前格子中心到整体中心的距离。 时间项 edge = fract((iTime - squareDist*0.5)*0.25)*2 让波从中心向外或从外向内推进。value = fract(dist*2.0) 形成方框线，再用 step 和 smoothstep 让不同距离的方框翻转明暗。最终在白色和浅蓝之间 mix，并把 alpha 设为 value 的一部分。 ### 教学拆解建议 - 标签建议：2D 网格、菱形图案、fract cell、中心相位、循环动效、UI 背景。 - 教学中可作为 fract/floor 网格章节的简短练习。 - 可与 Overly satisfying、Truchet、isoline 图案放在同一 2D pattern 路径。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：案例样本。 学习说明： 一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。 学习要点： - 这是极简 2D 图案练习，核心在坐标变换和 cell 内距离，不需要噪声、光照或 3D。 - 正方形网格整体旋转 45 度后变成菱形阵列，能用很小改动获得更强设计感。 - fract(pos) …

**独特亮点**

fract 方格坐标加中心距离相位，能快速做可循环的网格波纹。；把正方形网格整体旋转 45 度，就能获得更强的图形设计感。；纯 2D 图案适合作为背景、mask、转场或视觉节拍素材。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#959 Ring Twister / 完全 2D 的扭转环带 shader、#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场

**边界与注意**

- 技术结构很单一，主要价值在图案构成和简洁性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader

- 原站：https://www.shadertoy.com/view/4dsXzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsXzM-Fovea_detector.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Hash_随机、Value_Perlin_Simplex 噪声、次表面散射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短。field1 把坐标分到格子里，每个格子用 hash 决定一个小偏移和旋转角。局部坐标 r 经过时间旋转后，用两条细矩形条交叉画出一个小十字：一条控制 abs(r.x) 和 abs(r.y)，另一条互换方向，最后取 max。 mainImage 把多个 layer 叠在一起，每层有不同的随机偏移 ds 和颜色 sin(ds.x*5100 + vec3(...))。所有层取 max，而不是 alpha 累加，所以画面像大量彩色旋转十字同时铺满。 ### 教学拆解建议 - 教学书中可开一个“视觉感知与屏幕实验”小节，把它和 anti-aliasing、moire、flicker 类样本联系起来。 - 前端预览页应提示动态观看与 scale/PPI 调整，否则学习者容易误解为装饰图案。 - 标签建议增加 perception-test、fovea、rotating-cross-field。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：案例样本。 学习说明： 一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。 学习要点： - 视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。 - 每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。 - 多层 max 合成能保持高对比度，不会因 alph…

**独特亮点**

视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。；每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。；多层 max 合成能保持高对比度，不会因 alpha 混合变灰。；十字图元由两个细矩形场组合，适合做方向/旋转辨识测试。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#74 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#481 ice and fire / 抖动三角晶格着色器、#959 Ring Twister / 完全 2D 的扭转环带 shader、#914 Pretty Hip / 极简 2D 菱形方格动效

**边界与注意**

- 截图本身不能展示核心效果，必须动态观看并盯住一点。
- 作品依赖观看距离、屏幕尺寸和全屏模式。
- 它是感知检测工具，不是通用视觉特效。

### #508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

- 原站：https://www.shadertoy.com/view/Mdt3Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdt3Df-Snow_as_shown_in_sweden_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_parallax_snow_particles_deep）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、云、雾、烟与体积积分、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无状态的 2D 多层降雪 shader。它用多组 cell grid 和 hash 在不同尺度上生成雪点，每个 cell 随时间整体下落并带有横向摆动；只有少量随机 cell 被激活成雪粒，雪粒亮度由到随机中心的距离衰减得到。多层不同 cellSize 和速度叠加后，形成近大远小、密度丰富的雪景。 在学习地图里，它适合作为“最小雪粒系统”的案例：不用 buffer，不存粒子，只靠坐标量化、hash 和时间偏移就能生成持续运动的自然小效果。

**做法拆解**

### 当前代码阅读 源码只有一个 mainImage。背景先由两个量构成： - gradient = (1.0 - fragCoord.y / iResolution.x) * 0.4 给画面加入从上到下的蓝色渐变。 - random = fract(sin(dot(fragCoord.xy,...))*43758.5453) 给每个像素一点噪声颗粒。 雪粒来自双层循环： 可以把 k 理解成随机种子层，把 i 理解成尺度层。cellSize = 2.0 + float(i)*3.0 让不同层使用不同网格密度：小 cellSize 的格子大，雪粒更稀更大；大 cellSize 的格子小，雪粒更密更细。 每层的 uv 会随时间向下移动，并带有水平摆动： 这里的 1.0/float(i) 让不同尺度层下落速度不同，形成近远层差异。代码里 i=0 时会出现除以 0 的风险，但在很多 GLSL 实现中实际视觉仍能跑；移植时应从 1 开始或单独处理。 uvStep = ceil(uv*cellSize - vec2(0.5))/cellSize 把连续坐标量化到网格中心。随后用两组 sin-dot hash 为每个 cell 生成随机 x/y 偏移，让雪点不在网格中心。randomMagnitude1/2 又随时间轻微变化，让雪点形状或位置产生抖动。 距离项： 决定当前像素离该雪点中心有多远。omiVal < 0.08 表示只有少量 cell 真正生成雪粒，否则画面会被填满。雪粒亮度 newd 使用 clamp(1.9 - d * ... , 0, 1) 形成从中心向外衰减的 blob，并受随机 x 和 cellSize 影…

**独特亮点**

无状态粒子可以由 cell hash 每帧重建，适合雪、星点、灰尘、火花等背景效果。；多个 cellSize 层叠能模拟视差和深度，不一定需要真实 3D。；用少量像素噪声叠在背景上，可以让空白天空不显得过于干净。；激活概率和距离衰减分开控制，便于独立调节雪量和雪粒大小。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#84 smoke rings / 2D 程序烟环、#264 Discoteq 2 / 18 行的极简发光线条 shader、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#555 rosace 3c / 短代码极坐标花结 shader

**边界与注意**

- 源码里 1.0/float(i) 在 i=0 时有除零风险，移植时需要修正。
- 作者自己也提到运动和形状还不够真实，雪点偏对称 blob。
- 没有风场、景深、地面遮挡或真实粒子生命周期。

### #30 crumpledWave / 极简坐标反馈 shader

- 原站：https://www.shadertoy.com/view/3ttSzr
- 深读：[doc](../../../01-深读源文档/逐篇分析/3ttSzr-crumpledWave.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_iterative_sine_crumple_deep）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、水体与海面、抗锯齿、色调映射、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简坐标反馈 shader。它在七次循环中不断用正弦乘积改写 uv.y，并让后续高频正弦读取已经变形的坐标，从而产生密集褶皱和水幕般的折叠感。最终把变形后的 uv.y 直接映射到 RGB 偏移，形成从深蓝到青白的层次。 在学习地图里，它是“短代码也能产生丰富图案”的案例。它不教复杂水体，而教一个重要思想：对坐标场反复做非线性扰动，比单纯叠加颜色函数更容易产生有机结构。

**做法拆解**

### 当前代码阅读 源码从标准屏幕归一化开始： 这里用较短边归一化，所以横竖屏下图案比例比较稳定。接着进入唯一的核心循环： i * 0.1 / i 会约掉，实际振幅恒定为 0.1。真正变化的是频率：uv.x * i * i 和 uv.y * i * i 让第 1 到第 7 层的正弦频率按平方增长。低频层决定大起伏，高频层制造密集褶皱。 关键是第二个 sin 使用了正在被更新的 uv.y。循环第 2 层看到的 uv.y 已经不是原始坐标，而是第 1 层扰动后的结果；第 7 层看到的是前面所有扰动叠加后的坐标。这个反馈让图案不只是几层正弦相加，而是后续频率被前面的位移扭曲，形成更像揉皱、折叠、液面压缩的纹理。 颜色映射也极简： 最终 uv.y 同时扮演高度、亮度和颜色索引。蓝色通道整体偏高，所以画面偏蓝；绿色比红色更早变亮，形成青色高光；当多个通道超过显示范围时，输出被屏幕端钳制成白青色。下方 uv.y 较低，红绿蓝都变暗，于是出现深蓝到黑色的底部。 这里没有显式抗锯齿、gamma、tone map 或 clamp。视觉成立主要靠连续正弦函数和颜色溢出后的自然钳制。 ### 教学拆解 建议按四步读： 1. 先确认归一化坐标。min(iResolution.x, iResolution.y) 保持了画面比例。 2. 再把 i * 0.1 / i 简化成 0.1，避免被表面公式干扰。 3. 再观察 i*i 频率增长。每一层频率越来越高，但振幅不变。 4. 最后注意 uv.y 在循环内被立即写回。这个反馈是褶皱感的来源。 练习时可以把循环上限从 8 改成 2、4、6、8，逐步看褶皱如何增加；也可以把第二个 sin(uv.y…

**独特亮点**

在循环中直接改写坐标，可以用很少代码制造非线性褶皱。；频率按 i*i 增长时，图案会快速获得细节密度。；用同一个标量驱动 RGB 三个偏移，可以快速得到统一色调的抽象图案。；对水、冰、能量幕、山脉剪影等非写实背景，这种方法比完整物理模型更轻。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader、#290 cube wave 3 / 极简的线框立方体波、#264 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- 它不是水体模拟，没有法线、反射、折射、阴影或真实波速。
- 颜色依赖输出钳制，移植到 HDR 或后处理管线时需要重新调色。
- 没有抗锯齿和频率限制，高分辨率或大幅改参时可能出现闪烁和摩尔纹。

### #548 Light Circles / 19 行极简日食 halo shader

- 原站：https://www.shadertoy.com/view/MlyGzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlyGzW-Light_Circles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_minimal_eclipse_halo_deep）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度、SDF_Raymarching、抗锯齿、Bloom_Glow、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Light Circles 是一个 19 行极简日食 halo shader。它用 distance(normalize(uv), uv) 得到像素到单位圆边缘的距离，再用倒数函数把圆边变成强光环；圆盘内部通过第二个带鼠标偏移的倒数距离项调制，形成 Sun/Moon 式遮挡感。它的学习价值在于展示“发光”可以先从距离函数的奇异值开始理解。

**做法拆解**

### 当前代码阅读 这是 single image pass，无纹理输入。所有效果都来自 mainImage 里的坐标归一化、圆边距离和颜色缩放。 - GLSL 行数：19 - GLSL 字节数：580 - 主要函数名：mainImage - 关键技术：2D radial coordinates、inverse-distance halo、mouse offset、eclipse disk、beginner glow ### 圆边光环 核心表达式是： - light = 0.1 / distance(normalize(uv), uv) normalize(uv) 永远落在单位圆上。distance(normalize(uv), uv) 等价于当前点到单位圆边界的径向距离。越靠近半径 1 的圆，分母越接近 0，亮度越高，于是自然形成一圈强光。 这是一种非常短的 halo 写法：不用 smoothstep 画边，也不用 blur，直接用倒数距离制造发光峰。 ### 黑色圆盘和第二光环 代码只在 length(uv) < 1.0 时乘第二个倒数距离： - light *= 0.1 / distance(normalize(uv-offset), uv-offset) offset 由鼠标和时间的 cos/sin 产生。如果鼠标不动或接近中心，这个第二项会让圆盘内部更暗、边缘更集中；移动鼠标时，它可以制造内部偏移的次级亮环或遮挡变化。 由于最终直接输出 light * light_color，圆盘内部不是显式填黑，而是因为离光环远、亮度低而变暗。 ### 颜色 light_color = vec3(0.9, 0.65,…

**独特亮点**

极简 halo 可从 1 / distanceToEdge 开始，再逐步加 clamp 或 tone mapping。；distance(normalize(uv), uv) 是快速求单位圆边距离的短写法。；鼠标 offset 可以把静态圆盘扩展成可交互遮挡/双圆关系。；这种写法适合教学概念，不需要一开始引入 bloom。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#738 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#78 Waves / 极简发光波形 shader、#119 Bokeh Paralax / 程序化 2D bokeh 背景、#553 Deform - square tunnel / 2D 方形 tunnel 平面变形 shader

**边界与注意**

- 亮度没有 clamp，接近边界时可能过曝和 aliasing。
- 没有真实大气散射、色散、镜头 bloom 或曝光控制。
- 圆盘边界完全数学化，缺少太阳表面、月面或云层细节。
