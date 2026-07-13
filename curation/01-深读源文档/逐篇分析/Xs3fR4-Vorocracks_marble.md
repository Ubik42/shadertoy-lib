# Vorocracks marble

```yaml
id: Xs3fR4
name: Vorocracks marble
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Xs3fR4
local_folder: assets/love-top-1000/000186-Xs3fR4-Vorocracks_marble
render_sample: artifacts/render-samples/Xs3fR4-Vorocracks_marble.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。

## 视觉理解

截图是黑白棋盘式 marble 板块，每个大块内部都有不规则裂纹网络。白色块上是灰黑裂纹，黑色块上是白灰裂纹，裂纹有粗细层级和分叉。

视觉核心是 Voronoi cracks 被 FBM 扭曲和分形化后形成的石材裂纹纹理。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`voronoi`/`voronoiB` 通过邻域 cell 搜索得到 Voronoi 距离和 id；`noise2/3`、`fbm2/3`、`fbm22`、`mfbm22` 提供 2D/3D 噪声和多分形位移。`mainImage` 里对 `CRACK_depth` 做层级循环，每层先用 `fbm22` 扭曲坐标，再取 `voronoiB` 生成裂纹。

最终颜色通过 tile id/hash、裂纹强度和棋盘式分块混合，形成黑白大理石裂纹。

### 教学拆解建议

- 标签建议：Voronoi border、crack mask、fbm22 warp、多层裂纹、程序 marble、材质纹理。
- 手册中应区别 `voronoi` 最近中心距离和 `voronoiB` 边界距离。
- 可补一个参数表，解释 `CRACK_slope/width/profile/depth` 各自控制什么。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。

学习要点：
- Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。
- 在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。
- 多层裂纹深度能生成主裂缝和细裂缝的层级。
- tile id/hash 可用于棋盘配色、材质随机或局部参数变化。

练习方向：
- 先实现普通 Voronoi F1，再实现 `voronoiB` 的 cell border distance，确认裂纹来自边界距离而不是最近点距离；把最近中心和边界距离分开可视化。
- 用 `CRACK_width`、`CRACK_slope`、`CRACK_profile` 把 border distance 压成 crack mask，并分别调试粗细、硬度和衰减；这些参数决定裂缝是细线、宽沟还是软边纹。
- 在 Voronoi 采样前加入 `fbm22` domain warp，比较直线人工裂缝和扭曲自然裂缝；warp 强度太大会破坏 cell 结构，太弱则过于机械。
- 用 `CRACK_depth` 叠多层裂纹，每层旋转/缩放坐标，形成主裂缝和细裂缝层级；单独输出每层裂纹和最终合成。
- 去掉黑白棋盘 demo 配色，改成石材、干土、冰裂三种 palette，验证算法骨架可迁移；棋盘反相只是展示手段，不是算法本体。
- 扩展一版法线/高度图：把 crack mask 转成凹陷高度，再用差分生成 normal，观察从 2D 纹理到材质的缺失环节。
- 与真实 Voronoi cell texture、普通 noise crack、手绘 crack mask 做对照，说明边界距离裂纹的优势和重复风险。
- 文档中标注源码许可未明，当前仍是纯 2D 纹理，没有厚度、真实石材 BRDF 或物理断裂；学习重点是 Voronoi border distance + domain warp + layered cracks。

## 其他信息

### 可复用技巧

- Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。
- 在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。
- 多层裂纹深度能生成主裂缝和细裂缝的层级。
- tile id/hash 可用于棋盘配色、材质随机或局部参数变化。

### 局限

- 当前是纯 2D 纹理，没有真实材质法线或体积厚度。
- 黑白棋盘分块很强，作为自然石材使用时需要减弱规则块感。
- 参数多且互相影响，重用时应先固定 Voronoi 裂纹再逐步加 warp。

### 二次复查记录

这条应归入“Voronoi 裂纹与多层程序材质”章节。`voronoiB` 不是只返回最近 cell 中心，而是先找最近中心，再遍历邻居估计到 cell 边界的距离；这个边界距离就是 crack mask 的核心。`VARIANT` 扩大中心 jitter 范围，让裂纹更不规则。

裂纹层级来自 `CRACK_depth` 循环。每一层先用 `fbm22` 生成二维位移 `D`，把坐标扭曲后送入 `voronoiB`，再用 `CRACK_slope`、`CRACK_width` 和 `CRACK_profile` 把边界距离压成裂缝强度。之后 `U *= 1.5 * rot(.37)` 改变下一层尺度和方向，形成主裂缝叠细裂缝的分形效果。

最终棋盘反相只是 demo 配色，不是裂纹算法本身。教学中应把它拆成三层：Voronoi border distance 产生裂缝骨架，FBM domain warp 破坏直线人工感，多层缩放叠加生成粗细层级。这样读者可以把同一裂纹骨架迁移到石材、干土、冰裂或陶瓷釉裂。

### 质量审计记录

审计结论：这篇应归入 Voronoi-border crack mask / FBM-warped marble texture / layered procedural fracture material。它的核心不是黑白棋盘配色，而是边界距离如何变成裂纹层级。

教学手册中建议把 `voronoi` 和 `voronoiB` 分开：前者找最近 cell 中心，后者先找最近中心，再遍历邻居用边界中垂线估计到 cell border 的距离；这个 border distance 才是 crack mask。`CRACK_depth` 循环中，每层先用 `fbm22` 扭曲坐标，再用 `CRACK_slope/width/profile` 把边界距离压成裂缝强度，并通过 `U *= 1.5 * rot(.37)` 改变下一层尺度和方向。粗裂缝叠细裂缝后，才出现截图中的分形石材裂纹。

质量边界：源码未见明确许可证，注释说明它是 Vorocracks 变体并整合了 cracks 示例。当前仍是纯 2D 纹理，没有法线、厚度、真实石材 BRDF；棋盘反相只是 demo 展示，不应作为算法本体。
