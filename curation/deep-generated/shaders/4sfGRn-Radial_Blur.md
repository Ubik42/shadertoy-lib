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

## 二次复查记录

这条是屏幕空间后处理里的最小径向模糊案例，也带有明确使用限制，只适合机制学习。核心结构非常直接：`deform(p)` 先用时间正弦扰动 uv，并用 `sqrt(1+r*r)` 让纹理产生非线性拉伸；`mainImage` 再从当前像素位置沿 `center - p` 方向走 64 步，每一步采样一次 `deform(s)` 并用 `w *= .99` 逐步衰减。结果就是向中心汇聚/向外发散的 streak。

教学上要把它和普通 blur 分开讲。普通卷积在局部邻域取样，径向 blur 沿中心方向取样，视觉含义更接近速度线、爆炸、跃迁、拉焦或镜头冲击。它先 deform 再 blur，所以条带不是机械直线，而有流动纹理。这个顺序很适合迁移成自有实现：先定义中心点和采样方向，再选择采样次数、权重衰减、输入纹理或程序图案，最后做色彩归一。

局限是它完全依赖输入纹理和固定中心，缺少深度/速度 buffer，也没有边界保护和 HDR 管理。手册中应该把它作为“径向采样思想”的短案例，而不是可直接拿去产品里用的代码。若前端效果库要实现类似功能，应重写自有版本并支持可调中心、采样数、强度和输入源。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4sfGRn-Radial_Blur.md`
- Local folder: `assets/love-top-1000/000144-4sfGRn-Radial_Blur`
- Thumbnail: `assets/love-top-1000/000144-4sfGRn-Radial_Blur/thumbnail.jpg`

## 质量审计记录

审计结论：这是受限源码的屏幕空间径向模糊机制示例，只适合学习中心方向多采样的思想。它应放在 postprocess/radial blur 章节，并明确需要用自有实现和自有纹理重写。

教学拆解应按两步讲：`deform(p)` 先用时间正弦和半径项扭曲输入纹理坐标，产生流动纹理；`mainImage` 再沿 `center - p` 方向做 64 次采样，权重逐步 `w *= .99` 衰减，得到向中心汇聚/向外发散的 streak。这个采样方向区别于局部卷积 blur。

质量边界：依赖输入纹理、固定中心、无深度/速度 buffer、无 HDR/边界保护，且源码注释有使用限制。手册中应只保留“径向采样方向 + 权重衰减 + 预变形”的机制。
