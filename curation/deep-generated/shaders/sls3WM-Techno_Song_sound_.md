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

## 视觉判断

截图是黑底的唱盘/合成器 UI：上方有黄色波形，左侧是 6x5 彩色 pad，右侧是黑胶唱片和唱臂。左下角显示 `image, sound, common`，说明它真正的核心包含 sound pass。

视觉预览正常，但静态截图只能确认界面，不代表音频合成结果已经被听觉验证。

## 代码理解

Common 是主体，约 735 行，定义了完整电子乐结构：`kick1`、`snare1/2`、`hat1/2`、`bass1`、`arp1`、`leadchorus`、`fullVerse`、`fullChorus`、`fullDrop1`、`fullSong` 等。`mainSound` 直接返回 `fullSong(time)`，sound.glsl 只是薄包装。

Image pass 负责可视化：`turningDisk`、`turntableArm`、`waveform`、`onBox`、`onRing`、`borromeanRings` 画出唱盘、唱臂、pad 和波形；`kickin` 等时间变量让界面随节奏改变颜色和亮度。

## 重写简介

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前只做了视觉和代码审阅，未做音频听感验证。

## 可复用技巧

- 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。
- `mainSound -> fullSong -> section` 是比直接堆波形更可维护的组织方式。
- 可视化界面可以共享 song timing，让画面和声音保持语义同步。
- 文档中要区分 visual verification 与 audio verification。

## 局限

- 这份深读没有做完整听感评估，sound 质量主要基于代码结构判断。
- 936 行音频/视觉混合代码，单篇文档无法覆盖所有乐器细节。
- 转场和编曲参数需要实际播放才能评估。
