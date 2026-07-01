# Fovea detector

```yaml
id: 4dsXzM
name: Fovea detector
author: nimitz
source_url: https://www.shadertoy.com/view/4dsXzM
local_folder: assets/love-top-1000/000280-4dsXzM-Fovea_detector
render_sample: artifacts/render-samples/4dsXzM-Fovea_detector.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是满屏黑底彩色小十字，每个十字方向不同、颜色不同、密度很高。它不是普通装饰图案，而是一个视觉感知实验：当盯住某一点时，只有视野中心的小范围能清楚感到旋转，外围更多是闪烁和混乱。

## 代码理解

单 Image pass，代码很短。`field1` 把坐标分到格子里，每个格子用 hash 决定一个小偏移和旋转角。局部坐标 `r` 经过时间旋转后，用两条细矩形条交叉画出一个小十字：一条控制 `abs(r.x)` 和 `abs(r.y)`，另一条互换方向，最后取 max。

`mainImage` 把多个 layer 叠在一起，每层有不同的随机偏移 `ds` 和颜色 `sin(ds.x*5100 + vec3(...))`。所有层取 max，而不是 alpha 累加，所以画面像大量彩色旋转十字同时铺满。

## 重写简介

一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。

## 可复用技巧

- 视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。
- 每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。
- 多层 max 合成能保持高对比度，不会因 alpha 混合变灰。
- 十字图元由两个细矩形场组合，适合做方向/旋转辨识测试。

## 局限

- 截图本身不能展示核心效果，必须动态观看并盯住一点。
- 作品依赖观看距离、屏幕尺寸和全屏模式。
- 它是感知检测工具，不是通用视觉特效。

