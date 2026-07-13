# Greek Temple

```yaml
id: ldScDh
name: Greek Temple
author: iq
source_url: https://www.shadertoy.com/view/ldScDh
local_folder: assets/love-top-1000/000357-ldScDh-Greek_Temple
render_sample: artifacts/render-samples/ldScDh-Greek_Temple.png
deep_status: reviewed_visual_and_code_restricted_sdf_temple_false_perspective_scene_quality
```

## 简介

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

## 视觉理解

截图是山海远景中的希腊神庙。右侧前景是柱廊和石阶，左侧远处有岛屿、海湾和暖色阳光。场景看起来像完整 3D 建筑渲染，但源码说明很多光照和远景是为当前镜头手工调过的。

## 代码理解与教学拆解

### 当前代码阅读

多 pass：Buffer A 渲染主场景，Image pass 主要读取 Buffer A 并加 vignette。`terrain` 从纹理采样生成远处地形，并有 false perspective 的处理。`temple` 是核心 SDF 建筑函数：柱子用重复盒/圆柱类距离场排列成 9x5 阵列，柱身有正弦凹槽和高度扰动，地板、台阶、屋顶、石块通过多个 `sdBox`/rhombus/重复操作组合。

`map` 在地形和神庙之间取最近距离并返回材质 id，`intersect` 做 256 步 raymarch。光照不是通用 PBR：源码头部明确说没有 GI，前景和背景用了不同太阳方向，AO 与 bounce lighting 大量手工绘制。`calcShadow` 和 `calcOcclusion` 提供基础阴影/遮蔽，`skyColor` 负责夕阳天空和远雾。它是一个“为固定镜头优化的程序插画场景”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 5，定位：综合案例。

学习说明：

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

学习要点：
- 这是为固定镜头服务的程序建筑插画，不是可自由漫游的通用神庙场景。
- `temple()` 用重复柱廊、台阶、屋顶、石块、倒角盒体和柱身凹槽搭出主体建筑。
- 远景 `terrain()` 使用纹理与 false perspective 构图，重点是出片空间感，而不是真实大地形系统。
- 光照大量依赖手工 AO、bounce light、不同太阳方向和雾化调参，属于静帧插画式 shading。
- Buffer A 负责主场景渲染，Image pass 只加暗角，适合讲大型 shader 的主渲染/最终合成分层。

练习方向：
- 先把它定位成固定镜头下的程序建筑插画，而不是可自由探索的完整 3D 神庙：从 SDF 重复盒体、圆柱和布尔组合开始搭一排柱廊，再给柱身加入正弦凹槽、轻微破损和尺度扰动，观察规则古典建筑如何靠少量重复模块获得可信轮廓。
- 分清 Buffer A 与 Image 的职责，画出建筑几何、材质缓存/辅助信息、最终光照合成之间的关系；然后把台阶、屋顶、柱廊、石块、远景岛屿分别输出调试色，理解这些模块如何被合并到 `map()`，以及为什么固定构图能容忍很多针对镜头的手工近似。
- 做一版 false perspective 远景岛屿：用平面、缩放和雾化关系制造远处地形层次，再与真实 3D 地形 raymarch 做对比，记录固定镜头下哪些深度线索足以骗过视觉，哪些角度一变就会露馅。
- 为同一建筑写三套光照：基础漫反射；加入 AO、接触阴影和柱廊内部暗化；再加入手工 bounce、两组太阳方向、雾化和边缘提亮。每一版都截同一构图，对比插画感、空间层次和石材重量感如何逐级增强。
- 保留固定相机，尝试轻微改构图、视角高度和焦距，并记录哪些手工光照、false perspective、远景遮挡和雾化参数立即失效；这一步要明确它的价值在于学习“面向画面的程序场景设计”，而不是学习可任意转镜头的通用建筑渲染方案。若复用思路，也要注意原作授权限制。
- 做建筑模块分解图：台阶、地板、柱廊、柱身凹槽、屋檐、屋顶、石块扰动、远景地形和海面分别用材质色输出。大型 SDF 插画必须先看模块，否则会被完整画面压住。
- 建立固定镜头失效表：左右平移、抬高相机、降低相机、放宽 FOV、拉近建筑五种改动下，记录 false perspective、手绘光照、远景遮挡和雾化哪里穿帮。这个表能客观说明“为画面调参”的边界。
- 对比两条重写路线：一条保持固定镜头、强化插画光照和构图；另一条改成自由相机，重写真实地形、统一太阳方向、可泛化 AO 和碰撞边界。两条路线的工程成本完全不同。
- 前端学习视图建议加入“固定相机锁定”和“轻微扰动相机”按钮，并显示哪些效果属于镜头相关近似。读者应理解它的亮点是高质量静帧组织，而不是通用可漫游系统。
- 授权边界单独做教学备注：本地只保留学习拆解、链接和未修改截图，不把源码或视觉资产当可迁移素材。限制性条目仍然有学习价值，但必须和可复用代码分开管理。

