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

## 二次复查记录

Precalculated Voronoi Heightmap 是“把昂贵程序纹理移到 buffer，再作为 heightfield 渲染”的非常实用样本。它不是完整地形，也不是普通材质贴图展示；核心价值在于把多层 Voronoi 先烘到 Buffer A，每帧主 pass 只做一次 height lookup，从而让复杂高度纹理可以参与 raymarch、法线、AO 和曲率计算。

Buffer A 的 `hash22` 先 `mod(p,5.0)`，这是 tileable Voronoi 的关键；`voronoi` 返回二阶距离差 `d.y-d.x`，适合产生石块边界和裂纹。初始化逻辑用 `iFrame==0`、buffer 尺寸和 alpha 中存的 `iResolution.y` 判断是否重算，重算时把 UV 轻微周期扰动，再混合 `voronoi(p*5-.35)`、`voronoi((p.yx+.5)*10)`、`1-voronoi(p*25)`、`voronoi(p*60)` 和输入纹理灰度细节。`fragColor.w` 存分辨率标记，不是高度。

Image pass 的 `heightMap(p)` 只采 `texture(iChannel0, fract(p/2.), -100.).x`，说明 buffer 不自动 wrap，需要手动 `fract`。`map` 则是一个 z 向平面高度场：`1.0 - p.z - c*.1`。因为几何只是近景 height plane，32 步 raymarch 足够。命中后用 IQ 四面体法线、5 次 AO、Nimitz curvature 暗化沟槽，再用 GPU Gems 风格的 `tex3D` 做 tri-planar 纹理混合。

教学时要强调它是“工作流样本”：预计算、可重复纹理、heightfield raymarch、曲率/AO、三平面贴图共同构成了近景石材表面。复用时可以替换 Voronoi 为其他重纹理，例如地形、裂纹、侵蚀或模拟缓存；如果要大地形，需要 LOD、mipmap、跨 tile 连续性和更明确的高度单位。

## 后续复查重点

- 教学书中和 Texture Better Filtering、terrain heightfield、Voronoi pattern 交叉引用。
- 可补“Buffer A 预计算 heightmap -> Image pass heightfield raymarch”的数据流图。
- 前端标签建议补 precalculated-heightmap、tileable-voronoi、triplanar-material。

## 质量审计记录

审计结论：这篇应归入 multipass preprocessing / tileable Voronoi heightfield / material close-up。它不是大地形系统，而是把昂贵程序高度纹理先烘进 Buffer A，再在 Image pass 中当近景 height plane raymarch 和着色。

教学手册中建议按工作流讲：Buffer A 的 `hash22` 用 `mod(p,5.)` 保证 Voronoi 可重复，初始化时混合多尺度二阶 Voronoi 与输入纹理灰度生成 heightmap，并用 `fragColor.w=iResolution.y` 做 resize/初始化标记；Image 的 `heightMap` 手动 `fract(p/2.)` 采 buffer，`map` 把 XY 平面沿 z 方向抬起；命中后用四面体法线、5 次 AO、Nimitz curvature、GPU Gems 风格 tri-planar `tex3D` 和 Fresnel/specular 做出矿物质感。

质量边界：源码注释引用 IQ Voronoi、GPU Gems tri-planar、Nimitz curvature 等来源，复用时要保留来源链。它适合作为“重程序纹理如何变成可渲染 heightfield”的工作流样本；若扩展到大地形，需要 LOD、mipmap、tile 连续性和物理高度单位。
