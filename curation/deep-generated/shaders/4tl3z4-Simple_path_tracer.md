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
draft_source: curation/generated/shaders/4tl3z4-Simple_path_tracer.md
```

## 视觉判断

画面是 Cornell-box 风格的小房间：红墙、绿墙、白色墙面、两个球体和一个移动球形光源。中间有一条分割线，左右对比 path tracer 是否启用 direct light sampling；没有直接采样的一侧噪声更重、收敛更慢。

原始描述说明这个 shader 展示有无 direct light sampling 的 path tracer 差异。源码注释标明 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。

## 代码理解

单 Image pass。场景由解析平面和球体组成：`iPlane()` / `iSphere()` 做求交，`intersect()` 返回最近命中距离和材质 id，`intersectShadow()` 只测试两个实体球是否挡住光源。材质 id 区分白/绿/红墙、玻璃/镜面球和 light sphere。

`traceEyePath()` 是核心 path tracing 函数，最大路径长度 `EYEPATHLENGTH=4`。每次命中后用 `getBRDFRay()` 生成下一跳方向：漫反射用 cosine weighted hemisphere；specular 材质用 Fresnel 在反射和折射之间随机选择。若 `directLightSampling` 开启，每个非 specular bounce 会 `sampleLight()` 采样球形光源，并用 shadow ray 判断遮挡，然后直接累加光贡献。

主函数每像素 `SAMPLES=12`，支持 DOF、animated noise、motion blur。`SHOWSPLITLINE` 会画出左右分割线；分割线位置默认随时间移动，也可用鼠标 x 控制。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

## 可复用技巧

- 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。
- Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。
- 用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。
- 解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

## 局限

- 源码为 CC BY-NC-SA 4.0，不能直接用于商业或闭源衍生场景。
- 单 pass 每帧随机采样，没有 temporal accumulation buffer，静态截图会保留 Monte Carlo 噪声。
- 场景和材质都很小，只覆盖基础 diffuse/specular/refraction，不是生产级 path tracer。

## 后续复查重点

- 和 MIS、direct light sampling、Cornell box、Monte Carlo noise 条目互链。
- 用前端截图保留左右分屏位置，方便人类学习对比。
- 可补一个“eye path + next event estimation”流程图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tl3z4-Simple_path_tracer.md`
- Local folder: `assets/love-top-1000/000128-4tl3z4-Simple_path_tracer`
- Thumbnail: `assets/love-top-1000/000128-4tl3z4-Simple_path_tracer/thumbnail.jpg`
