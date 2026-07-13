# [SH16B] Speed Drive 80

```yaml
id: 4ldGz4
name: [SH16B] Speed Drive 80
author: knarkowicz
source_url: https://www.shadertoy.com/view/4ldGz4
local_folder: assets/love-top-1000/000228-4ldGz4-_SH16B_Speed_Drive_80
render_sample: artifacts/render-samples/4ldGz4-_SH16B_Speed_Drive_80.png
deep_status: reviewed_visual_and_code
```

## 简介

一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。

## 视觉理解

截图是 80 年代复古未来风的高速驾驶画面。后方车尾在画面下方，前方是紫粉霓虹网格公路、条纹落日、星点和透视光带，整体有 CRT/色散后期。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是超过千行的主场景 tracing。它定义了大量 SDF 基元和布尔操作，然后用 `StreetLamps`、`Pyramids`、`Buildings`、`Obelisks`、`Car`、`Curb`、`Tunnel`、`Dashboard` 等函数根据时间组织不同道路段。`Scene` 把地面、路沿、隧道、建筑、车体/车内和灯具合并成距离场，`CastRay` 求交，`SceneNormal`、`SceneReflection` 和 `CastReflectionRay` 处理法线与反射。

画面动感来自多个层次：车的位置有 `gCarOffset`，全局时间决定从金字塔、楼群到方尖碑等段落变化；`VolumetricFog` 和 `SceneBloom` 沿射线累加雾和高亮；Image pass 只做 chromatic aberration，Buffer B 做 radial blur 和 vignette。它更像一个短 demo 的实时场景，而不是单张 retro 纹理。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。

学习说明：

一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。

学习要点：
- 长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。
- 车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。
- 速度感不只靠几何移动，径向 blur、雾、bloom 和 CRT 色散同样关键。
- 素材库分类时应保留“场景系统”标签，而不是只标 synthwave。

练习方向：
- 第一阶段画时间链路。明确 `gTime/iChannelTime[3] -> gCarOffset -> Scene/Camera/Dashboard` 如何推动速度、镜头、道路段落和仪表盘。先把音乐时钟对核心行为的影响写清楚。
- 第二阶段拆 SDF 场景模块。分别开关道路、路沿、隧道、路灯、金字塔/建筑/方尖碑、车体、车内仪表盘和 dashboard FFT，理解长 demo 如何在同一 `Scene` 中按时间切换段落。
- 第三阶段分离速度后期。关闭 radial blur、体积雾、bloom、vignette、scanline 和 chromatic aberration，只看几何移动；再逐层加回后期，分析速度感来自哪些非几何模块。
- 第四阶段模拟 musicstream 缺失。测试固定时间、手动推进时间、合成音乐时钟、假 FFT 四种 fallback，对比 dashboard、镜头节奏和建筑切换可信度。文档中说明静态截图可以学习构图，但不能证明完整节奏。
- 第五阶段按关键段落采样。导出 0、25、77、100 秒附近的 Buffer A、Buffer B 和 Image 对照，覆盖外部道路、内饰、建筑变化和模糊强度变化，避免只看默认帧。
- 第六阶段做原创结构复写。只复用“时间轴 + SDF 道路模块 + 场景段落 + 速度后期”的架构，换成原创道路、仪表和色彩，不复刻具体场景构图。源码许可未明，公开复用需要重写。
- 增加 music-clock 依赖面板。显示 `iChannelTime[3]`、`gTime`、`gCarOffset`、FFT 仪表值和 fallback 来源，说明音乐通道影响的不只是配乐。
- 做场景段落 timeline。按秒标出道路、金字塔、建筑、方尖碑、隧道、车内仪表盘、dashboard FFT 和后期强度变化，形成长 demo 的目录。
- 建 Buffer A/B/Image 分层对照。主场景颜色、blur mask、radial blur/vignette、chromatic aberration 和最终图逐层输出，解释速度感的后期来源。
- 做模块开关表。StreetLamps、Pyramids、Buildings、Obelisks、Car、Curb、Tunnel、Dashboard 分别输出对象 ID/距离/材质贡献，帮助阅读超长 `Scene`。
- 前端展示建议：提供 demo timeline scrubber、music fallback selector、SDF module solo、radial-blur layer peel、keyframe queue 和“music-clock driven capstone”标签。

## 其他信息

### 可复用技巧

- 长 demo 场景可以用全局时间在同一 `Scene` 中切换不同建筑/道路段。
- 车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。
- 速度感不只靠几何移动，径向 blur、雾、bloom 和 CRT 色散同样关键。
- 素材库分类时应保留“场景系统”标签，而不是只标 synthwave。

### 局限

- 源码中未看到明确许可声明。
- 这是比赛/挑战风格 demo，代码体量大且强依赖时间轴。
- 本地截图只代表某一段默认相机，没有覆盖完整驾驶流程。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括缺少音乐流、多 pass 反馈、音乐时间轴、体积雾/驾驶 demo 复杂度和预览能力缺口；需要说明音频缺口会影响时间和仪表盘，而不只是配乐。
- Pass / 状态结构：Buffer A 是主 SDF 场景，`Scene` 组合道路/路沿/隧道、`StreetLamps`、`Pyramids/Buildings/Obelisks`、`Car/CarInterior/Dashboard` 等模块；`gTime = iChannelTime[3]`，`gCarOffset=100*gTime` 让车与镜头跟随音乐时间推进。Dashboard 还采样 `iChannel3` FFT 生成仪表/频谱显示。Buffer A 输出颜色和 blur 强度，Buffer B 做 radial blur/vignette，Image pass 做 chromatic aberration。
- 资源判断：没有模型资源；texture ch0 用于低频噪声/材质，外部 musicstream ch3 是关键运行时输入。缺失音频时本地 fallback 可出静帧，但完整 demo 的时间线、dashboard 和节奏不可信。
- 预览边界：截图可信但只覆盖默认时间点；需要按音乐时间轴导出多个段落，尤其是内外视角切换和建筑类型变化。
- 调试建议：导出 0/25/77/100 秒附近帧、Buffer A 与 Buffer B 对照；知识库拆“music-clock driven SDF demo timeline”“dashboard FFT inside raymarch scene”“radial blur speed pass”三个条目。

### 质量审计记录

审计结论：这篇应归入 music-clock driven SDF demoscene / synthwave driving capstone。它不是单张复古网格图，而是由 musicstream 时间轴驱动的多段 SDF 场景 demo。

教学手册中建议重点讲时间线结构：Buffer A 用 `gTime=iChannelTime[3]` 和 `gCarOffset=100*gTime` 推动车、相机和场景段落；`Scene` 按时间在 Pyramids、Buildings、Obelisks、Tunnel、CarInterior/Dashboard 之间切换；Dashboard 直接采样 `iChannel3` FFT 绘制仪表条；`SceneReflection`、`VolumetricFog`、`SceneBloom` 给道路和霓虹补空间感。Buffer B 根据 Buffer A 的 alpha 做 16 tap radial blur、vignette、scanline/grille，Image 再做 chromatic aberration。

质量边界：源码未见明确许可证。当前静态样张可以学习默认画面，但完整作品依赖 musicstream 的时间和频谱；前端应标“音乐时钟/音频输入影响核心行为”，教学书中需要按 0/25/77/100 秒等段落拆案例。
