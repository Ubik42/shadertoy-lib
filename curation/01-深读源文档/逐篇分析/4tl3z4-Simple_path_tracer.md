# Simple path tracer

```yaml
id: 4tl3z4
name: Simple path tracer
author: reinder
source_url: https://www.shadertoy.com/view/4tl3z4
local_folder: assets/love-top-1000/000128-4tl3z4-Simple_path_tracer
thumbnail: assets/love-top-1000/000128-4tl3z4-Simple_path_tracer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simple_path_tracer_restricted
```

## 简介

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

## 视觉理解

画面是 Cornell-box 风格的小房间：红墙、绿墙、白色墙面、两个球体和一个移动球形光源。中间有一条分割线，左右对比 path tracer 是否启用 direct light sampling；没有直接采样的一侧噪声更重、收敛更慢。

原始描述说明这个 shader 展示有无 direct light sampling 的 path tracer 差异。源码注释标明 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。场景由解析平面和球体组成：`iPlane()` / `iSphere()` 做求交，`intersect()` 返回最近命中距离和材质 id，`intersectShadow()` 只测试两个实体球是否挡住光源。材质 id 区分白/绿/红墙、玻璃/镜面球和 light sphere。

`traceEyePath()` 是核心 path tracing 函数，最大路径长度 `EYEPATHLENGTH=4`。每次命中后用 `getBRDFRay()` 生成下一跳方向：漫反射用 cosine weighted hemisphere；specular 材质用 Fresnel 在反射和折射之间随机选择。若 `directLightSampling` 开启，每个非 specular bounce 会 `sampleLight()` 采样球形光源，并用 shadow ray 判断遮挡，然后直接累加光贡献。

主函数每像素 `SAMPLES=12`，支持 DOF、animated noise、motion blur。`SHOWSPLITLINE` 会画出左右分割线；分割线位置默认随时间移动，也可用鼠标 x 控制。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 和 MIS、direct light sampling、Cornell box、Monte Carlo noise 条目互链。
- 用前端截图保留左右分屏位置，方便人类学习对比。
- 可补一个“eye path + next event estimation”流程图。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。

学习说明：

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

学习要点：
- 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。
- Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。
- 用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。
- 解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

练习方向：
- 第一阶段先搭解析 Cornell 小房间。实现 `iPlane()`、`iSphere()`、`intersect()` 和材质 id，做红绿白墙、地面、普通球和移动球光源；输出 hit id、normal、albedo 和是否命中光源。
- 第二阶段只保留漫反射路径。`traceEyePath()` 中使用 `getBRDFRay()` 做 cosine hemisphere bounce，不做 direct light sampling；固定小光源观察随机路径撞到光源的低概率和高噪声。
- 第三阶段加入左右分屏对照。左侧保持纯 BRDF 路径，右侧打开 next-event estimation；确保几何、材质、样本数、随机种子策略一致，只切换 direct light sampling。
- 第四阶段实现 `sampleLight()` 和 shadow ray。非 specular bounce 主动采样球光源，检查 light pdf、shadow visibility、BRDF 权重和几何项；用 debug 色显示直接采样贡献。
- 第五阶段加入 specular/refraction Fresnel。确认镜面/折射 bounce 是否仍由路径自然命中光源负责，避免和 direct light sampling 重复计数；分别调 R0、折射率和 roughness。
- 第六阶段分析随机采样循环。分别开启 AA、DOF、motion blur、animated noise 和鼠标分割线，记录它们如何共享 inout seed 和每像素多样本；区分相机采样、时间采样和光照采样。
- 第七阶段把它和 MIS path tracer 对照。记录只有 direct light sampling 时的限制：多光源、复杂 BSDF、环境光和 caustics 仍可能高噪声；为后续 MIS 章节建立动机。
- 最后将该条作为 path tracing 采样策略基础：小光源场景中，next-event estimation 降噪是主线，Cornell 几何只是用于控制变量的教学场景。

### 学习拆解与前端展示补充

