# 5.2 IFS、KIFS 与固定轮数仿射折叠

[返回教学手册目录](../说明.md)

所属阶段：05 空间折叠与分形距离估计

理解重复 abs/sort/scale/translate 形成的自相似结构。

## 学习定位

### 要掌握的概念

- IFS、KIFS 与固定轮数仿射折叠
- 理解重复 abs/sort/scale/translate 形成的自相似结构。

### 练习目标

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_timeline_intro） | Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demosc… | [doc](../../../01-深读源文档/逐篇分析/7lcczj-_4k_Fantasy_Escape.md) |
| #445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_kifs_fractalscape） | Rhodium Fractalscape 是一个 4k intro 移植的 KIFS 水晶分形场景。Buffer A 用 kifs 折叠和 map 构造晶体距离场，castRayx、refr、体积雾和色散折射生成蓝紫色晶体空间；Image… | [doc](../../../01-深读源文档/逐篇分析/ltKGzc-Rhodium_Fractalscape.md) |
| #477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。 | [doc](../../../01-深读源文档/逐篇分析/Mdf3z7-Menger_Journey.md) |
| #695 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。 | [doc](../../../01-深读源文档/逐篇分析/tsBSWD-Colored_lines.md) |
| #235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道 | 已深读，已有二次复查记录（reviewed_visual_and_code_livecoded_fractal_flythrough_deep） | [Inércia 2022] Energetic Flyby 是一个 livecoded 分形飞行隧道。它沿 path(t) 搭建相机和弯曲管道，用多次 abs 折叠制造对称细节，再把局部球壳/支架结构放在相机前方；raymarch 过程… | [doc](../../../01-深读源文档/逐篇分析/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| #491 kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_kifs_axis_rotation_fold_deep） | 一个极简 KIFS 分形 raymarch shader。它对空间点做 13 次时间变化的三轴旋转和 xz 镜像折叠，逐步缩小折叠尺度，再用折叠空间中的球距离生成黑色岩块状分形；固定步数 dive 找主命中和光线遮挡，中心差分求法线，最终… | [doc](../../../01-深读源文档/逐篇分析/MdKyRw-kaleidoscopic_iterative_function.md) |
| #539 fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch | 已深读，已有二次复查记录（reviewed_visual_and_code_kifs_fractal_pulse_ao_deep） | fractal pulse 是一个灰度 KIFS/Julia 风格分形 raymarch。它用 28 次 abs 折叠、缩放偏移和双平面动画旋转生成有机团块，再用六次范数塑造硬瓣状细节；渲染层几乎只靠 AO 和深度衰减读出孔洞结构。它的学… | [doc](../../../01-深读源文档/逐篇分析/MlsfR4-fractal_pulse.md) |
| #823 Full Spectrum Cyber / 赛博蜂巢隧道 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。 | [doc](../../../01-深读源文档/逐篇分析/XcXXzS-Full_Spectrum_Cyber.md) |

### 横向比较顺序

- 空间折叠与分形距离估计：9 个。先读 #174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader、#491 kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader、#906 Circuits / 短小的 2D 分形线路 shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- SDF 表面查询与光线步进：3 个。先读 #823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#695 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...、#445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 性能预算、短代码与 Demoscene：1 个。先读 #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

本章学习目标：理解重复 abs/sort/scale/translate 形成的自相似结构。

## 本章技术分布

- Shader 数量：13
- 难度范围：2-5
- 角色结构：案例 5，核心 5，参考 2，进阶 1
- 预览能力：完整可预览 13
- 整理质量：初次深读 13，二次复查 13，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 5 |
| 景深、CoC、Bokeh 与镜头采样 | 2 |
| 镜像、极坐标折叠与万花筒对称 | 2 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| 纹理坐标、过滤、LOD 与重采样 | 2 |
| 线段、Bezier、曲线距离与描边 | 2 |
| 性能预算、压缩表达与 Demoscene | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 轨道陷阱、迭代统计与分形材质 | 1 |
| 厚度、背光与次表面散射近似 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间折叠与分形距离估计（9）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、镜像、极坐标折叠与万花筒对称、闪电、极光、霓虹与发光能量线。 本章目标仍然是：理解重复 abs/sort/scale/translate 形成的自相似结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader | 2 | 案例 | 坐标反演能快速制造流体、木纹、旋涡、地貌切片类纹理。；迭代里的颜色累积比最终一次调色更容易出现丰富层次。；用 atan + radius 改角度，可以把普通反演变成螺旋反演。；2… |
| #491 kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader | 3 | 核心 | KIFS 可从“旋转 + abs 折叠 + 平移 + 缩放”四步理解。；折叠空间中的简单球体会映射成复杂原空间形体。；固定步数 march 可用于短代码 demo，但要知道它牺牲… |
| #906 Circuits / 短小的 2D 分形线路 shader | 3 | 案例 | abs(z)/dot(z,z)-c 一类反演迭代很适合生成电路/符号感图案。；同时记录线距离和圆距离，可以把“线路”和“节点”分开着色。；2D 图案投到球面坐标后，能立刻获得镜头… |
| #707 fractal pyramid / 短小的分形 raymarch shader | 3 | 核心 | abs 折叠空间可以用很少代码制造镜像重复结构。；把 raymarch 每步的距离反比累加到颜色里，可以得到自然 glow。；调色板用位置长度驱动，能让近似单一结构产生渐变层次。… |
| #539 fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch | 3 | 案例 | 有机分形不一定需要彩色材质，AO 本身就能展示结构。；lengthN 范数是改变分形“软硬度”的有效旋钮。；分形动画可作用在迭代旋转相位，而不是只缩放最终模型。；低步数 raym… |
| #714 Phantom Star for CineShader / IFS box 体积幻影 shader | 4 | 进阶 | abs(map) 累积适合做“发光体积”，不用停在表面。；极角重复 pmod 可以快速做星形/万花筒对称。；IFS box 是生成晶体状抽象结构的高性价比模块。 |

