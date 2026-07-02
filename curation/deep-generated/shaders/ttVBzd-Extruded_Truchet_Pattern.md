# Extruded Truchet Pattern

```yaml
id: ttVBzd
name: Extruded Truchet Pattern
author: Shane
source_url: https://www.shadertoy.com/view/ttVBzd
local_folder: assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern
thumbnail: assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern/thumbnail.jpg
render_sample: artifacts/render-samples/ttVBzd-Extruded_Truchet_Pattern.png
deep_status: reviewed_visual_and_code_sdf_truchet
draft_source: curation/generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md
```

## 视觉判断

本地截图是一个斜视角的挤出 Truchet 瓷砖图案：蓝色网格地板上铺着白色圆润管线、金色岛状块和圆形标记点，黑色描边强化了卡通/插画感。它看起来像 2D Truchet 图案被压出厚度后再做 raymarch 光照，而不是普通平面贴图。

原始描述是 basic extruded square grid-based blobby Truchet pattern，源码注释也强调它从几行 2D blobby Truchet 扩展到真实 3D visual。

## 代码理解

这是 single image pass。核心是先定义 2D Truchet SDF，再用 extrusion 转成 3D SDF，最后用 raymarch、AO、soft shadow 和 toon-like coloring 渲染。

关键路径：

- `hash21()` 根据格子坐标随机决定 tile 方向和偏移。
- `dist(vec2 p)` 和 `tr(vec2 p)` 生成 2D blobby Truchet 距离场：圆弧、圆点和边界都在这里组织。
- `opExtrusion(sdf, pz, h, sf)` 把 2D 距离场沿 z 方向挤出，并给侧边/顶面保留一定圆润过渡。
- `m(vec3 p)` 是场景 map：对网格坐标做旋转/偏移，计算挤出 Truchet、背板、圆形 beacon 等对象。
- 主循环里用 `m(o+r*t)` 做 sphere tracing，并累积一点 glow。
- 命中后 `nr()` 做法线，`calcAO()` 和 `softShadow()` 给厚度和接触阴影。
- 末端根据对象 id/距离场分层给蓝色地板、金色 face、白色边缘和黑描边上色。

这个样本适合学习“2D 图案如何挤出成可光照 3D 物体”：先保证 2D SDF 清晰，再用 extrusion 和对象 id 处理厚度、顶面、侧面和底面边缘。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

挤出式 Truchet SDF shader。它把 square-grid blobby Truchet 的 2D 距离场通过 `opExtrusion` 转成有厚度的 3D 结构，再用 raymarch、AO、软阴影、描边和分层配色渲染成插画式瓷砖图案。

## 可复用技巧

- 复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。
- `opExtrusion` 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接函数。
- 对象 id 或距离分层对 Truchet 很重要，否则顶面、侧边、地板和标记点会混在一起。
- toon-like 描边可用距离场边缘和光照边界叠加实现，不必单独做后处理 pass。

## 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 它是特定 square-grid Truchet，不是通用 SVG/字体挤出器。
- 圆润厚度、描边和配色大量依赖 magic numbers，换图案后需要重新调。
- 自动截图只验证默认视角，未检查动画周期中的旋转变化。

## 后续复查重点

- 和 `Truchet + Kaleidoscope FTW`、`Dual 3D Truchet Tiles`、`Weaved 3D Truchet` 做 Truchet 专题。
- 抽出 2D-SDF-to-extrusion 最小模板，用于 UI 图标、装饰纹样和 logo relief。
- 对比平面 Truchet 与挤出 Truchet 的可读性差异。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md`
- Local folder: `assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern`
- Thumbnail: `assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern/thumbnail.jpg`
