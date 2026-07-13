# Glowing Offset Triangles

```yaml
id: flt3zl
name: Glowing Offset Triangles
author: Shane
source_url: https://www.shadertoy.com/view/flt3zl
local_folder: assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles
thumbnail: assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_glowing_offset_triangles
```

## 简介

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

## 视觉理解

缩略图是黑色三角板块构成的抽象表面，板块之间有橙红、粉紫色发光裂缝。整体像会开合的三角机械花，也像从内部发热的低多边形装甲。

画面重点是三角网格的局部偏移、裂缝 glow 和伪 3D 明暗。它不是体积火焰，而是几何图案通过距离场、噪声和发光叠加做出的能量裂缝效果。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。源码里有一个纹理输入，但默认 `TEXTURE` 宏是注释掉的，因此当前主要效果不依赖外部图片；画面由程序三角网格生成。

代码先用 `skewXY`/`unskewXY` 把屏幕坐标映射到偏斜三角网格，再通过 `sdTri`、`sdTriR`、`inCentRad` 等函数得到每个三角单元及其内心结构。核心做法是把大三角拆成围绕内心的 3 个 wedge 小三角，用 hash 和 `iTime` 控制边是否打开，以及中心点向对边偏移的程度。

裂缝发光由 `GLOW` 分支和噪声扰动控制，板块表面用法线近似、diffuse/specular 和 face decoration 增加立体感。`OFFSET_TRIS`、`OUTER_FACE_DECO`、`ANIMATE` 等宏决定是否启用偏移三角、外圈装饰和动画。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture shared image texture, default code path not used | 0:4dfGRr |

### 教学拆解建议

- 运行时打开/关闭 `TEXTURE` 和 `FACE_DECO`，比较纹理分支对最终观感的影响。
- 把三角网格拆分逻辑单独整理成可复用算法卡。
- 记录哪些宏适合暴露给前端 shader 实验面板。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。

学习说明：

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

学习要点：
- 先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。
- 三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。
- 裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。
- 用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。
- 阅读前要先确认宏开关：`TEXTURE` 默认关闭，核心是 `GLOW`、`OFFSET_TRIS`、`ANIMATE` 分支。
- 它是 2D 程序镶嵌通过局部开合变成 VFX，不是三维机械装甲或体积火焰。

练习方向：
- 第一阶段实现 skew/unskew 坐标。把屏幕切成稳定三角网格，显示 cell id、tri id 和局部坐标；先关闭所有装饰和动画，确保三角镶嵌本身无缝。三角网格稳定后，后面的随机开合才不会出现跳边。
- 第二阶段拆三角几何。对每个三角求内心、内切圆半径和三条边，围绕内心拆成 3 个 wedge 小三角；单独输出每个 wedge 的 mask。这个步骤是理解“板块可以张开”的关键，不只是画三角边线。
- 第三阶段加入随机开合。用 hash 决定每条边是否开合，再让中心点向对边方向偏移，形成机械板块张开感；调试相位、偏移幅度和 easing，避免互相穿插。建议把开合状态、动画相位和最终偏移向量分三张图看。
- 第四阶段构造裂缝 glow。在板块背后用边界距离做橙粉 glow，并和直接给边上色对比；记录 glow mask、裂缝宽度和遮挡层次。背后发光能让板块像被撬开，而不是普通描边。
- 第五阶段补伪 3D 光照。加入伪厚度、法线近似、diffuse/specular，让 2D 图案获得低多边形装甲的体积错觉。重点说明这里没有真实三维厚度，所有立体感来自局部距离场和明暗设计。
- 第六阶段做宏开关矩阵。分别打开/关闭 `OFFSET_TRIS`、`OUTER_FACE_DECO`、`ANIMATE`、`GLOW`，记录每个宏对最终观感的贡献。读 Shane 的这类 shader 时，先确认启用宏能少走很多弯路。
- 第七阶段做变体练习。把三角格换成六边形、菱形或 Voronoi cell，只保留“局部开合 + 背后 glow”的思路，观察哪些图案适合机械裂缝，哪些更像普通装饰纹。这样可以把结构技法从具体三角案例里抽出来。
- 第八阶段写阅读提示。文档里提醒 `TEXTURE` 默认关闭，核心效果来自程序三角网格和局部开合；它不是三维机械装甲或体积火焰。学习标签应是 2D 几何图案、局部动画和发光裂缝 VFX。

