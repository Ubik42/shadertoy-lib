# Precalculated Voronoi Heightmap

```yaml
id: ldtGWj
name: Precalculated Voronoi Heightmap
author: Shane
source_url: https://www.shadertoy.com/view/ldtGWj
local_folder: assets/love-top-1000/000237-ldtGWj-Precalculated_Voronoi_Heightmap
render_sample: artifacts/render-samples/ldtGWj-Precalculated_Voronoi_Heightmap.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一整块高细节岩石/矿物表面：灰蓝石头带红色裂缝和黄绿高光，凹凸明显，像把程序化 heightmap 当成近距离石材来渲染。

## 代码理解

Buffer A 预先生成 heightmap。`voronoi(p)` 是 2D 二阶 Voronoi 的整理版，最终高度把多尺度 Voronoi 相加：大尺度主石块、中尺度破碎、小尺度裂纹/颗粒一起组成纹理。预计算到 buffer 后，Image pass 每帧只需采 heightmap。

Image pass 的 `heightMap(p)` 从 buffer 取高度，`map(vec3 p)` 把一个 XY 平面按高度向 z 方向抬起，形成可 raymarch 的近景表面。命中后用四面体差分求 normal，用 `tex3D` 做 tri-planar blending 取纹理，结合曲率 `curve`、AO、Fresnel、specular 和衰减光照，做出石头的裂缝暗部和闪亮边缘。

## 重写简介

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

## 可复用技巧

- 重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。
- 多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。
- 对高度平面 raymarch 只需要少量步数，因为几何结构很直接。
- 曲率和 AO 可让没有真实阴影的近景表面也有深沟暗部。

## 局限

- 注释引用了 tri-planar/GPU Gems 和 IQ Voronoi 思路，复用时要保留来源。
- 这是局部材质表面，不是完整地形系统。
- Heightmap buffer 不 wrap，需要手动 `fract` 处理重复。
