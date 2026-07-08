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
draft_source: curation/generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md
```

## 视觉判断

本地截图是电影式室内场景：两个人物剪影站在落地窗前，窗外是夜色城市高楼和云雾，室内有柱子、天花、窗框和右侧家具。它是对 Fight Club 结尾的完整 audiovisual shader 重现，包含 SDF 室内、2D 城市楼群、爆炸、人物剪影、字幕层和 sound pass。

应归入 raymarching-sdf、patterns-geometry、postprocessing、audio-sound、visual-composition 和 texture-media。

## 代码理解

Image pass 开头用宏开关组织模块：ROOM、CITY、EXPLOSIONS、PARTICLES、FLASH_AND_SHAKE、SILHOUETTES、TEXT、BACK、POST。室内部分是 SDF raymarch，`scene` 用 box SDF 组合地板、柱子、窗框、墙体、天花和室内家具，`normal` 做差分法线，`colorize` 用混凝土/窗框/室内材质和纹理噪声上色。

窗外不是 3D 城市，而是大量 2D band/shape 函数组合：`city` 画建筑和闪烁窗户，`explosions` 根据时间轴分段触发不同建筑区域的爆炸，`explosion` 用多张噪声纹理叠加火球、烟尘、粒子和核心亮度。`silhouettes` 用一组 rounded-rect、椭圆和噪声边界构造 Jack 和 Marla 的黑色剪影，并随时间做轻微姿态变化。

`mainImage` 先 raymarch 室内；如果没有命中房间几何，就进入窗外背景、城市、爆炸和粒子层。然后叠加人物剪影、闪光/抖动、文字字幕和最终调色 gamma。时间变量 `eStart`、`wtcStart` 控制台词、音乐、爆炸和画面震动节奏。

Sound pass 由 srtuss 编写，`mainSound` 合成爆炸序列、吉他式 riff、低频 sub 和 echo channel。爆炸声由噪声采样、ADSR 包络、pitch、pan、重复延迟和随机 variation 组成；音乐部分用音高到频率、谐波叠加、echo 和 sub bass 生成。

## 重写简介

Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。

## 可复用技巧

- 电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。
- 时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。
- 人物剪影不一定要模型，SDF 2D 形状叠加噪声边界也能成立。
- 爆炸可用多层噪声、半径扩张、核心亮度和粒子环组合。
- Sound pass 可以用同一时间轴合成环境爆炸和音乐节奏，和视觉事件同步。

## 局限

- 本批完成了视觉截图和 sound pass 源码复核，但没有单独试听/波形抽检本地生成音频。
- 画面高度绑定特定电影镜头，不适合直接参数化为通用城市爆炸系统。
- 城市和爆炸大量使用屏幕空间 2D trick，移动相机或换构图时需要重写。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/ltlXzl-_SIG15_Fight_Club_End_Scene.png`
- 本地源码：`assets/love-top-1000/000150-ltlXzl-_SIG15_Fight_Club_End_Scene/image.glsl`、`sound.glsl`
- 输入资源：Image `texture` x4，Sound `texture` x1；本地 viewer 支持 sound pass，但本批未做听感抽检。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 sound-limited、电影级时间轴、室内 SDF + 城市爆炸 + 程序音轨综合样本；需要补 sound pass 的验证任务和版权/致敬边界。
- Pass / 状态结构：Image 通过宏模块分层：ROOM 用 SDF raymarch 画室内、CITY/EXPLOSIONS/PARTICLES 用屏幕空间 2D 函数画窗外城市和爆炸、SILHOUETTES/TEXT/POST 叠人物剪影、字幕、抖动和调色；时间常量 `eStart/wtcStart` 统一控制爆炸、闪光、字幕和相机震动。Sound pass 独立生成爆炸、riff、sub bass、echo 和随机 variation，服务同一时间轴。
- 资源判断：没有模型资源；Image 依赖本地 texture 噪声/辅助图，Sound pass 是内置程序音频，不需要外部流。由于电影场景致敬和源码许可不清，知识库应标为 restricted/reference-only。
- 当前预览问题：视觉静帧可信，但 sound pass 只做源码复核，缺少本地 WAV/听感/波形验证。
- 后续排查动作：导出 2-3 个爆炸时间点和 sound WAV；知识库拆“cinematic timeline orchestration”“2D city explosion layer over SDF room”“procedural soundtrack synchronization”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“电影时间轴 / SDF 室内 / 2D 城市爆炸 / 人物剪影 / 程序 sound pass”。不归入流体模拟；爆炸、烟尘和粒子是屏幕空间层叠噪声与时间轴动画，不是状态 buffer 或物理模拟。
- 源码证据：Image pass 通过 `ROOM/CITY/EXPLOSIONS/PARTICLES/FLASH_AND_SHAKE/SILHOUETTES/TEXT/POST` 宏拆分镜头层；`scene` 是室内 SDF，`city`、`explosions`、`silhouettes` 分别生成窗外楼群、爆炸和人物剪影；`eStart`、`wtcStart` 统一控制爆炸、字幕、闪光和震动。
- 声音证据：Sound pass 的 `mainSound` 合成爆炸、riff、sub bass 和 echo channel，时间轴与 Image pass 对齐。本批已做源码路径确认，但仍未导出 WAV 或做听感/波形抽检。
- 教学拆法：先把画面分成“3D 室内框架 + 2D 窗外事件 + 前景剪影 + 后期震动/字幕”，再看 sound pass 如何使用同一时间轴。这是综合编排案例，不是某一个单点算法 demo。
- 复用边界：题材强绑定电影致敬和原镜头，适合作为 reference-only 教学拆解；若用于新作品，应复用分层与时间轴方法，而不是复制具体构图和文本。
