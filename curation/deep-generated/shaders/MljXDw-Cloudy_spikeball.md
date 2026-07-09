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

## 视觉判断

截图是黑底上的白色云团球，边缘有柔软的絮状突起，中心半透明但整体形状保持球状。当前角度下 spike 不像硬刺，更像由噪声密度形成的毛边云球。

这是体积云密度积分，不是表面 SDF 光照；主体靠密度累积和 alpha 形成。

## 代码理解

单 Image pass，输入一张纹理。`pn` 实现噪声，`fpn` 把多个尺度的噪声叠加；`spikeball` 给出带尖刺/扰动的球形基底，`f` 把 spikeball 与高频噪声合成最终密度函数。

`mainImage` 沿射线做 64 步左右的体积积分。每步计算局部密度 `ld` 和权重，累积颜色与总密度 `td`，再根据最小步长前进。它更接近 “volume marching of density field” 而不是 sphere tracing。

## 重写简介

一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。

## 可复用技巧

- 体积物体可从简单球形密度出发，再加噪声扰动边界。
- `ld/td` 分离便于控制局部密度和累计透明度。
- 对云团类效果，黑底灰白调色能先验证密度场，再替换复杂光照。
- 固定 64 步体积积分是质量和性能之间的直观折中。

## 局限

- 光照很简化，缺少真实多重散射和自阴影层次。
- 依赖纹理/噪声参数，边缘形状可控性有限。
- 当前截图更像 cloudy ball，spike 特征不算强，需要动态或参数复查。

## 二次复查记录

这条应放在“体积密度物体 / 云状边界”章节。它的 `spikeball` 不是普通球 SDF：先把方向归一化，再与一组预设方向向量做点积，取最大值并提升到很高次方，得到沿若干方向突出的尖刺 envelope。这个 envelope 再影响球半径，因此主体仍是球，但边界会出现放射状毛边。

`f` 将 spikeball 坐标旋转并叠加三层 texture noise。主循环不是 sphere tracing 命中表面，而是 volume marching：每步取 `l=f(p)*0.5`，当 `l<h` 时把 `h-l` 转成局部密度 `ld`，再按剩余透明度 `(1-td)` 累加颜色和总密度。`td < .95` 是提前终止条件，避免已经接近不透明时继续浪费步数。

教学时应把它和 SDF 表面云球分开。这里没有法线光照，也没有相函数散射，白色体积来自密度累计；`SCATTERING` 分支也只是非常简化的亮度修正。它适合讲“从距离函数借一个壳层密度场，再沿 ray 积分”，是云、烟、能量团之间的过渡案例。

## 后续复查重点

- 标签建议：体积积分、density field、spike envelope、texture noise、透明度累积、云球。
- 可补充 `ld=(h-l)*step(l,h)` 的解释，说明距离如何转成局部密度。
- 若后续补动态图，应检查尖刺随时间呼吸的可见性，静帧里 spike 偏弱。

## 质量审计记录

审计结论：这篇应归入 texture-noise volume marching / spike-envelope density shell / cloudy boundary object。它借用距离函数控制壳层位置，但最终画面来自密度积分，不是 SDF 表面光照。

教学手册中建议先讲 `spikeball`：方向向量与多组预设法线点积，取最大值并 `pow(...,140.)`，得到少数方向凸出的 envelope；`f` 再旋转坐标并叠加 `fpn(p*50.+iTime*15.)` 的 texture noise，使硬 envelope 变成絮状云边。主循环里 `l=f(p)*0.5` 后用 `ld=(h-l)*step(l,h)` 把“离壳层有多近”转成局部密度，再按 `(1-td)` 累积颜色与总透明度。

质量边界：源码是从 GLSL Sandbox/pouet 版本改写而来，并使用 IQ 风格纹理噪声，未见明确许可证。`SCATTERING` 默认关闭，当前效果没有真实相函数、自阴影或多重散射；前端应显示 texture 输入依赖。
