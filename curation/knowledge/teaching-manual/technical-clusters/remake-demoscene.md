# 技术簇：复刻、致敬、完整 demo 与工程案例

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/04-remake-demoscene.md)

复刻与完整 demo 的学习价值不在“像不像原作”这一句，而在限制条件下如何重建系统：没有模型、没有传统资源管线、没有引擎对象树，却要表达关卡、人物、镜头、UI、音频、复古设备或电影段落。学习时先列原作必须保留的识别信号，再看 shader 用哪些程序结构替代模型、贴图、动画、音轨和交互。

## 学习问题

- 一个 Shadertoy 如何承载完整游戏场景、短片、loader、音乐 demo 或电影海报。
- 复刻案例里哪些是可迁移结构，哪些只是具体 IP、镜头、素材或旋律。
- 如何拆解数据编码：sprite、字体、block 图像、brush、sector、bitfield、Sound pass pattern。
- 如何写改写边界说明：保留技术方法，替换具体题材与素材。

先用这张表分类：

| 类型 | 代表案例 | 主要学习点 |
|---|---|---|
| 游戏/关卡复刻 | #144 Quake、#375 E1M1、#52 Mario 1-1 | 输入状态、关卡结构、sprite/sector/brush、UI、Sound pass、复刻边界。 |
| 复古设备/媒体管线 | #593 SHTOY128、#526 Terminator | 低分辨率逻辑屏、压缩字体/图像、CRT present、程序音乐。 |
| 电影/海报复刻 | #631 Fight Club、#901 The Exorcist | 固定镜头分层、3D/2D 混合、体积光、剪影、cue sheet。 |
| 完整音画 intro | #699 Brainfiller、#300 starDust、#471 Oblivion | 视觉、Sound pass、节拍、路径追踪、cue 事件表。 |
| 外部数据转 shader | #534 Unreal Intro、#144 Quake | brush/CSG/plane/atlas/lightmap 数据如何变成 shader 内结构。 |

## 最小案例

### #901 The Exorcist

它适合做“固定参考图拆层”的入口。背景街景是 3D SDF/raymarch，体积光束单独 march，地面有简化二次反射，前景人物是屏幕空间 2D SDF 剪影。它说明复刻参考图时不需要所有元素都进入同一套 3D 系统，固定镜头下可以大胆混合 3D、2D、后期和经验光效。

### #52 Mario World 1-1

它适合做“复古媒体管线”的入口。压缩 sprite、world coordinate、时间轴关卡脚本、Sound pass chiptune 和 CRT 后期组成完整 2D 复刻。它不是完整可玩游戏引擎，而是一段用时间脚本组织的演出流程。

## 标准案例

### #144 Quake / Introduction

这是 Shadertoy 工程化上限案例。Common 定义 atlas、GBuffer、lightmap、材质和状态编码；Buffer A 生成程序纹理、mipmap、输入、碰撞和玩家状态；Buffer B 做 brush ray tracing 并输出 GBuffer/lightmap；Buffer C 累积 lightmap 和 UI/font 资源；Buffer D 做材质采样、动态效果和 debug；Image 合成控制台、HUD、motion blur、CRT 和最终第一人称画面。

读它时先画 pass 数据流，不要从某个函数开始。它最适合拆成六门课：brush tracing、atlas/mipmap、lightmap baking、玩家碰撞、GBuffer present、HUD/console。

### #375 E1M1 - Hangar

这是 Doom 风格 sector renderer。视觉 pass 用 `BeginSector/Wall/Open/Upper/Lower/EndSector` 组织 2.5D 关卡，sprite mask 放置桶、尸体等细节，材质函数重建低分辨率地面、墙、门、灯箱和毒液池。Sound pass 用 MIDI-like note、instrument 和 `PlayMidi` 合成音乐。

它适合学习老 FPS 空间不是通用 raymarch，而是 sector、墙段、地板/天花高度和 billboard sprite 的系统。

### #593 SHTOY128

这是复古设备约束案例。Image pass 先在 256x192 逻辑屏幕里画 loader、滚动文本、编辑器和 Spectrum 颜色属性，再做 CRT mask、暗角和 gamma。Sound pass 复刻 AY 三通道芯片：pattern、ornament、方波、噪声和声道混音共同构成 chiptune。

学习重点是“模拟设备约束”。不是给高清 UI 加扫描线，而是先把内容放进低分辨率规则、字符 bitfield 和颜色属性限制里。

## 变体案例

### #534 Unreal Intro

它是外部关卡 brush 到 shader CSG 的案例。大量 `scene` 代码来自 Unreal level brush 转换，`cuboid`、裁剪平面和 CSG 组合城堡、塔楼、洞口和楼板；`sceneMaterial` 把位置和距离映射到砖墙、屋顶、岩石、地面、旗帜和火焰纹理；`cameraPoint` 用多段 `smoothstep` 复刻约 29 秒飞行动线。

