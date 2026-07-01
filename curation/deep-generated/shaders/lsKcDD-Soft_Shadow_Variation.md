# Soft Shadow Variation

```yaml
id: lsKcDD
name: Soft Shadow Variation
author: iq
source_url: https://www.shadertoy.com/view/lsKcDD
local_folder: assets/love-top-1000/000232-lsKcDD-Soft_Shadow_Variation
render_sample: artifacts/render-samples/lsKcDD-Soft_Shadow_Variation.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一排深青色长方体立在浅色地面上，强光从后上方照来，投下很长的柔阴影。画面非常朴素，几何只服务于一个目的：观察不同软阴影估算在 box 与平面上的过渡质量。

## 代码理解

场景距离场只有 `sdPlane` 和重复排列的 `sdBox`。`castRay` 负责从相机命中盒子/平面，`calcNormal` 和 `calcAO` 做常规法线与环境遮蔽。重点函数是 `calcSoftshadow(ro, rd, mint, tmax, w, technique)`。

当 `technique==0` 时，它使用传统 raymarch 软阴影公式 `h/(w*t)`，只根据当前距离和光线步长估算遮挡。当 `technique==1` 时，它使用 Sebastian Aaltonen 的改进思路：根据前一步距离 `ph` 与当前距离 `h` 估计 ray 上更接近遮挡物的点，用三角关系得到 `y` 和 `d`，再用 `d/(w*max(0,t-y))` 更新阴影。`mainImage` 会按时间在两种 technique 之间切换，所以这是一个可视对照 demo。

## 重写简介

一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 `h/(w*t)` 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。

## 可复用技巧

- 算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。
- 保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。
- 对照模式用时间切换，适合录制或肉眼比较。
- 重复 box 阵列能在一个画面中暴露多种距离/角度下的阴影表现。

## 局限

- 源码中没有看到明确许可声明。
- 这不是完整渲染作品，而是特定软阴影公式的实验台。
- 分类时应优先标为 raymarch soft-shadow technique / rendering algorithm demo。
