# Techno Song (sound)

```yaml
id: sls3WM
name: Techno Song (sound)
author: athibaul
source_url: https://www.shadertoy.com/view/sls3WM
local_folder: assets/love-top-1000/000185-sls3WM-Techno_Song_sound_
render_sample: artifacts/render-samples/sls3WM-Techno_Song_sound_.png
deep_status: reviewed_visual_and_code_sound_limited
```

## 简介

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。

## 视觉理解

截图是黑底的唱盘/合成器 UI：上方有黄色波形，左侧是 6x5 彩色 pad，右侧是黑胶唱片和唱臂。左下角显示 `image, sound, common`，说明它真正的核心包含 Sound pass。

视觉预览正常，但静态截图只能确认界面和 pass 装配，不代表音频合成结果已经被听觉验证。

## 代码理解与教学拆解

### 当前代码阅读

Common 是主体，约 735 行，定义了完整电子乐结构：`kick1`、`snare1/2`、`hat1/2`、`bass1`、`arp1`、`leadchorus`、`fullVerse`、`fullChorus`、`fullDrop1`、`fullSong` 等。`mainSound` 直接返回 `fullSong(time)`，sound.glsl 只是薄包装。

Image pass 负责可视化：`turningDisk`、`turntableArm`、`waveform`、`onBox`、`onRing`、`borromeanRings` 画出唱盘、唱臂、pad 和波形；`kickin` 等时间变量让界面随节奏改变颜色和亮度。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、复刻、致敬、完整 demo 与工程案例。难度 5，定位：参考样本。

学习说明：

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。

学习要点：
- 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。
- mainSound -> fullSong -> section 是比直接堆波形更可维护的组织方式。
- 可视化界面可以共享 song timing，让画面和声音保持语义同步。
- 文档中要区分 visual verification 与 audio verification。

练习方向：
- 第一阶段按 Common 的 UTILS、WAVEFORMS、INSTRUMENTS、PHRASES/SONG PARTS 建阅读索引。先列出每组函数、输入输出和调用关系，不要直接从 900 行代码线性读到结尾。
- 第二阶段选 kick、hat、bass、lead 四个代表乐器，各自导出或隔离 2 秒 solo，检查包络、频率范围、音量峰值、左右声道和是否有起始 click。这个阶段目标是理解 instrument 层，而不是听完整歌。
- 第三阶段从 `mainSound -> fullSong -> section` 追踪编曲结构。标出 verse、drop、fermata、chorus、final chorus 的起止时间、主导乐器和转场条件，做一张时间轴，方便后续听感验证。
- 第四阶段检查视觉同步。让 Image pass 的唱盘、pad、waveform 和高亮状态使用同一 song timing，确认视觉 UI 是声音结构的同步展示层，而不是单独生成的随机动画。
- 第五阶段离线导出关键片段。至少导出 0-10 秒启动、drop 前后、final chorus 三段，检查起始 click、转场 click、采样率、最终混音、低频过载和乐器层次。没有音频导出时只能说完成结构审阅，不能说完成听感审计。
- 最后把它归为 sound-pass composition system。文档要明确 visual verification 与 audio verification 的差别，保留 sound_limited 风险，直到本地实际播放或 WAV 导出通过。
- 增加 sound callgraph。显示 `mainSound -> fullSong -> section -> phrase -> instrument -> waveform` 的调用层级和每层时间参数。
- 做乐器 solo/mute mixer。kick、snare、hat、bass、pad、arp、lead、chorus stem 分别导出 waveform、频谱、包络和峰值电平。
- 建 song arrangement timeline。verse、drop、fermata、chorus、final chorus、climax 区间、主导乐器和视觉 UI 高亮同步显示。
- 做 audio verification queue。0-10 秒启动、drop 前后、final chorus 三个导出片段记录采样率、click、clip、mix、声道和听感备注。
- 前端展示建议：提供 Sound pass player、instrument solo mixer、arrangement timeline、waveform/spectrum tabs、visual-sync overlay 和“结构审阅已完成/听感仍需导出验证”提示。

## 其他信息

### 可复用技巧

- 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。
- `mainSound -> fullSong -> section` 是比直接堆波形更可维护的组织方式。
- 可视化界面可以共享 song timing，让画面和声音保持语义同步。
- 文档中要区分 visual verification 与 audio verification。

### 局限

- 这份深读没有做完整听感评估，sound 质量主要基于代码结构判断。
- 936 行音频/视觉混合代码，单篇文档无法覆盖所有乐器细节。
- 转场和编曲参数需要实际播放才能评估。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Sound pass 媒体运行时审计和旧 `sound_limited` 状态；静态能力为 `complete`，但仍缺听感样本。
- Pass / 输入：Image + Sound + Common。Sound pass 本身很薄，主体在 Common 的 `mainSound(int samp, float time)`；没有外部 music/musicstream/mic、texture、video、volume 或 mesh/model 资源。
- 源码确认：Common 按 UTILS、WAVEFORMS、INSTRUMENTS、PHRASES/SONG PARTS 分层；`kick1`、`snare1/2`、`hat1/2`、`bass1`、`pad1/2`、`arp1`、`leadchorus` 等乐器最终由 `fullSong()` 串成 verse、drop、fermata、chorus；Image pass 只画唱盘、pad、波形和随节奏变化的 UI。
- 预览判断：静态截图证明视觉 pass 正常，但不能证明 Sound pass 的采样率、声道、起始 click、转场和最终 mix 质量。它应该进入“音频导出/播放验证”队列，而不是单纯视觉复查。
- 教学补充：补一个 WebAudio 或离线 WAV 导出样本，至少检查 0-10 秒启动、drop 前后、final chorus 三个时间段；知识库可拆“GPU song structure”“sound shader instrument layering”“visual timing sync”。

### 质量审计记录

审计结论：这篇应归入 sound-pass composition system / GPU techno arrangement / visual timing UI reference。它的核心资产是 `mainSound -> fullSong -> section/instrument` 的声音结构，视觉界面只是同步展示层。

教学手册中建议把 Common 当作“合成器工程”讲：UTILS 提供 MIDI 到频率、hash/noise、window 等基础；WAVEFORMS 提供 colored noise、formant、低通 saw；INSTRUMENTS 组织 kick、snare、hat、bass、pad、arp、lead；PHRASES/SONG PARTS 再把 verse、drop、fermata、chorus 串成 `fullSong(time)`。Image pass 的 `turningDisk/waveform/squarePad` 使用同一时间轴画唱盘、pad 和波形，但并不分析 sound 输出。

质量边界：源码未见明确许可证。当前审计只确认 Sound pass 结构和视觉 UI，未做离线 WAV 导出或听感验证；文档应保留 `sound_limited` 风险，后续需要至少抽 0-10 秒、drop、final chorus 三段检查 click、mix、转场和采样率。
