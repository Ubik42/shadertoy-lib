# Kleinian Seahorse

```yaml
id: Ns2fzy
name: Kleinian Seahorse
author: tdhooper
source_url: https://www.shadertoy.com/view/Ns2fzy
local_folder: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse
thumbnail: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kleinian_path_traced_feedback
draft_source: curation/generated/shaders/Ns2fzy-Kleinian_Seahorse.md
```

## 视觉判断

缩略图是粉紫色调的 Kleinian 分形卷曲体，外形像海马或螺旋珊瑚，背景有柔焦光斑。画面不是普通 SDF 物体，而是分形距离估计 + 景深 + 路径追踪积累后的摄影式结果。

视觉重点有三层：分形折叠产生的细密边界、偏粉紫的 orbit-trap 配色、以及大光圈背景虚化。它适合归入“分形形体”“路径追踪积累”“景深/后处理”参考。

## 代码理解

核心渲染在 Buffer A，Image pass 只负责把累积颜色除以采样权重后做 ACES tone map 和 gamma。Buffer A 自反馈读取上一帧，所以画面质量依赖多帧积累。

`JosKleinian` 是主距离估计函数，先做平移，再用 `wrap`、`TransA`、球反演和 80 次左右的 Kleinian group 迭代得到距离与 orbit trap。`shadeModel` 用 orbit trap 的分量驱动 `spectrum` 调色，形成粉紫到橙色的分形表面色带。

`draw` 是路径追踪主循环。相机固定在近距离位置，先做一次焦点命中估计，再用镜头采样扩散射线，最多 3 次 bounce。每次命中后计算法线、材质色、漫反射方向，并用 `sampleDirect` 对太阳方向做 cone sample 和阴影 march。背景来自 `env`，最终和上一帧 Buffer A 做累积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer Buffer A self-feedback | 0:4dXGR8 |

## 重写简介

一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。

## 可复用技巧

- Orbit trap 不只用于调色，也能让分形不同折叠区域产生稳定的材质分区。
- 自反馈 Buffer 可以把昂贵的路径追踪采样摊到多帧，适合静态相机或低速运动镜头。
- 先估计焦点命中点，再做镜头抖动，可以用较少代码得到明显景深。
- 直接光 cone sample 加阴影 march，是在分形场景里提高立体感的关键。

## 局限

- 依赖历史帧积累，首帧噪声和相机变化后的收敛都需要时间。
- 分形函数、采样函数和路径追踪结构混在一个 pass 内，改造时需要先拆清距离场、材质、采样三部分。
- 源码中引用了多个作者的算法组件，复用到公开项目时要回查页面和注释里的原始来源。

## 后续复查重点

- 本地运行多帧预览，确认积累收敛速度和截图中的柔焦程度。
- 分离 `JosKleinian` 的可调参数，整理出“分形形体调参表”。
- 检查是否真的需要 audio 标签；本轮源码里没有看到音频采样路径。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Ns2fzy-Kleinian_Seahorse.md`
- Local folder: `assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse`
- Thumbnail: `assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg`
