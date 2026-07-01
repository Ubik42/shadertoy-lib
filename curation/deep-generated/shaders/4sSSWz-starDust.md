# starDust

```yaml
id: 4sSSWz
name: starDust
author: and
source_url: https://www.shadertoy.com/view/4sSSWz
local_folder: assets/love-top-1000/000221-4sSSWz-starDust
render_sample: artifacts/render-samples/4sSSWz-starDust.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 `AND'14` 标志。整体是 demoscene intro 的一个暗场片段，不是普通星空图。

## 代码理解

Image pass 分成 `drawEffect` 和 `drawLogo`。`drawEffect` 使用 plane intersection、时间驱动相机、视场和弯曲变换，在多个平面/几何片上画出高速穿梭的暗色线性结构。`drawLogo` 把 AND'14 bitmap 以像素方式绘制在右下。主函数把二者混合。

Sound pass 是完整 chiptune/acid 风格合成器：有 drum/snare/bass/lead pattern，`saw`、`square`、`noise` 波形，sequencer、包络、IIR filter、compress 和 `mainSound`。描述说这是一次在 Shadertoy 里做 demoscene production 的尝试，音画必须一起理解。

## 重写简介

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

## 可复用技巧

- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数/bit 操作直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 分层整理。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。
