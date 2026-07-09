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

## 视觉判断

截图是山海远景中的希腊神庙。右侧前景是柱廊和石阶，左侧远处有岛屿、海湾和暖色阳光。场景看起来像完整 3D 建筑渲染，但源码说明很多光照和远景是为当前镜头手工调过的。

## 代码理解

多 pass：Buffer A 渲染主场景，Image pass 主要读取 Buffer A 并加 vignette。`terrain` 从纹理采样生成远处地形，并有 false perspective 的处理。`temple` 是核心 SDF 建筑函数：柱子用重复盒/圆柱类距离场排列成 9x5 阵列，柱身有正弦凹槽和高度扰动，地板、台阶、屋顶、石块通过多个 `sdBox`/rhombus/重复操作组合。

`map` 在地形和神庙之间取最近距离并返回材质 id，`intersect` 做 256 步 raymarch。光照不是通用 PBR：源码头部明确说没有 GI，前景和背景用了不同太阳方向，AO 与 bounce lighting 大量手工绘制。`calcShadow` 和 `calcOcclusion` 提供基础阴影/遮蔽，`skyColor` 负责夕阳天空和远雾。它是一个“为固定镜头优化的程序插画场景”。

## 重写简介

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

## 可复用技巧

- 建筑类 SDF 可以用重复柱、盒体、倒角和局部扰动快速搭出可信结构。
- 为固定构图手工调 AO/bounce light，是 shader 插画常见且有效的做法。
- 主渲染放在 Buffer A，Image pass 只做最终后处理，便于分离场景和出片。

## 局限

- 源码头部明确禁止用于训练 AI 模型，也限制再发布和二次使用；本文档仅作本地理解。
- 光照和远景大量面向当前镜头调参，泛化成自由相机需要重做。
- 地形是 false perspective，不是真实可漫游的大地形系统。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把固定镜头程序插画、限制性授权和反馈抗锯齿/重投影边界写清楚。
- Pass / 状态结构：Buffer A 读取三张 texture 和自身历史 buffer，渲染神庙、地形、天空与 temporal feedback；Image 读取 Buffer A，只加 vignette/最终显示。没有 Common pass。
- 核心算法：`terrain()` 用 texture 和 false perspective 生成远景岛屿；`temple()` 用重复柱廊、盒体、台阶、屋顶和扰动石块构造 SDF 建筑；`map()` 在地形和神庙之间返回距离/材质。`intersect()` 256 步 raymarch，`calcShadow()`、`calcOcclusion()`、`skyColor()` 与大量手绘 bounce/AO 共同完成固定构图光照。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；外部 texture 用于噪声、地形和材质。源码限制再发布/训练，知识库里应保留 rights-risk 提示。
- 当前预览状态：静态截图可信，但主要代表作者调好的单一镜头；自由相机、真实地形和通用 GI 都不在实现范围内。
- 知识库用途：适合作为“程序建筑 SDF”“固定镜头手绘光照”“false perspective terrain”“限制性授权条目处理”的案例。

## 质量审计记录

这篇应归到“固定镜头程序建筑 / SDF 神庙 / false perspective 地形 / 手绘光照”。本地样张中神庙、海湾、岛屿和暖色夕阳构图非常完整，但这是为单一镜头优化的程序插画，不是自由漫游建筑场景。

源码分两层：Buffer A 做主渲染，Image 只读 Buffer A 并加暗角。`temple()` 用重复柱廊、台阶、屋顶、石块、`sdBox`、`sdRhombus` 和柱身正弦凹槽搭建筑；`terrain()` 用纹理和 false perspective 做远景；`map()` 合并地形、海面和神庙；`intersect()` 256 步 raymarch。光照明确不是通用 GI，源码说明有两个太阳方向，AO 和 bounce lighting 大量手工绘制。

教学价值在于讲“复杂静帧如何用程序几何、假透视远景和定向光照作弊拼成”。授权必须标红：IQ 头部声明禁止托管、展示、分发、商用/非商用项目、NFT 和 AI 训练，只允许教育材料中链接 URL、署名和未修改截图。本地知识库只保留学习拆解。