它适合学习“数据转换管线”，不适合鼓励手工维护同等规模 CSG。

### #631 Fight Club End Scene

它是电影时间轴案例。ROOM 用 SDF raymarch 画室内，CITY/EXPLOSIONS/PARTICLES 用屏幕空间函数画窗外事件，SILHOUETTES/TEXT/POST 叠前景人物、字幕、抖动和调色。Sound pass 合成爆炸、riff、sub bass 和 echo。`eStart/wtcStart` 统一控制爆炸、字幕、闪光和震动。

它适合学习 cue sheet：同一张事件表同时驱动画面分层和声音事件。

### #699 Brainfiller

它是 4K intro 级程序路径追踪音画案例。Buffer A 用 quadtree cell traversal、解析 box/sphere、emissive panel 和 single-buffer accumulation 生成黑色数据城市；Sound pass 合成 kick、hihat、clap、riff、drone 和 sidechain。

它说明完整 demo 可以没有外部模型、贴图或音频文件，复杂度来自程序 cell、材质打包、路径追踪反馈和 `mainSound` 编曲。

### #526 Terminator

它是图像压缩常量加 FM 音乐。`decodeBlock` 从浮点常量解析 block 坐标和亮度系数，`marchBlock4` 做邻块队列和 deblocking，主图再叠磁带扰动、红眼、CRT flicker 和节奏亮度。Sound pass 用 rhythm/lead/pad pattern、FM 波形、包络、unison 和 delay 复现主题动机。

它适合学习“小图像如何压进 shader 常量”，同时也要标出肖像和旋律的复刻边界。

### #471 Oblivion

它是 cue-sheet cinematic shader。`cueINCLOUDS/cueFLYIN/cueFRONTOF/cueTHREAT/cueFLYOFF` 先定义叙事阶段，`dronePath`、`cameraAni`、gun、scanner、cloud、heat haze 和 Sound pass 都服从同一时间轴。复杂 SDF 无人机用 stack raymarch 收集多层近表面，再按 alpha 合成薄壳和发光部件。

它适合学习短片结构：先读 cue，再读模型。

## 边界案例

### 复刻不是素材库

Mario、Doom、Quake、Unreal、Terminator、Fight Club、The Exorcist 都涉及明确原作记忆。教学中可学习结构、数据编码、镜头和约束，不应把具体图像、旋律、logo、关卡或人物当成通用资产。

### 完整 demo 不等于大型场景

大型场景簇关注材质 ID、模块化和镜头。复刻/demo 簇关注“系统重建”：某个已知关卡、设备、电影片段、intro 或音画作品如何被压进 shader 环境。

### 有 Sound pass 不等于音乐可视化

很多完整 demo 的声音是程序合成，与画面共享时间轴。它们不一定读取 FFT 或 waveform。前端和文档要显示 Sound pass 结构，而不是只按“音频输入”归类。

### 静态截图经常不够

Loader、intro、电影场景和音乐 demo 都需要时间点、阶段、Sound pass 和 cue sheet。单帧只能证明可渲染，不能代表完整作品。

## 核心读法

### 1. 先列原作信号

复刻前先写“必须保留的识别信号”：

- 关卡：空间拓扑、材质语言、HUD、相机高度、武器/角色。
- 设备：分辨率、字体、颜色属性、音频芯片、显示失真。
- 电影：构图、光源、剪影、关键事件、字幕或画面震动。
- Intro：logo、节拍、段落、材质、主视觉、音频层。

然后看 shader 如何用低成本方法替代资产。

### 2. 找数据编码

复刻案例里的数据常见形式：

- sector 和墙段：Doom 风格空间。
- brush plane / CSG：Quake、Unreal 风格空间。
- compressed sprite：Mario。
- font bitfield / character stream：SHTOY128。
- sample block image compression：Terminator。
- cue sheet / scene table：Oblivion、Fight Club、intro。
- Sound pass pattern：SHTOY128、Mario、Terminator、Brainfiller。

### 3. 区分可迁移结构和不可迁移内容

可迁移结构包括：

- 低分辨率逻辑屏再 CRT present。
- sector renderer。
- brush/plane ray tracing。
- compressed sprite decoder。
- `Hit(d,id,p)` 材质 ID。
- cue sheet 驱动画面和声音。
- path tracing accumulation。
- Sound pass pattern 和分轨。

不可直接迁移内容包括具体关卡布局、商标文本、角色、电影构图、图像压缩表和旋律。

### 4. 给完整作品画数据流