### SDF 表面查询与光线步进（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 景深、CoC、Bokeh 与镜头采样、扭曲、弯曲、位移与非严格距离场、包围代理、分层查询与混合加速。 本章目标仍然是：理解重复 abs/sort/scale/translate 形成的自相似结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #823 Full Spectrum Cyber / 赛博蜂巢隧道 shader | 4 | 核心 | 六边形管道可通过“路径局部坐标 + hex distance”快速构建。；球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。；一次反射 march 足以给镜面物体和通… |
| #695 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 4 | 核心 | 2D IFS 不一定只当平面图案，可以作为三维距离场的一层切片来 march。；折叠分支计数可以直接变成结构颜色，比外部调色板更贴合形体。；在 buffer alpha 里保存 … |
| #445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景 | 5 | 参考 | kifs() 折叠函数可以作为高密度晶体空间的紧凑距离场入口。；把主渲染 pass 的 alpha 写成 DOF 半径，后处理 pass 就能按景深强度采样。；refr() 用三… |

## 案例详解

### #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader

- 原站：https://www.shadertoy.com/view/7lcczj
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lcczj-_4k_Fantasy_Escape.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_timeline_intro）
- 技术标签：字形寻址、位图数据与 Shader 排版、性能预算、压缩表达与 Demoscene、CRT、Glitch、像素化与显示设备模拟、Cubemap、视频、体纹理与外部数据解码、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 demoscene 时间轴 shader，外部 musicstream 主要用于原始 Shadertoy/音乐同步环境；源码没有采样音频通道，本地缺少 SoundCloud 可解码音频不影响画面按 iTime 推进。 关键路径： - Letters[] 和 String6() 用整数 bit mask 编码 3x5 像素字体，最多一次打印 6 个字符。 - Pal[16] 是 Pico-8 调色板，intro、outro 和 palette quantization 都围绕它组织。 - time/beat/beatid/mesureid 把整段 intro 拆成音乐小节和节拍状态，控制文本、wave、glitch、几何转场。 - map() 是压缩的 SDF 几何：前段是 start box，后段用 KIFS 风格的 abs(p)-... 迭代盒子和少量圆环。 - cam() 用时间和小节随机数旋转相机。 - mainImage() 先构造低分辨率 fuv 像素空间，再进行 raymarch、背景、palette quantization、intro/outro 字幕和 letterbox。 这个样本更适合归为 4k intro / timeline composition：它不是单一静态效果，而是把文本模式、Pico-8 调色、SDF 几何和音乐节拍组织成完整演出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image …

**独特亮点**

字体可压成整数 bit mask，适合小体积 shader 或 intro 风格 UI。；先在低分辨率 fuv 空间构图，再按需要切回连续 uv，可以快速获得复古像素控制感。；用 beatid / mesureid 分段比到处写裸 iTime 更容易维护演出时间轴。；Palette quantization 可以把任意连续颜色压回固定调色板，形成统一风格。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#906 Circuits / 短小的 2D 分形线路 shader

**边界与注意**

- SoundCloud musicstream 没有本地音频镜像，但源码未采样该通道；当前预览能按时间推进画面，不能验证原曲同步。
- 截图只覆盖 intro 文本阶段，未抽取中后段几何和 outro 画面。
- 4k intro 代码为压缩/竞赛导向，可读性不适合直接作为普通工程模板。

### #445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景

