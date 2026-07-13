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

## 简介

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

## 视觉理解

截图是一张用模糊椭圆斑点重构的人脸图像，中心头像清楚，边缘和阴影保留 gaussian splat 的涂抹感。画面展示的是 2D 图像压缩/拟合，不是实时 3D Gaussian Splatting 场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。开头的大型 `uint data[]` 保存 500 个 splat，每个 splat 用 2 个 uint、共 8 字节编码。第一个 uint 保存 width、height、angle、green；第二个保存 x、y、red-green、blue-green。`clamp8` 负责处理颜色差值的 under/overflow。

`gaussian(p,c,r,a,anim)` 先把像素坐标减去 splat 中心，动画阶段还会按中心坐标给一点余弦扰动；随后按 8 bit angle 旋转坐标，再除以宽高半径，返回 `exp(-4*dot(p,p))` 的各向异性 gaussian 权重。

主函数把屏幕映射到 512x512 图像坐标。时间 t 控制 splat 出现顺序：`base=max(0,500-125*t)`，前几秒从少量 splat 逐渐补齐到 500 个；`anim` 在 t 接近 8 时触发扰动。循环从 `base` 到 499 解包每个 splat，把背景白色按 gaussian 权重 `mix` 到 splat 颜色。最后在图像外侧加黑边。

### 教学拆解建议

- 标签建议：2D Gaussian splat、image fitting、bit packing、anisotropic kernel、progressive reveal、data-driven shader。
- 手册中需要明确写“非 3DGS”，避免用户按游戏捕获/模型重建方向误解。
- 可补充一张单个 splat 的解包字段表：center、radius、angle、color delta。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：参考样本。

学习说明：

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

学习要点：
- 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 `uint`，数据数组本身就是模型。
- 各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步，适合解释 splat kernel 的基础。
- 用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程，也能帮助读者理解 500 个 splat 的累积贡献。
- 这篇是 2D image fitting，不包含现代 3DGS 的三维点云、相机投影、深度排序或协方差屏幕投影。

练习方向：
- 第一阶段手写少量 2D splat。定义 5 到 10 个 gaussian，包含中心、宽高半径、角度和颜色，重构圆、字母或简单头像轮廓。
- 第二阶段实现各向异性核。写 `gaussian(p,c,r,a)`：像素平移到中心、按角度旋转、按半径归一化，再用 `exp(-4*dot(p,p))` 得权重。
- 第三阶段把圆形 splat、轴对齐椭圆 splat 和旋转椭圆 splat 并排比较，观察各向异性如何用更少元素贴合边缘和轮廓。
- 第四阶段做 bit packing。把 splat 字段打包进两个 `uint`，再解包恢复 center、radius、angle、green 和 red/blue color delta，测试 underflow/overflow。
- 第五阶段做渐进重构。用权重把白底逐步 `mix` 到 splat 颜色，并用时间逐步增加启用 splat 数量，观察从粗块到完整头像的拟合过程。
- 第六阶段比较循环成本。测试 50、100、500 个 splat 的固定循环成本和图像质量，记录数据量、帧率和压缩效果。
- 第七阶段把 `uint data[]` 当作“模型数据”阅读，写出每个字段的 bit 宽度、量化范围和视觉影响。这样能把 shader 数据压缩和渲染过程联系起来。
- 第八阶段写 3DGS 边界。强制标注它是 2D image fitting，没有 3D 点云、相机投影、深度排序或协方差屏幕投影，避免与现代 3D Gaussian Splatting 混淆。

### 学习拆解与前端展示补充

- 增加 splat-data unpack table。逐项显示两个 `uint` 中的 x/y、width/height、angle、green、red-green、blue-green、bit range、量化范围和解包颜色。
- 做 gaussian-kernel microscope。展示单个 splat 的平移、旋转、半径归一化、`dot(p,p)`、`exp(-4*d)` 权重和最终椭圆影响区域。
- 建 progressive-reconstruction slider。按启用 10/50/100/250/500 个 splat 对比图像重构质量、边缘保真、阴影涂抹感和循环成本。
- 做 2D-vs-3DGS boundary card。列出本例缺少的 3D point cloud、camera projection、depth sorting、covariance projection 和 alpha compositing pipeline。
- 前端展示建议：提供 uint bitfield inspector、single-splat heatmap、enabled-splat count slider、packing-error view、MIT license badge、3DGS confusion warning 和“2D 图像拟合 splat 非现代 3D Gaussian Splatting”提示。

## 其他信息

### 可复用技巧

- 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。
- 各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。
- 用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程。

### 局限

- 这是 2D image fitting，不包含 3D 相机、深度排序或现代 3DGS 的协方差投影。
- 500 splat 全量循环对 fragment shader 来说仍有固定成本，适合 demo 和压缩研究。

### 二次复查记录

这条应放进“图像重构与数据打包：2D anisotropic Gaussian splats”章节。必须明确：它和现代 3D Gaussian Splatting 不是同一类渲染系统。这里没有三维点云、相机投影、深度排序或协方差屏幕投影，而是用 500 个二维椭圆高斯重构一张头像图。

每个 splat 用两个 `uint` 编码，合计 8 字节：位置、宽高、角度、绿色通道和红/蓝相对绿色的差值都被 bit-packed。`clamp8` 处理颜色差值的 under/overflow，`gaussian` 执行平移、旋转、半径归一化和 `exp(-4*dot(p,p))` 衰减，主循环再用权重把背景逐步 `mix` 到 splat 颜色。

教学上它的亮点是“数据表示决定 shader 结构”。大块 `uint data[]` 本身就是模型；时间参数 `base=max(0,500-125*t)` 展示从少量 splat 到完整 500 splat 的渐进拟合过程。手册中适合放在压缩、图像拟合和 impostor 表示法附近。

### 质量审计记录

审计结论：这是 IQ 的 MIT 授权 2D Gaussian splat 图像拟合案例。标题容易让人联想到现代 3D Gaussian Splatting，但源码明确是二维头像重构，没有相机空间点云、深度排序或协方差投影。

教学拆解应把 `uint data[]` 当作“模型数据”讲：每个 splat 两个 uint，共 8 字节，编码中心、半径、角度、green 和 red/blue 相对 green 的差值。`gaussian` 对像素执行平移、旋转、半径归一化和指数核，主循环再根据时间逐步启用更多 splat，展示从粗到细的拟合过程。

质量边界：500 个 splat 是固定循环成本，适合图像压缩和数据驱动 shader 教学，不适合被包装成 3DGS 渲染器。手册中应强制标注“2D image fitting”。
