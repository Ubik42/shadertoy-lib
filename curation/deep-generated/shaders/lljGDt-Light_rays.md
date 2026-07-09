# Light rays

```yaml
id: lljGDt
name: Light rays
author: ElusivePete
source_url: https://www.shadertoy.com/view/lljGDt
local_folder: assets/love-top-1000/000131-lljGDt-Light_rays
thumbnail: assets/love-top-1000/000131-lljGDt-Light_rays/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_light_rays_2d
draft_source: curation/generated/shaders/lljGDt-Light_rays.md
```

## 视觉判断

画面是从上方斜射下来的蓝绿色光束，像水下焦散光柱或云层中透出的 god rays。它是纯 2D 屏幕空间效果，没有场景几何和遮挡物。

原始标签包括：lighting。原始描述说明它模拟水下或穿过云层时可能看到的 light rays，并提到作者在 Seasick shader 中也用了类似技术。

## 代码理解

这是单 Image pass，无外部输入。核心函数 `rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed)` 只基于屏幕坐标计算光束强度。

函数先计算片元相对光源的方向 `sourceToCoord`，再取该方向与参考方向的夹角余弦 `cosAngle`。两组 `sin()` 和 `cos()` 使用不同 seed 与时间速度，生成沿角度变化的亮暗条纹。最后乘以距离衰减，让离光源较远处光束变弱。

`mainImage()` 设置两组屏幕外光源：一个在右下方偏外，另一个更低更远。两组光束分别乘以 0.5 和 0.4 合成，再根据 `coord.y` 做自上而下的亮度衰减，并将 RGB 调成蓝绿色，模拟水深或雾气吸收。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。

## 可复用技巧

- 用方向夹角的正弦/余弦调制可以快速生成光束条纹。
- 两组不同 seed 的光束叠加，比单组更自然。
- 只按屏幕 y 做蓝绿色衰减，就能获得水下或雾中深度感。

## 局限

- 没有遮挡采样，因此光束不会被物体切断。
- 只适合背景或后处理，不能替代真实 volumetric lighting。
- 光源和方向都是硬编码，需要外部场景时应参数化。

## 后续复查重点

- 前端主题补充 `2d-godray`, `screen-space-light-rays`, `water-light`。
- 与 volumetric cloud 和后处理条目建立交叉引用。
- 可把 `rayStrength()` 抽成可复用代码片段。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lljGDt-Light_rays.md`
- Local folder: `assets/love-top-1000/000131-lljGDt-Light_rays`
- Thumbnail: `assets/love-top-1000/000131-lljGDt-Light_rays/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“2D 屏幕空间光束 / 简化 god rays 背景层”这一类。它没有遮挡采样、深度图或体积积分，只用片元到光源方向的角度变化生成可动画光束，因此适合作为背景、UI 或水下氛围层。

### 源码确认

`rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed)` 是唯一核心。它计算 `sourceToCoord` 和参考方向的夹角余弦 `cosAngle`，再用两组不同 seed 的 `sin/cos` 组合成条纹亮度，最后乘以到光源距离的衰减。`mainImage` 设置两个屏幕外光源，分别以 0.5 和 0.4 权重相加。

后处理只做一件事：根据 `coord.y` 做自上而下的亮度和颜色衰减，让 RGB 偏向蓝绿色，模拟水深或雾气中的光损失。没有场景输入，也没有物体遮挡。

### 和相邻案例的区别

它和真正体积光、cloud god rays 或 radial blur 后处理不同；这条的优势是干净、短、可参数化，弱点是光束不会被物体切断。适合和 `The Exorcist` 的专门体积光束对照：一个是纯屏幕函数，一个沿命中距离前积分。

### 学习建议

先单独调 `raySource`、`rayRefDirection` 和 seed，看光束方向和条纹如何变化。要接入真实场景时，需要另加深度/遮挡 mask，否则只能作为背景层或风格化 overlay。

## 质量审计记录

审计结论：这是轻量 2D screen-space light rays 函数样本，应放在 material.postprocess-color / screen-space atmospheric overlay 节点。它不做遮挡、不读深度，也不做真实体积积分，而是用方向角条纹和距离衰减生成可动画背景光束。

教学拆解应围绕 `rayStrength()`：先从光源到像素得到方向向量，再与参考方向求夹角余弦；两组不同 seed 的 `sin/cos` 在角度域里制造亮暗条纹，距离项控制远处衰减；`mainImage()` 叠加两个屏幕外光源，再按 `coord.y` 做蓝绿色衰减，得到水下或雾中 god rays 的印象。它适合被抽成一个可参数化小函数。

质量边界：没有遮挡 mask 时光束不会被物体切断，只适合作背景、UI 或风格化 overlay。手册中应和真正体积光、radial blur god rays 分开，突出它“便宜、短、可调”的定位。
