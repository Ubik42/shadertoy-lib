# 6.4 复刻、致敬、完整 demo 与工程案例

[返回教学手册目录](../说明.md)

所属阶段：完整作品：风格、工程组织、性能与改写

学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

## 学习定位

### 要掌握的概念

- remake
- tribute
- timeline
- compressed asset
- procedural scene
- demo production

### 练习目标

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 复刻与 Demoscene 工程分层读法

复刻和 demoscene 案例的学习价值在“限制内重建系统”，不是只看它像不像原作：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 经典游戏空间 | #144 Quake Introduction、#375 E1M1 - Hangar、#52 Mario World 1-1 | 关卡结构、碰撞/相机、贴图替代、像素风约束和固定资产的程序化重建。 |
| 复古驾驶/飞行 | #280 Speed Drive 80、#471 Oblivion | 时间轴、道路/隧道重复、后处理、音乐节拍和镜头推进。 |
| Intro 复刻 | #534 Unreal Intro、#699 Brainfiller | 原作镜头语言、路径追踪/体积/音频合成和多段落结构。 |
| 模拟器/Loader | #593 SHTOY128、#526 Terminator | 字符屏、压缩图像、FM 音乐、低分辨率输出和平台风格重现。 |
| 电影场景 | #631 Fight Club End Scene | 场景识别度来自构图、调色、运动和关键元素，而不一定来自完整几何。 |

复刻案例适合做“拆解练习”：先列原作必须保留的视觉信号，再看 shader 用哪些低成本近似替代模型、贴图、动画和音频资产。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 已深读，已有二次复查记录（reviewed_visual_and_code_quake_shader_engine_deep） | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态… | [doc](../../../01-深读源文档/逐篇分析/lsKfWd-Quake_Introduction.md) |
| #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 | [doc](../../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md) |
| #291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_pathtraced_intro_sound） | 一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound … | [doc](../../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md) |
| #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。 | [doc](../../../01-深读源文档/逐篇分析/ls2SDD-Unreal_Intro.md) |
| #404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 | [doc](../../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md) |
| #447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cinematic_timeline_sound_pass） | Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。 | [doc](../../../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| #876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。 | [doc](../../../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md) |
| #972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。 | [doc](../../../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md) |

### 横向比较顺序

- 音频、鼠标、键盘与交互控制：4 个。先读 #447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- Shader 内应用、小游戏、GUI 与文字系统：3 个。先读 #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader、#979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 大型场景组织、材质 ID、模块化与镜头：3 个。先读 #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader，比较场景模块、材质 ID、相机路径、层级裁剪、预算分配和最终画面如何被组织成完整作品。
- PBR、BRDF、粗糙度与金属度：1 个。先读 #291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- SDF 基元、布尔组合与 Raymarching：1 个。先读 #284 The Exorcist / 电影海报复刻 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #284 The Exorcist / 电影海报复刻 shader | 已深读，建议二次审计（reviewed_visual_and_code_cineshader_poster_sdf_spotlight_silhouette_deep） | 一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用… | [doc](../../../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md) |

本章学习目标：学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

## 本章技术分布

- Shader 数量：12
- 难度范围：4-5
- 角色结构：封顶 9，参考 3
- 预览能力：完整可预览 11，视觉可预览 1
- 整理质量：初次深读 12，二次复查 11，二次审计候选 12

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 11 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 10 |
| 技术实现/几何生成/SDF_Raymarching | 9 |
| 技术实现/运行能力/依赖音频 | 9 |
| 技术实现/音视频与输入/Sound Pass 合成声音 | 8 |
| 技术实现/音视频与输入/纹理采样 | 7 |
| 技术实现/渲染与材质/法线_阴影_AO | 6 |
| 技术实现/运行能力/依赖外部媒体 | 6 |
| 技术实现/后处理/CRT_Glitch_扫描线 | 5 |
| 技术实现/程序信号/Hash_随机 | 4 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 4 |
| 技术实现/渲染与材质/体积渲染 | 4 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 音频、鼠标、键盘与交互控制（4）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/音视频与输入/Sound Pass 合成声音、技术实现/运行能力/可完整预览。 本章目标仍然是：学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 5 | 封顶 | 电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。；时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。；人物剪影不一定… |
| #876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 5 | 参考 | 字体和短文本可以压成浮点常量，再在 shader 中位解码，适合无纹理文本。；把 demo 明确拆成时间阶段，可以用一个 pass 复刻完整启动/装载流程。；低分辨率坐标系先渲染… |
| #506 Terminator / 图像压缩和 FM 音乐合成组合 shader | 5 | 参考 | 小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。；去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。；Sound pas… |
| #157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 4 | 封顶 | intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。；位图 logo 可以用少量整数/bit 操作直接嵌入 shader。；平面相交和时间相机足以做… |