- 增加 path-tracing contribution inspector。显示 eye path、bounce index、材质 ID、throughput、是否 specular、是否命中光源和当前累计 radiance。
- 做 direct-light-sampling split lab。固定样本数、随机种子和几何，只切换 next-event estimation，实时比较纯 BRDF 路径与主动采样球光源的噪声差异。
- 建 light-sampling debugger。展示 `sampleLight()` 的球面采样点、shadow ray、visibility、`dot(n,l)`、BRDF 权重、light pdf 和直接光贡献。
- 做 camera-sampling panel。分别开关 AA jitter、DOF aperture、motion blur 时间采样、animated noise 和鼠标分割线，说明随机数 seed 在多个采样维度中复用。
- 前端展示建议：提供 left/right NEE comparison、bounce-path table、light-sample/shadow-ray overlay、sample-count slider、noise convergence snapshots、DOF/motion blur toggles、CC BY-NC-SA badge 和“教学型 path tracer 非生产级渲染器”提示。

## 其他信息

### 可复用技巧

- 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。
- Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。
- 用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。
- 解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

### 局限

- 源码为 CC BY-NC-SA 4.0，不能直接用于商业或闭源衍生场景。
- 单 pass 每帧随机采样，没有 temporal accumulation buffer，静态截图会保留 Monte Carlo 噪声。
- 场景和材质都很小，只覆盖基础 diffuse/specular/refraction，不是生产级 path tracer。

### 二次复查记录

这篇是 path tracing 教学里非常关键的“next-event estimation 对照实验”。它把画面分成左右两侧：一侧在每个非镜面 bounce 主动采样光源，另一侧只靠路径随机撞到光源。场景很小，但正因为几何简单，噪声差异会非常直观。学习路径上它应紧跟基础 Monte Carlo/path tracing，专门解释为什么 direct light sampling 能降低小光源场景的方差。

解析几何让注意力集中在采样策略上。`iPlane()` 和 `iSphere()` 分别求 Cornell box 的墙面、两个球体和移动球形光源；`intersect()` 返回最近命中距离、材质 id 和法线；`intersectShadow()` 只测试两个实体球是否挡住光源，平面不投阴影，这是一个针对教学场景的简化。材质 id 中 `matIsLight()` 表示光源，`matIsSpecular()` 表示玻璃/镜面球，其余墙面用红绿白漫反射。

`traceEyePath()` 展示了两套贡献路径的区别。每次命中后先检查是否打到 light：如果启用 direct light sampling，只有 specular bounce 后打到光源才把它作为路径贡献，避免和直接采样重复；如果未启用，则任意路径打到光源都算。随后 `getBRDFRay()` 生成下一跳：漫反射用 cosine weighted hemisphere，specular 材质用 Fresnel 在反射和折射之间随机选择。若 direct light sampling 开启，非 specular bounce 会 `sampleLight()` 在球光源表面取一点，发 shadow ray，无遮挡时把 `fcol * LIGHTCOLOR * weight * dot(n,l)` 加到结果。

`mainImage()` 每像素 `SAMPLES=12`，还把 DOF、animated noise 和 motion blur 都塞进采样循环：先抖动像素位置，再抖动镜头孔径，最后在 `MOTIONBLURFPS` 的时间窗口内抖动光源位置。它没有逐帧 accumulation buffer，因此截图会一直有噪声，但左右分屏仍能清楚说明直接光采样的收益。手册中可把它和 `Basic Montecarlo` 对照：前者强调“单帧多样本 + NEE 对照”，后者强调“逐帧累计 + SDF 场景 + sun/sky 显式采样”。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的 next-event estimation / direct light sampling 对照型 path tracer，应放在 material.pbr-brdf / path tracing fundamentals 节点。它的教学重点是小光源场景中，主动采样光源如何降低只靠路径随机撞光源造成的高方差。

教学拆解应围绕 `traceEyePath()`：解析平面和球体提供 Cornell-box 式简化场景，`getBRDFRay()` 处理漫反射 cosine hemisphere 和 specular/refraction Fresnel 分支；启用 direct light sampling 时，非 specular bounce 会 `sampleLight()` 采球光源并发 shadow ray，未启用时则只能等路径碰巧打到光源。左右分屏保持几何、材质和样本数一致，只切换 next-event estimation，噪声差异就很清楚。

质量边界：单 pass 每帧随机采样且无 temporal accumulation，截图保留噪声是预期现象；场景材质也只覆盖基础 diffuse/specular/refraction。手册中应把它和 MIS 直接光条目、Basic Montecarlo 并列，形成采样策略学习链。
