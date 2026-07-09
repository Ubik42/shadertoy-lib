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

## 二次复查记录

Palette Dithering Test 是“raymarch 结果后接有限调色板 Bayer dithering”的教材型 shader。它的几何并不复杂，重点在把连续光照强度压到 Commodore 64 风格的 16 色/8 色子调色板，并用有序抖动保留渐变信息。教学时应放在 palette quantization / ordered dithering，而不是普通材质渲染。

`InitPalette` 定义完整 16 色 C64 palette，`subPalette` 选出 8 个偏金属感的颜色。`GetDitheredPalette(float x, vec2 pixel)` 先把连续强度 `x` 映射到 `[0, SUB_PALETTE_SIZE-1]` 的浮点索引，再取 `c1=subPalette[int(idx)]`、`c2=subPalette[int(idx)+1]`。如果启用 `DITHER`，就从 `iChannel0` 的 Bayer matrix 纹理取阈值，比较 `fract(idx)>dith` 来决定用相邻两色中的哪一个。

SDF 场景由大负 sphere 包围盒、重复球、盒体交集和三轴 cylinder grid 构成。`Scene` 里 `opRep(pos-2,vec3(4))` 创建重复 cell，`opI(sdBox(pos,vec3(5.5)), sdSphere(rep,1.0))` 得到限制在盒内的重复球，grid 则由三个方向的 cylinder union 后再与盒体 intersection。这个结构足够产生丰富明暗，服务于调色板测试。

`DOWN_SCALE=2.0` 会先把 `fragCoord` 像素化，`AUTO_MODE` 自动旋转相机。`Shade` 计算漫反射、高光和距离衰减后立即调用 `GetDitheredPalette`，左侧 `uv.x<.05` 还显示调色板色条，方便确认映射是否正常。独特亮点是它把“渲染 -> 量化 -> 有序抖动 -> 自检色条”做成完整小链路。

## 后续复查重点

- 教学书中放入“后处理/复古色彩量化”章节，和普通 noise dithering 区分。
- 可补 Bayer matrix threshold 与随机噪声 dithering 的差异。
- 前端标签建议补 c64-palette、ordered-dithering、bayer-threshold-texture、palette-preview。

## 质量审计记录

审计结论：这篇应归入 palette quantization / ordered Bayer dithering / retro postprocess material。它的几何只是测试载体，真正主题是把连续 3D 光照压进 Commodore 64 风格有限调色板。

教学手册中建议按“渲染后量化”讲：`InitPalette` 定义 16 色 C64 palette，再取 8 色 `subPalette`；`Shade` 得到连续明暗强度后立即调用 `GetDitheredPalette`；该函数把强度映射到浮点调色板索引，读取 `iChannel0` Bayer matrix 阈值，用 `fract(idx)>dith` 在相邻两色间做空间抖动。左侧 palette preview 是非常好的自检 UI。

质量边界：源码未见明确许可证，依赖 Bayer matrix texture。学习书中应把它和随机噪声 dithering、蓝噪声 dithering 分开，强调 ordered dithering 的稳定图案感和复古审美。