- 原站：https://www.shadertoy.com/view/ltKGzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltKGzc-Rhodium_Fractalscape.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kifs_fractalscape）
- 技术标签：光学界面、折射、Fresnel 与全反射、实体玻璃、内部追踪、Beer 吸收与色散、景深、CoC、Bokeh 与镜头采样、Shaping、阈值、Mask 与图层混合、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，image 1；input buffer 1，musicstream 1；预览 完整可预览

**为什么读它**

Rhodium Fractalscape 是一个 4k intro 移植的 KIFS 水晶分形场景。Buffer A 用 kifs 折叠和 map 构造晶体距离场，castRayx、refr、体积雾和色散折射生成蓝紫色晶体空间；Image pass 再用 80 次旋转采样做 DOF 和开合遮罩。metadata 带 musicstream，但本地 GLSL 没有采样该通道，画面核心不依赖音频。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：266 - GLSL 字节数：6916 - 主要函数名：calcNormal, castRayx, dof, kifs, mainImage, map, noise, pR, refr, softshadow - bufferReads: 0 - textureSamples: 1 - loops: 6 - noiseMentions: 5 - raymarchMentions: 0 - sdfMentions: 11 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | …

**独特亮点**

kifs() 折叠函数可以作为高密度晶体空间的紧凑距离场入口。；把主渲染 pass 的 alpha 写成 DOF 半径，后处理 pass 就能按景深强度采样。；refr() 用三通道略不同折射制造色散，比完整光谱追踪便宜很多。；体积雾和 DOF 一起用，能隐藏短代码分形的局部粗糙并强化镜头感。；metadata 中的 musicstream 不参与视觉，复用时应把它从渲染依赖中剥离。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#695 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader

**边界与注意**

- 这条记录已完成源码主路径复核，仍需要补多时间点截图来覆盖 4k intro 的节奏变化。
- 如果后续用于 shader 生成参考，应优先复用 kifs()、refr() 和 Image pass 的 dof()，不要把 SoundCloud 输入当作渲染依赖。
- 预览支持： musicstream 缺失只影响原页面配乐，不阻断静态画面学习。

### #477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader

- 原站：https://www.shadertoy.com/view/Mdf3z7
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdf3z7-Menger_Journey.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、Sphere Tracing、命中条件与法线估计、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。

**做法拆解**

### 当前代码阅读 核心是 DE 距离估计函数。它先用 abs(1.0 - mod(z, 2.0)) 把 3D 空间折叠成无限平铺，再进行 7 次左右的 KIFS/Menger 迭代，把坐标折叠、缩放和重新排序，得到无限细分的建筑化几何。rayMarch 用这个距离估计前进，并加入随机 jitter 减少 banding。 着色相对朴素：getNormal 用有限差分估算法线，getColor 返回白色，getLight 使用两组方向光，AO 则从 raymarch 步数和命中距离推导。镜头 camPos 随时间沿 x 方向推进，所以作品像一次穿越分形城市的飞行。 ### 教学拆解建议 - 可补 Menger/KIFS 迭代流程图：tile fold -> abs fold -> sort/swap -> scale/translate。 - 适合录制短飞行视频，静态图不足以体现 journey。 - 前端源码重点跳转 DE()、rayMarch()、相机 camPos。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。 学习要点： - 这篇是 Menger/KIFS 分形空间折叠核心案例：复杂建筑感来自…

**独特亮点**

Menger 类场景的复杂度主要来自折叠和迭代，不需要资产。；对非严格 signed distance 的分形，可以在求法线时稍微 backstep。；用随机初始步长 jitter 可以缓解分形 marching 的层带。；单色材质配强结构阴影，足以表现高复杂分形。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#906 Circuits / 短小的 2D 分形线路 shader、#707 fractal pyramid / 短小的分形 raymarch shader

**边界与注意**

- 几何不可局部编辑，改变参数会整体改变分形结构。
- getColor 基本是白色，材质表达弱于几何表达。
- 视觉依赖飞行镜头，静态截图会丢失“旅程”的时间感。

### #695 Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s...

- 原站：https://www.shadertoy.com/view/tsBSWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsBSWD-Colored_lines.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。

**做法拆解**

### 当前代码阅读 Buffer A 负责主体渲染。sd2d 对平面坐标反复做折叠、旋转、缩放和平移，p.x < 0、p.y < 0、p.x - p.y < 0 这些折叠分支同时累积 RGB 颜色计数，最后用 length(p)-RADIUS 得到距离。map 把三维点的 xz 输入这个 2D IFS，并用 p.y 作为时间/偏移参数，让图案沿高度方向变化。 主循环从绕 Y 轴旋转的相机出发做 sphere tracing，命中后按最近距离记录颜色，并用二次 march 做软阴影。Image pass 只采样 Buffer A，做一个二维卷积模糊，再用 buffer 的深度值混合清晰图和模糊图，形成 bloom 与景深。 ### 教学拆解建议 - 教学书中与 Apollian with a twist 对照：2D 距离场可做平面发光，也可嵌入 3D raymarch。 - 可补 alpha 存深度后做 DOF 的简图。 - 前端标签建议补 2d-ifs-in-3d、fold-count-coloring、buffer-depth-dof、bloom-postprocess。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊…

