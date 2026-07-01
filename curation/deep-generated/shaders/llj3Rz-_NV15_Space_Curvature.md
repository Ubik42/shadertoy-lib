# [NV15] Space Curvature

```yaml
id: llj3Rz
name: "[NV15] Space Curvature"
author: iq
source_url: https://www.shadertoy.com/view/llj3Rz
local_folder: assets/love-top-1000/000642-llj3Rz-_NV15_Space_Curvature
render_sample: artifacts/render-samples/llj3Rz-_NV15_Space_Curvature.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面中央是一颗暗色行星/球体，外沿有蓝色大气辉光；背景是星云和星点；地面不是实体地面，而是一张向中心凹陷的发光网格，表达“空间被质量弯曲”的科幻图示。

## 代码理解

Image pass 加一个 Sound pass。Image 里有两套求交：球体用解析 `shpIntersect` raytrace，弯曲网格平面用 `rayMarch` 在 `map` 距离场中推进。`sphDistance`、`sphSoftShadow`、`sphNormal` 是 IQ 的球体辅助函数，用来做行星交点、软阴影和大气距离。

背景通过 `fancyCube` 从 2D texture 采样构造近似 cube lookup，再叠加 voronoi 星点和雾状星云。球体表面也不是模型贴图，而是从 texture 噪声中混出陆地、云层和边缘大气。网格的弯曲来自 `map` 中对球体距离/平面的组合：靠近球体时平面高度被压弯，raymarch 后再画线格和光晕。

代码还实现了 `mainVR`，说明它面向 NV15/VR 展示，能从 VR ray origin/ray dir 渲染同一场景。

## 重写简介

一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。

## 可复用技巧

- 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。
- 网格线可以在变形曲面命中后用局部坐标画出来。
- 大气辉光可用视线到球体的距离做解析近似，不必体积积分。
- `mainVR` 可以让 Shadertoy 作品保留 VR 渲染路径。

## 局限

- 空间弯曲是视觉比喻，不是广义相对论物理模拟。
- 背景和星球细节依赖噪声/纹理采样，不是真实天体数据。
- 声音 pass 很小，主要是伴随氛围，不影响图像结构。
