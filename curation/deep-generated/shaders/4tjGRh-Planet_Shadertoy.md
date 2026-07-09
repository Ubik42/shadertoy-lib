# Planet Shadertoy

```yaml
id: 4tjGRh
name: Planet Shadertoy
author: reinder
source_url: https://www.shadertoy.com/view/4tjGRh
local_folder: assets/love-top-1000/000481-4tjGRh-Planet_Shadertoy
render_sample: artifacts/render-samples/4tjGRh-Planet_Shadertoy.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_large_planet_pipeline_quality
```

## 视觉判断

截图显示一个带环行星悬在星空中，能看到大气、星点和环带。局部有一条竖向黑色/接缝状瑕疵，像本地渲染环境或精度/质量宏带来的采样问题；不过主体仍能判断为“从太空飞向行星表面”的大型场景。

它不是单纯画一个 Saturn 图标。源码目标是从太空、环带、海面、地形、大气到声音的完整飞行体验。

## 代码理解

Image pass 超过 1400 行，Sound pass 生成风声。场景由多个成熟模块拼合：星空、行星球体、环带小行星、海面、地形、大气散射、镜头光斑和相机路径。

`cameraPath` 按时间段插值相机位置、目标和 up 向量。`mainImage` 先生成星空，再调用 `renderPlanet`，然后用 `renderAtmospheric` 叠大气。`renderPlanet` 根据相机是否接近表面切换细节：远处看球体和云/海/地形整体，近处调用 `renderTerrain` 或 `renderSea`。环带部分用 DDA 式体素遍历和 hash 分布小天体，不是贴一张环纹理。

## 重写简介

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

## 可复用技巧

- 大场景可以拆成独立求交模块，再由 `maxd` 控制遮挡顺序。
- 根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。
- 环带可以用 hash + 体素步进生成小行星群，避免依赖模型资产。
- Sound pass 可用噪声生成风声，给飞行场景补足沉浸感。

## 局限

- 本地截图有接缝/黑带瑕疵，需要后续用更高质量宏或原站环境复核。
- 代码体量大且混合了多个作者技术，后续重用必须保留来源和许可证约束。
- 这类综合场景不适合直接作为“单一技巧”训练样本，应拆成行星、大气、海面、环带等子主题理解。

## 二次复查记录

这篇是“大场景模块化组织”的重要案例。源码开头就通过质量宏控制海面步数、地形步数、小行星步数、环带体素步数、fbm 层数和大气散射采样数；本地默认是 `VERY_LOW_QUALITY`，甚至会隐藏近景地形，所以截图中的瑕疵和细节缺失不能等同于原设计能力。教学上应先讲质量宏和成本预算，再讲画面模块。

主渲染通过 `maxd` 管理遮挡顺序：星空先给背景，`renderPlanet` 命中球体或近地形后更新距离，`renderAtmospheric` 根据当前距离叠大气，`renderRing` 再处理环带并与大气混合。行星内部还按相机高度切换：远处用球体交点、fbm 陆海/极地色和云层；接近海面或地形时才进入 `renderSea`/`renderTerrain` 的详细求交。这个高度分级是行星 shader 的关键，不然从太空到地表的尺度差会把步数吃光。

环带是另一个亮点。远处环带用平面相交和噪声密度做连续带，近处才进入体素 DDA，随机挑选网格里的小行星并对每颗做球形追踪、布尔削减和噪声位移。大气散射还会考虑环带阴影，镜头最后叠 flare、黑边和 gamma。它应作为“空间尺度管理”的教材：同一场景里同时存在球体解析相交、近景 raymarch、体积散射、体素遍历和时间相机路径，必须靠模块边界和距离优先级保持可读。

## 质量审计记录

本轮复核把它稳定归入“大型行星飞行场景 / 模块化空间尺度管理”。本地样张存在明显黑带/接缝瑕疵，但源码默认 `VERY_LOW_QUALITY` 且定义了 `HIDE_TERRAIN`，因此样张不能代表完整高质量路径；分类以源码模块结构为主。

核心学习价值是大型 shader 的模块边界。`cameraPath()` 控制从太空到近地的时间路径，`renderPlanet()` 根据相机高度切换远景球体、近景海面和地形，`renderAtmospheric()` 做大气散射，`renderRing()` 在远处连续环带和近处小行星体素遍历之间切换，Sound pass 用程序噪声生成风声。`maxd` 负责协调星空、行星、大气、环带之间的遮挡顺序。

源码包含 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License 注释，并列出多个来源模块。知识库中按 CC BY-NC-SA 综合场景标记，适合拆成行星、大气、海面、环带、相机路径和声音几个子主题学习。
