# Path Tracer MIS (progressive)

```yaml
id: MsXfz4
name: Path Tracer MIS (progressive)
author: koiava
source_url: https://www.shadertoy.com/view/MsXfz4
local_folder: assets/love-top-1000/000174-MsXfz4-Path_Tracer_MIS_progressive_
render_sample: artifacts/render-samples/MsXfz4-Path_Tracer_MIS_progressive_.png
deep_status: reviewed_code_local_preview_issue_progressive_mis_path_tracer
```

## 视觉判断

本地截图是黑屏，只显示画布边框和 preview overlay。脚本没有报告编译错误，但 progressive Buffer A 没有在本地 renderer 中产出可见累积结果；因此这张预览不能作为视觉判断依据。

从源码看，原作应是带球光、纹理平面、圆柱、球体和盒子的 progressive path tracer，用来展示 next event estimation、multiple importance sampling、GGX microfacet 和法线贴图。

## 代码理解

三 pass：Common 放 Ray、Camera、SurfaceHitInfo、PDF 转换、MIS 权重和采样工具；Buffer A 做路径追踪和自反馈累积；Image pass 读取 Buffer A 做 gamma/色调和底部 slider UI。Buffer A 开头定义 `PIXEL_SAMPLES=1`、`DL_SAMPLES=1`、`MAX_DEPTH=4`、`LENS_SIZE=0.3`，并把累积起始帧、相机位置、相机方向塞进 buffer 的前三个像素。

`initScene` 创建一个球光、两块平面、一个圆柱、两个球和一个 AABB；`createMaterial` 支持 diffuse texture、specular texture、roughness、normal map 和 tex scale。BRDF 部分实现 GGX 的 `eval/sample/pdf`、Schlick Fresnel、diffuse/specular 混合。每次 bounce 中，直接光由 light sampling 与 BSDF sampling 两条路径估计，再用 Common 的 `misWeight` 加权。`Radiance` 迭代 `MAX_DEPTH`，更新 `pathWeight` 并沿 BSDF 采样方向继续追踪。

## 重写简介

一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。

## 可复用技巧

- Shadertoy buffer 的前几个像素可以保存相机状态、累积起点等小型持久状态。
- MIS 结构要把 light sampling PDF 和 BSDF PDF 都写清楚，后续 debug 才有抓手。
- 材质贴图、roughness 贴图和 normal map 最好在 `fixMtl` 这类函数中统一展开。
- Progressive path tracer 的 Image pass 应尽量只做显示和 UI，不混进采样逻辑。

## 局限

- 当前本地 renderer 下 progressive buffer 没有有效出图，预览为黑屏。
- 代码规模大且包含大量 path tracing 基础设施，单个参数改动可能影响 MIS 能量守恒。
- `PIXEL_SAMPLES=1` 依赖长时间累积，短时间截图难以代表最终质量。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview issue、progressive multi-pass、path tracing/MIS/GGX 主题和复杂 renderer 基础设施；需要确认黑屏是预览流程问题还是采样逻辑问题。
- Pass / 状态结构：Common 放 MIS 权重、PDF 面积/立体角转换、采样、Ray/Camera/SurfaceHitInfo 等基础设施。Buffer A 定义 `PIXEL_SAMPLES=1`、`DL_SAMPLES=1`、`MAX_DEPTH=4`、`LENS_SIZE=0.3`，前三个像素保存 accumulation start、camera pos、camera dir；`initScene` 建球光、平面、圆柱、球体和 AABB，材质支持 diffuse/specular/roughness/normal map；`Radiance` 逐 bounce 追踪，直接光同时走 light sampling 和 BSDF sampling，并用 `misWeight` 合并。Image pass 读取 Buffer A 做显示和底部 slider UI。
- 资源判断：没有模型资源；依赖 texture x3 和 Buffer A 自反馈累积。当前 capability 报告显示输入链路可支持，但历史预览仍是黑屏，需要重跑足够帧数。
- 当前预览问题：`PIXEL_SAMPLES=1` 需要多帧渐进累积，截图前必须 settle；还要检查前三个状态像素是否被 viewer 当普通颜色污染或未正确保留。
- 后续排查动作：导出 Buffer A 第 1/16/128/512 帧、状态像素和 Image pass；知识库拆“Shadertoy progressive path tracer state pixels”“direct lighting MIS light-vs-BSDF sampling”“GGX material sampling in GLSL”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“progressive path tracer / MIS 直接光 / GGX microfacet / 状态像素累积 / 景深相机”。它不是普通 raymarch 场景，也不是静态材质 demo；重点是采样器、PDF、MIS 权重和多帧累积如何组合。
- 源码证据：Common 的 `misWeight`、PDF 转换、hemisphere sampling 和几何相交是采样基础；Buffer A 用 `PIXEL_SAMPLES=1`、`DL_SAMPLES=1`、`MAX_DEPTH=4`、`LENS_SIZE=0.3` 控制渐进采样，并把 accumulation start、camera pos、camera dir 存在前三个像素。
- 光照证据：`initScene` 创建球光、平面、圆柱、球体和 AABB，材质支持 diffuse/specular/roughness/normal map。`Radiance` 每个 bounce 同时调用 `salmpleLight` 和 `sampleBSDF`，分别走 light sampling 与 BSDF sampling，再用 `misWeight` 合并贡献。
- 预览状态：当前 render sample 仍是黑屏，说明 Buffer A 自反馈累积、状态像素或足够帧数 settle 仍未被本地 viewer 正确验证；保留 `local_preview_issue_progressive_mis_path_tracer`。
- 教学拆法：先单独讲状态像素和累积帧，再讲 direct lighting MIS 的两条采样路径，最后讲 GGX visible normal sampling 与材质贴图；视觉样张要等 128/512 帧以上再用于手册。
