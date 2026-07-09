# Geometric Cellular Surfaces

```yaml
id: Wt33zH
name: Geometric Cellular Surfaces
author: Shane
source_url: https://www.shadertoy.com/view/Wt33zH
local_folder: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces
thumbnail: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_geometric_cellular_cubemap
draft_source: curation/generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md
```

## 视觉判断

画面是一个由蜂窝/细胞状管线和金属突起组成的球形结构，背后也有同类 cellular 网格墙面。中心呈红铜和银灰金属质感，整体像预计算体数据驱动的复杂几何曲面。

原始标签包括：voronoi, volume, cubemap, cellular, pack。原始描述说明它先预计算 isosurface values，再把结果打包进 cubemap，用来实时生成原本开销很高的场景。

## 代码理解

这是 multi-pass shader，包含 Common、Cube A 和 Image。Common 定义 `cubemapRes = vec2(1024)`、`dimsVox = vec3(160)` 和一系列 2D/3D 坐标打包读取函数。核心思想是把 160x160x160 的体素场压进 cubemap 某个 face 的 RGBA 通道：x 维每 4 个体素对应一个 texel 的 4 个 channel。

`Voronoi(p, rd)` 在 Common 中实现 3D cellular field。它先找最近 cell point，再二次遍历邻居求到 cell border 的距离，并用 smooth minimum 得到圆滑边界。`texMapSmoothCh()` 从 cubemap 中按 8 个角采样并手动插值，解决体素场读取时的平滑问题。

Cube A pass 负责初始化 cubemap。`funcFace0(p)` 把 3D Voronoi isovalue 写入第一个 cube face 的四个通道；`funcFace1(uv)` 把一个 2D slice/邻域值写入第二个 face，用于背景墙面。`mainCubemap()` 通过 `CubeFaceCoords(rayDir)` 识别 face，首次运行时填充数据，并在第 5 face 的 `w` 通道记录分辨率作为初始化标记；后续帧直接回读已有 cubemap。

Image pass 用 `surfFunc3D()` 从 cubemap 读取 3D cellular surface，用 `surfFunc2D()` 读取 2D 面数据。`map(p)` 组合四类对象：球形银色网、红铜突起球、背后网格、背墙凸起，并把各对象距离保存到 `objID`。`trace()` 对这个 map 做 raymarch；命中后根据 `objID` 分材质，使用 triplanar rusty metal 纹理、AO、soft shadow、Schlick Fresnel、specular 和基于 `txFace0(reflect(...))` 的假反射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap `_media/media/previz/cubemap00.png`<br>1:texture `_media/media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap `_media/media/previz/cubemap00.png` | 0:4dX3Rr |

## 重写简介

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

## 可复用技巧

- 3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。
- RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 face 提升到 160^3 级别。
- 初始化 pass 写入分辨率标记，可避免每帧重新计算体数据。
- `objID` 在 `map()` 中缓存各对象距离，命中后可快速分材质。
- 预计算场不仅能用于表面距离，也能用于假反射、墙面纹理和颜色遮罩。

## 局限

- Pass 结构复杂，依赖 cubemap 输出和回读；本地预览若 cubemap 初始化或 face 映射不一致，结果可能偏差。
- Metadata 中存在 cubemap 侧面历史 404 记录，当前本地只确认基础 cubemap seed 文件存在。
- 体素分辨率和手动插值决定细节上限，仍无法完全等同实时高精度 Voronoi 计算。

## 二次复查记录

这个条目应放在“预计算体数据与多 pass 打包”章节。它的视觉是 cellular metal surface，但真正值得学的是工程策略：把昂贵的 3D Voronoi/isovalue 预先写进 cubemap，再在 Image pass 中平滑采样，用有限的实时成本渲染复杂表面。

Common 里的 packed volume 坐标转换必须拆开讲。`dimsVox=160^3`、`cubemapRes=1024`、RGBA 四通道打包 x 方向相邻体素，这些设计说明 shader 并不只是“画几何”，也可以把纹理当作小型数据库。`texMapSmoothCh()` 手动做 8 角插值，则解决了离散体素读取的平滑问题。

教学手册里应把它和 feedback buffer、heightmap buffer、volume atlas 放在一起。它代表“先计算场，再渲染场”的路线；和普通 raymarch 每步实时算 Voronoi 相比，本例把成本转移到初始化 pass，换来更复杂的可采样场。前端查看器若要完整支持它，cubemap pass 初始化顺序就是关键。

## 后续复查重点

- 前端主题补充 `multi-pass-cubemap`, `packed-volume`, `voronoi-cellular`, `precomputed-isosurface`。
- 对本地 cubemap pass 初始化做样本抽检，确认 Cube A 输出被 Image 正确读取。
- 与 volume atlas、feedback buffer 和 packed texture 技术建立交叉引用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md`
- Local folder: `assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces`
- Thumbnail: `assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces/thumbnail.jpg`

## 质量审计记录

审计结论：这是 cubemap 预计算 3D cellular isosurface 的工程案例，应放在 geometry.voxel-grid / packed cellular volume cache 节点。它的重点不是蜂窝金属外观，而是把昂贵 3D Voronoi/isovalue 场预先打包进 cubemap，然后在 Image pass 中平滑读取。

教学拆解应先讲存储：`dimsVox=160^3`，RGBA 四通道打包 x 方向相邻体素，3D 坐标和 2D texel 都转一维 index 处理；Cube A 初始化时把 3D cellular field 写入 face0，把 2D slice/背景面数据写入 face1，并用标记避免每帧重算。Image pass 的 `texMapSmoothCh()` 手动取 8 角插值，`surfFunc3D/2D` 读回场数据，再由 `map()` 组合银色网、红铜突起、背景墙和材质 id。

质量边界：依赖 cubemap 输出/回读和 face 映射一致，体素分辨率决定细节上限。手册中应和 Asteroid Debris、Voxel Cone Tracing 一起组成 packed volume/cubemap 数据库专题。
