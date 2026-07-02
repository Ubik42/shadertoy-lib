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
