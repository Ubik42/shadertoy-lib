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

## 简介

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

## 视觉理解

截图是一个高反射材质球放在模糊建筑环境中，球面有粗糙金属反射和划痕感，右上角还有四个竖向滑杆。它的重点不是几何，而是用 Shadertoy 的 cubemap/texture 限制去模拟游戏引擎里的 image based lighting。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image + Buffer A + Buffer B。Buffer A 存滑杆状态并绘制 UI，滑杆控制 roughness、sky color、额外分析灯等参数。Buffer B 生成 roughness map：用噪声、scratch line、triplanar scratch 和类似 3D 噪声切片的方式产出材质表面变化。

Image pass 只渲染一个 SDF 球，但材质系统很完整。`PBR_Equation` 实现 IBL/ABL 共用的 Cook-Torrance 型方程，金属 Fresnel 用复折射率 `F_ALU_N/F_ALU_K`，dielectric 用 Schlick。因为 Shadertoy cubemap 没有可直接控制的模糊 mipmap，`PBR_visitSamples` 用 5 个随机样本和 15 个固定样本做 importance sampling，再在锐利/模糊 cubemap 间混合并做 HDR remap。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：参考样本。

学习说明：

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

学习要点：
- 这条是 Shadertoy 里的 IBL 材质实验台，几何只是球，重点是粗糙环境反射和可调材质参数。
- Buffer A 保存并绘制 roughness、sky color、分析灯等滑杆值，把材质控制从主渲染中分离出来。
- Buffer B 程序生成 roughness/scratch map，让粗糙度成为表面纹理，而不是一个全局常数。
- `PBR_Equation` 覆盖 GGX、geometry term、金属复折射率 Fresnel 和 dielectric Fresnel，是 IBL 着色核心。
- 缺少预滤波 cubemap 时，`PBR_visitSamples` 用随机+固定 importance sampling 在 sharp/blur 环境之间混合近似粗糙反射。

练习方向：
- 第一阶段做最小材质实验台。只保留滑杆和材质球，将 slider 值写入 Buffer A 的状态像素，并在 Image pass 读取，确认 UI 状态和渲染状态解耦。
- 第二阶段导出 slider 调试页。分别显示 roughness、sky color、分析灯等参数值和屏幕 UI 位置，避免主渲染里混入交互逻辑。
- 第三阶段生成 roughness/scratch map。用噪声、线段划痕、layered scratches 和 triplanar scratches 生成 Buffer B，比较全局 roughness、纹理 roughness 和 scratch roughness 对反射清晰度的影响。
- 第四阶段实现 PBR 方程调试。分别输出 GGX、Fresnel、geometry term、diffuse/metal 分支和最终 specular，检查金属与电介质 Fresnel 的差别。
- 第五阶段做 cubemap 粗糙反射。没有预滤波 mip 时，用随机样本 + 固定样本 importance sampling 在 sharp/blur cubemap 之间近似粗糙反射，比较样本数、噪点和稳定性。
- 第六阶段做参数矩阵。横向调 roughness，纵向调 metallic，再叠加 scratch map 强度，形成材质球截图表。
- 第七阶段和极简 PBR 对照。把本条与 `Physically-based SDF` 对比，整理直接光 BRDF、环境光 IBL、粗糙反射采样、可调材质 UI 的学习顺序。
- 第八阶段写资源与许可边界。标注它依赖两张 cubemap、噪声纹理和 roughness buffer；源码为非商业许可，不能当作纯程序材质或自由复用模板。

### 学习拆解与前端展示补充

