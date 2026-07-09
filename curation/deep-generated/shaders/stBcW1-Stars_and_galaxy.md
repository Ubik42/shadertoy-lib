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

## 二次复查记录

这条应归入“程序天空盒 / 星图 UI”，但授权说明要更谨慎。文件顶部写了 CC0，可源码内部又标出多段引用函数：ACES 近似和若干工具函数来源为 unknown，HSV 片段为 WTFPL，HG_SDF 片段为 MIT OR CC-BY-NC-4.0，blackbody 函数标 CC BY-NC-SA 3.0，IQ noise/球相交为 MIT。这意味着整体学习可以按 CC0 条目阅读，但复用具体代码前必须逐段核对，不应简单纳入无授权风险模板库。

技术上它不是一张平面星空贴图，而是用方向向量进入球面天空坐标。`toSpherical` 给星点、银河和 grid 一个统一坐标系；`raySphere` 用来处理月球/行星遮挡；`stars` 负责多层 hash 恒星，`galaxy` 用 fbm 和曲线距离制造右侧亮核与尘埃带，`sky` 叠大气渐变和太阳方向色。

教学价值在于“信息化天空背景”的组合方式：星点、星云、大气、天体遮挡、经纬网格、blackbody 星色和 ACES 压高光分别是独立模块。学习者可以按需求关闭 grid 或 moon，把它从星图界面变成普通太空背景。

## 后续复查重点

- 标签建议：程序星空、球面坐标、hash 星点、fbm 银河、blackbody、ACES、混合授权复查。
- 授权处理：保留逐段来源说明；不要把整份代码直接标成无顾虑 CC0 模板。
- 教学中可将其拆成天空坐标、恒星层、银河层、UI 网格层四个模块。

## 质量审计记录

审计结论：这篇应归入 procedural celestial background / spherical sky coordinates / mixed-license utility stack。它是非常好的程序星空模块化教材，但授权不能简单按标题里的 CC0 处理。

教学手册中建议拆成四层：`toSpherical(rd.xzy)` 把视线方向转成天空坐标；`stars` 用多层 hash cell 生成不同大小和温度的星点，并用 `blackbody` 给恒星冷暖；`galaxy` 用 fbm、高斯式曲线距离和亮核项形成右侧星云带；`sky`、`moon`、`grid` 叠加大气渐变、球体遮挡和经纬网格，最后用 `aces_approx` 和 sRGB 输出。它适合说明“星空背景不是一张贴图，而是星点、尘埃、大气、网格和天体遮挡的组合”。

质量边界：源码顶部写 CC0，但函数段落中同时出现 Unknown、WTFPL、MIT、MIT OR CC-BY-NC-4.0、CC BY-NC-SA 3.0 等来源。学习书中可以讲技术结构；工程复用时应只抽取自己重写的模块，或逐段替换来源不清的工具函数。