完整 demo 至少要画：

- pass 数据流。
- 时间线。
- 资源/数据编码表。
- 画面分层。
- Sound pass 分轨。
- 预览能力与缺口。
- 授权和 reference-only 边界。

## 常见误解

- 误解 1：复刻案例只要看最终像不像。更重要的是原作信号被怎样拆成代码结构。
- 误解 2：单 shader 可以直接变成通用引擎。多数复刻强绑定固定场景、固定镜头或固定时间轴。
- 误解 3：Sound pass 是附属。很多完整 demo 的声音和画面共享 cue，是作品结构的一部分。
- 误解 4：CRT 后期就能代表复古。真正的复古通常先有低分辨率逻辑屏、调色限制和数据编码。
- 误解 5：外部数据转 CSG 后就容易维护。没有生成管线时，大段 CSG 手改成本很高。
- 误解 6：程序复刻没有版权风险。教学分析可以保留来源和边界，公开复用要替换具体题材和素材。

## 练习路线

### 练习 1：参考图拆层

选 #901 The Exorcist，列出固定相机、街景、体积光、湿地反射、2D 人物剪影和后期。分别开关每层，写出哪些层需要 3D，哪些层适合屏幕空间。

### 练习 2：复古 2D 媒体管线

借鉴 #52 Mario 或 #593 SHTOY128，写一个 8x8 原创 sprite、4 小节原创旋律和 CRT present。保留管线，替换具体商业素材。

### 练习 3：最小 sector renderer

借鉴 #375 E1M1，用墙面列表、地板/天花高度和 billboard sprite 渲染一个原创小走廊。输出当前墙段、sector id 和 sprite mask。

### 练习 4：brush/CSG 数据转换

借鉴 #534 Unreal Intro，用 3 个 box 和 1 个斜面生成一段 GLSL CSG。保留源数据表和生成代码，说明哪些不应手改。

### 练习 5：cue sheet 短片

借鉴 #471 Oblivion 或 #631 Fight Club，写 20 秒原创 cue sheet，让相机、主体、特效、字幕和 Sound pass 事件共用时间表。

### 练习 6：音画 demo 分轨

借鉴 #699 Brainfiller 或 #526 Terminator，把 Sound pass 拆成 kick、lead、pad、noise 和 delay。让画面亮度或事件使用同一个 beat 值，而不是读取音频。

## 前端展示建议

### 复刻工程卡片

详情页应显示：

- 原作信号：关卡、设备、电影、intro、音乐。
- 可学习结构：sector、brush、sprite、cue、Sound pass、CRT。
- reference-only 边界：IP、许可证、音频听感缺口、固定镜头。

### 数据编码 inspector

可为不同案例提供：

- sprite decoder。
- font bitfield。
- image block decoder。
- sector wall list。
- brush/CSG group。
- cue sheet。
- Sound pass pattern。

### 时间线与音频

复刻/demo 类需要：

- fixed-time screenshot strip。
- cue timeline。
- Sound pass 分轨或波形占位。
- visual layer solo。
- pass graph。

### 技术簇匹配关键词

前端匹配应覆盖：

- `composition.remake-demoscene`
- 复刻、致敬、完整 demo、remake、tribute、demo production、compressed asset、procedural scene。
- Quake、Doom、Mario、Unreal、Fight Club、Terminator、ZX Spectrum、loader、CineShader。
- sector、brush、CSG、sprite、chiptune、Sound pass、CRT、cue sheet、audiovisual、mainSound。

## 推荐阅读顺序

1. #901 The Exorcist，学习固定参考图拆层。
2. #52 Mario World 1-1，学习 sprite、时间轴、Sound pass、CRT。
3. #593 SHTOY128，学习设备约束和 AY 音频。
4. #375 E1M1，学习 sector renderer 和程序音乐。
5. #534 Unreal Intro，学习外部 brush 数据到 CSG。
6. #631 Fight Club，学习电影 cue sheet 和画面/声音同步。
7. #699 Brainfiller，学习路径追踪音画 intro 和 Sound pass 分轨。
8. #144 Quake，最后读工程上限，多 pass 小引擎。

## AI 检索与改写用途

当用户提出“做一个 Doom 风格 shader”“把电影海报变成 shader”“复古 loader 界面”“用 Shadertoy 做完整音画 demo”时，AI 应先命中本簇，并返回：

- 结构路线：原作信号、数据编码、pass 分工、时间线、Sound pass。
- 代表案例：#144、#375、#52、#593、#631、#699、#901。
- 改写边界：替换具体 IP、角色、关卡、旋律和图像压缩表，保留技术管线。
- 验证建议：多时间点预览、Sound pass 播放、layer solo、数据编码 inspector。
