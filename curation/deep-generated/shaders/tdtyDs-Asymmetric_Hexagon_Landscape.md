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

## 二次复查记录

这条应放进“预计算距离场与挤出地景”章节。Cube A 是关键：`df(uv)` 为每个 repeat cell 计算四个 offset hexagon 的 2D face distance，存入 cubemap face 0；`hm(uv)` 生成高度图，存入 face 5。Image pass 再通过 `tx0/tx5` 读取这些缓存，把复杂 2D tiling 转成可 raymarch 的 extruded block。

非对称六边形的难点在拼接精度。`OFFSET_VERTICES` 对六个顶点做小范围 hash 偏移，但源码特意保持偏移数值简单，避免相邻 cell 接缝对不上。每个 block 命中后还会保存 `gID`、`gV`、`gP`、`d2D`，用于判断局部顶面、侧面、窗户、边缘线、水位和材质。

相机路径也参与地形设计。`hmBlock` 从 height map 取高度后，会用 `path(p.y)` 挖出一条跟随相机的低谷，让穿行镜头不被高块挡死。手册中应把这条作为“为了实时性能，把昂贵的 2D 图案预计算，再在主 pass 做 3D extrusion”的大型案例。

## 后续复查重点

- 标签建议：cubemap precompute、offset hexagon、extrusion、height quantization、城市地景、path valley。
- 手册中应画出 `Cube A face0/face5 -> blocks extrusion -> material globals`。
- 可与普通 hex tiling 区分：本条的价值在 buffer/cubemap 预计算和 3D 挤出。

## 质量审计记录

审计结论：这条应归入“大型预计算距离场地景”，不是普通 hex tiling。它的关键是 Cube A 先把 offset hexagon 的 2D distance field 和 height map 烘进 cubemap face，再由 Image pass 读取这些缓存做 3D extrusion 和材质判定。

教学拆解应明确 pass 关系。Common 定义 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS`、`WLEV`、hash、height map、polygon SDF 和 cubemap 采样辅助；Cube A 的 `df` 计算四个 block center 的非对称六边形距离，face 0 存距离，face 5 存高度；Image 的 `hmBlock/blocks/map/trace` 再把缓存转换为可 marching 的块状地景。

这条特别适合讲“为什么 buffer/cubemap 预计算不是多余复杂度”。非对称六边形需要 offset vertices 保持接缝精度，主 pass 如果每步都算完整 2D 多边形距离会很重；预计算后，主 pass 可以把精力放在挤出高度、相机路径挖谷、窗户线、边缘线、水位和材质上。

质量边界：本地 media map 里 cubemap 预览资源存在多面 404，但 shader 本身有 Cube A 输出链路；前端应优先运行 cubemap pass，而不是依赖下载到的 previz cubemap 面。源码没有明确许可证，且作者也在注释中说明是 proof of concept、compile time 长、维护复杂；知识库应把它标成高复杂度架构案例。
