# Radiolarian #3

```yaml
id: 4sdGzs
name: Radiolarian #3
author: tdhooper
source_url: https://www.shadertoy.com/view/4sdGzs
local_folder: assets/love-top-1000/000147-4sdGzs-Radiolarian_3
thumbnail: assets/love-top-1000/000147-4sdGzs-Radiolarian_3/thumbnail.jpg
render_sample: artifacts/render-samples/4sdGzs-Radiolarian_3.png
deep_status: reviewed_visual_and_code_sdf_geodesic
draft_source: curation/generated/shaders/4sdGzs-Radiolarian_3.md
```

## 视觉判断

本地截图是灰色背景中的白色放射虫/微生物骨架球：核心是一个近似球形的多孔网格壳体，壳面由许多圆润杆件连接成三角/多边形孔洞，外侧伸出长短不一的尖刺。整体像显微镜下的硅质生物壳，也像二十面体细分后的 SDF 装饰物。

原始标签包括 geodesic、icosahedron、polyhedra、sdf、subdivision；描述也提到 spikes 建模仍有 artifact。

## 代码理解

这是 single image pass 的 SDF 几何 shader。核心不是噪声，而是二十面体对称折叠：先把空间折到一个 icosahedron wedge 内，在局部 wedge 里建孔、杆和尖刺，再通过对称复制形成完整球壳。

关键路径：

- `initIcosahedron()` 准备二十面体折叠所需的顶点/边/面方向。
- `pReflect()`、`pModIcosahedron()` 用多个平面反射把空间折叠到基本域，`subdivisions` 控制几何细分级别。
- `fCapsule()`、`fCone()`、`fLineSegment()`、`fBox()` 是局部 SDF primitive；`fOpUnionRound()` 和 `fOpIntersectionRound()` 做圆润布尔。
- `fHolePart()` / `fHole()` 构造壳面上的孔洞边界，`holes()` 根据折叠域 id 组合多处孔。
- `spikes()` 在若干方向放置圆锥刺；`shell()` 将球壳、孔洞和尖刺合成，并限制孔洞不要切掉尖刺根部。
- `model()` 对折叠后的点调用 `shell()`，`map()` 返回距离和材质 id。
- `calcIntersection()` 做 sphere tracing，`calcNormal()` 三轴差分法线，`calcAO()`、`softshadow()` 和 `doLighting()` 提供白色陶瓷/骨架质感。

这个样本适合学习“对称折叠 + 局部 SDF”如何生成复杂多孔生物/几何结构。它比手写全部杆件更可扩展，也比纯分形更可控。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

二十面体折叠的放射虫 SDF shader。它把空间折到 icosahedron 基本域，在局部域中用圆润布尔组合孔洞、壳体和尖刺，再经 sphere tracing、AO 与软阴影渲染成白色多孔骨架球。

## 可复用技巧

- 对称结构优先考虑空间折叠，把局部几何复制到整个球面，而不是逐个摆放。
- 多孔壳体可以写成“外壳距离场 - 孔洞距离场”的布尔组合，再用 round union/intersection 修边。
- 尖刺和壳面连接处要单独限制孔洞裁切，否则容易出现刺根 artifact。
- 这类白色几何体很依赖 AO 和 soft shadow；没有局部遮蔽会显得扁平。

## 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 作者描述中已提到 spikes artifact，尖刺建模不是完全稳定的通用方案。
- 几何参数和二十面体折叠强绑定，改成其他多面体需要重写方向常量。
- 当前截图只验证默认视角和单帧，没有检查动画导出时的 aliasing。

## 后续复查重点

- 与 `Geodesic tiling`、`Spherical polyhedra`、`Undulating Urchin` 建立几何生物专题。
- 抽出 `pModIcosahedron()` 作为多面体折叠知识点。
- 做一份“孔洞壳体 SDF 建模”示意图，说明 shell/holes/spikes 的布尔关系。

## 二次复查记录

这篇应放在“多面体对称折叠 + 局部 SDF 建模”的高级几何章节。它的复杂球壳不是逐个复制杆件和孔洞，而是先用 `pModIcosahedron` 把空间折到二十面体基本域，在这个局部域里构造壳、孔和尖刺，再由对称折叠复制到整个球面。

教学重点是布尔关系：`shell` 先生成基础壳体和 `spikes`，`holes` 用多个 `fHole` 切出孔洞，`fOpUnionRound` 和 `fOpIntersectionRound` 让杆件连接和孔边更圆润。这个案例很好地说明“有机几何感”可以来自精心设计的布尔组合，而不一定来自噪声或分形。

它也适合和 `Icosahedron twist` 对照。二者都用 icosahedron folding，但一个用于局部形变，一个用于复制生物壳结构。放在同一小节能帮助读者理解多面体对称不只是一个造型技巧，而是组织复杂几何的坐标系统。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sdGzs-Radiolarian_3.md`
- Local folder: `assets/love-top-1000/000147-4sdGzs-Radiolarian_3`
- Thumbnail: `assets/love-top-1000/000147-4sdGzs-Radiolarian_3/thumbnail.jpg`

## 质量审计记录

审计结论：这是二十面体对称折叠与局部 SDF 布尔建模的高级几何案例，源码没有明确统一许可证。它应放在多面体对称/几何生物专题，而不是普通球壳或分形分类。

教学拆解应以 `pModIcosahedron -> shell/holes/spikes` 为主线：先把空间折到 icosahedron 基本域，再在局部域中用 capsule、cone、line segment、round union/intersection 构造壳体、孔洞边界和尖刺，最后由折叠复制成完整放射虫骨架球。AO 和 soft shadow 对白色多孔结构的可读性也要单独讲。

质量边界：尖刺根部 artifact 作者已有提示，几何参数与二十面体方向强绑定；改成其他多面体需要重写基域。手册中应与 `Icosahedron twist` 对照，说明同一 folding 可用于形变或结构复制。
