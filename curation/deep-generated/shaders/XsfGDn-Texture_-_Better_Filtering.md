# Texture - Better Filtering

```yaml
id: XsfGDn
name: Texture - Better Filtering
author: iq
source_url: https://www.shadertoy.com/view/XsfGDn
local_folder: assets/love-top-1000/000251-XsfGDn-Texture_-_Better_Filtering
render_sample: artifacts/render-samples/XsfGDn-Texture_-_Better_Filtering.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个纹理滤波对比画面：大面积模糊色块中间有分界线，左右两侧展示普通双线性采样和改进采样的差别。重点不是造景，而是让滤波伪影在屏幕上直接可见。

## 代码理解

`textureNice` 是核心：它先根据纹理尺寸把 uv 转到 texel 空间，拆出整数 texel 坐标和小数偏移，然后用三次 smoothstep 曲线重映射小数部分，最后仍然只做一次硬件双线性 `texture` 采样。

普通 bilinear 的小数权重是线性的，放大或低分辨率纹理时容易显得块状、过渡生硬。这里把插值权重改成平滑曲线，使 texel 间过渡更柔和。`mainImage` 用一个移动分界线把普通采样和 `textureNice` 并排比较。

## 重写简介

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

## 可复用技巧

- 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。
- `f*f*(3-2*f)` 是非常便宜的平滑权重替代。
- 对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。
- 只做一次 texture fetch 的滤波技巧适合性能敏感场景。

## 局限

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。