### Shader 内应用、小游戏、GUI 与文字系统（3）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/后处理/CRT_Glitch_扫描线、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 5 | 封顶 | 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。；传统 BSP/brush 思路可以转成 plane 数… |
| #404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 5 | 封顶 | 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。；sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物… |
| #979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 5 | 封顶 | 小 sprite 可压缩进数字常量，用宏按像素解码。；关卡复刻可以用 world coordinate 加时间脚本，不必保存游戏状态。；CRT 曲面、扫描线和暗角能快速统一复古显… |

### 大型场景组织、材质 ID、模块化与镜头（3）

合并读法：这一组先拆工程结构：场景模块、材质 ID、相机路径、包围体/裁剪和后处理如何把多个技术组织成一个完整作品。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/音视频与输入/纹理采样。 本章目标仍然是：学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 5 | 封顶 | 长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。；车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。；速度感不只靠几何移动，径向 blur、雾、… |
| #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 5 | 封顶 | 复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。；固定镜头动画适合用手写时间段和 smoothstep 拼接，稳定复刻原片节奏。；复古材… |
| #972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 5 | 封顶 | 短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。；对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄… |

## 案例详解

### #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...

- 原站：https://www.shadertoy.com/view/lsKfWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsKfWd-Quake_Introduction.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quake_shader_engine_deep）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，texture 3，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。 在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

**做法拆解**

### 当前代码阅读 这是本库里最适合当“多 pass shader 工程课”的条目之一。源码要求 WebGL2，分为 Common、Buffer A、Buffer B、Buffer C、Buffer D 和 Image。它不是把一个 raymarch 场景拆成几个后处理 pass，而是把资源生成、输入状态、玩家物理、地图追踪、lightmap、材质映射、粒子、UI 和最终 present 都塞进 Shadertoy 的 buffer 体系。 Common 是全局定义层。这里能看到材质编号、atlas 尺寸、mipmap 布局、Quake 风格材质标志、液体/天空材质判断、投影和编码工具。get_tile 通过压缩整数解出 atlas tile 信息，说明作者把“资源表”也当作 shader 数据结构来维护。Common 后半还定义了大量状态结构和 pack/unpack 逻辑，让 buffer 像内存地址空间一样使用。 Buffer A 是持久状态和资源初始化层。文件开头直接写明它负责 procedural texture generation、mipmap generation、player input/physics、partial map data serialization 和 perf stats。这里有键盘映射、鼠标滤波、Quake 风格移动参数、跳跃、重力、地面摩擦、后坐力和菜单控制。slide_move 一类函数用 collision brush plane 做碰撞和滑动，解决玩家在台阶、斜面和墙面上的移动状态。它还会生成材质 atlas 和 mip chain，并把地图/状态写入固定地址。 Bu…

**独特亮点**

大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。；传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。；程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。；Buffer 可以被当作小型数据库：固定地址存状态、历史、选项、性能统计和烘焙资源。；复杂交互 shader 要把“渲染帧”和“游戏状态帧”分开思考，菜单暂停、输入滤波、低分辨率加载都属于状态系统问题。；自动预览器应兼容 Shadertoy 常用 uniform；本批新增的 iFrameRate 补丁就是为了这类大型旧 shader。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader

