# Tiny Planet Clouds

```yaml
id: ldyXRw
name: Tiny Planet Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/ldyXRw
local_folder: assets/love-top-1000/000296-ldyXRw-Tiny_Planet_Clouds
render_sample: artifacts/render-samples/ldyXRw-Tiny_Planet_Clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一颗悬浮在浅蓝背景中的微型星球：球面上有海洋、山地、绿色地貌和雪线，外层包着一圈半透明白云。云层不是贴在表面的纹理，而是有厚度的体积层，边缘和遮挡关系能看出云在星球外壳上方漂浮。

## 代码理解

单 Image pass，代码是一个完整的微型星球渲染器。场景先定义 planet sphere 和 atmosphere sphere，射线先与大气球相交，再在球壳内部做 terrain raymarch。地形距离 `sdf_terrain_map` 是球面半径加上噪声高度，水面、海岸线和地形光照都围绕球心法线计算。

云层使用 `volume_sampler_t` 保存吸收、透射率、颜色和 alpha。`integrate_volume` 按 Beer-Lambert law 更新透射率：密度越高、步长越长，透射越低；同时累积云的 radiance 与 alpha。`clouds_map` 用 fBM 噪声决定云密度，再用高度带 `band(.2,.35,.65, cloud.height)` 把云限制在大气壳的一段高度内。

`render` 先找到大气进入点，然后 terrain march，同时记录云层最多可以走到哪里；如果射线打到地表，就把地表颜色和云颜色按 cloud alpha 混合，并额外从地表沿局部 up 方向做少量 cloud shadow march，给地面落云影。没有命中地表时，则把背景和云层混合。

## 重写简介

一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。

## 可复用技巧

- 微型星球可以用“球体半径 + 高度噪声”替代平面高度场。
- 云层适合限定在球体外部的高度带里，而不是直接贴图到地表。
- `clouds_march` 和 `clouds_shadow_march` 可以分别处理视线云和地表云影。
- 体积积分里同时维护 `T`、`C`、`alpha`，后续混合会清晰很多。

## 局限

- 单文件宏和自定义 `_in/_out` 风格较重，阅读成本比现代模块化 shader 高。
- 云和地形参数耦合在同一个 Image pass，想单独复用云层需要先拆出数据结构。
- 本地截图只是一帧，无法体现鼠标旋转和云层动画。

