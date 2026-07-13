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
```

## 简介

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

## 视觉理解

本地截图是典型 Cornell Box：左红墙、右绿墙、灰色地面和天花板，顶部矩形面积光，室内有一个高长方体和一个低方体。画面有明显 Monte Carlo 噪声，这是单帧每像素 32 samples、3 次 bounce 的路径追踪结果；顶部光源周围和墙角能看到间接光与软阴影。

原始标签包括：cornellbox、pathtracing、mis。原始描述是 path tracing in the cornell box。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 做一个累积版 variant，用 buffer 保存 progressive sampling。
- 把 `pt_mis()` 拆成公式讲解条目，特别是 NEE、BRDF sampling 和 MIS weight 的对应关系。
- 与 `Path Tracing (Disney BSDF)` 等更复杂样本建立相似引用。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。

学习要点：
- 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。
- 在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。
- construct_ONB_frisvad() 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。
- 没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

练习方向：
- 第一阶段手写 Cornell Box 几何。实现 `intersect_plane()`、`intersect_box()`、`intersect_light()`，用材质 id 色、normal 和 hit distance 确认墙面、盒子和面积光命中正确。
- 第二阶段建立普通 path tracing 基线。实现 TEA 随机数、Frisvad ONB 和余弦半球采样，只做漫反射 BRDF bounce，不做 NEE；保存小面积光下的高噪声基线。
- 第三阶段加入 next event estimation。每个 bounce 采样矩形面积光，计算光源采样点、几何项、light pdf、brdf pdf 和 `test_visibility()`；单独显示 NEE 贡献和可见性。
- 第四阶段处理 BRDF sampling 命中光源。BRDF 分支如果打到面积光，需要用另一侧 MIS 权重合成；分别输出 NEE 分支权重、BRDF 分支权重和两者贡献，避免重复计数。
- 第五阶段实现 balance heuristic。对比无 MIS、只有 NEE、只有 BRDF、NEE+BRDF+MIS 四种版本，观察噪声、亮度偏差、firefly 和小光源收敛速度。
- 第六阶段测试采样参数。改变 `NUM_SAMPLES`、bounce 数、面积光大小和是否加入 feedback accumulation，记录单帧噪声与 MIS 降噪关系；没有 accumulation 时噪点仍是预期现象。
- 第七阶段和 Simple path tracer 对照。那篇讲 direct light sampling 的直观差异，本篇讲双策略 pdf 和 MIS 权重；把两者串成 path tracing 采样策略学习链。
- 最后把它归为 Cornell Box MIS 教学样本：手写几何只是舞台，核心是每个 bounce 同时理解光源采样、BRDF 采样、pdf 和权重。
- 增加 path-sample inspector。显示当前像素 sample 的 TEA seed、bounce 序号、命中几何、法线、材质反照率、throughput 和累计 radiance。
- 做 MIS 双策略面板。分别展示 NEE 光源采样点、light pdf、brdf pdf、visibility、MIS 权重，以及 BRDF sampling 命中光源时的另一侧权重。
- 建噪声/收敛对照。比较 only BRDF、only NEE、NEE+BRDF 无 MIS、NEE+BRDF+MIS、不同 samples 和带/不带累积 buffer 的结果。
- 做 Cornell Box 几何调试。输出 plane/box/light 命中 id、距离、normal、shadow ray 可见性和 soft shadow 分布，避免把求交错误误认为采样噪声。
- 前端展示建议：提供 path-bounce timeline、NEE/BRDF/MIS probability table、sample-noise convergence grid、Cornell geometry inspector、accumulation toggle 和“MIS 采样策略样本非完整生产路径追踪器”提示。

## 其他信息

### 可复用技巧

- 用 Cornell Box 做 path tracing 教学时，先手写 plane / box / light 求交，能避免场景加载和 BVH 分散注意力。
- 在每个 bounce 同时采样光源和 BRDF，再用两者 pdf 做权重，可以显著减少小面积光噪声。
- `construct_ONB_frisvad()` 是适合 shader 的法线正交基构造函数，避免分支复杂的 tangent 生成。
- 没有 accumulation buffer 时，sample 数和噪声需要在文档里明确标注，避免误把噪点当材质问题。

### 局限

- 没有上一帧累积，单帧噪声明显；如果做展示或学习图，需要增加 feedback buffer 或离线多帧累积。
- 场景几何是硬编码 Cornell Box，不包含复杂材质、纹理、BVH、折射或 Russian roulette。
- `NUM_SAMPLES = 32` 与 `NUM_BOUNCES = 3` 对实时预览尚可，但不代表收敛质量。

### 二次复查记录

这篇应放在“path tracing 采样策略 / MIS”的章节。它和 `GLSL smallpt` 都是 Cornell box，但教学重点完全不同：`smallpt` 讲路径状态、材质分支和跨帧累积；本篇把材质简化到漫反射，把精力集中在 next event estimation 与 BRDF sampling 的权重组合上。

`pt_mis()` 是核心。第一次相交如果直接打到面积光，就返回光源辐射；否则每个 bounce 先构建基于法线的正交基，再执行两种采样。第一种是 NEE：`sample_light()` 在矩形面积光上取一点，计算到该点方向、几何项 `G`、light pdf 和 brdf pdf，如果 `test_visibility()` 没被遮挡，就把 `Le * brdf / light_pdf` 按 MIS 权重加入贡献。第二种是 BRDF sampling：按余弦半球采样下一条路径，如果下一次命中光源，再用 brdf pdf 与 light pdf 计算另一侧权重。

这里的 MIS 权重是 balance heuristic 的简化形式：NEE 分支使用 `light_pdf / (light_pdf + brdf_pdf)`，BRDF 命中光源分支使用 `brdf_pdf / (light_pdf + brdf_pdf)`。虽然示例把漫反射 brdf pdf 写成常量 `1/PI`，没有完整表达余弦加权 pdf 的所有细节，但它清楚展示了一个核心思想：同一条光路可能被“采光源”或“采 BRDF”两种策略采到，不能简单相加，需要按各自概率分配贡献。

场景求交全部手写。`intersect_plane()`、`intersect_box()`、`intersect_light()` 构成 Cornell box、两个盒子和矩形灯；`test_visibility()` 用二次求交判断阴影线段是否被挡；`encrypt_tea()` 和 `get_random()` 给每像素每 sample 提供随机数；`dFdx/dFdy` 用于亚像素 jitter。没有 buffer 累积，所以它用 `NUM_SAMPLES=32` 尽量在单帧内压低噪声。

手册中应强调它是“采样策略样本”，不是完整渲染器。想理解 path tracing 全局光，可以先看 `GLSL smallpt`；想理解为什么小面积光噪声大、为什么要直接采光、为什么 MIS 能合并两种估计器，再看本篇。后续如果做工程扩展，最自然的方向是加 feedback buffer 累积、Russian roulette、更多 BSDF 和 BVH，但教学核心已经在 `pt_mis()` 里。

### 质量审计记录

审计结论：这是 Cornell Box 中 next event estimation 与 BRDF sampling 的 MIS 教学样本，源码没有明确统一许可证。它应放在 path tracing 采样策略章节，而不是泛泛归为 Cornell Box 场景。

教学拆解应围绕 `pt_mis()`：每个 bounce 先直接采面积光，计算 light pdf、brdf pdf、可见性和 MIS 权重；再做余弦半球 BRDF sampling，如果下一次命中光源，用另一侧 MIS 权重合成。手写 plane/box/light 求交、TEA 随机数和 Frisvad ONB 都服务于这个采样核心。

质量边界：无 feedback 累积，32 samples 单帧噪声明显；材质简化为漫反射，没有 BVH、Russian roulette 或复杂 BSDF。手册中应把它与 smallpt/Disney BSDF 类样本建立路径追踪学习链。
