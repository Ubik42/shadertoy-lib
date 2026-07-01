# Hell

```yaml
id: MdfGRX
name: Hell
author: iq
source_url: https://www.shadertoy.com/view/MdfGRX
local_folder: assets/love-top-1000/000501-MdfGRX-Hell
render_sample: artifacts/render-samples/MdfGRX-Hell.png
deep_status: reviewed_visual_and_code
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
