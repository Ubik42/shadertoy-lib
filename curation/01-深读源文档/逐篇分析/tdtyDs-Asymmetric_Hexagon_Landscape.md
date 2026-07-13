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

## 简介

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

## 视觉理解

截图像低空掠过一片黑灰色几何城市/地形，地表由不规则六边形块组成，蓝白线条标出道路、边缘或窗格。画面更接近程序化“块状地景”而非自然地形。

## 代码理解与教学拆解

### 当前代码阅读

三 pass：Common 定义 offset hexagon、hash、height map、polygon SDF 和 extrusion 工具；Cube A 预计算 wrapped distance fields 和 height map；Image 用 cubemap 数据 raymarch 挤出的六边形块。Common 中 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS=19`、`WLEV=7.22` 控制地形形态。

Cube A 的 `df` 每个 repeat cell 内处理 4 个 block center，并用 6 个 offset vertices 构造非对称六边形。它把 face distance 写入 cubemap face 0，把高度图写入 face 5。Image 的 `hmBlock` 从 face 5 取高度，并沿 `path(z)` 挖出相机通行谷地；`blocks` 从 face 0 取四个距离场，对每个六边形块做 extruded pylon 距离比较。`map` 把地面和 blocks 取 min，`trace` 96 步 marching，命中后根据 `gID/gV/gP/d2D` 还原 block ID、顶面/侧面、窗户和水面/建筑/草地材质。

### 教学拆解建议

- 标签建议：cubemap precompute、offset hexagon、extrusion、height quantization、城市地景、path valley。
- 手册中应画出 `Cube A face0/face5 -> blocks extrusion -> material globals`。
- 可与普通 hex tiling 区分：本条的价值在 buffer/cubemap 预计算和 3D 挤出。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

学习要点：
- 复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。
- 非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。
- 返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。
- 地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。
- cubemap 在这里是距离场和高度图缓存，不是环境反射；重点是把昂贵 2D 图案预计算后再做 3D 挤出。

练习方向：
- 先实现一个 offset hexagon 的 2D polygon distance，并用 debug 色显示边界和接缝是否连续。非对称六边形的关键不是随机，而是 offset vertices 后仍然保持相邻块接缝精确；接缝一旦破，挤出后会变成明显裂缝。
- 在 Cube A 中把 face 0 用来存 2D face distance，把 face 5 用来存 height map，单独预览两张缓存。这里的 cubemap 是距离场和高度缓存，不是环境反射；把缓存图看清楚，才能理解为什么主 pass 能更轻。
- Image pass 读取缓存，把 hex block 按高度挤出成 pylon，并逐步加入 ground、water 和 building 区分。先只做高度挤出，再加水位和材质分类，避免一开始就被窗户、边线和雾效掩盖几何逻辑。
- 把 `gID`、`gV`、`gP`、`d2D` 传到材质层，用它们画窗户、边线、高度分段和局部顶面/侧面差异。这些局部信息让同一个挤出块可以拥有窗户、边缘线和高度层次，是从距离缓存到城市/地景材质的桥梁。
- 用 `path(z)` 在 height map 中挖出相机通行谷地，比较有无 valley 时镜头穿行的可读性。大型程序地景不仅要生成块，还要为镜头设计通道；否则复杂地形很容易遮挡视线或缺少方向感。
- 做 cubemap face 调试图：face 0 的距离场、face 5 的高度图、采样过滤结果和边界 wrap 分别显示。这里的 cubemap 是数据缓存，必须让缓存内容可见。
- 建立接缝误差测试：放大相邻 offset hexagon 接缝，记录顶点偏移、距离场符号和挤出裂缝。非对称六边形最怕随机顶点导致接缝不闭合。
- 输出 extrusion 分解：2D 多边形距离、挤出高度、顶面距离、侧面距离和最终 `min` 分别显示。这样能把“2D 缓存 -> 3D 块”讲清楚。
- 做路径谷地可视化：显示原始高度、被 path 挖低后的高度、相机轨迹和遮挡风险区域。程序地景要服务镜头，不只是生成满屏图案。
- 前端学习页建议把它放在“预计算距离缓存 + 主 pass 挤出”的架构案例，并提示本地 previz cubemap 面可能不完整，应以运行 pass 为准。

## 其他信息

### 可复用技巧

- 复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。
- 非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。
- 返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。
- 地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。

### 局限

- Cubemap 预计算和 Image pass 强耦合，换 renderer 或采样过滤要仔细验证。
- 距离场并非处处严格 Lipschitz，trace 和 shadow 中有不少经验性缩短/放宽。
- 源码体量大，tiling、height、material 和 camera 逻辑交织，维护成本高。

### 二次复查记录

这条应放进“预计算距离场与挤出地景”章节。Cube A 是关键：`df(uv)` 为每个 repeat cell 计算四个 offset hexagon 的 2D face distance，存入 cubemap face 0；`hm(uv)` 生成高度图，存入 face 5。Image pass 再通过 `tx0/tx5` 读取这些缓存，把复杂 2D tiling 转成可 raymarch 的 extruded block。

非对称六边形的难点在拼接精度。`OFFSET_VERTICES` 对六个顶点做小范围 hash 偏移，但源码特意保持偏移数值简单，避免相邻 cell 接缝对不上。每个 block 命中后还会保存 `gID`、`gV`、`gP`、`d2D`，用于判断局部顶面、侧面、窗户、边缘线、水位和材质。

相机路径也参与地形设计。`hmBlock` 从 height map 取高度后，会用 `path(p.y)` 挖出一条跟随相机的低谷，让穿行镜头不被高块挡死。手册中应把这条作为“为了实时性能，把昂贵的 2D 图案预计算，再在主 pass 做 3D extrusion”的大型案例。

### 质量审计记录

审计结论：这条应归入“大型预计算距离场地景”，不是普通 hex tiling。它的关键是 Cube A 先把 offset hexagon 的 2D distance field 和 height map 烘进 cubemap face，再由 Image pass 读取这些缓存做 3D extrusion 和材质判定。

教学拆解应明确 pass 关系。Common 定义 `OFFSET_VERTICES`、`QUANTIZE_HEIGHT`、`QUANTIZE_WATER`、`LEVELS`、`WLEV`、hash、height map、polygon SDF 和 cubemap 采样辅助；Cube A 的 `df` 计算四个 block center 的非对称六边形距离，face 0 存距离，face 5 存高度；Image 的 `hmBlock/blocks/map/trace` 再把缓存转换为可 marching 的块状地景。

这条特别适合讲“为什么 buffer/cubemap 预计算不是多余复杂度”。非对称六边形需要 offset vertices 保持接缝精度，主 pass 如果每步都算完整 2D 多边形距离会很重；预计算后，主 pass 可以把精力放在挤出高度、相机路径挖谷、窗户线、边缘线、水位和材质上。

质量边界：本地 media map 里 cubemap 预览资源存在多面 404，但 shader 本身有 Cube A 输出链路；前端应优先运行 cubemap pass，而不是依赖下载到的 previz cubemap 面。源码没有明确许可证，且作者也在注释中说明是 proof of concept、compile time 长、维护复杂；知识库应把它标成高复杂度架构案例。
