# Exit the Matrix

```yaml
id: NlsXDH
name: Exit the Matrix
author: Kali
source_url: https://www.shadertoy.com/view/NlsXDH
local_folder: assets/love-top-1000/000283-NlsXDH-Exit_the_Matrix
render_sample: artifacts/render-samples/NlsXDH-Exit_the_Matrix.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是绿色 Matrix 风格的透明分形空间，中央有一个橙色线框/体积立方体，周围像玻璃电路、代码流和折叠建筑。画面有强烈的绿色辉光和纵深，橙色立方体是视觉焦点。

## 代码理解

单 Image pass。`path` 定义相机穿过空间的轨迹。`de` 中先构造一个旋转透明盒 `b`，然后把空间减去路径偏移，做镜像折叠和多次旋转：`p=abs(p)-1` 重复 5 次，得到 KIFS 风格的电路/建筑结构。盒子和分形距离取 min，并用 `boxhit` 标记命中的是中央盒还是背景结构。

`march` 不只是找表面，它沿 raymarch 过程持续累积 glow。每一步计算 `fractal(p.xy)+fractal(p.xz)+fractal(p.yz)`，把二维电路线条投射到不同平面；如果当前接近 box，则用橙色通道累计，否则用绿色通道累计。噪声扰动距离让画面更闪烁。

## 重写简介

一个 Matrix 风格的 KIFS 体积空间 shader。背景通过路径局部坐标、镜像折叠和旋转生成绿色电路分形，中央放置一个旋转透明立方体；raymarch 过程中持续累积绿色/橙色 glow，而不是只在命中表面时着色。

## 可复用技巧

- KIFS 折叠结构很适合做数字空间、城市内部和电路通道。
- 用 `boxhit` 这类标记区分特殊主体和背景分形，可以在同一次 march 中累计不同颜色。
- glow 可以在每个步进点累积，形成体积代码流，而不必真实命中表面。
- 路径函数让分形空间有“正在逃离/穿越”的叙事感。

## 局限

- 结构主要是视觉分形，不包含真实 Matrix 字符或数据语义。
- 颜色和主题高度绑定，改成其他风格需要重调 `fractal` 累积与 palette。
- 没有单独的透明材质模型，中央盒更像发光体积线框。