- 增加 material-lab pass flow。展示 Buffer A slider state/UI、Buffer B roughness/scratch map、Image sphere PBR shading 和 cubemap 依赖。
- 做 DFG-term inspector。分别输出 GGX distribution、Fresnel（金属复折射率/电介质 Schlick）、geometry term、diffuse/specular、roughness map 和 final BRDF。
- 建 IBL-sampling debugger。显示 sharp cubemap、blur cubemap、随机 5 样本、固定 15 样本、采样方向分布、roughness 对反射模糊的影响和噪声。
- 做 material-parameter matrix。横向 roughness、纵向 metallic/sky color/scratch strength，生成材质球对照表。
- 前端展示建议：提供 BufferA/B/Image pass split、slider state inspector、roughness/scratch texture preview、DFG term tabs、IBL sample lobe overlay、noncommercial license badge 和“Shadertoy IBL 材质实验台非纯程序/可商用模板”提示。

## 其他信息

### 可复用技巧

- 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。
- 材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。
- roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

### 局限

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

### 二次复查记录

这篇适合放在“实时 PBR / image based lighting”的进阶小节。它的画面只有一个金属球，但代码关注的是游戏引擎式材质系统如何在 Shadertoy 的限制下成立：没有预滤波 cubemap、没有标准材质面板、没有离线 roughness map，也要让粗糙金属反射、环境 HDR 和划痕质感可控。

三 pass 分工很清楚。Buffer A 负责滑杆 UI，并把四个滑杆值写到第一个像素供其他 pass 读取；Buffer B 生成 roughness/scratch buffer，包含线段划痕、layered scratches、triplanar scratches 和体积噪声粗糙度；Image pass 只渲染一个 SDF 球，但在 `MAT_apply()` 中把 roughness buffer、IBL 采样和附加分析光合成到材质上。这个结构很适合说明“材质实验台”应把交互参数、材质纹理和最终着色拆开。

PBR 部分的核心是 `PBR_Equation()`。它用 GGX distribution、Schlick/Disney 风格 geometry term、金属复折射率 Fresnel 或 dielectric Fresnel 计算 BRDF。对金属球，`F_ALU_N/F_ALU_K` 近似铝的复折射率，因此高光颜色不是简单白色；对 IBL 路径，函数把 distribution 外移，并用近似角度范围参与归一化。虽然不是完整工业级 PBR，但公式结构已经覆盖 D、F、G 三个关键部分。

Shadertoy 限制下最有教学价值的是 `PBR_visitSamples()`。正常引擎会用预滤波环境贴图和 BRDF LUT，这里只能从 sharp/blur 两张 cubemap 中取样，于是用 5 个随机样本加 15 个固定样本围绕反射方向做 importance sampling，并根据采样角度在清晰/模糊环境之间混合。这个方法会有抖动和采样花纹，但能直观展示 roughness 如何把镜面反射扩散成模糊环境。

手册中可把它和 `Cook-Torrance` 连起来：`Cook-Torrance` 是直接光 BRDF 参数教学，`Image Based PBR Material` 是同一类微表面思想进入环境光照和材质纹理后的版本。学习路径应先理解 D/F/G 和 Fresnel，再看本篇如何把 roughness map、cubemap HDR remap、importance sampling 和 UI 控制拼成可调材质实验。

### 质量审计记录

审计结论：这篇应归入 image-based PBR material lab / cubemap importance sampling / noncommercial reference。它的几何只是一个球，真正主题是 Shadertoy 中模拟引擎式 IBL 材质实验台。

教学手册中建议按三 pass 数据流讲：Buffer A 保存并绘制四个 slider；Buffer B 生成 roughness/scratch map，包括线段划痕、layered scratches、triplanar scratches 和体积噪声切片；Image 的 `MAT_apply` 从 roughness buffer 取表面粗糙度，用 `PBR_Equation` 计算金属 Fresnel/GGX/geometry 项，再用 `PBR_visitSamples` 在 sharp/blur cubemap 间做随机+固定 importance sampling，弥补没有预滤波 mip cubemap 的限制。

质量边界：源码明确 Creative Commons Non-commercial (NC) license，并引用多篇 PBR/IBL 资料。知识库可学习 IBL 采样和材质实验台结构，但不能把源码并入通用可商用模板。
