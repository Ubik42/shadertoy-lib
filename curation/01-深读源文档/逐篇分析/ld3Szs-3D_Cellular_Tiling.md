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
```

## 简介

3D Cellular Tiling 是一个用可重复 cellular tile 伪造 3D Voronoi 表面的 raymarched 通道场景。它不跑标准 3D Voronoi，而是在 tile 内摆少量球形 blob 得到可重复细胞纹理，再把这个纹理塞进距离场和 bump 中，形成有机矿物洞穴。知识库中它适合作为“低成本 3D cellular/Voronoi-like 表面”和“raymarch 通道材质”的参考。

## 视觉理解

本地缩略图是一个有机矿物/岩石通道：两侧表面由大量圆凸细胞状块体组成，局部有红色半透明区域，远处暖色光和雾让通道有体积感。它应归入 3D cellular tiling、Voronoi-like surface、organic cave/tunnel、subsurface/mist lighting，而不是云或角色。

原始标签包括：3d, voronoi, sss, volumetric, scattering, cellular, tiling, cell。

原始描述线索说明它用 minimal instructions 构造 cellular 3D tile，获得类似 Voronoi 的表面感觉。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 可补一张 `cellTile` 的 3D tile 示意图，解释为什么少量球能产生 Voronoi-like 表面。
- 录制 fly-through，确认重复 tile 在运动中是否明显穿帮。
- 可与真正 Voronoi 样本并列，作为“低成本替代”案例。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、半透明、次表面散射与有机材质。难度 4，定位：核心样本。

学习说明：

3D Cellular Tiling 是一个用可重复 cellular tile 伪造 3D Voronoi 表面的 raymarched 通道场景。它不跑标准 3D Voronoi，而是在 tile 内摆少量球形 blob 得到可重复细胞纹理，再把这个纹理塞进距离场和 bump 中，形成有机矿物洞穴。知识库中它适合作为“低成本 3D cellular/Voronoi-like 表面”和“raymarch 通道材质”的参考。

学习要点：
- 可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。
- 距离场主体可以很简单：上下双平面 + path 扭曲 + cellular layer，就能得到复杂通道。
- bump 用更高密度 tile 版本，几何 map 用低成本 tile 版本，是性能/细节分层的好办法。
- 反向法线采样厚度能快速给有机/半透明材质加 SSS 感。
- 它的目标是视觉近似，不是精确 cellular distance；学习时要把“低成本替代”和“标准 Voronoi”分开。
- `cellTile` 与 `cellTile2` 的分工很值得学：几何用少量 blob，bump 用更密细节。

练习方向：
- 先在单位 3D tile 内摆 4-8 个球形 blob，用 `min` 组合出可重复 cellular layer；输出 tile 边界和 blob id，确认重复接缝不会明显断裂。
- 做两个版本：低密度 `cellTile` 参与 `map`，高密度 `cellTile2` 只参与 bump；分别显示几何距离和 bump 高度，理解性能/细节分层。
- 用上下双平面和 `path(z)` 做一个基础通道，再叠加 cellular layer，观察几何复杂度如何增加；先看纯通道，再看 cellular 表面，而不是直接调最终材质。
- 实现反向法线采样 `thickness`，把厚度映射到透光/SSS 颜色；输出 thickness 灰度图，看哪些薄边和凸起会被照亮。
- 加入三平面纹理、AO、Fresnel 和雾，比较“纯 cellular 几何”和“材质/空气包装后”的差别；这个案例的有机洞穴感不只来自距离场。
- 和真正 3D Voronoi 对照：标准最近点搜索更准确但更贵，本条是低成本视觉替代，适合只需要“像细胞/岩泡”的表面。
- 做一段飞行或相机移动测试，观察重复 tile 在远景或运动中是否穿帮；如果穿帮明显，需要加入大尺度扰动或多 tile 变体。
- 文档中把它归为有机洞穴、菌丝、矿物表面的低成本 cellular/Voronoi-like 表面方法，不要误写成精确 3D Voronoi 实现。
- 增加 `cellTile/cellTile2` 切片调试。显示单位 tile 中 blob 位置、重复接缝、低密度几何层和高密度 bump 层，说明它是 Voronoi-like 近似而不是标准最近点 Voronoi。
- 做通道骨架分解。上下双平面、`path(z)` 弯曲、空间扭转、sinusoidal layer、cellular layer 五版并排，解释复杂洞穴主体其实来自简单骨架加纹理层。
- 建 thickness/SSS 视图。显示反向法线采样距离、薄边透光区域、SSS 颜色和最终材质贡献，帮助学习有机半透明近似。
- 做雾气与材质剥离。白模、triplanar 纹理、bump、AO/Fresnel、mist 五层逐项开关，说明洞穴纵深由材质和空气共同支撑。
- 前端展示建议：提供 cellular tile viewer、geometry/bump split、tunnel skeleton、thickness heatmap、mist layers 和“非精确 Voronoi”提示。

## 其他信息

### 可复用技巧

- 可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。
- 距离场主体可以很简单：上下双平面 + path 扭曲 + cellular layer，就能得到复杂通道。
- bump 用更高密度 tile 版本，几何 map 用低成本 tile 版本，是性能/细节分层的好办法。
- 反向法线采样厚度能快速给有机/半透明材质加 SSS 感。
- 少量三角函数雾层足以增强洞穴纵深，不必完整体积 raymarch。

### 局限

- 作者注释也提醒，低密度重复 tile 在远处容易显得重复，缩放和相机距离需要控制。
- 它不是标准 3D Voronoi，适合视觉近似，不适合精确 cellular distance 计算。
- 单张纹理影响材质最终质感，换资源时需要重调颜色和 bump。

### 二次复查记录

这条应放在“低成本程序纹理替代昂贵 Voronoi”的章节。源码名字叫 3D Cellular Tiling，但它真正的学习点是不用标准 3D Voronoi 搜索也能得到相似的细胞/泡状表面。`cellTile` 在单位 tile 中摆少量球形 blob，用 min/darken 组合出可重复 cellular layer；`cellTile2` 则提供更细密版本给 bump 使用。这样几何层和细节层分工明确：`map` 用轻量版本影响通道表面，`doBumpMap` 用高密度版本提供近景细节。

场景主体其实很克制。`path(z)` 让通道沿 z 弯曲，`rot2(p.z/12.)` 给空间一点扭转，`2 - abs(p.y)` 形成上下双平面洞穴，再叠加 sinusoidal layer 和 cellular layer。真正让画面显得厚的是材质与空气：`thickness` 反向沿法线采样距离场，近似有机材质的透光/SSS；`getMist` 用 4 层三角噪声沿 ray 积累雾气；tri-planar 纹理、Fresnel、curve 和 AO 共同把一个简单通道变成矿物/生物洞穴。

它和标准 Voronoi 教学样本的区别在于目标不同：标准 Voronoi 追求距离定义准确，这条追求“看起来像 cellular，而且足够快”。教学手册里应把它标为“近似纹理工程”，特别适合 AI 生成洞穴、皮肤、菌丝、蜂窝矿物等有机表面时参考。局限是重复 tile 在大尺度 fly-through 中可能露馅，且不是精确 cellular distance，不能拿来做需要严格最近点关系的算法。

### 质量审计记录

审计结论：这是低成本 3D cellular/Voronoi-like 表面与有机通道材质案例，源码没有明确统一许可证且依赖外部纹理。它应作为“看起来像 Voronoi，但不做标准最近点搜索”的工程近似样本。

教学拆解应以 `cellTile/cellTile2` 为核心：单位 tile 中少量球形 blob 通过 min/darken 组合出可重复 cellular layer，几何 `map` 使用轻量版本，`doBumpMap` 使用更密版本补近景细节。场景骨架再由 `path` 弯曲、空间扭转、上下双平面和 cellular layer 组成，材质由 thickness/SSS、mist、tri-planar texture、Fresnel 和 AO 支撑。

质量边界：不是精确 3D Voronoi，重复 tile 大尺度飞行会穿帮；纹理和后处理对观感影响大。手册中应把它作为有机洞穴、菌丝、矿物表面的低成本替代方案。
