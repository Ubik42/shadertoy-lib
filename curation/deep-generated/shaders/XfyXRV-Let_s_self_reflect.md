# Let's self reflect

```yaml
id: XfyXRV
name: Let's self reflect
author: mrange
source_url: https://www.shadertoy.com/view/XfyXRV
local_folder: assets/love-top-1000/000461-XfyXRV-Let_s_self_reflect
render_sample: artifacts/render-samples/XfyXRV-Let_s_self_reflect.png
deep_status: reviewed_visual_and_code_cc0_polyhedral_refraction_self_reflection_quality
```

## 视觉判断

截图是一个半透明发光多面体盒子，内部有蓝色球形结构和大量镜面反射线。外壳像玻璃/镜面组成的柏拉图立体，边和角带粉橙色 glow，内部反射让空间显得比实际几何更复杂。

这个 shader 的主题非常明确：镜面反射、折射和多面体对称。

## 代码理解

单 Image pass，SDF raymarch。`poly_fold` 使用 knighty 的多面体折叠方法，把空间折到柏拉图立体的基本域；`shape` 返回面、边、角三个距离。代码分两套距离函数：`df3` 用来命中外部多面体面/边/角，`df2` 用来处理内部反射壳和内球。

`render3` 先 raymarch 外壳，计算反射和折射方向；如果折射成功，就调用 `render2` 在内部做多次 bounce。`render2` 会反复反射光线，并叠加 Beer-like 衰减、边缘 glow 和背景采样。最后用 ACES 和 sqrt 做 tone mapping。

## 重写简介

一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。

## 可复用技巧

- `shape` 同时返回面、边、角距离，便于分别控制外壳、发光边和角点。
- 多次 bounce 不一定要全局路径追踪，在封闭 SDF 内部局部反射就能制造复杂空间。
- ACES tone mapping 对高亮玻璃和 glow 很重要。

## 局限

- 作者注释里也提到内部反射抗锯齿困难，低分辨率会有 alias。
- 视觉强依赖固定相机和参数，改多面体类型需要重新调边厚和 glow。
- 对 AI 理解很有价值，但不适合直接简化成“玻璃球”标签。

## 二次复查记录

这篇应放在“多面体域折叠 / 镜盒反射 / 折射壳内部 bounce”的章节。它和普通玻璃物体最大的区别是：外壳几何本身很少，但多面体对称折叠把空间组织成高度规则的基本域，内部反射又把同一组边、角和内球重复映射成复杂图案。标题里的 self reflect 很准确，视觉复杂度主要来自封闭壳体里的多次反射。

`poly_fold()` 是形体入口：根据 `poly_type`、`poly_U/V/W` 和几个基向量，把空间折进柏拉图立体的基本域。`shape()` 返回三个距离：`poly_plane` 对应多面体面，`poly_edge` 对应边，`poly_corner` 对应角。外层 `df3()` 用它命中面/边/角并把最近边角距离写入 `g_gd`，用于外壳 glow；内部 `df2()` 则把壳体内侧和 `inner_sphere` 合成一个封闭反射空间。

渲染分两段。`render3()` 先从外部 raymarch 到多面体，算反射 `r1` 和折射 `rr1`，外部反射只看 `render0()` 的环境/光盒；若折射成功，再调用 `render2()`。`render2()` 最多 6 次 bounce，每次在内部 SDF 里 march，计算法线、反射、折射、Fresnel 近似和 Beer-like 衰减 `exp(0.2*beerCol*tagg)`。边缘 glow 用 `g_gd.x` 的倒数放大，因此越靠近壳体边线越亮，形成粉橙色镜盒轮廓。

它的教学价值在“局部封闭空间反射”而不是全局 path tracing。没有随机采样、没有真实能量守恒、也没有多物体场景，但它通过确定性 bounce 把一个小几何场变成了高复杂度视觉。局限也很重要：内部反射高频别名明显，作者注释建议高分辨率观看；参数换成别的多面体后，边厚、内球半径、折射率和 glow 都要重新平衡。

## 质量审计记录

这篇应归到“多面体域折叠 / 折射壳 / 封闭镜盒反射”。它不是普通透明材质示例，也不是完整路径追踪；核心是一个多面体壳体把光线折入内部后，用少量确定性 bounce 生成复杂自反射结构。本地样张中半透明壳、内部球、粉橙边缘 glow 和重复镜像都与源码机制一致。

源码主入口是 `poly_fold()`、`shape()`、`df3()`、`df2()`、`render3()` 和 `render2()`。`shape()` 同时返回面、边、角距离；`df3()` 负责外壳命中和外层 glow；`df2()` 负责壳体内部与 `inner_sphere` 组成的封闭反射空间。`render3()` 命中外壳后计算 `reflect`/`refract`，`render2()` 最多 6 次内部 bounce，并叠加 Beer-like 衰减、Fresnel 近似、环境采样与 ACES tone mapping。

授权层面，shader 描述写明 CC0；源码内引用的辅助函数还标了 WTFPL、MIT 和若干 Unknown 来源。知识库可把整体作为开放学习样本，但若直接抽取某些 polyhedral/tonemapping 辅助函数，应保留原注释并注意 Unknown 来源的再利用风险。教学上重点讲“封闭空间反射如何放大几何复杂度”。
