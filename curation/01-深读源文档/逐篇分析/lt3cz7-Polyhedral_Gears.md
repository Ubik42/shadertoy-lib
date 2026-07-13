# Polyhedral Gears

```yaml
id: lt3cz7
name: Polyhedral Gears
author: Shane
source_url: https://www.shadertoy.com/view/lt3cz7
local_folder: assets/love-top-1000/000143-lt3cz7-Polyhedral_Gears
thumbnail: assets/love-top-1000/000143-lt3cz7-Polyhedral_Gears/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。

## 视觉理解

Polyhedral Gears 是一个高密度程序几何案例：金属齿轮被排布在球面 Goldberg / icosahedron 结构上，大小齿轮相互咬合并随时间旋转，画面有金铜、银色、暗背景、软阴影和边缘压暗。

原始标签包括：sphere, animation, icosahedron, dodecahedron, gear, cog, polyhedron, goldberg。

原始描述线索：Interlocked animated gears mapped onto the surface of a sphere via a polyhedral Goldberg arrangement.

它适合放在“复杂 SDF 组织方式”和“球面拓扑图案生成”类知识条目里。视觉价值来自几何排布和金属照明，代码价值来自如何在单个 image pass 内完成多类齿轮、球面折叠定位、对象 ID、边缘增强和 raymarch 材质。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是单 image pass 的大型 SDF raymarch，复杂度为 high，源码 884 行且编译压力较高。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：887
- GLSL 字节数：32071
- 主要函数名：`basis`, `calcAO`, `calcNormal`, `calculateAO`, `dist`, `dist2`, `dist3`, `envMap`, `fbm`, `hash`, `initBases`, `mainImage`, `map`, `noise3D`, `opIcosahedron`, `opIcosahedronWithPolarity`, `rot2`, `rotObj`, `softShadow`, `trace`, `traceSphere`

- bufferReads: 0
- textureSamples: 0
- loops: 7
- noiseMentions: 15
- raymarchMentions: 1
- sdfMentions: 38
- lightingMentions: 19
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `opIcosahedronWithPolarity` 用 icosahedron 空间折叠得到三角面局部坐标，同时保留 X 方向极性，后续小齿轮跨边界时要用这个极性处理方向。
- `R4` 把 icosahedron 顶点系旋到对偶 dodecahedron 位置，用一套折叠结果同时定位大 hex 齿轮、pentagon 齿轮和小 hex 齿轮。
- `dist`、`dist2`、`dist3` 分别构造五边形齿轮、大六边形齿轮、小六边形齿轮：核心是极坐标重复、齿牙盒形/圆角距离、内圈和 spokes 的组合。
- `map` 合并齿轮主体、spokes、球面裁剪和背景平面，并把各类距离写进 `objID`，渲染阶段按最近对象切换金属色。
- `trace` 最多 64 次 sphere tracing；`calcNormal` 同时估计 normal 和 edge，`calcAO`、`softShadow`、`envMap` 和 fBm 噪声共同制造金属体积感和旧化纹理。

### 教学拆解建议

- 后续可单独拆一个“icosahedron folding + polarity”技术笔记。
- 可以把 `dist/dist2/dist3` 抽象为“极坐标重复齿轮 SDF”示例，供 AI 生成机械球或装饰球时调用。
- 前端展示源码时应优先跳到 `opIcosahedronWithPolarity`、`map`、`trace`、`mainImage`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。

学习要点：
- 这篇的核心不是“齿轮很多”，而是 `opIcosahedronWithPolarity` 先把球面 Goldberg 单元定位和跨边界方向关系解决，再进入局部齿轮 SDF。
- `R4` 等基变换复用 icosahedron 与对偶 dodecahedron 坐标，让五边形、大六边形和小六边形齿轮共享同一套球面拓扑组织。
- `dist/dist2/dist3` 都是在局部坐标里用极坐标重复构造齿牙，再叠加内圈、轮辐、圆角和球面裁剪。
- `map` 维护 `objID`，否则复杂 SDF 合并后只有单一表面，金属色、接缝、边缘压暗和高光都失去部件层级。
- `calcNormal` 同时输出 edge/crv，配合 AO、soft shadow、envMap 和 fBm 旧化纹理，才让机械件不像纯色塑料。

练习方向：
- 第一阶段先做平面齿轮 SDF。用极坐标重复齿牙，分别控制内圈、外圈、轮辐、圆角、齿根厚度和齿数；输出灰度距离、纯色 mask 和边缘线，检查齿牙重复是否均匀。
- 第二阶段加入旋转与咬合错觉。让两个平面齿轮以相反方向旋转，测试齿数、半径和角速度关系。这里先做视觉咬合，不做机械约束，为后续球面排布建立齿轮基础。
- 第三阶段贴到球面局部坐标。把单个齿轮投到球面 cell 上，再加入球面裁剪，确认它沿法线贴合球壳而不是漂在平面上。只做一个 cell，先不要进入完整 Goldberg 排布。
- 第四阶段实现简化 icosahedron folding。输出局部单元坐标颜色、面 id、折叠次数和原始方向，再加入 polarity 调试跨边界方向。重点理解为什么齿轮跨单元咬合时要保留方向信息。
- 第五阶段加入多类球面单元。给五边形、大六边形、小六边形齿轮分配不同半径、齿数和 `objID`，用纯色材质确认 `map()` 合并顺序、球面裁剪、背景平面和部件层级都正确。
- 第六阶段维护对象 ID 与材质。对每类齿轮、接缝、球壳和背景输出 id 图，再映射金属色、边缘压暗和局部旧化。没有对象 ID 时，复杂 SDF 会退化成一整块难以分材质的表面。
- 第七阶段补 edge/crv 与光照。加入曲率/边缘估计、AO、soft shadow、环境反射、金属粗糙度和 fBm 旧化纹理，对比纯色 SDF、基础金属、带接缝压暗三版机械读感。
- 第八阶段写边界。它是复杂坐标组织、球面多面体 folding 和齿轮 SDF 的案例；齿轮咬合是视觉近似，不是机械约束仿真。运行成本和源码体量都高，学习时应拆成平面齿轮、球面 cell、folding、材质四步。

### 学习拆解与前端展示补充

- 这篇应作为“复杂程序几何先组织坐标系”的重案例。前端不要直接把 884 行源码扔给用户，应先展示平面齿轮、球面 cell、多面体 folding、对象 ID 材质四个阶段。
- 核心可视化应围绕 `opIcosahedronWithPolarity` 展开：显示原始球面方向、折叠后的局部单元、polarity、面/边界关系和对偶多面体基变换。用户只有看懂坐标折叠，才能理解为什么许多齿轮可以复用少量局部函数。
- 齿轮本体要拆成齿牙极坐标重复、内圈、轮辐、圆角、球面裁剪和旋转相位。前端可以让用户在平面上调一个齿轮，再把同一个齿轮投到球面 cell。
- `objID` 和 edge/crv 是后期学习重点：复杂 SDF 合并后若不保存对象 ID，材质会失去部件层次；edge/crv 则负责机械接缝和边缘压暗。前端应提供 id 图、edge 图和最终金属材质对照。
- 前端展示建议：做成“球面多面体齿轮拆解实验台”，包含 folding/polarity 调试、平面齿轮编辑器、球面 cell 预览、对象 ID/edge/crv/material 分层、性能/编译成本提示和视觉咬合边界说明。

## 其他信息

### 可复用技巧

- 先用空间折叠把球面区域归一到少数局部单元，再在局部坐标里画复杂零件。
- 用对偶多面体关系复用坐标系，避免为 pentagon 和 hexagon 分别写完整定位系统。
- 对复杂 SDF 物体保留 `objID`，渲染阶段可按部件切材质、边缘和高光。
- 极坐标重复适合做齿轮齿牙；旋转速度按半径比例倒数设定，能让不同大小齿轮更像咬合。
- `edge` 来自 normal 采样时的二阶距离变化，可做机械件轮廓线和接缝压暗。

### 局限

- 单 pass 内容很重，作者注释也提到编译时间和低帧率问题；工程复用时应拆分、降齿轮数量或烘焙部分结构。
- 这个 shader 没有外部素材依赖，但不代表简单：复杂度主要在坐标折叠、齿轮 SDF 和大量 `map` 调用。
- 齿轮咬合更偏视觉近似，局部边界靠手调参数对齐；如果要做精确机械仿真，需要独立约束系统。
- no external media dependency detected

### 二次复查记录

这篇是“复杂程序几何如何组织坐标系”的重样本，教材里不应只说它是齿轮 SDF。真正值得学的是它先用多面体折叠把球面 Goldberg 排布压进少数局部坐标，再在局部坐标里复用齿轮构造函数。换句话说，画面看起来像很多独立机械件，代码上却是“全局拓扑折叠 + 局部重复造型 + 材质 ID”的组合。

`opIcosahedronWithPolarity()` 是关键入口。普通 icosahedron folding 会把点折到一个标准区域，适合做对称图案；但齿轮需要跨边界保持旋转方向和咬合关系，所以这里额外保留 X 方向极性。`R4` 等旋转基把 icosahedron 顶点系转到对偶 dodecahedron/Goldberg 布局中，让大六边形齿轮、五边形齿轮和小六边形齿轮共享一套球面定位逻辑。

几何造型分成 `dist`、`dist2`、`dist3` 三类齿轮距离场。它们都使用极坐标重复来切出齿牙，再叠加内圈、轮辐、圆角和球面裁剪。`map()` 把这些齿轮与外球壳、背景平面合并，并维护 `objID`，后续 shading 按对象类别切金色、银色、暗金属和边缘压暗。这里的对象 ID 很重要：没有它，复杂 SDF 合并后只能得到一个表面，材质会失去结构层次。

渲染层用 `trace()` 做 sphere tracing，`calcNormal(pos, edge, crv, t)` 同时估算法线和边缘量。`edge` 来自距离场二阶变化，最终用于压暗机械接缝；`softShadow()`、`calcAO()`、`envMap()` 和 fBm 旧化纹理负责让金属不显得像纯色塑料。学习时可以把它拆成三步练习：先做一个平面齿轮 SDF，再把齿轮贴到球面单元，最后加入 icosahedron polarity folding 和对象 ID 材质。直接照搬全量源码会被折叠数学和调参量淹没。

### 质量审计记录

审计结论：这是多面体折叠坐标系、球面 Goldberg 排布和极坐标齿轮 SDF 的大型程序几何案例，源码没有明确统一许可证。它应放在“复杂 SDF 如何先组织坐标系”的章节，而不是单纯齿轮视觉分类。

教学拆解应以 `opIcosahedronWithPolarity` 为入口：icosahedron folding 将球面区域归一到少数局部单元，polarity 保持跨边界旋转/咬合方向；`R4` 等基变换复用对偶多面体坐标；`dist/dist2/dist3` 在局部坐标中用极坐标重复构造五边形、大六边形和小六边形齿轮。`map` 维护 `objID`，`calcNormal` 同时输出 edge/crv，为金属边线和接缝压暗服务。

质量边界：编译和运行都重，齿轮咬合是视觉近似而非机械约束。手册中应拆成平面齿轮 SDF、球面单元定位、polarity folding、对象 id 材质四个练习。