### 学习拆解与前端展示补充

- 增加 macro-state checklist。显示 `GLOW`、`OFFSET_TRIS`、`OUTER_FACE_DECO`、`ANIMATE`、`TEXTURE` 当前启用状态和各自视觉贡献。
- 做 triangle-cell geometry panel。输出 skew/unskew 坐标、cell id、tri id、三角顶点、内心、三条边、wedge 小三角和局部距离场。
- 建 opening-and-glow debugger。显示每条边的 hash 开合状态、动画相位、中心点偏移、背后 glow mask、裂缝宽度和伪厚度层。
- 做 pattern-variant playground。把三角格、六边格、菱形格、Voronoi cell 套用同一“局部开合 + 背后 glow”结构，比较可迁移性。
- 前端展示建议：提供 macro toggles、triangle/wedge overlay、edge-opening timeline、glow mask heatmap、texture-input-unused badge、license-unknown badge 和“2D 三角镶嵌局部开合 VFX 非三维机械/体积火焰”提示。

## 其他信息

### 可复用技巧

- 先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。
- 三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。
- 裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。
- 用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。

### 局限

- 单 pass 代码很长，宏分支较多，阅读时需要先确定实际启用的定义。
- 默认没有用外部纹理，但 metadata 仍记录了 texture 输入，知识库里要标注“输入存在但默认不采样”。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### 二次复查记录

### 学习定位

这个 shader 应该放在“程序三角镶嵌 / 发光裂缝图案”这一类。它不是体积发光，也不是真实机械板件，而是用 2D 三角 SDF、cell 随机、局部开合和伪光照做出黑色板块中透出橙粉能量的视觉。

### 源码确认

源码启用了 `GLOW`、`OUTER_FACE_DECO`、`OFFSET_TRIS` 和 `ANIMATE`，`TEXTURE` 默认关闭。`blocks(q)` 先通过 `skewXY` 把坐标变到偏斜网格，再把每个矩形 cell 拆成两个三角形。`OFFSET_TRIS` 分支用 `hash22B` 对四个顶点做小偏移，打破规则网格。每个三角形存入 `triS`，包含顶点、局部坐标、距离、id 和 triID。

`mainImage` 取得当前三角 cell 后，用 `inCentRad` 得到内心，并围绕三条边生成三个 wedge 小三角。每个 wedge 的开合由 triangle id、边 id、hash 和时间控制；开合时中心点向对边方向偏移，边缘再生成 shifted triangle 作为伪厚度。裂缝 glow 则基于 `triCell`、`triEdge` 和 smoothstep 叠到暗板块上。

### 和相邻案例的区别

它和普通 Truchet/镶嵌图案的区别在于“局部开合”带来的机械感；和 3D SDF 装甲不同，它没有真实厚几何，靠 2D 边界、法线近似和高光塑造体积错觉。它适合学习 2D 程序图案如何通过局部运动变成 VFX。

### 学习建议

读它时先关闭动画想象成静态三角网格，再理解 `blocks` 如何返回最近三角；最后看三条边 wedge 的开合逻辑。宏很多，阅读前先确认当前启用的定义，否则会把未启用纹理分支误判为核心效果。

### 质量审计记录

- 分类确认：保持在 `foundation.shaping-2d` 下合理，教学书里应细分为“2D 三角镶嵌 / 局部开合 / 发光裂缝”。它不是体积火焰，也不是三维机械装甲。
- 技术可信度：现有分析已经确认 `TEXTURE` 默认关闭、`GLOW`/`OFFSET_TRIS`/`ANIMATE` 为核心分支，并解释了 skew 三角网格、内心 wedge 和裂缝 glow。需要在书里提醒读者先看宏开关，否则会误读未启用代码。
- 学习价值：适合讲 2D 程序图案如何通过局部状态变成 VFX。它把三角 cell、随机开合、距离场边界、伪厚度和发光合成打包在一个案例里。
- 对照关系：可和 Truchet、Voronoi 镶嵌、NPR 边线、简单 glowing lines 案例对照。它的独特点是“图案结构 + 局部运动”带来的机械生命感。
