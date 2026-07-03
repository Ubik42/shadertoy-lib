# 3D Cellular Tiling

```yaml
id: ld3Szs
name: 3D Cellular Tiling
author: Shane
source_url: https://www.shadertoy.com/view/ld3Szs
local_folder: assets/love-top-1000/000146-ld3Szs-3D_Cellular_Tiling
thumbnail: assets/love-top-1000/000146-ld3Szs-3D_Cellular_Tiling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
draft_source: curation/generated/shaders/ld3Szs-3D_Cellular_Tiling.md
```

## 视觉判断

本地缩略图是一个有机矿物/岩石通道：两侧表面由大量圆凸细胞状块体组成，局部有红色半透明区域，远处暖色光和雾让通道有体积感。它应归入 3D cellular tiling、Voronoi-like surface、organic cave/tunnel、subsurface/mist lighting，而不是云或角色。

原始标签包括：3d, voronoi, sss, volumetric, scattering, cellular, tiling, cell。

原始描述线索说明它用 minimal instructions 构造 cellular 3D tile，获得类似 Voronoi 的表面感觉。

## 代码理解

代码结构为 single image pass，复杂度为 medium。核心是可重复 3D cellular tile + warping planes tunnel，再叠加函数 bump、AO、厚度/SSS、mist 和三平面材质。

主要技术归类应收敛为：3D cellular tile、Voronoi-like procedural surface、raymarched tunnel、warped double planes、function bump mapping、subsurface thickness approximation、cheap volumetric mist、triplanar texture。

- GLSL 行数：649
- GLSL 字节数：22173
- 主要函数名：`bumpSurf3D`, `calculateAO`, `cellTile`, `cellTile2`, `curve`, `doBumpMap`, `drawSphere`, `getMist`, `getNormal`, `hash`, `hash31`, `hash33`, `mainImage`, `map`, `noise3D`, `path`, `rot2`, `softShadow`, `tex3D`, `thickness`, `trace`, `trig3`, `trigNoise3D`

- bufferReads: 0
- textureSamples: 0
- loops: 6
- noiseMentions: 20
- raymarchMentions: 1
- sdfMentions: 16
- lightingMentions: 13
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg | 0:4dfGRr |

核心链路：

- `cellTile` 在可重复 1x1x1 立方 tile 中放置少量球形 distance blob，用 `min` darken blend 形成低成本 cellular pattern；`cellTile2` 增加更多球，专供 bump 使用。
- `map` 将场景沿 `path(z)` 弯曲，并按 `rot2(p.z/12.)` 扭转，再用 `2 - abs(p.y)` 做上下双平面通道，叠加 sinusoidal layer 和 `cellTile(p*.25)`。
- `trace` 做 80 步 raymarch，`getNormal` 用中心差分估计法线。
- `doBumpMap` 用 `bumpSurf3D` 的 cellular tile + 少量 noise 计算函数 bump，不依赖昂贵 3D Voronoi。
- `thickness` 反向沿法线采样距离场，用于近似 SSS/透光；`calculateAO`、`curve`、Fresnel、specular 和 triplanar texture 完成岩面材质。
- `getMist` 用 4 层 trigonometric noise 沿 ray 积累雾气，让通道深处有体积散射感。

## 重写简介

3D Cellular Tiling 是一个用可重复 cellular tile 伪造 3D Voronoi 表面的 raymarched 通道场景。它不跑标准 3D Voronoi，而是在 tile 内摆少量球形 blob 得到可重复细胞纹理，再把这个纹理塞进距离场和 bump 中，形成有机矿物洞穴。知识库中它适合作为“低成本 3D cellular/Voronoi-like 表面”和“raymarch 通道材质”的参考。

## 可复用技巧

- 可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。
- 距离场主体可以很简单：上下双平面 + path 扭曲 + cellular layer，就能得到复杂通道。
- bump 用更高密度 tile 版本，几何 map 用低成本 tile 版本，是性能/细节分层的好办法。
- 反向法线采样厚度能快速给有机/半透明材质加 SSS 感。
- 少量三角函数雾层足以增强洞穴纵深，不必完整体积 raymarch。

## 局限

- 作者注释也提醒，低密度重复 tile 在远处容易显得重复，缩放和相机距离需要控制。
- 它不是标准 3D Voronoi，适合视觉近似，不适合精确 cellular distance 计算。
- 单张纹理影响材质最终质感，换资源时需要重调颜色和 bump。

## 后续复查重点

- 可补一张 `cellTile` 的 3D tile 示意图，解释为什么少量球能产生 Voronoi-like 表面。
- 录制 fly-through，确认重复 tile 在运动中是否明显穿帮。
- 可与真正 Voronoi 样本并列，作为“低成本替代”案例。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ld3Szs-3D_Cellular_Tiling.md`
- Local folder: `assets/love-top-1000/000146-ld3Szs-3D_Cellular_Tiling`
- Thumbnail: `assets/love-top-1000/000146-ld3Szs-3D_Cellular_Tiling/thumbnail.jpg`
