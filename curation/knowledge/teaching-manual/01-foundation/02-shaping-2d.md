# 1.2 2D 形状函数、mask 与抗锯齿

[返回教学手册目录](../README.md)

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

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #78 2d signed distance functions / 2D SDF 教程型 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 | [doc](../../../deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| #511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 已深读，可直接学习（reviewed_visual_and_code） | 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。 | [doc](../../../deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| #560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。 | [doc](../../../deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| #227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 | [doc](../../../deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| #844 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 已深读，可直接学习（reviewed_visual_and_code_fourier_interpolation_mit） | 一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。 | [doc](../../../deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| #173 Hexagons - distance / 二维六边形距离函数演示 | 已深读，可直接学习（reviewed_visual_and_code） | 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 | [doc](../../../deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| #344 Isoline triangle / fwidth 等值线三角图案 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的… | [doc](../../../deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| #415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 已深读，可直接学习（reviewed_visual_and_code） | 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 | [doc](../../../deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |

### 横向比较顺序

- 坐标系统、时间驱动与调色：12 个。先读 #415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#478 ice and fire / 抖动三角晶格着色器、#442 Ring Twister / 完全 2D 的扭转环带 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：10 个。先读 #173 Hexagons - distance / 二维六边形距离函数演示、#344 Isoline triangle / fwidth 等值线三角图案 shader、#429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 读 ShaderToy 工程、拆函数与调试：5 个。先读 #78 2d signed distance functions / 2D SDF 教程型 shader、#844 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader、#730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：5 个。先读 #511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#930 2D SDF Toy / 以程序几何为核心的三维 shader、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 空间重复、镜像、折叠与分形距离估计：5 个。先读 #625 Planetary gears / 2D 程序齿轮动画、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #934 filtered checker (box, 2D) / 屏幕空间后处理效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | filtered checker (box, 2D) 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing /… | [doc](../../../deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| #730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Glorious Line Algorithm 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 SDF / distance field。它基本依靠 GLSL 程序生成画面，没有检测到非… | [doc](../../../deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| #930 2D SDF Toy / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | 2D SDF Toy 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、li… | [doc](../../../deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| #790 Smoothsteps / Smoothsteps 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Smoothsteps 是一个Smoothsteps 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在… | [doc](../../../deep-generated/shaders/st2BRd-Smoothsteps.md) |
| #967 Smoothstep Integral / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Smoothstep Integral 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm… | [doc](../../../deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| #854 Hexagon X5 / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Hexagon X5 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、texture / media samplin… | [doc](../../../deep-generated/shaders/4cVfWG-Hexagon_X5.md) |

本章学习目标：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

## 本章技术分布

- Shader 数量：58
- 难度范围：1-4
- 角色结构：教程 28，案例 16，核心 14
- 预览能力：完整可预览 57，媒体缺失 1
- 整理质量：已深读 46，结构化草稿 12，其他生成/未知 0

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 57 |
| 技术实现/几何生成/SDF_Raymarching | 38 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 26 |
| 技术实现/后处理/抗锯齿 | 19 |
| 技术实现/渲染与材质/法线_阴影_AO | 16 |
| 技术实现/音视频与输入/纹理采样 | 15 |
| 技术实现/程序信号/Hash_随机 | 14 |
| 技术实现/几何生成/曲线_线段距离 | 13 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 10 |
| 技术实现/运行能力/依赖外部媒体 | 10 |
| 技术实现/音视频与输入/鼠标 | 9 |
| 技术实现/音视频与输入/音乐 FFT | 8 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 坐标系统、时间驱动与调色（12）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/抗锯齿、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 3 | 教程 | 对周期函数，先对函数本身带限，往往比渲染后模糊更干净。；sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子。；可以把带限看成频率 LOD：像… |
| #478 ice and fire / 抖动三角晶格着色器 | 3 | 教程 | 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 insid… |
| #442 Ring Twister / 完全 2D 的扭转环带 shader | 2 | 核心 | 极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。；伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。；aaSiz… |
| #153 square wave / Fourier epicycle 方波/三角波构造示意 shader | 2 | 教程 | Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费… |
| #424 Heart - 2D / 极简 2D 心形公式 shader | 1 | 教程 | 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系… |
| #487 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 3 | 核心 | exp(log(r)/e) 比直接 pow(r,1/e) 更便于在极端指数下控制。；ceil(radius-angle) 可把连续螺旋切成有节奏的分段珠串。；鼠标控制核心指数，再… |

### Hash、随机、噪声与 fBM（10）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览、技术实现/后处理/抗锯齿。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #173 Hexagons - distance / 二维六边形距离函数演示 | 2 | 教程 | 六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中… |
| #344 Isoline triangle / fwidth 等值线三角图案 shader | 3 | 教程 | 画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周… |
| #429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 3 | 教程 | fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；… |
| #657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 3 | 教程 | 程序 tile 不只输出颜色，最好同时输出 id、size、local UV 和边界距离，后续材质会更好接。；从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的… |
| #694 Favela / “六边形网格里的等距城市生成器” | 4 | 核心 | 六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。；用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2… |
| #479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 3 | 教程 | 平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。… |

### 读 ShaderToy 工程、拆函数与调试（5）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #78 2d signed distance functions / 2D SDF 教程型 shader | 2 | 教程 | 2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数… |
| #844 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 3 | 教程 | 2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。；对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。；用距离到线段的 sig… |
| #730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果 | 2 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图… |
| #790 Smoothsteps / Smoothsteps 相关的程序视觉效果 | 1 | 教程 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |
| #967 Smoothstep Integral / 以程序几何为核心的三维 shader | 3 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；2D 形状函数、mask 与抗锯齿：用距离、s… |

### SDF 基元、布尔组合与 Raymarching（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 3 | 教程 | 曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed d… |
| #930 2D SDF Toy / 以程序几何为核心的三维 shader | 2 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图… |
| #979 Glowing Offset Triangles / 程序化发光三角裂缝 shader | 3 | 核心 | 先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。；三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。；裂缝 glow 可以放在板块背后，以距离场边… |
| #133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 3 | 核心 | 2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚… |
| #400 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2 | 案例 | 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shad… |

### 空间重复、镜像、折叠与分形距离估计（5）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #625 Planetary gears / 2D 程序齿轮动画 | 2 | 教程 | 规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数… |
| #204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 3 | 核心 | getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可… |
| #325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 3 | 核心 | Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。；log(length) 加 atan 可以把普通平铺图案变成螺旋隧道。；对描边和填充… |
| #854 Hexagon X5 / 以程序几何为核心的三维 shader | 2 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；2D 形状函数、mask 与抗锯齿：用距离、step/smoo… |
| #764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果 | 1 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |

### 风格化插画、海报、笔触与非真实感渲染（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #522 Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 4 | 核心 | 等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。；对 2.5D 元素，tile.x+tile.y 是简单可用的绘制深度排序依据。；水岸、道路和建筑 AO 都可以在 ti… |
| #813 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2 | 案例 | x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输… |
| #611 70s Melt / 正弦迭代 warp 的迷幻色场 | 2 | 案例 | 递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色… |
| #738 Time Coordinates / Time Coordinates 相关的程序视觉效果 | 2 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |

### 火焰、极光、闪电、等离子与能量线（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/曲线_线段距离、技术实现/后处理/抗锯齿。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | 2 | 教程 | 复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。；sdBezier 可用于高质量曲线描边，比折线距离更平滑。；霓虹 glow 可以从 pow(rad… |
| #552 Waves / 极简发光波形 shader | 1 | 案例 | 1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需… |
| #141 Discoteq 2 / 18 行的极简发光线条 shader | 1 | 教程 | smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条… |
| #385 Shiny Circle / 低复杂度的 2D 发光圆环 | 1 | 教程 | 用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #292 rosace 3c / 短代码极坐标花结 shader | 2 | 案例 | ceil(U) 分格后把格子索引当参数，可以一屏展示大量公式变体。；K.x/K.y*a 是生成不同闭合花结/绕数的紧凑方式。；极坐标 ribbon 只需比较半径和 sin(ang… |
| #587 tiles, interesting patterns / 短小的旋转 tile pattern shader | 1 | 案例 | fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同… |
| #706 wave greek frieze 5 (animated) / 程序化水体或海面效果 | 2 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |
| #736 Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序... | 1 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |

### 相机射线与解析几何求交（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 3 | 教程 | 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳… |
| #934 filtered checker (box, 2D) / 屏幕空间后处理效果 | 3 | 教程 | 把最终调色、暗角、bloom、gamma 等放在末端 pass。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形… |

### Shader 内应用、小游戏、GUI 与文字系统（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2 | 教程 | 卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoot… |
| #558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 3 | 核心 | 六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增… |

### Bloom、景深、运动模糊、色调映射与风格化后期（2）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #329 Supah frosted glass / 极简 frosted glass 遮罩实验 | 1 | 教程 | 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。… |
| #959 Light Circles / 太空、星云或天体视觉效果 | 1 | 案例 | 保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技… |

## 案例详解

### #78 2d signed distance functions / 2D SDF 教程型 shader