**独特亮点**

2D IFS 不一定只当平面图案，可以作为三维距离场的一层切片来 march。；折叠分支计数可以直接变成结构颜色，比外部调色板更贴合形体。；在 buffer alpha 里保存 ray distance，后处理就能做轻量景深。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#707 fractal pyramid / 短小的分形 raymarch shader、#174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 静帧已经能看出结构，但动画里折叠旋转和景深变化更关键。

### #235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道

- 原站：https://www.shadertoy.com/view/csjGDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/csjGDD-_In_rcia_2022_Energetic_Flyby.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_livecoded_fractal_flythrough_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、性能预算、压缩表达与 Demoscene、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

[Inércia 2022] Energetic Flyby 是一个 livecoded 分形飞行隧道。它沿 path(t) 搭建相机和弯曲管道，用多次 abs 折叠制造对称细节，再把局部球壳/支架结构放在相机前方；raymarch 过程中还会做一次条件反射，并按距离场近似累积紫红辉光。它的学习价值在于展示短代码如何把“路径相机、折叠空间、SDF 合并、反射和 glow”压成一个高能 demoscene 画面。

**做法拆解**

### 当前代码阅读 这是 single image pass，没有外部纹理输入。代码量很短，但函数分工明确：path 定义相机飞行轨迹，de 定义主距离场，coso 定义局部球壳/支架结构，fractal 给背景和表面提供彩色分形纹理，march 负责 raymarch、一次反射和辉光累积。 - GLSL 行数：137 - GLSL 字节数：3282 - 主要函数名：coso, de, fractal, lookat, mainImage, march, path, rot - 关键技术：路径相机、raymarching、空间折叠、管道距离场、局部球壳 SDF、一次反射、距离场辉光累积、方向分形背景 ### 路径相机和飞行空间 path(t) 返回一条随 z 前进的弯曲轨迹：x/y 做正弦摆动，z 直接等于时间参数。mainImage 把相机放在 path(time) 上，并用 path(time + .5) - from 得到前视方向。画面中的“飞行感”主要来自这个沿 z 轴推进的路径，而不是物体自身大量移动。 de(p) 中先执行 p.xy -= path(p.z).xy，把世界空间相对于路径中心线弯曲。这样管道始终围绕路径展开，观众会感觉自己在一条弯曲能量隧道里穿行。 ### 折叠管道距离场 路径对齐后，代码用 p.xy *= rot(p.z + time*.5) 让截面沿 z 和时间旋转，再用 p.xy *= 1.3 - s*s*.7 做周期性收缩。随后连续 6 次 p = abs(p) - .4，把空间折叠成重复对称结构。 管道主体是： - tub = -length(p.xy) + .45 + ...…

**独特亮点**

飞行隧道先写路径相机，再让距离场跟随路径，比直接移动一堆物体更稳定。；abs 折叠适合 livecoding：代码短、细节密度高、视觉反馈强。；一次条件反射能显著增加材质复杂度，但性能和调试成本仍可控。；距离场 marching 中的中间量可以用来做辉光权重。；方向角 atan(dir.x, dir.y) 很适合作为背景/环境分形的坐标。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#707 fractal pyramid / 短小的分形 raymarch shader、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#906 Circuits / 短小的 2D 分形线路 shader

**边界与注意**

- 距离场不是严格物理或可编辑建模，很多参数是 livecoding 手感调出来的。
- hit、br、tub 等全局状态耦合较强，改动局部函数容易影响反射和辉光。
- 反射只有一次，且没有能量守恒；它服务于画面冲击力，不适合当真实镜面参考。

### #491 kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader

- 原站：https://www.shadertoy.com/view/MdKyRw
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdKyRw-kaleidoscopic_iterative_function.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kifs_axis_rotation_fold_deep）
- 技术标签：镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 KIFS 分形 raymarch shader。它对空间点做 13 次时间变化的三轴旋转和 xz 镜像折叠，逐步缩小折叠尺度，再用折叠空间中的球距离生成黑色岩块状分形；固定步数 dive 找主命中和光线遮挡，中心差分求法线，最终用蓝灰色和硬阴影表现表面。 在学习地图里，它是“KIFS 最小骨架”的案例。它说明复杂分形表面可以由重复的 rotate、abs、translate、scale 组合得到。

