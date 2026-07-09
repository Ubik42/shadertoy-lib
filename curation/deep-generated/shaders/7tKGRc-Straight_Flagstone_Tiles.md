# Straight Flagstone Tiles

```yaml
id: 7tKGRc
name: Straight Flagstone Tiles
author: gelami
source_url: https://www.shadertoy.com/view/7tKGRc
local_folder: assets/love-top-1000/000147-7tKGRc-Straight_Flagstone_Tiles
thumbnail: assets/love-top-1000/000147-7tKGRc-Straight_Flagstone_Tiles/thumbnail.jpg
render_sample: artifacts/render-samples/7tKGRc-Straight_Flagstone_Tiles.png
deep_status: reviewed_visual_and_code_texture_input_mit_component
draft_source: curation/generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md
```

## 视觉判断

本地截图是一张彩色矩形石板/织物砖块平铺图：画面由大量大小不等的圆角矩形块组成，颜色在黄、绿、橙、红、灰之间变化，每块内部叠加了高频纤维/划痕纹理，块与块之间有暗色缝隙和轻微边缘高光。它是算法 tiling 展示，不是三维地面渲染。

原始描述强调 tile IDs、sizes、UVs：重点是如何从任意位置得到当前砖块 id、尺寸和局部 UV，而不是只画一张随机砖纹。

## 代码理解

这是 Common + Image。Common 提供 `smin/smax`、iq cosine palette 和 David Hoskins 的 MIT `hash12()`；Image 实现 asymmetric rectangular flagstone tiling。

关键路径：

- `randSpan(p)` 根据 tile grid 点返回一个 0.2 到 0.8 左右的 span；启用 `ANIMATED` 时 span 随时间变化。
- `mainImage()` 先把屏幕坐标转成 tiling 空间，`SCROLLING` 时整体随时间平移。
- 通过两次随机 span 判断当前点落在哪个不规则矩形区域，并算出 `id`。代码先确定 tile id，再由 id 周围四个 corner 的 span 推导尺寸。
- `puv = (uv - id - s0) / s` 是当前 tile 的局部 UV；这样每块砖都能独立采样同一张纹理，避免全局纹理贯穿所有块。
- `b = (.5 - abs(puv - .5)) * s` 计算到砖边界的距离，用 `smin()` 做圆角/软边。
- `texture(iChannel0, puv)` 给每块砖内部叠加材质纹理，`palette(hash12(id))` 用 tile id 生成稳定色相。
- `GLOW`、`SHOW_CHECKER`、`SHOW_GRID`、`SHOW_ID`、`SHOW_UV` 等宏提供调试视图。

这个样本适合学习“procedural tiling 的数据输出”：不仅要知道边界距离，还要得到 tile id、tile size 和 local UV，这样后续才能给每块砖做独立材质。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/bd6464771e47eed832c5eb2cd85cdc0bfc697786b903bfd30f890f9d4fc36657.jpg | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

## 可复用技巧

- 程序 tile 不只输出颜色，最好同时输出 `id`、`size`、`local UV` 和边界距离，后续材质会更好接。
- 从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。
- 局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。
- 调试宏如 `SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 对写 tiling 算法很有价值，建议保留。

## 局限

- Common 中 `hash12()` 来自 David Hoskins 的 MIT Hash without Sine，复用时保留许可文本。
- 这是 2D pattern demo，不含真实法线、位移、光照或 3D raytraced 厚度。
- 当前 `ANIMATED` 会让砖块尺寸随时间变化，做静态材质时需要关闭或固定随机 span。
- 视觉依赖输入纹理，换材质纹理后边缘高光和织物感会变化。

## 后续复查重点

- 与 `Voronoi - basic`、`Straight Flagstone Tiles` 的 3D raytraced 版本链接成 tiling 专题。
- 抽出 tile id/uv 计算函数，供地面、墙砖、玻璃格栅和 UI mosaics 复用。
- 给 viewer 增加可切换宏/variant 的实验入口，方便查看 `SHOW_ID`、`SHOW_UV` 调试视图。

## 二次复查记录

这篇应放在“程序化 tiling 输出结构”的章节。它的核心不只是画矩形石板，而是对任意位置求出当前 tile 的 `id`、`size`、`local UV` 和边界距离。只要有这些数据，颜色、纹理、缝隙、调试视图和后续材质都能稳定接上。

`randSpan` 决定不规则矩形的分割位置，主函数通过两次 span 判断当前点属于哪个 tile，再从 tile id 周围四个 corner span 推导尺寸。`puv = (uv - id - s0) / s` 是关键：纹理在每块砖内重新归一化，避免输入纹理跨越所有砖块而削弱分块感。

这篇很适合教学“调试视图也是算法的一部分”。`SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 这些宏能直接验证 tile identity 和局部坐标是否正确。对于材质类 shader，能看到 id/uv 往往比最终颜色更重要。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md`
- Local folder: `assets/love-top-1000/000147-7tKGRc-Straight_Flagstone_Tiles`
- Thumbnail: `assets/love-top-1000/000147-7tKGRc-Straight_Flagstone_Tiles/thumbnail.jpg`

## 质量审计记录

审计结论：这是程序化矩形石板 tiling 的数据结构教学案例，含 MIT hash 组件并依赖外部纹理。它应放在材质 tiling/纹理坐标章节，重点是 tile id、size、local UV 和边界距离的稳定输出。

教学拆解应从 `randSpan` 与 tile 归属开始：随机 span 决定不规则矩形分割，当前点先求所属 tile id，再由周围 corner span 推导尺寸；`puv = (uv - id - s0) / s` 把每块砖归一到局部 UV，随后才能做独立纹理采样、稳定调色、圆角缝隙和调试视图。

质量边界：这是 2D pattern，不包含真实法线/位移/光照；动画 span 做静态材质时需固定。手册中应强调 `SHOW_ID/SHOW_UV/SHOW_GRID` 这类调试宏是 tiling 算法教学的一部分。
