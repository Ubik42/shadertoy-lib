# Cosmic Marble

```yaml
id: llSSWW
name: Cosmic Marble
author: eddietree
source_url: https://www.shadertoy.com/view/llSSWW
local_folder: assets/love-top-1000/000145-llSSWW-Cosmic_Marble
thumbnail: assets/love-top-1000/000145-llSSWW-Cosmic_Marble/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refraction_raymarch
draft_source: curation/generated/shaders/llSSWW-Cosmic_Marble.md
```

## 视觉判断

画面是一个半透明的乳白色宇宙弹珠/大理石球体，内部有彩色小球或斑块，外缘有折射、rim light 和柔和阴影。视觉重点不是太空背景，而是“透明材质包裹内部结构”的折射研究。

原始标签包括：procedural, raymarching, refraction。原始描述为 Marble-inspired refraction。

## 代码理解

这是单 Image pass 的 SDF raymarch。`map()` 定义外层主体：半径约 1.75 的球体叠加随时间变化的 3D value noise，并用 `smin()` 软并入两个小球凸起，使外壳像流动的 marble blob。`map2()` 定义内部小球和细小附着物，供折射射线进入后再次 raymarch。

相机由 `doCamera()` 绕原点旋转，`calcLookAtMatrix()` 生成视线。主 `renderRayMarch()` 命中外层后进入 `renderColor()`：差分法线、扰动法线、rim 项、软阴影和 ambient occlusion 一起决定外壳质感。关键效果是命中外壳后用 `refract(rd, normal, 0.85)` 发出二次射线，再调用 `renderRayMarch2()` 查找内部 `map2()` 结构；内部颜色用折射方向和法线混合，形成彩色玻璃珠感。未命中时只给地面平面做简化阴影。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。

## 可复用技巧

- 外壳和内部物体分成 `map()` / `map2()` 两套 SDF，能清楚表达折射后的二次命中。
- `smin()` 适合把球体融合成有机形体，避免硬边拼接。
- 扰动法线不必改变真实几何，也能增加 marble 表面流动感。
- 简单 `refract()` 加二次 raymarch 就能做出“透明外壳包裹内部物”的效果。

## 局限

- 折射只做一次，没有完整多次内部反弹或介质吸收。
- 噪声直接加在距离值上，形体会有艺术化抖动，不是物理精确玻璃。
- 地面阴影和 AO 都是近似，适合学习，不适合直接当真实渲染基准。

## 后续复查重点

- 画一张外层 `map()` 与内部 `map2()` 的射线路径图。
- 尝试加入 Beer-Lambert 吸收，让厚处更深色。
- 与 `Liquid in glass`、quartic refractive surface 等透明材质条目建立交叉引用。

## 二次复查记录

这条应和 `Cloudy crystal`、`Crystal Drops` 一起放在透明材质专题，但它的教学重点更简单：外壳 SDF 和内部 SDF 分开管理。`map` 定义被噪声扰动的外层 marble blob，并用 `smin` 融合两个小凸起；`map2` 定义折射后能看到的内部小球与附着结构。命中外壳后，`renderColor` 用外壳法线调用 `refract(rd, normal, 0.85)`，再把折射射线交给 `renderRayMarch2` 进入内部世界。

这种结构非常适合教“透明物体里面到底怎么放东西”。很多初学者会把玻璃材质理解成一个 alpha 混合球，但这里展示的是：外壳负责轮廓、法线、rim、阴影和 AO；内部结构负责折射后的可见内容；两者可以是完全不同的距离场。外层的扰动法线和噪声让 marble 不像标准球，内部小球则让折射方向变化变得可见。

它的边界也清楚：折射只做一次，没有真实多次反弹、吸收、焦散或能量守恒；噪声直接扰动距离场会产生艺术化形变。作为教学样本，它比复杂晶体更易读，适合安排在“第一次做透明外壳包内部物体”的章节，再引出 Beer-Lambert、Fresnel 和多次折射等高级内容。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llSSWW-Cosmic_Marble.md`
- Local folder: `assets/love-top-1000/000145-llSSWW-Cosmic_Marble`
- Thumbnail: `assets/love-top-1000/000145-llSSWW-Cosmic_Marble/thumbnail.jpg`

## 质量审计记录

审计结论：这是透明 marble blob 的外壳 SDF 与内部 SDF 分离教学案例，源码没有明确统一许可证。它应放在透明材质专题的入门到中级位置，位于复杂晶体/液滴多 pass 案例之前。

教学拆解应围绕 `map/map2`：`map` 定义被噪声扰动并 smooth union 的外层 marble blob，负责轮廓、法线、rim、AO 和阴影；命中外壳后用 `refract(rd, normal, 0.85)` 生成内部 ray，交给 `renderRayMarch2` 查询 `map2` 中的小球/附着物。这样把“透明外壳”和“内部可见内容”拆成两个可替换距离场。

质量边界：只有一次折射，无多次反弹、吸收、焦散或能量守恒；噪声直接扰动距离场偏艺术化。手册中应将它作为“第一次做透明外壳包内部物体”的练习。
