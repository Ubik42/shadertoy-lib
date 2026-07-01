# Noise Contour

```yaml
id: MscSzf
name: Noise Contour
author: candycat
source_url: https://www.shadertoy.com/view/MscSzf
local_folder: assets/love-top-1000/000348-MscSzf-Noise_Contour
render_sample: artifacts/render-samples/MscSzf-Noise_Contour.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰褐背景上的卡通 SDF 物体，边缘有粗黑手绘轮廓，阴影是大块浅色/深色分区。画面像非真实感渲染测试，而不是单纯噪声纹理。

## 代码理解

三 pass。Buffer A raymarch 一个由球、圆角盒、圆环、胶囊等 SDF 组合出的简单 3D 场景，并把结果打包成 G-buffer：`z` 存深度，`xy` 存相机空间法线，`w` 存 diffuse/阴影。

Buffer B 是边缘检测 pass。`checkSame` 比较邻近像素的法线差和深度差，若差异过大就输出边缘。Image pass 再用三组带时间扰动的 UV 采样边缘图，把小的抖动、纹理噪声和三角波误差加入轮廓，最后按 diffuse 阈值给背景和明暗面上色。这样边缘不是机械像素线，而是有铅笔/手绘抖动。

## 重写简介

一个多 pass 非真实感轮廓渲染。它先 raymarch SDF 场景并输出法线、深度和漫反射，再用法线/深度差做边缘检测，最后通过噪声和三角波扰动采样轮廓，生成卡通铅笔线和块面阴影。

## 可复用技巧

- NPR 轮廓最好从 normal/depth buffer 检测，而不是只看颜色差。
- 边缘线采样时加入多相位 UV 抖动，可以得到手绘不稳定感。
- 简单 SDF 场景也能作为后处理轮廓算法的测试基准。

## 局限

- 场景几何只是示例物体，重点是轮廓处理。
- 轮廓参数与分辨率相关，换画幅需要调 Sensitivity。
- 当前没有材质纹理，手绘感主要来自边缘扰动和明暗分区。

