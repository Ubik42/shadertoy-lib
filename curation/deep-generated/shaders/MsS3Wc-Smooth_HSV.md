# Smooth HSV

```yaml
id: MsS3Wc
name: Smooth HSV
author: iq
source_url: https://www.shadertoy.com/view/MsS3Wc
local_folder: assets/love-top-1000/000197-MsS3Wc-Smooth_HSV
render_sample: artifacts/render-samples/MsS3Wc-Smooth_HSV.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是一张从左到右改变 hue、从下到上增加 value 的 HSV 色块。上方是亮彩虹，底部逐渐变黑，中间过渡更平滑。它是颜色空间函数演示，不是场景 shader。

## 代码理解

这个 shader 使用 MIT License。它对比两种 HSV 到 RGB 的转换：`hsv2rgb` 是标准的分段线性形式，RGB 分量在 hue 线性插值时存在 C1 不连续；`hsv2rgb_smooth` 在 clamp 后对 rgb 做 `rgb*rgb*(3.0-2.0*rgb)` cubic smoothing，让 RGB 曲线在分段连接处变得更平滑。

主函数把屏幕 x 当 hue，y 当 value，saturation 固定为 1。`sin(2.0*iTime)` 通过 smoothstep 控制标准转换与平滑转换之间来回混合，所以动画中可以观察两种转换在彩虹带上的差异。

## 重写简介

一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。

## 可复用技巧

- 对 HSV 彩虹渐变，标准转换可能出现导数不连续；对 RGB 分量做 cubic smoothing 能改善视觉过渡。
- 颜色函数演示可以直接把屏幕坐标映射为色彩参数，最清楚。
- 这种小函数很适合进入工具库，给 palette 和 UI 色带复用。

## 局限

- 平滑版会偏离标准 HSV/HSL 定义，适合视觉用途，不适合作严格颜色学转换。
- MIT 允许复用，但需要保留版权与许可声明。
