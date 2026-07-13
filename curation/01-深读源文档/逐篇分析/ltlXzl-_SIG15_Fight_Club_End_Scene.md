# [SIG15] Fight Club End Scene

```yaml
id: ltlXzl
name: "[SIG15] Fight Club End Scene"
author: movAX13h
source_url: https://www.shadertoy.com/view/ltlXzl
local_folder: assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene
thumbnail: assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/thumbnail.jpg
render_sample: artifacts/render-samples/ltlXzl-_SIG15_Fight_Club_End_Scene.png
deep_status: reviewed_visual_and_code_cinematic_timeline_sound_pass
```

## 简介

Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。

## 视觉理解

本地截图是电影式室内场景：两个人物剪影站在落地窗前，窗外是夜色城市高楼和云雾，室内有柱子、天花、窗框和右侧家具。它是对 Fight Club 结尾的完整 audiovisual shader 重现，包含 SDF 室内、2D 城市楼群、爆炸、人物剪影、字幕层和 Sound pass。

应归入 raymarching-sdf、patterns-geometry、postprocessing、audio-sound、visual-composition 和 texture-media。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 开头用宏开关组织模块：ROOM、CITY、EXPLOSIONS、PARTICLES、FLASH_AND_SHAKE、SILHOUETTES、TEXT、BACK、POST。室内部分是 SDF raymarch，`scene` 用 box SDF 组合地板、柱子、窗框、墙体、天花和室内家具，`normal` 做差分法线，`colorize` 用混凝土/窗框/室内材质和纹理噪声上色。

窗外不是 3D 城市，而是大量 2D band/shape 函数组合：`city` 画建筑和闪烁窗户，`explosions` 根据时间轴分段触发不同建筑区域的爆炸，`explosion` 用多张噪声纹理叠加火球、烟尘、粒子和核心亮度。`silhouettes` 用一组 rounded-rect、椭圆和噪声边界构造 Jack 和 Marla 的黑色剪影，并随时间做轻微姿态变化。

`mainImage` 先 raymarch 室内；如果没有命中房间几何，就进入窗外背景、城市、爆炸和粒子层。然后叠加人物剪影、闪光/抖动、文字字幕和最终调色 gamma。时间变量 `eStart`、`wtcStart` 控制台词、音乐、爆炸和画面震动节奏。

Sound pass 由 srtuss 编写，`mainSound` 合成爆炸序列、吉他式 riff、低频 sub 和 echo channel。爆炸声由噪声采样、ADSR 包络、pitch、pan、重复延迟和随机 variation 组成；音乐部分用音高到频率、谐波叠加、echo 和 sub bass 生成。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线。难度 5，定位：综合案例。

学习说明：

Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。

学习要点：
- 电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。
- 时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。
- 人物剪影不一定要模型，SDF 2D 形状叠加噪声边界也能成立。
- 爆炸可用多层噪声、半径扩张、核心亮度和粒子环组合。

练习方向：
- 画出 `ROOM/CITY/EXPLOSIONS/PARTICLES/FLASH_AND_SHAKE/SILHOUETTES/TEXT/POST` 的画面分层，先理解每层负责哪个镜头元素。这个 shader 的价值在综合编排，不在某个孤立函数；室内、窗外、爆炸、前景人物、字幕和后期震动共同组成一段电影式时间轴。
- 用时间常量控制爆炸、闪光、字幕和相机抖动，练习“同一 cue sheet 驱动画面事件”的短片编排方法。把 `eStart`、`wtcStart` 等时间点整理成表格，再标注每个时间点触发的视觉和声音事件，能帮助学习者理解 shader 也可以像短片一样做分镜节奏。
- 只保留室内 SDF 框架，再把窗外城市改成 2D 屏幕空间楼群，观察固定相机下 3D/2D 分层如何节省成本。室内需要 raymarch 来保持透视和遮挡，窗外楼群在固定镜头下可以用 2D 图形解决；这种混合是 CineShader 常见的务实取舍。
- 单独复现爆炸层：半径扩张、核心亮度、多层噪声、粒子环和闪光，不把它误认为流体模拟。爆炸的可信度来自时间曲线、亮度包络、噪声边缘和粒子层叠，不是 Navier-Stokes 或状态 buffer。这个边界要在教学书里写清。
- 把 Sound pass 的爆炸、riff、sub bass、echo 按时间轴列出来，与 Image pass 的视觉事件对齐，训练音画同步分析。这里声音不是背景音乐插入，而是程序合成的一部分；学习时应把波形、时间 cue 和画面闪光/震动一起看，才能理解 audiovis shader 的完整组织方式。
- 增加 cue sheet 表。按秒列出室内镜头、城市事件、爆炸、字幕、闪光/震动、Sound pass 爆炸/riff/sub 的触发关系，形成电影 shader 的主索引。
- 做画面层 peel。ROOM、CITY、EXPLOSIONS、PARTICLES、SILHOUETTES、TEXT、POST 分层截图和最终合成对照，说明这是分层短片，不是单一 raymarch 场景。
- 建 Sound pass stem 计划。爆炸、riff、sub bass、echo 分别导出波形/频谱缩略图，并和视觉 cue 对齐；当前缺失听感抽检应作为后续验证项记录。
- 做 reference-only 边界卡。电影致敬、授权不清、镜头强绑定三项单独提示，教学只复用分层/时间轴方法，不把具体构图当素材模板。
- 前端展示建议：提供 timeline scrubber、layer solo、sound stem placeholders、explosion event markers、reference-only badge 和“综合编排案例”标签。

