# Gabor^2

```yaml
id: 4ljSRR
name: Gabor^2
author: mattz
source_url: https://www.shadertoy.com/view/4ljSRR
local_folder: assets/love-top-1000/000154-4ljSRR-Gabor_2
render_sample: artifacts/render-samples/4ljSRR-Gabor_2.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是黑白人像，五官和头发由柔软的条纹/斑块叠加出来。整体像低频滤波后的照片重建，边缘不锐利，但能清楚读出脸部、眼睛和头发方向。

## 代码理解

单 Image pass。核心函数 `gabor(p, q)` 把一个 `vec4` 常量解码成 8 个参数：中心坐标、方向、相位、波长、两轴宽度和振幅。解码方式是把 `q` 通过 `floor(q * 1/512)` 和 `mod(q, 512)` 分成两组，再乘 `scl` 恢复到实际范围。

每个 Gabor 基函数先旋转/平移坐标，再计算椭圆高斯包络乘余弦波。主函数把 128 个离线拟合出来的 `vec4` 常量逐个累加，得到灰度值 `k`。全局 `cnt` 用来让每个基函数按时间顺序出现，`smoothstep(cnt, cnt+0.5, iTime*32.0)` 会形成逐步绘制人像的动画。

高分辨率下还叠加 Dave Hoskins 风格 hash speckles，模拟照片颗粒。最终输出 `0.5*k + 0.5`，把正负叠加值映射到灰度。

## 重写简介

一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。

## 可复用技巧

- Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。
- 多个参数可以打包进少量浮点常量，再用 `floor`/`mod` 解码，适合 shader 常量预算紧张的场景。
- 用全局计数配合时间门控，可以把静态基函数集合变成逐步显影动画。

## 局限

- 关键内容来自离线优化出的 128 组常量，不是通用照片转换器。
- 参数拟合成本在 shader 外部，代码本身只负责重放结果。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需保留非商业和相同方式共享限制。
