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
```

## 简介

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

## 视觉理解

本地截图显示一个非常近景的透明液体/玻璃质表面，像把环境 cubemap 通过厚水体折射后铺满屏幕。画面有强烈模糊、折射和高光，底部状态栏也显示它依赖多个 buffer、common、cubemap 和 keyboard。

它不是普通烟雾粒子，而是 SPH 粒子模拟加各向异性表面重建。适合归入 simulation-fluid、multi-pass-feedback、lighting-materials、texture-media 和 shader-fundamentals。

## 代码理解与教学拆解

### 当前代码阅读

Common 里把 3D 体素网格切片编码到 2D buffer，定义 `Particle`、pack/unpack、密度核、压力、黏性、边界力和协方差结构。每个体素最多存两个聚类粒子，粒子位置、速度、质量被压进浮点 buffer，后续 pass 反复读写。

Buffer A 负责 advect 和 clusterize。它读取邻域粒子，按速度推进后落入当前 cell 的粒子会聚合进本 cell；如果只剩一个粒子还会 split 成两个，避免单点重建太稀。Buffer B 计算 SPH 密度，同时写一个体素中心密度用于表面采样。Buffer C 根据邻域密度施加压力、黏性和 spike force，再积分速度，并提供键盘控制的 emitter/void/旋转扰动。Buffer D 对粒子邻域做协方差矩阵，使用 SVD/polar 分解得到各向异性椭球的旋转和尺度。

Image pass 先在包围盒里步进 cell，`TraceCell` 把粒子协方差椭球当作可求交 ellipsoid。命中后再用密度场差分法线平滑表面法线，并用 GGX/Fresnel、反射、折射、Beer-Lambert 吸收和 cubemap 背景完成透明液体着色。`TraceDensityMedium` 还会在穿过密度等值面时改变折射方向，模拟介质内部折射。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、体素、网格遍历与离散空间。难度 5，定位：参考样本。

学习说明：

SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。

学习要点：
- 这篇是高阶 SPH 管线，不是普通透明材质；Common 先定义 3D 体素到 2D buffer 的切片编码和粒子 pack/unpack。
- Buffer A advect/clusterize/split 粒子，Buffer B 计算密度，Buffer C 施加 pressure/viscosity/emitter/void 并积分速度。
- Buffer D 对邻域粒子做协方差矩阵和 SVD/polar 分解，把球形粒子重建成各向异性椭球。
- Image pass 的 `TraceCell` 把协方差椭球当可求交几何，`TraceDensityMedium` 再用密度等值面影响折射路径。
- 透明液体可信度来自密度法线、GGX/Fresnel、Beer-Lambert 吸收、cubemap 反射折射和粒子表面平滑共同作用。

练习方向：
- 第一阶段先不做液体，只做存储系统。实现 3D 体素到 2D buffer 的切片映射，用调试颜色显示 cell 坐标、slice index、粒子数量、邻域范围和 pack/unpack 往返误差。SPH 管线很容易被 buffer 编码问题拖垮，这一层必须先讲清楚。
- 第二阶段做最小粒子状态链路。Buffer A 只负责粒子位置和速度推进，先关闭 pressure、viscosity、split 和 emitter/void，显示粒子 id、速度方向、生命周期和边界碰撞。学习者需要先确认“反馈 buffer 里的粒子确实稳定活着”。
- 第三阶段逐步加入 SPH 力。Buffer B 计算密度，Buffer C 再加入 pressure、viscosity、外力、emitter 和 void 操作；每个量都输出一张 debug view。重点比较密度过低、pressure 过强、viscosity 过弱时产生的爆炸、聚团和抖动。
- 第四阶段进入各向异性重建。对每个 cell 的邻域粒子计算协方差矩阵，先把协方差主轴方向和尺度画成颜色/线段，再使用 SVD 或 polar 分解把球形粒子拉伸成椭球。要把“粒子被拉伸成局部表面片”这个概念可视化出来。
- 第五阶段做三种表面渲染对照：点粒子、各向同性球、各向异性椭球。再加入密度法线和等值面微调，比较粒子感、表面连续性、边缘泡沫感和性能成本。这个对照能解释为什么高级液体重建不只是透明材质。
- 第六阶段单独研究透明材质。先渲染白模表面，再依次加入 Fresnel、Beer-Lambert 吸收、GGX 高光、cubemap 反射、cubemap 折射和背景模糊。记录表面重建质量差时透明材质如何暴露问题，比如噪点、断裂和折射闪烁。
- 第七阶段设计交互回归。分别测试 keyboard emitter、void、长时间运行、低粒子数和高粒子数，把稳定性、帧率和视觉质量写成表格。它应作为本地多 buffer、键盘输入和 cubemap 的综合压力样本。
- 第八阶段归纳迁移路径。把该案例拆为“粒子模拟 -> 邻域统计 -> 各向异性几何 -> 透明材质”四层，学习者可先把其中的透明材质迁移到普通水滴，再把协方差椭球迁移到粒子雪、泡沫或黏液表面。

### 学习拆解与前端展示补充

- 增加 SPH-buffer pipeline viewer。显示 3D 体素到 2D buffer 切片映射、Particle pack/unpack、Buffer A/B/C/D 的位置/密度/力/协方差数据流。
- 做 particle-state debug panel。输出 cell 坐标、粒子数量、位置、速度、质量、clusterize/split 结果、邻域范围和 pack 往返误差。
- 建 anisotropic-reconstruct lab。比较点粒子、各向同性球、协方差主轴、SVD/polar 分解、各向异性椭球和密度法线平滑后的表面连续性。
- 做 transparent-liquid material teardown。逐项开关密度法线、GGX、Fresnel、Beer-Lambert 吸收、cubemap 反射、cubemap 折射和 `TraceDensityMedium` 介质折射。
- 前端展示建议：提供 buffer-pass graph、voxel-slice inspector、particle/cluster debug table、covariance ellipsoid overlay、surface-mode comparison、keyboard emitter/void test checklist、cubemap dependency/performance warning 和“高阶 SPH 各向异性液体重建非普通透明材质”提示。

## 其他信息

### 可复用技巧

- 3D 模拟可以切片存进 2D buffer，用坐标映射函数统一读写。
- 每个 cell 存少量聚类粒子，比每像素只存一个粒子更适合维持密度。
- 先算协方差再把粒子渲染成椭球，是重建流体表面的有效近似。
- 密度场法线可以混合几何椭球法线，减少粒子感。
- 透明液体材质需要把反射、折射和 Beer-Lambert 吸收一起考虑。

### 局限

- 作者原始描述也说明实现偏慢，当前本地预览属于视觉可看但性能压力较大的样本。
- 体素分辨率由屏幕分辨率推导，画面尺寸变化会改变模拟规模。
- 键盘交互会影响 emitter 和 void，但本批只做默认状态截图。
- 源码没有明确整体许可证标记，后续复用应保留来源链接并核对上游限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/csdfD2-Anisotropic_surface_reconstruct.png`
- 本地源码：`assets/love-top-1000/000151-csdfD2-Anisotropic_surface_reconstruct/common.glsl`、`buffer_a.glsl`、`buffer_b.glsl`、`buffer_c.glsl`、`buffer_d.glsl`、`image.glsl`
- 输入资源：`buffer` x8、`cubemap` x1、`keyboard` x1；本地预览标记为 visual-only。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 SPH 模拟、各向异性重建和透明材质链路作为高阶样本固定下来。
- Pass / 状态结构：Common 管理 3D 体素到 2D buffer 的编码、`Particle`、`Covariance`、pack/unpack、pressure、viscosity 和 boundary force。Buffer A advect/clusterize 粒子；Buffer B 计算 SPH 密度；Buffer C 计算压力、黏性、emitter/void 和速度积分，并读取 keyboard；Buffer D 对邻域做协方差、SVD/polar 分解；Image 读取粒子、密度、协方差和 cubemap 做透明表面渲染。
- 核心算法：每个 cell 聚合最多两个粒子，稀疏时 split，密集时 clusterize。渲染端 `TraceCell()` 把协方差椭球作为可求交几何，`TraceDensityMedium()` 用密度等值面影响折射路径，再结合 GGX/Fresnel、Beer-Lambert 吸收和 cubemap 反射得到液体表面。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；唯一外部视觉资源是 cubemap。核心难点在多 buffer 状态稳定、分辨率依赖和 keyboard 交互。
- 预览边界：本地 visual-only 可看默认状态，但没有覆盖 keyboard emitter/void/扰动，也不能代表长时间模拟稳定性；性能也明显高于普通 SDF。
- 知识库用途：适合作为“SPH in shader buffers”“3D 网格切片存储”“各向异性粒子表面重建”“SVD/polar 分解进 GLSL”“透明液体材质”的高价值技术案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是透明/折射液体表面叠在 cubemap 环境上，能看到强模糊、折射和高光；它不是普通水面高度场，而是粒子液体表面重建。
- 分类结论：视觉主分类“液体_黏液_凝胶”合理，学习主章节“流体、粒子、反应扩散与元胞自动机”正确；辅助章节应覆盖透明材质、Fresnel/Beer-Lambert、3D buffer 切片和 SVD/polar 分解。
- 源码证据：Common 定义 `Particle`、`Covariance`、`packParticles`/`unpackParticles`；Buffer A 做 advect/clusterize/split；Buffer B 计算 SPH 密度；Buffer C 施加 pressure、viscosity、emitter/void 和速度积分；Buffer D 通过 SVD/polar 得到各向异性椭球；Image 的 `TraceCell()`、`TraceDensityMedium()` 做椭球求交、密度法线、折射和透明吸收。
- 运行能力：依赖 cubemap、keyboard 和多个反馈 buffer；默认 visual-only 截图不能覆盖 emitter/void/旋转扰动和长时间稳定性，性能成本也高于普通视觉 shader。
