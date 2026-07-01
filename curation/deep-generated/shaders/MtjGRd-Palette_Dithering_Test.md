# Palette Dithering Test

```yaml
id: MtjGRd
name: Palette Dithering Test
author: Flyguy
source_url: https://www.shadertoy.com/view/MtjGRd
local_folder: assets/love-top-1000/000220-MtjGRd-Palette_Dithering_Test
render_sample: artifacts/render-samples/MtjGRd-Palette_Dithering_Test.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像低色数复古计算机渲染：蓝紫背景里有一个由球、盒、圆柱组合出的机械/抽象结构，明暗被压进离散色阶，左侧还能看到调色板色条。边缘和渐变区域有明显 Bayer 抖动，不追求真实材质，而是把 3D raymarch 结果转成 C64 风格。

## 代码理解

这是单 image pass。`InitPalette` 定义 16 色 Commodore 64 调色板，又挑出 8 色金属子调色板。`Scene` 用 `sdSphere`、`sdBox`、`sdCylinder` 和 `opU/opS/opI/opRep` 构造重复几何：外层盒体、重复球和圆柱网格组合成被切割的结构。`RayMarch` 命中 SDF 后，`Normal` 估算法线，`Shade` 用漫反射、高光和视角项算出一个灰度强度。

关键不是 SDF 本身，而是 `GetDitheredPalette`。它把连续强度映射到子调色板索引，并采样 Bayer matrix 纹理作为阈值，在相邻两色之间做空间抖动。最终颜色不是 RGB 连续值，而是“局部像素密度调出来的色阶”。

## 重写简介

一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。

## 可复用技巧

- 抖动应该接在照明之后，把连续 shade 值压到有限调色板。
- Bayer texture 可以替代随机噪声，得到稳定、复古、可控的点阵。
- 左侧色条用于自检调色板映射，是很好的教学可视化设计。

## 局限

- 依赖一张 Bayer matrix 纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