**边界与注意**

- 这是对 Quake 的 tribute/recreation，版权和商用复用边界要单独审查；本地文档只作为技术理解。
- 代码规模非常大，单篇报告只能概括架构，后续应拆出“brush ray tracing”“lightmap baking”“程序纹理/字体”“Quake 物理”独立文档。
- 自动截图仍只是启动区静态帧，不能覆盖菜单、战斗、不同 skill hall 和调试视图。

### #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader

- 原站：https://www.shadertoy.com/view/4ldGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、纹理采样、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass buffer 2，image 1；input buffer 2，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。

**做法拆解**

### 当前代码阅读 Buffer A 是超过千行的主场景 tracing。它定义了大量 SDF 基元和布尔操作，然后用 StreetLamps、Pyramids、Buildings、Obelisks、Car、Curb、Tunnel、Dashboard 等函数根据时间组织不同道路段。Scene 把地面、路沿、隧道、建筑、车体/车内和灯具合并成距离场，CastRay 求交，SceneNormal、SceneReflection 和 CastReflectionRay 处理法线与反射。 画面动感来自多个层次：车的位置有 gCarOffset，全局时间决定从金字塔、楼群到方尖碑等段落变化；VolumetricFog 和 SceneBloom 沿射线累加雾和高亮；Image pass 只做 chromatic aberration，Buffer B 做 radial blur 和 vignette。它更像一个短 demo 的实时场景，而不是单张 retro 纹理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。 学习说明： 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 学习要点： - 长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。 - …

**独特亮点**

长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。；车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。；速度感不只靠几何移动，径向 blur、雾、bloom 和 CRT 色散同样关键。；素材库分类时应保留“场景系统”标签，而不是只标 synthwave。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 这是比赛/挑战风格 demo，代码体量大且强依赖时间轴。
- 本地截图只代表某一段默认相机，没有覆盖完整驾驶流程。

### #291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

- 原站：https://www.shadertoy.com/view/lctGRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pathtraced_intro_sound）
- 技术标签：PBR、BRDF、粗糙度与金属度、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、体素、网格遍历与离散空间、解析几何求交、SDF_Raymarching、Sound Pass 合成声音、纹理采样
- Pass/Input：pass buffer 1，image 1，sound 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 mainSound 编曲结构。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Sound 的结构。Image pass 只是把 Buffer A 贴到屏幕；Buffer A 是真正的路径追踪和场景生成；Sound pass 是完整程序化配乐。 - Buffer A 每帧做 SAMPLES_PER_FRAME = 15 条随机相机样本，每条最多 TRAVERSAL_STEPS = 30 次反弹/遍历。最后把当前帧结果和上一帧 buffer 以 0.5 混合，形成低采样路径追踪的渐进收敛观感。 - 相机不是复杂轨道，而是由 colRem 方向基 orthBas(colRem) 和屏幕坐标生成一束正交感很强的射线；beat = time * 135.0 / 60.0 控制色彩、场景生成和淡入淡出。 - 场景核心是 quadtree subdivision。射线所在空间被反复切成不同尺寸的 cell，cellDice = hash3f(cell + clamp(gen, 31.0, 288.0)) 决定当前 cell 是普通盒、球、holo 面板还是 grafix 发光块。 - traversal 不靠全局 SDF，而是先算当前 cell 边界距离 distToNextCell。如果下一个 cell 边界比当前几何交点更近，就推进到 cell 边界继续，这能在稀疏程序城市中高效跳格。 - 几何求交主要是解析 isectBox 和 isectSphere。普通黑色/灰色体块提供遮挡和反弹，holo/grafix 面板提供高亮符号和照明。 - 材质用 mat3 打包：第一行 baseColor，第二行 emissive，第三行 rough…

**独特亮点**

对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。；单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。；发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。；材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。；程序音频适合按乐器层拆解：鼓负责节奏，噪声打击负责高频，riff 负责音高运动，drone 负责空间底色。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader

**边界与注意**

