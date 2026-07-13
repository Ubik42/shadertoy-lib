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
```

## 简介

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

## 视觉理解

本地截图是一张彩色矩形石板/织物砖块平铺图：画面由大量大小不等的圆角矩形块组成，颜色在黄、绿、橙、红、灰之间变化，每块内部叠加了高频纤维/划痕纹理，块与块之间有暗色缝隙和轻微边缘高光。它是算法 tiling 展示，不是三维地面渲染。

原始描述强调 tile IDs、sizes、UVs：重点是如何从任意位置得到当前砖块 id、尺寸和局部 UV，而不是只画一张随机砖纹。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 与 `Voronoi - basic`、`Straight Flagstone Tiles` 的 3D raytraced 版本链接成 tiling 专题。
- 抽出 tile id/uv 计算函数，供地面、墙砖、玻璃格栅和 UI mosaics 复用。
- 给 viewer 增加可切换宏/variant 的实验入口，方便查看 `SHOW_ID`、`SHOW_UV` 调试视图。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。

学习说明：

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

学习要点：
- 程序 tile 不只输出颜色，最好同时输出 `id`、`size`、`local UV` 和边界距离，后续材质会更好接。
- 从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。
- 局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。
- 边界距离负责缝隙、圆角、边缘高光和 debug grid，是 tile 材质的核心辅助量。
- 调试宏如 `SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 对写 tiling 算法很有价值，建议保留。

练习方向：
- 第一阶段做规则 tile 数据。用规则矩形网格输出 tile id、tile size 和局部 UV，分别做 `SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 调试视图。
- 第二阶段加入随机 span。让矩形砖块宽高不等，并确认 id 在滚动、动画 span 和分辨率变化时保持稳定。
- 第三阶段实现 local UV。用 `puv = (uv - id - s0) / s` 为每块砖生成 local UV，并用同一纹理在每块砖内重置采样，比较全局 UV 与局部 UV 的材质差异。
- 第四阶段利用边界距离。用边界距离做暗色缝隙、圆角、轻微边缘高光和 debug checker，对比无边界信息的纯色 tile。
- 第五阶段整理调试宏。添加 `SHOW_GRID`、`SHOW_CHECKER`、`SHOW_UV`、`SHOW_ID` 四个开关，作为后续所有 tiling shader 的调试习惯。
- 第六阶段做材质变体。保持 tile 数据不变，生成石板、地砖、陶瓷、UI 拼贴四种风格，观察 local UV 与边界距离的复用价值。
- 第七阶段写来源边界。复用时保留 David Hoskins hash 的 MIT 来源说明，并标明这是 2D pattern/material demo，不含真实厚度、法线或 3D raytrace。
- 增加 tile 数据检查器。鼠标指向一块砖时显示 tile id、size、local UV、到四条边的距离和颜色种子，把“看起来随机”的石板还原成可验证的数据结构。
- 做 span 稳定性测试。分别测试静止、缓慢滚动、快速缩放和动画 span 四种状态，记录 tile identity 是否闪烁，明确哪些随机输入适合静态材质。
- 做纹理缝合压力测试。用高频织物、石纹和棋盘纹分别走 global UV 与 local UV，观察每块砖重置采样、边缘 padding、圆角缝隙对重复感和接缝的影响。
- 将 tile 数据迁移到 PBR 材质管线。用 id 控制色相/粗糙度，用 local UV 采样贴图，用边界距离控制缝隙 AO/高度，把原始 2D pattern 改写成可接 albedo、normal、roughness、height 的材质模板。
- 前端学习页建议提供 `ID / UV / GRID / MATERIAL` 四个视图切换，并在最终材质旁边常驻显示局部 UV 和边界距离小面板，避免用户只看成普通地砖图案。

### 学习拆解与前端展示补充

- 增加 tile-data inspector。鼠标指向时显示 tile id、size、local UV、四边距离、颜色种子、随机 span 和当前调试宏状态。
- 做 span-stability lab。对比规则网格、静态随机 span、滚动、缩放、动画 span 下的 tile identity 是否闪烁。
- 建 local-vs-global UV panel。用高频织物、石纹、棋盘纹分别比较 global UV 连续采样和每块 local UV 重置采样的接缝与重复感。
- 做 material-pipeline extension。把 id 接色相/粗糙度，local UV 接 albedo/normal，边界距离接缝隙 AO/height，扩展成 PBR 材质模板。
- 前端展示建议：提供 ID/UV/GRID/MATERIAL 四视图、tile hover data panel、span animation toggle、local/global texture compare、edge-distance controls、MIT hash attribution badge 和“程序 tile 数据结构非单纯石板贴图”提示。

## 其他信息

### 可复用技巧

- 程序 tile 不只输出颜色，最好同时输出 `id`、`size`、`local UV` 和边界距离，后续材质会更好接。
- 从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。
- 局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。
- 调试宏如 `SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 对写 tiling 算法很有价值，建议保留。

### 局限

- Common 中 `hash12()` 来自 David Hoskins 的 MIT Hash without Sine，复用时保留许可文本。
- 这是 2D pattern demo，不含真实法线、位移、光照或 3D raytraced 厚度。
- 当前 `ANIMATED` 会让砖块尺寸随时间变化，做静态材质时需要关闭或固定随机 span。
- 视觉依赖输入纹理，换材质纹理后边缘高光和织物感会变化。

### 二次复查记录

这篇应放在“程序化 tiling 输出结构”的章节。它的核心不只是画矩形石板，而是对任意位置求出当前 tile 的 `id`、`size`、`local UV` 和边界距离。只要有这些数据，颜色、纹理、缝隙、调试视图和后续材质都能稳定接上。

`randSpan` 决定不规则矩形的分割位置，主函数通过两次 span 判断当前点属于哪个 tile，再从 tile id 周围四个 corner span 推导尺寸。`puv = (uv - id - s0) / s` 是关键：纹理在每块砖内重新归一化，避免输入纹理跨越所有砖块而削弱分块感。

这篇很适合教学“调试视图也是算法的一部分”。`SHOW_ID`、`SHOW_UV`、`SHOW_GRID` 这些宏能直接验证 tile identity 和局部坐标是否正确。对于材质类 shader，能看到 id/uv 往往比最终颜色更重要。

### 质量审计记录

审计结论：这是程序化矩形石板 tiling 的数据结构教学案例，含 MIT hash 组件并依赖外部纹理。它应放在材质 tiling/纹理坐标章节，重点是 tile id、size、local UV 和边界距离的稳定输出。

教学拆解应从 `randSpan` 与 tile 归属开始：随机 span 决定不规则矩形分割，当前点先求所属 tile id，再由周围 corner span 推导尺寸；`puv = (uv - id - s0) / s` 把每块砖归一到局部 UV，随后才能做独立纹理采样、稳定调色、圆角缝隙和调试视图。

质量边界：这是 2D pattern，不包含真实法线/位移/光照；动画 span 做静态材质时需固定。手册中应强调 `SHOW_ID/SHOW_UV/SHOW_GRID` 这类调试宏是 tiling 算法教学的一部分。
