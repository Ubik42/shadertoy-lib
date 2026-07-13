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

## 简介

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

## 视觉理解

截图显示一个带环行星悬在星空中，能看到大气、星点和环带。局部有一条竖向黑色/接缝状瑕疵，像本地渲染环境或精度/质量宏带来的采样问题；不过主体仍能判断为“从太空飞向行星表面”的大型场景。

它不是单纯画一个 Saturn 图标。源码目标是从太空、环带、海面、地形、大气到声音的完整飞行体验。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 超过 1400 行，Sound pass 生成风声。场景由多个成熟模块拼合：星空、行星球体、环带小行星、海面、地形、大气散射、镜头光斑和相机路径。

`cameraPath` 按时间段插值相机位置、目标和 up 向量。`mainImage` 先生成星空，再调用 `renderPlanet`，然后用 `renderAtmospheric` 叠大气。`renderPlanet` 根据相机是否接近表面切换细节：远处看球体和云/海/地形整体，近处调用 `renderTerrain` 或 `renderSea`。环带部分用 DDA 式体素遍历和 hash 分布小天体，不是贴一张环纹理。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：星空、星云、行星与宇宙尺度、水体与海面、地形、山谷、沙漠与自然场景。难度 5，定位：综合案例。

学习说明：

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

学习要点：
- 先读质量宏，再读视觉模块：海面步数、地形步数、环带体素步数、fbm 层数和大气采样数共同决定它能不能在本地跑出完整效果。
- `maxd` 是全场景遮挡管理器，星空、行星球面、近景海面/地形、大气和环带都通过当前最近距离决定是否继续覆盖画面。
- 行星尺度不能只靠一个 marcher 硬撑，远景球体/云层/陆海色与近景 `renderSea`、`renderTerrain` 的高度分级是核心结构。
- 环带有远近两套表达：远处是连续噪声带，近处才用体素 DDA 和 hash 小行星生成可读细节。
- Sound pass 的风声不是装饰项，它说明大型空间飞行 shader 可以把视觉相机路径、速度感和程序音频作为同一个体验设计。

练习方向：
- 第一阶段先画模块图。标出 `cameraPath`、`renderPlanet`、`renderAtmospheric`、`renderSea`、`renderTerrain`、`renderRing`、Sound pass 和 `maxd`，把它当作大型 shader 场景调度案例阅读。
- 第二阶段做质量宏实验。分别降低海面步数、地形步数、环带体素步数、大气采样和 fBM 层数，记录哪一项最先破坏画面可信度、哪一项最影响本地性能。
- 第三阶段调试遮挡管理。把 `maxd`、命中模块 id 或当前最近距离输出成伪色，确认星空、行星球面、近景海面/地形、大气和环带之间的覆盖顺序。
- 第四阶段单独复刻尺度切换。只做远景球体、云/陆海贴色和近景高度场，观察相机从太空靠近地表时为什么不能用单一 marcher 硬撑全尺度。
- 第五阶段拆近景地表。分别实现 `renderSea` 和 `renderTerrain`，让海面波形、陆地高度、雾和相机高度互相适配，检查低质量宏下会出现哪些接缝或黑带。
- 第六阶段做最小环带实验。远处用连续噪声环带，近处用体素格内 hash 小行星，按相机距离切换两种表达，记录切换距离和密度如何影响可信度。
- 第七阶段阅读大气散射。单独调太阳方向、行星半径、大气厚度和采样数，导出太空视角、地平线视角和近地视角三组图，把“大气是遮挡层也是光照层”的关系写清楚。
- 第八阶段处理声音和样张边界。单独听/看 Sound pass 的风声，把它作为速度感和空间尺度的体验补充；同时记录本地预览接缝/黑带瑕疵，教学时按行星、大气、海面、环带、相机路径和声音拆章学习。

### 学习拆解与前端展示补充

