# Path tracing cornellbox with MIS

```yaml
id: 4lfcDr
name: Path tracing cornellbox with MIS
author: cschied
source_url: https://www.shadertoy.com/view/4lfcDr
local_folder: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS
thumbnail: assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg
render_sample: artifacts/render-samples/4lfcDr-Path_tracing_cornellbox_with_MIS.png
deep_status: reviewed_visual_and_code_path_tracing
draft_source: curation/generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md
```

## 视觉判断

本地截图是典型 Cornell Box：左红墙、右绿墙、灰色地面和天花板，顶部矩形面积光，室内有一个高长方体和一个低方体。画面有明显 Monte Carlo 噪声，这是单帧每像素 32 samples、3 次 bounce 的路径追踪结果；顶部光源周围和墙角能看到间接光与软阴影。

原始标签包括：cornellbox、pathtracing、mis。原始描述是 path tracing in the cornell box。

## 代码理解

这是 single image pass 的极简 path tracer，没有外部输入，也没有累积 buffer。它把 Cornell Box 几何、采样、可见性测试和 MIS 全部写在一个 pass 里。

关键路径：

- `encrypt_tea()` / `get_random()` 用 TEA hash 为每个像素和 sample 生成随机数。
- `sample_disk()` / `sample_cos_hemisphere()` 负责均匀 disk 和余弦半球采样。
- `construct_ONB_frisvad()` 根据表面法线构建局部坐标系，用于把半球采样方向转到世界空间。
- `intersect_plane()`、`intersect_box()`、`intersect_light()`、`intersect()` 手写 Cornell Box、两个 box 和面积光的求交。
- `test_visibility()` 用二次求交判断点到光源采样点之间是否被遮挡。
- `pt_mis()` 是主体路径追踪函数：每次 bounce 同时做 next event estimation 和 BRDF 采样，并用 light pdf / brdf pdf 做 MIS 权重。
- `mainImage()` 每像素采样 `NUM_SAMPLES = 32` 次，使用 `dFdx/dFdy` 做亚像素 jitter，最后 gamma 校正输出。

这个样本没有 temporal accumulation，因此截图保留噪声；它的价值是把 MIS path tracing 的核心公式压在一个可读文件里。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

## 可复用技巧

- 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。
- 在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。
- `construct_ONB_frisvad()` 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。
- 没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

## 局限

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- `NUM_SAMPLES = 32` 与 `NUM_BOUNCES = 3` 对实时预览尚可，但不代表收敛质量。

## 后续复查重点

- 做一个累积版 variant，用 buffer 保存 progressive sampling。
- 把 `pt_mis()` 拆成公式讲解条目，特别是 NEE、BRDF sampling 和 MIS weight 的对应关系。
- 与 `Path Tracing (Disney BSDF)` 等更复杂样本建立相似引用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md`
- Local folder: `assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS`
- Thumbnail: `assets/love-top-1000/000149-4lfcDr-Path_tracing_cornellbox_with_MIS/thumbnail.jpg`
