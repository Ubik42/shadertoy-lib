# Synthwave song (sound)

```yaml
id: NddSzl
name: Synthwave song (sound)
author: athibaul
source_url: https://www.shadertoy.com/view/NddSzl
local_folder: assets/love-top-1000/000153-NddSzl-Synthwave_song_sound_
render_sample: artifacts/render-samples/NddSzl-Synthwave_song_sound_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

## 视觉理解

截图是典型 synthwave 场景：紫粉色透视网格地面、橙色条纹太阳和深色天空。渲染样本表现正常，主题和 sound 标题一致。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 的重点在 Common/Sound。Sound pass 只提示逻辑在 Common，真正的 `mainSound` 也写在 Common 末尾。Common 先定义 MIDI 音高换算、节拍 `bpm=100`、噪声、colored noise、包络、portamento 相位积分和低通 saw。后面按乐器拆分：`kick`、`snare`、`hihat`、`tomDrum`、`clap`、`bassStab`、`analogBrass`、`fmLead`、`shepardRiser`、`crashCymbal` 等。

编曲层通过 `pentatonicArp`、`bassLine`、`brassPad`、`fmLeadPhrase` 等函数生成旋律和和声，再由 `introSequence`、`chorusPattern`、`bootUp`、`fullSong` 组织成完整结构。`mainSound` 先播放 4 秒 boot-up/glitch，再进入 intro，48 拍后叠加 chorus。

Image pass 是音乐可视化式的 synthwave 画面。`sceneOne` 画地面网格、太阳、halo 和随 kick/snare/arp 变化的点光；47 拍附近有白闪转场；48 拍后切到 `sceneTwo`，画落日、天空网格、远处 skyline、像素化跑车和随 bass 节奏移动的光杆。最后用指数 tonemap 和 gamma 输出。

### 教学拆解建议

- 在教学手册音频章拆出“波形 -> 乐器 -> pattern -> song structure”的层级图。
- 前端索引应标出 `mainSound` 可能定义在 Common，而不是只看 sound pass 文件。
- 后续和 `SHTOY128`、`Cross-Galactic Ocean` 对比三种音频写法：芯片模拟、氛围合成、完整编曲。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：复刻、致敬、完整 demo 与工程案例、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

学习要点：
- 复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。
- phasePortamento 用频率积分而不是直接插值相位，可避免滑音不连续。
- 图像可复用同一 beatdur 和 score time，让视觉事件准确卡音乐结构。
- 用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

练习方向：
- 第一阶段画音频架构图。把基础波形/噪声、鼓组、bass、pad、lead、riser、pattern、intro/chorus/song structure 分成四层，并标出哪些常量控制段落。
- 第二阶段复刻 `phasePortamento`。用频率积分做滑音，与直接插值相位的 click、相位断裂和音高跳变对比，明确 GPU synth 中相位连续性的重要性。
- 第三阶段单独导出 Sound pass。检查 `mainSound` 定义在 Common 的情况，确保本地工具链能识别 Common 内音频入口，并导出鼓组、bass、lead、pad 分轨或分段波形。
- 第四阶段建立视觉同步。让 Image pass 使用同一 `beatdur`/score time 驱动太阳、网格、闪白、相机、跑车和场景切换，验证 48 拍前后转场是否卡到音乐结构。
- 第五阶段做编曲时间线。导出 0-10 秒、48 拍转场、chorus、尾段四段音频/视频样本，检查 boot-up、drop、bass、lead、pad 和鼓组层次。
- 第六阶段做音画解耦实验。保留音乐不变换画面，保留画面不播放音乐，再做完整版本，帮助读者理解它是完整 audiovisual demo，不是普通背景音乐。
- 第七阶段写分类边界。把它作为完整编曲型 shader sound，与简单 sound pass、musicstream 可视化和 mic 响应分开；前端应标记 Common 内音频引擎。

### 学习拆解与前端展示补充

- 推荐学习定位：这是完整 GPU synthwave 音画工程，适合在简单 Sound pass 后学习波形、乐器、pattern 和 song structure。
- 前端展示重点：必须识别 `mainSound` 定义在 Common 内，详情页应显示音频架构图、分轨波形、节拍时间线和 Image 场景切换点。
- 音画同步说明：Sound 和 Image 共享 `beatdur/score time`，48 拍后同时进入 chorus/第二场景；页面应提供 beat/bar 指示器。
- 对照建议：简单播放音频、只看画面、完整音画三种模式，帮助区分它是 audiovisual demo，不是单独 synthwave 背景图。
- 前端展示建议：做成“Synthwave Song 音画时间线页”，含播放控件、分轨 solo、波形/频谱和视觉事件时间轴。

## 其他信息

### 可复用技巧

- 复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。
- `phasePortamento` 用频率积分而不是直接插值相位，可避免滑音不连续。
- 图像可复用同一 `beatdur` 和 score time，让视觉事件准确卡音乐结构。
- 用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

### 局限

- 音频函数较多，移植成本主要在维护 pattern 常量和时间结构。
- Image pass 是搭配这首歌写的，单独复用视觉时节拍依赖要拆出来。
- Sound pass 没有额外文件，工具链需要支持 Common 中定义 `mainSound`。

### 二次复查记录

这篇应该作为“GPU 音乐工程/音画同步”的重点样本，而不是只归为 synthwave 视觉。它的代码层级很完整：底层是振荡器、噪声、包络、低通 saw、portamento；中层是 kick、snare、hihat、clap、bass、brass、FM lead、riser 等乐器；上层是 `introSequence`、`chorusPattern`、`bootUp`、`fullSong` 的编曲结构。这样的分层比单个 `mainSound` 函数堆公式更适合教学。

音画同步的核心是共享节拍时间。Common 里定义 `beatdur`，Image pass 使用同一套 score time 去驱动网格、太阳、闪白、光杆和跑车场景切换。48 拍后画面进入第二场景，声音也叠加 chorus。学习时要把它看作一个 miniature demo timeline：声音不是背景，画面也不是纯独立动画，而是共享乐曲结构的两条输出。

独特亮点是它把 Shadertoy 的 Common 用成了“音频引擎和时间总线”。`sound.glsl` 本身很薄，真正的 `mainSound` 在 Common 末尾，这会影响本地工具链和前端查看器：如果只按文件名寻找 `sound.glsl` 里的 `mainSound`，就会漏判。这篇很适合推动我们工程里对音频 pass、Common 内 `mainSound`、节拍同步元数据的识别。

### 质量审计记录

审计结论：这是完整 GPU 音乐与音画同步工程，源码没有明确统一许可证。它应作为音频章节的核心案例，用来展示从波形、乐器、pattern 到 song structure 的分层组织。

教学拆解应从 Common 的音频架构讲起：MIDI/节拍和相位积分是时间基础，kick/snare/hihat/bass/brass/FM lead/riser 是乐器层，intro/chorus/boot-up/fullSong 是编曲层。Image pass 则读取同一节拍结构，驱动网格、太阳、闪白、跑车和场景切换。

质量边界：`mainSound` 定义在 Common 末尾，工具链如果只检查 sound pass 会漏判；视觉强依赖乐曲时间。手册和前端都应把它标记为“Common 内音频引擎 + Image 同步可视化”。
