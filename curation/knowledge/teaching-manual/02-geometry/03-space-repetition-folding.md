# 2.3 空间重复、镜像、折叠与分形距离估计

[返回教学手册目录](../README.md)

所属阶段：程序几何：射线、SDF、高度场、体素与空间折叠

学习少量公式如何通过坐标变换放大成复杂结构。

## 学习定位

### 要掌握的概念

- mod repetition
- polar repetition
- abs folding
- IFS
- fractal DE
- kaleidoscope

### 练习目标

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 已深读，可直接学习（reviewed_visual_and_code_restricted） | Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴… | [doc](../../../deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| #750 Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 已深读，可直接学习（reviewed_visual_and_code_menger_sponge_mit） | 一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。 | [doc](../../../deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| #564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。 | [doc](../../../deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| #565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 已深读，可直接学习（reviewed_visual_and_code_restricted） | 一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。 | [doc](../../../deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| #698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 已深读，可直接学习（reviewed_visual_and_code） | Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环… | [doc](../../../deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| #875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 已深读，可直接学习（reviewed_visual_and_code_kleinian_path_traced_feedback） | 一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。 | [doc](../../../deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| #438 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 已深读，可直接学习（reviewed_visual_and_code） | 一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。 | [doc](../../../deep-generated/shaders/tl3GW2-Portal_1.md) |
| #567 Escher's prentententoonstelling / Escher Droste 画廊 shader | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_4） | 一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。 | [doc](../../../deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：29 个。先读 #846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#750 Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：18 个。先读 #411 Mandelbrot - distance / Mandelbrot distance estimation 示例、#574 Linear To Hilbert / Hilbert 曲线重排可视化 shader、#576 Tilings / 白底黑线的圆盘 tiling，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 火焰、极光、闪电、等离子与能量线：9 个。先读 #873 Flying into digital tunnel / 清楚的程序化数字隧道、#614 Larval / KIFS 外星分形发光体、#80 Remnant X / 带音乐的分形机械飞行场景，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 云、雾、烟与体积积分：6 个。先读 #481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#695 Rhodium Fractalscape / 分形结构或迭代形体效果、#795 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：4 个。先读 #564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#713 Fractal Explorer / 太空、星云或天体视觉效果，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | HardSurface Sphere [2] 是一个以程序几何为核心的三维 shader。代码结构属于 buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm… | [doc](../../../deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| #728 Quadtree Truchet / 程序化自然地形或植被场景 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Quadtree Truchet 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、Vo… | [doc](../../../deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) |
| #709 Mandelbrot - smooth / 分形结构或迭代形体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Mandelbrot - smooth 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测… | [doc](../../../deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) |
| #950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Möbius balls 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / f… | [doc](../../../deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| #758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | [Inércia 2022] Energetic Flyby 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal it… | [doc](../../../deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| #857 Server Room / 分形结构或迭代形体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Server Room 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedur… | [doc](../../../deep-generated/shaders/MdySzc-Server_Room.md) |

本章学习目标：学习少量公式如何通过坐标变换放大成复杂结构。

## 本章技术分布

- Shader 数量：92
- 难度范围：1-5
- 角色结构：核心 40，进阶 18，案例 16，参考 9，教程 9
- 预览能力：完整可预览 89，媒体缺失 3
- 整理质量：已深读 78，结构化草稿 14，其他生成/未知 0

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 89 |
| 技术实现/几何生成/SDF_Raymarching | 84 |
| 技术实现/程序信号/分形_空间折叠 | 75 |
| 技术实现/渲染与材质/法线_阴影_AO | 59 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 36 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 35 |
| 技术实现/渲染与材质/体积渲染 | 26 |
| 技术实现/运行能力/依赖外部媒体 | 24 |
| 技术实现/后处理/Bloom_Glow | 23 |
| 技术实现/程序信号/Hash_随机 | 22 |
| 技术实现/音视频与输入/纹理采样 | 20 |
| 技术实现/后处理/色调映射 | 17 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（29）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 5 | 参考 | 分形 raymarch 前先用包围球裁剪，能显著减少空背景步数。；distance estimator 中同步维护导数尺度 dz，比单纯数值梯度更适合稳定 marching。；o… |
| #750 Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 3 | 教程 | 对有限物体先做外包盒求交，再在盒内 raymarch，可以减少空空间步进。；map() 返回 vec4(distance, occ, layer, extra)，能把几何、遮蔽和… |
| #698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；先用空间折叠把球面区域归一到少数局部单元，再在局部坐标里画复杂零件。；用对偶多面体关系复用坐标系，避免为 pe… |
| #915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放… |
| #570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 4 | 核心 | Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。；对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连… |
| #845 Rotating Structure / 高质量 distance field 空间变形样本 | 4 | 参考 | 重复网格可先在局部单元内建模，再用空间 deform 产生复杂整体结构。；map() 中变形后乘回 scale，是保持 sphere tracing 稳定的重要手法。；着色时同时… |

### 2D 形状函数、mask 与抗锯齿（18）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #411 Mandelbrot - distance / Mandelbrot distance estimation 示例 | 3 | 教程 | 分形距离估计要同时迭代值和导数，不能只保留 escape iteration。；连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。；黑白距离图比彩色 iteration 更… |
| #574 Linear To Hilbert / Hilbert 曲线重排可视化 shader | 3 | 教程 | Hilbert 映射适合用整数坐标和 bit operation 实现，避免浮点误差。；算法可视化可以用左右方框直接比较原空间和重排空间。；分辨率驱动 Hilbert level… |
| #576 Tilings / 白底黑线的圆盘 tiling | 4 | 教程 | 三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。；同一套代码可根据 1/p+1/q+1/r 切换球面、欧氏和双曲度量。；Poincare disk 外圈锯… |
| #605 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 4 | 教程 | 双曲平铺可以用“极角重复 + 圆反演”把任意点映射回基域。；反射次数 count 是天然的颜色/动画随机种子。；圆外区域可以通过反演折回圆盘，形成连续的外部装饰。；在基域绘制点、… |
| #617 Lindenmayer Systems / 2D L-system 分形树 shader | 3 | 教程 | 用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。；把分支变换写成矩阵组合，规则更接近形式文法。；capped cylinder 是画树枝、藤蔓、… |
| #664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 4 | 核心 | 双曲图案可以先通过反射/圆反演把点折回基础域，再只在基础多边形里写一次局部绘制逻辑。；边中点配对 + Bezier 连接，是构造 Truchet weave 的通用方法。；同一条… |

### 火焰、极光、闪电、等离子与能量线（9）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/后处理/Bloom_Glow、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #873 Flying into digital tunnel / 清楚的程序化数字隧道 | 4 | 核心 | 对无限隧道，重复空间 + 附近 cell 搜索比真正存储线段数组更适合 shader。；外圆柱和内圆柱可用 max() 与线段 SDF 相交，快速得到管道形状。；相机方向可以由“… |
| #614 Larval / KIFS 外星分形发光体 | 4 | 核心 | KIFS 形体可以用 abs -> scale -> offset -> rotate 的短循环快速搭出复杂有机结构。；orbit trap 不只用于分形上色，也可以当作发光密度… |
| #80 Remnant X / 带音乐的分形机械飞行场景 | 5 | 进阶 | 分形距离场命中后加二分细化，可以改善薄结构表面精度。；orbit trap 是给抽象分形上色的关键。；near-surface glow 能把密集分形从黑暗里提出来。 |
| #237 Flux Core / CC0 的科幻能量核心 raymarch shader | 4 | 核心 | 对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。；在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。；三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效… |
| #372 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 4 | 核心 | 多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。；在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。；pTwistI… |
| #175 Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader | 4 | 核心 | KIFS 折叠结构很适合做数字空间、城市内部和电路通道。；用 boxhit 这类标记区分特殊主体和背景分形，可以在同一次 march 中累计不同颜色。；glow 可以在每个步进点… |

### 云、雾、烟与体积积分（6）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/渲染与材质/体积渲染、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #481 Angels / 用重复折叠 SDF 制作的群体飞翔场景 | 4 | 进阶 | 大量相似物体可以用网格 repeat 加 per-cell hash 做相位和偏移。；abs 折叠加固定轴旋转是生成羽翼、树枝、骨架感形体的低成本方法。；对抽象薄片形体，雾和背光… |
| #695 Rhodium Fractalscape / 分形结构或迭代形体效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把最终调… |
| #795 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 4 | 核心 | 分形迭代中的中间平均值可以作为形态分类和着色依据。；Surface trap 的 abs(value-target) 可直接转成亮度，不一定要形成严格距离场。；手工 path 对… |
| #241 Simplicity / 极简分形场 shader | 3 | 案例 | abs(p)/dot(p,p)+offset 是少量代码生成复杂分形云纹的高性价比公式。；用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。；RGB 使用不同幂… |
| #79 Phantom Star for CineShader / IFS box 体积幻影 shader | 4 | 进阶 | abs(map) 累积适合做“发光体积”，不用停在表面。；极角重复 pmod 可以快速做星形/万花筒对称。；IFS box 是生成晶体状抽象结构的高性价比模块。 |
| #387 Ethereal / 短代码的体积分形渲染 | 3 | 案例 | Kaliset 迭代适合快速生成细碎、星尘状的体积纹理。；用球形切片限制体积范围，可以避免整屏均匀噪声。；低步数体积渲染应优先调曝光和衰减，保持云雾透明层次。；短 shader … |

### 多 Pass 管线、反馈 Buffer 与时间累积（4）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/状态与模拟/多 Pass 管线、技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 5 | 参考 | 递归几何可用分支 bit stack 表示路径，不必真的展开所有实例。；射线进入子空间时变换坐标，退出时回到父空间，是无限结构追踪的关键模式。；局部 SDF + 层级 spher… |
| #565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 5 | 参考 | 四元数分形距离估计需要同步传播导数长度，不能只迭代位置。；orbit trap 可直接参与距离场，制造被切开的纹理/孔洞。；在 buffer 低像素区域保存相机矩阵，是 Shad… |
| #713 Fractal Explorer / 太空、星云或天体视觉效果 | 5 | 参考 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pas… |
| #778 The cubitree / 分形方块树 raymarch | 4 | 核心 | abs() 镜像 + 旋转 + 重复放置 box 是快速生成对称分形物体的基本套路。；在 map() 中记录命中对象的辅助量，可用于把距离场和发光/材质绑定。；self-feed… |

### 法线、阴影、AO 与基础光照（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #178 mandelbulb_ / 经典 power-8 Mandelbulb shader | 4 | 核心 | Mandelbulb 距离估计要同时更新半径、角度和导数 dr。；保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。；轨道陷阱值 t0 很适合驱动分形表面配… |
| #205 Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 4 | 核心 | fract 空间折叠加 p *= s/dot(p,p) 是 Apollonian 类分形的核心套路。；orbit trap 可同时服务颜色、假 AO 和局部细节强化。；对高频分形… |
| #322 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | 5 | 进阶 | 四元数 Julia 的核心不是普通 SDF，而是迭代距离估计和导数传播。；解析法线能减少复杂分形表面的差分噪声。；orbit trap 适合同时服务 AO、材质和局部细节标记。 |
| #318 Monster / 受限授权的有机分形角色/雕塑 shader | 4 | 进阶 | orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。；cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。；变形矩阵随时间变化时，分形形体能产生“活… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/分形_空间折叠。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #196 Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 4 | 核心 | Menger 类场景的复杂度主要来自折叠和迭代，不需要资产。；对非严格 signed distance 的分形，可以在求法线时稍微 backstep。；用随机初始步长 jitte… |
| #521 Path to the colorful infinity / 极简分形层叠飞行 shader | 2 | 案例 | 低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。；abs(p/dot(p,p)-offset) 这种反演折叠能用很短代码产生丰富分形纹理。… |
| #758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法 | 3 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_… |
| #131 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 3 | 案例 | Gyroid 距离函数可以用很少代码生成丰富的洞穴/隧道截面。；沿深度旋转或扭曲采样坐标，可以让静态周期结构产生前进感。；将 y 方向镜像为“反射地面”，是低成本增强空间感的办法… |

### 大型场景组织、材质 ID、模块化与镜头（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #438 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 5 | 进阶 | Droste 效果核心是对屏幕坐标做 log -> fract scale -> exp，与场景渲染可分离。；门框这种薄边界物体适合用 quad boundary distanc… |
| #162 Fractal Flythrough / 程序分形建筑飞行 shader | 4 | 核心 | 多个 fract(q / scale) * scale 层可以组合出不同尺度的建筑重复结构。；对象 ID 不一定要用分支，step 比较距离场也能得到材质分类。；远处命中阈值随距… |

### 纹理、Cubemap、视频与外部媒体（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #739 Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 4 | 核心 | 分形通道可以用 mod 周期折叠 z 轴，制造无限飞船/隧道感。；用 hid 这类命中类别标记区分屏幕和船体，方便在同一 raymarch 中走不同材质。；视频纹理可作为动态屏幕… |
| #669 Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 4 | 核心 | Menger 类距离场可逐层 max 叠加挖洞，每层尺度不必都严格除以 3。；对程序分形加贴图时，tri-planar 比手写 UV 更稳。；反射可以只短步数 raymarch，… |

### 反射、折射、Fresnel 与玻璃/水/晶体（2）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染 | 5 | 进阶 | Mandelbulb 的距离估计需要同步维护导数 dr，否则 raymarch 不稳定。；用 dfactor 切换内/外表面追踪，可以做出“在壳体内部穿行”的玻璃效果。；多 bo… |
| #281 Liberation of the True Self / 反射式分形结构 raymarch shader | 4 | 进阶 | 折叠分形核可与显式 SDF 基元混合，得到既有有机细节又有机械结构的形体。；march 时对负距离命中做反射，可以制造类似多次反弹/内部折射的视觉。；随机抖动距离步长能产生颗粒感… |

### 风格化插画、海报、笔触与非真实感渲染（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习少量公式如何通过坐标变换放大成复杂结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #180 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 4 | 进阶 | displaceLoop 可把直线建筑网格弯成环形/管状建筑空间。；角向重复 amod 适合做圆柱、拱廊、环形楼层等结构。；窗户可以由十字框和外框差集构成，再在网格里重复。；黑白… |
| #10 Fractal Land / 卡通化分形飞行场景 | 4 | 进阶 | 分形距离估计不一定要走暗黑金属风，也可以用高饱和色和边缘线做卡通。；normal 差异可以兼作边缘检测。；2D sprite/纹理可以直接叠进 3D raymarch 场景，形成… |

## 案例详解

### #846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

- 原站：https://www.shadertoy.com/view/ltfSWn
- 深读：[doc](../../../deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、抗锯齿、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

**做法拆解**

代码结构为单 Image pass，无外部输入，复杂度 medium。源码头部有非常严格的使用限制，包括不能托管、分发、改作、商用/非商用项目使用、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。 主要技术归类为：restricted educational reference、Mandelbulb fractal、analytic distance estimator、sphere-traced fractal、orbit trap coloring、SDF normal estimation、soft shadow、multi-term lighting。 - GLSL 行数：279 - GLSL 字节数：7697 - 主要函数名：isphere, map, calcNormal, softshadow, raycast, refVector, render, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 2 - lightingMentions: 0 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - isphere(vec4(0,0,0,1.25), ro, rd) …

**独特亮点**

分形 raymarch 前先用包围球裁剪，能显著减少空背景步数。；distance estimator 中同步维护导数尺度 dz，比单纯数值梯度更适合稳定 marching。；orbit trap 不只用于调色，还能把迭代历史转成可解释的材质分区。；marching 命中阈值可随像素 footprint 和距离调整，兼顾远景速度和近景细节。；四面体法线采样比简单 xyz 中心差分更均衡，适合复杂距离场。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析、链接和本地学习摘要。
- 分形参数高度专用，改成其他形态需要重新调 orbit trap、颜色和步进阈值。
- 光照是艺术化组合，不是物理材质模型。

### #750 Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar...

- 原站：https://www.shadertoy.com/view/4sX3Rn
- 深读：[doc](../../../deep-generated/shaders/4sX3Rn-Menger_Sponge.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_menger_sponge_mit）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。

**做法拆解**

这是单 Image pass，另有 mainVR() 入口。源码开头是 MIT License。 核心建模在 map(p)。它先用 sdBox(p, vec3(1.0)) 定义外部立方，再循环 4 次做 Menger 递归：每轮把空间按 3 倍缩放，用 mod(p*s, 2.0)-1.0 得到重复单元，计算 da/db/dc 三组通道孔洞距离，然后用 c > d 更新当前距离场。返回的 vec4 不只包含距离，还把局部遮蔽/材质层级写进 y/z 通道。 intersect() 先用 iBox() 计算射线与外包盒的进入/离开距离，只在包围盒内部 sphere trace，最多 64 步。softshadow() 也先裁剪到包围盒，避免对无限空间浪费步进。calcNormal() 使用中心差分求 normal。render() 把分形层级 tmat.z 映射成 cosine 材质色，并用 direct light、soft shadow、sky/back light、occ 和 Fresnel-like specular 组合出立方体质感。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

对有限物体先做外包盒求交，再在盒内 raymarch，可以减少空空间步进。；map() 返回 vec4(distance, occ, layer, extra)，能把几何、遮蔽和材质层级一起传给 shading。；Menger 的核心是 3 倍缩放重复和三方向十字孔洞距离的 max/min 组合。；mainVR() 单独复用 render()，说明渲染核心应与普通屏幕入口解耦。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#845 Rotating Structure / 高质量 distance field 空间变形样本、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#655 Radiolarian #3 / 二十面体折叠的放射虫 SDF shader

**边界与注意**

- 只做 4 次迭代，近距离看仍是固定复杂度分形。
- 场景是纯展示，没有交互参数和可切换迭代层数。
- 授权为 MIT，可复用时保留版权与许可文本。

### #564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader

- 原站：https://www.shadertoy.com/view/ttyGzW
- 深读：[doc](../../../deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。

**做法拆解**

两 pass 结构。Buffer A 负责追踪 Alexander horned sphere 的递归几何并输出颜色和深度 alpha；Image pass 用 alpha 深度做雾、边缘描线和 vignette。 Buffer A 把递归分支编码为整数 bit stack。pushBranch/popBranch 记录当前进入左/右子球的路径，makeT 根据分支 bits 累积当前子空间的正/逆变换、缩放和 origin。根球半径、子球缩放 SUBSPHERE_ZOOM=2.75、左右子球中心和变换矩阵定义了递归几何骨架。 sdBaseUV(p) 是局部几何 SDF。它用 cpCirc 求点到圆弧/管状链接的最近点，判断当前点属于左链接、右链接还是父级链接，并返回距离和 UV。父级链接会通过左子空间的逆变换回接，形成 Alexander horned sphere 的自相似套接关系。 march(p,nv) 不做普通固定步 raymarch，而是在递归球层级间穿梭。射线先裁到根球，循环中测试当前层的局部物体命中、左右子球入口和当前球出口。进入子球时 push branch 并把射线变换到缩放后的子空间；离开时 pop 回父空间。命中后再把位置/法线变回世界空间，并返回分支深度和 UV。 相机用 camConfig 做无限缩放路径，朝向一个极限点推进，缩放系数按 1/SUBSPHERE_ZOOM 的幂变化。材质颜色随递归深度平滑循环，并叠加黑色脉冲、Blinn 高光、天空反射和少量自发光。Image pass 读取 Buffer A，用 alpha 深度混雾，再比较邻域 alpha 做暗色 outline。

**独特亮点**

递归几何可用分支 bit stack 表示路径，不必真的展开所有实例。；射线进入子空间时变换坐标，退出时回到父空间，是无限结构追踪的关键模式。；局部 SDF + 层级 sphere entry/exit，比全局暴力 raymarch 更适合自相似几何。；把 log/depth 写入 alpha，可让后处理直接做雾和轮廓。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#778 The cubitree / 分形方块树 raymarch、#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#713 Fractal Explorer / 太空、星云或天体视觉效果

**边界与注意**

- 几何与变换关系高度特化，复用到其他递归结构需要重新推导。
- 分支深度有限，远处无限细节仍需截断。
- 交互鼠标路径只影响观察，不改变拓扑本身。

### #565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...

- 原站：https://www.shadertoy.com/view/3tsyzl
- 深读：[doc](../../../deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、SDF_Raymarching、视频输入、色调映射、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。

**做法拆解**

两 pass 结构。Buffer A 完成实际渲染并把颜色和深度写入 buffer，Image pass 只读取 Buffer A 做调色、gamma 和 vignette。源码说明它是 f(z)=z^3+c 的四元数 Julia 集，用于 Geodes 视频开场，并通过减少 GI bounce 与 temporal reprojection 保持实时。 map(p) 把三维点扩成四元数 vec4(p,0)，循环最多 kNumIte=200 次执行 z = qCube(z) + kC。同时维护导数长度平方 dz2，用 0.25*log(m2)*sqrt(m2/dz2) 得到分形距离估计。开启 TRAPS 时还计算 orbit trap，把实际距离与 length(z.xz-vec2(0.45,0.55))-0.1 取 min，形成表面孔洞/纹路；开启 CUT 时用 max(d,p.y) 切掉一部分结构。 raycast 先裁剪到 bounding sphere 和下方 clipping plane，再用距离估计 march。因为 orbit trap 后距离场不够理想，步长被限制到 min(res.x,0.01) 并乘随机因子，减少条纹。命中后 calcNormal 使用 tetrahedral SDF 差分。 render 是简化 path tracer，最多 kNumBounces=3 次。每次命中后用 colorSurface 根据迭代次数 tn.y 和位置给表面上色，然后用 cosine hemisphere 采样下一条漫反射射线。Buffer A 还把上一帧相机矩阵存进左下 3 个像素，并用当前命中点投影…

**独特亮点**

四元数分形距离估计需要同步传播导数长度，不能只迭代位置。；orbit trap 可直接参与距离场，制造被切开的纹理/孔洞。；在 buffer 低像素区域保存相机矩阵，是 Shadertoy temporal reprojection 的实用做法。；对高噪声 path tracing，可用世界点重投影回上一帧做 IIR 累积。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#713 Fractal Explorer / 太空、星云或天体视觉效果

**边界与注意**

- Image pass 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 时间累积依赖连续帧；单张截图只代表收敛过程中的某一帧。
- orbit trap 改动距离场后需要保守步进，性能成本较高。

### #698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...

- 原站：https://www.shadertoy.com/view/lt3cz7
- 深读：[doc](../../../deep-generated/shaders/lt3cz7-Polyhedral_Gears.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照、SDF_Raymarching、色调映射、fBM_多层噪声、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。

**做法拆解**

代码结构是单 image pass 的大型 SDF raymarch，复杂度为 high，源码 884 行且编译压力较高。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：887 - GLSL 字节数：32071 - 主要函数名：basis, calcAO, calcNormal, calculateAO, dist, dist2, dist3, envMap, fbm, hash, initBases, mainImage, map, noise3D, opIcosahedron, opIcosahedronWithPolarity, rot2, rotObj, softShadow, trace, traceSphere - b…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；先用空间折叠把球面区域归一到少数局部单元，再在局部坐标里画复杂零件。；用对偶多面体关系复用坐标系，避免为 pentagon 和 hexagon 分别写完整定位系统。；对复杂 SDF 物体保留 objID，渲染阶段可按部件切材质、边缘和高光。；极坐标重复适合做齿轮齿牙；旋转速度按半径比例倒数设定，能让不同大小齿轮更像咬合。；edge 来自 normal 采样时的二阶距离变化，可做机械件轮廓线和接缝压暗。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 单 pass 内容很重，作者注释也提到编译时间和低帧率问题；工程复用时应拆分、降齿轮数量或烘焙部分结构。
- 这个 shader 没有外部素材依赖，但不代表简单：复杂度主要在坐标折叠、齿轮 SDF 和大量 map 调用。
- 齿轮咬合更偏视觉近似，局部边界靠手调参数对齐；如果要做精确机械仿真，需要独立约束系统。

### #875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马

- 原站：https://www.shadertoy.com/view/Ns2fzy
- 深读：[doc](../../../deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_kleinian_path_traced_feedback）
- 技术标签：PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、Blur_Gaussian_Bokeh、色调映射、分形_空间折叠
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。

**做法拆解**

核心渲染在 Buffer A，Image pass 只负责把累积颜色除以采样权重后做 ACES tone map 和 gamma。Buffer A 自反馈读取上一帧，所以画面质量依赖多帧积累。 JosKleinian 是主距离估计函数，先做平移，再用 wrap、TransA、球反演和 80 次左右的 Kleinian group 迭代得到距离与 orbit trap。shadeModel 用 orbit trap 的分量驱动 spectrum 调色，形成粉紫到橙色的分形表面色带。 draw 是路径追踪主循环。相机固定在近距离位置，先做一次焦点命中估计，再用镜头采样扩散射线，最多 3 次 bounce。每次命中后计算法线、材质色、漫反射方向，并用 sampleDirect 对太阳方向做 cone sample 和阴影 march。背景来自 env，最终和上一帧 Buffer A 做累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:buffer Buffer A self-feedback | 0:4dXGR8 |

**独特亮点**

Orbit trap 不只用于调色，也能让分形不同折叠区域产生稳定的材质分区。；自反馈 Buffer 可以把昂贵的路径追踪采样摊到多帧，适合静态相机或低速运动镜头。；先估计焦点命中点，再做镜头抖动，可以用较少代码得到明显景深。；直接光 cone sample 加阴影 march，是在分形场景里提高立体感的关键。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#778 The cubitree / 分形方块树 raymarch、#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#695 Rhodium Fractalscape / 分形结构或迭代形体效果

**边界与注意**

- 依赖历史帧积累，首帧噪声和相机变化后的收敛都需要时间。
- 分形函数、采样函数和路径追踪结构混在一个 pass 内，改造时需要先拆清距离场、材质、采样三部分。
- 源码中引用了多个作者的算法组件，复用到公开项目时要回查页面和注释里的原始来源。

### #915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/fdGfW1
- 深读：[doc](../../../deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、Cubemap、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 1，common 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

HardSurface Sphere [2] 是一个以程序几何为核心的三维 shader。代码结构属于 buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、Voronoi / cellular、fractal iteration / folding。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcAngleOffset、calcLookAtMatrix、calcNormal、cellPoint、cmax 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1076 - GLSL 字节数：24767 - 主要函数名：calcAngleOffset, calcLookAtMatrix, calcNormal, cellPoint, cmax, cmin, easeInOutBack, easeOutBack, easeSnap, effectMask, erot, fold, gridTransformation, gridTransformation2, hash2, iSphere, init, initTime, linearstep, mainImage, mul, pR, pReflect, primaryAxis, render, rotM, scaleM, sdBorder, sdTri, sdTriEdges, smax, smin, tFloor, tFract, transM, triTile, unlerp, vmax, vmin, vmul, voronoi - bufferReads: 0 - textureSamples: 6 - loops…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#857 Server Room / 分形结构或迭代形体效果、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-fdGfW1-HardSurface_Sphere_2_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcAngleOffset、calcLookAtMatrix、calcNormal、cellPoint、cmax、cmin 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #438 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...

- 原站：https://www.shadertoy.com/view/tl3GW2
- 深读：[doc](../../../deep-generated/shaders/tl3GW2-Portal_1.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、鼠标、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

**做法拆解**

两 pass。Buffer A 生成程序纹理：R 通道供 terrain bump/height，G/B 通道供 sky cloud/star。Image pass 负责所有几何、地形和 Droste 映射。 Image 中 hitObject 对门框边界四边形做 SDF sphere tracing，sdQuadBoundary 和 closest-point 系列函数描述圆角门框。terrainAndSky 先与地面平面相交，再通过 parallax occlusion mapping 采样 Buffer A 的高度纹理，计算 bump normal、灯光、阴影、雾和 skybox。门框命中时用反射方向再次调用 terrainAndSky 得到门内图像。最后 twist 和 droste 对屏幕坐标做复数 log/exp 变换，实现递归画面。

**独特亮点**

Droste 效果核心是对屏幕坐标做 log -> fract scale -> exp，与场景渲染可分离。；门框这种薄边界物体适合用 quad boundary distance，而不是完整盒体。；Buffer A 生成的噪声纹理可同时服务 terrain bump、cloud 和 stars。；递归画面不一定要真正递归渲染，可以靠坐标域重复制造视觉递归。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#713 Fractal Explorer / 太空、星云或天体视觉效果

**边界与注意**

- POM 和门框 SDF 都在 Image pass 内完成，代码耦合较强。
- 门内内容是坐标变换后的同一帧，不是多层真实场景递归。
- 鼠标会改变子矩形尺寸和 Droste 参数，静态截图只记录默认状态。

### #567 Escher's prentententoonstelling / Escher Droste 画廊 shader

- 原站：https://www.shadertoy.com/view/Mdf3zM
- 深读：[doc](../../../deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：复刻、致敬、完整 demo 与工程案例、SDF 基元、布尔组合与 Raymarching、坐标系统、时间驱动与调色、SDF_Raymarching、可完整预览、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。

**做法拆解**

单 Image pass，主题是把 SDF 建出来的画廊模型投到 Escher 的 de prentententoonstelling 复变换中。开头 escherDeformation(uv) 实现论文里的变形公式 h(w)=w^((2*pi*i+log(scale))/(2*pi*i))，用 log(length(uv))、角度 atan 和 deformationScale 把平面坐标扭成旋转缩放空间。drosteTransformation 再把坐标折回 [1/256,1] 的尺度范围，形成 Droste 缩放循环。 场景几何是常规 SDF CSG。objPrentenTentoonstelling 用 box、cylinder、triangular prism 和 repeat/mod 搭出主建筑、画廊、窗框、拱门、屋顶；objB1/objB2 是背景建筑。map 把地面、墙面、画框、主建筑和多组背景建筑合并，并给材质 id。 为了判断变形后的 uv 是否击中画廊中的“画面”，源码提供 fastMap/fastCastRay，只测试画框和 picture plane。mainImage 在变形和 Droste 后调用 hitDrostePicture(uv)；若当前 ray 真的打到画中画区域，就把 uv 再乘 256，最多做两次，显式进入更深一层画面。 trace 用 SDF raymarch 渲染变形后的 uv 对应视角，材质主要是浅灰建筑、蓝色地面/天空和白色画面区域。init 用 48 秒周期控制 deformationScale 与 zoom 的起伏，WOBBLE 让相机有轻微摆动。

**独特亮点**

复杂 2D 画中画递归可以通过 uv 域变形实现，不一定要递归渲染 3D 场景。；用简化 SDF fast pass 判断特殊区域，可避免完整 raymarch 被重复调用。；Droste 缩放可用固定尺度折返，把过大/过小 uv 拉回可渲染范围。；论文公式适合先转成 log-polar 变量，再还原到笛卡尔坐标。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#159 Sphere Gears / 高度优化的球面齿轮 SDF shader、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#203 Undulating Urchin / 彩色极坐标管束 shader

**边界与注意**

- 递归层数在源码中手动限制为两次命中放大。
- 画廊模型为低多边形/SDF 近似，服务变形效果而非建筑细节。
- 作者注释里说源码较乱，后续维护成本偏高。

### #411 Mandelbrot - distance / Mandelbrot distance estimation 示例

- 原站：https://www.shadertoy.com/view/lsX3W4
- 深读：[doc](../../../deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、抗锯齿、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 |z|/|z'| * log|z| 估算到集合边界的距离，并以连续灰阶显示边界细节。

**做法拆解**

单 Image pass，无外部资源。distanceToMandelbrot 迭代 z = z*z + c，同时维护导数 dz，最多 300 次。逃逸后使用公式 0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z)) 估算点到 Mandelbrot 集合的距离。 mainImage 将像素映射到复平面，调用距离估计后用灰度曲线可视化。源码注释直接指出它来自 IQ 的 distance fractals 思路。

**独特亮点**

分形距离估计要同时迭代值和导数，不能只保留 escape iteration。；连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。；黑白距离图比彩色 iteration 更适合解释公式。；该条目可作为 2D fractal distance field 的基础模板。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#617 Lindenmayer Systems / 2D L-system 分形树 shader、#483 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader、#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

**边界与注意**

- 只处理 Mandelbrot，Julia 或其他复映射要重写导数递推。
- 高迭代数在深 zoom 时仍有性能和精度压力。
- 权利标记含再分发限制，训练/公开数据集应过滤。

### #570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

- 原站：https://www.shadertoy.com/view/XsffWj
- 深读：[doc](../../../deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

**做法拆解**

单 Image pass，核心是 3D simplex/tetrahedral Truchet pattern。作者注释解释得很清楚：把空间拆成 packed tetrahedrons，每个四面体有四个面，取两对面中心，用管道连接，类似立方体 Truchet tile 换成四面体版本。 simplexTruchet(p) 先用 simplex noise 常见的 skew/unskew 方式把 cubic grid 分解成四面体。i1/i2 判断点落在哪个 tetrahedron，并生成四个顶点 p0..p3。每个 tetrahedron 用 hash31 得到随机值，按三种排列重排顶点，相当于随机旋转 tile。 每个 tile 生成两段 torus 管。对于一对顶点 t0,t1，代码取边中点作为 torus center，用 basis(normalize(t0-t1)) 构造局部正交基，把点变换到 torus 坐标，再调用 tor(q, rad, rad2)。tor 除了基础环面距离，还在环上按角度重复 6 个 hex bolt，并返回 torus 与 bolt 两个距离，objID 用于后续分材质。 map 对管道整体应用随 z 变化的 path(p.z) 扰动，让相机沿弯曲隧道前进。trace 做 96 步 raymarch；getNormal 同时估计法线和 edge 强度；bumpMap 用 triplanar texture 做微表面扰动。doColor 组合 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge dark…

**独特亮点**

Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。；对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连接。；距离函数返回主物体和小配件的分离距离，方便保留 object id 做材质。；edge/curvature 估计可直接用于金属边缘压暗，增强管道细节。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#845 Rotating Structure / 高质量 distance field 空间变形样本、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...

**边界与注意**

- 四面体几何推导较专门，直接改 tile 连接关系需要重新验证。
- 大量 texture、shadow、AO 和 bump 采样让单 pass 成本偏高。
- 作者注释提到动画版本存在边界问题，当前版本主要是飞行相机。

### #574 Linear To Hilbert / Hilbert 曲线重排可视化 shader

- 原站：https://www.shadertoy.com/view/llGcDm
- 深读：[doc](../../../deep-generated/shaders/llGcDm-Linear_To_Hilbert.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。

**做法拆解**

单 Image pass，主题是 linear/raster order 与 Hilbert curve order 的互相映射。hilbert(ivec2 p, int level) 将二维整数坐标转换为 Hilbert 序号，ihilbert(int i, int level) 做反向转换；两者都改写自 Wikipedia 算法，用 bit shift 和象限旋转实现。 主函数根据分辨率选择 level：宽度超过 512、1024、2048 时分别提高到 8、9、10。res=1<<level 后，在屏幕中摆放两个 res x res 的方框。右框始终用普通 p=(ip-c2)/res 坐标绘制，左框根据 TRANSFORM 选择映射方向。默认 TRANSFORM=0，即把左框坐标转成 Hilbert 序号，再当作 raster 坐标 vec2(i%res, i/res)/res 来采样图案。 图案本身每 4 秒切换一种：水平线、垂直线、圆和圆形波。动画相位用 cosine smooth 插值。所有图案都先在逻辑坐标 p 中计算亮度 f，再把 f 混入白色。框外区域只是深色背景和边框。 这个 shader 的价值在于直观看到局部连续性的差异：普通线/圆经过 Hilbert 重排后会被折成保持局部性的复杂路径，而反向模式则可以展示 Hilbert buffer 拉回 raster 后的形状变化。

**独特亮点**

Hilbert 映射适合用整数坐标和 bit operation 实现，避免浮点误差。；算法可视化可以用左右方框直接比较原空间和重排空间。；分辨率驱动 Hilbert level，能在不同屏幕上保持方框大小和计算量合理。；几种简单图形轮流播放，比静态一张图更容易观察映射特性。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#483 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#64 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader、#576 Tilings / 白底黑线的圆盘 tiling

**边界与注意**

- 这是教学/调试图，截图字节小但画面有效。
- 只展示 2D buffer reorder，不涉及缓存性能或实际图像压缩应用。
- TRANSFORM 需要改源码切换，运行时没有 UI 控制。

### #576 Tilings / 白底黑线的圆盘 tiling

- 原站：https://www.shadertoy.com/view/4sf3zX
- 深读：[doc](../../../deep-generated/shaders/4sf3zX-Tilings.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_free）
- 技术标签：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色、曲线_线段距离、抗锯齿、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Coxeter triangle group tiling shader。它根据 p/q/r 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。

**做法拆解**

单 Image pass，源码注释说明它是 triangle group tilings generator，基于 Coxeter group p-q-r 和 stereographic projection。当前参数 p=3, q=3, r=4，通过 1/p+1/q+1/r 判断嵌入空间类型：大于 1 是球面，等于 1 是欧氏平面，小于 1 是双曲平面。这个配置落在双曲情形。 init() 根据 p/q/r 计算三个反射平面的法线：na 隐含为 (1,0,0)，nb、nc 由角度 pi/p、pi/q、pi/r 推出。随后求三角形顶点 pA/pB/pC，并用动画权重 U/V/W 组合出当前 vertex p。animUVW 让这些权重随时间变化，因此 tiling 的内部基点会缓慢漂移。 fold(pos) 是反射群核心。它迭代 20 次，先对 x 取绝对值，再分别对 nb、nc 半空间做反射，把任意点折回基本三角域。这个折叠过程相当于重复应用 Coxeter 反射。 color(pos) 先把 2D uv 通过 stereographic/Poincare 公式映射到三维模型坐标 z3。双曲情形下，圆盘外直接返回白色。圆盘内先调用 fold 折回基本域，再用 dist2Segments 计算到三条反射边的距离，并通过 smoothstep 做抗锯齿黑线。边界处还额外用 (1-r) 平滑去掉圆盘边缘锯齿。

**独特亮点**

三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。；同一套代码可根据 1/p+1/q+1/r 切换球面、欧氏和双曲度量。；Poincare disk 外圈锯齿需要单独按半径做平滑。；顶点 barycentric 权重动画能让数学图案有连续变化。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#605 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 当前输出是黑白线稿，材质和填色需要另加规则。
- 参数变化会改变空间类型，部分组合需要重新调线宽和抗锯齿。
- 代码依赖非欧度量推导，阅读门槛高于普通 2D tiling。

### #605 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画

- 原站：https://www.shadertoy.com/view/mlGfzV
- 深读：[doc](../../../deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色、SDF_Raymarching、鼠标、抗锯齿、Hash_随机、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。

**做法拆解**

单 Image pass。开头通过 POLY 选择 3-8 三角或 4-6 四边形平铺，本样本使用 POLY 0，即 N=3、Q=8。initDomain 根据多边形边数和每顶点相邻数计算相邻圆心距离、相邻圆半径和当前 polygon 半径。 核心是 transform(p, domInfo)。它在最多 24 次循环中做极角重复，找到当前边对应的反演圆；如果点落在反演圆内，就执行 p = pc*rSq/lSq + vert 的圆反演/Mobius 反射，并增加 count。反射结束后，函数返回当前局部 polygon 坐标和 CSG polygon 距离 gPoly。 主函数先做鼠标反演和整体旋转，把圆外点用 p /= dot(p,p) 折回圆盘。颜色按反射次数 count 调 IQ palette。随后在局部 polygon 中绘制顶点、边弧和沿边移动的矩形。弧线来自相邻圆心的距离场，运动物体沿弧的极角重复移动，并根据反射奇偶 flip 反向。

**独特亮点**

双曲平铺可以用“极角重复 + 圆反演”把任意点映射回基域。；反射次数 count 是天然的颜色/动画随机种子。；圆外区域可以通过反演折回圆盘，形成连续的外部装饰。；在基域绘制点、线、弧后再经反演映射，会自然复制到整个 Poincare disc。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#576 Tilings / 白底黑线的圆盘 tiling、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 作者注释说明当前实现只可靠支持 3-8 与 4-6 两种组合。
- 弧线和移动矩形有若干 magic numbers，几何推导不完整。
- 抗锯齿主要靠经验 smoothing，不是严格解析覆盖率。

### #617 Lindenmayer Systems / 2D L-system 分形树 shader

- 原站：https://www.shadertoy.com/view/XtyGzh
- 深读：[doc](../../../deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、音乐 FFT、抗锯齿、分形_空间折叠、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。

**做法拆解**

单 Image pass，无外部输入。源码用 2D 齐次矩阵 Rot 和 Disp 表示旋转与平移，用 sdCappedCylinder 绘制枝条段。left、center、right 分别实现三套 bracketed OL-system 风格的树形规则。 每棵树不是递归函数，而是把路径编号 c 解释成 n 叉树路径。内层循环逐级计算当前分支要走哪个 rule，并把采样点反向变换到对应局部坐标，再对一段 capped cylinder 求距离。iTime 进入部分旋转矩阵，给分支添加 breeze 摆动。为了节省计算，每一级用线段附近的粗 bounding noodle 做 early bail out。 mainImage 把 UV 放大后分别采样三棵树的距离场，取最小距离，再用 clamp(d, 0, .04) 把距离转成白色枝条覆盖率。没有真实厚度光照，视觉边缘主要来自距离场抗锯齿。

**独特亮点**

用整数路径编号替代递归，可以在 GLSL 固定循环里遍历 L-system 分支。；把分支变换写成矩阵组合，规则更接近形式文法。；capped cylinder 是画树枝、藤蔓、线稿结构的基础 2D SDF。；对分支段做 early bail out，能让高层级树形在片元里保持可运行。；iTime 只改局部分支旋转，就能产生轻微风动而不破坏整体结构。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#728 Quadtree Truchet / 程序化自然地形或植被场景、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader、#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

**边界与注意**

- 这是黑底白线的算法展示，不包含树叶材质、树干纹理、光照或场景融合。
- Bounding volume 注释也说明优化并不精确，复杂规则扩展后可能有性能问题。
- 只展示三套固定规则，没有交互式改写公理或产生式。

### #664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹

- 原站：https://www.shadertoy.com/view/tljyRR
- 深读：[doc](../../../deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_hyperbolic_poincare_weave）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、SDF_Raymarching、鼠标、分形_空间折叠、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。

**做法拆解**

单 Image pass，无外部输入。代码默认使用 N=3、Q=8 定义双曲域，也提供 pentagon 和 half-plane 等可选宏。 initDomain 根据 N/Q 计算 Poincare 圆盘中的基础反射圆。transform 对点做圆反演/双曲反射，主流程会多次折叠点，把任意位置映射回基础域。鼠标位置也可通过 mouseInversion 被反演到圆盘中，并参与时间旋转。 Polygon 是图案绘制核心。它构造基础多边形顶点、边中点和法线，再用 hash 做随机边配对。doSeg 在配对边之间绘制二次 Bezier 曲线，并通过多层 stroke、drop shadow、颜色线、内侧细线和外圈 ring blend 形成织纹层次。圆盘外还绘制黑白边界环和刻度式装饰。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

双曲图案可以先通过反射/圆反演把点折回基础域，再只在基础多边形里写一次局部绘制逻辑。；边中点配对 + Bezier 连接，是构造 Truchet weave 的通用方法。；同一条曲线用阴影、粗描边、彩色主线和细内线分层绘制，会比单线条更像真实编织物。；外圈 ring blend 能把数学圆盘边界变成装饰边框，而不是硬裁切。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#728 Quadtree Truchet / 程序化自然地形或植被场景、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader、#66 Taste of Noise 7 / 有机噪声形态实验

**边界与注意**

- 双曲几何参数和绘制逻辑耦合较深，改 N/Q 后需要复查局部曲线是否仍然美观。
- 当前是 2D 图案 shader，不适合作为三维场景 raymarch 参考。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #713 Fractal Explorer / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/4s3GW2
- 深读：[doc](../../../deep-generated/shaders/4s3GW2-Fractal_Explorer.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、键盘、鼠标、音乐 FFT、抗锯齿
- Pass/Input：pass buffer 2，image 1；input buffer 4，keyboard 2，texture 2，musicstream 1；预览 媒体缺失

**为什么读它**

Fractal Explorer 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、lighting / material shading、temporal feedback / accumulation。它还会采样 keyboard、musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：539 - GLSL 字节数：14917 - 主要函数名：Albedo, BarrelDistortion, Colour, DoLighting, GetNormal, Hash, Map, PostEffects, RotationMatrix, Scene, Shadow, SphereRadius, TexCube, isInside, isKeyPressed, loadValue1, loadValue2, loadValue3, loadValue4, loadValueA1, mainImage, rot2D, storeValue1, storeValue2, storeValue3, storeValue4 - bufferReads: 0 - textureSamples: 10 - loops: 9 - noiseMe…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#695 Rhodium Fractalscape / 分形结构或迭代形体效果、#80 Remnant X / 带音乐的分形机械飞行场景、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg

### #789 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本

- 原站：https://www.shadertoy.com/view/tlcXWX
- 深读：[doc](../../../deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_alien_orb_cc_by_nc_sa）
- 技术标签：半透明、次表面散射与有机材质、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、抗锯齿、色调映射、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。

**做法拆解**

这是单 Image pass，无外部输入。Gyroid(p) 是核心形体函数：对缩放后的 p 做旋转，然后用 abs(dot(sin(p2), cos(p2.zxy))) 生成周期性 gyroid 花纹。GetDist(p) 把薄球壳 abs(length(p)-1.)-.03 与 gyroid 通过 smin() 组合，并把地面平面加入同一距离场；球体运动方向后方还会用 wake 参数改变地面 gyroid 痕迹。 RayMarch(ro, rd) 返回两个值：射线距离 dO 和过程中遇到的最小距离 dM，后者用于阴影、发光和近似体积效果。相机从 ro = vec3(0,1,-1)*2 出发，随鼠标和时间绕中心旋转，AA=2 做 2x2 supersampling。 着色在 mainImage() 内完成。表面命中后用中心点光源、GetNormal()、阴影和 falloff 生成黑白结构；地面命中时叠加 GlitterLayer() 多尺度闪点。即使没有命中，中心 gyroid 光、RayPlane() 近似的 volumetric starburst，以及前侧的 SSS 红色 vein 都会继续累积，最终经 vignette 和 tone mapping 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

Gyroid 可作为距离扰动，也可作为发光/星芒/vein mask 多处复用。；Raymarch 过程中保留最小距离，能为阴影、体积近似和发光边缘提供额外信息。；地面闪点用多层 hash cell 和时间相位即可获得动态 glitter。；中心点光配合前侧 SSS mask，可以让镂空球体拥有内部生命感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#135 Bubble rings / 用 stereographic projection 渲染 4...、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#873 Flying into digital tunnel / 清楚的程序化数字隧道

**边界与注意**

- MAX_STEPS=300 且 AA=2，视觉质量高但成本偏重。
- 体积光和 SSS 是视觉近似，不是真实体积散射或材质传输。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #845 Rotating Structure / 高质量 distance field 空间变形样本

- 原站：https://www.shadertoy.com/view/XtSGDK
- 深读：[doc](../../../deep-generated/shaders/XtSGDK-Rotating_Structure.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_rotating_structure_restricted_iq）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、分形_空间折叠
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。

**做法拆解**

这是单 Image pass，iChannel0 是表面纹理，iChannel1 是噪声纹理并在 AA 分支里用于时间抖动。shape(p) 在重复单元 q = mod(p+1, 2)-1 内组合三根方向不同的 rounded box 和一个中心盒，形成无限网格结构。 deform(p, time, out sca) 是关键空间变形。它根据 0.34*sqrt(dot(p*p,p*p)) 计算缩放因子，把空间非线性归一化，再叠加三轴正弦偏移。map(p,t) 对输入点先变形，再调用 shape()，最后乘回缩放因子，保持距离场近似可 march。 shade() 同时计算变形前后的法线：calcNormal() 用变形空间求真实命中法线，calcNormal2() 在局部重复形体上求纹理/AO 用法线。texcube() 做三向纹理投影，随后叠加 diffuse、softshadow、AO、Fresnel 和高光。mainImage() 根据性能启用 2x2 AA，并用噪声纹理给子采样时间做轻微偏移，形成更平滑的旋转结构。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture _media/media/a/0c7bf5fe9462d5bffbd111…

**独特亮点**

重复网格可先在局部单元内建模，再用空间 deform 产生复杂整体结构。；map() 中变形后乘回 scale，是保持 sphere tracing 稳定的重要手法。；着色时同时保留世界法线和局部形体法线，可分别服务光照与纹理/AO。；AA 子采样叠加轻微时间抖动，可以让旋转结构的边缘更平滑。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 授权严格，不能当作可复用代码或训练材料直接使用。
- 距离场经过强空间变形，步进稳定性依赖 scale 近似和保守步长。
- 视觉和材质很完整，但代码复杂度高，不适合作为新手模板。

### #178 mandelbulb_ / 经典 power-8 Mandelbulb shader

- 原站：https://www.shadertoy.com/view/MdXSWn
- 深读：[doc](../../../deep-generated/shaders/MdXSWn-mandelbulb_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧、解析几何求交、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。

**做法拆解**

单 Image pass。mb 实现 power=8 的 Mandelbulb 距离估计。每轮把点转为球坐标，角度乘以 power，半径取 pow(r,power)，再转回笛卡尔并加上原点 p；同时维护导数 dr，最终返回 0.5 * log(r) * r / dr 作为距离估计，t0 作为颜色/轨道陷阱信息。 intersect 不是最朴素的 sphere tracing。它跟踪 max_error 和 pixel_size，保存误差最小的 res_t，并用 overshoot 修正 os = 0.4*d*d/pd，当距离变差时回退一步。这是为分形薄细节和平台兼容做的更保守追踪。着色则用法线、soft shadow、sun/sky/back light、specular 和轨道陷阱颜色调制。

**独特亮点**

Mandelbulb 距离估计要同时更新半径、角度和导数 dr。；保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。；轨道陷阱值 t0 很适合驱动分形表面配色。；分形材质通常需要 soft shadow 和背光，否则孔洞细节会糊成一团。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#196 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。
- 代码只针对 Mandelbulb，不是通用 fractal explorer。
- 细节密度高，截图理解必须结合距离估计源码，否则很难区分真实结构和 shading。

### #205 Apollonian / 经典 Apollonian/Kleinian 分形 rayma...

- 原站：https://www.shadertoy.com/view/4ds3zn
- 深读：[doc](../../../deep-generated/shaders/4ds3zn-Apollonian.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。

**做法拆解**

核心是 map(vec3 p, float s)。它在 8 次循环中先把空间通过 fract 折叠回 [-1,1] 区间，再根据 r2 = dot(p,p) 做球反演缩放：k = s/r2，同时累积 scale。最终距离估计返回 0.25*abs(p.y)/scale，得到无限嵌套的 Apollonian 结构。 orb 是 orbit trap，循环中记录 abs(p) 和 r2 的最小值；渲染时用它控制金色/橙色材质变化和假遮蔽。trace 最多 512 步 raymarch，calcNormal 用四面体式有限差分估算法线，render 叠加方向光、背光、Fresnel 和指数雾化。

**独特亮点**

fract 空间折叠加 p *= s/dot(p,p) 是 Apollonian 类分形的核心套路。；orbit trap 可同时服务颜色、假 AO 和局部细节强化。；对高频分形，法线精度应随命中距离缩放。；单色金属调色能突出复杂几何而不让画面过乱。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#196 Menger Journey / 经典 Menger/KIFS 分形飞行 shader

**边界与注意**

- 源码明确禁止托管、再分发、商业/非商业项目使用以及未授权神经网络训练；这里只能作为本地理解资料。
- 分形结构不可局部编辑，参数变化会整体改变空间。
- 512 步 marching 成本较高，适合展示而非轻量实时场景。

### #322 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader

- 原站：https://www.shadertoy.com/view/MsfGRr
- 深读：[doc](../../../deep-generated/shaders/MsfGRr-Julia_-_Quaternion_1.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。

**做法拆解**

源码说明这是作者 2007 demo Kindernoiser 的移植，并链接 quaternion Julia 文章。代码定义 qsqr、qmul、qconj、qlength2 等四元数运算。map 迭代四元数 Julia，同时维护导数/Green function 梯度，用解析方式得到距离估计；描述里也明确说 normal 来自 Green function 梯度，而不是数值差分。 intersect 用距离估计 raymarch，calcNormal 依赖解析梯度，softshadow 处理阴影。orbit trap 被用来伪造 ambient occlusion 和材质变化。render 负责相机、阴影、漫反射/高光、雾化和后期。这个条目应归为“高阶分形距离估计/解析法线”，不是一般抽象造型。

**独特亮点**

四元数 Julia 的核心不是普通 SDF，而是迭代距离估计和导数传播。；解析法线能减少复杂分形表面的差分噪声。；orbit trap 适合同时服务 AO、材质和局部细节标记。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#318 Monster / 受限授权的有机分形角色/雕塑 shader、#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 静帧不能体现 quaternion 参数随时间变化的结构演化。

### #432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...

- 原站：https://www.shadertoy.com/view/lltBWB
- 深读：[doc](../../../deep-generated/shaders/lltBWB-Planet_Fall.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、纹理采样、抗锯齿、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于球面 Fibonacci 分布的有机星球 raymarch shader。它把球面方向映射到最近的 Fibonacci 采样点，在局部坐标中重复 capsule 形状，形成类似秋季树冠/纤维簇的球形结构，再用软阴影和环境遮蔽强化厚度。

**做法拆解**

单 Image pass。inverseSF 是修改过的 inverse spherical Fibonacci mapping，用来从球面方向快速找附近的 Fibonacci 点；map 先构造基础球体，再把球面方向吸附到多组 Fibonacci 点上，局部旋转到该点切线空间后用 sdCapsule 生成伸出的枝条/刺状结构。三层循环使用不同点数和缩放，让表面有多尺度簇状细节。 渲染部分先用 sphIntersect 限定球形包围体，再由 raycast 做最多 512 步 SDF marching。命中后 calcNormal 做四点法线，calcSoftshadow 做软阴影，主光、天光、背光、环境遮蔽和颜色 alpha 共同塑造有机星球的体积感。AA 会根据 HW_PERFORMANCE 切换，低性能路径为 1。

**独特亮点**

Spherical Fibonacci 点适合在球面均匀撒布细节，比经纬网重复更少极点失真。；map 返回距离同时更新颜色/遮蔽信息，可以把几何层级和材质层级绑定。；复杂球面 SDF 先做球包围相交，可减少无效 marching。；多层不同密度的同类 primitive 能生成自然的分形式表面。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#893 kaleidoscopic iterative function / 分形结构或迭代形体效果、#674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴

**边界与注意**

- 原作声明教育用途限制很强，不适合纳入可再分发或模型训练素材。
- 512 步 raycast 和软阴影成本较高，移动端或批量渲染需要降采样。
- 结构高度依赖球面场景，复用到平面地形或任意 mesh 需要重写分布逻辑。

### #434 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...

- 原站：https://www.shadertoy.com/view/cdVXDK
- 深读：[doc](../../../deep-generated/shaders/cdVXDK-Plants_growing_from_nowhere.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。

**做法拆解**

单 Image pass。几何核心在 df：它对输入点进行多次坐标换轴，然后转到 log(r), atan, z/r 组成的 log-spherical / polar-like 空间。这里的 e、f 坐标再做周期重复，从而把平面条带卷成螺旋植物路径。 petalDcp 和 petal 构造单个花瓣截面，repRot 把二维坐标按角度重复，flower 生成旋转花瓣组。df 同时计算细茎 dd 和花瓣 ee，用 opSmoothUnion 与 min 合成，并用全局材质标记 m 区分红色花瓣和蓝白叶片。rm 最多 500 步 sphere tracing，命中后用差分法线和单个方向光着色。

**独特亮点**

log(r) 加 atan 的坐标域适合做“向中心无限卷入”的植物/花纹。；花瓣可以先写在简单局部坐标里，再通过 repetition 映射到复杂路径。；用全局材质标记记录最近 primitive 类型，能在低代码量 shader 中完成双色着色。；远处混回 sky color 可以隐藏 raymarch 终止和重复域断裂。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#691 Impossible Ring / 极简不可能环 raymarch shader、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#180 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...

**边界与注意**

- 作者说明存在 domain repetition discontinuity，局部会有不连续。
- 500 步上限偏高，复杂视角可能成本明显。
- 材质和光照很简化，重点是形状映射而非植物真实结构。

### #444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

- 原站：https://www.shadertoy.com/view/4scXzn
- 深读：[doc](../../../deep-generated/shaders/4scXzn-Winding_Menger_Tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、纹理采样、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。

**做法拆解**

单 Image pass，输入纹理。path 定义二维弯曲轨迹，camPath 让相机跟随同一条轨迹。map 先把世界坐标减去 path(p.z)，把弯曲空间拉回局部直隧道坐标，再用 Menger 构造墙体，用 tubing 和屏幕形状补充金属管/面板，返回不同 object id。 Raymarch 最多 96 步。命中后 calcNormal 求法线，tex3D 根据法线权重做 tri-planar texture，texBump 用纹理差分扰动墙面和金属管线。calcAO、局部光源、反射颜色、雾和 dotPattern 屏幕共同形成最终画面。

**独特亮点**

弯曲隧道的关键是场景坐标和相机都沿同一 path(z) 对齐。；分形墙体与管线/屏幕可用 object id 分材质处理。；Tri-planar texture 是给 raymarched 盒状碎块贴纹理的实用方法。；纹理差分 bump 能显著提升墙面细节，不必增加 SDF 几何。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴、#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 曲线路径会让距离场不再严格保距，marching 安全性依赖保守步长。
- 纹理输入强绑定，缺少纹理时材质表现会大幅下降。
- 场景是特定隧道构图，拆成通用 Menger 模块需要先剥离 path 与材质。

### #506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

- 原站：https://www.shadertoy.com/view/4tc3WB
- 深读：[doc](../../../deep-generated/shaders/4tc3WB-Shaderdough.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、坐标系统、时间驱动与调色、解析几何求交、SDF_Raymarching、音乐 FFT、色调映射、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。

**做法拆解**

单 Image pass。代码以 HG_SDF 的多面体距离函数为基础，重点使用 knighty 风格 icosahedron folding。pModIcosahedron 和 pModIcosahedronIndexed 把空间折叠到二十面体的基本域，同时记录面片索引，后续用 spectrum 调色板给不同区域上色。 fInflatedIcosahedron 在标准二十面体距离上做膨胀和面片调色，SEAMLESS_LOOP 选项通过径向重复让动画首尾连续。pTwistIcosahedron 先找最近的二十面体顶点方向，再围绕该方向扭转局部坐标，所以形体不是普通轴向 twist，而是贴合多面体拓扑的扭曲。 model 负责全局旋转和扭曲，map 返回包含距离、颜色和 id 的 Model。渲染流程是常规 SDF raymarch：calcIntersection 找交点，有限差分求法线，AO 和 soft shadow 增加接触感，最后用 directional light、ambient、back light、Fresnel 和 gamma 输出柔软高饱和材质。

**独特亮点**

多面体折叠函数不仅能生成距离场，也可以返回区域索引作为程序化配色依据。；围绕最近顶点方向做 twist，比绕固定轴旋转更适合多面体有机变形。；颜色可以作为 map 的返回值随距离场一起传递，避免命中后重新推导材质区域。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 几何构造高度绑定二十面体折叠，迁移到其他拓扑时需要重写对称群和索引逻辑。
- 视觉上主要依赖单一主体形变，场景叙事和环境层次较少。

### #582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

- 原站：https://www.shadertoy.com/view/XldSDs
- 深读：[doc](../../../deep-generated/shaders/XldSDs-Mobius_Object.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、分形_空间折叠、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

**做法拆解**

单 Image pass，主体由 Mobius(q) 构造。函数先把点投到 xz 平面求角度 a=atan(p.z,p.x)，再把点沿 toroidal radius 扫到局部坐标：p.xz *= r2(a)，p.x -= toroidRadius，接着 p.xy *= r2(a*polRot) 做 poloidal 方向扭转。这样相当于一个截面沿圆环路径扫掠，同时绕自身翻转。 Mobius 物体分两部分。rail section 对连续局部坐标做 p=abs(abs(p)-.25)，生成四条平行轨道，并用 makeshift octagon SDF 控制截面。repeat ring section 则把圆周角量化为 ringNum=32 个 cell，用 cell 中心角 ia 重新构造局部坐标，生成不连续的方形环横梁。mObjID=step(ring,rail) 保留 rail 与 ring 的材质区别，两者用 smin 轻微融合。 环境地形由 terrain(p) 生成。它用 Nimitz 风格 triangle function tri(fract(x)-.5) 多层折叠/旋转，得到锯齿岩石高度。map 将 Mobius 物体放到 p.y - terrain(p) 的地面上，并用 smax 做出一个平坦基座区域。 渲染部分是完整 SDF raymarch：trace 96 步，getNormal 同时计算几何 edge，terrain 额外使用 Voronoi doBumpMap 做凹凸，物体/地面都用 triplanar texture 和 texBump。光照包括 soft shadow、AO、diff…

**独特亮点**

莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。；连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quantize 上区分。；objID 和 mObjID 分层记录命中部件，方便同一 SDF 场景做不同材质。；地形与主体可以用 smooth max/min 做基座融合，而不需要额外模型。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader

**边界与注意**

- 作者说明拓扑命名不严格，文档应按“Mobius-based object”理解。
- 大量纹理 bump、Voronoi bump、soft shadow 和 AO 让单 pass 成本偏高。
- 场景风格受输入纹理影响明显。

### #636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader

- 原站：https://www.shadertoy.com/view/4lSBzm
- 深读：[doc](../../../deep-generated/shaders/4lSBzm-Weaved_3D_Truchet.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Hash_随机、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复杂表面细节移出距离场主循环”的参考。

**做法拆解**

这是 single image pass，输入 1 张纹理。主 pass 通过 Truchet() 在六边形格子中生成三条交织弧线及其高度关系，m() / m2() 把交织图案转成距离场，mainImage() 负责 raymarch、法线、光照、雾化和后处理。 关键路径： - getHex() 取得六边形格子的局部坐标和 cell id，后续所有随机旋转、弧线选择和高度变化都以它为基础。 - sTruchet()、polDist()、torDist() 和 Truchet() 组合出六边形内三段弧线，并用 hash 控制每格的转向、层级和遮挡。 - m() 是 raymarch 用的距离函数，返回地面与 Truchet 管线的最小距离；m2() 保留更多表面图案信息，用于 bump。 - bumpFunc() / doBumpMap() 把原本昂贵的表面 Truchet 细节移出 raymarch loop，用梯度采样做 bump normal。 - tex3D() 对 iChannel0 做 tri-planar 纹理投影，用法线权重混合三个轴向采样，避免普通 UV 展开。 - shad()、cAO()、eMap()、rotHue() 提供软阴影、环境遮蔽、假环境反射和色相变化。 这个 shader 的工程价值在于把“2D 程序 pattern -> 3D 距离场主体 -> 表面 bump 细节”拆开处理，既保留复杂图案，又避免把全部装饰逻辑放进主 raymarch 循环。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---…

**独特亮点**

先用 2D cell pattern 生成稳定拓扑，再把 pattern 作为 3D SDF 的横截面或高度控制。；对昂贵装饰细节采用 bump mapping，不把所有微结构都塞进 raymarch distance function。；用 tri-planar projection 给无 UV 的 SDF 物体贴材质，法线权重可以自然隐藏接缝。；为 raymarch 物体保存 objID 或类似全局命中类型，便于地面、主体、边缘和材质走不同 shading 分支。；Shane 类 shader 常把注释写成小教程，适合人类学习时顺着函数层级读。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#845 Rotating Structure / 高质量 distance field 空间变形样本

**边界与注意**

- 依赖一张外部纹理，本地已镜像并能正常预览，但移植时需要替换为等价纹理或改成全程序材质。
- 代码体量较大，包含多套可切换实现和历史注释；复用时建议先抽出 getHex() + Truchet() + m() 的最小闭环。
- 当前截图只验证了静态视觉，未做长时间性能统计。

### #655 Radiolarian 3 / 二十面体折叠的放射虫 SDF shader

- 原站：https://www.shadertoy.com/view/4sdGzs
- 深读：[doc](../../../deep-generated/shaders/4sdGzs-Radiolarian_3.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_geodesic）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

二十面体折叠的放射虫 SDF shader。它把空间折到 icosahedron 基本域，在局部域中用圆润布尔组合孔洞、壳体和尖刺，再经 sphere tracing、AO 与软阴影渲染成白色多孔骨架球。

**做法拆解**

这是 single image pass 的 SDF 几何 shader。核心不是噪声，而是二十面体对称折叠：先把空间折到一个 icosahedron wedge 内，在局部 wedge 里建孔、杆和尖刺，再通过对称复制形成完整球壳。 关键路径： - initIcosahedron() 准备二十面体折叠所需的顶点/边/面方向。 - pReflect()、pModIcosahedron() 用多个平面反射把空间折叠到基本域，subdivisions 控制几何细分级别。 - fCapsule()、fCone()、fLineSegment()、fBox() 是局部 SDF primitive；fOpUnionRound() 和 fOpIntersectionRound() 做圆润布尔。 - fHolePart() / fHole() 构造壳面上的孔洞边界，holes() 根据折叠域 id 组合多处孔。 - spikes() 在若干方向放置圆锥刺；shell() 将球壳、孔洞和尖刺合成，并限制孔洞不要切掉尖刺根部。 - model() 对折叠后的点调用 shell()，map() 返回距离和材质 id。 - calcIntersection() 做 sphere tracing，calcNormal() 三轴差分法线，calcAO()、softshadow() 和 doLighting() 提供白色陶瓷/骨架质感。 这个样本适合学习“对称折叠 + 局部 SDF”如何生成复杂多孔生物/几何结构。它比手写全部杆件更可扩展，也比纯分形更可控。 Pass 结构如下： | Pass | Type | File | Inputs | …

**独特亮点**

对称结构优先考虑空间折叠，把局部几何复制到整个球面，而不是逐个摆放。；多孔壳体可以写成“外壳距离场；孔洞距离场”的布尔组合，再用 round union/intersection 修边。；尖刺和壳面连接处要单独限制孔洞裁切，否则容易出现刺根 artifact。；这类白色几何体很依赖 AO 和 soft shadow；没有局部遮蔽会显得扁平。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 作者描述中已提到 spikes artifact，尖刺建模不是完全稳定的通用方案。
- 几何参数和二十面体折叠强绑定，改成其他多面体需要重写方向常量。

### #718 HexaGold 2 / 结构清晰的六边形 SDF 隧道

- 原站：https://www.shadertoy.com/view/sltSR2
- 深读：[doc](../../../deep-generated/shaders/sltSR2-HexaGold_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_hexagold_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。

**做法拆解**

这是单 Image pass，iChannel0 是 cubemap，用来给金色表面提供反射。源码开头声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。 建模核心在 common_map()。它先按 p.z * 0.05 旋转空间，再把 y 方向镜像成上下对称的隧道壁，并用 sin(length(p.xz)*0.25 - iTime*1.5) 做横向波动。随后用两排错位的 sdHexPrism() 通过 mod() 在 x/z 上重复，得到蜂巢形六边柱阵列。map() 对波动表面和 hex pattern 做 smooth max，相当于保留两者交界形成的六边形镂空/凸起结构。 mat() 重复 common_map() 并根据 df0/df1 判断材质区域：六边形正面在橙金到白色之间随 var_z 变化，侧边是更稳定的金色。mainImage() 的相机沿 z 方向 iTime * 20 + 5 前进，raymarch 最多 200 步，步长使用 s * 0.5。命中后计算 normal、环境遮蔽、阴影、反射采样和距离雾。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png | …

**独特亮点**

两排错位 hex prism 能快速构成蜂巢/六边形网格。；common_map() 同时服务 map() 和 mat()，可以避免材质判断和几何定义分离后漂移。；沿 z 方向的 var_z 可同时驱动几何尺度和材质色彩变化。；cubemap 反射乘金色基色，是低成本金属质感的有效做法。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- AO 和 shadow 都是短循环近似，近景接缝可能偏硬。
- 路径完全沿 z 自动推进，交互和构图变化有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #739 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...

- 原站：https://www.shadertoy.com/view/4tX3Rj
- 深读：[doc](../../../deep-generated/shaders/4tX3Rj-Britney_s_Spaceship.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_video_fractal_spaceship）
- 技术标签：纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、鼠标、纹理采样、视频输入、色调映射
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。

**做法拆解**

单 Image pass，输入为一个 webm video。核心距离函数 de() 先把 z 方向做周期折叠，再对 formula() 进行 8 次 amazing-surface 风格迭代，得到分形船体距离；screen() 额外放入两块薄屏幕 SDF，并通过 hid 标记命中的是否是屏幕。 raymarch() 最多 100 步，命中后用 normal()、shadow()、calcAO() 和 light() 做普通局部光照。colorize() 再跑 15 次 fractal orbit trap，为非屏幕表面提供能量线、细节和颜色控制。 视频输入主要在 light() 里使用：命中屏幕时用 texture(iChannel0, mod(1.-p.zy-vec2(.4,0.2), vec2(1.))) 把视频映射到屏幕；非屏幕表面也会采样视频作为微弱的彩色条纹/发光纹理。path() 和 move() 提供自动飞行路径，鼠标可在默认路径基础上旋转视角。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:video mirrored webm | - |

**独特亮点**

分形通道可以用 mod 周期折叠 z 轴，制造无限飞船/隧道感。；用 hid 这类命中类别标记区分屏幕和船体，方便在同一 raymarch 中走不同材质。；视频纹理可作为动态屏幕内容，也可低强度混入发光条纹，增加“活的”表面细节。；自动路径 path() + 鼠标旋转适合飞行类 fractal scene 的默认体验。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#713 Fractal Explorer / 太空、星云或天体视觉效果、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#614 Larval / KIFS 外星分形发光体

**边界与注意**

- 视觉依赖本地 webm 视频输入；缺视频时屏幕和发光纹理会明显失真。
- 分形结构和视频内容强绑定，复用时要注意视频素材授权和语义风险。
- 这是风格化 surreal 场景，不能当作真实 spaceship 建模或物理材质参考。

### #778 The cubitree / 分形方块树 raymarch

- 原站：https://www.shadertoy.com/view/4dXSzn
- 深读：[doc](../../../deep-generated/shaders/4dXSzn-The_cubitree.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_feedback_fractal_cubes_restricted）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、Bloom_Glow、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。

**做法拆解**

这是 Buffer A + Image 的反馈后处理 shader。Buffer A 做主 raymarch。map() 先对空间反复 abs() 镜像，再按固定轴旋转，形成对称分形空间；随后循环 15 次，每次平移、旋转并放置一个随 impulsTime 脉冲变化尺寸的 box，最后再加一个 sphere。ill 全局变量记录当前最近 box 的发光强度，用于后续着色。 raymarche() 只做 42 步距离场推进，normal() 差分法线，ambiantOcclusion() 做 6 步 AO。shade() 使用天空色、方向光、ill 发光项、AO 和雾化混合。Buffer A 在输出时还与上一帧 texture(iChannel0,q) 按 0.8 混合，所以主体有时间拖影/累积感，并通过 jitter 减少锯齿。 Image pass 读取 Buffer A，做高对比幂次调色、IQ 风格 vignette，以及基于 mipmap 的 cheap bloom：textureLod() 读取多个 mip level，把亮部扩散出来。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 |

**独特亮点**

abs() 镜像 + 旋转 + 重复放置 box 是快速生成对称分形物体的基本套路。；在 map() 中记录命中对象的辅助量，可用于把距离场和发光/材质绑定。；self-feedback 混合可以给静态 raymarch 物体增加时间残影和柔化。；mipmap bloom 是很便宜的亮部扩散方案，适合 Shadertoy 后处理。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#103 Generators / 抽象科幻发生器场景、#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#301 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...

**边界与注意**

- 许可为 CC BY-NC-SA 3.0，不适合商业直接复用。
- feedback 混合会让首帧和快速切视角时有历史残留。
- 几何语义是抽象“树”，不是真实植物结构。

### #873 Flying into digital tunnel / 清楚的程序化数字隧道

- 原站：https://www.shadertoy.com/view/wsGSRz
- 深读：[doc](../../../deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_digital_tunnel_cc_by_3）
- 技术标签：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、视频输入、Bloom_Glow、Blur_Gaussian_Bokeh、Hash_随机、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。

**做法拆解**

这是 Common + Image 的结构。Common 定义常量、hash 函数和 rotation helper；Image pass 完成重复盒体 SDF、圆柱边界和镜头飞行。 repeatBoxSDF(point) 先按 LINE_SPACE 和 LINE_LENGTH 找当前所在网格 cell，再遍历附近 3x3x3 个 cell。每个 cell 使用 hash33() 生成偏移、长度和颜色，创建一个非常细的 box 线段；函数返回最近线段的颜色和距离。 objectSDF(point) 先用 spaceBounding(point) 给通道中心线增加 z 方向弯曲，再把重复线段和外部圆柱 BOUNDING_CYLINDER、内部空洞 INSIDE_CYLINDER 做 max() 交集，形成中间空、外圈有线段的管道。 rayMarch() 不是只找一次命中，而是在 60 步内沿 SDF 步进时持续累加近场颜色：距离越接近线段、越靠近镜头雾范围，颜色贡献越强。mainImage() 根据当前时间构造沿隧道中心移动的相机，并用前后两个时间点的中心差值推导飞行方向，保证相机沿弯曲通道朝前。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Common | common | common.glsl | - | - |

**独特亮点**

对无限隧道，重复空间 + 附近 cell 搜索比真正存储线段数组更适合 shader。；外圆柱和内圆柱可用 max() 与线段 SDF 相交，快速得到管道形状。；相机方向可以由“当前中心到未来中心”的差分得到，适合沿弯曲路径飞行。；在 march 过程中持续累积近场 glow，比只在命中点上色更适合线状光隧道。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#135 Bubble rings / 用 stereographic projection 渲染 4...、#53 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#789 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 没有真实 motion blur，速度感主要来自线段透视和雾化 bloom。
- 颜色和线段密度完全由 hash 控制，艺术可控性有限。
- 授权为 CC BY 3.0，复用时需要署名。

### #196 Menger Journey / 经典 Menger/KIFS 分形飞行 shader

- 原站：https://www.shadertoy.com/view/Mdf3z7
- 深读：[doc](../../../deep-generated/shaders/Mdf3z7-Menger_Journey.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。

**做法拆解**

核心是 DE 距离估计函数。它先用 abs(1.0 - mod(z, 2.0)) 把 3D 空间折叠成无限平铺，再进行 7 次左右的 KIFS/Menger 迭代，把坐标折叠、缩放和重新排序，得到无限细分的建筑化几何。rayMarch 用这个距离估计前进，并加入随机 jitter 减少 banding。 着色相对朴素：getNormal 用有限差分估算法线，getColor 返回白色，getLight 使用两组方向光，AO 则从 raymarch 步数和命中距离推导。镜头 camPos 随时间沿 x 方向推进，所以作品像一次穿越分形城市的飞行。

**独特亮点**

Menger 类场景的复杂度主要来自折叠和迭代，不需要资产。；对非严格 signed distance 的分形，可以在求法线时稍微 backstep。；用随机初始步长 jitter 可以缓解分形 marching 的层带。；单色材质配强结构阴影，足以表现高复杂分形。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#178 mandelbulb_ / 经典 power-8 Mandelbulb shader、#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 几何不可局部编辑，改变参数会整体改变分形结构。
- getColor 基本是白色，材质表达弱于几何表达。
- 视觉依赖飞行镜头，静态截图会丢失“旅程”的时间感。

### #446 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...

- 原站：https://www.shadertoy.com/view/NstSDs
- 深读：[doc](../../../deep-generated/shaders/NstSDs-Hyperbolic_Group_Limit_Set.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：读 ShaderToy 工程、拆函数与调试、PBR、BRDF、粗糙度与金属度、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

**做法拆解**

单 Image pass。开头注释说明目标是 rank 4 hyperbolic Coxeter group 的 limit set。A、B、D 是平面镜面，C 是与单位球正交的反演球；它们由 PQR 对应的二面角余弦 dihedral 初始化。 iterateSpherePoint 对单位球上的点反复尝试四个反射：平面镜面用 try_reflect(p, n)，球面镜面用 inversion 版本 try_reflect(p, C)，并累计反射次数和 orb 缩放。若在 MAX_REFLECTIONS 内进入基本域，则用于 checker/fundamental color；若失败则近似认为接近 limit set，用 MATERIAL 和高亮因子强调。场景几何本身只有单位球和 y=-1 平面，planeToSphere 把平面点反投影到球面后也参与同一套反射着色。

**独特亮点**

数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。；反射次数 count 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。；平面图案可通过 inverse stereographic projection 复用球面上的同一套群作用。；复杂数学 shader 文档应先解释数据对象：镜面、反演球、基本域、limit set。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#159 Sphere Gears / 高度优化的球面齿轮 SDF shader、#66 Taste of Noise 7 / 有机噪声形态实验、#845 Rotating Structure / 高质量 distance field 空间变形样本

**边界与注意**

- Limit set 判断是有限迭代近似，阈值和 MAX_REFLECTIONS 会影响可见细节。
- 代码面向特定 PQR 和 Coxeter group，可参数化但不是通用双曲几何库。
- 图案高度依赖数学背景，普通视觉复用需要先抽象出 tiling/reflect 模块。

### #481 Angels / 用重复折叠 SDF 制作的群体飞翔场景

- 原站：https://www.shadertoy.com/view/lssGRM
- 深读：[doc](../../../deep-generated/shaders/lssGRM-Angels.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用重复折叠 SDF 制作的群体飞翔场景。它把空间切成大格子，每格里放一个随时间移动的折叠羽翼形体，再用雾、逆光、AO 和广角相机做出天使/鸟群从雾中穿过的画面。

**做法拆解**

单 Image pass，无外部输入。map 是核心：先按 p.xz/50 分格，用 hash 给每个格子随机相位和横向偏移，再让 p.y 随 iTime 向下漂移，形成大量重复下落/飞行的形体。局部建模用固定轴 axis 的旋转矩阵，循环 16 次执行 p = roma * abs(p); p.y -= 1.0，这是典型折叠分形/IFS 手法，最后用压扁的 length(p*vec3(1,.1,1))-.75 形成薄片状羽翼。 raycast 最多 200 步，但每步用 0.6*min(distance,5) 保守推进。着色部分用大 epsilon 法线、16 次随机半球 AO、128 步 soft shadow、背光、Fresnel 和雾。相机绕场景旋转，并对屏幕坐标做一段非线性广角变换，让边缘更有飞行掠过感。

**独特亮点**

大量相似物体可以用网格 repeat 加 per-cell hash 做相位和偏移。；abs 折叠加固定轴旋转是生成羽翼、树枝、骨架感形体的低成本方法。；对抽象薄片形体，雾和背光比复杂材质更重要。；AO 用随机方向采样可以给分形折叠结构补足体积感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#565 Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#695 Rhodium Fractalscape / 分形结构或迭代形体效果、#191 fractal trees gif / 绿色有机分形树 shader

**边界与注意**

- 形体语义来自构图和标题，单个 SDF 本身并不像完整天使模型。
- 法线 epsilon 较大，适合柔化造型，但不适合精细表面。
- 原作者版权限制严格，适合学习分析和链接引用，不适合直接复用发布。

### #483 It's a Question of Time / 用 Descartes configuration 生成 Ap...

- 原站：https://www.shadertoy.com/view/lljfRD
- 深读：[doc](../../../deep-generated/shaders/lljfRD-It_s_a_Question_of_Time.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

**做法拆解**

单 Image pass，无外部输入。主体函数 apollonian 使用 Descartes configuration 来寻找当前点所属的 Apollonian circle。初始配置来自对称 Steiner chain：一个负 bend 的外圆和三个相切内圆。随后最多 7 次迭代，每次找离采样点最远的圆，把它替换成 Descartes 新解，直到找到包含该点的圆或半径过小。 scene 根据返回的局部圆坐标和半径决定画什么。半径大于 .3 时画 clock：圆盘、外圈、小时/分钟刻度、两根随时间旋转的指针和中心点。半径 .05-.3 之间画 gear，用角度 modulo 生成齿；更小的圆画 screw。鼠标按下时可对 UV 做 circle inversion，改变 packing 的映射位置。

**独特亮点**

Apollonian packing 不一定要显式生成所有圆，可以按当前点局部迭代找到所属圆。；半径层级可以直接驱动语义绘制：大圆画主体，小圆画装饰。；stroke、fill、sdfRect、sdfCircle 组合足够画复杂 2D 图标。；circle inversion 是给 2D packing 增加交互变化的有效方式。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#574 Linear To Hilbert / Hilbert 曲线重排可视化 shader、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#728 Quadtree Truchet / 程序化自然地形或植被场景

**边界与注意**

- 迭代深度固定，极小圆层级会被截断。
- 图案是局部判定绘制，不保留全局圆对象列表，做选择或编号不方便。
- 色彩和主题强绑定钟表装饰，作为通用 packing 可视化还要重写绘制层。

### #606 Icosahedron twist / “按最近 icosahedron 顶点扭曲空间”的 SDF demo

- 原站：https://www.shadertoy.com/view/Mtc3RX
- 深读：[doc](../../../deep-generated/shaders/Mtc3RX-Icosahedron_twist.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个“按最近 icosahedron 顶点扭曲空间”的 SDF demo。它先用对称折叠判断每个点属于哪个顶点区域，再围绕该顶点方向旋转空间，最后 raymarch 普通 icosahedron，得到多顶点旋涡球。

**做法拆解**

单 Image pass。前半部分来自 HG_SDF/GDF 风格多面体距离：fIcosahedron 用 10 个方向向量的最大点积构造 icosahedron SDF。initIcosahedron 和 pModIcosahedron 准备 knighty 风格的 icosahedral folding plane，用来把点折到对称基域。 关键是 icosahedronAxisDistance(p) 和 pTwistIcosahedron。前者先找离当前方向最近的 icosahedron 顶点，再把点和顶点折进基域，计算从该顶点区域中心到边界的归一化距离。后者把最近顶点方向作为旋转轴，把旋转角设为 dist * amount，于是每个顶点附近都会产生局部扭转，区域交界处平滑过渡。 model 在每个 4 秒周期里先做少量 wobble 旋转，再用 sin 控制扭转强度，最后返回扭曲后的 icosahedron 距离。渲染是标准 raymarch、差分 normal 和材质输出；默认材质是 norm*0.5+0.5，所以截图呈现法线色。

**独特亮点**

多面体顶点方向可作为局部 twist 轴，构造比全局扭曲更丰富的形变。；折叠到对称基域后计算归一化边界距离，可让不同顶点区域无缝衔接。；法线色是调试形变连续性很直观的材质。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 扭曲后的距离不是严格 SDF，raymarch 依赖当前强度较温和。
- 最近顶点判断是为 icosahedron 写死的，换多面体需要重写顶点表。
- 默认材质偏调试风格，想要真实物体还需要完整光照。

### #614 Larval / KIFS 外星分形发光体

- 原站：https://www.shadertoy.com/view/ldB3Rz
- 深读：[doc](../../../deep-generated/shaders/ldB3Rz-Larval.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、Cubemap、鼠标、纹理采样、Bloom_Glow
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow 和环境反射调色。

**做法拆解**

单 Image pass，依赖一个 cubemap。GetSceneDistance 是核心：对位置做 abs 折叠、缩放、偏移和旋转，循环 16 次得到 KIFS 形体，同时用 orbit trap 风格的最小距离 fTrap 记录内部纹理亮度。最终距离是折叠后长度按累计缩放还原再减去常量半径。 Raycast 只 march 24 步，返回命中距离、当前距离、trap 值和 d/t 的最小值。TraceRay 用差分法线反射采样 cubemap，把环境贴图转成近似 HDR，再把 trap 值作为内部橙色发光强度。外轮廓 glow 来自 march 过程中记录的 closest ratio，因此即使没有真正命中表面，边缘附近也会形成红橙光晕。 mainImage 让相机绕原点缓慢旋转，鼠标按下时改为控制分形旋转轴。末端 ApplyPostFx 做暗角、曝光和 gamma。源码还提供 mainVR，说明这个单 pass 结构可以扩展到 VR 射线入口。

**独特亮点**

KIFS 形体可以用 abs -> scale -> offset -> rotate 的短循环快速搭出复杂有机结构。；orbit trap 不只用于分形上色，也可以当作发光密度或内部纹理。；march 过程中记录 distance / t 的最小值，可以给未命中的边缘区域做外发光。；cubemap 反射能用很少代码给抽象物体补环境感。；曝光和 gamma 放在最后，方便把高强度 glow 控制到可显示范围。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#718 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#713 Fractal Explorer / 太空、星云或天体视觉效果、#80 Remnant X / 带音乐的分形机械飞行场景、#103 Generators / 抽象科幻发生器场景

**边界与注意**

- 形体主要来自固定 KIFS 参数，缺少明确可控的语义结构。
- 表面没有真实透明折射，亮点和内发光是视觉近似。
- 依赖 cubemap 输入，换环境贴图会显著改变冷暖关系。

### #669 Menger Sponge Variation / 木纹化的 Menger 分形走廊

- 原站：https://www.shadertoy.com/view/ldyGWm
- 深读：[doc](../../../deep-generated/shaders/ldyGWm-Menger_Sponge_Variation.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_fractal_reflection）
- 技术标签：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、PBR_BRDF
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间。适合学习“分形 SDF 如何材质化”和“反射不完整但视觉足够”的取舍。

**做法拆解**

代码结构为单 Image pass，依赖一张木纹/噪声纹理，复杂度 medium。map 是四层 Menger 变体：前两层接近普通 void cube 重复，第三层用二分空间制造变化，第四层增加细小孔洞。raymarch 命中后使用 tri-planar 纹理采样和一次短反射追踪。 主要技术归类为：Menger sponge variation、fractal SDF、sphere tracing、tri-planar wood texturing、cheap reflection raymarch、AO、soft shadow、barrel-distorted camera。 - GLSL 行数：379 - GLSL 字节数：14086 - 主要函数名：map, trace, refTrace, normal, calculateAO, softShadow, tex3D, sminP, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 3 - raymarchMentions: 3 - sdfMentions: 23 - lightingMentions: 19 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b1…

**独特亮点**

Menger 类距离场可逐层 max 叠加挖洞，每层尺度不必都严格除以 3。；对程序分形加贴图时，tri-planar 比手写 UV 更稳。；反射可以只短步数 raymarch，并降低权重，用视觉近似换性能。；远处命中阈值随距离增大能减少深处结构的过采样。；内部重复结构可用 mod 后的局部坐标做材质分区。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 依赖本地纹理输入；没有这张 texture 时木质感会明显下降。
- 分形结构容易 alias，尤其在远处中心孔洞区域。
- 反射不是物理正确，只是二次短 raymarch 的视觉补光。

### #674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴

- 原站：https://www.shadertoy.com/view/3c2fz1
- 深读：[doc](../../../deep-generated/shaders/3c2fz1-Root_Sanctum.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_root_sanctum_fractal_tunnel）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、Bloom_Glow、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿弯曲路径飞行的分形根系洞穴。它用重复细管生成 root，用迭代分形生成洞穴表面，再把二者 smooth blend 成绿色有机隧道，并通过 glow 累积和纹理采样增强空间感。

**做法拆解**

单 Image pass，使用一个外部纹理做三平面采样。代码不长，但信息密度高：P(z) 定义镜头沿 z 方向前进的弯曲路径，主函数用 P(T) 和 P(T+1) 建立相机方向。 fractal 对点做 7 次 abs(sin(p))-1 和反比缩放，生成洞穴内部的碎裂有机表面。root 把 xy 坐标重复到小格子里，再随 z 旋转，生成细长根须管线。map 用 smooth min 把 fractal cave、root 和上下墙面组合起来，并通过全局 hitRoot 标记当前命中是否偏向根系材质。 主循环最多 march 128 步，同时做类似 glow 的累积；命中后用差分估计法线，tex3D 采样纹理，按 hitRoot 暗化根系，再叠加 AO、距离光照和 tanh/sqrt 压缩输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture shared image texture | 0:4dfGRr |

**独特亮点**

P(z) 路径函数同时驱动相机和场景反向偏移，是飞行隧道类 shader 的常用结构。；重复局部坐标 + 随 z 旋转，可以快速生成缠绕根须或管线。；用全局命中标记区分 root/cave 材质，能在短代码里做基本材质分层。；march 过程中的亮度累积可以让隧道深处自带雾光和能量感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader、#953 More Fractal Ropes / 分形结构或迭代形体效果

**边界与注意**

- 根系和洞穴材质判断依赖全局变量，复杂扩展时容易出错。
- 单纹理输入影响表面细节，本地资源缺失会降低质感。
- 光照比较 stylized，不是物理真实的地下场景。

### #695 Rhodium Fractalscape / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/ltKGzc
- 深读：[doc](../../../deep-generated/shaders/ltKGzc-Rhodium_Fractalscape.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，image 1；input buffer 1，musicstream 1；预览 媒体缺失

**为什么读它**

Rhodium Fractalscape 是一个分形结构或迭代形体效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：266 - GLSL 字节数：6916 - 主要函数名：calcNormal, castRayx, dof, kifs, mainImage, map, noise, pR, refr, softshadow - bufferReads: 0 - textureSamples: 1 - loops: 6 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 11 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#713 Fractal Explorer / 太空、星云或天体视觉效果、#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#778 The cubitree / 分形方块树 raymarch

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape/thumbnail.jpg

### #709 Mandelbrot - smooth / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/4df3Rn
- 深读：[doc](../../../deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 教程，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Mandelbrot - smooth 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、mandelbrot 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：fractal-iteration: fractal iteration / folding。 - GLSL 行数：92 - GLSL 字节数：2912 - 主要函数名：mainImage, mandelbrot - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、mandelbrot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader、#818 Iterations - trigonometric / Iterations - trigonometric 相关的程...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-4df3Rn-Mandelbrot_-_smooth/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、mandelbrot 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #728 Quadtree Truchet / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/4t3BW4
- 深读：[doc](../../../deep-generated/shaders/4t3BW4-Quadtree_Truchet.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、鼠标、Bloom_Glow、色调映射、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Quadtree Truchet 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、Voronoi / cellular、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash22、mainImage、r2、sBox、sBoxU 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：451 - GLSL 字节数：17825 - 主要函数名：hash22, mainImage, r2, sBox, sBoxU - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 3 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash22、mainImage、r2、sBox、sBoxU 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#617 Lindenmayer Systems / 2D L-system 分形树 shader、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader、#10 Fractal Land / 卡通化分形飞行场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-4t3BW4-Quadtree_Truchet/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash22、mainImage、r2、sBox、sBoxU 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #795 kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本

- 原站：https://www.shadertoy.com/view/4lX3RB
- 深读：[doc](../../../deep-generated/shaders/4lX3RB-kali-traps_d.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_kali_traps_agplv3）
- 技术标签：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、色散_RGB Shift、分形_空间折叠、Hash_随机、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个以 Kali-set surface trap 为主体的体积穿行样本。它适合学习如何不求精确 SDF，而是沿射线密集采样分形 trap 值，把“接近某个分形状态”的程度渲染成纹理和体积亮度。

**做法拆解**

这是单 Image pass，无外部输入。kali(p) 是核心迭代：循环 31 次执行 p = abs(p) / dot(p,p)，累积 average += vec4(p, mag)，再减去固定偏移 vec3(.5,.5,1.1)。返回值包括最终 p 和 mag，全局 average 用来做 trap 分类。 ray_color(pos, dir, stp) 做 40 步体积 march。每步计算 kali(p)，用 pick = abs(k.x - .9) 作为表面 trap 距离，mx = smoothstep(0.02, 0., abs(average.y-.448)) 作为局部形态分支。亮度 bright = 1/(1 + pick * ... * 200)，并将 mx 映射到偏红或灰白的颜色差异。 path(ti, pid) 手工给出 4 组观察位置，每组只做很小的正弦偏移。mainImage() 用 pid = ti/3. + uv.x 让不同屏幕横向区域和时间切换不同分形位置，再用 path(ti+0.3) - path(ti) 得到前向方向，构造相机矩阵。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

分形迭代中的中间平均值可以作为形态分类和着色依据。；Surface trap 的 abs(value-target) 可直接转成亮度，不一定要形成严格距离场。；手工 path 对分形探索很实用，因为有趣结构常出现在少数参数位置。；小步长 clamp 能保证高频分形区域不会一次跨过亮带。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#695 Rhodium Fractalscape / 分形结构或迭代形体效果、#674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴、#481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

**边界与注意**

- 作者注释已提示浮点精度敏感，不同 GPU 或精度设置可能改变细节。
- 不是物理体积，也没有真实表面法线、阴影或材质。
- 源码为 aGPLv3，复用时需要按对应开源协议处理。

### #53 Octagrams / 短小的 octagram/arabesque 风格 rayma...

- 原站：https://www.shadertoy.com/view/tlVGDt
- 深读：[doc](../../../deep-generated/shaders/tlVGDt-Octagrams.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、2D SDF 图形、Bloom_Glow、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。

**做法拆解**

单 Image pass，无输入，代码很短。box 用 sdBox 生成扁平方盒，并在局部坐标里旋转/缩放；box_set 把同一盒子向上下左右和中心重复，随 sin(gTime*0.4) 改变位置和缩放；map 返回这个组合距离。 主函数沿 z 方向前进，空间用 mod(pos-2.,4.)-2. 重复成周期 cell。raymarch 中不只找命中，而是把 exp(-d*23.) 累加到 ac，因此图像是发光体积/距离场密度，而不是硬表面。

**独特亮点**

SDF box 经过旋转、重复和对称排列，可以形成复杂纹样。；mod 周期空间非常适合走廊/花纹/晶格。；距离指数累积能让硬几何变成发光体。；动画可通过改变重复单元内的 scale/offset，而不是移动相机。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#135 Bubble rings / 用 stereographic projection 渲染 4...、#873 Flying into digital tunnel / 清楚的程序化数字隧道、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 没有材质、阴影或真实表面光照。
- 结构语义抽象，主要用于纹样/视觉氛围。
- 距离估计和 alpha 不追求物理准确。

### #80 Remnant X / 带音乐的分形机械飞行场景

- 原站：https://www.shadertoy.com/view/4sjSW1
- 深读：[doc](../../../deep-generated/shaders/4sjSW1-Remnant_X.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、SDF_Raymarching、鼠标、音乐 FFT、Sound Pass 合成声音、纹理采样、Bloom_Glow
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。

**做法拆解**

Image pass 是 Mandelbox/boxplorer 风格的分形距离估计。Map 对四维点反复 clamp-fold、球形 inversion、scale + translate，得到分形距离。Scene 用距离估计 raymarch，并在命中后用 BinarySubdivision 二分细化表面，避免分形表面漏掉。 Colour 用 orbit trap 生成材质色，renderColour 计算法线、点光/太阳光、阴影和高光。Scene 同时累积 near-surface glow。相机沿 CameraPath 飞行，鼠标 x 可以 time warp。Sound pass 是完整的合成音乐：bass、kick、snare、cymbals、lead。

**独特亮点**

分形距离场命中后加二分细化，可以改善薄结构表面精度。；orbit trap 是给抽象分形上色的关键。；near-surface glow 能把密集分形从黑暗里提出来。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#713 Fractal Explorer / 太空、星云或天体视觉效果、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#103 Generators / 抽象科幻发生器场景、#10 Fractal Land / 卡通化分形飞行场景

**边界与注意**

- 细节来自分形，结构不可语义化编辑。
- 采样和后处理较重，批量渲染成本高。
- 许可证为 CC BY-NC-SA，后续用途要过滤。

### #134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染

- 原站：https://www.shadertoy.com/view/mtScRc
- 深读：[doc](../../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：5 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、抗锯齿、色调映射、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减少分形边缘锯齿。

**做法拆解**

Buffer A 负责真正渲染，Image pass 只做 FXAA。mandelBulb 是 power=8 的 Mandelbulb distance estimator，循环中把 3D 点转成球坐标，做幂变换后加回原点，同时累计导数 dr，最后返回 0.5 * log(r) * r / dr。df 把世界点乘上随时间旋转的矩阵，给分形整体做动画。 rayMarch 根据当前是在内侧还是外侧选择 dfactor，允许在分形内外边界间追踪。render 最多做 5 次 bounce：命中后计算法线、Fresnel、漫反射、反射方向、背景色和材质吸收，把玻璃状的内部反射/透射层层累积。Image pass 的 fxaa 读取 Buffer A，用 XorDev 风格 FXAA 平滑 Mandelbulb 边缘，正好对应作者说明里“修 aliasing”的目的。

**独特亮点**

Mandelbulb 的距离估计需要同步维护导数 dr，否则 raymarch 不稳定。；用 dfactor 切换内/外表面追踪，可以做出“在壳体内部穿行”的玻璃效果。；多 bounce 不必路径追踪完整物理，也能通过 Fresnel 和环境反射制造透明分形质感。；后处理 FXAA 对高频分形边缘很实用，可作为多 pass 抗锯齿模板。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#778 The cubitree / 分形方块树 raymarch、#301 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...

**边界与注意**

- 作者描述为 CC0，适合复用；但代码本身也引用了外部 FXAA 和 Mandelbulb 实现，应保留来源说明。
- 视觉成立依赖“幸运 bug”式材质和参数组合，不是严格物理玻璃。
- 默认 LOOPS 很低，细节和稳定性之间做了明显取舍。

### #159 Sphere Gears / 高度优化的球面齿轮 SDF shader

- 原站：https://www.shadertoy.com/view/tt2XzG
- 深读：[doc](../../../deep-generated/shaders/tt2XzG-Sphere_Gears.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、音频、鼠标、键盘与交互控制、解析几何求交、SDF_Raymarching、Sound Pass 合成声音、纹理采样、抗锯齿
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。

**做法拆解**

Image + Sound 两个 pass。Image 里 gear 构造单个球面齿轮：先按时间旋转局部坐标，做环形主体，再用 dents 做齿，之后用球壳切片、十字支架、中心轴和小球底座组合成完整齿轮。所有部件都是精确 SDF 或 CSG 组合，而不是普通 displacement，所以 raymarch 步长可以保持稳定。 map 的亮点是对称优化。作品视觉上有 18 个齿轮，但代码通过坐标重排、绝对值和 45 度旋转，只评估 4 个代表性齿轮，取最近距离作为结果。外层还用 bounding sphere 限制 intersect 的 raymarch 范围，避免在空背景里浪费步数。 着色部分包含法线、AO、soft shadow、金属反射、环境项和 AA/motion blur。Sound pass 用 FM base、脉冲噪声和衰减包络生成机械节奏，与齿轮运动相配。

**独特亮点**

对称场景不要逐个实例求距离，可以把空间折叠到少数代表坐标里。；齿轮齿形可先在 2D 角向分区中构造，再嵌入 3D 局部坐标。；bounding volume 可以显著减少复杂 SDF 场景的 raymarch 空步。；精确 SDF 比 displacement 更适合需要快速、稳定步进的机械造型。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#80 Remnant X / 带音乐的分形机械飞行场景、#10 Fractal Land / 卡通化分形飞行场景、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...

**边界与注意**

- 源码声明了非常严格的使用限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录其技术结构。
- 视觉强依赖作者的精细参数和对称布局，修改齿数或拓扑并不简单。
- Sound pass 与动画节奏绑定，单独复用需要重写时间结构。

### #162 Fractal Flythrough / 程序分形建筑飞行 shader

- 原站：https://www.shadertoy.com/view/4s3SRN
- 深读：[doc](../../../deep-generated/shaders/4s3SRN-Fractal_Flythrough.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、曲线_线段距离、SDF_Raymarching、Cubemap、纹理采样、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个程序分形建筑飞行 shader：它用多尺度 fract 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。

**做法拆解**

单 Image pass。map 是核心：它把空间反复 fract 到不同尺度的格子里，构造两个交织的对象族。灰色部分像 Menger/tube lattice，用 min(max(...)) 形成三轴管网；金色和木色面板则用重复的 panel 距离、strip 区域和第二层小结构组合。objID 用 step 根据 tube/panel/strip 的相对距离决定材质类型。 trace 走 92 步，步长乘以 .8，并且命中阈值随距离增大：0.001*(t*.25+1.)。这牺牲远处精度来换速度和画面稳定。反射只用 refTrace 16 步，因为反射在画面中是辅助信息。后续用 normal、AO、texture bump 和 cubemap/reflection 做金属/木材质。 相机路径不是直线，而是通过 camPath、Catmull 等函数在分形空间中穿行，因此视觉上有飞越巨大结构内部的感觉。

**独特亮点**

多个 fract(q / scale) * scale 层可以组合出不同尺度的建筑重复结构。；对象 ID 不一定要用分支，step 比较距离场也能得到材质分类。；远处命中阈值随距离放宽，是飞行类复杂场景常见的速度换质量策略。；反射 raymarch 可以显著少于主 raymarch，只要反射不是主要观察对象。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#718 HexaGold 2 / 结构清晰的六边形 SDF 隧道、#739 Britney's Spaceship / video texture 驱动的分形飞船 raymarch...、#614 Larval / KIFS 外星分形发光体

**边界与注意**

- map 为性能做了融合，逻辑可读性不如拆开的建模函数。
- 材质分类依赖全局 objID，并不适合直接改成纯函数式距离场。
- 重复结构美感强，但缺少可解释的真实建筑语义。

### #188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader

- 原站：https://www.shadertoy.com/view/7lKSWW
- 深读：[doc](../../../deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、分形_空间折叠、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

**做法拆解**

核心函数是 smoothKaleidoscope、truchet_df、plane 和 color。smoothKaleidoscope 先把二维坐标转成极坐标，通过角度折叠和 modMirror1 形成平滑径向镜像；truchet_df 在网格单元中根据 hash 选择弧线、直线或连接方式，输出距离场。 plane 会为每一层设置随机旋转、重复尺度和 kaleidoscope 参数，再计算 Truchet 距离。color 从远到近混合多层平面，并用距离场控制黑白线条、灰度填充和透明度。最终画面不是单层 tile，而是多个被折叠的 Truchet 图案叠加。

**独特亮点**

Truchet tile 适合生成“局部随机但整体连续”的路径图案。；kaleidoscope 折叠可以把普通二维图案转换成强中心构图。；多层平面混合比单层图案更有深度和复杂度。；距离场线条可同时控制描边、填充和透明边缘。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#728 Quadtree Truchet / 程序化自然地形或植被场景、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#483 It's a Question of Time / 用 Descartes configuration 生成 Ap...

**边界与注意**

- 源码声明主作品为 CC0，但包含若干来自其他作者的辅助函数并带有各自许可注释；复用时需要分别检查。
- 图案偏抽象装饰，不对应真实物体。
- 黑白灰风格很统一，若要做彩色版本需要重新设计层间配色。

### #237 Flux Core / CC0 的科幻能量核心 raymarch shader

- 原站：https://www.shadertoy.com/view/ltlSWf
- 深读：[doc](../../../deep-generated/shaders/ltlSWf-Flux_Core.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧、解析几何求交、SDF_Raymarching、Bloom_Glow、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。

**做法拆解**

核心是 DistanceToObject(p)。它先用 mapSpiralMirror 把 yz 空间改造成对数螺旋/镜像空间，并用 animStructure 在原空间和螺旋空间之间混合。之后通过外半径和内半径切出环壳，再用 fract(p)-0.5 做 3D 网格切片和三轴圆柱挖空，形成分形/机械孔洞。 距离场中还加入了伸向中心的 radial struts、随时间脉冲的 spiral glow、旋转 wobble torus 和中心发光柱。全局 glow、glow2、glow3 在距离函数中按接近程度累积，RayTrace 命中后再估算法线、环境遮蔽、太阳阴影、锈蚀噪声纹理和红蓝补光。代码还包含非实时高质量 block renderer 选项，用于截图。

**独特亮点**

对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。；在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。；三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效套路。；非实时 block renderer 适合为复杂 shader 生成高质量静帧。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#196 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#28 fractal pyramid / 短小的分形 raymarch shader、#758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader

**边界与注意**

- 源码标注 CC0。
- 距离函数有许多经验参数和全局 glow 副作用，拆解复用需要耐心整理。
- 图像高度抽象，适合作为“能量核心/隧道”素材，不适合直接表达真实机械结构。

### #301 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...

- 原站：https://www.shadertoy.com/view/tsBSWD
- 深读：[doc](../../../deep-generated/shaders/tsBSWD-Colored_lines.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、分形_空间折叠、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。

**做法拆解**

Buffer A 负责主体渲染。sd2d 对平面坐标反复做折叠、旋转、缩放和平移，p.x < 0、p.y < 0、p.x - p.y < 0 这些折叠分支同时累积 RGB 颜色计数，最后用 length(p)-RADIUS 得到距离。map 把三维点的 xz 输入这个 2D IFS，并用 p.y 作为时间/偏移参数，让图案沿高度方向变化。 主循环从绕 Y 轴旋转的相机出发做 sphere tracing，命中后按最近距离记录颜色，并用二次 march 做软阴影。Image pass 只采样 Buffer A，做一个二维卷积模糊，再用 buffer 的深度值混合清晰图和模糊图，形成 bloom 与景深。

**独特亮点**

2D IFS 不一定只当平面图案，可以作为三维距离场的一层切片来 march。；折叠分支计数可以直接变成结构颜色，比外部调色板更贴合形体。；在 buffer alpha 里保存 ray distance，后处理就能做轻量景深。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染、#778 The cubitree / 分形方块树 raymarch、#875 Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马、#564 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 静帧已经能看出结构，但动画里折叠旋转和景深变化更关键。

### #372 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体

- 原站：https://www.shadertoy.com/view/4lGyW1
- 深读：[doc](../../../deep-generated/shaders/4lGyW1-Shaderdough_fairy.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、坐标系统、时间驱动与调色、SDF_Raymarching、音乐 FFT、Bloom_Glow、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二十面体折叠和扭曲生成的霓虹抽象体。它把空间折叠到 inflated icosahedron 的对称域，按最近 face/vertex 分配光谱颜色，再围绕顶点扭曲并做循环重复，raymarch 时累积接近表面的发光颜色，形成像透明彩色橡皮泥的精灵形态。

**做法拆解**

这是单 pass raymarch/glow 作品，变体来自作者自己的 Shaderdough 系列。它使用 HG_SDF 的空间折叠工具、IQ palette、knighty 的 icosahedron folding 思路。核心几何是一个 inflated icosahedron：initIcosahedron 设置折叠平面，icosahedronIndex/icosahedronVertex 用二十面体区域决定最近顶点和 face index，pTwistIcosahedron 围绕最近顶点对空间做扭曲。 model 先旋转坐标、设定 twist center，再对二十面体做 twist 和无缝循环的 polar repetition。fInflatedIcosahedron 返回距离和由 face index 映射出的 spectrum 颜色。主循环不做传统表面命中材质，而是 raymarch 时每步根据 h 与阈值的接近程度累积 m.colour * pow(max(0, .02-h), 10)，因此产生彩色半透明壳层和霓虹 glow。

**独特亮点**

多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。；在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。；pTwistIcosahedron 这类“按最近顶点轴扭曲”很适合做有机化的几何对称体。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#175 Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader、#80 Remnant X / 带音乐的分形机械飞行场景

**边界与注意**

- 它是抽象形体，语义分类要落在“折叠对称、neon/glow、透明橡皮泥”而非具体物体。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #525 Spherical polyhedra / 球面正多面体投影 demo

- 原站：https://www.shadertoy.com/view/4dBXWD
- 深读：[doc](../../../deep-generated/shaders/4dBXWD-Spherical_polyhedra.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 教程，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、相机射线与解析几何求交、解析几何求交、Cubemap、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 dodecahedron/icosahedron/cube/octahedron 的球面 tiling。

**做法拆解**

单 Image pass。作者的核心想法是把正多面体的各个面投影到球面：不是显式构建球面网格，而是对方向向量反复旋转到某个面朝向，再用 uv = vec2(p.z,p.y)/p.x 做类似面投影。每种正多面体都有对应函数：dod、ico、octa、cub。 纹理函数 texpent、textri、textri2、texcub 分别绘制五边形、三角形、方形面内的程序线条和颜色。多面体函数在循环里旋转方向、生成 uv、采样对应纹理，并用 min 合并多个面投影，最后 1-col 得到亮线。 主函数用 ray-sphere intersection iSphere2 判断是否命中单位球。即使命中前，也按视线方向绘制背景投影；命中后同时采样球前表面和后表面，并按当前 sel 选择多面体类型混合。鼠标和时间共同旋转相机。

**独特亮点**

球面分片不一定要 mesh，可通过方向旋转加平面投影在 fragment shader 中完成。；前后球面同时采样能让透明球体出现内外层图案。；正多面体面旋转矩阵可预计算，实时 shader 里只保留少量循环。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#617 Lindenmayer Systems / 2D L-system 分形树 shader、#728 Quadtree Truchet / 程序化自然地形或植被场景、#188 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader、#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

**边界与注意**

- 注释也指出 tetrahedron 面太少会产生重变形，因此没有纳入。
- 旋转参数手工硬编码，扩展到任意球面 tiling 需要额外生成工具。

### #588 tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader

- 原站：https://www.shadertoy.com/view/tXtyW8
- 深读：[doc](../../../deep-generated/shaders/tXtyW8-tm_gyroid_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、色调映射、法线_阴影_AO、路径追踪、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个双 gyroid 周期曲面 raymarch shader。它在原点和 z+PI 两套 gyroid 中取最近层作为材质 id，叠加高频 normal bump、AO、彩色光照、一次反射和 fresnel，形成紫橙色管状空间。

**做法拆解**

单 Image pass，核心距离函数是 gyroid：dot(cos(p), sin(p.zxy)) + 1。map(p) 同时评估两套 gyroid，一套在原点，一套在 z 方向平移 PI，选择较小距离并把全局 material id m 设为 1 或 2。这样场景有两类交错的 gyroid 壳层。 raymarch 迭代最多 150 步，命中阈值 abs(d)<.001。getNormal 使用 tetrahedral 差分，getAO 沿法线采样 4 次做简易 AO。trace 支持 2 次 bounce：每次 raymarch 命中后计算 fog、法线、光照、材质色、AO，然后将射线按法线反射并用 fresnel 更新 throughput。 法线在基础差分上加了一项 pow(abs(cos(p*64)),16)*.1，制造细密 bump。光照包括主光方向、sin(sn*2) 派生的彩色项、另一方向的 diffuse、specular 和材质斑点 freck=dot(cos(p*23),vec3(1))。材质 id 1 偏蓝紫，id 2 偏棕橙，并用 freck 做点状明暗。 相机沿 z 方向随时间前进，默认会旋转视线并用 lookAt 朝向时间变化的目标；按鼠标时可手动旋转。最后做 vignette 和 gamma。

**独特亮点**

两个相位错开的 gyroid 可用同一公式加偏移实现双材质结构。；全局 material id 可在 map 中随最近距离更新，供命中后着色。；高频 cos(p*freq) 加到法线上，是廉价颗粒 bump。；少量反射 bounce 能显著增加周期曲面空间感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- map 通过全局变量记录材质，差分法线时会多次改写，复杂扩展要谨慎。
- gyroid 距离不是严格 SDF，raymarch 步进依赖参数保守。
- 场景主要靠材质和相机运动变化，几何拓扑固定。

### #691 Impossible Ring / 极简不可能环 raymarch shader

- 原站：https://www.shadertoy.com/view/WslyzX
- 深读：[doc](../../../deep-generated/shaders/WslyzX-Impossible_Ring.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_impossible_ring_raymarch）
- 技术标签：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、分形_空间折叠、法线_阴影_AO、可完整预览、多 Pass 管线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简不可能环 raymarch shader。它把空间转成柱坐标后按角度重复 8 段，再用屏幕左右半边反向旋转制造视觉错觉，最终用基础 SDF 光照渲染成紫色分段环。

**做法拆解**

单 Image pass，无外部输入。scene(p) 先根据 gl_FragCoord.x 判断当前像素在屏幕左半还是右半，得到 flip，并让时间方向也随 flip 反转。随后把点绕 yz 平面旋转 45 度，再转成近似柱坐标：a.x=length(p.xz)、a.y=p.y、a.z=atan(p.x,p.z)。 a.z 被映射到 8 个重复段，a.x 向半径 1 附近偏移，a.xy=abs(a.xy)-.25 折叠出截面。距离场取圆角盒 sdBox(a, vec3(.2,.2,.4), r) 和二维圆角矩形 sdRect(a.xy, vec2(.15), r) 的最小值，形成分段环体。 trace 是基础 sphere tracing，最多 100 步；命中后做有限差分法线、简单 fake AO、wrap diffuse 和高光。未命中则输出紫色到白色的径向背景。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

柱坐标的角度分段 fract(angle/tau*N + time) 很适合做环形重复结构。；直接读取 gl_FragCoord.x 可以做左右屏幕差异化效果，适合视觉错觉和 split-screen demo。；圆角盒和圆角矩形取最小值，可以用很少代码得到带厚度的机械段。；极简 fake AO 可以通过沿法线外推再采样 scene(h+n*A) 得到。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#180 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader、#434 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 几何错觉强依赖固定正交相机，换自由相机会暴露结构本身。
- 没有阴影、材质系统或多 pass，适合学习构型，不适合作为完整场景模板。
- 源码中未看到明确授权，复用前需要回查页面和作者信息；页面描述提到受 Matt Taylor 作品启发。

### #950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/ldl3zr
- 深读：[doc](../../../deep-generated/shaders/ldl3zr-M_bius_balls.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

Möbius balls 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、postprocess / screen filter。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 ao、dualmoebius、f、getcolor、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：260 - GLSL 字节数：6623 - 主要函数名：ao, dualmoebius, f, getcolor, mainImage, moebius, r, rp, sinv, smax, smin, somestep, sphere, spheres, textureAVG, textureBlured - bufferReads: 0 - textureSamples: 3 - loops: 4 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 15 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>2:texture /media/a/92d7758c402f092701…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#953 More Fractal Ropes / 分形结构或迭代形体效果、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-ldl3zr-M_bius_balls/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 ao、dualmoebius、f、getcolor、mainImage、moebius 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

- 原站：https://www.shadertoy.com/view/ttscWn
- 深读：[doc](../../../deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、抗锯齿、分形_空间折叠、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 z 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。

**做法拆解**

单 Image pass。主循环把屏幕点映射到复平面，做标准 z = z*z + c Mandelbrot 迭代，同时维护导数 dz = 2*z*dz + 1。当 dot(z,z) 超出阈值时记录 bailout iteration，用迭代层数、导数长度和距离估计计算边缘羽化、层深和明暗。 装饰图案来自迭代后的 z 坐标：代码把它缩放、旋转、取 mod 重复，再用圆形距离和方格边界生成点阵/网格 pattern。相邻 bailout 层用奇偶方向切换颜色和图案正反，最后叠加假反射高光、深色边缘、雾化和暗角，让分形层看起来像有厚度的饰面。

**独特亮点**

Mandelbrot/Julia 不只能按迭代次数上色，也可以把最终 z 当作 pattern UV。；同步计算导数可以提供距离估计，让边界羽化和图案抗锯齿更稳定。；bailout 层的奇偶切换可用于交替图案方向、颜色和明暗。；“分形结构 + 重复圆点/格线”是生成复杂装饰纹样的高性价比组合。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#617 Lindenmayer Systems / 2D L-system 分形树 shader、#695 Rhodium Fractalscape / 分形结构或迭代形体效果、#709 Mandelbrot - smooth / 分形结构或迭代形体效果、#103 Generators / 抽象科幻发生器场景

**边界与注意**

- 画面依赖固定 zoom/中心点和时间旋转，不是通用 Mandelbrot 浏览器。
- 装饰光泽是美术假象，不是物理材质。
- 如果用于训练 AI 技能，应归入“分形装饰/复平面迭代/图案映射”，而不是普通距离场场景。

### #175 Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader

- 原站：https://www.shadertoy.com/view/NlsXDH
- 深读：[doc](../../../deep-generated/shaders/NlsXDH-Exit_the_Matrix.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、Bloom_Glow、分形_空间折叠、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Matrix 风格的 KIFS 体积空间 shader。背景通过路径局部坐标、镜像折叠和旋转生成绿色电路分形，中央放置一个旋转透明立方体；raymarch 过程中持续累积绿色/橙色 glow，而不是只在命中表面时着色。

**做法拆解**

单 Image pass。path 定义相机穿过空间的轨迹。de 中先构造一个旋转透明盒 b，然后把空间减去路径偏移，做镜像折叠和多次旋转：p=abs(p)-1 重复 5 次，得到 KIFS 风格的电路/建筑结构。盒子和分形距离取 min，并用 boxhit 标记命中的是中央盒还是背景结构。 march 不只是找表面，它沿 raymarch 过程持续累积 glow。每一步计算 fractal(p.xy)+fractal(p.xz)+fractal(p.yz)，把二维电路线条投射到不同平面；如果当前接近 box，则用橙色通道累计，否则用绿色通道累计。噪声扰动距离让画面更闪烁。

**独特亮点**

KIFS 折叠结构很适合做数字空间、城市内部和电路通道。；用 boxhit 这类标记区分特殊主体和背景分形，可以在同一次 march 中累计不同颜色。；glow 可以在每个步进点累积，形成体积代码流，而不必真实命中表面。；路径函数让分形空间有“正在逃离/穿越”的叙事感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#372 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体、#103 Generators / 抽象科幻发生器场景、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#614 Larval / KIFS 外星分形发光体

**边界与注意**

- 结构主要是视觉分形，不包含真实 Matrix 字符或数据语义。
- 颜色和主题高度绑定，改成其他风格需要重调 fractal 累积与 palette。
- 没有单独的透明材质模型，中央盒更像发光体积线框。

### #180 Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader

- 原站：https://www.shadertoy.com/view/XlfBR7
- 深读：[doc](../../../deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。

**做法拆解**

单 Image pass。map 是整个建筑空间的 SDF。它先把坐标通过 displaceLoop 变成环形/甜甜圈空间，再用 sdCylinder 做地面和墙体。amod、repeat 和 indexY 把墙面分割成楼层和径向单元，形成规则建筑网格。 窗户由 windowCross 和 window 构成：先在局部平面内重复十字窗框，再用外框/内框差集形成窗户边界。boxes 生成格子内的小立方体房间或窗内物件。整体通过黑白材质、阴影和高对比后处理变成漫画版建筑空间。

**独特亮点**

displaceLoop 可把直线建筑网格弯成环形/管状建筑空间。；角向重复 amod 适合做圆柱、拱廊、环形楼层等结构。；窗户可以由十字框和外框差集构成，再在网格里重复。；黑白高对比材质能把复杂 SDF 建筑变成漫画/版画风格。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#691 Impossible Ring / 极简不可能环 raymarch shader、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 主要服务固定的漫画式空间错觉，不是物理建筑结构。
- 高对比会牺牲部分细节层次，但这是风格的一部分。
- 作品名是致敬特定漫画家风格，整理时应保留来源语境。

### #281 Liberation of the True Self / 反射式分形结构 raymarch shader

- 原站：https://www.shadertoy.com/view/tlGfzd
- 深读：[doc](../../../deep-generated/shaders/tlGfzd-Liberation_of_the_True_Self.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、路径追踪
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个反射式分形结构 raymarch shader。它把多轮折叠分形核与球体、轴向管线和连杆 SDF 组合起来，射线进入负距离区域时反射继续前进，从而生成带霓虹边缘和发光核心的抽象自我释放装置。

**做法拆解**

de 是距离估计函数。它先随时间旋转空间，然后对 p 做多轮 abs(p)*1.3-.5 折叠和 45 度旋转，得到中心分形核 fra。随后又用一组沿 x/y/z 方向的 tube、sphere 和杆状距离构造外部结构，并把 fra 与这些结构取 min。objcol 会根据命中位置或是否命中分形核改变颜色依据。 march 不只是普通步进。每步用 de(p) 估计距离，并加入 hash 抖动；当距离变成负值时，代码计算法线并反射射线，让光线在结构内部/表面发生反弹。颜色在 march 中按距离、反射和对象颜色累积，因此截图会出现霓虹球、杆件和中心核心一起发光的复杂体积感。

**独特亮点**

折叠分形核可与显式 SDF 基元混合，得到既有有机细节又有机械结构的形体。；march 时对负距离命中做反射，可以制造类似多次反弹/内部折射的视觉。；随机抖动距离步长能产生颗粒感，也能打散硬边。；objcol 这种全局材质标记在短代码里很实用，但后续维护性较弱。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#614 Larval / KIFS 外星分形发光体、#438 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...、#80 Remnant X / 带音乐的分形机械飞行场景、#103 Generators / 抽象科幻发生器场景

**边界与注意**

- 源码中未看到明确许可声明。
- 画面语义抽象，应归为 reflective fractal object / neon SDF assembly。
- 本地截图噪声较多，若要做视觉库缩略图可另取更长时间累积或更稳定帧。

### #287 Apollian with a twist / CC0 的 2D Apollonian 分形发光图

- 原站：https://www.shadertoy.com/view/Wl3fzM
- 深读：[doc](../../../deep-generated/shaders/Wl3fzM-Apollian_with_a_twist.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Bloom_Glow、色调映射、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

**做法拆解**

apollian(vec4 p,s) 是核心：它在 7 次循环中把四维点折回 [-1,1] 区间，再按 k=s/dot(p,p) 做反演缩放，最后用 abs(p.y)/scale 得到距离。weird 把二维屏幕点扩展为 4D，加入时间变化 offset，并在不同平面上旋转，再调用 apollian。df 只是缩放包装。 color 把这个 2D 距离场当作平面上的发光线条来渲染。它设置两个虚拟光源，估算平面交点和影子距离，用 HSV 随半径变化调色，并对距离场边缘做指数 glow。postProcess 加 gamma、对比、饱和度和 vignette。

**独特亮点**

2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。；距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。；HSV 以半径驱动，适合圆环/星图类分形。；通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#728 Quadtree Truchet / 程序化自然地形或植被场景、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#483 It's a Question of Time / 用 Descartes configuration 生成 Ap...、#614 Larval / KIFS 外星分形发光体

**边界与注意**

- 源码标注 CC0。
- 这是 2D 分形可视化，不是三维 Apollonian raymarch。
- 标题里 Apollian 应视作 Apollonian 相关拼写变体保留。

### #318 Monster / 受限授权的有机分形角色/雕塑 shader

- 原站：https://www.shadertoy.com/view/4sX3R2
- 深读：[doc](../../../deep-generated/shaders/4sX3R2-Monster.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、Cubemap、Blur_Gaussian_Bokeh、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。

**做法拆解**

map 是核心：它把点反复取绝对值、乘旋转/缩放矩阵 mm，循环 22 次，同时记录 orbit trap 值 m 和一个材质辅助量 h。最终距离是 (length(p)-0.25)/k，因此主体来自折叠迭代产生的分形/有机形状。intersect 做 100 步 raymarch，calcNormal 用差分法线，calcAO 用随机半球附近采样近似环境遮蔽。 材质部分根据 orbit trap 和 h 混合象牙/金色条带。光照不靠点光源，而是从 cubemap 随机采样 32 个方向做 diffuse，再用 reflect 采 cubemap 做强 specular。时间轴会修改矩阵、相机和目标点，让形体慢慢变形/旋转。

**独特亮点**

orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。；cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。；变形矩阵随时间变化时，分形形体能产生“活体雕塑”式动画。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#845 Rotating Structure / 高质量 distance field 空间变形样本、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#636 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#669 Menger Sponge Variation / 木纹化的 Menger 分形走廊

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖 cubemap 环境。

### #357 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化

- 原站：https://www.shadertoy.com/view/Wl2Gz1
- 深读：[doc](../../../deep-generated/shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、鼠标、纹理采样、抗锯齿、分形_空间折叠、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。

**做法拆解**

mandelEscapeIters 执行标准 Z = Z^2 + C 迭代，并记录逃逸步数。额外的两个 orbit trap 分别是绕 orbitCenter1 半径约 1.0 的圆环，以及绕 orbitCenter2 半径约 0.2 的圆环。当轨道点第一次接近这些 trap 时，函数记录当时的迭代数 cycleLength1/2。 主函数选定 Mandelbrot 的观察中心和范围，做 2x2 AA。基础颜色来自逃逸步数归一化后的蓝色调；如果某个像素的轨道碰到第一个 trap，就叠加灰白周期亮度；如果碰到第二个 trap，就把周期数除以采样数后送入 HSV，产生彩色弧线。鼠标可以移动 orbit trap 的偏移。

**独特亮点**

orbit trap 不只可用于贴图式调色，也可以记录首次命中迭代数来显示周期信息。；多个 trap 使用不同颜色映射，可以把同一 fractal 的轨道结构分层显示。；小 AA 对细线 fractal 很重要，否则 trap 线条容易闪烁或断裂。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#372 Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#203 Undulating Urchin / 彩色极坐标管束 shader、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...

**边界与注意**

- 视觉主要服务数学结构展示，场景性和材质性较弱。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #455 Warp speed / 极简的 warp speed shader

- 原站：https://www.shadertoy.com/view/Msl3WH
- 深读：[doc](../../../deep-generated/shaders/Msl3WH-Warp_speed.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制、音乐 FFT、视频输入、Blur_Gaussian_Bokeh、Domain Warping、分形_空间折叠
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个极简的 warp speed shader。它沿屏幕射线采样重复空间，在每个采样点运行多次 Kali fractal fold，把折叠后的长度当作星云密度累积，再用 RGB 偏置和时间旋转制造高速穿越星场的错觉。

**做法拆解**

单 Image pass，代码很短。uv 是以屏幕中心归一化的视线，时间驱动横向偏移和一个二维旋转矩阵。外层循环 r < 100 沿着 s 从近到远累计样本，点位置为 init + s * vec3(uv, 0.143)，其中 init.z 随时间推进并对 p.z 做 mod(p.z, 2.0)，制造穿越重复体积的感觉。 内层循环 10 次执行 Kali-style fold：p = abs(p * 2.04) / dot(p, p) - 0.75。每个距离样本用 length(p*p) 贡献到亮度 v，并乘以 smoothstep(0.0, 0.5, 0.9 - s) 控制远处衰减。颜色累积时对 RGB 加不同偏置，得到紫色和青色的 warp streak。

**独特亮点**

Kali fold 可以用很少代码生成高密度星云/隧道纹理。；p.z = mod(p.z, period) 是制作无限前进感的简单方法。；外层 ray accumulation 加内层 fractal fold，适合做 space tunnel 但代码量很小。；颜色偏置可以直接放在累积项里，不必先生成灰度再调色。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#521 Path to the colorful infinity / 极简分形层叠飞行 shader、#200 Circuits / 短小的 2D 分形线路 shader、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#387 Ethereal / 短代码的体积分形渲染

**边界与注意**

- 没有真实相机速度、星体尺度或物理运动模糊。
- 内层 10 次折叠乘外层 100 次采样，短代码不等于低成本。
- 视觉高度依赖固定参数 2.04、0.75 和 RGB 偏置，改动容易失去结构。

### #521 Path to the colorful infinity / 极简分形层叠飞行 shader

- 原站：https://www.shadertoy.com/view/WtjyzR
- 深读：[doc](../../../deep-generated/shaders/WtjyzR-Path_to_the_colorful_infinity.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、星空、星云、行星与宇宙尺度、SDF_Raymarching、色调映射、分形_空间折叠、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个缩放层按时间推进叠加，形成通向无限的彩色路径。

**做法拆解**

单 Image pass，代码很短。tex(vec3 p) 把输入点扩展为 vec4 o，其中 w 受时间正弦影响；dec 是随时间轻微变化的 4D 偏移。循环 ITER=23 次执行 o.xzyw = abs(o/dot(o,o)-dec)，这是典型的反演/折叠分形迭代，输出 o 的 xyz 作为颜色信号。 主函数把屏幕坐标归一化后循环 NUM_LAYERS=16 层。每层的深度 d=fract(i+t) 随时间推进，scale 从 5 到 0.5 变化，fade 用 d*smoothstep(1,.9,d) 控制层出现/消失。每层调用 tex(vec3(uv*s,i*4.))，把不同 z 切片叠到同一画面，最后按层数平均、偏紫色放大、平方根 gamma。

**独特亮点**

低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。；abs(p/dot(p,p)-offset) 这种反演折叠能用很短代码产生丰富分形纹理。；分层时用 fract(i+t) 控制深度循环，可以自然实现首尾连续推进。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#455 Warp speed / 极简的 warp speed shader、#387 Ethereal / 短代码的体积分形渲染、#241 Simplicity / 极简分形场 shader、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader

**边界与注意**

- 没有明确几何深度和遮挡，画面更接近抽象分形贴片。
- 参数很少，风格调整主要靠迭代偏移和色彩缩放。

### #758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法

- 原站：https://www.shadertoy.com/view/csjGDD
- 深读：[doc](../../../deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

[Inércia 2022] Energetic Flyby 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 coso、de、fractal、lookat、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：137 - GLSL 字节数：3282 - 主要函数名：coso, de, fractal, lookat, mainImage, march, path, rot - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 coso、de、fractal、lookat、mainImage、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#28 fractal pyramid / 短小的分形 raymarch shader、#259 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000137-csjGDD-_In_rcia_2022_Energetic_Flyby/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 coso、de、fractal、lookat、mainImage、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #818 Iterations - trigonometric / Iterations - trigonometric 相关的程...

- 原站：https://www.shadertoy.com/view/Mdl3RH
- 深读：[doc](../../../deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Iterations - trigonometric 是一个Iterations - trigonometric 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 iterate、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：101 - GLSL 字节数：3086 - 主要函数名：iterate, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 iterate、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#910 Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果、#828 String theory / 分形结构或迭代形体效果、#728 Quadtree Truchet / 程序化自然地形或植被场景、#617 Lindenmayer Systems / 2D L-system 分形树 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000129-Mdl3RH-Iterations_-_trigonometric/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 iterate、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #857 Server Room / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/MdySzc
- 深读：[doc](../../../deep-generated/shaders/MdySzc-Server_Room.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Server Room 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、Voronoi / cellular。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 ao、camera、hash、mainImage、map 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：171 - GLSL 字节数：3434 - 主要函数名：ao, camera, hash, mainImage, map, march, material, noise, normal, path, voronoi - bufferReads: 0 - textureSamples: 0 - loops: 7 - noiseMentions: 10 - raymarchMentions: 2 - sdfMentions: 9 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 ao、camera、hash、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#66 Taste of Noise 7 / 有机噪声形态实验、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-MdySzc-Server_Room/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 ao、camera、hash、mainImage、map、march 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #880 fractal pulse / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/MlsfR4
- 深读：[doc](../../../deep-generated/shaders/MlsfR4-fractal_pulse.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input buffer 1；预览 完整可预览

**为什么读它**

fractal pulse 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcAO、calcNormal、camera、fractal、length6 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：159 - GLSL 字节数：3655 - 主要函数名：calcAO, calcNormal, camera, fractal, length6, mainImage, map, march, pR, render - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 8 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、camera、fractal、length6、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#845 Rotating Structure / 高质量 distance field 空间变形样本、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-MlsfR4-fractal_pulse/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、calcNormal、camera、fractal、length6、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #893 kaleidoscopic iterative function / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/MdKyRw
- 深读：[doc](../../../deep-generated/shaders/MdKyRw-kaleidoscopic_iterative_function.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、路径追踪、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

kaleidoscopic iterative function 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、path tracing / ray tracing。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 dive、mainImage、map、norm 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing。 - GLSL 行数：60 - GLSL 字节数：1551 - 主要函数名：dive, mainImage, map, norm - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 8 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 dive、mainImage、map、norm 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/解析几何求交；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#846 Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim...、#698 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#570 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-MdKyRw-kaleidoscopic_iterative_function/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 dive、mainImage、map、norm 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #908 Ancient Temple / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/4lX3Rj
- 深读：[doc](../../../deep-generated/shaders/4lX3Rj-Ancient_Temple.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Ancient Temple 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcAO、de、kset、light、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：187 - GLSL 字节数：4430 - 主要函数名：calcAO, de, kset, light, mainImage, normal, raymarch, shadow, smin - bufferReads: 0 - textureSamples: 1 - loops: 5 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 2 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、de、kset、light、mainImage、normal 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#893 kaleidoscopic iterative function / 分形结构或迭代形体效果、#845 Rotating Structure / 高质量 distance field 空间变形样本、#880 fractal pulse / 分形结构或迭代形体效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-4lX3Rj-Ancient_Temple/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcAO、de、kset、light、mainImage、normal 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #953 More Fractal Ropes / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/7sscW4
- 深读：[doc](../../../deep-generated/shaders/7sscW4-More_Fractal_Ropes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、音乐 FFT、视频输入、Bloom_Glow
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

More Fractal Ropes 是一个分形结构或迭代形体效果。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、postprocess / screen filter。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 GetDist、GetNormal、GetRayDir、RayMarch、Rot 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 image + common，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：162 - GLSL 字节数：4918 - 主要函数名：GetDist, GetNormal, GetRayDir, RayMarch, Rot, h21, mainImage, mlength, pal, thc, ths - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png | 0:4dfGRr | | Common | common | common.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 Get…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#950 Möbius balls / Möbius balls 是一个以程序几何为核心的三维 shader、#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 GetDist、GetNormal、GetRayDir、RayMarch、Rot、h21 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #103 Generators / 抽象科幻发生器场景

- 原站：https://www.shadertoy.com/view/Xtf3Rn
- 深读：[doc](../../../deep-generated/shaders/Xtf3Rn-Generators.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、Bloom_Glow、CRT_Glitch_扫描线、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。

**做法拆解**

单 Image pass 的 raymarch 场景。path 定义相机和发光球沿时间移动的路径，de 是主距离估计函数：先把 xz 坐标周期折叠，再对 p 做多次 abs 折叠、反演缩放和旋转，得到重复的细长分形支架；同时用上下平面限制空间。hid 用来区分地板/结构/特殊表面，供光照阶段选择材质。 raymarch 还混入一个解析求交的微小球体。球体会 wobble，并在命中时反射射线；未命中但接近时贡献 glow。距离场命中后，normal 差分估算法线，calcAO 做环境遮蔽，shadow 可做硬阴影或用 AO 近似软阴影。light 将能量色、地板色、分形纹理和 specular 混合。最后 mainImage 加上畸变、雨噪声、扫描线和 vignette 后处理。

**独特亮点**

折叠分形距离场适合快速生成复杂机械/外星结构。；小型解析球体可以和距离场混合，用来做高亮反射焦点。；glow 可在 raymarch 循环里按“接近距离场但未命中”的程度积累。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#778 The cubitree / 分形方块树 raymarch、#80 Remnant X / 带音乐的分形机械飞行场景、#614 Larval / KIFS 外星分形发光体、#134 Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染

**边界与注意**

- 场景语义是抽象的，代码没有独立的“发电机部件”建模。
- 后处理风格较强，截图中的扫描线和暗角会影响几何细节判断。
- 参数高度耦合，适合学习分形空间塑形，不适合直接改成真实机械模型。

### #135 Bubble rings / 用 stereographic projection 渲染 4...

- 原站：https://www.shadertoy.com/view/WdB3Dw
- 深读：[doc](../../../deep-generated/shaders/WdB3Dw-Bubble_rings.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、火焰、极光、闪电、等离子与能量线、解析几何求交、SDF_Raymarching、Bloom_Glow、可完整预览、多 Pass 管线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 stereographic projection 渲染 4D Clifford torus 的泡泡环 shader。它把 3D raymarch 点反投影到 4D，旋转后计算 Clifford torus 距离，再与球形边界平滑相交，配合光谱调色和 glow 形成彩虹透明环面。

**做法拆解**

单 Image pass，核心是“Clifford torus intersected with a sphere”。inverseStereographic 把 3D 点映射到 4D 超球坐标，并返回缩放因子 k。fTorus 在 4D 中比较 xy 与 zw 两组长度，得到 Clifford torus 的距离感；fixDistance 用 stereographic 缩放因子修正距离，使 4D 投影后的 raymarch 步长更可用。 map 先把 3D 点投影到 4D，随时间旋转 p4.zy 与 p4.xw 两个 4D 平面，再对 torus 距离取绝对值变成厚壁结构，最后用 smooth max 与 3D 球相交/裁切。主循环故意用较低步数穿过模型并累积 glow，形成透明、雾化、泡泡般的视觉。

**独特亮点**

4D 几何可以通过 inverse stereographic projection 映射到 3D raymarch 空间。；投影后的距离要用投影缩放因子修正，否则步长和厚度会失真。；厚壁 torus + 球形裁切能做出非常“泡泡”的拓扑形状。；低步数累积雾/光晕有时比精确命中更适合透明抽象物体。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#873 Flying into digital tunnel / 清楚的程序化数字隧道、#53 Octagrams / 短小的 octagram/arabesque 风格 rayma...、#789 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#103 Generators / 抽象科幻发生器场景

**边界与注意**

- 数学结构比较强，普通 SDF 学习者需要先理解 stereographic projection 和 4D torus。
- 视觉是抽象拓扑泡泡，不对应真实液体泡环模拟。
- 代码没有多 pass 降噪，边缘和内部 glow 的平衡依赖固定参数。

### #200 Circuits / 短小的 2D 分形线路 shader

- 原站：https://www.shadertoy.com/view/XlX3Rj
- 深读：[doc](../../../deep-generated/shaders/XlX3Rj-Circuits.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧、音乐 FFT、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、分形_空间折叠
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。

**做法拆解**

这是一个很短的 2D 分形。formula 对二维点做 9 次迭代：z = abs(z) / clamp(dot(z,z), .1, .5) - c 会把空间反复翻折、反演和偏移。每次迭代都记录到线条距离 ot、圆环距离 ot2 和最小迭代层 minit，随后根据这些距离累积 shape 和 color。 mainImage 先把屏幕坐标映射到一个球面/广角表面，再做旋转、平移和缩放。为了抗锯齿和景深质感，它对同一像素做 36 次小偏移采样。颜色来自纹理和音乐通道，圆形节点会随音频加强，最终形成像线路板又像分形仪式图案的 2D 效果。

**独特亮点**

abs(z)/dot(z,z)-c 一类反演迭代很适合生成电路/符号感图案。；同时记录线距离和圆距离，可以把“线路”和“节点”分开着色。；2D 图案投到球面坐标后，能立刻获得镜头纵深感。；小型分形也可以用多采样获得柔和景深。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#455 Warp speed / 极简的 warp speed shader、#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#131 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader、#617 Lindenmayer Systems / 2D L-system 分形树 shader

**边界与注意**

- 源码标注 MIT License，复用相对宽松但仍应保留许可信息。
- 图案是抽象线路感，不对应真实 PCB 拓扑。
- 音频通道会影响亮度，本地无音乐时动态表现不完整。

### #203 Undulating Urchin / 彩色极坐标管束 shader

- 原站：https://www.shadertoy.com/view/332XWd
- 深读：[doc](../../../deep-generated/shaders/332XWd-Undulating_Urchin.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、坐标系统、时间驱动与调色、SDF_Raymarching、Cubemap、鼠标、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。

**做法拆解**

核心 map(vec3 u, float v) 把 u.xy 转成极坐标：角度和半径成为管束排列的基础。循环中按半径层 y 进行量化，给每层加入随时间变化的角向偏移和 z 波，再用 max(length(p.xy), -p.z - z*A) 这类距离构造许多沿径向/螺旋排列的管状刺。 mainImage 从远处相机发射射线，用户鼠标控制视角；raymarch 命中后根据迭代距离、法线或局部参数着色。颜色宏 H(a) 用余弦相位生成彩虹 hue，配合强高光和阴影，让几何像发光的有机刺阵。它不是真实海胆模型，而是极坐标管束分形。

**独特亮点**

极坐标变换非常适合做放射状刺、花瓣、海胆和烟花结构。；半径层量化加角向旋转，可以制造螺旋排列而不需要实例数组。；余弦调色宏适合给周期结构快速生成连续彩虹色。；鼠标视角对高密度径向图案很有价值，可以检查中心和边缘结构。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#506 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#191 fractal trees gif / 绿色有机分形树 shader、#444 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 作品是抽象有机形态，不是生物学准确的海胆。
- 高饱和颜色和密集高光容易在截图中压缩细节。
- 几何控制来自少数宏和硬编码参数，局部编辑能力有限。

### #241 Simplicity / 极简分形场 shader

- 原站：https://www.shadertoy.com/view/lslGWr
- 深读：[doc](../../../deep-generated/shaders/lslGWr-Simplicity.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、分形_空间折叠、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。

**做法拆解**

核心 field(p) 来自 fractalforums 的简单分形公式。它在 32 次循环里反复做 p = abs(p) / dot(p,p) + offset，也就是绝对值折叠加球面反演，再用当前半径平方 mag 与上一次 prev 的差值做指数权重累积。半径变化越接近某种稳定/周期状态，亮度贡献越强。 mainImage 只把屏幕坐标放进一个固定 3D 切片，并加一点慢速时间偏移；颜色由场值 t 的不同幂映射到 RGB：红通道用 t^3，绿通道用 t^2，蓝通道用 t，所以亮处偏金白，暗处偏蓝。边缘 vignette 让画面集中在中心区域。

**独特亮点**

abs(p)/dot(p,p)+offset 是少量代码生成复杂分形云纹的高性价比公式。；用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。；RGB 使用不同幂次映射，可以用一个标量场得到自然的热光色。；微小时间偏移足够让静态分形产生缓慢漂移。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#387 Ethereal / 短代码的体积分形渲染、#521 Path to the colorful infinity / 极简分形层叠飞行 shader、#191 fractal trees gif / 绿色有机分形树 shader、#455 Warp speed / 极简的 warp speed shader

**边界与注意**

- 未在源码中看到明确许可声明。
- 这是单个 3D 切片/场可视化，不是真正体积 raymarch。
- 语义偏抽象，适合做能量云、宇宙雾和背景纹理。

### #282 The Inversion Machine / 带程序化声音的空间反演机器 shader

- 原站：https://www.shadertoy.com/view/4dsGD7
- 深读：[doc](../../../deep-generated/shaders/4dsGD7-The_Inversion_Machine.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Sound Pass 合成声音、Bloom_Glow、CRT_Glitch_扫描线、分形_空间折叠
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个带程序化声音的空间反演机器 shader。它用 p/dot(p,p) 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。

**做法拆解**

de 直接体现标题里的 inversion。它先计算 dotp=dot(p,p)，再做 p = p/dotp*scale，把空间按半径平方反演，然后对坐标加时间相位并取 sin。距离由 length(p.yz)-width、length(p.xz)-width、length(p.xy)-width 和 length(p*p*p)-width*.3 的 min 组成，形成三轴管状/环状结构。 raymarch 只 march 到较短距离，但会累积 st += max(0., .04-d) 作为靠近结构的发光/雾量。背景、随机闪烁、扫描线和开场淡入都在同一函数里完成。Sound pass 也用一个小型“fractal sound”循环生成噪声、脉冲和启动声，说明它是音画一体的机器片段。

**独特亮点**

空间反演加三轴管距离能用很少代码制造深层机械隧道。；靠近距离场时累积一个 glow 标量，可以让非命中区域也有体积亮度。；随机扫描线和开场淡入适合强化复古机器感。；声音 pass 可复用同一分形/随机思想，让视觉主题和音色一致。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#131 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader、#455 Warp speed / 极简的 warp speed shader、#80 Remnant X / 带音乐的分形机械飞行场景、#28 fractal pyramid / 短小的分形 raymarch shader

**边界与注意**

- 源码中未看到明确许可声明。
- 黑白扫描线是风格选择，不代表材质真实。
- 分类时应标为 inversion fractal / industrial tunnel / shader sound。

### #66 Taste of Noise 7 / 有机噪声形态实验

- 原站：https://www.shadertoy.com/view/NddSWs
- 深读：[doc](../../../deep-generated/shaders/NddSWs-Taste_of_Noise_7.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、多 Pass 管线
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。

**做法拆解**

Image pass 只负责显示 Buffer A。Common 放 hash、平滑最小值和旋转矩阵。真正内容在 Buffer A。 map(vec3 p) 先做 5 单位网格重复，再用 cell 的 hash 给每个格子不同相位。循环里反复对 p.xz 折叠、平移、旋转，用球体距离和平滑混合积累出一个 kaleidoscopic SDF。material 全局变量随局部形状更新，最后用 IQ cosine palette 按 material 和位置染色。主函数只走 30 步 raymarch，并用每像素 white noise 做 dithering，避免带状硬边。

**独特亮点**

对 SDF 空间做重复和折叠，可以快速生成“自然但非具体”的有机花纹。；用全局 material 记录距离场内部状态，可把几何生成过程转化成颜色。；少步数 raymarch 加随机距离扰动，能让复杂纹理更柔和。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#728 Quadtree Truchet / 程序化自然地形或植被场景、#857 Server Room / 分形结构或迭代形体效果、#617 Lindenmayer Systems / 2D L-system 分形树 shader

**边界与注意**

- 语义非常抽象，难以从代码直接映射到明确物体。
- 图案依赖随机和折叠参数，改动小参数会大幅改变视觉。
- 适合作为风格/纹理样本，不适合作为可控场景样本。

### #79 Phantom Star for CineShader / IFS box 体积幻影 shader

- 原站：https://www.shadertoy.com/view/ttKGDt
- 深读：[doc](../../../deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Blur_Gaussian_Bokeh、分形_空间折叠、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。

**做法拆解**

单 Image pass。ifsBox 对空间反复 abs(p)-1.0 并旋转，得到 IFS box 分形。pmod 对 xy 做极角重复，map 再对 x/y/z 做周期 mod，所以结构既有环形对称，也沿 z 方向重复。 主循环不是传统表面 raymarch，而是 Phantom Mode：每步取 dist = max(abs(map(pos)), 0.02)，用 exp(-dist*3.0) 积累体积亮度。特定距离周期内 acc2 加强，最后形成发亮星形和雾化晶体。

**独特亮点**

abs(map) 累积适合做“发光体积”，不用停在表面。；极角重复 pmod 可以快速做星形/万花筒对称。；IFS box 是生成晶体状抽象结构的高性价比模块。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#80 Remnant X / 带音乐的分形机械飞行场景、#281 Liberation of the True Self / 反射式分形结构 raymarch shader、#103 Generators / 抽象科幻发生器场景

**边界与注意**

- 几何语义抽象，不适合直接标注成具体物体。
- 画面主要靠高曝光体积累积，细节不易精确控制。
- CineShader 模板类 shader 应与普通 Shadertoy 输入差异分开记录。

### #131 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader

- 原站：https://www.shadertoy.com/view/WfcGWj
- 深读：[doc](../../../deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。

**做法拆解**

Image + Sound。描述里标明 CC0。Image pass 很短，是一种代码高尔夫式 raymarch：核心 g/gyroid 距离函数用三角函数组合出周期性孔洞曲面，主循环沿视线前进，把坐标随深度扭转、重复、缩放，并在 y 方向做镜像来得到地面/反射感。 画面色彩来自距离场、步进累积、深度雾和几组暖色/冷色混合，亮点和高光主要由接近曲面时的距离响应产生。Sound pass 同样很短，用紧凑的 harmonic/节拍表达式生成伴随音轨，因此这个作品本质上是一个完整的 audiovis shader。

**独特亮点**

Gyroid 距离函数可以用很少代码生成丰富的洞穴/隧道截面。；沿深度旋转或扭曲采样坐标，可以让静态周期结构产生前进感。；将 y 方向镜像为“反射地面”，是低成本增强空间感的办法。；CC0 描述让它更适合作为可公开复用的技法样本。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#455 Warp speed / 极简的 warp speed shader、#758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法、#200 Circuits / 短小的 2D 分形线路 shader

**边界与注意**

- 代码极度压缩，可读性弱，适合学习效果构造，不适合直接当工程模块。
- 几何是抽象 gyroid 曲面，不对应真实洞穴模型。
- Sound pass 在当前报告中只做代码级理解，没有导出音频文件或做完整听感验证。

### #191 fractal trees gif / 绿色有机分形树 shader

- 原站：https://www.shadertoy.com/view/llXfRr
- 深读：[doc](../../../deep-generated/shaders/llXfRr-fractal_trees_gif.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、云、雾、烟与体积积分、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个绿色有机分形树 shader。它用空间折叠和重复生成枝叶状距离场，再根据距离引入旋转变化，使分形结构在动画中形成层级错动；raymarch 和体积累积把它渲染成亮白天空下的植物云。

**做法拆解**

单 Image pass。fractal(vec3 p) 是核心空间变换函数，通过重复、折叠、缩放和旋转把坐标送入分形结构。map 把分形结果转成距离/密度，march 做主要 raymarch，vmarch 用于体积或发光式累积，calcNormal 提供表面法线。 作者说明里的关键点是“根据到摄像机的距离旋转分形”。这让不同深度的结构产生类似 GIF 循环的运动差异：近处和远处枝条并不是整体刚性旋转，而是在空间层级上发生不同相位的变化。camera 函数固定了观察路径，让分形树像被镜头穿过或从内部观察。

**独特亮点**

植物/树冠感可以来自分形折叠，不一定需要枝干模型。；按距离调制旋转或相位，能让分形动画更有空间层次。；体积累积可把硬 SDF 结构软化成雾状有机体。；高亮天空背景能帮助复杂绿色结构读出轮廓。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#582 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#203 Undulating Urchin / 彩色极坐标管束 shader、#481 Angels / 用重复折叠 SDF 制作的群体飞翔场景、#674 Root Sanctum / 沿弯曲路径飞行的分形根系洞穴

**边界与注意**

- 它是抽象植物质感，不是可控树种生成器。
- 亮部容易过曝，本地截图中天空细节基本丢失。
- 分形参数强耦合，微调可能导致结构完全变形。

### #259 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

- 原站：https://www.shadertoy.com/view/33cGDj
- 深读：[doc](../../../deep-generated/shaders/33cGDj-Clearly_a_bug.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Bloom_Glow、分形_空间折叠、Hash_随机、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

**做法拆解**

源码本身把它称为 “Happy Accident”。主循环把屏幕像素转换成 3D 射线，用 z += .6*d 按距离推进。每一步里，p.xy 先用一个依赖时间和深度的 mat2(cos(...)) 旋转，接着又使用一个作者承认来自错误矩阵计算的变换。这一处“错误”让空间折叠出更复杂的卷曲图案。 之后 p = abs(fract(p)-.5) 做无限重复，距离场把一个圆柱距离 length(p.xy)-.125 和两片近似平面/盒面组合起来。颜色来自位置、相位和空间扭曲的正弦调色，再按 1/d 累积近表面亮度。最后 tanh(o/2e4) 做 HDR 压缩，所以中心很亮但不会直接炸白。

**独特亮点**

有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。；fract 重复加 abs 折叠是短代码生成无限结构的高效组合。；亮度按距离倒数累积，再用 tanh 压缩，适合做发光体和体积感隧道。；在射线初值加入小随机量可以减轻 banding。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#28 fractal pyramid / 短小的分形 raymarch shader、#758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法

**边界与注意**

- 源码标注 CC0。
- 作者注释是教学式说明，但效果本身缺少明确具象语义。
- 适合归入 accidental abstract raymarch / glowing tunnel，而不是具体物体建模。

### #387 Ethereal / 短代码的体积分形渲染

- 原站：https://www.shadertoy.com/view/ltB3DG
- 深读：[doc](../../../deep-generated/shaders/ltB3DG-Ethereal.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧、解析几何求交、鼠标、纹理采样、分形_空间折叠、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短代码的体积分形渲染。它用 kaliset 迭代生成密度，把许多球形切片沿视线累积，并通过时间/鼠标旋转获得柔和漂浮的星云质感。

**做法拆解**

单 Image pass，代码只有 45 行，但信息密度高。kset 对三维点做 20 次迭代折叠/归一化，生成 kaliset 分形密度；sphere 给 2D 切片做 raytraced sphere 约束；mainImage 再从 20 到 50 做体积步进，沿旋转后的坐标累计颜色。 输入纹理只采样一次，主要作为细节/扰动辅助。鼠标和时间控制旋转，使体积切片在二维屏幕上有连续的空间运动。

**独特亮点**

Kaliset 迭代适合快速生成细碎、星尘状的体积纹理。；用球形切片限制体积范围，可以避免整屏均匀噪声。；低步数体积渲染应优先调曝光和衰减，保持云雾透明层次。；短 shader 可先保留迭代公式，再把相机和调色拆出来便于教学。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#241 Simplicity / 极简分形场 shader、#455 Warp speed / 极简的 warp speed shader、#521 Path to the colorful infinity / 极简分形层叠飞行 shader、#191 fractal trees gif / 绿色有机分形树 shader

**边界与注意**

- 结构可控性弱，很难指定具体形状。
- 体积细节依赖迭代参数，微小参数变化会导致整体风格突变。
- 截图只能表达静帧云雾，无法完整呈现鼠标旋转带来的空间感。

### #910 Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/4t3SzN
- 深读：[doc](../../../deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、分形_空间折叠、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Iterations - inversion 2 是一个Iterations - inversion 2 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、shape 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading。 - GLSL 行数：86 - GLSL 字节数：2904 - 主要函数名：mainImage, shape - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、shape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#818 Iterations - trigonometric / Iterations - trigonometric 相关的程...、#728 Quadtree Truchet / 程序化自然地形或植被场景、#617 Lindenmayer Systems / 2D L-system 分形树 shader、#828 String theory / 分形结构或迭代形体效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-4t3SzN-Iterations_-_inversion_2/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、shape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #939 Mycorrhizae [294] / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/33VGzW
- 深读：[doc](../../../deep-generated/shaders/33VGzW-Mycorrhizae_294_.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Mycorrhizae [294] 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、temporal feedback / accumulation、audio / sound reactive。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。 - GLSL 行数：38 - GLSL 字节数：1273 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 4 - raymarchMentions: 2 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用上一帧 buffer 做时间积累、反馈或稳定采样。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#915 HardSurface Sphere [2] / 以程序几何为核心的三维 shader、#857 Server Room / 分形结构或迭代形体效果、#691 Impossible Ring / 极简不可能环 raymarch shader、#455 Warp speed / 极简的 warp speed shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-33VGzW-Mycorrhizae_294_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #10 Fractal Land / 卡通化分形飞行场景

- 原站：https://www.shadertoy.com/view/XsBXWt
- 深读：[doc](../../../deep-generated/shaders/XsBXWt-Fractal_Land.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1，sound 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。

**做法拆解**

Image + Sound pass，输入包括 music 和 texture。源码注释称它原本是 “Fractal Cartoon / DE edge detection”。核心结构： - formula / de 生成 Amazing Surface 一类的分形距离估计。 - raymarch 沿相机路径穿过分形世界。 - normal 同时用于法线和边缘检测，画面用深色边线强调卡通感。 - nyan 采样纹理贴出 Nyan Cat，并叠加 rainbow 尾迹。 - mainSound 生成/处理音频，画面中太阳大小会响应音乐纹理。

**独特亮点**

分形距离估计不一定要走暗黑金属风，也可以用高饱和色和边缘线做卡通。；normal 差异可以兼作边缘检测。；2D sprite/纹理可以直接叠进 3D raymarch 场景，形成混合媒体效果。；音频输入可驱动局部参数，而不是整屏频谱可视化。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#728 Quadtree Truchet / 程序化自然地形或植被场景、#80 Remnant X / 带音乐的分形机械飞行场景、#713 Fractal Explorer / 太空、星云或天体视觉效果、#695 Rhodium Fractalscape / 分形结构或迭代形体效果

**边界与注意**

- 有音乐和纹理依赖，离线复现要保证资源完整。
- Nyan Cat 是外部文化符号/纹理，数据库用途要单独标注。
- 画面强风格化，不适合归为自然地形。

### #64 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader

- 原站：https://www.shadertoy.com/view/llVXRd
- 深读：[doc](../../../deep-generated/shaders/llVXRd-Geodesic_tiling.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度、SDF_Raymarching、鼠标、抗锯齿、Bloom_Glow、分形_空间折叠、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。

**做法拆解**

单 Image pass，核心是二十面体域折叠。initIcosahedron 建立折叠平面，pModIcosahedron/faceToSphere 把空间点映射到二十面体面片，再投影回球面。随后在每个面内做三角/六边形 tile，构造 Model，用 SDF raymarch 命中球面上的边线和面片。 map 先做模型旋转，再调用 geodesicModel。doLighting 负责漫反射、背光、菲涅尔和 glow。相机可自动转动，也保留鼠标控制宏。

**独特亮点**

球面图案不一定用经纬度 UV，二十面体折叠能显著减少极点畸变。；把铺砖算法放在局部面片，再投影到球面，适合护盾、星球分区、球形 UI。；Model 结构同时保存距离、颜色、glow，便于复杂 SDF 着色。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#617 Lindenmayer Systems / 2D L-system 分形树 shader、#132 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#664 Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹、#432 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...

**边界与注意**

- 算法概念门槛较高，学习时要把“二十面体折叠”和“局部 tile”分开看。
- 它强调网格美术效果，不是严格拓扑建模。
- 近距离观察时边线厚度和抗锯齿仍依赖 raymarch 参数。

### #828 String theory / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/XdSSz1
- 深读：[doc](../../../deep-generated/shaders/XdSSz1-String_theory.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

String theory 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 f、mainImage、mm2 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：fractal-iteration: fractal iteration / folding。 - GLSL 行数：49 - GLSL 字节数：1348 - 主要函数名：f, mainImage, mm2 - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 f、mainImage、mm2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；空间重复、镜像、折叠与分形距离估计：学习少量公式如何通过坐标变换放大成复杂结构。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/分形_空间折叠

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#818 Iterations - trigonometric / Iterations - trigonometric 相关的程...、#200 Circuits / 短小的 2D 分形线路 shader、#910 Iterations - inversion 2 / Iterations - inversion 2 相关的程序视觉效果、#939 Mycorrhizae [294] / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000128-XdSSz1-String_theory/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 f、mainImage、mm2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #28 fractal pyramid / 短小的分形 raymarch shader

- 原站：https://www.shadertoy.com/view/tsXBzS
- 深读：[doc](../../../deep-generated/shaders/tsXBzS-fractal_pyramid.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计
- 难度与角色：3 / 核心，优先级 82
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Bloom_Glow、分形_空间折叠、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。

**做法拆解**

单 Image pass，无外部输入，源码非常短。map 是核心：在 8 次循环中持续旋转 p.xz、p.xy，再对 p.xz 取绝对值并减去 0.5。这个“旋转 + 折叠 + 平移”的空间折叠会把一个简单距离估计复制成对称的分形碎片。 rm 做 64 步 raymarch，但它不是只在命中处着色。每一步都会按 palette(length(p)*0.1)/(400*d) 累积颜色，距离越近发光越强；最后 alpha 也来自 1/(d*100)。所以截图中的紫蓝光晕是沿射线积分出来的，不是后期 bloom。

**独特亮点**

abs 折叠空间可以用很少代码制造镜像重复结构。；把 raymarch 每步的距离反比累加到颜色里，可以得到自然 glow。；调色板用位置长度驱动，能让近似单一结构产生渐变层次。；相机绕原点旋转比移动物体更省事，适合抽象分形展示。

**学习动作**

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

**对照阅读**

#282 The Inversion Machine / 带程序化声音的空间反演机器 shader、#237 Flux Core / CC0 的科幻能量核心 raymarch shader、#614 Larval / KIFS 外星分形发光体、#758 [Inércia 2022] Energetic Flyby / 程序视觉效果与 shader 技法

**边界与注意**

- 距离估计并不严格，视觉目标是发光形态而不是精确几何。
- 没有材质、阴影、法线或真实表面光照。
- 结构较单一，主要依赖折叠参数和颜色来变化。
