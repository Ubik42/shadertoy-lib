# I/O

```yaml
id: XsfGDS
name: "I/O"
author: movAX13h
source_url: https://www.shadertoy.com/view/XsfGDS
local_folder: assets/love-top-1000/000168-XsfGDS-I_O
render_sample: artifacts/render-samples/XsfGDS-I_O.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的灰白方块雨，左右两侧各有竖向下落的矩形块。画面本应随音乐脉冲增强亮度，本地当前帧能看到方块结构但色彩较弱。

## 代码理解

单 Image pass，`iChannel0` 是音乐输入。`sampleMusic` 取频谱纹理中 `x=0.15` 和 `x=0.30` 两个频段平均，得到 `pulse`。屏幕以 `uv.x` 分成左右两侧，左边基色偏红紫，右边偏蓝青；基础背景强度由 `pulse*baseColor*(0.9-cos(uv.x*8))` 控制。

主循环生成 `numBlocks=70` 个下落块。每个块的深度 `z=1-0.7*rand(i*1.4333)` 同时控制速度、尺寸和亮度；`tickTime=iTime*z*speed+i*1.23753` 决定当前块所在生命周期，`floor(tickTime)` 用作随机种子，`fract(tickTime)` 控制 y 方向位置。`box` 是圆角矩形 SDF，外层 `dust` 做软光晕，`SHOW_BLOCKS` 下还叠加块体和边缘 shine。

## 重写简介

一个音频响应的抽象 I/O 可视化。它用音乐频谱控制左右通道方块雨的亮度，用随机深度和时间 tick 生成不断下落的矩形块。

## 可复用技巧

- 音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。
- `floor(tickTime)` 做随机种子、`fract(tickTime)` 做运动相位，是粒子循环复用的简洁写法。
- 用深度因子同时控制速度、大小和亮度，可以在 2D 中制造层次。
- 矩形 SDF 的 dust/block/shine 三层适合做简洁 UI 风可视化。

## 局限

- 没有音乐或频谱输入时画面会暗很多。
- 方块轨迹不保存历史，视觉复杂度完全来自同一帧的 70 个实例。
- 左右分区依赖 `sign(uv.x)`，中心附近有手写避零修正。