- 路径追踪结果需要时间积累，单帧会有明显噪声；评估画面必须看多帧或累计 buffer。
- mainSound 可以从源码分析结构，但完整体验仍需要本地 viewer 正确播放 Sound pass。
- 代码是 4k intro 移植风格，变量压缩、分支密集，复用前应拆成 traversal、geometry、BRDF、audio arrangement 四个模块。

### #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻

- 原站：https://www.shadertoy.com/view/ls2SDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/ls2SDD-Unreal_Intro.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。

**做法拆解**

### 当前代码阅读 单 Image pass，外加一张噪声纹理输入。作者注释说明它复刻 Unreal 1998 intro，几何来自 Unreal level brush 的转换，大部分是 cuboid、CSG 和平面裁剪。 材质侧先定义一组程序化纹理：smoothNoise2 从 iChannel0 取噪声，flagTexture 生成飘动红旗，brickt/brickt2/brickt3 生成不同砖块图案，tex_Roof/tex_wrck/tex_wmbrrw/tex_nfloor6/tex_wmcs 分别处理屋顶、岩石、墙面和地面等材质。 几何侧以 cuboid(p,a,b) 为基础。smallerTower0/smallerTower、tower0/tower 把多个 cuboid 和裁剪平面组合成塔楼。scene 是大段自动生成的 CSG 结构，混合了墙体、楼板、塔、洞口和远处限制平面；sceneMaterial 根据位置和距离判断材质 id。 cameraPoint(t,pos,rot) 手工定义约 29 秒循环路径，用多段 smoothstep 控制位置和角度变化，模拟原 intro 的飞行镜头。主函数根据时间取得相机姿态，构造 ray 后从 t=70 开始 march，最多 130 步。 命中后通过邻近距离差估计表面方向和材质坡度，再按材质采样对应程序化纹理。光照包含 AO、硬编码主光、阴影、雾、天空云层 fallback、旗帜平面、火把 flame 和反射亮斑。最终画面不是单纯 SDF demo，而是把大量关卡 brush、纹理函数和镜头脚本合成成完整怀旧场景。 ### 教学拆解建议 - 标签…

**独特亮点**

复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。；固定镜头动画适合用手写时间段和 smoothstep 拼接，稳定复刻原片节奏。；复古材质不必高精贴图，砖块函数、噪声和坡度判断就能生成足够风格化的表面。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader

**边界与注意**

- scene 中大量自动生成代码可维护性较低，适合复刻作品，不适合手工长期迭代。
- 几何和材质强绑定，换一个场景需要重新生成大段 CSG。

### #404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader

- 原站：https://www.shadertoy.com/view/lsSXzD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、相机射线与解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、Sound Pass 合成声音、抗锯齿
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

**做法拆解**

### 当前代码阅读 这是一个大型单图像 pass 加 sound pass 的复刻作品。Sector*、BeginSector、EndSector、DrawScene 等函数把 Doom 地图拆成 sector/墙面/地板/物件逻辑；BarrelSprite、CorpseSprite、Mask* 说明部分物件以 sprite 或 mask 方式进入场景。它不是读取 Doom 资源，而是在 shader 内部用程序化几何和采样函数重建关卡。 Sound pass 包含 GetTrack*Note、PlayMidi、Instrument、NoteToHz 等函数，用 shader 合成音乐。Web 查看器可生成 sound pass 音频，但这份深读仍主要验证视觉关卡，完整音频体验需要单独试听。代码行数超过 2000，属于复杂的“shader 作为微型游戏引擎”案例。 ### 教学拆解建议 - 标签建议：Doom 复刻、sector renderer、billboard sprite、程序纹理、sound pass、MIDI-like 合成、IP 风险。 - 教学中应拆成 sector 命中、sprite mask、材质函数、程序音乐四层。 - 前端预览应保留 sound pass 链接/播放能力；静态截图不能代表完整作品。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、相机射线与解析几何求交。难度 5，定位：综合案例。 学习说明： 一个用 GLSL 复刻 D…

**独特亮点**

