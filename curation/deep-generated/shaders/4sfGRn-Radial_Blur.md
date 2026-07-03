# Radial Blur

```yaml
id: 4sfGRn
name: Radial Blur
author: iq
source_url: https://www.shadertoy.com/view/4sfGRn
local_folder: assets/love-top-1000/000144-4sfGRn-Radial_Blur
thumbnail: assets/love-top-1000/000144-4sfGRn-Radial_Blur/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_radial_blur_iq_restricted
draft_source: curation/generated/shaders/4sfGRn-Radial_Blur.md
```

## 视觉判断

缩略图是从画面中心向外拉伸的红白灰径向 streak，像老式 demoscene / motion graphics 里的高速穿梭或爆炸式拉焦。它不是三维场景，而是对一张纹理做形变后沿中心方向多次采样的屏幕空间模糊。

视觉重点是中心汇聚、纹理形变和 64 次向中心累积采样。适合归入“后处理”“径向模糊”“纹理变形”参考。

## 代码理解

单 Image pass，输入一张 repeat+mipmap 纹理。`deform(p)` 用 `sin(time+p)` 生成二维扰动，再按 `sqrt(1+r*r)` 拉伸 uv，最后采样 `iChannel0` 并交换通道为 `yxx`，形成偏红白的基础纹理。

`mainImage` 把像素坐标归一化到 `[-1,1]`，计算从当前点指向中心的步进 `d=(0-p)/64`。循环 64 次从当前 uv 向中心推进，每次调用 `deform(s)` 并用逐步衰减的权重 `w*=.99` 累加。最后整体乘 `3.5/64` 做亮度归一。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg` | 0:4dfGRr |

## 重写简介

一个经典径向模糊 shader。它先用时间正弦扰动变形纹理采样坐标，再从当前像素沿中心方向做 64 次累积采样，得到向中心坍缩/向外拉伸的高速模糊效果。

## 可复用技巧

- 径向模糊可以不需要复杂卷积，只要沿 `center - uv` 方向重复采样并累加。
- 在 blur 前先做 uv deformation，会让模糊条带更有流动感，而不是单纯线性拉伸。
- 每次采样权重略微衰减，可以让中心附近更亮、外侧更柔和。

## 局限

- 效果依赖输入纹理，本地资源缺失时只剩算法框架。
- 没有边界保护和色彩管理，强亮区容易过曝。
- 源码注释写明只作教育展示，不能直接用于商业或非商业产品/项目；知识库中仅作为学习参考。

## 后续复查重点

- 在查看器里替换不同输入纹理，观察径向 streak 的可控范围。
- 抽出通用 radial blur 模板，和 postprocess 类 shader 建立交叉链接。
- 如果用于生成改写，需要改成自有纹理和自有实现。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sfGRn-Radial_Blur.md`
- Local folder: `assets/love-top-1000/000144-4sfGRn-Radial_Blur`
- Thumbnail: `assets/love-top-1000/000144-4sfGRn-Radial_Blur/thumbnail.jpg`
