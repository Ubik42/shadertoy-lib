# Photoshop blends

```yaml
id: XdS3RW
name: Photoshop blends
author: ben
source_url: https://www.shadertoy.com/view/XdS3RW
local_folder: assets/love-top-1000/000150-XdS3RW-Photoshop_blends
thumbnail: assets/love-top-1000/000150-XdS3RW-Photoshop_blends/thumbnail.jpg
render_sample: artifacts/render-samples/XdS3RW-Photoshop_blends.png
deep_status: reviewed_visual_and_code_cc0
draft_source: curation/generated/shaders/XdS3RW-Photoshop_blends.md
```

## 视觉判断

本地截图确认这是一个 5x5 的 Photoshop blending mode 对照表。每个格子使用同一组 source / destination 纹理，但套用不同混合公式，因此会出现变暗、变亮、对比增强、差值、色相/饱和度/明度替换等效果。两张 texture 都已经本地镜像，预览状态可用。

它不是程序图案生成，而是图像合成公式库。知识库主题应侧重 texture-media、postprocessing、shader-fundamentals 和 visual-composition，可作为 WebGL/GLSL 中复刻设计软件图层混合模式的参考。

## 代码理解

单 Image pass，采样 `iChannel0` 作为上层 source，采样 `iChannel1` 作为下层 destination。`uv` 被映射为 5x5 网格，`id = floor(uv.x*5) + floor(uv.y*5)*5` 决定当前像素使用哪一个 blending mode。

源码实现了 25 种混合模式：darken、multiply、colorBurn、linearBurn、darkerColor、lighten、screen、colorDodge、linearDodge、lighterColor、overlay、softLight、hardLight、vividLight、linearLight、pinLight、hardMix、difference、exclusion、subtract、divide、hue、color、saturation、luminosity。

暗/亮类公式大多是 RGB 分量级操作；overlay、softLight、hardLight 这类对比模式会根据 source 或 destination 的亮度分段；hue/color/saturation/luminosity 先用 `rgb2hsv` / `hsv2rgb` 或亮度估计拆分颜色属性，再把某一属性从 source 迁移到 destination。

## 重写简介

Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。

## 可复用技巧

- 把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。
- 用网格 id 驱动 `blend(s,d,id)`，可以在一个 shader 中做公式对照和调试。
- 对颜色属性类混合，先转换到 HSV 或显式计算 luminance，再替换目标属性。
- `screen = s + d - s*d`、`multiply = s*d`、`difference = abs(d-s)` 这类公式可直接作为后处理工具函数保存。
- 本地纹理镜像让它成为可离线复查的 texture-media 样本。

## 局限

- 没有抗除零保护，`colorBurn`、`colorDodge`、`divide` 等公式在极端输入下可能溢出或产生过曝。
- 预览图没有标注每个格子的模式名称，学习时需要结合源码中的 id 顺序。
- 只展示 RGB 纹理合成，不处理 alpha、预乘 alpha 或线性/伽马空间差异。
- 本条目已完成源码、纹理输入和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/XdS3RW-Photoshop_blends.png`
- 本地源码：`assets/love-top-1000/000150-XdS3RW-Photoshop_blends/image.glsl`
- 输入资源：`texture` x2，均已在 `assets/love-top-1000/_media/` 镜像。