老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。；sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。；程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。；保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...、#979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻

**边界与注意**

- 代码规模很大，复用前需要先拆成地图、材质、sprite、音频四层。
- 本地截图只验证了视觉房间；sound pass 可在 Web 查看器生成播放，但静态文档没有完整试听记录。
- 这种复刻依赖原游戏视觉记忆，作为通用 shader 技巧时需要处理版权和素材相似性。

### #447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader

- 原站：https://www.shadertoy.com/view/ltlXzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cinematic_timeline_sound_pass）
- 技术标签：音频、鼠标、键盘与交互控制、大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Sound Pass 合成声音、纹理采样、色调映射、fBM_多层噪声
- Pass/Input：pass image 1，sound 1；input texture 5；预览 完整可预览

**为什么读它**

Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。

**做法拆解**

### 当前代码阅读 Image pass 开头用宏开关组织模块：ROOM、CITY、EXPLOSIONS、PARTICLES、FLASH_AND_SHAKE、SILHOUETTES、TEXT、BACK、POST。室内部分是 SDF raymarch，scene 用 box SDF 组合地板、柱子、窗框、墙体、天花和室内家具，normal 做差分法线，colorize 用混凝土/窗框/室内材质和纹理噪声上色。 窗外不是 3D 城市，而是大量 2D band/shape 函数组合：city 画建筑和闪烁窗户，explosions 根据时间轴分段触发不同建筑区域的爆炸，explosion 用多张噪声纹理叠加火球、烟尘、粒子和核心亮度。silhouettes 用一组 rounded-rect、椭圆和噪声边界构造 Jack 和 Marla 的黑色剪影，并随时间做轻微姿态变化。 mainImage 先 raymarch 室内；如果没有命中房间几何，就进入窗外背景、城市、爆炸和粒子层。然后叠加人物剪影、闪光/抖动、文字字幕和最终调色 gamma。时间变量 eStart、wtcStart 控制台词、音乐、爆炸和画面震动节奏。 Sound pass 由 srtuss 编写，mainSound 合成爆炸序列、吉他式 riff、低频 sub 和 echo channel。爆炸声由噪声采样、ADSR 包络、pitch、pan、重复延迟和随机 variation 组成；音乐部分用音高到频率、谐波叠加、echo 和 sub bass 生成。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 de…

**独特亮点**

电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。；时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。；人物剪影不一定要模型，SDF 2D 形状叠加噪声边界也能成立。；爆炸可用多层噪声、半径扩张、核心亮度和粒子环组合。；Sound pass 可以用同一时间轴合成环境爆炸和音乐节奏，和视觉事件同步。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader

**边界与注意**

- 本批完成了视觉截图和 Sound pass 源码复核，但没有单独试听/波形抽检本地生成音频。
- 画面高度绑定特定电影镜头，不适合直接参数化为通用城市爆炸系统。
- 城市和爆炸大量使用屏幕空间 2D trick，移动相机或换构图时需要重写。

### #876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器

- 原站：https://www.shadertoy.com/view/XlBGz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、Sound Pass 合成声音、CRT_Glitch_扫描线、色调映射、Value_Perlin_Simplex 噪声、依赖音频
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。

**做法拆解**

### 当前代码阅读 Image pass 是完整的 256x192 ZX Spectrum 屏幕模拟。顶部大量 fnt* 常量存系统字体位图，ch* 常量压缩滚动文字。fetchChrBitmap、fetchRunningChar 和 fetchBit 负责从浮点常量里解码字符，再按 8x8 像素格画到 Spectrum 坐标系。 主函数按时间切阶段：开头做 memory check，1 到 59 秒显示 loader，59.3 秒后切到 editor。loader 阶段分别画 ANDSOFT、PRESENTS、SHADERTOY、128K、地区/loader 文本和滚动消息；中间还用噪声生成蓝色装载波形。editor 阶段切成类似 BASIC 编辑器的界面和彩虹条。 颜色使用 Spectrum 的 16 色属性模型：getColor 根据 ink/paper index 返回暗/亮颜色。后处理部分再加 CRT 子像素 mask、轻微波动、暗角和 gamma，使像素文字不像裸色块。 Sound pass 是 AY-3-8910/AY-3-8912/YM2149 芯片模拟。三个通道分别用 pattern/subpattern 宏写音符序列，ornament 做琶音/装饰音，synthAY 做带 bandlimit 的方波/噪声混合，最后按左右声道权重混出 chiptune。 ### 教学拆解建议 - 在手册里补“低分辨率逻辑屏幕 -> CRT 后处理”的流程图。 - 为前端增加声音通道提示，让 sound.glsl 不被当成附属文件隐藏。 - 后续和其他 music/sound shader 一起总结 Shader…

