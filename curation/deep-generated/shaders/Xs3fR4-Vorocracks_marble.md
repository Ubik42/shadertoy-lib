# Vorocracks marble

```yaml
id: Xs3fR4
name: Vorocracks marble
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Xs3fR4
local_folder: assets/love-top-1000/000186-Xs3fR4-Vorocracks_marble
render_sample: artifacts/render-samples/Xs3fR4-Vorocracks_marble.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白棋盘式 marble 板块，每个大块内部都有不规则裂纹网络。白色块上是灰黑裂纹，黑色块上是白灰裂纹，裂纹有粗细层级和分叉。

视觉核心是 Voronoi cracks 被 FBM 扭曲和分形化后形成的石材裂纹纹理。

## 代码理解

单 Image pass，无外部资源。`voronoi`/`voronoiB` 通过邻域 cell 搜索得到 Voronoi 距离和 id；`noise2/3`、`fbm2/3`、`fbm22`、`mfbm22` 提供 2D/3D 噪声和多分形位移。`mainImage` 里对 `CRACK_depth` 做层级循环，每层先用 `fbm22` 扭曲坐标，再取 `voronoiB` 生成裂纹。

最终颜色通过 tile id/hash、裂纹强度和棋盘式分块混合，形成黑白大理石裂纹。

## 重写简介

一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。

## 可复用技巧

- Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。
- 在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。
- 多层裂纹深度能生成主裂缝和细裂缝的层级。
- tile id/hash 可用于棋盘配色、材质随机或局部参数变化。

## 局限

- 当前是纯 2D 纹理，没有真实材质法线或体积厚度。
- 黑白棋盘分块很强，作为自然石材使用时需要减弱规则块感。
- 参数多且互相影响，重用时应先固定 Voronoi 裂纹再逐步加 warp。
