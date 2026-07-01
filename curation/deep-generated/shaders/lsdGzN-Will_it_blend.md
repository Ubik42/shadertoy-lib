# Will it blend

```yaml
id: lsdGzN
name: Will it blend
author: nmz
source_url: https://www.shadertoy.com/view/lsdGzN
local_folder: assets/love-top-1000/000253-lsdGzN-Will_it_blend
render_sample: artifacts/render-samples/lsdGzN-Will_it_blend.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一个颜色混合实验台：左侧是大块弯曲/圆柱形色带，右侧是多条竖向渐变条和色块。它不是追求单一漂亮画面，而是在同一屏中比较不同色彩插值方式的差异。

## 代码理解

作者实现了多套颜色空间转换和混合：sRGB 处理、RGB 到 XYZ/Lab/Lch、Lch 回 RGB、HSV 互转、HSV hue 环绕插值，以及一个自定义 `iLerp`。说明中明确比较 RGB lerp、HSV blending、CIE Lch 和 custom blending。

关键在 `iLerp`：它先做普通 RGB 混合，再估计理想饱和度与当前混合饱和度的差异，沿远离 RGB 立方体灰轴的方向修正颜色，避免普通 RGB 插值在中点变脏、变灰。场景中的圆柱和渐变条就是把这些插值结果并排展示出来。

## 重写简介

一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。

## 可复用技巧

- 色彩工具 shader 应同时提供可视化比较，而不只给函数。
- Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。
- 在 RGB 空间做混合后再补偿饱和度，是比完整感知色彩空间更便宜的折中。
- 用鼠标改变端点颜色，能快速暴露插值算法的弱点。

## 局限

- 这是教学/比较型 shader，画面本身不是最终作品。
- CIE Lch 转换代码较长，移植到性能敏感 shader 时要考虑成本。
- 自定义混合是经验修正，不等同于严格感知一致的色彩模型。
