# Image Based PBR Material

```yaml
id: ld3SRr
name: Image Based PBR Material
author: Bers
source_url: https://www.shadertoy.com/view/ld3SRr
local_folder: assets/love-top-1000/000218-ld3SRr-Image_Based_PBR_Material
render_sample: artifacts/render-samples/ld3SRr-Image_Based_PBR_Material.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高反射材质球放在模糊建筑环境中，球面有粗糙金属反射和划痕感，右上角还有四个竖向滑杆。它的重点不是几何，而是用 Shadertoy 的 cubemap/texture 限制去模拟游戏引擎里的 image based lighting。

## 代码理解

这是 Image + Buffer A + Buffer B。Buffer A 存滑杆状态并绘制 UI，滑杆控制 roughness、sky color、额外分析灯等参数。Buffer B 生成 roughness map：用噪声、scratch line、triplanar scratch 和类似 3D 噪声切片的方式产出材质表面变化。

Image pass 只渲染一个 SDF 球，但材质系统很完整。`PBR_Equation` 实现 IBL/ABL 共用的 Cook-Torrance 型方程，金属 Fresnel 用复折射率 `F_ALU_N/F_ALU_K`，dielectric 用 Schlick。因为 Shadertoy cubemap 没有可直接控制的模糊 mipmap，`PBR_visitSamples` 用 5 个随机样本和 15 个固定样本做 importance sampling，再在锐利/模糊 cubemap 间混合并做 HDR remap。

## 重写简介

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

## 可复用技巧

- 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。
- 材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。
- roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

## 局限

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

## 二次复查记录

这篇适合放在“实时 PBR / image based lighting”的进阶小节。它的画面只有一个金属球，但代码关注的是游戏引擎式材质系统如何在 Shadertoy 的限制下成立：没有预滤波 cubemap、没有标准材质面板、没有离线 roughness map，也要让粗糙金属反射、环境 HDR 和划痕质感可控。

三 pass 分工很清楚。Buffer A 负责滑杆 UI，并把四个滑杆值写到第一个像素供其他 pass 读取；Buffer B 生成 roughness/scratch buffer，包含线段划痕、layered scratches、triplanar scratches 和体积噪声粗糙度；Image pass 只渲染一个 SDF 球，但在 `MAT_apply()` 中把 roughness buffer、IBL 采样和附加分析光合成到材质上。这个结构很适合说明“材质实验台”应把交互参数、材质纹理和最终着色拆开。

PBR 部分的核心是 `PBR_Equation()`。它用 GGX distribution、Schlick/Disney 风格 geometry term、金属复折射率 Fresnel 或 dielectric Fresnel 计算 BRDF。对金属球，`F_ALU_N/F_ALU_K` 近似铝的复折射率，因此高光颜色不是简单白色；对 IBL 路径，函数把 distribution 外移，并用近似角度范围参与归一化。虽然不是完整工业级 PBR，但公式结构已经覆盖 D、F、G 三个关键部分。

Shadertoy 限制下最有教学价值的是 `PBR_visitSamples()`。正常引擎会用预滤波环境贴图和 BRDF LUT，这里只能从 sharp/blur 两张 cubemap 中取样，于是用 5 个随机样本加 15 个固定样本围绕反射方向做 importance sampling，并根据采样角度在清晰/模糊环境之间混合。这个方法会有抖动和采样花纹，但能直观展示 roughness 如何把镜面反射扩散成模糊环境。

手册中可把它和 `Cook-Torrance` 连起来：`Cook-Torrance` 是直接光 BRDF 参数教学，`Image Based PBR Material` 是同一类微表面思想进入环境光照和材质纹理后的版本。学习路径应先理解 D/F/G 和 Fresnel，再看本篇如何把 roughness map、cubemap HDR remap、importance sampling 和 UI 控制拼成可调材质实验。

## 质量审计记录

审计结论：这篇应归入 image-based PBR material lab / cubemap importance sampling / noncommercial reference。它的几何只是一个球，真正主题是 Shadertoy 中模拟引擎式 IBL 材质实验台。

教学手册中建议按三 pass 数据流讲：Buffer A 保存并绘制四个 slider；Buffer B 生成 roughness/scratch map，包括线段划痕、layered scratches、triplanar scratches 和体积噪声切片；Image 的 `MAT_apply` 从 roughness buffer 取表面粗糙度，用 `PBR_Equation` 计算金属 Fresnel/GGX/geometry 项，再用 `PBR_visitSamples` 在 sharp/blur cubemap 间做随机+固定 importance sampling，弥补没有预滤波 mip cubemap 的限制。

质量边界：源码明确 Creative Commons Non-commercial (NC) license，并引用多篇 PBR/IBL 资料。知识库可学习 IBL 采样和材质实验台结构，但不能把源码并入通用可商用模板。
