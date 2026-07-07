# 6.2 大型场景组织、材质 ID、模块化与镜头

[返回教学手册目录](../README.md)

所属阶段：完整作品：风格、工程组织、性能与改写

学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

## 学习定位

### 要掌握的概念

- scene graph in code
- material id
- module function
- camera path
- debug layer
- pass budget

### 练习目标

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果 | 已深读，可直接学习（reviewed_visual_and_code） | [SH16B] Mach 1 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / f… | [doc](../../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| #6 Rainforest / 程序化山地雨林渲染器 | 已深读，可直接学习（reviewed_visual_and_code） | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buff… | [doc](../../../deep-generated/shaders/4ttSWf-Rainforest.md) |
| #619 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3） | Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pa… | [doc](../../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| #811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 已深读，可直接学习（reviewed_visual_and_code） | Space Glider 2020 VR 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal… | [doc](../../../deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| #871 Non-Euclidean world / 以 face traversal 和 portal trans... | 已深读，可直接学习（reviewed_visual_and_code_non_euclidean_keyboard_feedback） | Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光… | [doc](../../../deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| #830 Wonderland / 单 pass SDF 童话 diorama | 已深读，可直接学习（reviewed_visual_and_code_wonderland_sdf_diorama） | 一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质… | [doc](../../../deep-generated/shaders/W3fBR7-Wonderland.md) |
| #63 Planet Shadertoy / 程序化行星飞行 demo | 已深读，可直接学习（reviewed_visual_and_code） | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 | [doc](../../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| #155 Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 已深读，可直接学习（reviewed_visual_and_code） | 一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pa… | [doc](../../../deep-generated/shaders/4tByz3-Ladybug.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：22 个。先读 #595 Elephant / 复杂的 procedural SDF 象群场景、#498 Ishigami Kouko / 大型程序化漫画角色 shader、#830 Wonderland / 单 pass SDF 童话 diorama，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 地形、山谷、沙漠与自然场景：8 个。先读 #6 Rainforest / 程序化山地雨林渲染器、#726 ValleyRace / 面向速度感的多 pass 程序场景、#257 Homeward / 多 pass 峡谷飞行短片 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 星空、星云、行星与宇宙尺度：4 个。先读 #811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#63 Planet Shadertoy / 程序化行星飞行 demo、#879 Space Race / 大型单 pass 太空赛车 raymarch shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 云、雾、烟与体积积分：3 个。先读 #496 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...、#327 Morning Commute / 清晨列车通勤场景、#865 Rainy London / 太空、星云或天体视觉效果，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 水体与海面：2 个。先读 #500 Venice / 夜间运河城市 SDF 场景、#83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #595 Elephant / 复杂的 procedural SDF 象群场景 | 生成记录，待确认深度（reviewed_code_local_preview_issue_restricted_source） | 一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differential… | [doc](../../../deep-generated/shaders/4dKGWm-Elephant.md) |
| #498 Ishigami Kouko / 大型程序化漫画角色 shader | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发体积，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。 | [doc](../../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| #29 Selfie Girl / 复杂的程序化角色 SDF shader | 生成记录，待确认深度（reviewed_code_render_failed） | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前… | [doc](../../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| #878 Morning city / Morning city 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Morning city 是一个Morning city 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material sha… | [doc](../../../deep-generated/shaders/XsBSRG-Morning_city.md) |
| #852 Glow City / 火焰、能量或发光体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Glow City 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetr… | [doc](../../../deep-generated/shaders/XlsyWB-Glow_City.md) |
| #83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 生成记录，待确认深度（reviewed_code_render_limited） | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、GGX/菲涅尔水面、SDF 立方体、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。 | [doc](../../../deep-generated/shaders/4dSBDt-Enscape_Cube.md) |

本章学习目标：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

## 本章技术分布

- Shader 数量：47
- 难度范围：3-5
- 角色结构：封顶 23，参考 14，核心 9，案例 1
- 预览能力：完整可预览 34，媒体缺失 7，视觉可预览 6
- 整理质量：已深读 41，结构化草稿 2，其他生成/未知 4

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 42 |
| 技术实现/渲染与材质/法线_阴影_AO | 36 |
| 技术实现/运行能力/可完整预览 | 34 |
| 技术实现/运行能力/依赖外部媒体 | 31 |
| 技术实现/音视频与输入/纹理采样 | 29 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 26 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 26 |
| 技术实现/渲染与材质/体积渲染 | 26 |
| 技术实现/状态与模拟/多 Pass 管线 | 23 |
| 技术实现/程序信号/Hash_随机 | 19 |
| 技术实现/后处理/色调映射 | 15 |
| 技术实现/后处理/Bloom_Glow | 15 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（22）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #595 Elephant / 复杂的 procedural SDF 象群场景 | 5 | 封顶 | 复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。；mat… |
| #498 Ishigami Kouko / 大型程序化漫画角色 shader | 5 | 封顶 | 角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。；眨眼/表情参数集中在 FacialInfo，比直接改几何更容易做动画。；头发用独立 marc… |
| #830 Wonderland / 单 pass SDF 童话 diorama | 5 | 封顶 | 大型 SDF 场景应该按对象拆分 sdObject() 和 paintObject()，否则难以维护。；ray 级 bounding box bitmask 是降低复杂 SDF … |
| #155 Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 5 | 封顶 | 有机角色可以用多个 ellipsoid 和线段 SDF 拼出，关键是材质 ID 和局部扰动。；微距感来自近景遮挡、强景深、散景点和低机位，而不仅是模型本身。；materials … |
| #436 Green Field Diorama / 多 pass 的 stylized SDF diorama | 5 | 参考 | 小型场景可以用材质 id 贯穿 map -> shade，避免每个物体单独渲染。；Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded dif… |
| #665 On the salt lake / 单 pass SDF 人物步行动画 | 5 | 参考 | 角色 SDF 可用关键帧关节点驱动，不必在 shader 内实现完整骨骼蒙皮。；对手脚、背包这类随身体局部运动的部件，先构建局部 basis，再在局部空间建模。；复杂角色距离场可… |

### 地形、山谷、沙漠与自然场景（8）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/状态与模拟/多 Pass 管线。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #6 Rainforest / 程序化山地雨林渲染器 | 5 | 封顶 | 复杂自然场景可以靠“高度场 + 远景假植被 + 云层 + 调色”组合出来。；解析噪声导数能让地形和云法线更稳。；远处树木不必建模，用椭球体群和噪声就能读成森林。；自反馈 buff… |
| #726 ValleyRace / 面向速度感的多 pass 程序场景 | 5 | 参考 | 高速飞行场景可以先写 getPathOffset，让地形、相机和目标物都围绕同一条路径同步。；飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精… |
| #257 Homeward / 多 pass 峡谷飞行短片 shader | 5 | 封顶 | 对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。；主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。；地形 pa… |
| #19 Tribute - Journey! / Journey 风格的程序化沙漠场景 | 5 | 封顶 | 复杂场景要建立材质 ID，而不是只返回距离。；角色、地形、云、道具分模块写，最后在 map 统一组合。；风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛… |
| #119 English Lane / 无限英式乡间小路场景系统 | 5 | 封顶 | 场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。；多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。；行走/飞行相机不仅移动位… |
| #182 Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 5 | 封顶 | 复杂机械残骸可以由镜像、盒体、六边形截面和随机小块叠加构成。；远景叙事感可以用小人剪影、巨大物体和强方向光建立尺度。；过程地形不必完全真实，层状噪声和暖色天空足以支撑电影感。；竞… |

### 星空、星云、行星与宇宙尺度（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/后处理/Bloom_Glow、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层 | 5 | 封顶 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bl… |
| #63 Planet Shadertoy / 程序化行星飞行 demo | 5 | 封顶 | 大场景可以拆成独立求交模块，再由 maxd 控制遮挡顺序。；根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。；环带可以用 hash + 体素步进生成小行星群… |
| #879 Space Race / 大型单 pass 太空赛车 raymarch shader | 5 | 参考 | 同一条 path() 可以同时驱动镜头、主体运动、赛道坐标变换和 HUD 曲线，能让复杂场景保持同步。；glow trap 不需要真实体积光：在 raymarch 中记录到发光部… |
| #960 I've seen... / 太空、星云或天体视觉效果 | 5 | 参考 | 把外部纹理/音频/视频等输入当作可替换资源层。；大型场景组织、材质 ID、模块化与镜头：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。；技术实现/几何生成/解… |

### 云、雾、烟与体积积分（3）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/音视频与输入/纹理采样、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #496 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 5 | 参考 | 把 Rayleigh/Mie 密度函数和云密度统一到 densities，后续散射积分就能同时处理天空和云。；视线 8 步、光线 4 步的低步数散射可以在单 pass 中保持可用… |
| #327 Morning Commute / 清晨列车通勤场景 | 5 | 封顶 | 室内场景可以把“窗外强光 + 室内重复结构”作为主要视觉组织方式。；Godrays 单独放半分辨率 buffer，成本低且便于后期叠加。；深度信息不仅用于遮挡，也能驱动远景 bl… |
| #865 Rainy London / 太空、星云或天体视觉效果 | 4 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定… |

### 水体与海面（2）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #500 Venice / 夜间运河城市 SDF 场景 | 5 | 参考 | 用 building index -> hash params 能快速生成重复但不完全相同的城市街景。；几何 material id 随距离一起返回，方便命中后分材质着色。；水面… |
| #83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 5 | 封顶 | 水面反射可以在 skyRay 和 SDF 场景之间切换，得到环境与物体共同反射。；后处理分 pass 做 bloom、ACES 和 TAA，是大型 shader 保质感的重要结构… |

### Shader 内应用、小游戏、GUI 与文字系统（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/音视频与输入/键盘、技术实现/音视频与输入/纹理采样。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #256 Turn n' Burn / 多 pass 飞行演示 shader | 5 | 封顶 | 复杂场景可以按“状态、环境、主体、后期”拆成多个 pass。；车辆/飞机类主体适合单独 buffer 渲染，便于和地形分辨率、采样策略分开优化。；导弹、爆炸、烟迹这类短生命周期对… |
| #95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | 5 | 封顶 | CRT 效果要分成内容纹理、屏幕曲面、子像素/扫描线、玻璃/外壳、环境反射和摄影后处理，而不是只加一层 scanline。；反馈 buffer 可以作为字符显存、命令行状态和相机… |

### Hash、随机、噪声与 fBM（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 4 | 核心 | Voronoi 最近点可以给对象 id，次近距离差可以给街道/边界。；随机楼高和楼层条纹足以让大量 box-like 建筑产生密度感。；对不连续高度场做局部 clamp，可以缓解… |
| #878 Morning city / Morning city 相关的程序视觉效果 | 4 | 核心 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；大型场景组织、材质 ID、模块化与镜头：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。；技术实… |

## 案例详解

### #992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/MttGz4
- 深读：[doc](../../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、Cubemap、音乐 FFT、Sound Pass 合成声音、Bloom_Glow
- Pass/Input：pass buffer 4，cubemap 1，image 1，sound 1；input texture 9，buffer 8，cubemap 1，music 1；预览 完整可预览

**为什么读它**

[SH16B] Mach 1 是一个程序化水体或海面效果。代码结构属于 cubemap + buffer + image，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它还会采样 cubemap、music、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 cubemap + buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：4289 - GLSL 字节数：124737 - 主要函数名：AtAddress, Blueprint, Blueprint_Grid, Blueprint_SampleDepth, Cam_GetCameraRay, Cam_GetUVFromWindowCoord, Cam_GetViewCoordFromUV, Cam_GetWorldToCameraRotMatrix, Cam_LoadState, Cam_StoreState, Cam_WorldToWindowCoord, CarInt_GetDispla…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#865 Rainy London / 太空、星云或天体视觉效果、#960 I've seen... / 太空、星云或天体视觉效果、#257 Homeward / 多 pass 峡谷飞行短片 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg

### #6 Rainforest / 程序化山地雨林渲染器

- 原站：https://www.shadertoy.com/view/4ttSWf
- 深读：[doc](../../../deep-generated/shaders/4ttSWf-Rainforest.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、高度场追踪、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。

**做法拆解**

它是 Buffer A 自反馈 + Image 后处理。Image pass 只采样 Buffer A 并加暗角；核心全部在 Buffer A。 Buffer A 分为几个明确模块： - hash/noise/fbm，并且有 analytic derivative 版本。 - terrainMap / terrainMapD 生成高度场和解析法线。 - treesMap 用网格 hash 放置椭球树冠，再用噪声扭曲。 - cloudsMap / renderClouds 生成云体和云影。 - 主函数先 raymarch 地形和树 envelope，再根据命中对象分开着色。 - 末尾读取上一帧 camera matrix 和颜色，做 reprojection 平滑。

**独特亮点**

复杂自然场景可以靠“高度场 + 远景假植被 + 云层 + 调色”组合出来。；解析噪声导数能让地形和云法线更稳。；远处树木不必建模，用椭球体群和噪声就能读成森林。；自反馈 buffer 可以用来稳定昂贵场景。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#101 Tree in the wind / 全程序的风中枫树场景、#726 ValleyRace / 面向速度感的多 pass 程序场景、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#119 English Lane / 无限英式乡间小路场景系统

**边界与注意**

- 构图强绑定固定相机，移近后树会暴露为假椭球。
- 代码注释有严格用途限制；本地理解可以，后续训练/公开/商用要过滤。
- 本地截图需要等待几秒，单帧早期结果不够代表最终质量。

### #595 Elephant / 复杂的 procedural SDF 象群场景

- 原站：https://www.shadertoy.com/view/4dKGWm
- 深读：[doc](../../../deep-generated/shaders/4dKGWm-Elephant.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue_restricted_source）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、曲线_线段距离、SDF_Raymarching、纹理采样、视频输入、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 2，common 1，image 1；input texture 6，buffer 3；预览 完整可预览

**为什么读它**

一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是四 pass 作品。Common 提供 IQ 常见 SDF 工具：smooth min/max、segment、ellipsoid、Bezier 距离、三平面采样、hash、球面采样、camera basis 等。Common 顶部是 MIT 工具代码，但 Buffer A、Buffer B 和 Image 顶部都有更严格的教育展示/不可分发限制，Image 还明确禁止用于训练 AI 模型。 Buffer A 是背景和预累积 pass。它用简化大象 SDF 参与阴影/AO，同时渲染地面、灌木、树、远山和天空。USE_REPROJECTION 开启后，Buffer A 在左下角几个像素写入上一帧相机矩阵，再把当前帧世界点重投影到上一帧做 temporal averaging。 Image pass 负责高细节前景象。mapElephant 和 mapSmallElephant 用 ellipsoid、Bezier trunk/tusk、segment legs、ear cut、eye cut 和 smooth union 组合象体。matInfo 同时记录鼻子位置、耳朵位置和材质局部参数。着色时按材质 id 分 body、teeth、eyeball，用三平面纹理、ray differentials、AO、软阴影、树叶 dapples、Fresnel/SSS/specular 做近景材质。 Buffer B 是景深 gather。它从 Buffer A/Image 合成结果读取颜色和深度，围绕当前像素采样 11x11 邻域，根据与 focus=7.0 的深度差计算 circle of confusion，只累积落在半径内的样本。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、…

**独特亮点**

复杂角色 SDF 可以按解剖部件拆成 ellipsoid、Bezier 管、segment limb 和 thin shell，再用 smooth boolean 统一。；matInfo 在 distance 函数中顺手输出局部坐标，可用于鼻纹、耳朵渐变、牙齿渐变等材质。；前景高细节和背景简化体分 pass 渲染，能控制编译压力和局部质量。；在 buffer 角落写相机矩阵是 Shadertoy 中做重投影累积的实用技巧。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#115 Greek Temple / 程序希腊神庙场景、#353 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景、#29 Selfie Girl / 复杂的程序化角色 SDF shader、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 本地 renderer 对这个受限多 pass/纹理/景深链路的预览不完整，当前截图不能反映原始作品。
- 源码授权限制很强，只适合作为教育阅读和链接引用，不能纳入训练素材或复用代码。
- 场景是按固定相机构图优化的，换视角会暴露简化 bounding 和层级拆分假设。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #619 Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader

- 原站：https://www.shadertoy.com/view/XdyyDV
- 深读：[doc](../../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：体素、网格遍历与离散空间、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、解析几何求交、曲线_线段距离、SDF_Raymarching、体素_网格遍历、鼠标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/建筑材质。

**做法拆解**

这是一个 2686 行的超大型单 Image pass，源码开头已经说明核心是 DDA、raytrace 和 raymarch 的组合。它先用平面求交关闭地面和高速路的远处破洞，再用 traceBuildings 在规则城市网格里做 3D DDA 遍历。每个 cell 会随机切分成 4 个建筑包围盒，先 raytrace 包围盒，再进入 rayMarchParametricBuilding 对具体建筑/屋顶形体做 SDF march。 高速路和路灯、LCD 牌、桥墩、地面边缘等不走建筑 DDA，而是在 sd_RayMarchedCityBits 里作为全局 SDF 组件独立 march。evalHighway 通过曲线最近点计算道路中心线距离，后续道路宽度、斑马线、导流线、桥墩和建筑裁切都复用这个距离。 surfaceColor 负责把几何命中类型转为材质细节：高速路标线、道路编号、常规街道路标、斑马线、LCD 面板里的飞机/爱心/星星/乌贼小图案都在这里程序生成。shadeCity 使用手写 sky probe 近似 Hosek 天空、GGX/Fresnel 函数、AO、阴影射线和少量“建筑反弹光”来统一城市光照。 相机系统也很完整。getCamera 在 7 个 camera 段之间循环，包括路面驾驶、螺旋飞行、屋顶咖啡视角、桥下街景、直线飞行、LCD 近景和等距飞行。mainImage 组装 view ray，调用 traceCity 做主命中和阴影，再叠加远处 airliner silhouette，最后交给 shadeCity 出图。

**独特亮点**

大型城市不适合全场景蛮力 raymarch，可以先用 DDA 定位 cell，再对局部包围盒和局部 SDF 求交。；道路中心线最近点距离可以同时服务道路几何、标线、桥墩、灯具和建筑裁切。；复杂材质可按命中类型集中在 surfaceColor 中生成，避免几何函数混入太多上色逻辑。；多 camera 时间段能把同一程序场景包装成 cine shader，方便展示尺度和细节。；手写天空探针拟合比完整大气散射便宜，适合城市远景照明。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#836 You Are Here / 程序化沙发静物场景、#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果

**边界与注意**

- 源码明确提到没有 AA，远处线条和细小几何会闪烁。
- WebGL 编译和运行都很重，首帧需要更长等待；本地截图用 9 秒 settle 才稳定出图。
- 单文件规模很大，二次改写需要先按 trace、camera、material、city bits 拆模块理解。

### #811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层

- 原站：https://www.shadertoy.com/view/MdGfDG
- 深读：[doc](../../../deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、地形、山谷、沙漠与自然场景、键盘、音乐 FFT、抗锯齿
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14，keyboard 2，texture 2，volume 2；预览 视觉可预览

**为什么读它**

Space Glider 2020 VR 是一个自然景观场景，包含地形、天空或云层。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 keyboard、texture、volume 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：11456 - GLSL 字节数：408937 - 主要函数名：B2bearing, Linfinity, NDF, NDFdisk, NDFintegral, NDFphase, aaa_box, aaa_cov, aaa_disk, aaa_hline, aaa_interval, aaa_interval2, aaa_line, aaa_rect, aaa_ring, aaa_step, aaa_ste…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#726 ValleyRace / 面向速度感的多 pass 程序场景、#101 Tree in the wind / 全程序的风中枫树场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-MdGfDG-Space_Glider_2020_VR/thumbnail.jpg

### #871 Non-Euclidean world / 以 face traversal 和 portal trans...

- 原站：https://www.shadertoy.com/view/WsXcWn
- 深读：[doc](../../../deep-generated/shaders/WsXcWn-Non-Euclidean_world.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_non_euclidean_keyboard_feedback）
- 技术标签：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 1，common 1，image 1；input keyboard 2，buffer 1，texture 1；预览 视觉可预览

**为什么读它**

Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”“SDF 建筑交互”的高价值样本。

**做法拆解**

代码分 Common、Buffer A、Image。Common 定义键盘码、RGB565 打包/解包、SDF 基元、hit interval、距离函数和若干几何辅助。Buffer A 是主要渲染层，Image 做 SSAO、outline、叠加显示和 vignette。 Buffer A 的核心不是传统 raymarch 一个连续场，而是 castRay() 在多个 face 之间追踪。场景被拆成 face 0..3，每个 face 有自己的柱、拱、地形和水面。射线前进时遇到边界会通过 portal/face transition 进入另一个面，从而形成非欧几里得连接。navigate() 用同样规则推进摄像机和测地线路径，使相机运动也遵守空间拓扑。 几何上，sdPillar()、sdArchA()、sdArchB()、sdFace0() 到 sdFace3() 负责柱体、拱门和面内结构；floorH() 使用纹理生成地形/水面高度。命中后会做 POM 式地面细节、二次 cast 计算阴影/光照，并把颜色通过 packColor() 压进 buffer，同时把 glow 和 depth 写到额外通道。 Image pass 读取 Buffer A，解包颜色、深度和 glow。ssao() 使用 16 个邻域采样做屏幕空间遮蔽，outline() 生成轮廓增强。键盘 S 会切换叠加/灰度显示，D 和 F 分别影响 glow/light 的显示状态。鼠标可用来沿测地线路径 scrub。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|--…

**独特亮点**

非欧几里得效果可以通过 face graph 和 portal transition 实现，不必真的构建三维曲面。；castRay() 和 navigate() 共享空间跳转规则，保证渲染和相机路径一致。；Buffer 中打包颜色、depth、glow，再在 Image pass 做 SSAO/outline，是复杂场景的实用拆法。；键盘输入可以作为调试开关，控制 glow、light、overlay 等可视化层。；闭合测地线适合生成循环镜头，方便展示空间拓扑。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#726 ValleyRace / 面向速度感的多 pass 程序场景、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#101 Tree in the wind / 全程序的风中枫树场景

**边界与注意**

- 代码量大，几何、拓扑和后处理耦合较深，初学者不适合从这里入门 raymarch。
- 本地预览若没有键盘/鼠标输入，只能看到默认自动路径，不能完整验证所有交互状态。
- 非欧效果来自离散 face 跳转，和物理意义上的连续曲率空间不是同一层级。

### #498 Ishigami Kouko / 大型程序化漫画角色 shader

- 原站：https://www.shadertoy.com/view/lcV3Dt
- 深读：[doc](../../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿、多 Pass 管线、反馈 Buffer 与时间累积、曲线_线段距离、SDF_Raymarching、2D SDF 图形、键盘、鼠标
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发体积，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

三 pass：Common 提供工具函数、SDF、Bezier、quaternion、hash/noise 和 buffer memory 宏；Buffer B 用几个像素存鼠标旋转状态；Image 做角色建模、纹理和渲染。Buffer B 的 POINTER_ROT/TIME/PRESS/MOUSE 通过 texelFetch(iChannel2, ivec2(P),0) 读取上一帧状态，拖动鼠标时写入当前 quaternion，松开后用 quaternionLerp 在 RECOVER_TIME=2 秒内回正。 Image pass 的基础身体由 animeHead、neck、body 组成。头部用额头 ellipsoid、下巴 round cone、脸颊 ellipsoid、鼻梁/下颚平面切除和鼻子 pyramid 组合；身体和手臂用 capsule/segment 组合。材质不是贴图，而是把命中点投影到局部 2D 坐标后调用 getEyeTexture/getNoseTexture/getLipTexture/getScarTexture/getEarTexture/getFlushTexture，这些函数大量使用 Bezier、ellipse、capsule 和 line distance 画漫画眼、眉毛、嘴、疤痕和红晕。update 以 12fps 量化时间生成眨眼，并把根骨骼随时间轻微旋转。 头发单独处理：animeHair 用两个 sdRoundCone 形成粗略发体，并把极角/纵向参数写进 material；getHairTexture 在这个参数空间画条状发束、刘海、侧发和高光。主函数先 march 身体，再两次 marchHair：一次从 HAIR_FAR 反方向 march “背面”头发，一次从近处正向 march 前发，按深度覆盖到基础角色上。 补写时先打开本地 GLSL 和预览结果，…

**独特亮点**

角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。；眨眼/表情参数集中在 FacialInfo，比直接改几何更容易做动画。；头发用独立 marching 并分前后两次覆盖，是处理透明/遮挡关系的实用技巧。；小 buffer 像素可以作为跨帧交互状态内存，适合存相机旋转、按键和鼠标状态。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#595 Elephant / 复杂的 procedural SDF 象群场景、#29 Selfie Girl / 复杂的程序化角色 SDF shader、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 当前本地 renderer 没有成功跑出 Image/Buffer B 的有效结果，预览为黑屏。
- 代码体量大且大量参数手调，换角色或表情需要理解局部坐标和 Bezier 线稿。
- 黑白漫画风主要靠程序线条和二值混合，抗锯齿依赖 pixelSize，分辨率变化需复查。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形 是否真的构成画面主体；结合本地预览能力“视觉可预览”补截图判断。

### #830 Wonderland / 单 pass SDF 童话 diorama

- 原站：https://www.shadertoy.com/view/W3fBR7
- 深读：[doc](../../../deep-generated/shaders/W3fBR7-Wonderland.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_wonderland_sdf_diorama）
- 技术标签：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染、云、雾、烟与体积积分、解析几何求交、SDF_Raymarching、鼠标、Bloom_Glow、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。

**做法拆解**

这是单 Image pass 的超大型 SDF 场景，核心是把很多语义对象拆成独立 SDF 和 paint 函数。前半部分提供 hash、近似 sin/cos、SDF primitive、repeat、smooth min/max、extrusion、polar repetition 等工具。主体对象包括： - sdBifrost()：彩虹桥/传送门路径。 - sdCastle() / sdCastleTower() / sdMainBuilding()：远处城堡、塔楼、女儿墙。 - sdCloudLayer()、sdGrassyMountain()：传送门内世界的云层和山。 - sdAlice()、sdBunny()、sdMushroom()、sdTalkingFlowerPlant()、sdFlowerBed()：角色和小物件。 mainWorld() 负责前景 diorama，portalWorld() 负责传送门后的世界，map(p, inside, riFlags) 根据 ray 是否穿过 portal 切换世界。为了控制性能，getRayIntersectionFlags() 先用一组 object bounding boxes 判断这条 ray 可能碰到哪些对象，再用 bitmask 控制 map() 里只评估相关对象。 castRay() 最多 256 步 raymarch；当 ray 穿过 portal_intersect() 的圆盘平面时切换 inside，并额外累积 portal torus 的 glow。render() 命中后做 normal、AO、soft shadow、fresnel、…

**独特亮点**

大型 SDF 场景应该按对象拆分 sdObject() 和 paintObject()，否则难以维护。；ray 级 bounding box bitmask 是降低复杂 SDF map 成本的实用办法。；传送门可用“穿过圆盘后切换 inside/world”的状态实现，不必真的递归渲染。；卡通 diorama 需要几何、材质、轮廓尺度和调色共同设计。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#726 ValleyRace / 面向速度感的多 pass 程序场景、#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#595 Elephant / 复杂的 procedural SDF 象群场景

**边界与注意**

- 单文件 1700 多行，编译和维护成本都高。
- 作者也在注释中提到性能和编译时间仍需优化。
- 场景语义很强，局部函数复用价值高于整体直接复用。

### #63 Planet Shadertoy / 程序化行星飞行 demo

- 原站：https://www.shadertoy.com/view/4tjGRh
- 深读：[doc](../../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、水体与海面、地形、山谷、沙漠与自然场景、高度场追踪、体素_网格遍历、Sound Pass 合成声音、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

**做法拆解**

Image pass 超过 1400 行，Sound pass 生成风声。场景由多个成熟模块拼合：星空、行星球体、环带小行星、海面、地形、大气散射、镜头光斑和相机路径。 cameraPath 按时间段插值相机位置、目标和 up 向量。mainImage 先生成星空，再调用 renderPlanet，然后用 renderAtmospheric 叠大气。renderPlanet 根据相机是否接近表面切换细节：远处看球体和云/海/地形整体，近处调用 renderTerrain 或 renderSea。环带部分用 DDA 式体素遍历和 hash 分布小天体，不是贴一张环纹理。

**独特亮点**

大场景可以拆成独立求交模块，再由 maxd 控制遮挡顺序。；根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。；环带可以用 hash + 体素步进生成小行星群，避免依赖模型资产。；Sound pass 可用噪声生成风声，给飞行场景补足沉浸感。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市、#101 Tree in the wind / 全程序的风中枫树场景、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 本地截图有接缝/黑带瑕疵，需要后续用更高质量宏或原站环境复核。
- 代码体量大且混合了多个作者技术，后续重用必须保留来源和许可证约束。
- 这类综合场景不适合直接作为“单一技巧”训练样本，应拆成行星、大气、海面、环带等子主题理解。

### #155 Ladybug / 高度手工建模的 IQ 微距 SDF 场景

- 原站：https://www.shadertoy.com/view/4tByz3
- 深读：[doc](../../../deep-generated/shaders/4tByz3-Ladybug.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。

**做法拆解**

Buffer A 是主渲染，Image pass 做景深后处理。mapLadyBug 用多个 ellipsoid、smooth min/max、细线段 SDF 组合出瓢虫身体、头、斑点、腿和触角，并给不同部件分配材质 ID。mapMushroom、mapGrass、mapMoss、mapCrapInTheAir 等函数构建蘑菇、草、苔藓和空气中的散景点；terrain 给地面一点波动。 mapShadow 先处理地形、蘑菇、草和瓢虫，并用 bounding volume 加速；map 再加入空气中颗粒。raycast 256 步 sphere tracing 命中场景；materials 根据材质 ID 返回颜色、粗糙度、法线扰动、AO、SSS 和反射遮蔽；lighting 混合太阳、天空、背光、SSS、Fresnel 和 specular。Image pass 读取 Buffer A 的颜色和深度，用大范围采样根据 coc 做 depth of field。

**独特亮点**

有机角色可以用多个 ellipsoid 和线段 SDF 拼出，关键是材质 ID 和局部扰动。；微距感来自近景遮挡、强景深、散景点和低机位，而不仅是模型本身。；materials 将颜色、粗糙度、SSS、normal 和遮蔽一起返回，是复杂 SDF 场景的好结构。；后处理 DOF 用深度通道驱动，适合把昂贵主渲染和相机效果分开。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#115 Greek Temple / 程序希腊神庙场景、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#29 Selfie Girl / 复杂的程序化角色 SDF shader

**边界与注意**

- 源码和 Image pass 均带 IQ 的严格限制，包括不能训练 AI 模型；本报告只做本地理解。
- 作者说明渲染很慢，不适合作为实时复杂场景模板直接套用。
- 单篇报告只能概括整体，瓢虫建模、草叶实例化、DOF 都值得拆成独立文档。

### #436 Green Field Diorama / 多 pass 的 stylized SDF diorama

- 原站：https://www.shadertoy.com/view/7dSGW1
- 深读：[doc](../../../deep-generated/shaders/7dSGW1-Green_Field_Diorama.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、Bloom_Glow、色调映射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

**做法拆解**

三类 pass：Common 放 SDF、材质、raymarch 与水体逻辑；Buffer A 是主渲染；Buffer B 生成金字塔 bloom；Image pass 读取主图和 bloom 后做 ACES tonemap。 Common 中 map 用材质 id 组合地块、挖出的水坑、草层、树干、树叶、石头等。树干由 cone、ellipsoid root 和噪声位移构成；树叶用 polar repetition 生成三个圆冠；地块和水坑用 rounded boolean 操作。mapWaterVolume 单独描述可动画水体，applyWaterVolume 沿视线检查水体并混入蓝色吸收、高光和 fresnel。主 shading 由 calcAO、calcSoftshadow、calcColor 和 sky color 组成。

**独特亮点**

小型场景可以用材质 id 贯穿 map -> shade，避免每个物体单独渲染。；Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded difference 做软边。；水体可独立于主 SDF marching，作为体积/透明层后混合。；Bloom 单独放 Buffer B，Image pass 只负责合成和 tonemap，结构清晰。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#358 Alien corridor / 多 pass 异星有机走廊、#871 Non-Euclidean world / 以 face traversal 和 portal trans...、#155 Ladybug / 高度手工建模的 IQ 微距 SDF 场景

**边界与注意**

- 代码量较大，树、草、水和后期强耦合在同一 Common 文件里。
- stylized 材质依赖手调颜色，不是可复用 PBR 材质库。
- 自动截图只覆盖一个相机时刻，不能展示水面动画和鼠标视角控制。

### #496 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...

- 原站：https://www.shadertoy.com/view/cdlyWr
- 深读：[doc](../../../deep-generated/shaders/cdlyWr-Imposter_Syndrome.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、水体与海面、火焰、极光、闪电、等离子与能量线、高度场追踪、鼠标、纹理采样、fBM_多层噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。

**做法拆解**

单 Image pass，但代码是一个组合天气系统。前半部分定义大量宏开关和参数：云密度、rain/snow/fireworks、Rayleigh/Mie 散射、海面、月亮、太阳、aurora 等。densities 在大气高度 h=length(pos-C)-R0 上返回 Rayleigh 和 Mie 密度，并在 mincloudheight/maxcloudheight 之间把 cloud(pos+wind,t) 加入 Mie；rain/high-cloud 也作为额外密度项合入。 scatter 是天空主积分：先用 escape 求射线离开大气球的距离，再走 8 步视线积分，每步又用 4 步朝光源做 optical depth，累积 Rayleigh、Mie、太阳/月亮和 aurora 相关项。stars、meteorstorm、fireworks、lensFlare 等屏幕/方向空间函数随后叠加到颜色里。海面部分来自 Seascape 风格高度场：seaMap/seaMapHigh 叠加多 octave choppy wave，seaheightMapTracing 用二分式 height map tracing 找水面，seaGetNormal 算法线，getSeaColor 用 Fresnel、sky reflection、specular 和月光高光生成水色。最后主函数根据鼠标/默认太阳位置调参，混合天空和 getPixel 返回的海面颜色，再做 saturation、vibrance 和 hue shift。

**独特亮点**

把 Rayleigh/Mie 密度函数和云密度统一到 densities，后续散射积分就能同时处理天空和云。；视线 8 步、光线 4 步的低步数散射可以在单 pass 中保持可用帧率。；海面单独作为 height-field tracing，再和天空颜色按视线方向混合，是环境 shader 的常见拆法。；用宏开关保留多个天气模块，适合作为实验合集，但需要文档化默认组合。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#830 Wonderland / 单 pass SDF 童话 diorama

**边界与注意**

- 代码主要是多来源 shader 的整合，参数耦合很强，维护和移植成本高。
- 大量宏默认关闭，单帧截图不能代表全部功能。
- 物理量和美术调参混在一起，调太阳高度会连带影响散射、海面和星空可见度。

### #665 On the salt lake / 单 pass SDF 人物步行动画

- 原站：https://www.shadertoy.com/view/fsXcR8
- 深读：[doc](../../../deep-generated/shaders/fsXcR8-On_the_salt_lake.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_character_walk）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、曲线_线段距离、SDF_Raymarching、色调映射、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。

**做法拆解**

代码结构为单 Image pass，无外部输入，复杂度 high。它通过一组关键帧骨骼点驱动 SDF 人物：头、肩、肘、腕、髋、膝、踝、脚等数组存 8 个步态关键姿势，getPos 按时间插值并把人物沿 x 方向持续推进。角色、背包、帽子、茶壶、骨头和地面石块都在同一个 map 里组合。 主要技术归类为：SDF character modeling、keyframed walking animation、capsule/ellipsoid body parts、procedural backpack props、Bezier teapot SDF、bone SDF、salt flat noise material、AO/SSS-like shading。 - GLSL 行数：610 - GLSL 字节数：21697 - 主要函数名：getPos, sdMan, sdBone, sdTeapot, sdBezier, sdCap, sdCap2, map, Trace, doColor, doBumpMap, normal, calcAO, setCamera - bufferReads: 0 - textureSamples: 0 - loops: 4 - noiseMentions: 8 - raymarchMentions: 0 - sdfMentions: 61 - lightingMentions: 4 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Im…

**独特亮点**

角色 SDF 可用关键帧关节点驱动，不必在 shader 内实现完整骨骼蒙皮。；对手脚、背包这类随身体局部运动的部件，先构建局部 basis，再在局部空间建模。；复杂角色距离场可以按包围距离裁剪，只在角色附近计算完整细节。；Bezier 距离适合做茶壶把手、背包绳、曲线饰件等小道具。；材质 id 与距离同时返回，方便统一 raymarch 后按部件上色。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#115 Greek Temple / 程序希腊神庙场景、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用和再分发要遵守非商业和相同方式共享限制。
- 步行动画是手工关键帧插值，不是物理步态或 IK 系统。
- 人物比例、装备和相机强绑定；换角色姿态需要重写大量数组和局部 basis。

### #726 ValleyRace / 面向速度感的多 pass 程序场景

- 原站：https://www.shadertoy.com/view/MlKGWK
- 深读：[doc](../../../deep-generated/shaders/MlKGWK-ValleyRace.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input_motion_blur）
- 技术标签：地形、山谷、沙漠与自然场景、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Cubemap、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 2，image 1；input buffer 4，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。

**做法拆解**

代码结构为 Buffer A 主渲染 + Buffer B 运动模糊/稳定 + Image 调色，复杂度为 medium-high。Buffer A 负责场景几何、相机、天空和部分运动数据；Buffer B 根据上一帧/当前相机方向做多点采样；Image 做 smoothstep、噪声和 gamma。 主要技术归类为：procedural canyon terrain、SDF spaceship、raymarching/height-field hybrid、texture-driven fbm terrain、triplanar texture、cubemap reflection、camera path choreography、motion blur buffer、postprocess grading。 - GLSL 行数：886 - GLSL 字节数：24839 - 主要函数名：_mapEnv, checkCamStill, doEnv, doShip, doSky, fbm, fbmHI, fbmLO, getCamCurvature, getCamDirection, getCamPos, getCamRotation, getCurvature, getMapHeight, getPathOffset, getShipDirection, getShipPos, getShipRoll, getShipRotation, getShipVelocity, getTexColor, grad, gradEnv, groundDetail, lobe, lookat, mainImage, map, m…

**独特亮点**

高速飞行场景可以先写 getPathOffset，让地形、相机和目标物都围绕同一条路径同步。；飞船这类小物体可用包围盒先裁剪，再做局部 SDF raymarch，成本比全场景高精度 SDF 低。；极坐标重复适合做圆盘/UFO/涡轮等径向重复形体。；用 Buffer A 的少量像素存相机方向/矩阵，再让 Buffer B 做屏幕空间采样，是 Shadertoy 风格 motion blur 的实用模式。；三平面贴图 + 纹理 fbm + 层纹可以快速做出峡谷岩壁，不需要真实 mesh。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#101 Tree in the wind / 全程序的风中枫树场景

**边界与注意**

- 地形高度和飞船路径是程序写死的镜头演出，不是通用飞行游戏物理。
- 依赖纹理和 cubemap 输入；缺少这些资源时地形噪声、飞船磨损和反射都会变弱。
- motion blur 依赖 Buffer A 底部像素存储相机数据，本地渲染器需要保留这些特殊像素，不能随意裁剪。

### #757 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景

- 原站：https://www.shadertoy.com/view/mdB3Rh
- 深读：[doc](../../../deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_alien_scene_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、半透明、次表面散射与有机材质、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、次表面散射、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。

**做法拆解**

这是单 Image pass 的大型 SDF 场景建模。基础工具包括 box、cylinder、capsule、torus、smooth min、polar repetition、弯曲 bend() 和 repeat。场景被拆成多个高层函数： - walls()：圆筒状墙体、重复管线、侧管、骨架球状节点。 - dais()：中心圆形平台、齿轮状外环、径向支架。 - chair()：座椅、管道、椅背、躯干、肩部、手臂和头部等生物机械形体。 - scope() / mounts()：前方长管瞄具和连接支架。 map() 把墙体、平台、座椅、瞄具和支架组合成完整 SDF。为了性能，很多部件先做 bounding distance early return，远离时不计算细节。scene() 最多 120 步 raymarch，命中后 N() 做四点法线，lights() 计算主光、反向光、天光、AO、shadow、subsurface scattering 近似和噪声调制，fog() 按空间位置混入冷蓝雾。mainImage() 在 30 秒周期内移动相机并加入蓝色调、暗角和颗粒。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

复杂 SDF 场景适合拆成语义部件函数，而不是把所有距离逻辑堆在一个 map() 中。；每个部件先用粗 bounding distance early return，可显著减少细节计算。；polar repetition、bend、smooth min 很适合生物机械和管线结构。；电影感来自建模、雾、颗粒、暗角和相机运动的组合，不只是材质。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#830 Wonderland / 单 pass SDF 童话 diorama、#208 Tokyo / 雨夜东京街景 shader、#726 ValleyRace / 面向速度感的多 pass 程序场景、#879 Space Race / 大型单 pass 太空赛车 raymarch shader

**边界与注意**

- 源码经过 shader shrinker 处理，变量紧凑，学习时需要重新格式化和分块。
- 许可为 CC BY-NC-SA 3.0，不适合作为商业项目直接派生。
- 所有几何都在单 pass 中实时计算，扩展更多物体会很快触碰性能上限。

### #836 You Are Here / 程序化沙发静物场景

- 原站：https://www.shadertoy.com/view/fdSGRy
- 深读：[doc](../../../deep-generated/shaders/fdSGRy-You_Are_Here.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、色调映射、Domain Warping、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。

**做法拆解**

代码结构为 self-feedback buffer + image，复杂度为 medium-high。Buffer A 做场景 SDF、路径追踪和逐帧累积；Image 对累积结果做曝光、gamma、ACES 和调色输出。 主要技术归类应收敛为：4k executable graphics、SDF furniture modeling、procedural sofa wrinkles、wood grain shader、stylized procedural clouds、Monte Carlo path tracing、multi-bounce accumulation、ACES color grading。 - GLSL 行数：735 - GLSL 字节数：20483 - 主要函数名：Luma, aces, calcNormal, cloud, cloudDist, draw, env, erot, fBox, fBox2, fHalfCapsule, getConeSample, getSampleBiased, hash12, hash22, hash31, mainImage, ortho, pR, pReflect, rndunit, scatterclouds, skyTex, smax, smin, smoothbump, sum, swirl, unlerp, vmax, vmax2, vmin2, voronoi, warp - bufferReads: 2 - textureSamples: 0 - loops: 9 - noiseMentions: 2 - raymarchMentions:…

**独特亮点**

对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。；高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。；复杂静物可以用短路径追踪 + buffer 累积获得柔和光照，不必写完整离线渲染器。；直接光使用 cone sample，能让阴影和高光有轻微面积光质感。；把场景渲染和最终调色拆成 Buffer/Image，便于保存 raw accumulation 并统一做 ACES/gamma。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

**边界与注意**

- 画质依赖多帧累积，初始帧会有噪声。
- 几何参数高度手调，适合作为建模方法参考，不适合直接参数化复用。
- 沙发、木纹和云的实现都围绕固定构图优化，换相机角度时需要重新检查瑕疵。

### #879 Space Race / 大型单 pass 太空赛车 raymarch shader

- 原站：https://www.shadertoy.com/view/XtfGzj
- 深读：[doc](../../../deep-generated/shaders/XtfGzj-Space_Race.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_raymarch_vehicle）
- 技术标签：星空、星云、行星与宇宙尺度、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、SDF_Raymarching、鼠标、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。

**做法拆解**

这是 single image pass。代码把车、赛道、隧道、星空、行星、HUD 都写在一个 fragment shader 中。 关键路径： - path(ti) 生成赛道中心线，mainImage() 用它同时驱动车位置、车朝向和相机路径。 - carcarDE() 是车体距离估计器，组合车壳、涡轮、叶片等形体；carcarCE() 用同一坐标系给车身和涡轮分配颜色。 - tunnel(z) 负责周期性隧道段；tubes(pos) 是赛道两侧发光管。 - de(pos) 是场景距离函数。它先把坐标移到赛道局部空间，再用 fold/fractal 构造赛道和坑道，把发光管、隧道和车体距离合并，同时用 minT、minL 记录 glow trap。 - raymarch(from, dir) 最多走 RAY_STEPS，命中车体时会做一次反射；未命中时渲染星空、太阳方向 glow、行星和 atmosphere。 - shade() 汇合直接光、管道光、车灯/涡轮 glow、AO、阴影和材质色；showtrack() 绘制 HUD 里的赛道曲线。 - mainImage() 默认无鼠标时自动在前后镜头之间切换；鼠标按下后可调视角。iChannel1 被当作噪声纹理使用，用于固定机位偏移和行星表面噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/256f...jpg | 0:4dfGRr |

**独特亮点**

同一条 path() 可以同时驱动镜头、主体运动、赛道坐标变换和 HUD 曲线，能让复杂场景保持同步。；glow trap 不需要真实体积光：在 raymarch 中记录到发光部件的最小距离，末尾按距离反推辉光即可。；车体也可以是距离函数，不一定需要模型资源；但这种写法更难编辑和复用。；用宏保留 LOW_QUALITY、NO_HUD 等分支，适合性能调试和本地兼容。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 代码高度手调，许多全局变量在 de()、shade() 和 raymarch() 之间共享，结构上不适合直接工程化拆分。
- 赛车不是模型资产，想替换车形需要改 SDF，而不是换 mesh。
- 阴影、反射、HUD 和背景都在一个 pass 中，局部改动容易影响整体性能和画面稳定性。

### #883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

- 原站：https://www.shadertoy.com/view/llsXRX
- 深读：[doc](../../../deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_eve_sdf_scene）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。它用椭球、球、胶囊和圆角盒组合机器人身体、头部面罩和远处残骸，用两套 raymarch 分别处理角色与地形，再通过暖雾、遮幅、闪烁和相机运动把场景统一成带叙事感的画面。适合学习 SDF 角色塑形、局部空间动画和 shader 镜头包装。

**做法拆解**

这是单 Image pass。源码把场景拆成两套距离场：近景 Eve 角色用 map，远景荒地和残骸用 mapTerrain。渲染时先求地形，再求角色；角色命中会覆盖地形颜色，最后用 fog、太阳眩光、vignette、letterbox 和 flicker 做统一镜头处理。 - 角色建模由 sdEllipsoid、sdSphere、sdCapsule 和 udRoundBox 组成。躯干是椭球减去球形成的白色壳体，头部是两个球的交/并关系再挖出面罩凹槽，手臂用对称后的椭球构成。 - mtxHead 是头部局部空间的关键。mainImage 根据时间生成头部旋转和平移，再把世界点乘进头部逆矩阵；这样脸部凹槽、眼睛纹理和头壳几何都能跟着头部姿态移动。 - map 返回 vec2(distance, materialId)。materialId 区分白色机身和黑色面罩，shade 再根据 id 选择材质。 - 面罩细节没有贴图模型，而是在头部局部 uv 上程序生成蓝色眼睛、横向扫描线和眨眼。sin(512.0*st.x + sin(512.0*st.y)) 给眼睛增加高频电子纹理。 - calcAO 和 calcSoftshadow 都直接采样角色 SDF。角色光照包含太阳漫反射、天空环境、背光、Fresnel 边缘反射和高光，使简单白色外壳不至于平。 - mapTerrain 用正弦大尺度起伏加一张噪声纹理形成地面高度，再在远处网格中按 hash 随机旋转 udRoundBox 作为残骸条块。 - 地形用 intersectTerrain 做最多 256 步 marching，角色用 intersect 做最多 10…

**独特亮点**

角色类 SDF 不一定需要很多 primitive；比例、局部空间和材质 id 往往比 primitive 数量更重要。；头、脸、眼睛这类局部细节适合用逆矩阵转到局部空间，避免在世界坐标里硬凑动画。；地形和主角可以使用两套 SDF/marcher，再在 render 层按命中距离和优先级合成。；远景残骸、石块、草丛可以用 hash grid 放置，配合雾隐藏重复感。；电影化后处理要和场景主题绑定：遮幅、暖雾、镜头闪烁在这里服务于荒地短片感，而不是单纯滤镜。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#115 Greek Temple / 程序希腊神庙场景、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#726 ValleyRace / 面向速度感的多 pass 程序场景、#332 Columns and Lights / 程序化地下柱廊 raymarch

**边界与注意**

- 原描述也说明作品未完成；手臂、动画、镜头和声音仍有可扩展空间。
- 角色不是骨骼模型或 mesh，没有真实拓扑、绑定和复杂姿态，只适合学习 SDF 角色造型思路。
- 地形高度非常简化，残骸也是低成本圆角盒实例；近看不会有完整环境资产的细节量。

### #960 I've seen... / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/ll3fz4
- 深读：[doc](../../../deep-generated/shaders/ll3fz4-I_ve_seen.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、体素_网格遍历、音乐 FFT
- Pass/Input：pass buffer 1，image 1；input texture 3，musicstream 1；预览 媒体缺失

**为什么读它**

I've seen... 是一个太空、星云或天体视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、path tracing / ray tracing、texture / media sampling。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。 - GLSL 行数：867 - GLSL 字节数：26536 - 主要函数名：Hsh, Hsh2, boxImpact, checkWindow, cylinderImpact, fewStars, flare, getCamPos, getNextPlan, getNextPlanBis, getRay, gndFactor, lava, lensflare3D, mainImage, map, mapGnd, metalPlate, moonGlow, shadTrace, shadTraceBis, shadow, sphereImpact, starGlow, stars, tex3D, texBump, trace, traceBis, traceGround, traceWindow, voxInfo, voxInfoBis, winGlow - bufferReads: 0 - textureSamples: 18 - loops: 6 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 15 - derivativeMentions: 0 Pas…

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；大型场景组织、材质 ID、模块化与镜头：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。；技术实现/几何生成/解析几何求交；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#865 Rainy London / 太空、星云或天体视觉效果、#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-ll3fz4-I_ve_seen.../thumbnail.jpg

### #256 Turn n' Burn / 多 pass 飞行演示 shader

- 原站：https://www.shadertoy.com/view/MlscWX
- 深读：[doc](../../../deep-generated/shaders/MlscWX-Turn_n_Burn.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、SDF_Raymarching、Cubemap、键盘、鼠标
- Pass/Input：pass buffer 3，image 1；input texture 8，buffer 6，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。

**做法拆解**

这是多 buffer 组合出的飞行场景。Buffer A 是数据 buffer，维护飞机运动、键盘控制、导弹发射/更新和效果开关。Buffer B 是 TERRAIN BUFFER，负责高度地形、森林/湖面/云、烟迹、导弹和爆炸等环境内容。Buffer C 是 PLANE BUFFER，用大量 SDF/距离函数拼出飞机、挂载舱、导弹和灯光。Image pass 再把飞机、地形和后期效果合成，加入 sun flare、爆炸 flare、色差和最终调色。 所以画面里“飞机在地景上空飞行”的关系并不是贴图叠加，而是状态 buffer 驱动相机和对象位置，地形 pass 与飞机 pass 各自渲染，再由 Image pass 做电影感合成。源码注释还说明了控制方式和优化开关，说明作者把它当作一个实时演示系统来组织。

**独特亮点**

复杂场景可以按“状态、环境、主体、后期”拆成多个 pass。；车辆/飞机类主体适合单独 buffer 渲染，便于和地形分辨率、采样策略分开优化。；导弹、爆炸、烟迹这类短生命周期对象可由数据 buffer 统一调度。；后期色差和 flare 能把不同 pass 的内容融合成更像镜头拍摄的画面。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#101 Tree in the wind / 全程序的风中枫树场景、#726 ValleyRace / 面向速度感的多 pass 程序场景、#257 Homeward / 多 pass 峡谷飞行短片 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，需要保留非商用/相同方式共享限制。
- 本地截图没有测试键盘和鼠标控制，只验证了默认飞行画面。
- 场景高度工程化，后续分类应同时标为 flight demo、terrain rendering、SDF vehicle、multi-pass game-like scene。

### #500 Venice / 夜间运河城市 SDF 场景

- 原站：https://www.shadertoy.com/view/MdXGW2
- 深读：[doc](../../../deep-generated/shaders/MdXGW2-Venice.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样、fBM_多层噪声
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。

**做法拆解**

单 Image pass，四个纹理输入分别用于 noise、墙面/地面材质、云/月噪声和 gallery 材质。path(time) 让相机沿运河前进，getXoffset(z) 让街道左右摆动。getBuildingInfo 依据 pos.z/BUILDINGSPACING 取得当前建筑 index 和 z 中心，并用左右符号区分河岸；getBuildingParams 通过 hash 给每栋楼高度、内缩、是否有廊道/阳台。 几何由 SDF/CSG 组成：baseBuilding 是带窗洞和窗格的盒体，baseGallery 做拱廊和三角屋檐，baseBridge 做桥。mapTerrain 把地面、桥、路灯球/柱、建筑和 gallery 合并，并用 material id 标记不同表面。水面先用 intersectPlane 命中 y=0 平面，再用 waterHeightMap 的 fbm 波纹扰动法线，把视线 reflect 后再 raymarch 城市场景。intersect 对 mapTerrain sphere tracing 140 步，命中后用 triplanar texcube 采样材质、AO、路灯点光和随机房间灯光着色。天空通过 getSkyColor 生成深蓝背景、月亮和云。

**独特亮点**

用 building index -> hash params 能快速生成重复但不完全相同的城市街景。；几何 material id 随距离一起返回，方便命中后分材质着色。；水面可先解析求平面交点，再扰动法线反射到主场景，避免把水作为复杂 SDF。；房间灯用楼层/窗格坐标 hash 决定亮灭，成本低且城市感强。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#332 Columns and Lights / 程序化地下柱廊 raymarch、#726 ValleyRace / 面向速度感的多 pass 程序场景、#596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader

**边界与注意**

- 反射只追一次，水体没有折射或真实深度。
- 建筑块沿运河重复，远处会有模式感。
- 纹理资源参与材质和云/月效果，缺资源时真实感会明显下降。

### #95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...

- 原站：https://www.shadertoy.com/view/4dlyWX
- 深读：[doc](../../../deep-generated/shaders/4dlyWX-Meta_CRT.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_crt_screen_pipeline）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、Cubemap、键盘、音乐 FFT、纹理采样、抗锯齿
- Pass/Input：pass buffer 4，common 1，cubemap 1，image 1；input buffer 6，cubemap 2，keyboard 2，texture 2；预览 视觉可预览

**为什么读它**

一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB 子像素和环境反射，Buffer D 做带历史重投影和颜色夹取的 TAA，Image pass 再叠加景深、运动模糊、暗角和 tonemap。适合学习复杂 shader 如何拆成“内容、物体、时域、镜头”四层。

**做法拆解**

这是一个完整的“屏幕内容模拟 + 三维 CRT 渲染 + 摄影后处理”系统。它没有外部模型；电视外壳、屏幕曲率、玻璃边框、环境、显示像素结构和后处理都在 GLSL 中组合。外部资源主要是纹理、cubemap 和键盘输入。 Common 提供基础设施：Hash、固定 texel 数据存取、相机状态结构、相机加载/存储、世界到屏幕投影、深度编码/解码。这里的相机状态不是临时变量，而是被写进 buffer 的固定像素里，给 TAA 和 motion blur 使用。 Buffer A 是 C64/BASIC 风格的文本屏幕和命令行状态机。它把字符、前景色、背景色和 cursor 写进 RGBA texel，init_screen 生成开机文字，screen_pos 把 40 列文本坐标映射到线性位置，print、list、parse、run、goto 等函数模拟极简 BASIC 命令。键盘输入通过 keyboard texture 读取，回车触发解析，光标用高位字符值闪烁。学习上它展示了“shader buffer 可以像低端电脑内存一样工作”。 Buffer B 生成低分辨率屏幕内容。源码里能看到 Spectrum/C64 风格的多套实现和切换宏。当前主线包含 loading 阶段、像素地址 PixelAddress、属性地址 AttributeAddress、字符字节 GetCharByte、GetCharPixel、loading/program text 和最终运行时的 plasma/crosshatch 图案。也就是说屏幕上显示的不是一张贴图，而是由低分辨率像素坐标、字符 ROM、加载相位和程序图案实时生成的图…

**独特亮点**

CRT 效果要分成内容纹理、屏幕曲面、子像素/扫描线、玻璃/外壳、环境反射和摄影后处理，而不是只加一层 scanline。；反馈 buffer 可以作为字符显存、命令行状态和相机历史，多种“内存”可以共存在不同 pass。；屏幕材质适合用 emissive 驱动，但仍要保留黑电平、环境亮度和干扰噪声。；TAA 中使用当前邻域的颜色 min/max clamp，可以减少历史重投影鬼影。；DOF 和 motion blur 可以在同一个 golden angle tap loop 中统一采样，节省结构复杂度。；Cubemap 预处理成 HDR-like 环境能显著提升玻璃、chrome 和屏幕外壳的反射可信度。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#871 Non-Euclidean world / 以 face traversal 和 portal trans...、#726 ValleyRace / 面向速度感的多 pass 程序场景、#327 Morning Commute / 清晨列车通勤场景

**边界与注意**

- 本地黑屏说明当前 viewer 还需要单独调试初始化、cubemap 链路和多 pass 历史；单帧截图不能评价作品质量。
- 代码体量很大，教学时应拆成屏幕内存、屏幕内容、CRT 材质、TAA 和后处理五个小课题。
- Buffer B 中包含多套屏幕/demo 逻辑和条件编译分支，阅读时要先确定当前启用路径。

### #115 Greek Temple / 程序希腊神庙场景

- 原站：https://www.shadertoy.com/view/ldScDh
- 深读：[doc](../../../deep-generated/shaders/ldScDh-Greek_Temple.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、2D SDF 图形、纹理采样、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

**做法拆解**

多 pass：Buffer A 渲染主场景，Image pass 主要读取 Buffer A 并加 vignette。terrain 从纹理采样生成远处地形，并有 false perspective 的处理。temple 是核心 SDF 建筑函数：柱子用重复盒/圆柱类距离场排列成 9x5 阵列，柱身有正弦凹槽和高度扰动，地板、台阶、屋顶、石块通过多个 sdBox/rhombus/重复操作组合。 map 在地形和神庙之间取最近距离并返回材质 id，intersect 做 256 步 raymarch。光照不是通用 PBR：源码头部明确说没有 GI，前景和背景用了不同太阳方向，AO 与 bounce lighting 大量手工绘制。calcShadow 和 calcOcclusion 提供基础阴影/遮蔽，skyColor 负责夕阳天空和远雾。它是一个“为固定镜头优化的程序插画场景”。

**独特亮点**

建筑类 SDF 可以用重复柱、盒体、倒角和局部扰动快速搭出可信结构。；为固定构图手工调 AO/bounce light，是 shader 插画常见且有效的做法。；主渲染放在 Buffer A，Image pass 只做最终后处理，便于分离场景和出片。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#595 Elephant / 复杂的 procedural SDF 象群场景、#101 Tree in the wind / 全程序的风中枫树场景

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型，也限制再发布和二次使用；本文档仅作本地理解。
- 光照和远景大量面向当前镜头调参，泛化成自由相机需要重做。
- 地形是 false perspective，不是真实可漫游的大地形系统。

### #128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市

- 原站：https://www.shadertoy.com/view/WlKXzm
- 深读：[doc](../../../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、键盘、纹理采样、色调映射
- Pass/Input：pass common 1，image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。

**做法拆解**

Image + Common。Common 里放旋转、随机哈希、面板/太阳能板/六边形等程序纹理。Image 体量很大，核心是 SDF 场景建模加 raymarch。DistanceToObject 把世界坐标变换到环形/圆柱坐标，反复折叠和重复城市区块、桁架、舱体、太阳能板、盘状天线等细节，并返回材质编号。 Truss 用重复和对称构造长条桁架，CityBlock 按 block id 哈希出不同建筑高度和细节，Dish、SphereIntersect、texPanelsDense 等函数负责局部结构与材质纹理。背景的地球不是图片贴图，而由 GetEnvMapSpace 一类环境函数组合出云层、海陆、大气蓝边和太空黑。RayTrace 控制相机、行进、法线、软阴影、材质反射和最终光照。

**独特亮点**

环形巨构可先变换到圆柱/环坐标，再沿角度方向重复城市 block。；大尺度结构的可信度来自层级细节：环、桁架、舱段、面板、建筑、微小灯点逐层叠加。；程序纹理不只是表面花纹，也能作为材质法线和结构密度提示。；用地球弧面和大气蓝边当背景参照物，可以显著放大空间站的尺度感。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#879 Space Race / 大型单 pass 太空赛车 raymarch shader、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#115 Greek Temple / 程序希腊神庙场景

**边界与注意**

- 代码高度专用，函数很多，直接复用前需要拆分成“环形坐标”“城市块”“桁架”“地球环境”几个模块。
- 单 pass raymarch 细节密度很高，低端设备或高分辨率下成本较大。
- 它是程序化几何，没有真实模型数据；优点是完全自包含，缺点是不能直接导出可编辑网格。

### #208 Tokyo / 雨夜东京街景 shader

- 原站：https://www.shadertoy.com/view/Xtf3zn
- 深读：[doc](../../../deep-generated/shaders/Xtf3zn-Tokyo.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分、解析几何求交、SDF_Raymarching、Blur_Gaussian_Bokeh、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个雨夜东京街景 shader。它用 SDF 生成街道、建筑、灯牌和汽车，用二次反射 marching 表现湿润地面反光，再结合窗光、车灯、雨线、雾和宽屏构图形成电影式城市夜雨镜头。

**做法拆解**

场景由 SDF/raymarch 生成。mapCar 来自 Eiffie 的 Shiny Toy，用圆角盒、球和 smooth min 构造车体；map 组织街道、建筑、路灯、窗、车和灯光距离，并用全局 dL 记录离最近发光物的距离。intersect 第一次 marching 找主命中点，同时记录最近灯点；命中后还会沿反射方向再做 MARCHSTEPSREFLECTION 次，得到湿地面/车身反射里的第二命中。 shade 根据地面、建筑、窗户和高度给材质底色，并用距离雾把远处混进蓝灰背景。getLightColor 根据车、灯牌和楼窗位置给不同颜色的发光源。雨感来自斜向雨线、湿地反射、bump map 法线扰动和远处雾化共同形成，而不是单独的雨粒模拟。

**独特亮点**

城市夜景可通过“黑暗体块 + 小面积高亮窗/灯牌”建立密度。；湿地面真实感很依赖反射二次命中，而不是只加高光。；记录最近灯源距离可以在 raymarch 中顺手生成路灯/霓虹贡献。；宽屏裁切和低对比雾化能显著加强电影感。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#830 Wonderland / 单 pass SDF 童话 diorama、#83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#757 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景、#524 The Popular Shader / demoscene 风格的机器人舞台 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0，且汽车模型来自 Eiffie，需要保留来源。
- 场景是固定镜头的程序街道，不是真实东京数据。
- 反射和雨效果是艺术近似，复杂遮挡下不一定物理正确。

### #257 Homeward / 多 pass 峡谷飞行短片 shader

- 原站：https://www.shadertoy.com/view/Xllfzl
- 深读：[doc](../../../deep-generated/shaders/Xllfzl-Homeward.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 2，common 1，image 1，sound 1；input buffer 4，texture 4，musicstream 1；预览 媒体缺失

**为什么读它**

一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。

**做法拆解**

Buffer A 专门做每帧只需算一次的动画状态，把太阳方向、相机位置/目标、鸟的位置、朝向、拍翼、头部倾斜和转向等写到少量像素里。Common 提供 cameraPath 和相机矩阵。Buffer B 渲染峡谷地形、天空、云、阴影和鸟在地面上的投影。Image pass 读取 Buffer A 的状态后，用 featherBox、featherTailBox、map 和 marchScene 把鸟的身体、翅膀和羽毛作为 SDF 进行 raymarch，并叠加镜头光晕。 Sound pass 还用声道合成风声和鸟叫，Tract/crow 一类函数让声音与画面主题绑定。这个 shader 的结构很清楚：昂贵但全屏共享的动画参数先缓存，地形和鸟分开渲染，最后合成成穿越峡谷的一镜到底。

**独特亮点**

对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。；主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。；地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境。；声音 pass 能补足画面语义，特别适合飞行、天气和生物动作。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#101 Tree in the wind / 全程序的风中枫树场景、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地只采集静帧，没有评估完整镜头路径和声音同步。
- 由于画面主体是剪影，自动视觉分类容易漏掉 SDF 建模与动画状态设计。

### #327 Morning Commute / 清晨列车通勤场景

- 原站：https://www.shadertoy.com/view/wdKBz1
- 深读：[doc](../../../deep-generated/shaders/wdKBz1-Morning_Commute.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。

**做法拆解**

这是 Common + 三个 buffer + Image 的多 pass 场景。Common 定义 train、catenary、city、map、ambient occlusion 和蓝噪声/交错 hash 等基础。Buffer A 做主 raymarch：同时渲染车厢内部结构、窗外城市、电缆/杆线，并把颜色、深度和反馈结果写出。Buffer B 基于 Buffer A 的深度/遮挡做半分辨率体积光采样，用相函数和 shadow accumulation 生成窗外太阳穿过车厢的光束。Buffer C 对远景/天空部分做 depth-aware blur。Image pass 叠加色差、godray buffer、模糊结果、调色和 vignette。 音乐输入来自 Thylacine - Train，但当前视觉主要依靠几何和光照成立。它的核心不是复杂模型，而是用程序化 SDF/重复结构塑造车厢，再让体积光承担叙事中心。

**独特亮点**

室内场景可以把“窗外强光 + 室内重复结构”作为主要视觉组织方式。；Godrays 单独放半分辨率 buffer，成本低且便于后期叠加。；深度信息不仅用于遮挡，也能驱动远景 blur 和最终调色。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 依赖反馈 buffer、噪声纹理和 musicstream；声音输入没有在本地截图中验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #524 The Popular Shader / demoscene 风格的机器人舞台 shader

- 原站：https://www.shadertoy.com/view/XdB3Dw
- 深读：[doc](../../../deep-generated/shaders/XdB3Dw-The_Popular_Shader.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 demoscene 风格的机器人舞台 shader。它把 IK 行走机器人 SDF、解析 disco 房间、彩色方格纹理和反射组合在单 pass 中，生成高速霓虹走廊。

**做法拆解**

单 Image pass。机器人是 SDF 组合：capsuleDist 画腿和手臂，boxDist 画躯干，sphereDist 画头，smin 做软连接。solve 是二维两段骨骼 IK，给定脚/手目标和两段长度求膝/肘位置。pyramid、circ 和 time*wc_scale 驱动行走周期，生成两条腿和两只手臂的摆动。 robot(ro,rd) 设置骨骼点后做 15 步 sphere tracing，返回机器人命中距离。房间不是 SDF，而是解析 ray/box/slab 和 ray/circle 交。room 计算当前 ray 命中的墙面、地面或柱体，并用 squaresTex、squaresColours 生成彩色方格灯墙；还会给反射方向再次采样 room，用于墙面/机器人反光。 scene 构建旋转相机和向前滚动的走廊，先求机器人命中，再求房间命中。如果机器人在房间前方，就用机器人法线和反射房间颜色着色；否则直接用房间颜色加二次反射。最后叠加随屏幕位置和时间变化的霓虹光带。主函数设置 bob、scroll、uv，调用 scene 后加 vignette。

**独特亮点**

两段 IK 可以很低成本地给 SDF 角色做周期步行动画。；场景不必全部 raymarch：角色用 SDF，房间用解析交点，能显著省步数。；反射可通过二次调用房间采样近似实现，尤其适合高亮图案环境。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#545 M-O (from Wall-E) / 无贴图 SDF 角色场景、#678 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#230 Abstract Terrain Objects / 抽象科幻地形装置 shader

**边界与注意**

- 机器人结构绑定当前骨骼和比例，不是通用角色系统。
- 注释提到 mosaic/faceted 效果因编译成本被禁用，最终版本少了一层原计划细节。

### #545 M-O (from Wall-E) / 无贴图 SDF 角色场景

- 原站：https://www.shadertoy.com/view/WdVfRc
- 深读：[doc](../../../deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无贴图 SDF 角色场景。它用圆角盒、球、圆柱和 taper 形状拼出 M-O 机器人，再通过地面程序纹理、墙灯 glow、阴影、AO 和一次反射完成 Pixar 风格的小场景。

**做法拆解**

单 Image pass，无外部纹理，注释说明经过 GLSL Shader Shrinker 处理，并启用默认 AA。 map(p) 用 SDF 组合场景。地面是 length(p.y)，墙面用两个平面约束，墙灯是随 z 方向 mod(p.z-time*8.,40.) 重复的长盒，并把距离累积到全局 glow g。机器人主体由球、圆角盒、taper arm、圆柱刷头、伸缩臂、头部盒体和顶部灯构成。 动画主要由 time 和 arms 驱动。地面清洁轨迹 trk(z)=sin(z*.2-time) 会影响机器人位置、头部轻微转动和地板脏迹。手臂用 sdArm 和旋转矩阵摆动，刷头圆柱半径叠加高频 sin 变化。 材质函数 mat 按 hit id 返回地面、黑色部件、白色机身、墙灯、红灯和面部颜色。地面会用 flrN 添加程序化法线，并在局部绘制一条清洁/污渍轨迹；面部用 uv 和 step 画黄色眼光。 光照包含主光、反向 bounce light、软阴影、快速 AO 和高光。若命中地面，代码还会做一次反射 raymarch，把机器人弱混到地面反射里。主函数 2x2 AA 后做 gamma 和 vignette。

**独特亮点**

角色类 SDF 可以用材质 id 和局部 uv 同时服务建模与细节绘制。；简单地面反射可在命中地面后再 march 一次反射 ray，低成本增强空间感。；重复墙灯的距离可以累积到全局 glow，为走廊提供不参与真实光照的氛围光。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#115 Greek Temple / 程序希腊神庙场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市、#678 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景

**边界与注意**

- 代码经过 shrink，变量紧凑，可读性比原始工程式写法低。
- 授权为 CC BY-NC-SA，复用时需要注意非商业和相同方式共享限制。

### #19 Tribute - Journey! / Journey 风格的程序化沙漠场景

- 原站：https://www.shadertoy.com/view/ldlcRf
- 深读：[doc](../../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照、SDF_Raymarching、音乐 FFT、纹理采样、Bloom_Glow、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input texture 2，musicstream 1；预览 媒体缺失

**为什么读它**

一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。

**做法拆解**

单 Image pass，但代码巨大。它不是简单地形，而是由许多 SDF 子模块组合成完整场景： - sdCharacter、sdMainCloak、sdScarf、sdHead 等构造旅人。 - sdTerrain、sdLargeWaves、sdSmallWaves 构造沙丘。 - sdClouds、sdCloud 构造前后云层。 - sdFlyingHelpers 构造飞行风筝。 - sdBigMountain 和 tomb 相关函数构造远景地标。 - 材质 ID 系统控制地形、云、角色、披风、风筝等着色。 它是完整场景级 shader，比一般 SDF demo 更接近“程序化短片镜头”。

**独特亮点**

复杂场景要建立材质 ID，而不是只返回距离。；角色、地形、云、道具分模块写，最后在 map 统一组合。；风格化场景可以用 rim light、雾、bloom 和固定色彩方案撑起氛围。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#115 Greek Temple / 程序希腊神庙场景、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景

**边界与注意**

- 代码规模大，局部参数多，难以自动复用。
- 有音乐和纹理输入，也有明确游戏致敬元素，后续数据用途要保守标注。

### #119 English Lane / 无限英式乡间小路场景系统

- 原站：https://www.shadertoy.com/view/fsXXzX
- 深读：[doc](../../../deep-generated/shaders/fsXXzX-English_Lane.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、曲线_线段距离、SDF_Raymarching、鼠标、Voronoi_Cellular、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。

**做法拆解**

这是大型多 pass 工程。Image、Buffer A、Buffer B 只是宏入口，几乎所有逻辑都在近 3000 行 Common 中。它采用双 buffer 的重投影模式：Buffer A 按子像素象限渲染当前帧局部，Buffer B 保存相机数据，Image 用最近几帧重投影合成，降低完整场景 raymarch 的成本。 场景结构由路径系统驱动。wavyLaneFuncAndDerivative 生成每条 lane 的曲线和导数，sdWavyLane/EvalClosestPath 找到当前点到最近小路/地块边界的距离。AddContributionPath 添加地面小路并沿曲线局部坐标做位移；AddContributionGrass 加草地；AddContributionTrees 在网格点和路径带附近放置树、松树和灌木。pine_tree_cross_section/sdRevolutionPine 用旋转截面生成松树形体。 天空不是简单渐变，cloudDensity 在球壳高度带中定义云密度，traceClouds 预烘/采样云层。walkAndFlyCamera 让相机沿 lane 行走，再在一个约 50 秒循环中飞起并切换到下一条 lane。mainScene 统一做视线、阴影 pass、材质、天空和后处理。

**独特亮点**

场景可以围绕“曲线路径距离场”组织，路、墙、草、树都从同一套最近路径关系派生。；多帧/子像素重投影能让超重场景在 Shadertoy 限制下保持可运行。；行走/飞行相机不仅移动位置，还要混合路径切线、高度和鼠标观察，才能保持舒服的漫游感。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#6 Rainforest / 程序化山地雨林渲染器、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#101 Tree in the wind / 全程序的风中枫树场景

**边界与注意**

- 源码采用 CC BY-NC-SA；适合作本地学习分析，公开复用或训练分发需要按授权处理。
- Common 极大且宏很多，后续应拆成路径系统、植被系统、云层、重投影四个独立文档。
- 本地截图是某一时刻，不能完整展示 50 秒行走到飞行再切 lane 的循环。

### #182 Red Crash - Procedural GFX / 程序化科幻坠毁场景

- 原站：https://www.shadertoy.com/view/ssBGRG
- 深读：[doc](../../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。

**做法拆解**

这是一个程序图形竞赛风格的单图像作品，主渲染在 Buffer A。map 同时组织地形、残骸和烟雾变量，地面由噪声高度、层状扰动和岩石细节构成。vessel 把坐标镜像后，用 box、hex、小型 gribble 随机盒子、反应堆和翼片等 SDF 拼出飞船残骸。 光照逻辑偏绘画化：sky 生成红色日落背景，shadow 和 getnormal 提供基础遮挡，烟雾和火光通过 map 中的全局量参与合成。它不是物理严格的 crash simulation，而是用少量可控形状与大量过程噪声组成一张 4k executable graphics 式的完整海报。

**独特亮点**

复杂机械残骸可以由镜像、盒体、六边形截面和随机小块叠加构成。；远景叙事感可以用小人剪影、巨大物体和强方向光建立尺度。；过程地形不必完全真实，层状噪声和暖色天空足以支撑电影感。；竞赛式 shader 可把场景状态写入少量全局变量，减少参数传递开销。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#115 Greek Temple / 程序希腊神庙场景、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 画面是固定构图，交互和镜头自由度不强。
- 飞船细节是程序化“看起来像机械”的结构，不是可拆解的真实设计。
- 大量视觉效果依赖调色和雾化，换光照环境后需要重新平衡。

### #678 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景

- 原站：https://www.shadertoy.com/view/ldl3zN
- 深读：[doc](../../../deep-generated/shaders/ldl3zN-Piano.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、音乐 FFT、纹理采样、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Piano 是一个用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景。它的价值在于展示如何把重复琴键、简单家具、程序纸张纹理、木地板 bump 和窗光阴影组合成完整室内画面。受源码限制，它只应作为本地教育分析和技术索引，不进入可复用代码或训练素材池。

**做法拆解**

代码结构为单 Image pass，依赖一张噪声/纹理输入，复杂度 medium。源码头部有严格使用限制，包括不能托管、分发、改作、用于商业/非商业项目、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。 主要技术归类为：restricted educational reference、SDF hard-surface modeling、procedural interior scene、repeated piano keys、wood/floor material synthesis、sheet music procedural texture、soft shadow/AO、single reflection bounce。 - GLSL 行数：494 - GLSL 字节数：14070 - 主要函数名：obj1 到 obj8, map, raycast, calcNormal, softshadow, calcAO, calcEdges, calcColor, pianoColor, floorColor, paperColor, benchColor, boxmap - bufferReads: 0 - textureSamples: 8 - loops: 7 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 11 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|--…

**独特亮点**

大量重复小物件可用 opRepLim 限制重复范围，例如琴键。；SDF 场景中返回材质 id，后续统一进入 calcColor 分发表面逻辑。；纸面细节可以用高频正弦和噪声纹理生成，不一定需要真实乐谱贴图。；窗框阴影可以在光源投影平面上用几何 mask 近似，成本低但氛围强。；一次反射 bounce 已足够表现抛光木面，不必做完整 path tracing。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#545 M-O (from Wall-E) / 无贴图 SDF 角色场景、#673 Matroshka! / 音频生成或音画同步、#524 The Popular Shader / demoscene 风格的机器人舞台 shader

**边界与注意**

- 源码头部明确限制托管、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析。
- 依赖纹理输入，缺失时木纹、墙面和地板细节会明显变弱。
- 建模是手工 SDF 拼装，增加更多真实钢琴细节会迅速增加编译和运行成本。

### #29 Selfie Girl / 复杂的程序化角色 SDF shader

- 原站：https://www.shadertoy.com/view/WsSBzh
- 深读：[doc](../../../deep-generated/shaders/WsSBzh-Selfie_Girl.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：生成记录，待确认深度（reviewed_code_render_failed）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、曲线_线段距离、SDF_Raymarching、纹理采样、视频输入、Blur_Gaussian_Bokeh、fBM_多层噪声
- Pass/Input：pass buffer 2，common 1，image 1；input texture 4，buffer 3，volume 2；预览 完整可预览

**为什么读它**

一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画和多 pass 景深合成；当前本地预览器需要修复 volume/sampler3D 兼容性后才能可靠截图。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是一个大型多 pass SDF 作品： - Common 是几何/噪声库，包含 smooth min/max、球、椭球、盒、torus、Bezier、segment、cone、rhombus、3D/2D texture noise、fbm 和相机函数。 - Buffer A 渲染背景环境：sdGround、sdBridge、sdForest 构造地面、桥和森林；renderBackground 做背景 raymarch、材质、阴影和距离输出。 - Buffer B 对 Buffer A 做景深 gather，根据背景深度的 circle of confusion 扫描邻域并保持能量。 - Image pass 渲染人物本体：sdHair、sdHoodie、map 组合头发、脸、衣服、五官、手和设备；animTurn、animBlink 和 animHead 控制转头、眨眼、嘴部和头部姿态；最后把人物与已模糊的背景合成。 这个作品的重点不是某个单一 SDF primitive，而是“角色建模 + 表情动画 + 背景环境 + 景深合成”的完整程序片。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。；用 Bezier/segment SDF 做头发和衣物边缘，比纯球/盒更自然。；角色动画可以只改坐标变换和局部参数，不必改整体拓扑。；背景先输出深度，再用 gather blur 做可控景深。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#595 Elephant / 复杂的 procedural SDF 象群场景、#498 Ishigami Kouko / 大型程序化漫画角色 shader、#353 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景

**边界与注意**

- 代码体量大，依赖 3D volume texture 和精确 pass 输入，本地复现成本高。
- 单个作品的结构高度定制，不适合直接当通用角色引擎。
- 当前没有可信本地截图，需要后续渲染链路修好后补视觉复核。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #85 Skyline / 程序化 SDF 城市生成器

- 原站：https://www.shadertoy.com/view/XtsSWs
- 深读：[doc](../../../deep-generated/shaders/XtsSWs-Skyline.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、Cubemap、Hash_随机、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。

**做法拆解**

单 Image pass，但结构很完整。CityBlock 以整数街区坐标 hash 出每栋楼的半径、高度、第二层体块和屋顶细节；DistanceToObject 通过 fract(p.xz) 让城市街区重复，并额外用镜像/重复生成车辆。CalcWindows 给建筑侧面生成窗格、色调、反射 mask 和假法线细节。 渲染是 SDF raymarch。RayTrace 设置相机和天空，命中后按材质索引处理建筑、道路、车辆和环境反射。代码还保留了 non-realtime block renderer，用于高质量截图时分块累积。

**独特亮点**

用整数街区 hash 控制楼体参数，是程序城市的核心。；建筑窗格可以用程序纹理和法线扰动完成，不必建模每扇窗。；同一 SDF 场景可以同时服务实时预览和分块离线高质量渲染。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader、#726 ValleyRace / 面向速度感的多 pass 程序场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市

**边界与注意**

- 城市建筑风格主要是盒体变化，缺少语义化道路系统和街景细节。
- 代码体量大，适合拆成“街区生成/建筑材质/车辆/雾”子主题。
- 远景真实感来自雾化，近距离看会暴露重复模式。

### #101 Tree in the wind / 全程序的风中枫树场景

- 原站：https://www.shadertoy.com/view/tdjyzz
- 深读：[doc](../../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_procedural_tree_daynight）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、音乐 FFT、纹理采样、抗锯齿、色调映射、Hash_随机
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 2，musicstream 1，volume 1；预览 媒体缺失

**为什么读它**

一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。

**做法拆解**

这是 Common + Buffer A + Buffer B + Image 的多 pass 程序自然场景。它没有使用外部模型资源，树干、枝条、枫叶、落叶、地面和远景都由 GLSL 程序几何生成；外部资源主要是噪声纹理、volume 噪声和自然声 musicstream。 - Common 是场景定义层。它定义材质 id、风场、太阳方向、相机参数、SDF primitive、枫叶形状、树冠重复、落叶集合、地面、山体、天空和基础光照工具。 - Buffer A 是 shadow map pass。它从太阳方向对场景做 march，把阴影强度和阴影距离写到 buffer，供主场景 pass 查询。 - Buffer B 是主渲染 pass。它 raymarch 场景，采样 shadow map、体积噪声和上一帧 buffer，计算叶片、树皮、草地、山体、天空、雾、眩光和 TAA。 - Image pass 做最终 tonemap、暗角和抖动，把 Buffer B 的高层次结果压成屏幕色彩。 程序树的核心在 fTreeSDF。它不是先生成 mesh 再渲染，而是在距离场查询时动态组合树干、主枝、小枝、树冠和飘落叶片。代码先用包围空间提前剔除，再按高度、距离树干的位置和风向计算枝条形变。树干和枝条使用连续 SDF 形成骨架，树冠则通过 fCanopy 在枝条附近重复放置枫叶形状。 枫叶本身不是贴图。fMapleLeaf 用局部二维形状和若干尖角/凹口构造叶片轮廓，再把叶柄、叶面厚度和随机旋转混进去。fCanopy 用 pMod3 一类空间重复，把叶片分布到树冠区域；每个重复 cell 再用 hash 改变尺寸、朝向和偏移…

**独特亮点**

程序植物可以拆成“骨架 SDF + 单叶形状 + 空间重复 + 风场偏移”，比硬写一整棵树更可控。；单片叶子的局部轮廓和整棵树的密度分布应分开设计，前者解决识别，后者解决体量。；自然场景中可以把快运动元素标记为更高 TAA 响应，减少拖影。；独立 shadow map pass 能把昂贵的太阳方向遮挡查询复用到主渲染中。；同一种程序形状可复用到树冠、飘落叶片和地面落叶，形成视觉统一。；昼夜循环不只是改天空颜色，还要联动曝光、阴影、雾、星光和材质反应。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#726 ValleyRace / 面向速度感的多 pass 程序场景、#6 Rainforest / 程序化山地雨林渲染器、#115 Greek Temple / 程序希腊神庙场景

**边界与注意**

- 本地 renderer 对 textureLod、volume 和 musicstream 的兼容仍会影响截图，现阶段不能用本地样本判断最终色彩。
- 树的拓扑是程序近似，不是植物学意义上的真实分枝模型；适合风景镜头，不适合近距离可编辑树木资产。
- 多 pass 和 TAA 让它很适合研究，但也增加了移植成本。若要拆成教学 demo，应先做一个静态树冠版本，再逐步加入风、阴影、落叶和昼夜。

### #230 Abstract Terrain Objects / 抽象科幻地形装置 shader

- 原站：https://www.shadertoy.com/view/ttXGWH
- 深读：[doc](../../../deep-generated/shaders/ttXGWH-Abstract_Terrain_Objects.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抽象科幻地形装置 shader。它在程序化山地上重复摆放倒角方环/torus 类金属对象，通过 raymarch、对象 ID、软阴影、AO、bump 和反射 pass 做出荒漠地景与镜面几何融合的 Beeple 风格画面。

**做法拆解**

地形由 surfaceFunc/h/fbm 一组噪声函数生成，相机沿 path(z) 前进，并用平滑地形高度让镜头跟随起伏。objects(p) 把空间按网格重复，将对象放到地形高度附近，再用 distT 和 distP 构造大半径和小半径距离，形成类似方形 torus/倒角环的 chrome 对象。 map 同时返回地形和对象的最小距离，并把二者距离存进全局 objID，后续用来判断命中材质。主渲染做了第一次 raymarch、法线、bump、软阴影、AO 和着色；当命中 chrome 对象或边界附近时，还会追加反射 pass，让装置反射地形和天空。

**独特亮点**

场景 SDF 可同时保留“地形距离”和“对象距离”，后面据此做材质和反射分支。；把对象位置绑定到地形采样高度，能让几何装置自然落在起伏地面上。；二次反射 pass 不必覆盖全场，只对高反射对象或边界附近启用。；路径函数同步驱动相机、灯光和场景 wrap，可保持运动镜头稳定。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#665 On the salt lake / 单 pass SDF 人物步行动画、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 注释说明灵感来自 Beeple/Mike Winkelmann 图像，公开使用时注意风格来源和素材边界。
- 代码较长且全局状态较多，直接改造需要先拆分场景、材质、后期。
- 反射 pass 是效果优先的近似，不是物理精确光线追踪。

### #332 Columns and Lights / 程序化地下柱廊 raymarch

- 原站：https://www.shadertoy.com/view/lsf3zr
- 深读：[doc](../../../deep-generated/shaders/lsf3zr-Columns_and_Lights.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

**做法拆解**

这是单 Image pass 的 SDF raymarch。column 用多个 box SDF、smooth min/max 和坐标折叠构造柱身、柱脚、柱顶与装饰边。map 把整个世界缩放到 SC，重复地砖、天花、柱阵和底部 dirt/坑洞，并把材质 id 与 displacement 一起返回。roundcube 是 biplanar 风格纹理采样，用噪声/石材纹理给表面 bump 和颜色变化。 render 先 raycast 得到命中，再计算 normal、AO、bump map、材质颜色。场景里有 9 个移动点光源，getLightPos 会把光源从柱子中心推开，避免灯进入柱体；每盏灯都有衰减、softshadow、Fresnel/高光和雾化贡献。主函数还做了鱼眼式透视扭曲、绕柱阵运动的相机和 vignette。

**独特亮点**

室内柱阵可用世界坐标 fract 重复，但光源位置要避开柱心，否则会产生穿模/爆光。；返回距离时顺带返回材质 id 和 displacement，后续 shading 会清楚很多。；窄空间的可信度主要来自 AO、bump map、点光衰减和软阴影共同作用。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#128 Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市、#545 M-O (from Wall-E) / 无贴图 SDF 角色场景、#595 Elephant / 复杂的 procedural SDF 象群场景

**边界与注意**

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### #353 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景

- 原站：https://www.shadertoy.com/view/ldd3DX
- 深读：[doc](../../../deep-generated/shaders/ldd3DX-Surfer_Boy.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 3，texture 3；预览 完整可预览

**为什么读它**

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

**做法拆解**

源码明确说明该作品只能用于教育链接和未改动截图等非常有限用途，且不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。 技术上它是被拆开的多 pass 大型 SDF 插画。Common 放 camera 和基础函数；Buffer A 画背景；Buffer B 对背景做模糊；Buffer C 画男孩主体但不含手和板；Image 画手、指甲、冲浪板并叠到模糊背景上。作者也说明这是“painted to camera”，也就是形体和透视是为当前相机定制的，换视角不成立。 Image pass 中的 map 只处理手、指甲和冲浪板：手由多段 capsule 平滑连接，指甲是 ellipsoid，板是拉长 ellipsoid 并加条纹。shade 根据材质 ID 切换皮肤、板、指甲的漫反射、粗糙度和高光，组合 key/fill/bounce/fresnel/soft shadow/AO。最终从 blurred background 采样底图，再把手板 raymarch 结果覆盖上去。

**独特亮点**

超复杂 SDF 人物可以按遮挡层拆 pass，降低单 pass 编译压力。；“painted to camera” 是写实/角色 shader 的可行捷径：不追求任意视角，只为目标镜头塑形。；角色材质可用少量材质 ID 加专门纹理噪声和多方向光照获得很强完成度。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#595 Elephant / 复杂的 procedural SDF 象群场景、#115 Greek Temple / 程序希腊神庙场景、#29 Selfie Girl / 复杂的程序化角色 SDF shader、#726 ValleyRace / 面向速度感的多 pass 程序场景

**边界与注意**

- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
- 结构严重绑定当前镜头，不适合当通用 3D 人物模型使用。

### #358 Alien corridor / 多 pass 异星有机走廊

- 原站：https://www.shadertoy.com/view/4slyRs
- 深读：[doc](../../../deep-generated/shaders/4slyRs-Alien_corridor.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

**做法拆解**

Buffer A 负责真正的 raymarch。distfunc 先按 z 轴扭曲坐标，把平面走廊和重复柱体混合。走廊主体由 planesDistance - abs(pos.y) 控制上下边界，叠加高度贴图造成不平；柱体通过重复空间 mod 放置小球/椭球，尺寸随时间和 z 变化。smin 把走廊与柱体平滑融合，得到有机连接。 命中后，代码用噪声贴图做 heightmap/bumpmap，按高度和 mask 在绿蓝地面色与红色柱体之间混合。光照包含 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是三个半径递增的 5x5 blur pass，Image 再把原图和模糊结果按暗角混合，形成 bloom 和 vignette。

**独特亮点**

有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。；将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。；三段模糊链再平方叠加，是简单但有效的 bloom 做法。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#436 Green Field Diorama / 多 pass 的 stylized SDF diorama、#871 Non-Euclidean world / 以 face traversal 和 portal trans...、#95 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...

**边界与注意**

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #537 Industrial Complex / 重复工业走廊 raymarch 场景

- 原站：https://www.shadertoy.com/view/MtdSWS
- 深读：[doc](../../../deep-generated/shaders/MtdSWS-Industrial_Complex.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、色调映射、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个重复工业走廊 raymarch 场景。它用周期 lattice 距离场组合墙板、栏杆、柱子和孔洞，再用 Menger 细节、三平面纹理 bump、边缘检测和暖色雾光塑造纵深。

**做法拆解**

单 Image pass，输入一张纹理用于三平面采样和 bump。整体是沿相机路径前进的重复工业空间，FAR=50，WARM 和 SHOW_DETAILS 默认启用。 camPath(t) 用 sin/cos 在 x/y 上摆动，z 方向随时间前进。lattice(p) 是主体距离场：先用 mod(p, vec3(32,16,32)) 重复空间，再组合洞口、地板、墙板窗口、栏杆、立柱、圆柱和方柱孔洞等结构。Menger(q) 生成类似 Menger/Void Cube 的局部细节，并写入 objID/bObjID 供材质分支使用。 map(p) 对场景做整体偏移后调用 lattice，返回略缩放的距离。trace 最多 80 步。命中后，nr 估算法线并同时做边缘检测；cao、softShadow、envMap、blackbodyPalette 分别负责环境遮蔽、软阴影、环境反射和暖色雾光。 材质侧有两类 bump：tex3D 从 iChannel0 做三平面纹理采样，bumpFunction 根据地板 tile 或高频 Menger(p*4) 生成函数 bump。doBumpMap 把函数 bump 与边缘检测叠加，使墙面、地板和梁柱都带有雕刻感。 主函数里相机看向路径前方，灯光位置也取更远的路径点并翻转 x，形成“前方有暖光”的走廊氛围。命中后综合漫反射、高光、Fresnel、环境反射、边缘暗化和 warm haze，最后 sqrt gamma 输出。

**独特亮点**

大型走廊适合沿 z 方向周期重复，用相机路径制造持续飞行感。；函数 bump 和纹理 bump 可以叠加：前者给几何语义，后者给材质粗糙度。；边缘检测结果不仅能画线，也能参与暗化和 bump 强度，让硬表面更清晰。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#726 ValleyRace / 面向速度感的多 pass 程序场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#332 Columns and Lights / 程序化地下柱廊 raymarch、#865 Rainy London / 太空、星云或天体视觉效果

**边界与注意**

- 工业结构是抽象重复模型，不对应真实建筑布局。
- 视觉复杂度依赖大量经验 SDF 组合，局部结构含义需要读代码才能完全确认。

### #596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader

- 原站：https://www.shadertoy.com/view/4df3DS
- 深读：[doc](../../../deep-generated/shaders/4df3DS-Infinite_City.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、鼠标、纹理采样、Hash_随机
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个用 2D Voronoi 快速生成无限城市等值面的 shader。每个 cell 代表一栋楼，最近/次近距离差决定街区边界，随机高度决定楼顶，再通过楼层条纹、道路、反射和远雾形成城市群。

**做法拆解**

单 Image pass，但依赖两个输入纹理：iChannel0 用作随机源，iChannel1 用作反射环境。Rand 从随机纹理读取 cell seed。VoronoiPoint 在每个整数网格点附近生成随机偏移中心，距离采用曼哈顿长度，让城市块形更硬朗。 Voronoi 同时找最近点和次近距离差。DistanceField 用最近 cell 的随机数决定楼高，用 v.z 的次近差构造楼体侧墙/道路边界，再和随机高度平面、地面平面组合成城市等值面。代码里为了处理高度不连续带来的精度问题，会在接近表面时 clamp 高度距离，并用 sqrt(f*f+h*h) 改善侧墙和屋顶交界。 主函数根据鼠标和时间设定相机，默认是高空斜视。raymarch 最多 300 步命中城市后，按 building seed 生成楼体颜色，fract(pos.y*8.0) 做楼层条纹，abs(v.z-.08) 做道路。反射用 Fresnel 和环境纹理混合，最后加高度 AO 和雾化吸收。

**独特亮点**

Voronoi 最近点可以给对象 id，次近距离差可以给街道/边界。；随机楼高和楼层条纹足以让大量 box-like 建筑产生密度感。；对不连续高度场做局部 clamp，可以缓解 raymarch precision 问题。；远景雾既遮住重复结构，也能强化城市尺度。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#332 Columns and Lights / 程序化地下柱廊 raymarch、#500 Venice / 夜间运河城市 SDF 场景、#85 Skyline / 程序化 SDF 城市生成器

**边界与注意**

- 随机性依赖外部纹理，移植到纯函数 hash 需要重新调分布。
- 楼体是 Voronoi 等值面伪建筑，不是真正可进入的城市几何。
- 高度不连续仍然会带来步进误差，代码只是为当前视角做了补偿。

### #673 Matroshka! / 音频生成或音画同步

- 原站：https://www.shadertoy.com/view/XlcSzM
- 深读：[doc](../../../deep-generated/shaders/XlcSzM-Matroshka_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、音乐 FFT、视频输入、抗锯齿、Bloom_Glow
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Matroshka! 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：1160 - GLSL 字节数：37065 - 主要函数名：CameraSetup, Eyes, Face, Flower, GetStoneTiles, Ground, GroundAO, GroundMat, GroundNormal, Hair, Kremlin, L2, Leaf, MatroshkaBottom, MatroshkaDist, MatroshkaMat, MatroshkaNormal, MatroshkaTex, MatroshkaTop, Mouth, N1, N2, N21, N31, Noise, NoiseTex, PointFlower, PolarCoords, RoseTex, RotY, RotZ, Scarf, SpiralCoords, SplitMatroshkaA…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#182 Red Crash - Procedural GFX / 程序化科幻坠毁场景、#836 You Are Here / 程序化沙发静物场景、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader、#960 I've seen... / 太空、星云或天体视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-XlcSzM-Matroshka_/thumbnail.jpg

### #865 Rainy London / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/XdSGDc
- 深读：[doc](../../../deep-generated/shaders/XdSGDc-Rainy_London.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 2，musicstream 1；预览 媒体缺失

**为什么读它**

Rainy London 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、temporal feedback / accumulation。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：356 - GLSL 字节数：11102 - 主要函数名：GetCameraRay, GetCameraRayLookat, GetDistanceBox, Hash, MapToScene, Noise, Normal, Raymarch, Render, RotateY, RoundBox, mainImage, sMin - bufferReads: 0 - textureSamples: 6 - loops: 6 - noiseMentions: 10 - raymarchMentions: 3 - sdfMentions: 0 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | …

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#960 I've seen... / 太空、星云或天体视觉效果、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#883 [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg

### #852 Glow City / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/XlsyWB
- 深读：[doc](../../../deep-generated/shaders/XlsyWB-Glow_City.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF_Raymarching、Bloom_Glow、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Glow City 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、volumetric rendering、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 castRay、hash1、hash2、hash3、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading。 - GLSL 行数：179 - GLSL 字节数：5652 - 主要函数名：castRay, hash1, hash2, hash3, mainImage, noise1 - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 castRay、hash1、hash2、hash3、mainImage、noise1 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#865 Rainy London / 太空、星云或天体视觉效果、#596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#496 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-XlsyWB-Glow_City/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 castRay、hash1、hash2、hash3、mainImage、noise1 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #878 Morning city / Morning city 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/XsBSRG
- 深读：[doc](../../../deep-generated/shaders/XsBSRG-Morning_city.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：4 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Morning city 是一个Morning city 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 cars、mainImage、noise、polygonXY、polygonXZ 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：418 - GLSL 字节数：17249 - 主要函数名：cars, mainImage, noise, polygonXY, polygonXZ, polygonYZ, rand, textureGround, textureRoof, textureWall - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 18 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 cars、mainImage、noise、polygonXY、polygonXZ、polygonYZ 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；大型场景组织、材质 ID、模块化与镜头：学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/fBM_多层噪声

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#596 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader、#852 Glow City / 火焰、能量或发光体效果、#498 Ishigami Kouko / 大型程序化漫画角色 shader、#85 Skyline / 程序化 SDF 城市生成器

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-XsBSRG-Morning_city/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 cars、mainImage、noise、polygonXY、polygonXZ、polygonYZ 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #83 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器

- 原站：https://www.shadertoy.com/view/4dSBDt
- 深读：[doc](../../../deep-generated/shaders/4dSBDt-Enscape_Cube.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头
- 难度与角色：5 / 封顶，优先级 88
- 整理质量：生成记录，待确认深度（reviewed_code_render_limited）
- 技术标签：水体与海面、云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、纹理采样、抗锯齿、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass buffer 3，image 1；input buffer 4，texture 3，volume 1；预览 完整可预览

**为什么读它**

一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、GGX/菲涅尔水面、SDF 立方体、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是多 pass 工程型 shader。Buffer A 是主场景，包含云、海水、天空、立方体、反射和水面相互作用。clouds 使用 weather/noise 纹理建云密度，skyRay 沿大气层 raymarch 云并用 lightRay 做日光透射。水面来自 TDM Seascape 风格的 sea_octave 和 mapWater，heightMapTracing 追踪海面。 立方体用 map/renderCube 表示，setupCubeForm 根据水面高度设置漂浮姿态，getSeaColor 会在水面反射 sky 或 cube。Buffer B 做 bloom/ACES/自动曝光，Buffer C 做 Marco Salvi 风格的 TAA 历史混合，Image pass 做色差和 vignette 后处理。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

水面反射可以在 skyRay 和 SDF 场景之间切换，得到环境与物体共同反射。；后处理分 pass 做 bloom、ACES 和 TAA，是大型 shader 保质感的重要结构。；浮体姿态可由局部水面高度采样估算，不必模拟刚体。

**学习动作**

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

**对照阅读**

#992 [SH16B] Mach 1 / [SH16B] Mach 1 是一个程序化水体或海面效果、#811 Space Glider 2020 VR / 自然景观场景，包含地形、天空或云层、#496 Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...、#865 Rainy London / 太空、星云或天体视觉效果

**边界与注意**

- 当前本地 WebGL 编译失败，需要兼容 textureLod/volume texture 后再复核截图。
- 代码量大且混用多来源技术，适合拆分成云、水、反射、TAA 子文档。
- 作者注释也提到某些 Chrome 环境有编译问题。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/抗锯齿 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