- 增加 large-scene module graph。显示 `cameraPath`、星空、`renderPlanet`、`renderSea`、`renderTerrain`、`renderAtmospheric`、`renderRing`、Sound pass 和 `maxd` 遮挡管理。
- 做 quality-budget dashboard。列出海面步数、地形步数、环带体素步数、fbm 层数、大气采样和本地 `VERY_LOW_QUALITY/HIDE_TERRAIN` 对画面的影响。
- 建 scale-switch inspector。按相机高度展示远景球体/云海贴色、近景海面、近景地形、环带远景连续带、近景小行星 DDA 的切换距离和当前模块 ID。
- 做 atmosphere-ring integration 对照。单独显示大气散射、环带阴影、星空背景、镜头 flare、风声 Sound pass 与本地黑带/接缝问题记录。
- 前端展示建议：提供 module graph、current-hit/maxd debug overlay、quality macro controls、space-to-surface timeline、ring far/near mode split、sound-pass monitor、CC BY-NC-SA badge 和“大型行星飞行综合场景需按模块学习”提示。

## 其他信息

### 可复用技巧

- 大场景可以拆成独立求交模块，再由 `maxd` 控制遮挡顺序。
- 根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。
- 环带可以用 hash + 体素步进生成小行星群，避免依赖模型资产。
- Sound pass 可用噪声生成风声，给飞行场景补足沉浸感。

### 局限

- 本地截图有接缝/黑带瑕疵，需要后续用更高质量宏或原站环境复核。
- 代码体量大且混合了多个作者技术，后续重用必须保留来源和许可证约束。
- 这类综合场景不适合直接作为“单一技巧”训练样本，应拆成行星、大气、海面、环带等子主题理解。

### 二次复查记录

这篇是“大场景模块化组织”的重要案例。源码开头就通过质量宏控制海面步数、地形步数、小行星步数、环带体素步数、fbm 层数和大气散射采样数；本地默认是 `VERY_LOW_QUALITY`，甚至会隐藏近景地形，所以截图中的瑕疵和细节缺失不能等同于原设计能力。教学上应先讲质量宏和成本预算，再讲画面模块。

主渲染通过 `maxd` 管理遮挡顺序：星空先给背景，`renderPlanet` 命中球体或近地形后更新距离，`renderAtmospheric` 根据当前距离叠大气，`renderRing` 再处理环带并与大气混合。行星内部还按相机高度切换：远处用球体交点、fbm 陆海/极地色和云层；接近海面或地形时才进入 `renderSea`/`renderTerrain` 的详细求交。这个高度分级是行星 shader 的关键，不然从太空到地表的尺度差会把步数吃光。

环带是另一个亮点。远处环带用平面相交和噪声密度做连续带，近处才进入体素 DDA，随机挑选网格里的小行星并对每颗做球形追踪、布尔削减和噪声位移。大气散射还会考虑环带阴影，镜头最后叠 flare、黑边和 gamma。它应作为“空间尺度管理”的教材：同一场景里同时存在球体解析相交、近景 raymarch、体积散射、体素遍历和时间相机路径，必须靠模块边界和距离优先级保持可读。

### 质量审计记录

本轮复核把它稳定归入“大型行星飞行场景 / 模块化空间尺度管理”。本地样张存在明显黑带/接缝瑕疵，但源码默认 `VERY_LOW_QUALITY` 且定义了 `HIDE_TERRAIN`，因此样张不能代表完整高质量路径；分类以源码模块结构为主。

核心学习价值是大型 shader 的模块边界。`cameraPath()` 控制从太空到近地的时间路径，`renderPlanet()` 根据相机高度切换远景球体、近景海面和地形，`renderAtmospheric()` 做大气散射，`renderRing()` 在远处连续环带和近处小行星体素遍历之间切换，Sound pass 用程序噪声生成风声。`maxd` 负责协调星空、行星、大气、环带之间的遮挡顺序。

源码包含 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License 注释，并列出多个来源模块。知识库中按 CC BY-NC-SA 综合场景标记，适合拆成行星、大气、海面、环带、相机路径和声音几个子主题学习。
