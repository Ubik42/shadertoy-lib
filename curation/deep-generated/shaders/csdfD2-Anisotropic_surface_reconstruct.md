# Anisotropic surface reconstruct

```yaml
id: csdfD2
name: Anisotropic surface reconstruct
author: michael0884
source_url: https://www.shadertoy.com/view/csdfD2
local_folder: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct
thumbnail: assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/thumbnail.jpg
render_sample: artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png
deep_status: reviewed_visual_and_code_anisotropic_sph_surface_reconstruct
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 complex-technique、interaction-audit、multi-pass feedback 和 preview-capability-gap；需要把 SPH 模拟、各向异性重建和透明材质链路作为高阶样本固定下来。
- Pass / 状态结构：Common 管理 3D 体素到 2D buffer 的编码、`Particle`、`Covariance`、pack/unpack、pressure、viscosity 和 boundary force。Buffer A advect/clusterize 粒子；Buffer B 计算 SPH 密度；Buffer C 计算压力、黏性、emitter/void 和速度积分，并读取 keyboard；Buffer D 对邻域做协方差、SVD/polar 分解；Image 读取粒子、密度、协方差和 cubemap 做透明表面渲染。
- 核心算法：每个 cell 聚合最多两个粒子，稀疏时 split，密集时 clusterize。渲染端 `TraceCell()` 把协方差椭球作为可求交几何，`TraceDensityMedium()` 用密度等值面影响折射路径，再结合 GGX/Fresnel、Beer-Lambert 吸收和 cubemap 反射得到液体表面。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；唯一外部视觉资源是 cubemap。核心难点在多 buffer 状态稳定、分辨率依赖和 keyboard 交互。
- 当前预览问题：本地 visual-only 可看默认状态，但没有覆盖 keyboard emitter/void/扰动，也不能代表长时间模拟稳定性；性能也明显高于普通 SDF。
- 知识库用途：适合作为“SPH in shader buffers”“3D 网格切片存储”“各向异性粒子表面重建”“SVD/polar 分解进 GLSL”“透明液体材质”的高价值技术案例。

## 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是透明/折射液体表面叠在 cubemap 环境上，能看到强模糊、折射和高光；它不是普通水面高度场，而是粒子液体表面重建。
- 分类结论：视觉主分类“液体_黏液_凝胶”合理，学习主章节“流体、粒子、反应扩散与元胞自动机”正确；辅助章节应覆盖透明材质、Fresnel/Beer-Lambert、3D buffer 切片和 SVD/polar 分解。
- 源码证据：Common 定义 `Particle`、`Covariance`、`packParticles`/`unpackParticles`；Buffer A 做 advect/clusterize/split；Buffer B 计算 SPH 密度；Buffer C 施加 pressure、viscosity、emitter/void 和速度积分；Buffer D 通过 SVD/polar 得到各向异性椭球；Image 的 `TraceCell()`、`TraceDensityMedium()` 做椭球求交、密度法线、折射和透明吸收。
- 运行能力：依赖 cubemap、keyboard 和多个反馈 buffer；默认 visual-only 截图不能覆盖 emitter/void/旋转扰动和长时间稳定性，性能成本也高于普通视觉 shader。
