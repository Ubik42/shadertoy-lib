# International Shipping

```yaml
id: tlXyzr
name: International Shipping
author: blackle
source_url: https://www.shadertoy.com/view/tlXyzr
local_folder: assets/love-top-1000/000147-tlXyzr-International_Shipping
thumbnail: assets/love-top-1000/000147-tlXyzr-International_Shipping/thumbnail.jpg
render_sample: artifacts/render-samples/tlXyzr-International_Shipping.png
deep_status: reviewed_visual_and_code_cc0_water_heightmap
```

## 简介

CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。

## 视觉理解

本地截图是写实风格水面上的折纸小船：近景一只棕橙色纸船漂在有波纹的水面上，背后有柔和反光和浅景深/多采样噪声，船体在水面投下暗色倒影。画面重心不是大海场景，而是水面 heightmap、反射和纸船 SDF 的组合。

原始描述说明它从 International Shipping 移植到 Shadertoy，包含正确 water heightmap 和 multisampling；水面 heightmap 需要约 2 秒在前 128 帧内算完。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Buffer B + Image。Buffer A 逐帧生成波浪 heightmap，Buffer B 做 ray casting / recursive reflections / multisampling，Image pass 做 grading 和 loading bar。

关键路径：

- Common 只定义 `WAVE_DEPTH 128`，表示 wave heightmap 会分 128 帧完成。
- Buffer A 用 `phillips_spectrum()` 和随机高斯数生成水面频谱贡献。为了让 GPU 分摊计算，每帧只处理一个 `i = iFrame` 切片，写入累积 heightmap。
- `heightmap(uv)` 从 Buffer A 采样水高，再加多个 `wake()` 扰动，模拟船尾/船体周围波纹。
- `heightmapNormal()` 对 heightmap 做差分得到水面法线。
- `scene(p)` 用多个 `udTriangle()` 定义折纸船面片距离场，`sceneGrad()` 估计船法线。
- `castRay()` 同时检查水面 heightmap 和纸船 scene，命中后标记 `m_intersected` 为水或船。
- `recursivelyRender()` 维护一个固定长度 ray queue，遇到水面加入反射 ray，遇到船体走 `shadeBoat()`，形成有限深度反射。
- Buffer B 在 `iFrame < WAVE_DEPTH` 时跳过 multisampling，等待 heightmap 完成。
- Image pass 从 Buffer B 读取累积颜色，做噪声、暗角、log grading，并在前 128 帧显示加载条。

这个样本适合学习“把预计算/渐进计算放进 framebuffer”的工程方式：水面先用多帧生成 heightmap，再启用更贵的多采样和反射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 与 `Very fast procedural ocean`、`Moana Water Shader`、`Seascape` 对比水面建模路径。
- 把 “multi-frame precompute buffer” 整理成工程模式页。
- 为 render:samples 增加按 shader id 配置 settle 时间，避免预计算样本误判。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。

学习要点：
- 昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。
- 水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船体附近波纹来自解析函数。
- 用小型 ray queue 管理反射，比递归函数更适合 GLSL/WebGL。
- 折纸类物体可以用若干三角面距离场拼出，适合低多边形纸艺视觉。
- 它的水面不是即时噪声，而是跨 128 帧逐步累积的高度场数据；学习重点是“先生成数据，再渲染场景”。
- Image pass 的加载条也是管线的一部分，明确告诉用户当前处于预计算阶段，这对复杂 shader 的前端展示很有参考价值。

