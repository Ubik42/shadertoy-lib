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