**做法拆解**

### 当前代码阅读 map(vec3 p) 先加入一个发光球和远处平面/边界： light 既是可见小球，也参与后续照明。随后是 KIFS 循环： m/n/nn 是三个随时间变化的 2D 旋转矩阵，分别作用在 xy、yz、zx 平面。每轮旋转后对 xz 做镜像折叠并减去尺度 t，空间被不断折回、收缩和复制。最终的 length(p)-1.4*t 是折叠空间中的球距离，映回原空间后就成为复杂分形表面。 dive(vec3 p, vec3 d) 是非常短的 sphere tracing： 它没有显式命中判断，而是固定 20 步后返回位置。主函数先从相机 r 沿视线 dive 到表面，再从表面朝光源 dive 一次： 如果 bounce 最后没有进入光球附近，就认为被遮挡： 法线 norm 是三轴中心差分。颜色很简单：基础蓝灰色，根据法线和光方向做一次明暗，再用上面的二次 dive 做硬阴影。 ### 教学拆解 建议按五步读： 1. 先读三组旋转矩阵 m/n/nn，理解时间如何改变折叠方向。 2. 再读 t*=0.66，理解每轮结构尺度在缩小。 3. 再读 p.xz=abs(p.xz)-t，这是 KIFS 镜像复制的核心。 4. 再读 length(p)-1.4*t，理解最终仍然是一个球距离。 5. 最后读第二次 dive，理解它如何近似光线遮挡。 练习时可以把循环次数改成 1、3、6、13，对比分形层级；也可以固定 m/n/nn 不随时间动，观察结构稳定后的形状。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组…

**独特亮点**

KIFS 可从“旋转 + abs 折叠 + 平移 + 缩放”四步理解。；折叠空间中的简单球体会映射成复杂原空间形体。；固定步数 march 可用于短代码 demo，但要知道它牺牲了精确命中控制。；二次 march 到光源是一种低成本阴影判断。；时间改变折叠矩阵能让分形形体缓慢呼吸。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#707 fractal pyramid / 短小的分形 raymarch shader、#714 Phantom Star for CineShader / IFS box 体积幻影 shader、#174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader

**边界与注意**

- dive 没有命中阈值和 max distance，准确性不如标准 raymarch。
- 材质非常简单，缺少 AO、反射、纹理或 tone mapping。
- KIFS 参数高度耦合，小改动可能导致形体消失或过密。

### #539 fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch

- 原站：https://www.shadertoy.com/view/MlsfR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlsfR4-fractal_pulse.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kifs_fractal_pulse_ao_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input buffer 1；预览 完整可预览

**为什么读它**

fractal pulse 是一个灰度 KIFS/Julia 风格分形 raymarch。它用 28 次 abs 折叠、缩放偏移和双平面动画旋转生成有机团块，再用六次范数塑造硬瓣状细节；渲染层几乎只靠 AO 和深度衰减读出孔洞结构。它的学习价值在于展示分形 shader 可以先把形体复杂度做到极高，再用极简灰度渲染保持视觉清晰。

**做法拆解**

### 当前代码阅读 这是 single image pass。pass metadata 里有一个 previz buffer 输入，但源码没有采样纹理；实际画面由纯 GLSL 分形距离场生成。 - GLSL 行数：159 - GLSL 字节数：3655 - 主要函数名：calcAO, calcNormal, camera, fractal, length6, mainImage, map, march, pR, render - 关键技术：raymarching、KIFS/Julia-style folding、animated rotations、sixth-power norm、ambient occlusion grayscale shading、FOV pulse ### 分形迭代 fractal(p) 是核心。它先保存 len = length(p)，再交换坐标 p = p.yxz，然后进入 28 次循环： - p = abs(p)：把空间折到正象限，制造镜像对称。 - p = p*scale + juliaOffset：做 Julia/KIFS 风格缩放和平移。 - pR(p.xz, ...) 和 pR(p.yz, ...)：在两个平面中旋转。 - l = length6(p)：用六次范数估计当前形体尺度。 最终返回： - l * pow(scale, -iterations) - .25 这是一种距离估计近似，把反复放大的空间重新按 scale^-iterations 缩回可 march 的距离量。 ### length6 的作用 length6 先把 p 连续乘方到六次，再开六次方。它不是普通欧…

**独特亮点**

有机分形不一定需要彩色材质，AO 本身就能展示结构。；lengthN 范数是改变分形“软硬度”的有效旋钮。；分形动画可作用在迭代旋转相位，而不是只缩放最终模型。；低步数 raymarch 适合配合强 AO，省掉昂贵阴影和材质。；FOV 轻微脉动能强化呼吸感，但不会破坏模型结构。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader

**边界与注意**

- 距离估计是近似的，复杂折叠处可能有步进误差。
- 材质几乎只有 AO，缺少真实光向、阴影和颜色层。
- 参数缺少语义命名，改形体需要理解分形迭代而不是调 primitive。

### #823 Full Spectrum Cyber / 赛博蜂巢隧道 shader

- 原站：https://www.shadertoy.com/view/XcXXzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XcXXzS-Full_Spectrum_Cyber.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、材质载荷、对象装配与复杂 Map 查询、纹理坐标、过滤、LOD 与重采样、包围代理、分层查询与混合加速、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。

**做法拆解**

### 当前代码阅读 单 Image pass。path 定义飞行路径，de 是距离估计器。它先把点减去路径偏移，得到沿隧道前进的局部坐标；hexagon 和 hex 构造墙面的六边形图案，tcol 与 hexpos 记录当前六边形细节颜色/强度。 中心几何是一个被球面映射的多面体结构。icosahedronVerts 找到最接近的二十面体面和顶点，然后在每个三角面内连接六个三分点，形成球面上的六边形线框。march 先 raymarch 主体，再对命中法线做反射继续 march 一次，反射路径里叠加 KIFS 式折叠纹理和闪烁线条，生成玻璃/镜面通道效果。 ### 教学拆解建议 - 教学书中可和 Hexagons - distance、Digital Brain、Warped Grid 组成科幻图案/通道专题。 - 可补“hit record 设计”建议，把全局变量改成结构体。 - 前端标签建议增加 cyber-tunnel、icosahedron-lines、single-bounce-reflection。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科…

**独特亮点**

六边形管道可通过“路径局部坐标 + hex distance”快速构建。；球面上的多边形线框可以先找到最近多面体面，再在该面内构造边线。；一次反射 march 足以给镜面物体和通道增加深度。；记录 hexpos、hitbol、tcol 这类全局命中信息，可以在 shading 中区分墙面和中心物体。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#906 Circuits / 短小的 2D 分形线路 shader、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#707 fractal pyramid / 短小的分形 raymarch shader

**边界与注意**

- 代码大量依赖全局临时变量，纯函数化和模块化难度较高。
- 视觉是强风格化赛博空间，不是物理准确的材质/照明。
- 粉紫色调和反射结构绑定很紧，换主题需要重调整体 palette。

### #906 Circuits / 短小的 2D 分形线路 shader

- 原站：https://www.shadertoy.com/view/XlX3Rj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlX3Rj-Circuits.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、线段、Bezier、曲线距离与描边、轨道陷阱、迭代统计与分形材质、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。

**做法拆解**

### 当前代码阅读 这是一个很短的 2D 分形。formula 对二维点做 9 次迭代：z = abs(z) / clamp(dot(z,z), .1, .5) - c 会把空间反复翻折、反演和偏移。每次迭代都记录到线条距离 ot、圆环距离 ot2 和最小迭代层 minit，随后根据这些距离累积 shape 和 color。 mainImage 先把屏幕坐标映射到一个球面/广角表面，再做旋转、平移和缩放。为了抗锯齿和景深质感，它对同一像素做 36 次小偏移采样。颜色来自纹理和音乐通道，圆形节点会随音频加强，最终形成像线路板又像分形仪式图案的 2D 效果。 ### 教学拆解建议 - 可补一张流程图：屏幕坐标 -> 球面投影 -> 反演迭代 -> 线距离/圆距离 -> 颜色与音频调制。 - 教学书中适合与 Voronoise、2D signed distance functions 一起放在“2D 距离思维”章节。 - 如果做网页示例，可提供无音频 fallback，让圆形节点使用时间脉冲替代音乐通道。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。 学习要点： - form…

**独特亮点**

abs(z)/dot(z,z)-c 一类反演迭代很适合生成电路/符号感图案。；同时记录线距离和圆距离，可以把“线路”和“节点”分开着色。；2D 图案投到球面坐标后，能立刻获得镜头纵深感。；小型分形也可以用多采样获得柔和景深。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader、#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader

**边界与注意**

- 源码标注 MIT License，复用相对宽松但仍应保留许可信息。
- 图案是抽象线路感，不对应真实 PCB 拓扑。
- 音频通道会影响亮度，本地无音乐时动态表现不完整。

### #174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader

