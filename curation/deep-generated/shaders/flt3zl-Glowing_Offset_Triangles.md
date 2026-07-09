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
draft_source: curation/generated/shaders/flt3zl-Glowing_Offset_Triangles.md
```

## 视觉判断

缩略图是黑色三角板块构成的抽象表面，板块之间有橙红、粉紫色发光裂缝。整体像会开合的三角机械花，也像从内部发热的低多边形装甲。

画面重点是三角网格的局部偏移、裂缝 glow 和伪 3D 明暗。它不是体积火焰，而是几何图案通过距离场、噪声和发光叠加做出的能量裂缝效果。

## 代码理解

单 Image pass。源码里有一个纹理输入，但默认 `TEXTURE` 宏是注释掉的，因此当前主要效果不依赖外部图片；画面由程序三角网格生成。

代码先用 `skewXY`/`unskewXY` 把屏幕坐标映射到偏斜三角网格，再通过 `sdTri`、`sdTriR`、`inCentRad` 等函数得到每个三角单元及其内心结构。核心做法是把大三角拆成围绕内心的 3 个 wedge 小三角，用 hash 和 `iTime` 控制边是否打开，以及中心点向对边偏移的程度。

裂缝发光由 `GLOW` 分支和噪声扰动控制，板块表面用法线近似、diffuse/specular 和 face decoration 增加立体感。`OFFSET_TRIS`、`OUTER_FACE_DECO`、`ANIMATE` 等宏决定是否启用偏移三角、外圈装饰和动画。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture shared image texture, default code path not used | 0:4dfGRr |

## 重写简介

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

## 可复用技巧

- 先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。
- 三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。
- 裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。
- 用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。

## 局限

- 单 pass 代码很长，宏分支较多，阅读时需要先确定实际启用的定义。
- 默认没有用外部纹理，但 metadata 仍记录了 texture 输入，知识库里要标注“输入存在但默认不采样”。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

## 后续复查重点

- 运行时打开/关闭 `TEXTURE` 和 `FACE_DECO`，比较纹理分支对最终观感的影响。
- 把三角网格拆分逻辑单独整理成可复用算法卡。
- 记录哪些宏适合暴露给前端 shader 实验面板。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/flt3zl-Glowing_Offset_Triangles.md`
- Local folder: `assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles`
- Thumbnail: `assets/love-top-1000/000115-flt3zl-Glowing_Offset_Triangles/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“程序三角镶嵌 / 发光裂缝图案”这一类。它不是体积发光，也不是真实机械板件，而是用 2D 三角 SDF、cell 随机、局部开合和伪光照做出黑色板块中透出橙粉能量的视觉。

### 源码确认

源码启用了 `GLOW`、`OUTER_FACE_DECO`、`OFFSET_TRIS` 和 `ANIMATE`，`TEXTURE` 默认关闭。`blocks(q)` 先通过 `skewXY` 把坐标变到偏斜网格，再把每个矩形 cell 拆成两个三角形。`OFFSET_TRIS` 分支用 `hash22B` 对四个顶点做小偏移，打破规则网格。每个三角形存入 `triS`，包含顶点、局部坐标、距离、id 和 triID。

`mainImage` 取得当前三角 cell 后，用 `inCentRad` 得到内心，并围绕三条边生成三个 wedge 小三角。每个 wedge 的开合由 triangle id、边 id、hash 和时间控制；开合时中心点向对边方向偏移，边缘再生成 shifted triangle 作为伪厚度。裂缝 glow 则基于 `triCell`、`triEdge` 和 smoothstep 叠到暗板块上。

### 和相邻案例的区别

它和普通 Truchet/镶嵌图案的区别在于“局部开合”带来的机械感；和 3D SDF 装甲不同，它没有真实厚几何，靠 2D 边界、法线近似和高光塑造体积错觉。它适合学习 2D 程序图案如何通过局部运动变成 VFX。

### 学习建议

读它时先关闭动画想象成静态三角网格，再理解 `blocks` 如何返回最近三角；最后看三条边 wedge 的开合逻辑。宏很多，阅读前先确认当前启用的定义，否则会把未启用纹理分支误判为核心效果。

## 质量审计记录

- 分类确认：保持在 `foundation.shaping-2d` 下合理，教学书里应细分为“2D 三角镶嵌 / 局部开合 / 发光裂缝”。它不是体积火焰，也不是三维机械装甲。
- 技术可信度：现有分析已经确认 `TEXTURE` 默认关闭、`GLOW`/`OFFSET_TRIS`/`ANIMATE` 为核心分支，并解释了 skew 三角网格、内心 wedge 和裂缝 glow。需要在书里提醒读者先看宏开关，否则会误读未启用代码。
- 学习价值：适合讲 2D 程序图案如何通过局部状态变成 VFX。它把三角 cell、随机开合、距离场边界、伪厚度和发光合成打包在一个案例里。
- 对照关系：可和 Truchet、Voronoi 镶嵌、NPR 边线、简单 glowing lines 案例对照。它的独特点是“图案结构 + 局部运动”带来的机械生命感。
