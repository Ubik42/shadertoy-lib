# Stars and galaxy

```yaml
id: stBcW1
name: Stars and galaxy
author: mrange
source_url: https://www.shadertoy.com/view/stBcW1
local_folder: assets/love-top-1000/000196-stBcW1-Stars_and_galaxy
render_sample: artifacts/render-samples/stBcW1-Stars_and_galaxy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张宽幅星空图：下方有蓝色大气渐变，右侧有明亮的橙白色银河团块和弥散星云，画面上叠着经纬网格线，右上角还有半颗暗色天体边缘。整体像天文星图、圆顶投影和程序星云背景的结合。

## 代码理解

代码是单 pass 纯程序生成。`stars` 与 hash/noise 负责大量点状恒星，`galaxy` 和 `fbm` 叠出右侧的尘埃带与亮核，`sky` 组合大气渐变、月球/行星遮挡和网格投影。`toSpherical`、`raySphere`、`grid` 说明它不是简单贴图，而是把屏幕射线映射到球面或天空坐标后再着色。

调色上使用 `blackbody`、`hsv2rgb` 和 `aces_approx`，把星点冷暖、银河亮核和最终曝光压到比较自然的范围。原描述标了 CC0，适合作为可学习的程序星空背景模板。

## 重写简介

一个 CC0 的程序星空与银河背景 shader。它用球面天空坐标、hash 星点、fbm 星云和 ACES 调色组合出带经纬网格、星团和大气渐变的天文视觉，可作为无贴图太空背景和星图式 UI 的参考。

## 可复用技巧

- 球面坐标适合做全天空星图、圆顶投影和行星边缘。
- hash 星点与 fbm 星云分层，可以同时表现清晰恒星和弥散星尘。
- 黑体/HSV/ACES 组合能让高亮星体不过度死白。
- 经纬网格叠加可以把普通星空变成更有信息感的观测界面。

## 局限

- 这是艺术化星空，不追求真实星表或物理尺度。
- 网格线会明显占画面，做纯背景时可能需要关闭或弱化。
- 单帧足以判断主体，但时间变化和交互价值较弱。
