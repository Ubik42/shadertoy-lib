# Noise Contour

```yaml
id: MscSzf
name: Noise Contour
author: candycat
source_url: https://www.shadertoy.com/view/MscSzf
local_folder: assets/love-top-1000/000348-MscSzf-Noise_Contour
render_sample: artifacts/render-samples/MscSzf-Noise_Contour.png
deep_status: reviewed_visual_and_code_npr_normal_depth_contour_pipeline_quality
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

## 二次复查记录

这篇应放在“非真实感轮廓渲染/NPR 后处理”的章节。它的关键不是 SDF 场景本身，而是把几何信息先写成简化 G-buffer，再用 normal/depth 差异找边缘，最后用噪声扰动让线条像手绘。这个 pass 分层非常适合教学，因为它展示了为什么只对最终颜色做边缘检测不够稳定。

Buffer A raymarch 一个由球、圆角盒、圆环和胶囊组成的示例场景。命中后计算法线、深度和 diffuse，并打包到输出：`xy` 近似相机空间法线，`z` 是深度，`w` 是漫反射/阴影。这个 pass 的目标不是画最终图，而是给后续边缘检测提供材质无关的几何线索。

Buffer B 的 `checkSame()` 比较相邻像素：法线差乘 `Sensitivity.x`，深度差乘 `Sensitivity.y`，差异过大就让 edge 降下来。它采样四个对角方向，再把两组比较相乘输出边缘 mask，同时把 diffuse 保存在绿色通道。这样物体轮廓、折角和深度跳变都会形成线条，而平滑同色表面不会被误判。

Image pass 才负责“手绘感”。它对 edge 图做三组带不同相位的 UV 偏移，偏移里包含 triangle 波、sin 波和噪声纹理；三次采样相乘后，边缘会有轻微断裂、抖动和粗细变化。最后用 diffuse 的 `fwidth` 做块面明暗分区，在 EdgeColor 和背景/明暗色之间混合。复用时应保留这个结构：几何 pass 保真，edge pass 稳定，final pass 再引入艺术噪声。

## 质量审计记录

这篇应归到“非真实感轮廓 / normal-depth edge detection / 手绘线条后处理”。本地样张是简单 SDF 物体的卡通渲染，粗黑轮廓、块面阴影和轻微线条抖动都来自后处理流程，不是几何本体的复杂度。

源码三 pass：Buffer A raymarch 球、圆角盒、圆环、胶囊等测试场景，并把相机空间法线 `xy`、深度 `z`、diffuse/阴影 `w` 打包成 G-buffer；Buffer B 的 `checkSame()` 比较邻近像素的法线差和深度差，输出边缘 mask；Image pass 对边缘图做三组带噪声、三角波和正弦扰动的 UV 采样，再用 diffuse 的 `fwidth` 做明暗分区。

教学价值是展示稳定 NPR 轮廓的三层结构：先输出几何线索，再检测边缘，最后才艺术化扰动线条。源码未见明确标准许可证；复用时应把示例 SDF 场景替换成项目自己的 normal/depth buffer。
