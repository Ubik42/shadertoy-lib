# Anisotropic surface reconstruct

```yaml
id: csdfD2
name: Anisotropic surface reconstruct
author: michael0884
source_url: https://www.shadertoy.com/view/csdfD2
local_folder: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct
thumbnail: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg
render_sample: artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md
```

## 视觉判断

本地截图显示一个非常近景的透明液体/玻璃质表面，像把环境 cubemap 通过厚水体折射后铺满屏幕。画面有强烈模糊、折射和高光，底部状态栏也显示它依赖多个 buffer、common、cubemap 和 keyboard。

它不是普通烟雾粒子，而是 SPH 粒子模拟加各向异性表面重建。适合归入 simulation-fluid、multi-pass-feedback、lighting-materials、texture-media 和 shader-fundamentals。

## 代码理解

Common 里把 3D 体素网格切片编码到 2D buffer，定义 `Particle`、pack/unpack、密度核、压力、黏性、边界力和协方差结构。每个体素最多存两个聚类粒子，粒子位置、速度、质量被压进浮点 buffer，后续 pass 反复读写。

Buffer A 负责 advect 和 clusterize。它读取邻域粒子，按速度推进后落入当前 cell 的粒子会聚合进本 cell；如果只剩一个粒子还会 split 成两个，避免单点重建太稀。Buffer B 计算 SPH 密度，同时写一个体素中心密度用于表面采样。Buffer C 根据邻域密度施加压力、黏性和 spike force，再积分速度，并提供键盘控制的 emitter/void/旋转扰动。Buffer D 对粒子邻域做协方差矩阵，使用 SVD/polar 分解得到各向异性椭球的旋转和尺度。

Image pass 先在包围盒里步进 cell，`TraceCell` 把粒子协方差椭球当作可求交 ellipsoid。命中后再用密度场差分法线平滑表面法线，并用 GGX/Fresnel、反射、折射、Beer-Lambert 吸收和 cubemap 背景完成透明液体着色。`TraceDensityMedium` 还会在穿过密度等值面时改变折射方向，模拟介质内部折射。

## 重写简介

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

## 可复用技巧

- 3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。
- 每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。
- 先算协方差再把粒子渲染成椭球，是重建流体表面的有效近似。
- 密度场法线可以混合几何椭球法线，减少粒子感。
- 透明液体材质需要把反射、折射和 Beer-Lambert 吸收一起考虑。

## 局限

- 作者原始描述也说明实现偏慢，当前本地预览属于视觉可看但性能压力较大的样本。
- 体素分辨率由屏幕分辨率推导，画面尺寸变化会改变模拟规模。
- 键盘交互会影响 emitter 和 void，但本批只做默认状态截图。
- 源码没有明确整体许可证标记，后续复用应保留来源链接并核对上游限制。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png`
- 本地源码：`assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/common.glsl`、`buffer_a.glsl`、`buffer_b.glsl`、`buffer_c.glsl`、`buffer_d.glsl`、`image.glsl`
- 输入资源：`buffer` x8、`cubemap` x1、`keyboard` x1；本地预览标记为 visual-only。