- 原站：https://www.shadertoy.com/view/4dfXDn
- 深读：[doc](../../../deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。

**做法拆解**

代码分得很清楚：先定义 smooth merge、union、subtract、intersect 等组合函数，再定义圆、三角、半圆、盒、线段等距离函数。sceneDist 把多个形状组合成测试场景，sceneSmooth 对周围采样做粗糙平滑，用于 AO。 shadow 是 2D cone marching：从像素向光源方向推进，用距离场估计遮挡和半影。drawLight 结合光源距离衰减、软阴影和光源实体圆。主函数先画背景/grid/AO，再叠加三盏光，最后根据距离场填充橙色物体。

**独特亮点**

2D soft shadow 可以用距离场沿光线 cone marching，不需要贴图阴影。；同一个 sceneDist 可同时服务填充、边框、AO 和阴影。；形状库和组合函数非常适合作为知识库基础条目。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#930 2D SDF Toy / 以程序几何为核心的三维 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#790 Smoothsteps / Smoothsteps 相关的程序视觉效果

**边界与注意**

- 这是 playground，视觉目标不是单一完整作品。
- 像素坐标写死较多，响应式构图需要改造。
- 软阴影步数固定，复杂场景会有性能和精度取舍。

### #511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现

- 原站：https://www.shadertoy.com/view/ltXSDB
- 深读：[doc](../../../deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。

**做法拆解**

单 Image pass，核心是求点到二次 Bezier 的有符号距离。testCross 先做线段侧向测试，signBezier(A,B,C,p) 把采样点放进 Bezier 的重心/参数化关系里，得到稳定的符号判断。 距离部分由 sdBezier 完成。它先在控制点接近共线时轻微扰动 B，避免退化导致求根不稳定；随后根据二次 Bezier 到点距离的导数构造三次方程。solveCubic 分别处理判别式正负两种情况，求出候选根。候选 t 被 clamp 到 [0,1] 后，代码评估三个候选点到 p 的距离，取最小值并乘以符号。 主函数固定 A 和 C，B 由鼠标或时间控制。绘制阶段把 signed distance 映射成橙蓝两侧，用周期函数叠加 iso-lines，并用小圆点和线段显示控制多边形。

**独特亮点**

曲线 SDF 的关键不是采样，而是对距离函数导数求根，找到有限个候选最近点。；对退化控制点做微小扰动，是 shader 中避免 NaN 和不稳定分支的实用办法。；signed distance 可视化时同时画控制点、曲线和 iso-lines，能快速验证算法正确性。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#930 2D SDF Toy / 以程序几何为核心的三维 shader、#967 Smoothstep Integral / 以程序几何为核心的三维 shader、#78 2d signed distance functions / 2D SDF 教程型 shader、#730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果

**边界与注意**

- 这里只覆盖二次 Bezier，三次 Bezier 或 spline 需要不同的最近点求解策略。
- solveCubic 的数值稳定性足够教学和实时视觉，但工程字体渲染场景仍需更严格测试。

### #560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

- 原站：https://www.shadertoy.com/view/XtBfzz
- 深读：[doc](../../../deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。

**做法拆解**

单 Image pass，主题是不用 supersampling 或 mipmap，直接解析过滤程序化 2D grid。gridTexture(p) 是朴素版，用 fract(p) 和 step 判断格线，远处或斜视角下会 alias。gridTextureGradBox(p, ddx, ddy) 是过滤版，先估计一个像素在纹理空间里的覆盖宽度 w=max(abs(ddx),abs(ddy))+0.01，再解析积分格线在 [p-w/2, p+w/2] 内覆盖了多少比例。 过滤函数的关键式是把坐标端点 a、b 拆成 floor 与 fract，并用 min(fract(x)*N,1) 计算每个周期内格线占比。最终返回 (1-i.x)*(1-i.y)，相当于 box filter 下的格子填充率。 场景部分是常规解析 raytrace：一个平面和四个球，配软阴影、AO 和简单光照。更重要的是它手动计算 ray differentials：对邻近像素的相机射线求交，再转成当前命中面的纹理坐标差分 ddx_uv/ddy_uv。这样即使不是 rasterizer pipeline，也能给程序化纹理提供过滤 footprint。 屏幕分割由 iMouse.x 或默认阈值控制，左/右分别显示 naive 与 filtered 结果，方便直接比较。

**独特亮点**

程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳定。；教学型 shader 可用屏幕分割同时显示错误版和修正版。；平面和球体都能统一到 texCoords + differentials 接口。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#221 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

**边界与注意**

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。

### #227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

- 原站：https://www.shadertoy.com/view/lsXcWn
- 深读：[doc](../../../deep-generated/shaders/lsXcWn-Smiley_Tutorial.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、鼠标、法线_阴影_AO、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

**做法拆解**

代码按面部组件拆分：Head 画头部圆形、阴影和高光，Eye 画眼白/瞳孔/高光，Brow 画眉毛，Mouth 画嘴形，Smiley 负责把这些部件组合并镜像左右眼。辅助函数 remap、remap01、within 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。 这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。

**独特亮点**

卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoothstep mask 加渐变，比硬圆形更接近插画质感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#385 Shiny Circle / 低复杂度的 2D 发光圆环、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#329 Supah frosted glass / 极简 frosted glass 遮罩实验、#487 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。

### #844 Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader

- 原站：https://www.shadertoy.com/view/4lGSDw
- 深读：[doc](../../../deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_fourier_interpolation_mit）
- 技术标签：读 ShaderToy 工程、拆函数与调试、曲线_线段距离、纹理采样、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。

**做法拆解**

这是单 Image pass，源码为 MIT License。核心数据是 kPath[38]，一组 2D 点坐标。 前半段用 sdSegmentSq() 和 sdPointSq() 绘制原始折线和红色采样点。随后在每个像素里计算路径的离散 Fourier 变换：对 k=0..19，遍历 38 个点，把 x 和 y 坐标分别投影到复指数 vec2(cos(an), sin(an)) 上，得到 fcsX[k] 和 fcsY[k] 两组复系数。 反变换部分按时间 ani 控制进度，在 256 个插值点上求和 20 个频率项：q.x/q.y += w*dot(fcsX/Y[k], ex)/NUM。每个新点和上一个点组成线段，用 sdSegmentSq() 判断当前像素离插值曲线的距离并绘制黑线。最后加轻微 vignette。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

2D 点可以把 x/y 分开做 DFT，再用同一组频率反变换重建路径。；对小点集，直接在 shader 中计算 Fourier 系数可读性很高，适合教学。；用距离到线段的 signed-distance 风格测试，可以无贴图绘制细线。；动画只需控制反变换采样上限，就能展示曲线逐步绘制过程。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#78 2d signed distance functions / 2D SDF 教程型 shader、#930 2D SDF Toy / 以程序几何为核心的三维 shader、#790 Smoothsteps / Smoothsteps 相关的程序视觉效果、#730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果

**边界与注意**

- 每像素都重新计算 DFT，性能上不是生产写法；真实工具应预计算系数。
- 曲线是周期闭合插值，处理开放路径或尖锐转角时会有 Fourier 过冲。
- 授权为 MIT，可复用时保留版权和许可文本。

### #173 Hexagons - distance / 二维六边形距离函数演示

- 原站：https://www.shadertoy.com/view/Xd2GR3
- 深读：[doc](../../../deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。

**做法拆解**

单 Image pass。hexagon 是重点：它先把 2D 坐标变换到倾斜的六边形格坐标 q，通过 floor/fract 得到格子 id 和局部坐标。v = mod(pi.x + pi.y, 3.0) 用于处理三类错位单元，ca/cb/ma 决定当前点属于哪种六边形区域。 函数返回四个量：2D cell id、到边界的距离、到中心的距离。主图用它先画一层灰色蜂窝，再用 noise 生成红色区域遮罩；同一 distance 值还驱动格子内部的同心线和阴影层。

**独特亮点**

六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中心可以分别控制外轮廓与内部装饰线。；先画灰层再用噪声图层覆盖，是做六边形地图热区的简单方法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#341 Overly satisfying / 极坐标同心弧动画 shader、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 代码是“dirty maths”风格，偏数学技巧展示，不是完整 UI 组件。
- 只做二维图案，没有交互选格、寻路或语义数据绑定。

### #730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果

- 原站：https://www.shadertoy.com/view/4tc3DX
- 深读：[doc](../../../deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 93
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Glorious Line Algorithm 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 SDF / distance field。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 DrawOutline、DrawOutlinePix、DrawPoint、FillLine、FillLineDash 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：sdf-distance-field: SDF / distance field。 - GLSL 行数：168 - GLSL 字节数：7905 - 主要函数名：DrawOutline, DrawOutlinePix, DrawPoint, FillLine, FillLineDash, FillLinePix, LineDistField, mainImage, repeat - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 1 - lightingMentions: 0 - derivativeMentions: 10 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 DrawOutline、DrawOutlinePix、DrawPoint、FillLine、FillLineDash、FillLinePix 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/抗锯齿、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/后处理/抗锯齿

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#78 2d signed distance functions / 2D SDF 教程型 shader、#790 Smoothsteps / Smoothsteps 相关的程序视觉效果、#930 2D SDF Toy / 以程序几何为核心的三维 shader、#967 Smoothstep Integral / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-4tc3DX-Glorious_Line_Algorithm/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 DrawOutline、DrawOutlinePix、DrawPoint、FillLine、FillLineDash、FillLinePix 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/抗锯齿、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #790 Smoothsteps / Smoothsteps 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/st2BRd
- 深读：[doc](../../../deep-generated/shaders/st2BRd-Smoothsteps.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 93
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Smoothsteps 是一个Smoothsteps 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、my_smoothstep 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：232 - GLSL 字节数：8670 - 主要函数名：mainImage, my_smoothstep - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 17 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、my_smoothstep 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#78 2d signed distance functions / 2D SDF 教程型 shader、#730 Glorious Line Algorithm / 图像后处理或屏幕滤镜效果、#930 2D SDF Toy / 以程序几何为核心的三维 shader、#967 Smoothstep Integral / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-st2BRd-Smoothsteps/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、my_smoothstep 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #930 2D SDF Toy / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/XsyGRW
- 深读：[doc](../../../deep-generated/shaders/XsyGRW-2D_SDF_Toy.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 93
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、SDF_Raymarching、2D SDF 图形、鼠标、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

2D SDF Toy 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、texture / media sampling。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 draw_distance、draw_line、draw_polarity、draw_solid、draw_trace 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：186 - GLSL 字节数：4961 - 主要函数名：draw_distance, draw_line, draw_polarity, draw_solid, draw_trace, mainImage, palette, shape_box2d, shape_circle, shape_circles_smin, shape_line, shape_segment, shape_sine, smin, squareFrame - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 draw_distance、draw_line、draw_polarity、draw_solid、draw_trace、mainImage 的职责；确认 技术实现…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/曲线_线段距离；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#78 2d signed distance functions / 2D SDF 教程型 shader、#967 Smoothstep Integral / 以程序几何为核心的三维 shader、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-XsyGRW-2D_SDF_Toy/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 draw_distance、draw_line、draw_polarity、draw_solid、draw_trace、mainImage 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #934 filtered checker (box, 2D) / 屏幕空间后处理效果

- 原站：https://www.shadertoy.com/view/XlcSz2
- 深读：[doc](../../../deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 93
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：相机射线与解析几何求交、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、Bloom_Glow、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

filtered checker (box, 2D) 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、path tracing / ray tracing、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcCamera、calcRayForPixel、checkersTexture、checkersTextureGradBox、doLighting 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter。 - GLSL 行数：317 - GLSL 字节数：9874 - 主要函数名：calcCamera, calcRayForPixel, checkersTexture, checkersTextureGradBox, doLighting, iSphere, intersect, mainImage, occSphere, softShadowSphere, texCoords - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcCamera、calcRayForPixel、checkersTexture、checkersTextureGradBox、doLighting、iSphere 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠…

**独特亮点**

把最终调色、暗角、bloom、gamma 等放在末端 pass。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/解析几何求交；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#221 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#78 2d signed distance functions / 2D SDF 教程型 shader、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-XlcSz2-filtered_checker_box_2D_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcCamera、calcRayForPixel、checkersTexture、checkersTextureGradBox、doLighting、iSphere 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #344 Isoline triangle / fwidth 等值线三角图案 shader

- 原站：https://www.shadertoy.com/view/Xt3yDS
- 深读：[doc](../../../deep-generated/shaders/Xt3yDS-Isoline_triangle.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。

**做法拆解**

源码核心是用 fwidth 画抗锯齿 isoline。tetraNoise 是 simplex-ish 三维噪声；为了让噪声重复移动而不出现硬接缝，smoothRepeatStart/End 对同一轴采两组错相位坐标，再用正弦权重混合。多层不同尺度/方向的噪声相乘后，再和线性梯度混合，使等高线有统一流向。 线条生成流程很清楚：spacing=1/50 将连续噪声取模分成等值带，随后把 sawtooth 变成 triangle wave，再除以 fwidth(noise/spacing) 得到屏幕空间宽度稳定的线。sTri 给出一个尖角三角形距离，smoothstep 把三角形周围的线宽从粗到细过渡，形成三角形剪影附近的挤压感。

**独特亮点**

画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周围场。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader

**边界与注意**

- 只输出黑白图案，没有材质和空间光照。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

- 原站：https://www.shadertoy.com/view/WtScDt
- 深读：[doc](../../../deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期、鼠标、Blur_Gaussian_Bokeh、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

**做法拆解**

单 Image pass，无外部资源。fcos 实现 box-filtered cosine：cos(x) * sin(0.5*w)/(0.5*w)，当一个像素内振荡频率过高时衰减该频率。mcos 根据鼠标/模式选择 raw cosine 或 filtered cosine。 getColor 把多个不同频率的 cosine 分量叠加成调色函数。mainImage 用扭曲坐标生成大量高频线网，左/右区域分别展示 naive 与 band-limited 结果。

**独特亮点**

对周期函数，先对函数本身带限，往往比渲染后模糊更干净。；sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子。；可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉。；这类演示图应保留 naive/filtered 对比，便于学习者直观看差异。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#153 square wave / Fourier epicycle 方波/三角波构造示意 shader、#586 A Spiral of Circles / 极简螺旋圆点动画 shader

**边界与注意**

- 示例只覆盖 cosine 合成，对任意程序纹理需要推导对应过滤公式。
- 鼠标模式会影响分屏/对比，截图只记录当前默认状态。
- 高级过滤概念需要配合公式解释，单看画面容易误认为普通模糊。

### #429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

- 原站：https://www.shadertoy.com/view/ldscWH
- 深读：[doc](../../../deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

**做法拆解**

单 Image pass。作者的目标是不用超采样也得到接近抗锯齿的 contour line。关键函数是 sFract：它用 fwidth(x) 估计屏幕空间变化宽度，再把普通 fract 变成边界平滑的 fractional value；sFloor 则由 x - sFract(x) 得到平滑 floor。 噪声部分使用 hash33、r2 和 tetraNoise 生成类似 simplex 的三维噪声。func 把噪声值做轻微量化/锥形处理，mainImage 在原点周围取四个偏移采样，用差值推导边缘和高光，再通过 rotHue 和多段混色得到当前的暖色等高线外观。

**独特亮点**

fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；用几次邻域采样估计边缘高光，成本比完整法线/光照低。；颜色映射可放在最后，先保证 contour mask 本身稳定。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#694 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 抗锯齿质量依赖导数函数，极端缩放或非标准渲染管线下可能变化。
- 它是视觉化等高线，不是带真实高度单位的地形数据。
- 大部分技巧服务于 2D 程序纹理，不能直接解决 3D raymarch 表面的 aliasing。

### #657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader

- 原站：https://www.shadertoy.com/view/7tKGRc
- 深读：[doc](../../../deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input_mit_component）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、解析几何求交、纹理采样、Bloom_Glow、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

**做法拆解**

这是 Common + Image。Common 提供 smin/smax、iq cosine palette 和 David Hoskins 的 MIT hash12()；Image 实现 asymmetric rectangular flagstone tiling。 关键路径： - randSpan(p) 根据 tile grid 点返回一个 0.2 到 0.8 左右的 span；启用 ANIMATED 时 span 随时间变化。 - mainImage() 先把屏幕坐标转成 tiling 空间，SCROLLING 时整体随时间平移。 - 通过两次随机 span 判断当前点落在哪个不规则矩形区域，并算出 id。代码先确定 tile id，再由 id 周围四个 corner 的 span 推导尺寸。 - puv = (uv - id - s0) / s 是当前 tile 的局部 UV；这样每块砖都能独立采样同一张纹理，避免全局纹理贯穿所有块。 - b = (.5 - abs(puv - .5)) * s 计算到砖边界的距离，用 smin() 做圆角/软边。 - texture(iChannel0, puv) 给每块砖内部叠加材质纹理，palette(hash12(id)) 用 tile id 生成稳定色相。 - GLOW、SHOW_CHECKER、SHOW_GRID、SHOW_ID、SHOW_UV 等宏提供调试视图。 这个样本适合学习“procedural tiling 的数据输出”：不仅要知道边界距离，还要得到 tile id、tile size 和 local UV，这样后续才能给每块砖做独立材质。 Pas…

**独特亮点**

程序 tile 不只输出颜色，最好同时输出 id、size、local UV 和边界距离，后续材质会更好接。；从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。；局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。；调试宏如 SHOW_ID、SHOW_UV、SHOW_GRID 对写 tiling 算法很有价值，建议保留。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#341 Overly satisfying / 极坐标同心弧动画 shader、#173 Hexagons - distance / 二维六边形距离函数演示

**边界与注意**

- Common 中 hash12() 来自 David Hoskins 的 MIT Hash without Sine，复用时保留许可文本。
- 这是 2D pattern demo，不含真实法线、位移、光照或 3D raytraced 厚度。
- 当前 ANIMATED 会让砖块尺寸随时间变化，做静态材质时需要关闭或固定随机 span。

### #694 Favela / “六边形网格里的等距城市生成器”

- 原站：https://www.shadertoy.com/view/ldGcDh
- 深读：[doc](../../../deep-generated/shaders/ldGcDh-Favela.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3_musicstream_unused）
- 技术标签：Hash、随机、噪声与 fBM、大型场景组织、材质 ID、模块化与镜头、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、音乐 FFT、fBM_多层噪声、Hash_随机
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。

**做法拆解**

代码结构为 Common + Image，复杂度为 medium/high。Common 提供 hash、value noise、fBm 和调色函数；Image 负责六边形坐标、tile 分类、窗户/门/树/水箱绘制、面片阴影和日夜后处理。 主要技术归类为：hexagonal tiling、isometric 2D drawing、procedural city generation、hash-based tile variation、distance-field shapes、fBm wall texture、day-night palette/light transition。 - GLSL 行数：508 - GLSL 字节数：17754 - 主要函数名：dfDiamond, fbm, getHex, hash, hash2, hex, mainImage, noise, palette, rect, rem, stripes - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 20 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/d…

**独特亮点**

六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。；用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2D 中画出立体小方块。；条纹函数相交能快速生成窗户阵列，再用偏移 mask 做内缩和 bevel。；局部 hash 控制 tile 类型，能在没有数据结构的情况下生成复杂城市分布。；day/night 不必重算几何，只需在最终颜色层混合并对窗户 mask 加亮。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 源码头部声明 CC BY-NC-SA 3.0，复用需署名、非商用和同方式共享。
- JSON 中的 musicstream 缺失不会影响当前源码画面，但会让能力矩阵标记为 missing-media；后续可考虑在 preview capability 中识别“声明输入但未采样”的情况。
- 几何完全是 2D 绘制，无法自由旋转相机或导出真实模型。

### #479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例

- 原站：https://www.shadertoy.com/view/4sdXDX
- 深读：[doc](../../../deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、高度场追踪、SDF_Raymarching、抗锯齿、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

**做法拆解**

单 Image pass，无外部输入。smoothVoronoi 遍历周围 -1..2 的 4x4 cell，对每个 feature point 计算距离平方后累积 1/pow(d, falloff)，最后再取反幂，得到类似 metaball 的平滑 Voronoi 值。func2D 混合两层不同频率的 smooth Voronoi，并 sqrt 改变分布。 抗锯齿核心不是多采样，而是数值梯度。主函数用两个偏移点估算 f 的梯度长度 g，然后取 1/max(g,0.001)。等值线由 cos(f*freq*TAU) 产生，线宽再乘上 g*iResolution.y*0.0125，让函数变化快的地方自动变窄、变化慢的地方自动变宽。最后按 contour value 混合灰白、荧光绿和局部红色。

**独特亮点**

平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。；cos(f*freq*TAU) 比直接 fract 更容易做亮线 band。；单独保留 func2D，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

**边界与注意**

- 每像素会多次调用 4x4 邻域 Voronoi，虽然是 2D，成本仍高于普通噪声。
- 颜色是展示型调色，不包含材质或空间信息。
- 数值梯度 epsilon 与分辨率、频率相关，换尺度后要重调平滑因子。

### #522 Isometric City 2.5D / 纯 2D 片元实现的等距城市

- 原站：https://www.shadertoy.com/view/MljXzz
- 深读：[doc](../../../deep-generated/shaders/MljXzz-Isometric_City_2.5D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

**做法拆解**

单 Image pass，输入一张纹理作为 tile noise。代码先定义水、建筑、道路、草地、树木等固定调色板，以及 tile 类型常量。TileID(tile) 通过采样 iChannel0 决定水/草/岛，再按 tile 坐标每 4 格生成 x/y 道路和交叉口。 主函数把屏幕像素转换成等距坐标：iso = ((x+2y)/ISO_TILE, (x-2y)/-ISO_TILE)。同一像素还会计算用于水边界的 waterIso 和右移半格的 isoR。基础层先绘制水面、岸边阴影、草地、道路和车道线，并根据周围 tile 类型处理海岸接缝。 建筑和树通过手写 painter/zbuffer 完成。DrawBuilding 接收候选 building tile 和高度 h，把像素重新投影到建筑局部等距坐标，分别判断 roof、right wall、left wall，并按 depth=tile.x+tile.y 更新 zbuffer。DrawTree 用类似方式画树冠和树干。主函数对 2x2、3x3、4x4、5x5 网格候选楼房依次测试，最后在空草地上画树。

**独特亮点**

等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。；对 2.5D 元素，tile.x+tile.y 是简单可用的绘制深度排序依据。；水岸、道路和建筑 AO 都可以在 tile 邻域里用规则判断完成，成本很低。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#694 Favela / “六边形网格里的等距城市生成器”、#110 Triangle Grid Contouring / 三角网格等值线绘制实验、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#344 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 场景规则固定，建筑类型和城市布局变化有限。
- 手写 zbuffer 只覆盖预设元素，扩展到复杂遮挡需要继续增加规则。

### #625 Planetary gears / 2D 程序齿轮动画

- 原站：https://www.shadertoy.com/view/MsGczV
- 深读：[doc](../../../deep-generated/shaders/MsGczV-Planetary_gears.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、抗锯齿、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。

**做法拆解**

单 Image pass，无外部输入。源码定义 Gear 结构，包含时间、齿轮半径、齿高、齿圆润度、齿数、内/外边界半径和颜色。 GearFunction 是核心形状函数：先把点转成极坐标 r 和 a，再用 sin(g.t + g.teethCount*a) 生成周期齿形，通过 logistic 形式压缩成较圆润的齿顶/齿根。gearR 和 diskR 的大小关系决定这是外齿轮还是内边界。GearDe 对 GearFunction 做数值梯度，使用 f/|grad(f)| 得到更稳定的边界距离估计。 GearShadow 用偏移后的半径距离生成软阴影，DrawGear 用 smoothstep(eps,-eps, GearDe(...)) 把距离转成覆盖率，再把当前颜色和齿轮颜色混合。mainImage 先画 8 个围绕中心旋转的内齿轮，再画外圈齿轮，形成行星齿轮结构。

**独特亮点**

规则齿形可以用 sin(teethCount*angle + time) 在极坐标里生成。；logistic 压缩能把正弦齿形变成更接近机械齿轮的平顶/圆角轮廓。；对任意隐式函数做数值梯度，可用 f/|grad(f)| 得到可抗锯齿的距离估计。；2D shape shader 可以先画内层对象，再画外层对象，用顺序解决遮挡。；用 eps = 2.0/iResolution.y 把边缘宽度绑定到像素尺寸，能保持分辨率稳定。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#400 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡、#764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果

**边界与注意**

- 齿轮啮合是视觉近似，不是严格机械约束或物理模拟。
- 使用数值梯度会增加函数调用次数，复杂图案中要留意性能。
- 没有明确源码许可证标记，作为改写参考时应保留来源链接并避免直接复制完整函数。

### #204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

- 原站：https://www.shadertoy.com/view/llSyDh
- 深读：[doc](../../../deep-generated/shaders/llSyDh-Hexagonal_Maze_Flow.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

**做法拆解**

hex 是基础六边形等值函数，getHex 返回当前点在最近 hex cell 的局部坐标和唯一 cell ID。dots 生成背景点阵，dfPol 定义圆弧距离，df 则把点阵/纹理应用到 Truchet 弧线上。 主函数先把屏幕坐标缩放并随时间平移，取出 hex cell 后用 cell ID hash 决定是否翻转局部坐标。每个六边形里比较三条候选弧 da/db/dc 的距离，选择最近的一条作为 Truchet 路径；随后用 dBord、arcBord 和多层距离阈值生成管道边框、迷宫墙、点阵和伪光照。流动感来自沿弧的 polar coordinate 动画。

**独特亮点**

getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。；沿弧的 polar angle 可作为纹理/流动动画坐标。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果

**边界与注意**

- 它是二维伪 3D，没有真实深度或可绕行几何。
- 图案规则性强，作为自然纹理使用会显得过于装饰化。
- 迷宫连通性来自局部随机翻转，不是解谜意义上的路径规划。

### #216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader

- 原站：https://www.shadertoy.com/view/WdK3Dz
- 深读：[doc](../../../deep-generated/shaders/WdK3Dz-NEON_LOVE.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、Bloom_Glow、色调映射、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二次贝塞尔 SDF 霓虹心形 shader。它从参数心形曲线取点，拼成移动的 Bezier 曲线段，用距离场生成白色核心和粉/蓝 glow，形成沿心形轨迹流动的霓虹灯笔划。

**做法拆解**

getHeartPosition 使用经典 heart curve 参数方程生成心形点。getSegment 每帧沿心形轨迹取 8 个点，使用相邻点的中点构造多段 quadratic Bezier，并通过 sdBezier 计算当前像素到这些曲线段的最小距离。两个 segment 使用不同 offset，因此显示成两条相隔的心形笔划。 getGlow(dist, radius, intensity) 用 pow(radius/dist, intensity) 生成霓虹外发光，核心则用 smoothstep 做白色细线。主函数先渲染粉色段，再渲染蓝色段，最后做 1-exp(-col) tonemap 和 gamma。

**独特亮点**

复杂曲线可先采样成点，再用相邻中点组成连续 quadratic Bezier。；sdBezier 可用于高质量曲线描边，比折线距离更平滑。；霓虹 glow 可以从 pow(radius/dist, intensity) 开始，再加白色核心。；多个 offset segment 能制造“沿路径流动”的动画。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#385 Shiny Circle / 低复杂度的 2D 发光圆环、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#141 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- Common 里是 MIT 风格许可，复用时保留版权和许可文本。
- 源码注释提到锐角处远场 SDF 会有 crease，作者也引用了修复方向。
- 当前效果是局部心形笔划，不是完整文字排版系统。

### #478 ice and fire / 抖动三角晶格着色器

- 原站：https://www.shadertoy.com/view/MdfBzl
- 深读：[doc](../../../deep-generated/shaders/MdfBzl-ice_and_fire.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

**做法拆解**

单 Image pass，无外部输入。代码先定义三角晶格和笛卡尔坐标互转矩阵 tri2cart/cart2tri，再用 randCircleSpline 为每个整数格点生成随时间平滑移动的扰动点。这个 spline 基于 Catmull-Rom，在整数时间取 hash 出来的圆内随机点，保证格点位置不会突跳。 主函数把像素转换到三角晶格坐标，预计算周围 3x3 共 9 个扰动点，然后遍历 2x2 个 quad，每个 quad 拆成上下两个三角。tri_color 对每个三角计算 barycentric 坐标、到三条边的距离和有符号内外距离，只在距离边界半个像素范围内参与加权。颜色由三角顶点 hash 混合出 palette index，再用 barycentric 插值得到平滑色彩。

**独特亮点**

三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。；以距离三角边界的 smoothstep 做权重，可以给程序化三角剖分提供稳定 AA。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#344 Isoline triangle / fwidth 等值线三角图案 shader、#657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例

**边界与注意**

- 这是 2D triangulation 演示，没有真实 Delaunay 翻边优化。
- 颜色完全由 hash 和 palette 决定，语义层次较少。
- 三角邻域范围固定，极端扰动或尺度变化时需要重新验证覆盖范围。

### #558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader

- 原站：https://www.shadertoy.com/view/NlK3Wt
- 深读：[doc](../../../deep-generated/shaders/NlK3Wt-Cyberspace_data_warehouse.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Hash_随机、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 hex grid 到等距 cube 的赛博数据仓库 shader。它把每个六边形 cell 拆成方块顶面和侧面，在格子上生成开合孔洞、升降发光球和闪烁数据像素，形成无限滚动的蓝色数据空间。

**做法拆解**

单 Image pass，核心是把 2D hex grid 变成等距立方体。getHex 来自 Shane 的极简六边形网格工具，返回当前 hex cell 和局部坐标。HexToSqr 再把 hex 局部坐标划分成 cube top/right/left 三个面，使一个六边形 tile 看起来像等距立方体。 sphere(hx, st, sm, R) 给每个 cell 生成数据球和孔洞动画。局部时间 T 用 cell hash 错开相位；孔洞直径先打开、保持、再关闭，发光球的 y 高度同步升起、停留、下沉。函数同时负责孔洞内壁、孔边亮线、球体高光和颜色过渡。 pixel(hh, sm, st, s, n, R, C) 在 cube 面上绘制 10x10 风格的数字块。每个像素块由局部 id 和 hash 决定是否亮起，颜色受面朝向影响，侧面还会混入球体反射。tile(uv, C) 组合当前 cell 和邻近几个 cell 的像素块，并在顶面或侧面放置球/反射。 主函数先做屏幕坐标归一化、缩放脉冲、径向畸变和随时间平移，再绘制 tile。因为所有内容都基于 cell id/hash，本质上是一张无限滚动的等距数据地面。

**独特亮点**

六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增加空间感。；数据块这类 UI 细节适合用小网格 id/hash 绘制，不需要纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#385 Shiny Circle / 低复杂度的 2D 发光圆环、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#341 Overly satisfying / 极坐标同心弧动画 shader、#173 Hexagons - distance / 二维六边形距离函数演示

**边界与注意**

- 等距立体是 2D 构造，不是真实 3D camera 或 raymarch 场景。
- 视觉依赖蓝色发光调色，换主题需要重写 face lightness 和 ramp。
- 局部遮挡关系由绘制顺序近似，复杂物体叠加会受限制。

### #967 Smoothstep Integral / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/sdBSWc
- 深读：[doc](../../../deep-generated/shaders/sdBSWc-Smoothstep_Integral.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 教程，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：读 ShaderToy 工程、拆函数与调试、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Smoothstep Integral 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm、simulation / iterative state。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 butterfly、hash、mainImage、position_bad、position_good 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；simulation: simulation / iterative state。 - GLSL 行数：218 - GLSL 字节数：7193 - 主要函数名：butterfly, hash, mainImage, position_bad, position_good, trackMin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 1 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 butterfly、hash、mainImage、position_bad、position_good、trackMin 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#930 2D SDF Toy / 以程序几何为核心的三维 shader、#429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#511 Bezier - Signed Distance / 二次 Bezier SDF 的教学实现、#694 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-sdBSWc-Smoothstep_Integral/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 butterfly、hash、mainImage、position_bad、position_good、trackMin 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #979 Glowing Offset Triangles / 程序化发光三角裂缝 shader

- 原站：https://www.shadertoy.com/view/flt3zl
- 深读：[doc](../../../deep-generated/shaders/flt3zl-Glowing_Offset_Triangles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_glowing_offset_triangles）
- 技术标签：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、纹理采样、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

**做法拆解**

单 Image pass。源码里有一个纹理输入，但默认 TEXTURE 宏是注释掉的，因此当前主要效果不依赖外部图片；画面由程序三角网格生成。 代码先用 skewXY/unskewXY 把屏幕坐标映射到偏斜三角网格，再通过 sdTri、sdTriR、inCentRad 等函数得到每个三角单元及其内心结构。核心做法是把大三角拆成围绕内心的 3 个 wedge 小三角，用 hash 和 iTime 控制边是否打开，以及中心点向对边偏移的程度。 裂缝发光由 GLOW 分支和噪声扰动控制，板块表面用法线近似、diffuse/specular 和 face decoration 增加立体感。OFFSET_TRIS、OUTER_FACE_DECO、ANIMATE 等宏决定是否启用偏移三角、外圈装饰和动画。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture shared image texture, default code path not used | 0:4dfGRr |

**独特亮点**

先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。；三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。；裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。；用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#694 Favela / “六边形网格里的等距城市生成器”、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习

**边界与注意**

- 单 pass 代码很长，宏分支较多，阅读时需要先确定实际启用的定义。
- 默认没有用外部纹理，但 metadata 仍记录了 texture 输入，知识库里要标注“输入存在但默认不采样”。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #442 Ring Twister / 完全 2D 的扭转环带 shader

- 原站：https://www.shadertoy.com/view/Xt23z3
- 深读：[doc](../../../deep-generated/shaders/Xt23z3-Ring_Twister.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、抗锯齿、色调映射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

**做法拆解**

单 Image pass。mainImage 把像素转为以屏幕中心为原点的坐标，再用 vec2(length(uv), atan(...)) 得到极坐标。半径方向减去 OUT_RADIUS 后，环带被当成沿角度展开的一条窄 strip。 NUM_FACES = 4 决定四个面。每个面用当前角度 angle = uvr.y + 2.0*iTime + sin(uvr.y)*sin(iTime)*pi 计算两个边界 x0/x1，再交给 slice。slice 根据局部参数 u 做青橙渐变、近似 lighting、边缘 smoothstep 和滚动 checker。alpha/clip 用平滑窗口裁掉区间外区域，主循环按 face alpha 混合到背景，从而获得“前后面覆盖”的错觉。

**独特亮点**

极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。；伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。；aaSize = 2.0 / iResolution.y 让 smoothstep 抗锯齿随分辨率稳定。；棋盘纹理可直接基于局部 u 和滚动的 uv.y，不用额外纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#694 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 深度关系来自循环顺序和区间覆盖，不是真实几何相交。
- 只适合中心环形构图；要做复杂相机或遮挡需要换成 SDF/mesh 思路。
- NUM_FACES、半径和速度都是宏常量，交互参数化较弱。

### #813 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目

- 原站：https://www.shadertoy.com/view/ltfXzj
- 深读：[doc](../../../deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sigmoids_sines_2d）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Bloom、景深、运动模糊、色调映射与风格化后期、抗锯齿、Blur_Gaussian_Bokeh、可完整预览、反馈 Buffer、时间累积
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯数学 2D procedural 条目。它的重点是用 sigmoid 限幅、sine 相位组、手写递归式变量依赖和多采样时间偏移，制造类似反馈/液体的迷幻结构，而不需要真正的 buffer feedback。

**做法拆解**

这是单 Image pass，没有外部输入。代码很短，核心只有 sigmoid()、iter()、scene() 和 mainImage()。 sigmoid(x) 使用 x/(1+abs(x))，把任意值压到有限范围。iter(p, a, wt, ws, t, m, stereo) 构造四个 phase，使用时间频率 wt、空间频率 ws、角度 a、局部 zoom 和 stereo/pan 偏移生成四组 sine，再把它们求和后过 sigmoid。 scene() 不是循环写法，而是手工串起 p0 到 p13：反复把上一次的函数值当成下一次的 m 或除数，形成非线性反馈感。颜色由若干 p 值组合成 r/g/b，并用 canary = min(abs(p1), abs(p2), ...) 找接近零的边界，再用很陡的 sigmoid 把边界压暗/提边。mainImage() 对 scene() 采样 9 次，既做抗锯齿也做极小时间偏移的 motion blur。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

x/(1+abs(x)) 是便宜稳定的软限幅函数，适合把激烈函数压回可显示范围。；多个 phase 错开的 sine 叠加，可以得到比单层 sin 更复杂的流动图案。；把前一步输出作为下一步参数，能在单 pass 内模拟“递归反馈”的视觉。；9 次轻微空间和时间偏移采样，可以同时处理抗锯齿和 motion blur。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#221 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#110 Triangle Grid Contouring / 三角网格等值线绘制实验、#694 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 参数高度即兴，缺少可解释的场景语义，适合作视觉参考多于工程模板。
- 没有明确 license，知识库中按学习分析条目处理。
- 自动分类曾误判为 temporal feedback，需要在索引里区分“数学反馈感”和“真实 buffer feedback”。

### #122 isovalues 3 / 短小的噪声等值线反馈 shader

- 原站：https://www.shadertoy.com/view/ldfczS
- 深读：[doc](../../../deep-generated/shaders/ldfczS-isovalues_3.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、纹理采样、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览、反馈 Buffer、多 Pass 管线
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

**做法拆解**

两 pass。Image pass 只把 Buffer A 贴到屏幕。Buffer A 用短代码生成动画等值线：noise3 是三维伪 Perlin 噪声，输入的 z 轴是时间，n = noise(vec3(U*8/R.y, .1*iTime)) 得到连续标量场。 等值线来自 v = sin(2*pi*10*n)，也就是在噪声值上重复 10 个周期。fwidth(v) 被用来把 abs(v) 附近的零交叉抗锯齿化，得到细线 mask。输出时混合上一帧贴图的轻微衰减/偏移和当前彩色线条，于是线条有残影和流动感。

**独特亮点**

sin(k * scalarField) 的零交叉可以快速生成等值线。；fwidth 是屏幕空间等值线抗锯齿的关键。；给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#341 Overly satisfying / 极坐标同心弧动画 shader、#173 Hexagons - distance / 二维六边形距离函数演示、#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市

**边界与注意**

- 只输出 2D 等值线纹理，没有对应的地形或几何表面。
- 颜色是噪声值调色，不代表真实高度分类。
- 代码很短，适合作为 contour 技巧样本，不是完整可交互工具。

### #133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

- 原站：https://www.shadertoy.com/view/4td3zj
- 深读：[doc](../../../deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、高度场追踪、SDF_Raymarching、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。

**做法拆解**

单 Image pass。heightMap 先把平面点变换到六边形坐标，找到最近 hex center，并按 hex id 随机翻转局部坐标；再比较几个邻接点距离，得到 Truchet 式曲线/圆弧距离。map 把这个 2D 图案折叠成高度值，用 1 - p.z - height * 0.025 变成一个带微小起伏的 XY 平面距离场。 raymarch 部分只需要 32 步，因为它本质上是在追一个被高度图抬起的平面。getNormal 同时计算法线、边缘强度和曲率，用于黑色轮廓和浮雕感；Voronoi、噪声、环境映射和调色把高度图进一步包装成闪亮、复杂的表面纹理。这个 shader 的重点不是真实 3D 结构，而是把 2D hex Truchet 图案转成可光照的 raymarched relief。

**独特亮点**

2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚点。；法线采样时顺便计算 edge/curvature，可以一套采样服务于光照、描边和旧化。；复杂装饰感来自多层小纹理叠加，不一定需要复杂几何。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 几何厚度很浅，视觉复杂度主要是材质和描边，不是实际可碰撞结构。
- 调色和风格强绑定，作为通用 Truchet 模块时需要拆掉大量美术层。
- 单 pass 里混合了图案、raymarch、纹理和调色，教学复用前最好拆分。

### #153 square wave / Fourier epicycle 方波/三角波构造示意 shader

- 原站：https://www.shadertoy.com/view/4tXSzM
- 深读：[doc](../../../deep-generated/shaders/4tXSzM-square_wave.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、音乐 FFT、Blur_Gaussian_Bokeh、可完整预览、时间累积
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 1/i 半径形成方波、1/i^2 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

**做法拆解**

单 Image pass，短代码。circle 负责画一个半径为 rr、旋转由 cc/ss 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。ima 是主图形构造：循环奇次谐波 i=1,3,5...，对每个谐波根据 1/i 得到方波 epicycle 半径，或根据 1/i^2 得到三角波半径，再用 lerpy 在二者之间过渡。 每个谐波都会把局部 uv 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。mainImage 做 4 次轻量 motion blur 时间采样，让线条更柔。

**独特亮点**

Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。；少量 temporal sample 就能让线条演示更顺滑。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#221 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#813 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#364 Pretty Hip / 极简 2D 菱形方格动效

**边界与注意**

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

### #221 Hex marching / 六边形平面层叠出来的霓虹隧道 shader

- 原站：https://www.shadertoy.com/view/NdKyDw
- 深读：[doc](../../../deep-generated/shaders/NdKyDw-Hex_marching.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、Hash_随机、可完整预览
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

**做法拆解**

Buffer A 是主体图案。hextile 把平面映射到六边形格子，返回单元内局部坐标和 cell id；effect 再结合极坐标、hash、offset 和多层线条，生成每个六边形面上的动态纹样。color 沿视线穿过多个平面，把每层平面的图案按距离和 fade 累积起来，形成“向内行进”的空间感。 Buffer B 用 dblur 做方向性模糊/后期拖影，Image pass 只负责显示 Buffer B。这个结构说明作者把复杂图案和后期表现分开，让主逻辑更容易调试。

**独特亮点**

hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。；多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。；主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。；HSV 调色适合这种高饱和几何动画。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#479 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#813 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目

**边界与注意**

- 源码主声明偏 CC0，但注释中引用的辅助片段有 WTFPL、Unknown、MIT/CC-BY-NC 等混合来源，复用时要逐段确认。
- 画面强依赖后期模糊；只看 Buffer A 会比最终图更硬。
- 技法适合抽象隧道，不适合直接表达实体场景。

### #306 Circle pattern / 交错双网格程序图案

- 原站：https://www.shadertoy.com/view/lss3Df
- 深读：[doc](../../../deep-generated/shaders/lss3Df-Circle_pattern.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、抗锯齿、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 fwidth 保持柔和、稳定的边缘。

**做法拆解**

代码只有一个 image pass。noise 从纹理取平滑噪声，map 用噪声和时间控制每个格子的半径。shapes 是核心，它用可变指数 p = pow(32.0, r - 0.5) 构造 superellipse 距离，半径变化时形状会在圆、圆角方、菱形感之间过渡；fwidth 被用来做屏幕空间抗锯齿。 主函数分两层格子：teal 层使用 floor(uv*NUM)，orange 层使用 floor(uv*NUM+0.5) 做半格偏移。两层分别用 map 和 1.0-map 控制半径，因此颜色和形状会互补地呼吸。最后加轻微噪声扰动和 vignette。

**独特亮点**

半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。；superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。；fwidth 是这类细密图案抗锯齿的关键。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#341 Overly satisfying / 极坐标同心弧动画 shader、#173 Hexagons - distance / 二维六边形距离函数演示

**边界与注意**

- 源码声明限制托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖噪声纹理输入。

### #325 Weird Truchet | New Keyboard / log-polar Truchet 图案练习

- 原站：https://www.shadertoy.com/view/4ccfRn
- 深读：[doc](../../../deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、键盘、抗锯齿、Hash_随机、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

**做法拆解**

这是单 pass 纯程序 2D shader。pattern(vec2 p, float sc) 先把坐标按 tile 分格，用 hash21(id) 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 box 和 length 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。 主函数把屏幕坐标先整体慢速旋转，再做 vec2(log(length(uv)), atan(...)) 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 fwidth 做抗锯齿，并用 hue 给不同深度层染色。

**独特亮点**

Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。；log(length) 加 atan 可以把普通平铺图案变成螺旋隧道。；对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#694 Favela / “六边形网格里的等距城市生成器”、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。

### #424 Heart - 2D / 极简 2D 心形公式 shader

- 原站：https://www.shadertoy.com/view/XsfGRn
- 深读：[doc](../../../deep-generated/shaders/XsfGRn-Heart_-_2D.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、纹理采样、抗锯齿、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。

**做法拆解**

单 Image pass。背景 bcol 根据 y 坐标和离中心距离做暖色衰减。动画段用 mod(iTime, 1.5) 得到周期，再通过指数衰减的正弦项模拟心跳式缩放，且 x/y 方向缩放相反，让形状有弹性。 形状本身不是贴图，而是极坐标公式：先计算 a = atan(p.x, p.y) / pi、r = length(p) 和 h = abs(a)，再用有理多项式 d = (13h - 22h^2 + 10h^3)/(6 - 5h) 得到给定角度下的心形半径。smoothstep(d-r) 做边缘混合，内部颜色按 x、r 和靠近边缘程度调整。

**独特亮点**

规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系做轻微 shading，能让纯 2D 形状更有体积感。；公式类 shader 的文档应记录轮廓函数，而不是只描述最终形状。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#586 A Spiral of Circles / 极简螺旋圆点动画 shader、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#442 Ring Twister / 完全 2D 的扭转环带 shader、#478 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 原作声明有严格使用限制，只适合做本地学习和链接引用。
- 它是平面图形公式，不包含通用 SDF boolean 或复杂 UI icon 系统。
- 自动截图只能捕捉心跳周期中的一个相位。

### #487 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡

- 原站：https://www.shadertoy.com/view/fdjfDc
- 深读：[doc](../../../deep-generated/shaders/fdjfDc-Jeweled_Vortex.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、鼠标、纹理采样、可完整预览、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

**做法拆解**

Image pass 加 Common。Common 只是字体工具：从字体 atlas 取字符，鼠标交互时显示数值。Image 主体把鼠标或时间转换成角度 t，再通过 n = sin(t) 或 1/sin(t) 得到指数，z = clamp(pow(500., n),...) 得到极端 zoom。屏幕坐标乘 zoom 后转极坐标，核心变量是 r = exp(log(length(u))/e)、sc=ceil(r-i) 和 vd=cos((sc*TAU+a)/n)。 螺旋结构来自“半径的幂变换 + 角度分段 + ceil 轮廓”。ts = cr+s/n*TAU 让 segment 随时间反向旋转，颜色由 vd 和 abs(sin(t)) 生成。亮度先用 sin(ts/2)*cos(ts) 形成两组螺旋，再用 pow(abs(sin((r-i)*PI)), abs(e)+5) 收窄边缘，并用 min(c, pow(length(u)/z, -1/n)) 做中心梯度。

**独特亮点**

exp(log(r)/e) 比直接 pow(r,1/e) 更便于在极端指数下控制。；ceil(radius-angle) 可把连续螺旋切成有节奏的分段珠串。；鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参。；对极端 zoom 要用 clamp 限制上下界，避免 NaN/Inf 污染画面。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#341 Overly satisfying / 极坐标同心弧动画 shader、#442 Ring Twister / 完全 2D 的扭转环带 shader、#173 Hexagons - distance / 二维六边形距离函数演示

**边界与注意**

- 数学表达式高度压缩，视觉变化和变量含义不直观。
- 主要是 2D 函数图案，没有空间光照或真实粒子状态。
- 字体显示依赖外部 texture channel，缺失时交互数值不可见。

### #854 Hexagon X5 / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/4cVfWG
- 深读：[doc](../../../deep-generated/shaders/4cVfWG-Hexagon_X5.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Hexagon X5 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 draw、hash21、hexgrid、mainImage、rot 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；texture-sampling: texture / media sampling。 - GLSL 行数：158 - GLSL 字节数：3989 - 主要函数名：draw, hash21, hexgrid, mainImage, rot - bufferReads: 0 - textureSamples: 1 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 draw、hash21、hexgrid、mainImage、rot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#657 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-4cVfWG-Hexagon_X5/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 draw、hash21、hexgrid、mainImage、rot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #110 Triangle Grid Contouring / 三角网格等值线绘制实验

- 原站：https://www.shadertoy.com/view/WtfGDX
- 深读：[doc](../../../deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。

**做法拆解**

单 Image pass，是 marching squares 的三角网格变体。isoFunction 是被取等值线的噪声场，simplexContour 把平面点映射到 2D simplex/三角格，找到当前三角形三个顶点及其函数值。 isoLine 根据三个顶点是否高于 isovalue 得到一个 3-bit case，然后在对应边上用 inter 插值出轮廓线端点。由于每个三角形最多只画一段线，轮廓比方格 marching squares 更自然。代码还叠加了三角单元内部的同心三角纹理、草地/干地/水体配色、边界描边和白色节点，用于解释和美化等值线构造。

**独特亮点**

三角格 contour 每个 cell 的线段更少，适合生成平滑且不太方格化的等值线。；顶点阈值 case + 边插值是 contour 生成的核心，可迁移到矢量线输出。；把算法可视化成地图风格，有助于理解 marching 类算法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#694 Favela / “六边形网格里的等距城市生成器”、#706 wave greek frieze 5 (animated) / 程序化水体或海面效果、#344 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 这是 2D 算法演示，不是实际 GIS 或地形高度数据。
- 白色节点和三角填充是解释/美术层，不属于必要 contour 计算。
- 代码注释很多，后续可拆成“simplex 定位”和“triangle isoline case”两个教学文档。

### #341 Overly satisfying / 极坐标同心弧动画 shader

- 原站：https://www.shadertoy.com/view/Mts3zM
- 深读：[doc](../../../deep-generated/shaders/Mts3zM-Overly_satisfying.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、音乐 FFT、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。

**做法拆解**

源码说明基础 gif 效果本身大约十行，额外部分主要展示作者称为 triangle noise 的纹理扰动。主函数把屏幕坐标转极坐标，lp 决定半径，id=floor(lp*NUM+.5)/NUM 量化到 20 个环。每个环按 id*11 旋转偏移，再用 sin(plr.x*pi*NUM) 画同心圆，用 enp = angle + sin(time+id*5.5)*1.52 - 1.5 切成随时间开合的短弧。 triangleNoise 用 tri/fract 构造廉价三角噪声，多层旋转叠加后调制弧线亮度。颜色来自 sin(PALETTE+id*5+time)，因此不同半径自然分出彩色相位。

**独特亮点**

用半径量化 floor(length*p) 可以快速生成同心环层。；每个环用不同旋转/相位，静态公式也能产生复杂机械感。；tri(fract()) 多层叠加是比完整噪声更便宜的亮度扰动。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#173 Hexagons - distance / 二维六边形距离函数演示、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 主要是 2D 动态图案，没有场景空间、材质或真实光照。

### #586 A Spiral of Circles / 极简螺旋圆点动画 shader

- 原站：https://www.shadertoy.com/view/Md2yWR
- 深读：[doc](../../../deep-generated/shaders/Md2yWR-A_Spiral_of_Circles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、2D SDF 图形、色散_RGB Shift、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

**做法拆解**

单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 iCircle=1..63。每个圆的归一化序号 circleN 与时间相加后取 t=fract(circleN+iTime*.2)，控制圆点在生命周期内从外到内或从内到外变化。 圆心位置由两个参数决定：offset=-180-330*t 给出沿局部 x 方向的距离，angle=fract(iCircle/16 + iTime*.01 + circleN/8) 给出旋转角。把当前像素 p 旋转到该圆的局部坐标后平移 -offset，再计算 length(p2)-radius。radius 使用 mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))，让圆在生命周期中间变大、两端缩小。 循环中保留所有圆的最小 SDF，同时记录命中最近圆的 dirX=p2.x/radius。颜色方面，背景是深色 colorA，圆是白色 colorB；边缘附近根据 dirX 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。

**独特亮点**

多圆点图案可用单循环取 min SDF，不需要数组或纹理。；fract(indexOffset + time) 很适合做每个元素错相生命周期。；记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。；极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#478 ice and fire / 抖动三角晶格着色器、#424 Heart - 2D / 极简 2D 心形公式 shader、#442 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。

### #258 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader

- 原站：https://www.shadertoy.com/view/wtcSzN
- 深读：[doc](../../../deep-generated/shaders/wtcSzN-DVD_Bounce.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样、Blur_Gaussian_Bokeh、分形_空间折叠、路径追踪
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

**做法拆解**

dvd_d、dvd_v、dvd_c 和 dvd 用 2D SDF 拼出 DVD 字样和下方椭圆盘。calcHitPos 根据移动向量、方向和画面尺寸计算上一次/下一次撞墙位置，drawHit 和 drawReflectedHit 把这些碰撞点画成扩散波纹。flip 与 ref 把坐标按屏幕边界折叠，形成多次反射后的路径感。 最终画面分两层：前景是当前弹跳位置处清晰的 DVD logo，背景是由历史碰撞位置、镜像空间和调色函数 spectrum/pal 生成的柔化光带。这让一个很简单的屏保规则变成了带有波传播和反射错觉的视觉系统。

**独特亮点**

2D logo 可以直接由 SDF 字形组合出来，不必依赖贴图。；对边界碰撞做解析求解，比逐帧积分更稳定。；镜像坐标能自然表现屏幕边界反射。；把“事件点”画成波纹，可以让简单运动留下丰富历史感。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#442 Ring Twister / 完全 2D 的扭转环带 shader、#364 Pretty Hip / 极简 2D 菱形方格动效、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#586 A Spiral of Circles / 极简螺旋圆点动画 shader

**边界与注意**

- 源码中未看到明确许可声明。
- DVD 标志本身涉及真实品牌/格式标识，后续用于素材库时应作为复刻/致敬类处理。
- 视觉重点是屏保运动和碰撞痕迹，不适合归为一般 logo shader。

### #292 rosace 3c / 短代码极坐标花结 shader

- 原站：https://www.shadertoy.com/view/Ms3SzB
- 深读：[doc](../../../deep-generated/shaders/Ms3SzB-rosace_3c.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、SDF_Raymarching、鼠标、抗锯齿、法线_阴影_AO、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

**做法拆解**

这是短代码 rosace/ribbon 变体。主函数把屏幕按 ceil(U) 分成小格，局部坐标转为极坐标 a 和 r。每个格子的 K.x/K.y 决定角度倍频，也就是闭合回路的翼数/绕数。循环 7 次把 a += 6.28，相当于沿多个 turn 检查同一条 ribbon。 亮度 v 由 (1+.8*cos(A))/1.8 做深度阴影，再乘 smoothstep(... abs(r-.2*sin(A)-.5)) 作为抗锯齿带状距离。结果是由极坐标公式直接画出的伪 3D 绳结/花结矩阵。

**独特亮点**

ceil(U) 分格后把格子索引当参数，可以一屏展示大量公式变体。；K.x/K.y*a 是生成不同闭合花结/绕数的紧凑方式。；极坐标 ribbon 只需比较半径和 sin(angle) 的距离。；短代码 demo 适合做公式族可视化。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#587 tiles, interesting patterns / 短小的旋转 tile pattern shader、#706 wave greek frieze 5 (animated) / 程序化水体或海面效果、#736 Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序...、#400 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 2D 伪 3D ribbon，不是真正管线 raymarch。
- 分类时应标为 polar ribbon / rosace short-code。

### #400 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

- 原站：https://www.shadertoy.com/view/4ctcRl
- 深读：[doc](../../../deep-generated/shaders/4ctcRl-Segmented_spiral_whirlpool.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计、曲线_线段距离、SDF_Raymarching、法线_阴影_AO、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。

**做法拆解**

单 Image pass，无外部资源。map 先把 u.xy 转为极坐标：角度和半径组成新的平面坐标；随后用循环分段 y 行、对角度 x 做 2*pi 重复，并用 sdRoundBox 生成每个发光段的圆角盒距离。 mainImage 用相机射线做短 raymarch，命中后根据步进距离、法线近似和距离场值调色。核心技巧是“极坐标展开 + 行列分段”：普通网格在极坐标下变成旋涡。

**独特亮点**

极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shader 可以先拆成 polar transform -> repetition -> primitive 三步讲解。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#930 2D SDF Toy / 以程序几何为核心的三维 shader、#625 Planetary gears / 2D 程序齿轮动画、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 结构主要是规则重复，长时间观看会暴露周期性。
- 几何和调色耦合在短代码里，改色时容易影响明暗层次。
- 无外部资源和交互，视觉变化主要依赖时间驱动。

### #486 cube wave 3 / 极简的线框立方体波

- 原站：https://www.shadertoy.com/view/lcSGDD
- 深读：[doc](../../../deep-generated/shaders/lcSGDD-cube_wave_3.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简的线框立方体波。它在 2D tile 网格中绘制正交投影的 cube 边线，并用 tile 坐标和时间控制每个 cube 的旋转角，形成从左到右传播的 cube wave。

**做法拆解**

单 Image pass，无外部输入。segment 计算点到线段距离，用来画线。T(vec3 p) 是简化投影函数：对 3D 点依次做 xy、xz、yz 旋转后返回 p.xy，没有真正透视，整体更像等距/正交投影。 主函数把屏幕分成大小 M=vec2(2,2.3) 的 tile。外层 k<4 检查当前 tile 周围 2x2 个 cube，保证跨边界线条不断。每个 cube 的相位 t = tanh(-.2*(J.x+J.y)+mod(2*iTime,10)-1.6)*.785，使旋转波沿网格传播。内层 a 每 90 度取一组顶点 A/B，宏 L(A,B) 用 smoothstep 根据线段距离累加三类边，画出完整 cube。

**独特亮点**

线框几何可先把 3D 顶点投影成 2D，再用 point-segment distance 画边。；对 tile 图案，采样周围 2x2 cell 可以避免边界裁切。；tanh(phase)*angle 能让旋转波有柔和进入和饱和停止。；宏封装线段绘制能让短代码中的重复边绘制更清晰。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#364 Pretty Hip / 极简 2D 菱形方格动效、#586 A Spiral of Circles / 极简螺旋圆点动画 shader、#141 Discoteq 2 / 18 行的极简发光线条 shader、#323 [SH2014] Cellular / 简洁的 2D 细胞图案动画

**边界与注意**

- 没有透视、遮挡和深度排序，线框只是 2D 绘制结果。
- 立方体边没有材质或颜色编码，视觉重点单一。
- 适合作短代码图案，不适合作复杂 3D 场景基础。

### #552 Waves / 极简发光波形 shader

- 原站：https://www.shadertoy.com/view/4dsGzH
- 深读：[doc](../../../deep-generated/shaders/4dsGzH-Waves.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、抗锯齿、色调映射、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 1/abs(y) 亮度函数叠加出粉紫色光带。

**做法拆解**

单 Image pass，是本批最短的 2D 效果之一。 背景先使用归一化 uv。BLOCK_WIDTH=.01，mod(uv.x, 2*BLOCK_WIDTH) 和 mod(uv.y, 2*BLOCK_WIDTH) 经过 step 形成棋盘/网格开关。bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)，所以不同格区会在深蓝和暗红渐变之间切换。 波形阶段把 uv 映射到 [-1,1]，并略微上移。循环 10 次，每次用 uv.y += 0.07*sin(uv.x+i/7.+iTime) 叠加相位不同的正弦扰动。随后 wave_width = abs(1.0/(150.0*uv.y))，当扰动后的 uv.y 接近 0 时会产生很高亮度，形成一条发光曲线。 每次循环把 vec3(wave_width*1.9, wave_width, wave_width*1.5) 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 1/y 亮线拉宽成带状光波。

**独特亮点**

1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需要纹理。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#813 [SIG15] sigmoids n sines / 纯数学 2D procedural 条目、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

**边界与注意**

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。

### #587 tiles, interesting patterns / 短小的旋转 tile pattern shader

- 原站：https://www.shadertoy.com/view/mdBSRt
- 深读：[doc](../../../deep-generated/shaders/mdBSRt-tiles_interesting_patterns.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、抗锯齿、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的旋转 tile pattern shader。它用 fract 得到 tile 内距离、floor 得到 tile id，再按 tile id 的径向距离驱动相位，让每个方块在边缘/中心填充之间切换，形成旋转嵌套方块图案。

**做法拆解**

单 Image pass，只有 29 行。主函数先按 iResolution.x 归一化 uv，并减去中心，随后用 rot=radians(-30-iTime) 构造旋转矩阵，让整张 tile field 缓慢旋转。scaled_uv=20*uv 后，tile=fract(scaled_uv) 表示当前 tile 内坐标，floor(scaled_uv) 表示 tile id。 tile_dist 是当前像素到 tile 边界的最近距离：min(tile.x,1-tile.x,tile.y,1-tile.y)。square_dist=length(floor(scaled_uv)) 用 tile id 到原点的距离给每个方块一个径向相位。 edge=sin(iTime - square_dist*20) 生成由中心向外传播的相位。随后一行 edge = mod(edge * edge, edge / edge) 利用 edge/edge 约等于 1 的性质保留一个折叠后的边缘值。value=mix(tile_dist,1-tile_dist, step(1,edge)) 在 tile 边缘距离与中心距离之间切换，再用 smoothstep(edge-.05, edge, .95*value) 变成黑白/灰阶块。 最后加上 square_dist*.1 做径向亮度变化，并以不同指数输出 RGB，得到蓝灰色调。

**独特亮点**

fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同指数，是简单灰阶图案转蓝灰调色的办法。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#141 Discoteq 2 / 18 行的极简发光线条 shader、#292 rosace 3c / 短代码极坐标花结 shader、#364 Pretty Hip / 极简 2D 菱形方格动效、#133 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

**边界与注意**

- 源码作者也说明数学可能比需要的复杂；这一版更像视觉实验。
- edge/edge 在 edge 接近 0 时数值不稳，依赖 GPU 容忍。
- 没有抗锯齿控制，高频方块在缩放时可能闪烁。

### #611 70s Melt / 正弦迭代 warp 的迷幻色场

- 原站：https://www.shadertoy.com/view/XsX3zl
- 深读：[doc](../../../deep-generated/shaders/XsX3zl-70s_Melt.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted_source）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、Domain Warping、法线_阴影_AO、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。

**做法拆解**

单 Image pass。cosRange 用 cos 把时间映射到指定范围，用来控制扰动强度。主函数把像素坐标归一化成 p，然后循环 39 次，每次根据当前 p.x/p.y、循环序号和时间，把一小段正弦偏移加回 p。因为每次都使用前一次结果，最终得到多频非线性 warp。 颜色直接来自变形后的坐标：sin(3*p.x)、sin(3*p.y) 和 sin(p.x+p.y) 分别进入 RGB，形成强烈互补色块。alpha 不是透明逻辑，而是用颜色平均值乘 vignette 计算出的 extrusion，大概服务于早期 Shadertoy 的材质/模型元数据。 源码的 SHADERDATA 写着 title/description/model，metadata 描述里还明确写了使用限制：Not for personal or professiaonal use. 因此这里按受限源码标记。

**独特亮点**

递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色，适合做抽象背景和音乐可视化底图。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#694 Favela / “六边形网格里的等距城市生成器”、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#442 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 没有几何/材质分层，所有效果都来自屏幕空间颜色场。
- alpha 通道语义不清，普通渲染管线中应直接忽略或重定义。
- 作者描述含使用限制，不能当成无约束素材或训练数据。

### #706 wave greek frieze 5 (animated) / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/XtSBDK
- 深读：[doc](../../../deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

wave greek frieze 5 (animated) 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、texture / media sampling。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：95 - GLSL 字节数：3900 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/纹理采样

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#110 Triangle Grid Contouring / 三角网格等值线绘制实验、#522 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000142-XtSBDK-wave_greek_frieze_5_animated_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #141 Discoteq 2 / 18 行的极简发光线条 shader

- 原站：https://www.shadertoy.com/view/DtXfDr
- 深读：[doc](../../../deep-generated/shaders/DtXfDr-Discoteq_2.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、音乐 FFT、Blur_Gaussian_Bokeh、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

**做法拆解**

单 Image pass，只有 18 行。Line 接收 UV、速度、高度和颜色，先用 smoothstep 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 smoothstep 在 abs(uv.y) 附近画出极细曲线。线条强度还乘上随 abs(uv.x) 变化的衰减，因此两端会拖成柔光。 mainImage 把屏幕坐标中心化后循环 6 次，每次给 Line 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。

**独特亮点**

smoothstep(width, 0, abs(distance)) 是画发光细线的核心模式。；线条的位移幅度可以按 abs(x) 衰减，制造中心清晰、两端拖尾的镜头感。；多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。；很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#385 Shiny Circle / 低复杂度的 2D 发光圆环、#216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#587 tiles, interesting patterns / 短小的旋转 tile pattern shader

**边界与注意**

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

### #385 Shiny Circle / 低复杂度的 2D 发光圆环

- 原站：https://www.shadertoy.com/view/ltBXRc
- 深读：[doc](../../../deep-generated/shaders/ltBXRc-Shiny_Circle.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、2D SDF 图形、鼠标、音乐 FFT、抗锯齿、Bloom_Glow
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

**做法拆解**

单 Image pass，没有外部资源。代码里 paintCircle 负责根据半径距离生成圆形边缘强度，variation 提供随时间变化的扰动，rotate2d 用来给采样坐标做旋转。mainImage 把归一化屏幕坐标送入这些函数，再把结果映射到蓝紫色 glow。 这里的关键不是 lighting，而是距离函数到颜色的映射：先得到“离圆边多近”的标量，再用非线性增强、渐变色和时间扰动把这个标量做亮。

**独特亮点**

用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图标感。；适合作为 HUD、传送门、音频响应圆环等效果的最小模板。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#558 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#141 Discoteq 2 / 18 行的极简发光线条 shader

**边界与注意**

- 结构只有一个圆，耐看度主要依赖调色和动画。
- 没有抗锯齿策略时，高分辨率缩放外的边缘品质可能不稳定。
- 缺少外部输入，若要做交互需要把半径、扰动或色相绑定到鼠标/音频。

### #738 Time Coordinates / Time Coordinates 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/Xd2XWR
- 深读：[doc](../../../deep-generated/shaders/Xd2XWR-Time_Coordinates.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：2 / 案例，优先级 85
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Time Coordinates 是一个Time Coordinates 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 EvilLine、circle、circleFill、line、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading。 - GLSL 行数：238 - GLSL 字节数：6494 - 主要函数名：EvilLine, circle, circleFill, line, mainImage, rot - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 EvilLine、circle、circleFill、line、mainImage、rot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果、#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#979 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#442 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 EvilLine、circle、circleFill、line、mainImage、rot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #111 Bubbles / 极简二维气泡动画

- 原站：https://www.shadertoy.com/view/4dl3zn
- 深读：[doc](../../../deep-generated/shaders/4dl3zn-Bubbles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：半透明、次表面散射与有机材质、Hash_随机、反射_折射_Fresnel、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。

**做法拆解**

单 Image pass，核心只有一个循环。每个气泡由循环索引 i 通过多个正弦种子生成相位、大小和横向位置。气泡半径由 siz 的高次幂控制，因此大部分气泡较小，少数会变得很大。 位置的 y 值使用 mod(pha + time * speed, 1.0) 从底部向上滚动，速度随大小变化。绘制时计算像素到圆心的距离，sqrt(1.0 - f*f) 近似球面厚度/透明度，再从背景颜色里减去气泡颜色的反向通道，形成半透明叠色。最后加一个简单 vignette。

**独特亮点**

只用索引正弦种子就能稳定生成一组可重复的 2D 粒子。；sqrt(1-r^2) 可快速给圆形增加球面厚度感。；大小影响速度和透明度，能让简单粒子显得更自然。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#967 Smoothstep Integral / 以程序几何为核心的三维 shader、#611 70s Melt / 正弦迭代 warp 的迷幻色场、#78 2d signed distance functions / 2D SDF 教程型 shader、#227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 没有真实折射、高光或碰撞，气泡只是半透明圆。
- 所有粒子都在单 pass 内解析计算，数量固定为 40。

### #323 [SH2014] Cellular / 简洁的 2D 细胞图案动画

- 原站：https://www.shadertoy.com/view/Xs2GDd
- 深读：[doc](../../../deep-generated/shaders/Xs2GDd-_SH2014_Cellular.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、抗锯齿、Value_Perlin_Simplex 噪声、Voronoi_Cellular、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。

**做法拆解**

代码非常短。disk 用 smoothstep 画抗锯齿圆盘。主函数先把屏幕坐标做波浪和径向放大，再按 side = 0.5 分成网格。每个 cell 的整数坐标 i/j 和连续坐标 ii/jj 都参与动画相位。 每格先画一个红色底圆，半径随 sin(t+ii*jj) 变化；再计算 tt，通过 floor(tt)+smoothstep(...) 让角度按 PI/2 分段旋转，中间有停顿，于是蓝色子圆做离散转向运动；最后叠加一层黄色/红色脉冲并加全局 vignette。

**独特亮点**

规则网格内的局部相位差能快速生成“群体但不完全同步”的动画。；floor + smoothstep 可以做带停顿的离散旋转，而不是连续匀速转动。；少量圆盘叠色就能表达细胞感，不需要复杂噪声。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#586 A Spiral of Circles / 极简螺旋圆点动画 shader、#486 cube wave 3 / 极简的线框立方体波、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#478 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 这是轻量 2D 图案，不应和真实生物模拟混淆。

### #329 Supah frosted glass / 极简 frosted glass 遮罩实验

- 原站：https://www.shadertoy.com/view/7tyyDy
- 深读：[doc](../../../deep-generated/shaders/7tyyDy-Supah_frosted_glass.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统、解析几何求交、SDF_Raymarching、Blur_Gaussian_Bokeh、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

**做法拆解**

源码非常短。Cir 根据圆心距离返回圆形 mask，当 blur=true 时扩大 smoothstep 的过渡范围，形成模糊边缘。主函数用正弦时间偏移让两个圆相对运动，定义背景灰、蓝色圆和灰白玻璃色三组颜色。合成顺序是先用模糊圆 mask 把蓝色区域混到玻璃色，再用另一个圆覆盖背景，最后用两个圆 mask 的差值恢复被遮挡的蓝色部分。 它并没有采样背后图像做真实 blur/refraction，而是用 analytic mask 和颜色混合模拟“磨砂玻璃在纯色图形上滑过”的视觉要点。这个条目适合归到 2D masking/compositing 教学。

**独特亮点**

透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。；这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#227 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#216 NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader、#385 Shiny Circle / 低复杂度的 2D 发光圆环

**边界与注意**

- 没有真实背景采样、折射或多次模糊；只适合作为视觉近似。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #364 Pretty Hip / 极简 2D 菱形方格动效

- 原站：https://www.shadertoy.com/view/XsBfRW
- 深读：[doc](../../../deep-generated/shaders/XsBfRW-Pretty_Hip.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。

**做法拆解**

代码非常短。它把屏幕坐标按宽度归一化，绕中心旋转 45 度，再放大成 10x10 方格。fract(pos) 得到每个格子内坐标，dist 表示到最近格子边界的距离，squareDist 表示当前格子中心到整体中心的距离。 时间项 edge = fract((iTime - squareDist*0.5)*0.25)*2 让波从中心向外或从外向内推进。value = fract(dist*2.0) 形成方框线，再用 step 和 smoothstep 让不同距离的方框翻转明暗。最终在白色和浅蓝之间 mix，并把 alpha 设为 value 的一部分。

**独特亮点**

fract 方格坐标加中心距离相位，能快速做可循环的网格波纹。；把正方形网格整体旋转 45 度，就能获得更强的图形设计感。；纯 2D 图案适合作为背景、mask、转场或视觉节拍素材。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#258 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例、#694 Favela / “六边形网格里的等距城市生成器”、#442 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 技术结构很单一，主要价值在图案构成和简洁性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #764 Flower of life RGB / Flower of life RGB 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/4dGGzc
- 深读：[doc](../../../deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Flower of life RGB 是一个Flower of life RGB 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 absMax、calc、coordToHex、hexToCell、hexToFloat 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：71 - GLSL 字节数：1966 - 主要函数名：absMax, calc, coordToHex, hexToCell, hexToFloat, mainImage, nsin, rotate - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 absMax、calc、coordToHex、hexToCell、hexToFloat、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#204 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#325 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#706 wave greek frieze 5 (animated) / 程序化水体或海面效果、#738 Time Coordinates / Time Coordinates 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000136-4dGGzc-Flower_of_life_RGB/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 absMax、calc、coordToHex、hexToCell、hexToFloat、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #841 Deform - square tunnel / Deform - square tunnel 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/Ms2SWW
- 深读：[doc](../../../deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Deform - square tunnel 是一个Deform - square tunnel 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：53 - GLSL 字节数：2996 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 1 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/音乐 FFT

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#959 Light Circles / 太空、星云或天体视觉效果、#854 Hexagon X5 / 以程序几何为核心的三维 shader、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000127-Ms2SWW-Deform_-_square_tunnel/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #179 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader

- 原站：https://www.shadertoy.com/view/4dsXzM
- 深读：[doc](../../../deep-generated/shaders/4dsXzM-Fovea_detector.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 83
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。

**做法拆解**

单 Image pass，代码很短。field1 把坐标分到格子里，每个格子用 hash 决定一个小偏移和旋转角。局部坐标 r 经过时间旋转后，用两条细矩形条交叉画出一个小十字：一条控制 abs(r.x) 和 abs(r.y)，另一条互换方向，最后取 max。 mainImage 把多个 layer 叠在一起，每层有不同的随机偏移 ds 和颜色 sin(ds.x*5100 + vec3(...))。所有层取 max，而不是 alpha 累加，所以画面像大量彩色旋转十字同时铺满。

**独特亮点**

视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。；每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。；多层 max 合成能保持高对比度，不会因 alpha 混合变灰。；十字图元由两个细矩形场组合，适合做方向/旋转辨识测试。

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#478 ice and fire / 抖动三角晶格着色器、#586 A Spiral of Circles / 极简螺旋圆点动画 shader、#364 Pretty Hip / 极简 2D 菱形方格动效、#415 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

**边界与注意**

- 截图本身不能展示核心效果，必须动态观看并盯住一点。
- 作品依赖观看距离、屏幕尺寸和全屏模式。
- 它是感知检测工具，不是通用视觉特效。

### #736 Snow (as shown in sweden) / Snow (as shown in sweden) 相关的程序...

- 原站：https://www.shadertoy.com/view/Mdt3Df
- 深读：[doc](../../../deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 83
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、云、雾、烟与体积积分、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Snow (as shown in sweden) 是一个Snow (as shown in sweden) 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：39 - GLSL 字节数：1850 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#706 wave greek frieze 5 (animated) / 程序化水体或海面效果、#292 rosace 3c / 短代码极坐标花结 shader、#258 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader、#738 Time Coordinates / Time Coordinates 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000139-Mdt3Df-Snow_as_shown_in_sweden_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #959 Light Circles / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/MlyGzW
- 深读：[doc](../../../deep-generated/shaders/MlyGzW-Light_Circles.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿
- 难度与角色：1 / 案例，优先级 82
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度、SDF_Raymarching、Bloom_Glow、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Light Circles 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading。 - GLSL 行数：19 - GLSL 字节数：580 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；2D 形状函数、mask 与抗锯齿：用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。；技术实现/几何生成/SDF_Raymarching；技术实现/后处理/Bloom_Glow

**学习动作**

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

**对照阅读**

#841 Deform - square tunnel / Deform - square tunnel 相关的程序视觉效果、#560 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#934 filtered checker (box, 2D) / 屏幕空间后处理效果、#429 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-MlyGzW-Light_Circles/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