- 原站：https://www.shadertoy.com/view/4t3SzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t3SzN-Iterations_-_inversion_2.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_spiral_inversion_iteration_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Iterations - inversion 2 是一个纯 2D 螺旋反演迭代 shader。它对输入点连续执行 48 个移动中心的螺旋反演，每次迭代都在颜色里留下距离衰减痕迹，最后再用亮度梯度做伪法线和暖色光照。它的核心学习价值是：复杂抽象纹理可以来自坐标映射本身，而不是噪声、贴图或模拟。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。源码包含作者的严格权利声明，适合作为教育分析和链接引用，不适合直接复用、托管或训练用途。 - GLSL 行数：86 - GLSL 字节数：2904 - 主要函数名：shape, mainImage - 关键技术：2D iterative map、spiral inversion、多中心变换、基于亮度梯度的伪法线、AA、暗角 ### 48 次螺旋反演 shape(uv) 先把屏幕 uv 映射到以中心为原点的 2D 坐标 z，然后循环 48 次。每次循环做几件事： - 用循环编号 j 生成一个伪随机频率 f。 - 根据时间和 s = j / 16 生成反演中心 c。 - 把当前点 z 平移到这个中心附近。 - 计算半径 zr 和角度 ar。 - 在角度中加入 zr * 0.6，形成螺旋扭转。 - 用单位方向除以半径，把点反演到另一侧。 - 再平移回原中心。 这种变换会把局部区域拉伸、翻转、卷曲，并且多个中心连续作用后，普通平面坐标会变成复杂的流线结构。 ### 颜色如何积累 颜色一开始是白色。每次反演后，代码根据当前 z 到中心的距离衰减，从颜色中减去一小段带有相位差的 RGB 值。也就是说，颜色不是最后根据坐标一次性生成，而是在每次迭代后逐渐“刻”出局部痕迹。 由于反演会不断放大/压缩局部区域，某些地方会累积很多细线，形成缩略图里的等高线和木纹状结构。 ### 伪光照 mainImage 对 shape 做 2x2 超采样。随后它用相邻 uv 的亮度差估计一个伪法线：把颜色亮度当成高度图，取 x/y 方向差分，再加 z 分量。这个法线被用…

**独特亮点**

坐标反演能快速制造流体、木纹、旋涡、地貌切片类纹理。；迭代里的颜色累积比最终一次调色更容易出现丰富层次。；用 atan + radius 改角度，可以把普通反演变成螺旋反演。；2D 纹理也能通过亮度差分获得“浮雕光照”。；这种 shader 很适合做材质底纹、海报背景和抽象能量图。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#707 fractal pyramid / 短小的分形 raymarch shader、#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#368 fractal trees gif / 绿色有机分形树 shader、#539 fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch

**边界与注意**

- 它是 2D 坐标映射，不是流体模拟；局部运动不遵守物理连续性。
- 参数较少但高度耦合，想精确控制某个旋涡位置并不容易。
- 高频细节来自反演放大，低分辨率下容易闪烁或摩尔纹。

### #368 fractal trees gif / 绿色有机分形树 shader

- 原站：https://www.shadertoy.com/view/llXfRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/llXfRr-fractal_trees_gif.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个绿色有机分形树 shader。它用空间折叠和重复生成枝叶状距离场，再根据距离引入旋转变化，使分形结构在动画中形成层级错动；raymarch 和体积累积把它渲染成亮白天空下的植物云。

**做法拆解**

### 当前代码阅读 单 Image pass。fractal(vec3 p) 是核心空间变换函数，通过重复、折叠、缩放和旋转把坐标送入分形结构。map 把分形结果转成距离/密度，march 做主要 raymarch，vmarch 用于体积或发光式累积，calcNormal 提供表面法线。 作者说明里的关键点是“根据到摄像机的距离旋转分形”。这让不同深度的结构产生类似 GIF 循环的运动差异：近处和远处枝条并不是整体刚性旋转，而是在空间层级上发生不同相位的变化。camera 函数固定了观察路径，让分形树像被镜头穿过或从内部观察。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：地形、山谷、沙漠与自然场景、云、雾、烟与体积积分。难度 3，定位：案例样本。 学习说明： 一个绿色有机分形树 shader。它用空间折叠和重复生成枝叶状距离场，再根据距离引入旋转变化，使分形结构在动画中形成层级错动；raymarch 和体积累积把它渲染成亮白天空下的植物云。 学习要点： - 这篇的“树”不是 L-system，也没有显式枝干拓扑；植物感来自空间折叠、重复、缩放和旋转形成的密集自相似结构。 - fractal(p) 与 map(pos) 的分工值得单独阅读：前者负责把空间折成枝叶状分布，后者把分形结果解释为可 march 的距离/密度。 - 按摄像机距离调制旋转相位，会让近处、远处和内部枝叶以不同节奏错动，是它形成 GIF 循环和空间层次的关键。 - march 找主要结构，vmarch 再做体积式累积；硬分形表面因此被软化成树冠、灌木或绿色雾…

**独特亮点**