### 学习拆解与前端展示补充

- 增加 fixed-camera architecture board。展示 Buffer A 主渲染、Image vignette、temple/terrain/map/intersect/lighting 的数据流和单镜头依赖点。
- 做 temple-module atlas。分层输出台阶、地板、柱廊、柱身凹槽、屋檐、屋顶、石块扰动、材质 id 和 SDF 组合。
- 建 false-perspective terrain view。对比纹理地形、false perspective 远景、真实 3D 地形假想、海面/岛屿层和雾化遮挡。
- 做 hand-painted-lighting stack。逐层打开基础 diffuse、AO、contact shadow、bounce light、双太阳方向、sky fog、edge highlight 和最终暖色调。
- 前端展示建议：提供 fixed-camera lock/jitter comparison、module toggles、material-id view、false-perspective warning、restricted/no-AI-training badge 和“固定镜头程序建筑插画非自由漫游神庙场景”提示。

## 其他信息

### 可复用技巧

- 建筑类 SDF 可以用重复柱、盒体、倒角和局部扰动快速搭出可信结构。
- 为固定构图手工调 AO/bounce light，是 shader 插画常见且有效的做法。
- 主渲染放在 Buffer A，Image pass 只做最终后处理，便于分离场景和出片。

### 局限

- 源码头部明确禁止用于训练 AI 模型，也限制再发布和二次使用；本文档仅作本地理解。
- 光照和远景大量面向当前镜头调参，泛化成自由相机需要重做。
- 地形是 false perspective，不是真实可漫游的大地形系统。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把固定镜头程序插画、限制性授权和反馈抗锯齿/重投影边界写清楚。
- Pass / 状态结构：Buffer A 读取三张 texture 和自身历史 buffer，渲染神庙、地形、天空与 temporal feedback；Image 读取 Buffer A，只加 vignette/最终显示。没有 Common pass。
- 核心算法：`terrain()` 用 texture 和 false perspective 生成远景岛屿；`temple()` 用重复柱廊、盒体、台阶、屋顶和扰动石块构造 SDF 建筑；`map()` 在地形和神庙之间返回距离/材质。`intersect()` 256 步 raymarch，`calcShadow()`、`calcOcclusion()`、`skyColor()` 与大量手绘 bounce/AO 共同完成固定构图光照。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；外部 texture 用于噪声、地形和材质。源码限制再发布/训练，知识库里应保留 rights-risk 提示。
- 当前预览状态：静态截图可信，但主要代表作者调好的单一镜头；自由相机、真实地形和通用 GI 都不在实现范围内。
- 知识库用途：适合作为“程序建筑 SDF”“固定镜头手绘光照”“false perspective terrain”“限制性授权条目处理”的案例。

### 质量审计记录

这篇应归到“固定镜头程序建筑 / SDF 神庙 / false perspective 地形 / 手绘光照”。本地样张中神庙、海湾、岛屿和暖色夕阳构图非常完整，但这是为单一镜头优化的程序插画，不是自由漫游建筑场景。

源码分两层：Buffer A 做主渲染，Image 只读 Buffer A 并加暗角。`temple()` 用重复柱廊、台阶、屋顶、石块、`sdBox`、`sdRhombus` 和柱身正弦凹槽搭建筑；`terrain()` 用纹理和 false perspective 做远景；`map()` 合并地形、海面和神庙；`intersect()` 256 步 raymarch。光照明确不是通用 GI，源码说明有两个太阳方向，AO 和 bounce lighting 大量手工绘制。

教学价值在于讲“复杂静帧如何用程序几何、假透视远景和定向光照作弊拼成”。授权必须标红：IQ 头部声明禁止托管、展示、分发、商用/非商用项目、NFT 和 AI 训练，只允许教育材料中链接 URL、署名和未修改截图。本地知识库只保留学习拆解。
