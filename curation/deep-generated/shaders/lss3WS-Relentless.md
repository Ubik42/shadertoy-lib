# Relentless

```yaml
id: lss3WS
name: Relentless
author: srtuss
source_url: https://www.shadertoy.com/view/lss3WS
local_folder: assets/love-top-1000/000148-lss3WS-Relentless
thumbnail: assets/love-top-1000/000148-lss3WS-Relentless/thumbnail.jpg
render_sample: artifacts/render-samples/lss3WS-Relentless.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/lss3WS-Relentless.md
```

## 视觉判断

本地截图是强烈红橙色的科幻高速场景：下方是向远处延伸的 Voronoi/城市线框地面，边缘发出橙黄色光；右侧近景有巨大的白色环形/徽标状结构从画面外掠过，整体像一段游戏主菜单或高速飞行 UI 概念。画面强调运动、冲击和图形设计感，不追求真实材质。

原始描述说它是在为新游戏项目收集设计想法，并明确受到 movAX13h 的 I/O shader 启发。

## 代码理解

这是 single image pass 的程序化 sci-fi visual。它不是 raymarching SDF 场景，而是大量 ray-plane intersection + 2D 图形距离函数叠出的透视地面、门形环、条带和飞行光效。

关键路径：

- `intersect(o,d,c,u,v)` 是来自 iq 思路的 ray-plane intersection，后续所有地面层、门、飞行条带都先与不同平面求交，再在平面坐标里画图形。
- `voronoi()` 生成地面细胞结构；main loop 对多层水平平面采样 Voronoi，远处层数叠加出红色线框网格和地面城市纹理。
- `circles()` 使用一组 `A2V()` 方向向量和 `box()` 距离函数画出门形/圆环片段，是右侧白色巨大符号的来源。
- `box()` 是 2D 圆角矩形距离，用来画掠过画面的光条、飞行物和界面形状。
- `noise31()`、`fbm11()`、`shake` 给相机 forward vector 和 camera position 增加抖动，强化高速感。
- `shade1()` 把 2D signed distance 转成亮度，再通过多处 `pow`、`smoothstep`、`clamp` 形成过曝边缘。

这个样本适合学习“2D SDF 图形 + 透视平面求交”如何做出 3D 感游戏概念画。它的重点不是物理光照，而是把平面图形组织成高速空间。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

科幻高速 UI/场景 shader。它用 ray-plane intersection 把 Voronoi 地面、圆环门、飞行条带和 2D SDF 图形放入透视空间，再用红橙色过曝、相机抖动和远近层叠营造高速游戏概念画。

## 可复用技巧

- 不需要完整 3D mesh 或 raymarching，也可以用多个透视平面承载 2D SDF 图形，快速做出空间感。
- Voronoi 地面适合表现 sci-fi 城市、赛博网格、能量裂缝或高速飞行参考线。
- 巨型图形元素可以在近景平面上过曝裁切，作为构图重心，而不是把完整物体放进画面。
- 相机方向和位置加入很小的噪声扰动，能让静态几何获得镜头冲击感。

## 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 画面高度依赖配色和构图，抽出单个函数并不能得到完整效果。
- 大量 magic numbers 直接控制图形位置、速度和层数，参数化程度低。
- 当前截图只验证默认时间点，未做动画节奏拆分。

## 后续复查重点

- 把它和 `I/O`、`Shader Rally`、`Neon World` 等样本整理成 sci-fi UI/高速视觉专题。
- 抽出 ray-plane + 2D SDF 的通用模板，用于快速搭建游戏菜单或飞行 HUD。
- 检查是否需要在 viewer 中标注“图形设计参考”而不是“物理渲染参考”。

## 二次复查记录

这篇应归到“2D 图形设计投进 3D 透视空间”的章节。它的高速科幻感不是来自真实 3D 几何或 raymarch，而是把 Voronoi、圆环、条带、box SDF 等 2D 图形放到不同的平面上，再用 ray-plane intersection 建立透视关系。学习它能打破一个误区：强空间感不一定需要完整 3D 场景。

关键模板是 `intersect(o,d,c,u,v)`：一条相机 ray 和一个带局部坐标轴的平面求交，得到平面上的二维坐标。地面层用这个坐标采 Voronoi，门形符号用 `circles`，飞行条带用 `box`，再通过红橙色过曝和相机 shake 统一成高速镜头语言。

这篇很适合前端标为“视觉设计参考”。它的可学重点是构图、层叠、运动节奏和 2D SDF 图形库，不是物理照明。后续和 HUD、菜单背景、赛博高速公路类 shader 放在一起会更有学习价值。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lss3WS-Relentless.md`
- Local folder: `assets/love-top-1000/000148-lss3WS-Relentless`
- Thumbnail: `assets/love-top-1000/000148-lss3WS-Relentless/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D SDF 图形投射到透视平面中的科幻高速视觉设计案例，源码没有明确统一许可证。它应作为游戏 UI/菜单背景/高速飞行概念的图形设计参考，而不是物理渲染或完整 3D 场景。

教学拆解应以 `intersect(o,d,c,u,v)` 为模板：相机 ray 与不同平面求交得到局部 2D 坐标，地面层画 Voronoi 网格，近景平面画圆环和 box SDF 条带，再用红橙过曝、层叠平面、相机 shake、噪声速度感统一成高速镜头语言。

质量边界：大量 magic numbers 绑定构图和节奏，单抽函数很难复现整体效果；物理光照不是目标。前端和手册应标记为“视觉设计参考/2D 图形透视空间”。