植物/树冠感可以来自分形折叠，不一定需要枝干模型。；按距离调制旋转或相位，能让分形动画更有空间层次。；体积累积可把硬 SDF 结构软化成雾状有机体。；高亮天空背景能帮助复杂绿色结构读出轮廓。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#539 fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch

**边界与注意**

- 它是抽象植物质感，不是可控树种生成器。
- 亮部容易过曝，本地截图中天空细节基本丢失。
- 分形参数强耦合，微调可能导致结构完全变形。

### #714 Phantom Star for CineShader / IFS box 体积幻影 shader

- 原站：https://www.shadertoy.com/view/ttKGDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttKGDt-Phantom_Star_for_CineShader.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_phantom_ifs_volume_accumulation_quality）
- 技术标签：镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。

**做法拆解**

### 当前代码阅读 单 Image pass。ifsBox 对空间反复 abs(p)-1.0 并旋转，得到 IFS box 分形。pmod 对 xy 做极角重复，map 再对 x/y/z 做周期 mod，所以结构既有环形对称，也沿 z 方向重复。 主循环不是传统表面 raymarch，而是 Phantom Mode：每步取 dist = max(abs(map(pos)), 0.02)，用 exp(-dist*3.0) 积累体积亮度。特定距离周期内 acc2 加强，最后形成发亮星形和雾化晶体。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。 学习要点： - Phantom Mode 的核心是“距离场当密度提示器”，不是普通 raymarch 找表面；射线在接近结构的位置持续累积发光。 - abs(map) 会让距离场内外两侧都发光，削弱硬表面感，适合做冰晶、能量体、幻影结构。 - pmod 极角重复先决定星形/万花筒对称，mod 周期空间再提供纵深重复，两层重复共同塑造中心放射感。 - IFS box 通过反复 abs(p)-1.0 和旋转折叠生成晶体骨架，是抽象分形结构的高性价比模块。 - 这类作品的可控性主要在亮度累积、周期、对称数和折叠次数；不要按传…

**独特亮点**

abs(map) 累积适合做“发光体积”，不用停在表面。；极角重复 pmod 可以快速做星形/万花筒对称。；IFS box 是生成晶体状抽象结构的高性价比模块。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#445 Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景、#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#707 fractal pyramid / 短小的分形 raymarch shader、#491 kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader

**边界与注意**

- 几何语义抽象，不适合直接标注成具体物体。
- 画面主要靠高曝光体积累积，细节不易精确控制。
- CineShader 模板类 shader 应与普通 Shadertoy 输入差异分开记录。

### #707 fractal pyramid / 短小的分形 raymarch shader

- 原站：https://www.shadertoy.com/view/tsXBzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsXBzS-fractal_pyramid.md)
- 学习位置：05 空间折叠与分形距离估计 / IFS、KIFS 与固定轮数仿射折叠
- 难度与角色：3 / 核心，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_short_folded_fractal_glow_quality）
- 技术标签：闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，源码非常短。map 是核心：在 8 次循环中持续旋转 p.xz、p.xy，再对 p.xz 取绝对值并减去 0.5。这个“旋转 + 折叠 + 平移”的空间折叠会把一个简单距离估计复制成对称的分形碎片。 rm 做 64 步 raymarch，但它不是只在命中处着色。每一步都会按 palette(length(p)*0.1)/(400*d) 累积颜色，距离越近发光越强；最后 alpha 也来自 1/(d*100)。所以截图中的紫蓝光晕是沿射线积分出来的，不是后期 bloom。 ### 教学拆解建议 - 与其它短代码分形条目统一“distance estimator / glow accumulation / strict SDF”的术语。 - 可在教学书里加一张空间折叠示意：rotate -> abs fold -> translate -> repeat。 - 前端可把 map() 和 rm() 标为源码跳转重点。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。 学习说明： 一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。 学习要点： - map 通过重复旋转、abs 镜像折叠…

**独特亮点**

abs 折叠空间可以用很少代码制造镜像重复结构。；把 raymarch 每步的距离反比累加到颜色里，可以得到自然 glow。；调色板用位置长度驱动，能让近似单一结构产生渐变层次。；相机绕原点旋转比移动物体更省事，适合抽象分形展示。

**学习动作**

- 在源码中定位“IFS、KIFS 与固定轮数仿射折叠”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#235 [Inércia 2022] Energetic Flyby / livecoded 分形飞行隧道、#174 Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader、#477 Menger Journey / 经典 Menger/KIFS 分形飞行 shader、#823 Full Spectrum Cyber / 赛博蜂巢隧道 shader

**边界与注意**

- 距离估计并不严格，视觉目标是发光形态而不是精确几何。
- 没有材质、阴影、法线或真实表面光照。
- 结构较单一，主要依赖折叠参数和颜色来变化。
