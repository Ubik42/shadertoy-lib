# Cloudy spikeball

```yaml
id: MljXDw
name: Cloudy spikeball
author: Duke
source_url: https://www.shadertoy.com/view/MljXDw
local_folder: assets/love-top-1000/000187-MljXDw-Cloudy_spikeball
render_sample: artifacts/render-samples/MljXDw-Cloudy_spikeball.png
deep_status: reviewed_visual_and_code
```

## 简介

一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。

## 视觉理解

截图是黑底上的白色云团球，边缘有柔软的絮状突起，中心半透明但整体形状保持球状。当前角度下 spike 不像硬刺，更像由噪声密度形成的毛边云球。

这是体积云密度积分，不是表面 SDF 光照；主体靠密度累积和 alpha 形成。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理。`pn` 实现噪声，`fpn` 把多个尺度的噪声叠加；`spikeball` 给出带尖刺/扰动的球形基底，`f` 把 spikeball 与高频噪声合成最终密度函数。

`mainImage` 沿射线做 64 步左右的体积积分。每步计算局部密度 `ld` 和权重，累积颜色与总密度 `td`，再根据最小步长前进。它更接近 “volume marching of density field” 而不是 sphere tracing。

### 教学拆解建议

- 标签建议：体积积分、density field、spike envelope、texture noise、透明度累积、云球。
- 可补充 `ld=(h-l)*step(l,h)` 的解释，说明距离如何转成局部密度。
- 若后续补动态图，应检查尖刺随时间呼吸的可见性，静帧里 spike 偏弱。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。

学习说明：

一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。

学习要点：
- `spikeball` 先用若干方向向量的点积和高次方构造放射状 envelope，再把它变成球形密度边界。
- `f` 将 spike envelope 与多尺度纹理噪声混合，硬尖刺因此软化成絮状云边，而不是普通 SDF 表面。
- 主循环是体积 marching：`ld` 表示当前步局部密度，`td` 表示已经累计的不透明度，两者分离后更容易控制厚度和提前退出。
- `ld=(h-l)*step(l,h)` 把“离壳层有多近”转成局部密度，适合学习距离场如何被改造成体积密度。
- 黑底灰白调色先验证密度结构，再考虑复杂散射；当前光照不是完整 single scattering。

练习方向：
- 先做一个普通球形密度体，再加入少数方向向量形成 spike envelope，对比球边界和放射边界。普通球只提供体积轮廓，方向向量点积和高次方才会产生少数放射状凸起。
- 将 envelope 与多尺度噪声混合，调高/调低噪声幅度，观察硬刺如何变成云状毛边，并保存 spike 较明显的参数组。噪声太弱像硬刺球，太强会把 spike 淹没成普通云球；中间参数最能体现主题。
- 实现 `ld/td` 的 front-to-back 体积累积，并显示局部密度、累计 alpha 和最终颜色三种调试图。`ld` 是当前步局部密度，`td` 是已经积累的不透明度，二者分开调试能看清厚度控制和 early-out。
- 在固定 32、64、96 步之间切换，比较云球边缘质量、内部层次和性能成本。步数少边缘会断层，步数多细节更稳但成本更高；这个案例适合讲体积步数和观感的权衡。
- 最后打开/关闭简化 scattering 分支或自定义亮度修正，明确当前效果主要来自密度累计而非真实多重散射。黑底灰白版本先验证密度结构，再谈复杂光照。
- 做动态复查截图或短录屏，检查尖刺随时间呼吸是否可见；单帧如果只像 cloudy ball，需要在教学页写明参数和取帧限制。这个条目的可读性很依赖时间和参数。
- 增加 envelope 形状库。把方向向量数量、高次方指数和球壳半径分别调成少刺、密刺、柔刺和几乎无刺四版，记录 spikeball 从几何符号变成云状物体的临界点。
- 做光照升级对照。在同一密度场上尝试单次散射、自阴影和简单相函数，比较哪些改动真正增强体积厚度，哪些只是把灰白云球调亮；这能衔接到更严肃的体积云章节。

### 学习拆解与前端展示补充

- 这篇应作为 spike envelope 转体积密度的云球案例。前端要明确它是 volume marching，不是 SDF 表面命中。
- Envelope 要单独显示：普通球、方向点积最大值、高次方 spike、球壳半径、噪声混合前后的边界。
- 体积累积要拆：local density `ld`、累计透明度 `td`、剩余透射率、early-out 位置和最终颜色。
- 参数页要包含少刺/密刺/柔刺/无刺、噪声弱/中/强、32/64/96 步、黑底/灰底/场景背景四组对照。
- 前端展示建议：做成“Cloudy Spikeball 密度壳页”，包含 envelope 形状库、density 切片、`ld/td` 累积曲线、采样数对照、简化 scattering 开关和纹理输入依赖提示。

## 其他信息

### 可复用技巧

- 体积物体可从简单球形密度出发，再加噪声扰动边界。
- `ld/td` 分离便于控制局部密度和累计透明度。
- 对云团类效果，黑底灰白调色能先验证密度场，再替换复杂光照。
- 固定 64 步体积积分是质量和性能之间的直观折中。

### 局限

- 光照很简化，缺少真实多重散射和自阴影层次。
- 依赖纹理/噪声参数，边缘形状可控性有限。
- 当前截图更像 cloudy ball，spike 特征不算强，需要动态或参数复查。

### 二次复查记录

这条应放在“体积密度物体 / 云状边界”章节。它的 `spikeball` 不是普通球 SDF：先把方向归一化，再与一组预设方向向量做点积，取最大值并提升到很高次方，得到沿若干方向突出的尖刺 envelope。这个 envelope 再影响球半径，因此主体仍是球，但边界会出现放射状毛边。

`f` 将 spikeball 坐标旋转并叠加三层 texture noise。主循环不是 sphere tracing 命中表面，而是 volume marching：每步取 `l=f(p)*0.5`，当 `l<h` 时把 `h-l` 转成局部密度 `ld`，再按剩余透明度 `(1-td)` 累加颜色和总密度。`td < .95` 是提前终止条件，避免已经接近不透明时继续浪费步数。

教学时应把它和 SDF 表面云球分开。这里没有法线光照，也没有相函数散射，白色体积来自密度累计；`SCATTERING` 分支也只是非常简化的亮度修正。它适合讲“从距离函数借一个壳层密度场，再沿 ray 积分”，是云、烟、能量团之间的过渡案例。

### 质量审计记录

审计结论：这篇应归入 texture-noise volume marching / spike-envelope density shell / cloudy boundary object。它借用距离函数控制壳层位置，但最终画面来自密度积分，不是 SDF 表面光照。

教学手册中建议先讲 `spikeball`：方向向量与多组预设法线点积，取最大值并 `pow(...,140.)`，得到少数方向凸出的 envelope；`f` 再旋转坐标并叠加 `fpn(p*50.+iTime*15.)` 的 texture noise，使硬 envelope 变成絮状云边。主循环里 `l=f(p)*0.5` 后用 `ld=(h-l)*step(l,h)` 把“离壳层有多近”转成局部密度，再按 `(1-td)` 累积颜色与总透明度。

质量边界：源码是从 GLSL Sandbox/pouet 版本改写而来，并使用 IQ 风格纹理噪声，未见明确许可证。`SCATTERING` 默认关闭，当前效果没有真实相函数、自阴影或多重散射；前端应显示 texture 输入依赖。