**独特亮点**

字体和短文本可以压成浮点常量，再在 shader 中位解码，适合无纹理文本。；把 demo 明确拆成时间阶段，可以用一个 pass 复刻完整启动/装载流程。；低分辨率坐标系先渲染，再做 CRT mask 和暗角，比直接高清绘制更像旧设备。；Sound pass 里的 pattern 宏适合表达 tracker 风格的短音乐结构。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 大量画面内容由常量表驱动，修改文字或字体需要重新编码。
- 静态截图只能看到某个时间点，无法体现完整 loader/editor 流程和音频。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

### #972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader

- 原站：https://www.shadertoy.com/view/XtfXDN
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Cubemap、Sound Pass 合成声音、纹理采样、抗锯齿
- Pass/Input：pass image 1，sound 1；input texture 5，cubemap 1；预览 完整可预览

**为什么读它**

一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。

**做法拆解**

### 当前代码阅读 Image pass 加 Sound pass。Image 代码用 cueINCLOUDS、cueFLYIN、cueFRONTOF、cueTHREAT、cueFLYOFF 等时间点组织一段约 57 秒的镜头动画。dronePath、droneRotations、droneGunAni、cameraAni 共同控制无人机和相机；heatHaze、clouds、ground、overlay 则负责环境和镜头后效。 无人机本体由 mapDE 的 SDF 组合完成，包含球体、rounded box、prism、眼睛、枪臂和切割结构。rayMarch 不是只找一次最近命中，而是在无人机包围球附近收集多个 dStack/eStack 近似表面样本，再在主循环里按 alpha 累积渲染前后几层。mapCE 根据局部位置和法线返回金属、黑色枪体、红色眼睛、扫描发光等材质，并通过 emitionType 控制发光分支。 ### 教学拆解建议 - 标签建议：cinematic shader、cue sheet、SDF drone、stack raymarch、emission material、sound pass。 - 手册中应画出 cue -> path/rotation/camera/sound/effects 的统一时间轴。 - 可与单帧 SDF 角色区分：本条重点是镜头编排和多媒体同步。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF 基元、布尔组合…

**独特亮点**

短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。；对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄壳和局部透明效果。；材质函数可顺便设置 emission 类型，避免在主渲染里重新判断几何区域。；音频 pass 与画面共用节奏时，要把播放速度和 cue 长度一起维护。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 镜头和模型高度绑定，单独抽出无人机模型并不容易。
- SDF 分支很多，局部修改容易影响材质识别和动画时间点。
- 画面依赖声音和完整时序，单张截图只能代表短片中的一个阶段。

### #506 Terminator / 图像压缩和 FM 音乐合成组合 shader

- 原站：https://www.shadertoy.com/view/MdSXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSXzG-Terminator.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_limited）
- 技术标签：音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、Sound Pass 合成声音、纹理采样、CRT_Glitch_扫描线、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

**做法拆解**

