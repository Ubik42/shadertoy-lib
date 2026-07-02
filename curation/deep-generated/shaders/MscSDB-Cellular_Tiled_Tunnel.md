# Cellular Tiled Tunnel

```yaml
id: MscSDB
name: Cellular Tiled Tunnel
author: Shane
source_url: https://www.shadertoy.com/view/MscSDB
local_folder: assets/love-top-1000/000192-MscSDB-Cellular_Tiled_Tunnel
render_sample: artifacts/render-samples/MscSDB-Cellular_Tiled_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是一条铜橙色蜂窝隧道。墙面由大量带倒角的细胞块构成，沿隧道方向扭转收束；表面有高光、凹凸和暗部遮蔽，因此不是平面贴图，而是有厚度的程序表面。

视觉重点是“近似二阶 Voronoi 表面”的廉价构造：看起来像复杂 cellular/Voronoi 几何，但代码用可控的 tile routine 避免完整 3D 二阶 Voronoi 的高成本。

## 代码理解

单 Image pass，输入一张纹理用于 triplanar/bump 细节。`cellTile` 构造 cellular 距离，`cellTileID` 给局部 tile 编号，`map` 把 cellular 表面嵌入弯曲隧道，`path(z)` 控制隧道中心线，`trace` 做最多 96 步的 sphere tracing。

着色链路比较完整：`calcNormal` 从 SDF 采样法线，`doBumpMap` 用 `tex3D` 做三向投影凹凸，`calculateAO` 做环境遮蔽，末端再按 tile id 和纹理混合出铜色表面。代码注释明确说明它用几个球的最小距离组合去近似二阶 Voronoi 的 bevel 感。

## 重写简介

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

## 可复用技巧

- 用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。
- `path(z)` 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。
- 三向纹理投影适合给 SDF 表面加无 UV 的细节。
- tile id 可用于分块调色、随机材质和局部高光变化。

## 局限

- 单 pass 中包含 tracing、AO、bump 和完整着色，阅读和移植成本较高。
- 近似 cellular tile 不是严格二阶 Voronoi，特定角度会出现重复结构。
- 外部纹理影响表面质感，换资源时需要复查 bump 强度和色阶。