## 其他信息

### 可复用技巧

- 电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。
- 时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。
- 人物剪影不一定要模型，SDF 2D 形状叠加噪声边界也能成立。
- 爆炸可用多层噪声、半径扩张、核心亮度和粒子环组合。
- Sound pass 可以用同一时间轴合成环境爆炸和音乐节奏，和视觉事件同步。

### 局限

- 本批完成了视觉截图和 Sound pass 源码复核，但没有单独试听/波形抽检本地生成音频。
- 画面高度绑定特定电影镜头，不适合直接参数化为通用城市爆炸系统。
- 城市和爆炸大量使用屏幕空间 2D trick，移动相机或换构图时需要重写。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/ltlXzl-_SIG15_Fight_Club_End_Scene.png`
- 本地源码：`assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/image.glsl`、`sound.glsl`
- 输入资源：Image `texture` x4，Sound `texture` x1；本地 viewer 支持 Sound pass，但本批未做听感抽检。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音频受限、电影级时间轴、室内 SDF + 城市爆炸 + 程序音轨综合样本；需要补 Sound pass 的验证任务和版权/致敬边界。
- Pass / 状态结构：Image 通过宏模块分层：ROOM 用 SDF raymarch 画室内、CITY/EXPLOSIONS/PARTICLES 用屏幕空间 2D 函数画窗外城市和爆炸、SILHOUETTES/TEXT/POST 叠人物剪影、字幕、抖动和调色；时间常量 `eStart/wtcStart` 统一控制爆炸、闪光、字幕和相机震动。Sound pass 独立生成爆炸、riff、sub bass、echo 和随机 variation，服务同一时间轴。
- 资源判断：没有模型资源；Image 依赖本地 texture 噪声/辅助图，Sound pass 是内置程序音频，不需要外部流。由于电影场景致敬和源码许可不清，知识库应标为 restricted/reference-only。
- 预览边界：视觉静帧可信，但 Sound pass 只做源码复核，缺少本地 WAV/听感/波形验证。
- 调试建议：导出 2-3 个爆炸时间点和 sound WAV；知识库拆“cinematic timeline orchestration”“2D city explosion layer over SDF room”“procedural soundtrack synchronization”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“电影时间轴 / SDF 室内 / 2D 城市爆炸 / 人物剪影 / 程序 Sound pass”。不归入流体模拟；爆炸、烟尘和粒子是屏幕空间层叠噪声与时间轴动画，不是状态 buffer 或物理模拟。
- 源码证据：Image pass 通过 `ROOM/CITY/EXPLOSIONS/PARTICLES/FLASH_AND_SHAKE/SILHOUETTES/TEXT/POST` 宏拆分镜头层；`scene` 是室内 SDF，`city`、`explosions`、`silhouettes` 分别生成窗外楼群、爆炸和人物剪影；`eStart`、`wtcStart` 统一控制爆炸、字幕、闪光和震动。
- 声音证据：Sound pass 的 `mainSound` 合成爆炸、riff、sub bass 和 echo channel，时间轴与 Image pass 对齐。本批已做源码路径确认，但仍未导出 WAV 或做听感/波形抽检。
- 教学拆法：先把画面分成“3D 室内框架 + 2D 窗外事件 + 前景剪影 + 后期震动/字幕”，再看 Sound pass 如何使用同一时间轴。这是综合编排案例，不是某一个单点算法 demo。
- 复用边界：题材强绑定电影致敬和原镜头，适合作为 reference-only 教学拆解；若用于新作品，应复用分层与时间轴方法，而不是复制具体构图和文本。