### 当前代码阅读 Image pass 的重点是样本块图像压缩/合成。decodeBlock(bits) 从一个浮点数中解析 27 bit 数据：指数和尾数组合出 block 的 x/y 坐标以及亮度系数。decodeImage(uv) 把目标图像划成 20x20 block，宏 IMAGE_BEGIN/X/N 展开一大段压缩浮点常量，marchBlock 和 marchBlock4 在当前像素附近维护最多 4 个相邻 block 的 queue。 开启 DO_DEBLOCKING 时，代码会检测当前像素是否靠近 block 边缘，并用相邻 block 的采样坐标做平滑混合，减少块状断裂。每个 block 从 iChannel0 原图/纹理中取一小块 10x10 样本，再乘以解码出的 luma 系数，最终合成灰度肖像。 主函数再用 noise texture 做磁带横向扭曲、非对称偏移、左右冷暖色调、阴影细节、红眼发光、眼部高光、蓝色 tape distortion 和 CRT flicker。rhythm_pat 与 BPM/STEP 同步，让亮度随节奏变化。 Sound pass 则是完整 FM 合成。它定义 rhythm/lead/pad pattern，note2Freq、env_ad、unison 宏和多种 waveform；乐器包括 pad、bass、lead、drum、snare、bell。synthWave 按 pattern 混音，mainSound 叠加 delay、fade in/out、master volume，复现 Terminator 主题动机。 ### 学习拆解与改写 主学习章节…

**独特亮点**

小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。；去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。；Sound pass 与 image pass 共享节奏 pattern，能把画面亮度和音乐节拍绑定。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...

**边界与注意**

- Web 查看器可生成并播放 Sound pass；当前深读仍主要记录源码结构，没有做完整听感校验。
- 压缩数据与原图纹理强绑定，更适合作为 sizecoding 技巧而不是通用图像管线。

### #979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻

- 原站：https://www.shadertoy.com/view/XtlSD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtlSD7-_SIG15_Mario_World_1-1.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_sprite_crt_mario_remake_quality）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、Sound Pass 合成声音、CRT_Glitch_扫描线、Value_Perlin_Simplex 噪声、依赖音频
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。

**做法拆解**

### 当前代码阅读 Image pass 超过 1400 行，Sound pass 431 行。视觉部分用 SPRITE_DEC 宏从压缩数字中解码 sprite 像素，分别实现砖块、山、管道、云、蘑菇、敌人、Mario、城堡等。DrawGame 根据 time 计算世界滚动、Mario 跳跃/落地/旗杆等剧情位置，再按世界坐标绘制关卡元素。最后 CRTCurveUV、DrawVignette、DrawScanline 添加老电视显示效果。 声音部分用方波、正弦、锯齿和噪声合成 NES APU 风格音色；OverworldMelody/Harmony/Bass/Drums 编排主旋律、和声、低音、鼓点，GameSounds 加金币、跳跃等音效。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 学习要点： - 这条是 shader 内复古媒体管线案例，包含 sprite 解码、关卡时间轴、Sound pass 和 CRT 后期。 - SPRITE_DEC/SPRITE_DEC2…

**独特亮点**

小 sprite 可压缩进数字常量，用宏按像素解码。；关卡复刻可以用 world coordinate 加时间脚本，不必保存游戏状态。；CRT 曲面、扫描线和暗角能快速统一复古显示风格。；Sound pass 可以独立复刻 chiptune 多声部结构。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader、#157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...

**边界与注意**

- 这是具体商业游戏场景复刻，分类时应标为“复刻/致敬/教学”。
- 逻辑是时间轴动画，不是完整可玩游戏引擎。
- 代码体量大，单独复用需要拆出 sprite、timeline、sound 三部分。

### #157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...

- 原站：https://www.shadertoy.com/view/4sSSWz
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSSWz-starDust.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：4 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧、解析几何求交、SDF_Raymarching、Sound Pass 合成声音、Hash_随机、Value_Perlin_Simplex 噪声、依赖音频
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

**做法拆解**

