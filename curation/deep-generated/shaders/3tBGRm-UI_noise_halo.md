# UI noise halo

```yaml
id: 3tBGRm
name: UI noise halo
author: magician0809
source_url: https://www.shadertoy.com/view/3tBGRm
local_folder: assets/love-top-1000/000291-3tBGRm-UI_noise_halo
render_sample: artifacts/render-samples/3tBGRm-UI_noise_halo.png
deep_status: reviewed_visual_and_code_ui_noise_glow_ring_alpha_quality
```

## 视觉判断

截图是一个很适合 UI 的发光圆环：底色黑，环体从蓝到紫渐变，左下角有更亮的高光，外侧 halo 柔和扩散。相比 Total Noob，这个环更偏产品界面中的 loading/energy ring，而不是彩虹色教学图形。

## 代码理解

单 Image pass。`draw` 先计算极坐标角度和半径，再用 `snoise3(vec3(uv * noiseScale, time * .5))` 给圆环半径增加细微噪声，得到不完全规则的边缘。`light1` 和 `light2` 是两个不同衰减曲线：一个用于整体环光，一个用于绕环运动的亮点。

颜色由 `color1/color2/color3` 混合：角度加时间控制蓝紫过渡，噪声环光决定从背景色向主色过渡，移动高光再叠加亮度。`extractAlpha` 把颜色最大通道转为 alpha，最后在 `mainImage` 里按 alpha 与背景混合。

## 重写简介

一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。

## 可复用技巧

- 给圆环半径加低幅噪声，可以让 UI glow 不那么机械。
- 亮点可以看作沿圆周运动的小光源，再乘以环体距离衰减。
- 从 RGB 提取 alpha 适合把程序 glow 当作可叠加 UI 元素。
- `innerRadius`、`noiseScale`、颜色组可以直接变成 UI 控件参数。

## 局限

- 只处理单个中心圆环，没有响应式布局或多实例管理。
- 噪声和颜色参数写死在 shader 内，作为组件复用时需要外部 uniform 化。
- 没有文字、图标或真实 UI 状态语义，只是视觉 halo 核心。

## 二次复查记录

UI noise halo 是“产品 UI 发光环”的实用样本。相比 Total Noob 的彩虹极坐标练习，它更接近界面里的 energy ring/loading ring：颜色克制、边缘有噪声、有一个绕环移动的高光，并且最后通过 alpha 抽取和背景混合输出。教学时应放在 2D UI shader 或 glow 组件章节。

`draw` 先用 `atan` 和 `length` 得到角度与半径，再用 `snoise3(vec3(uv * noiseScale, time*.5))` 生成随时间变化的半径扰动。`r0 = mix(..., n0)` 决定当前角度上的环半径，`d0 = distance(uv, r0 / len * uv)` 则把像素到噪声圆环的距离转成发光强度。这个写法比简单 `abs(length(uv)-r)` 更有有机感。

光照层分成两个函数：`light1` 用线性衰减生成整体环光，`light2` 用二次衰减生成更集中的运动高光。高光位置 `vec2(cos(a), sin(a))*r0` 沿当前噪声半径移动，所以它不会完全脱离环体。颜色在 `color1/color2/color3` 之间按角度、环光和高光混合，最终 `extractAlpha` 用最大通道提取 alpha，便于叠加到黑底或 UI 背景。

复用时应把 `innerRadius`、`noiseScale`、颜色组、高光速度和强度全部 uniform 化。若要在前端 UI 中多实例使用，还需要把中心、半径和像素密度参数化；但单个视觉核心已经很完整，适合作为能量环组件的起点。

## 后续复查重点

- 教学书中应和 Total Noob、Discoteq 2、Oblivion radar 组成“2D UI 光效基础组”。
- 可补一段“从 RGB 提取 alpha 的利弊”：方便叠加，但亮度和透明度耦合。
- 前端标签建议增加 ui-glow-ring、noise-radius、alpha-extraction。

## 质量审计记录

这篇应归入“2D UI 发光环 / 噪声半径 / alpha 抽取”。它与 Total Noob 同样使用极坐标，但目标更偏产品界面组件：蓝紫配色、柔和 halo、低幅噪声边缘和绕环移动高光。

`draw()` 先计算角度和半径，再用 `snoise3(vec3(uv*noiseScale,time*.5))` 生成随时间变化的半径扰动。`d0` 表示像素到噪声圆环的距离，`light1()` 负责整体环光；移动高光用 `vec2(cos(a),sin(a))*r0` 固定在当前噪声半径上，再用 `light2()` 产生更集中的亮点。

颜色在 `color1/color2/color3` 之间按角度、环光和高光混合，最后 `extractAlpha()` 从 RGB 最大通道抽出 alpha 并归一化颜色。这种方式便于把 glow 当 UI 元素叠加，但透明度和亮度会耦合，产品组件化时要谨慎。

源码未发现标准许可声明，噪声函数来自另一个 Shadertoy 条目。教材适合把它作为 Total Noob 的下一步：从极坐标色环发展到可参数化的能量环/loading ring。
