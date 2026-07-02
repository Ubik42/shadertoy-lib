# Gaussian Splatting 3

```yaml
id: dtSfDD
name: Gaussian Splatting 3
author: iq
source_url: https://www.shadertoy.com/view/dtSfDD
local_folder: assets/love-top-1000/000164-dtSfDD-Gaussian_Splatting_3
render_sample: artifacts/render-samples/dtSfDD-Gaussian_Splatting_3.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是一张用模糊椭圆斑点重构的人脸图像，中心头像清楚，边缘和阴影保留 gaussian splat 的涂抹感。画面展示的是 2D 图像压缩/拟合，不是实时 3D Gaussian Splatting 场景。

## 代码理解

单 Image pass。开头的大型 `uint data[]` 保存 500 个 splat，每个 splat 用 2 个 uint、共 8 字节编码。第一个 uint 保存 width、height、angle、green；第二个保存 x、y、red-green、blue-green。`clamp8` 负责处理颜色差值的 under/overflow。

`gaussian(p,c,r,a,anim)` 先把像素坐标减去 splat 中心，动画阶段还会按中心坐标给一点余弦扰动；随后按 8 bit angle 旋转坐标，再除以宽高半径，返回 `exp(-4*dot(p,p))` 的各向异性 gaussian 权重。

主函数把屏幕映射到 512x512 图像坐标。时间 t 控制 splat 出现顺序：`base=max(0,500-125*t)`，前几秒从少量 splat 逐渐补齐到 500 个；`anim` 在 t 接近 8 时触发扰动。循环从 `base` 到 499 解包每个 splat，把背景白色按 gaussian 权重 `mix` 到 splat 颜色。最后在图像外侧加黑边。

## 重写简介

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

## 可复用技巧

- 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。
- 各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。
- 用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程。

## 局限

- 这是 2D image fitting，不包含 3D 相机、深度排序或现代 3DGS 的协方差投影。
- 500 splat 全量循环对 fragment shader 来说仍有固定成本，适合 demo 和压缩研究。
