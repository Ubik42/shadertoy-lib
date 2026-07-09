# Terrain Tubes

```yaml
id: 4sjXzG
name: Terrain Tubes
author: iq
source_url: https://www.shadertoy.com/view/4sjXzG
local_folder: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes
thumbnail: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_heightfield_tubes_terrain_deep
draft_source: curation/generated/shaders/4sjXzG-Terrain_Tubes.md
```

## 视觉判断

画面是高空飞行视角下的山地景观：雪线、岩石、植被和远处雾化山脊构成真实感自然地形；巨大的管状结构从山脉里穿出，像地质层、桥梁或外星管道一样横跨峡谷。它不是单纯地形 shader，也不是单纯 SDF 管道，而是把高度场地形和管状距离场融合在一起。

这个 shader 的教学价值很高：它展示了“廉价噪声高度场 + 局部 SDF 结构 + 材质分层 + 飞行相机”怎样组合成完整自然场景。

原始标签包括：procedural, 3d, distancefield, terrain。

原始描述线索：Testing some super cheap cosine-based noise, and some random ideas on tubes.

## 代码理解

这是 single image pass。它依赖 3 张本地纹理输入，用于地表细节、植被扰动和管道表面纹理。源码注释里有明确权利声明，适合作为学习分析和链接引用，不适合作为直接复用或训练素材。

- GLSL 行数：363
- GLSL 字节数：10198
- 主要函数名：`noi`, `terrainLow`, `terrainMed`, `terrainHigh`, `tubes`, `tubesH`, `map`, `mapH`, `interesct`, `calcNormalHigh`, `calcNormalMed`, `calcShadow`, `camPath`, `dome`, `setCamera`, `mainImage`
- 关键技术：高度场求交、SDF 管道、smooth min 融合、多级地形细节、地表材质分层、飞行相机、雾和后处理

### 廉价 cosine 地形

`noi(p)` 没有使用 hash，也没有采样噪声纹理，而是用两个 cos 波合成一个非常便宜的周期噪声。`terrainLow`、`terrainMed`、`terrainHigh` 用同一套噪声函数做不同精度：

- `terrainLow` 只迭代 2 次，用于远距离和粗略高度判断。
- `terrainMed` 迭代 6 次，用于主求交和阴影。
- `terrainHigh` 迭代 7 次，并叠加纹理采样，用于近处法线和细节。

这是一个很实用的性能分层：求交阶段用中等精度快速判断，最终着色时再补高频纹理。

### 管道结构如何嵌进地形

`tubes(pos, time)` 先用噪声轻微扭曲坐标，再用 `mod` 把空间分成周期单元。每个单元里计算一个近似圆截面的管道距离，并用 cos 对 x/y 做弯曲偏移。这样管道既有重复阵列感，又不会完全笔直。

`tubesH` 会额外采样纹理，把管道表面压出条纹、裂纹和粗糙层。缩略图中管道像沉积岩或风化金属，就是这一层在起作用。

### 高度场和管道的融合

`map(pos, time)` 同时计算两种距离：

- 地形：`pos.y - terrainMed(pos.xz)`
- 管道：`tubes(pos, time)`

然后用 smooth min 把二者柔和融合。返回值的第二分量 `m` 是材质混合权重：越接近管道，越偏向管道材质；越接近普通高度场，越按山地材质处理。

这一步非常值得学习。很多复杂场景不是“纯 SDF”或“纯高度场”，而是让不同空间表示在同一个 raymarch 循环里合作。

### 求交、法线和阴影

`interesct` 最多迭代 160 步，每步走当前距离的一半。因为高度场和管道混合后的距离估计并不总是严格保守，半步前进能减少穿透。

法线也分两类：

- `calcNormalHigh` 对完整 `mapH` 做四点梯度，适合近处复杂表面。
- `calcNormalMed` 只对 `terrainMed` 做高度场法线，便宜且稳定。

阴影没有完整 raymarch 整个混合场，而是沿光方向采样几个地形高度差，快速得到远山自阴影。这是自然场景里常见的近似：宁可牺牲一点物理正确性，也要保住大尺度光影关系。

### 材质分层

着色阶段按坡度、高度、纹理和管道权重分层：

