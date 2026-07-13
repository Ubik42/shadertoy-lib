# E1M1 - Hangar

```yaml
id: lsSXzD
name: E1M1 - Hangar
author: P_Malin
source_url: https://www.shadertoy.com/view/lsSXzD
local_folder: assets/love-top-1000/000195-lsSXzD-E1M1_-_Hangar
render_sample: artifacts/render-samples/lsSXzD-E1M1_-_Hangar.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

## 视觉理解

截图明确还原了 Doom E1M1 起始区域：低分辨率感的灰色石板地、金属墙、棕色柱体、蓝色水池和暗色天花板。画面不是现代 PBR 风格，而是刻意保留 90 年代 FPS 的像素化材质、硬边空间和迷宫式室内透视。

## 代码理解与教学拆解

### 当前代码阅读

这是一个大型单图像 pass 加 sound pass 的复刻作品。`Sector*`、`BeginSector`、`EndSector`、`DrawScene` 等函数把 Doom 地图拆成 sector/墙面/地板/物件逻辑；`BarrelSprite`、`CorpseSprite`、`Mask*` 说明部分物件以 sprite 或 mask 方式进入场景。它不是读取 Doom 资源，而是在 shader 内部用程序化几何和采样函数重建关卡。

Sound pass 包含 `GetTrack*Note`、`PlayMidi`、`Instrument`、`NoteToHz` 等函数，用 shader 合成音乐。Web 查看器可生成 sound pass 音频，但这份深读仍主要验证视觉关卡，完整音频体验需要单独试听。代码行数超过 2000，属于复杂的“shader 作为微型游戏引擎”案例。

### 教学拆解建议

- 标签建议：Doom 复刻、sector renderer、billboard sprite、程序纹理、sound pass、MIDI-like 合成、IP 风险。
- 教学中应拆成 sector 命中、sprite mask、材质函数、程序音乐四层。
- 前端预览应保留 sound pass 链接/播放能力；静态截图不能代表完整作品。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、相机射线与解析几何求交。难度 5，定位：综合案例。

学习说明：

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

学习要点：
- 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。
- sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。
- 程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。
- 保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

练习方向：
- 第一阶段抽出最小 sector renderer。用墙面列表、地板/天花高度、材质 ID 和相机朝向渲染一个老 FPS 房间，调试输出当前 sector、最近墙段和地板/天花命中。
- 第二阶段实现开口和门。加入 solid wall、open wall、null wall 三类墙段，观察 sector 间连通、遮挡、门框和高度差如何构成 Doom 式空间。
- 第三阶段写低分辨率材质函数。为地面、墙、门、灯箱和毒液池写程序纹理，保留最近邻、有限调色和像素颗粒感，再和现代平滑采样对照。
- 第四阶段实现 billboard sprite mask。把桶、尸体、标记等细节物件作为屏幕对齐图形放进 3D 空间，检查遮挡、缩放、深度排序和低分辨率边缘。
- 第五阶段分层读大文件。将地图、sector renderer、材质函数、sprite、程序音频分成四层笔记，每层都给一个最小可运行片段，避免把它误读成单个 raymarch shader。
- 第六阶段验证交互相机。记录鼠标/键盘控制、视角限制、低分辨率抖动和相机穿墙边界，说明静态截图只覆盖空间复刻的一部分。
- 第七阶段单独验证 Sound pass。把视觉节奏、音符/噪声合成、`Instrument`、`PlayMidi` 和播放路径分开记录，静态截图不能代表完整作品。
- 第八阶段做原创小走廊。复用 sector/墙面列表、billboard 细节和程序音频组织方式，替换具体关卡布局与标志性内容，并在文档中保留 IP/相似性风险说明。

### 学习拆解与前端展示补充

- 这篇不是常见 raymarch demo，而是把 Doom 风格 sector renderer、程序贴图、billboard sprite 和 Sound pass 打包在 ShaderToy 里。学习路线应从“为什么它像老 FPS 引擎”讲起，而不是把它放进普通 SDF 或体积渲染章节。
- 视觉渲染核心可以拆为四个面板：sector/墙体遍历、地板天花投影、低分辨率材质函数、sprite 深度与遮罩。尤其是 open wall/door/upper/lower 的关系，适合用小地图和当前射线命中结果同步高亮，帮助用户理解 2.5D 场景如何被组织。
- sprite 系统是另一个重点：桶、尸体等对象不是 3D 网格，而是相机朝向的 billboard，加上 mask 控制轮廓和深度排序。前端应把“sprite 原始遮罩、深度位置、最终混合”拆开，避免用户误以为场景里存在完整模型。
- Sound pass 值得单独归到“ShaderToy 多通道/音频程序化”章节。MIDI-like note table、`NoteToHz`、instrument envelope 和 `mainSound` 可以做成时间轴，展示同一个项目如何把画面和声音都塞进 shader 环境。
- 前端展示建议：做成“Doom sector renderer 实验室”，主视口旁放 sector 小地图、当前墙/门/地板命中信息、sprite 列表和材质 ID；另设 Sound pass 标签页显示音符时间线、乐器包络和播放状态，并标注 remake/IP 学习边界。

## 其他信息

### 可复用技巧

- 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。
- sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。
- 程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。
- 保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

### 局限

- 代码规模很大，复用前需要先拆成地图、材质、sprite、音频四层。
- 本地截图只验证了视觉房间；sound pass 可在 Web 查看器生成播放，但静态文档没有完整试听记录。
- 这种复刻依赖原游戏视觉记忆，作为通用 shader 技巧时需要处理版权和素材相似性。

### 二次复查记录

这条应作为“shader 微型游戏引擎 / sector renderer + 程序音乐”的复杂案例，而不是普通 raymarch。视觉 pass 里 `BeginSector/Wall/Open/Upper/Lower/EndSector` 形成了 Doom 风格 sector 渲染管线：每个 sector 先计算地板/天花平面交点，再逐条墙段更新最近命中和进出状态，最后由 `EndSector` 决定当前 ray 是否命中 floor/ceiling。大量 `Sector*` 函数相当于硬编码关卡数据。

sprite 系统也值得单独讲。`Sprite` 负责 billboard 投影，`MaskBarrel`、`MaskCorpseSprite` 决定透明像素是否写入命中，`BarrelSprite/CorpseSprite` 把桶和尸体放进 3D 空间。材质层不是贴原始资源，而是用 `TexFloor*`、墙面纹理函数和随机值重建低分辨率 Doom 感。

Sound pass 是真实的程序音乐，不是占位。`GetTrack*Note` 给多个声部的 MIDI-like note，`NoteToHz` 转频率，`Instrument/Track*Instrument` 合成波形，`PlayMidi` 混合多轨，`mainSound` 返回 `PlayMidi(time-3.0)`。教学中应把它列为少见的“视觉复刻 + shader 内 MIDI 合成”案例，同时标明 IP/复刻风险。

### 质量审计记录

审计结论：这篇应归入 shader micro-engine remake / Doom-style sector renderer / procedural MIDI sound。它不是 raymarch 场景，而是把老 FPS 的 sector、sprite、材质和音乐都压进 shader 的工程案例。

教学手册中建议按四层讲：`BeginSector`、`Wall/Open/Null`、`EndSector` 用 2D wall segment 和 floor/ceiling 高度做 Doom 式 sector 命中；`BarrelSprite`、`CorpseSprite` 和 mask 函数把 billboard 物件插入射线结果；`SampleTexture` 与大量 `Tex*` 函数程序化重建低分辨率地面、墙、门、灯箱和毒液池；sound pass 用 `GetTrack*Note`、`NoteToHz`、`Instrument`、`PlayMidi` 合成多轨 MIDI-like 音乐。静态样本能看出空间复刻，但完整价值还包括可拖拽视角和声音。

质量边界：源码未见明确许可证，并且视觉目标是 Doom E1M1 复刻，存在 IP/相似性风险。学习书中可作为“sector renderer 和 shader 内程序音乐”的教学分析，不应把它当作通用可商用关卡素材。