### 当前代码阅读 Image pass 分成 drawEffect 和 drawLogo。drawEffect 使用 plane intersection、时间驱动相机、视场和弯曲变换，在多个平面/几何片上画出高速穿梭的暗色线性结构。drawLogo 把 AND'14 bitmap 以像素方式绘制在右下。主函数把二者混合。 Sound pass 是完整 chiptune/acid 风格合成器：有 drum/snare/bass/lead pattern，saw、square、noise 波形，sequencer、包络、IIR filter、compress 和 mainSound。描述说这是一次在 Shadertoy 里做 demoscene production 的尝试，音画必须一起理解。 ### 教学拆解建议 - 教学书中单列 demoscene intro 音画结构：视觉时间轴、logo、sequencer、合成器。 - 可补 64 秒时间轴节点，解释为什么静帧不足以评价该 shader。 - 前端标签建议补 demoscene-intro、procedural-soundtrack、bitmap-logo、timeline-visuals、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：综合案例。 学习说明： 一个 Shadertoy demoscene intro。它用时间驱动的平面相交和…

**独特亮点**

intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。；位图 logo 可以用少量整数/bit 操作直接嵌入 shader。；平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。；程序化音乐可按 pattern、waveform、filter、compress 分层整理。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。

### #284 The Exorcist / 电影海报复刻 shader

- 原站：https://www.shadertoy.com/view/ftGSDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例
- 难度与角色：4 / 参考，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_cineshader_poster_sdf_spotlight_silhouette_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、色调映射、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用屏幕空间 2D SDF 画成黑色剪影。最终通过暗角、噪声和 gamma 得到接近黑白电影海报的构图。 在学习地图里，它是“复刻参考图如何拆模块”的案例。它说明 CineShader 不一定追求通用引擎结构，很多时候会为了固定画面专门设计几何、光束和前景遮罩。

**做法拆解**

### 当前代码阅读 map(vec3 p) 返回 Hit(d,id,p)，不仅给距离，还给材质 ID 和局部坐标。世界坐标先经过 toWorld 旋转和平移，固定海报构图： 场景由一系列 SDF 组成：路灯用圆柱、圆环和球形组合；地面/台阶是 box 和半空间；围栏、柱子、柱顶和房屋立面通过 box、cap、smooth min 拼出；窗户部分用 90 度 fold 让同一套窗结构出现在两面墙上： minH 宏在发现更近距离时更新 Hit。材质 ID 后续进入 lights，不同 ID 使用不同亮度、砖缝/窗格模式和 specular 参数。 主场景 march 在 scene 中完成。命中后用四面体差分 N(p,d) 求法线，再用 lights 做经验光照。lights 里按 h.id 处理材质：地面有砖缝和水坑逻辑，窗框/百叶窗有条纹，路灯有更强 specular，最后统一乘 shadow 与 AO： 湿地反射只对地面并且 puddle(h.p) 为真时启用。它把射线按命中法线反射，再 march 一次场景，把反射颜色淡淡叠回地面： 体积光束由 beam(q) 定义成一条盒状/截断光柱。它没有加入主 map，而是在专门循环里沿视线累积： 噪声扰动让光束像雾里散射。累积只到主场景命中距离 od，避免光穿过前景物体。 男人是 2D 前景剪影。uv 先移到人物位置，然后用一系列 box2d、圆形距离和旋转构造帽子、脸、领子、躯干、手、箱子、腿。变量 man 是一个二值 mask，最后在腿部以上把背景颜色乘黑： 这让人物保持海报式剪影，不需要作为 3D SDF 参与场景 march。 ### 教学拆解 建议按七步读：…

**独特亮点**

固定镜头复刻可以大胆使用专用 SDF 和 folding，不必做通用建模系统。；Hit(d,id,p) 比单纯距离更适合复杂场景，因为材质需要局部坐标和 ID。；体积光束单独 march，可以避免污染主场景法线、shadow 和 AO 逻辑。；前景剪影可以用 2D SDF 叠加，成本低且构图可控。；水坑反射可用一次简化二次 march 实现，不必做完整路径追踪。

**学习动作**

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

**对照阅读**

#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻、#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...

**边界与注意**

- 这是固定电影海报构图，镜头自由移动后很多几何会露馅。
- 人物是 2D mask，不会被场景光照、遮挡或反射真实影响。
- 体积光是经验累积，不是物理散射。
