# Neon Lit Hexagons

```yaml
id: MsVfz1
name: Neon Lit Hexagons
author: Shane
source_url: https://www.shadertoy.com/view/MsVfz1
local_folder: assets/love-top-1000/000325-MsVfz1-Neon_Lit_Hexagons
render_sample: artifacts/render-samples/MsVfz1-Neon_Lit_Hexagons.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片低视角的科幻六边形地面。厚重的金属 hex tile 高低错落，缝隙里有紫色和粉色霓虹光，表面有粗糙污迹、边缘磨损和远处雾化。它是典型的 raymarched techno floor，但完成度很高。

## 代码理解

单 Image pass，约 1000 行。`path` 给相机沿 z 方向移动时提供横向 sinusoid 路径。`hex`、`hexPylon`、`sdHexagon` 和 `opExtrusion` 构建六边形柱体；`objDist` 同时返回主 hex pylon 和靠近顶面的薄霓虹 slab，并通过材质 id 标记发光部分。`getHex` 是关键优化：它一次计算两组错位 hex 网格中心，比较邻近候选，避免 raymarch 时漏掉相邻 cell。

`trace` 是主 raymarch，并在每步接近发光对象时累积 `glow`，用便宜的体积感补足霓虹。`softShadow`、`calcAO`、`texBump`、`envMap` 和 `doColor` 负责金属表面、粗糙纹理、阴影和高光；作者还保留了反射 `traceRef` 的思路但注释掉，说明最终版本为了性能放弃了真正反射。

## 重写简介

一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。

## 可复用技巧

- Raymarch 重复 hex 网格时要同时检查错位候选 cell，否则容易跨 cell 漏检。
- 发光对象可以作为距离场的一部分，同时输出材质 id 给 glow 累积和表面着色使用。
- 对发光缝隙，廉价体积 glow 往往比真实反射更划算。
- 高度随机化 + 少量脏污 bump 能避免规则 hex 地面显得过于程序化。

## 局限

- 作者明确为视觉效果牺牲了反射，霓虹不会真正照亮或反射到金属表面。
- 代码内含大量注释和可选宏，后续复用前需要裁剪。
- 它是硬表面地面/走廊范式，不适合直接迁移到自由形状几何。

