# Sirenian Dawn

```yaml
id: XsyGWV
name: Sirenian Dawn
author: nimitz
source_url: https://www.shadertoy.com/view/XsyGWV
local_folder: assets/love-top-1000/000612-XsyGWV-Sirenian_Dawn
render_sample: artifacts/render-samples/XsyGWV-Sirenian_Dawn.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面像火星/外星荒原的清晨：红褐色地形从低机位铺到弯曲地平线，远处有亮到发白的日出边缘，薄雾贴着谷地，天空上方有星点。它是地形 raymarch 场景，不是贴图照片滤镜。

## 代码理解

Buffer A 是主渲染，Image 只是把 Buffer A 输出到屏幕。`terrain` 用带导数的噪声叠加出高度；`map` 把高度场转成距离；`march` 使用作者注释里的 relaxation marching，在远距离地形上放宽精度、减少步数。命中后用 `normal`、`bump`、`curv` 给岩石添加法线扰动和曲率暗部，再叠加 `scatter` 大气散射、IQ 风格非均匀 `fog` 和 `stars`。

这份代码的特色是把“宏大地形 + 低太阳 + 大气层”压进一个 terrain pass，视觉可信度主要来自雾、散射和远景压缩，而不是复杂模型。

## 重写简介

一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。

## 可复用技巧

- 远距离 terrain 可以放宽 march 精度换取速度。
- 曲率项能快速强化山脊、坑洼和岩石暗部。
- 天空散射和地表雾要一起调，才会形成晨昏的行星尺度感。
- Image pass 只做输出时，Buffer A 可以承担抗锯齿/反馈扩展空间。

## 局限

- 地形是单高度场，没有洞穴、悬崖下穿或独立物体。
- 氛围强依赖固定红色调和低机位。
- 物理大气只是近似散射，不是真实行星模拟。
