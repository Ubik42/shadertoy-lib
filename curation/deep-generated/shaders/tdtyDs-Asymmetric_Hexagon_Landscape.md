# Asymmetric Hexagon Landscape

```yaml
id: tdtyDs
name: Asymmetric Hexagon Landscape
author: Shane
source_url: https://www.shadertoy.com/view/tdtyDs
local_folder: assets/love-top-1000/000172-tdtyDs-Asymmetric_Hexagon_Landscape
render_sample: artifacts/render-samples/tdtyDs-Asymmetric_Hexagon_Landscape.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像低空掠过一片黑灰色几何城市/地形，地表由不规则六边形块组成，蓝白线条标出道路、边缘或窗格。画面更接近程序化“块状地景”而非自然地形。

## 代码理解

三 pass：Common 定义 offset hexagon、hash、height map、polygon SDF 和 extrusion 工具；Cube A 预计算 wrapped distance fields 和 height map；Image 用 cubemap 数据 raymarch 挤出的六边形块。Common 中 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS=19`、`WLEV=7.22` 控制地形形态。

Cube A 的 `df` 每个 repeat cell 内处理 4 个 block center，并用 6 个 offset vertices 构造非对称六边形。它把 face distance 写入 cubemap face 0，把高度图写入 face 5。Image 的 `hmBlock` 从 face 5 取高度，并沿 `path(z)` 挖出相机通行谷地；`blocks` 从 face 0 取四个距离场，对每个六边形块做 extruded pylon 距离比较。`map` 把地面和 blocks 取 min，`trace` 96 步 marching，命中后根据 `gID/gV/gP/d2D` 还原 block ID、顶面/侧面、窗户和水面/建筑/草地材质。

## 重写简介

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

## 可复用技巧

- 复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。
- 非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。
- 返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。
- 地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。

## 局限

- Cubemap 预计算和 Image pass 强耦合，换 renderer 或采样过滤要仔细验证。
- 距离场并非处处严格 Lipschitz，trace 和 shadow 中有不少经验性缩短/放宽。
- 源码体量大，tiling、height、material 和 camera 逻辑交织，维护成本高。