- 基础岩石：暗色底，乘以噪声纹理。
- 管道：混入偏红的材质，用 `res.y` 控制。
- 草：要求法线朝上、纹理条件满足。
- 树：也是坡度/纹理 mask，但法线会被扰动成更竖直的“植被法线”。
- 雪：用高度、坡度和纹理噪声决定覆盖范围。

最后加上太阳光、环境光、背光、镜面、雾、太阳散射、天空背景、gamma、调色、暗角和 9 秒一次的相机 fade。

## 重写简介

Terrain Tubes 是一个“高度场地形 + SDF 管道”的完整场景 shader。它的核心不是某个孤立公式，而是一套自然场景工程方法：用便宜噪声生成大地形，用 SDF 插入可识别的大结构，用多级精度控制性能，再用材质 mask、雾和飞行相机把画面组织成可观看的镜头。

## 教学拆解

1. 从高度场开始，用 `terrainLow/Med/High` 区分远景、求交和着色精度。
2. 额外写一个局部 SDF，例如管道、桥、洞穴或岩层。
3. 用 smooth min 把高度场和 SDF 融成一个可 marcher 的距离函数。
4. 返回材质权重，不要只返回距离；复杂场景需要知道命中了哪类表面。
5. 着色时按坡度、高度和纹理做岩石、草、树、雪的覆盖。
6. 用相机路径、天空、雾和调色把算法结果变成电影镜头。

## 可复用技巧

- 地形求交不一定要用昂贵噪声，cos-based noise 也能撑起远景轮廓。
- 同一个地形函数可以做多级版本，分别服务于阴影、求交、法线和材质。
- `smooth min + material weight` 是混合高度场与 SDF 的关键。
- 管道、桥梁、巨型根系等“横跨地形的大结构”可以用局部 SDF 插入。
- 自然场景的真实感很大一部分来自材质 mask，而不是几何本身。

## 局限

- 管道和地形的融合是艺术近似，不是严格 CSG 或物理地质模拟。
- 画面依赖纹理输入；换纹理后管道粗糙度、植被和雪线都会变。
- 由于混合距离不完全保守，求交使用半步前进，性能成本比简单高度场更高。
- 源码含明确权利限制，工程里应把它作为学习案例，而不是直接复制复用。

## 二次复查记录

这条应作为“高度场和局部 SDF 混合”的大型场景案例。`terrainLow/Med/High` 用同一套廉价 cosine noise 做多级地形：低精度服务远景和相机高度，中精度服务求交和阴影，高精度叠纹理服务近处法线和材质。这个多级设计比单个万能 terrain 函数更接近真实工程取舍。

`tubes(pos,time)` 是插入地形的大结构。它先轻微扭曲坐标，再用周期单元和近似圆截面构造管道，`tubesH()` 额外叠纹理形成条纹和风化粗糙感。`map()` 同时计算 `pos.y-terrainMed(pos.xz)` 和管道距离，通过 smooth min 融合，并返回第二分量作为管道/地形材质权重。这就是整条最该学习的结构：不同空间表示可以在同一个 march 中合作。

着色层展示了自然场景如何靠 mask 成立。岩石、草、树和雪都由高度、坡度、纹理和材质权重混合出来；管道材质由 `res.y` 控制偏红粗糙层；雾、天空 dome、太阳散射、相机 fade 和暗角负责把算法结果组织成镜头。源码权利限制明确，手册中适合作为架构阅读和复现思路来源，而不是直接复制素材。

## 质量审计记录

审计结论：这是高度场地形与局部 SDF 大结构融合的完整场景案例，应放在 natural.terrain-landscape / terrain plus inserted SDF structures 节点。它的价值不在单个噪声公式，而在地形、多级精度、管道 SDF、材质 mask、雾和飞行相机组成的场景工程架构。

教学拆解应按表示混合展开：`terrainLow/Med/High` 分别服务远景、求交/阴影和近处法线材质；`tubes/tubesH` 用周期单元和纹理扰动生成横跨山体的管状结构；`map()` 把 `pos.y-terrainMed(pos.xz)` 与管道距离 smooth min 融合，并返回材质权重。着色阶段再用高度、坡度、纹理、管道权重混出岩石、草、树、雪和风化管道，最后由天空、雾、太阳散射和相机 fade 组织成镜头。

质量边界：源码权利限制明确，纹理输入也影响最终质感；混合距离不完全保守，求交使用半步前进。手册中应把它作为“自然大场景怎么拆工程层”的架构案例，而不是可直接复制的地形库。
