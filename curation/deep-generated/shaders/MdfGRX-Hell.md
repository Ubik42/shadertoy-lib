# Hell

```yaml
id: MdfGRX
name: Hell
author: iq
source_url: https://www.shadertoy.com/view/MdfGRX
local_folder: assets/love-top-1000/000501-MdfGRX-Hell
render_sample: artifacts/render-samples/MdfGRX-Hell.png
deep_status: reviewed_visual_and_code_restricted_inverted_volume_fire_smoke_quality
```

## 视觉判断

本地截图可信。画面是橙红色体积烟云，像向下坠入炽热云洞/火焰深处。没有硬表面，全部由半透明体积累积组成。

## 代码理解

单 Image pass，输入噪声纹理。`map` 先用 `den = 0.2 - p.y` 形成垂直密度趋势，然后做一次空间反演 `p = -7*p/dot(p,p)`，再按 den 和时间扭转 xz 平面。随后多层 texture noise 沿 y 方向随时间上移，累积成烟云密度。

`raymarch` 固定 150 步，从抖动起点开始前进，若 `col.w > 0` 就按 front-to-back alpha compositing 累积颜色。颜色从白热、橙红到灰色烟雾混合，最后用 color grade 和 vignette 强化深处感。

## 重写简介

一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。

## 可复用技巧

- 空间反演能把普通噪声场变成向中心坠落的深度结构。
- den 与高度绑定，可以给体积一个明确方向感。
- 前向 alpha 累积适合烟、云、火等半透明介质。
- ray 起点抖动能减轻固定步长 banding。

## 局限

- 作者有严格版权限制注释，文档仅做本地理解。
- 没有物理燃烧或流体状态。
- 体积颜色高度风格化，换主题需要重调密度和调色。

## 二次复查记录

Hell 是一个“用空间变换制造体积纵深”的短小范例。它没有几何表面，也没有速度场；`map(p)` 先用 `den = 0.2 - p.y` 建立向下/向上的密度倾向，然后把空间做反演 `p = -7*p/dot(p,p)`。这个反演会把普通噪声场拉成向中心坠落、越深越压缩的结构，是画面洞穴感和下坠感的核心。

反演之后，代码再按 `den - 0.25*iTime` 扭转 xz 平面，并让多层噪声沿 y 方向随时间移动。这样每个采样点看到的不是静止烟雾，而是被扭曲、上涌、翻卷的 3D noise。密度 `den = den + 4*f` 把高度趋势和噪声强度混合，颜色则从白热核心过渡到橙红和灰烟。

`raymarch` 是固定步长 150 次的 front-to-back alpha compositing。起点用像素 hash 做一点 dither，减少 banding；每步只在 `col.w > 0` 时累积，alpha 乘 0.6 控制厚度。它没有阴影、法线或光源求解，但靠色温、反演空间和透明累积就形成了足够强的体积深度。

迁移时可以把它归为“风格化体积通道”的模板：火焰云、魔法漩涡、地狱洞口、传送门内部、抽象烟雾都能用类似结构。要换主题，优先改空间变换和密度颜色，而不是增加复杂光照；如果要做物理火焰，则需要额外模拟温度、速度、浮力或至少引入可控的流场反馈。

## 质量审计记录

本轮复核把它稳定归入“空间反演体积火焰/烟云”。本地样张没有硬表面，只有橙红、灰烟和下坠感；源码中的 `map()` 先建立 `den = 0.2 - p.y`，再执行 `p = -7.0*p/dot(p,p)` 空间反演，随后扭转 xz 并叠加多层 3D noise。

它的学习价值是用几何空间变换制造体积纵深。固定步长 `raymarch()` 做 150 次 front-to-back alpha 累积，像素 hash 抖动起点减少 banding；颜色不依赖真实光照，而是按密度和高度在白热、橙红、灰烟之间混合。它适合放在风格化体积通道章节。

授权边界明确：源码带 iq 严格版权注释，并禁止训练 AI 模型。知识库中只做结构化学习分析，不把源码作为可复用资产。