练习方向：
- 写一个 32 或 64 帧累积的简化波浪 heightmap，前几帧只显示 loading bar、当前帧编号和累积进度；先让“跨帧生成场景数据”的管线成立。
- 用差分从 heightmap 恢复水面 normal，再单独显示 normal 图、坡度图和高度图，确认高度场数据可用于 shading，而不是只是一张颜色纹理。
- 在全局波浪上叠加一个局部 `wake()` 扰动，让物体附近出现额外环形/尾迹波纹；对比无船、静止船、移动船三种局部水面。
- 用 3-5 个三角片 SDF 拼一个极简折纸船，先只渲染船体，不接反射；折纸视觉来自低多边形三角面关系，不需要复杂模型。
- 实现固定长度 ray queue：命中水面时加入反射 ray，命中船体时着色，比较它和递归写法的可控性；GLSL/WebGL 中显式队列比递归更实际。
- 将 Buffer A 预计算、Buffer B 场景 raycast、Image grading/vignette 三层分别截图，说明 buffer 不只是后处理，也能生产场景数据。
- 预览与前端需要等待预计算帧数；前 128 帧属于管线状态，不应把 loading 或未收敛水面当作最终效果。前端可标注“预计算中”。
- 保留 CC0 说明，同时记录 boat shading 和反射都是有限近似；学习重点是 heightmap 预计算、水面交互物体和有限反射队列。
- 增加 precompute timeline。显示 0..128 帧的当前 slice、累积高度图、loading bar 和可用状态，让用户理解首屏等待是算法管线的一部分。
- 做 heightmap 数据面板。分别显示 Phillips spectrum 累积高度、局部 wake、高度差分 normal、坡度和水面 mask，说明全局波浪与船体扰动如何叠加。
- 建 ray queue inspector。对一个像素展开固定队列里的 primary ray、water reflection ray、boat hit、终止条件和每段贡献，展示 GLSL 中显式队列替代递归的方式。
- 做折纸船 SDF 拆面图。列出每个 `udTriangle` 面片、法线、材质色和与水面的相对位置，解释低多边形纸船不是外部模型资源。
- 前端展示建议：提供预计算进度、heightmap/wake/normal、boat SDF faces、ray queue、Image grading 和 CC0 可复用提示。

## 其他信息

### 可复用技巧

- 昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。
- 水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船体附近波纹来自解析函数。
- 用小型 ray queue 管理反射，比递归函数更适合 GLSL/WebGL。
- 折纸类物体可以用若干三角面距离场拼出，适合低多边形纸艺视觉。

### 局限

- 源码声明 CC0，可宽松复用，但仍建议保留来源说明方便追溯。
- 前 128 帧是预计算期，自动截图需要等待足够时间，否则只能看到 loading 或未收敛水面。
- 水面反射和船体 shading 是风格化近似，不是物理严格海洋渲染。
- 代码自身注释承认部分 boat shading 比较 spaghetti，二次开发前应先重构。

### 二次复查记录

这条最适合放进“多 pass 状态工程”和“水面高度场”章节。它不是单 pass 里即时算一点波纹，而是明确把渲染分成三段：Buffer A 用 `WAVE_DEPTH 128` 帧逐步生成 Phillips spectrum 风格的波浪高度数据；Buffer B 等待高度图可用后，围绕 `heightmap`、`heightmapNormal`、`wake` 和折纸船 SDF 做主渲染；Image pass 则负责加载期提示和最终显示。这种结构能教会学习者：Shadertoy 的 buffer 不只是后处理，也可以承担预计算缓存和跨帧状态。

Buffer A 的重点是“先把海面当数据生产出来”。`phillips_spectrum`、随机种子数组和帧索引一起把频谱层分摊到多个 frame，避免一帧内完成全部海浪合成。Buffer B 再把这个高度场当作可查询表面：`castRay` 同时判断船体 SDF 距离和水面高度差，命中水面后走 `heightmapNormal` 做反射/折射倾向，命中船体后走 `sceneGrad` 和 `shadeBoat`。`recursivelyRender` 用固定深度队列模拟有限反射，而不是递归调用，这对 GLSL 环境尤其实际。

教学上要强调它的独特亮点是“水体 + 物体 + 反射队列 + 加载流程”的完整工程组合。很多 ocean shader 只展示漂亮海面，这条把一个小折纸船放到水面里，还用 `wake` 在高度图上补船尾扰动，学习价值更接近可交互场景。它的限制也清楚：128 帧预计算意味着首屏不是即时结果；船体是简化三角片 SDF；反射是有限近似，不是通用路径追踪。作为 CC0 参考，它很适合拆出一个“离线/跨帧生成水面数据，然后主 pass 查询”的模板。

### 质量审计记录

审计结论：这是 CC0 水面 heightmap 预计算、纸船 SDF 和有限反射队列的多 pass 工程案例。它应放在“跨帧 buffer 预计算”和“水面高度场交互物体”两个学习路径中。

教学拆解应按时间展开：前 128 帧 Buffer A 逐步累积 Phillips spectrum 波浪高度图，Image pass 显示加载条；之后 Buffer B 使用 `heightmap/heightmapNormal/wake` 查询水面，用三角片 SDF 渲染折纸船，并通过固定 ray queue 管理水面反射。Image pass 只负责最终 grading、噪声和暗角。

质量边界：首屏需要等待预计算，反射和船体 shading 是有限近似；源码注释也提示 boat shading 较乱。手册中应把它作为“buffer 不只是后处理，也能生产场景数据”的工程模式案例。
