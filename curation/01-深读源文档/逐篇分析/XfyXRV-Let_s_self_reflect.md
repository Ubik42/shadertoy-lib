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

## 简介

一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。

## 视觉理解

截图是一个半透明发光多面体盒子，内部有蓝色球形结构和大量镜面反射线。外壳像玻璃/镜面组成的柏拉图立体，边和角带粉橙色 glow，内部反射让空间显得比实际几何更复杂。

这个 shader 的主题非常明确：镜面反射、折射和多面体对称。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，SDF raymarch。`poly_fold` 使用 knighty 的多面体折叠方法，把空间折到柏拉图立体的基本域；`shape` 返回面、边、角三个距离。代码分两套距离函数：`df3` 用来命中外部多面体面/边/角，`df2` 用来处理内部反射壳和内球。

`render3` 先 raymarch 外壳，计算反射和折射方向；如果折射成功，就调用 `render2` 在内部做多次 bounce。`render2` 会反复反射光线，并叠加 Beer-like 衰减、边缘 glow 和背景采样。最后用 ACES 和 sqrt 做 tone mapping。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。

学习说明：

一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。

学习要点：
- `poly_fold` 把空间折进柏拉图立体基本域，外壳复杂度首先来自对称域折叠，而不是大量手写面片。
- `shape` 同时返回面、边、角距离，`df3` 与 `df2` 分别服务外部命中/glow 和内部封闭反射空间。
- `render3` 先命中外壳并计算反射/折射，折射成功后交给 `render2` 做内部多次 deterministic bounce。
- 封闭 SDF 内部的局部反射能用少量几何制造复杂镜盒空间，不需要完整全局 path tracing。
- 边缘 glow、Beer-like 衰减、Fresnel 近似和 ACES tone mapping 共同控制高亮玻璃观感。

练习方向：
- 第一阶段实现最小多面体域折叠。先固定一种柏拉图立体或简化对称域，让 `shape()` 分别返回面、边、角三个距离，并用三种颜色调试显示。要先确认折叠后的基本域稳定、边角距离连续，再进入透明材质，否则内部反射会把几何错误放大成噪点。
- 第二阶段把外壳求交和内部空间拆成两个距离函数。外部 `df3` 只负责透明壳命中、面/边/角选择和边缘 glow 距离；内部 `df2` 负责壳体内侧、内球和可反射对象。这个拆分是镜盒案例的核心，因为外面看到的是壳，进去以后追踪的是封闭小空间。
- 第三阶段做两段式渲染流程：`render3` 从外部命中壳体，计算反射和折射入口；折射成功后把光线交给 `render2`，在内部做 3 到 6 次 deterministic bounce。建议输出每次 bounce 的命中位置、法线、剩余能量和颜色贡献，用调试图看复杂图案如何由反射次数堆出来。
- 第四阶段逐项加入视觉控制：Beer-like 衰减决定内部越走越深的染色，Fresnel 决定边缘反射强度，边缘距离倒数 glow 强化多面体轮廓，环境采样给外部反射参照，ACES/tone mapping 控制高亮不过曝。每加一项都做开关对照，避免把玻璃感误认为单一 `refract` 函数的结果。
- 第五阶段做参数敏感性实验。分别替换多面体类型、内球半径、折射率、壳体厚度、glow 宽度和 bounce 次数，记录哪些参数会让内部镜像变丰富，哪些会导致高频别名、过曝边缘或透明体读不清。这个练习能帮助判断自反射结构的可控范围。
- 最后把它和普通玻璃球、path tracing 玻璃、分形折叠体区分开：本例是“对称域折叠外壳 + 封闭空间确定性 bounce”的镜盒，不是完整全局光照。复用时适合做可控装饰晶体、抽象反射物和透明几何教学。
- 增加 polyhedral fold debugger。显示 poly_type、基本向量、折叠前后坐标、基本域、面/边/角距离和 `g_gd` glow 距离。
- 做外壳/内部双距离场视图。`df3` 外部面边角命中、`df2` 内部壳体/inner_sphere、折射入口和封闭反射空间分开显示。
- 建 deterministic bounce table。render2 每次 bounce 的命中点、normal、reflect/refract、Fresnel、Beer 衰减、剩余能量和颜色贡献逐行记录。
- 做参数敏感性矩阵。polyhedron 类型、inner sphere 半径、IOR、壳体厚度、glow 宽度、bounce 次数和 alias/过曝风险并排比较。
- 前端展示建议：提供 poly-fold domain viewer、df3/df2 split view、internal-bounce stepper、Beer/Fresnel/glow toggles、tone/alias warning panel 和 CC0/provenance note。

## 其他信息

### 可复用技巧

- `shape` 同时返回面、边、角距离，便于分别控制外壳、发光边和角点。
- 多次 bounce 不一定要全局路径追踪，在封闭 SDF 内部局部反射就能制造复杂空间。
- ACES tone mapping 对高亮玻璃和 glow 很重要。

### 局限

- 作者注释里也提到内部反射抗锯齿困难，低分辨率会有 alias。
- 视觉强依赖固定相机和参数，改多面体类型需要重新调边厚和 glow。
- 对 AI 理解很有价值，但不适合直接简化成“玻璃球”标签。

### 二次复查记录

这篇应放在“多面体域折叠 / 镜盒反射 / 折射壳内部 bounce”的章节。它和普通玻璃物体最大的区别是：外壳几何本身很少，但多面体对称折叠把空间组织成高度规则的基本域，内部反射又把同一组边、角和内球重复映射成复杂图案。标题里的 self reflect 很准确，视觉复杂度主要来自封闭壳体里的多次反射。

`poly_fold()` 是形体入口：根据 `poly_type`、`poly_U/V/W` 和几个基向量，把空间折进柏拉图立体的基本域。`shape()` 返回三个距离：`poly_plane` 对应多面体面，`poly_edge` 对应边，`poly_corner` 对应角。外层 `df3()` 用它命中面/边/角并把最近边角距离写入 `g_gd`，用于外壳 glow；内部 `df2()` 则把壳体内侧和 `inner_sphere` 合成一个封闭反射空间。

渲染分两段。`render3()` 先从外部 raymarch 到多面体，算反射 `r1` 和折射 `rr1`，外部反射只看 `render0()` 的环境/光盒；若折射成功，再调用 `render2()`。`render2()` 最多 6 次 bounce，每次在内部 SDF 里 march，计算法线、反射、折射、Fresnel 近似和 Beer-like 衰减 `exp(0.2*beerCol*tagg)`。边缘 glow 用 `g_gd.x` 的倒数放大，因此越靠近壳体边线越亮，形成粉橙色镜盒轮廓。

它的教学价值在“局部封闭空间反射”而不是全局 path tracing。没有随机采样、没有真实能量守恒、也没有多物体场景，但它通过确定性 bounce 把一个小几何场变成了高复杂度视觉。局限也很重要：内部反射高频别名明显，作者注释建议高分辨率观看；参数换成别的多面体后，边厚、内球半径、折射率和 glow 都要重新平衡。

### 质量审计记录

这篇应归到“多面体域折叠 / 折射壳 / 封闭镜盒反射”。它不是普通透明材质示例，也不是完整路径追踪；核心是一个多面体壳体把光线折入内部后，用少量确定性 bounce 生成复杂自反射结构。本地样张中半透明壳、内部球、粉橙边缘 glow 和重复镜像都与源码机制一致。

源码主入口是 `poly_fold()`、`shape()`、`df3()`、`df2()`、`render3()` 和 `render2()`。`shape()` 同时返回面、边、角距离；`df3()` 负责外壳命中和外层 glow；`df2()` 负责壳体内部与 `inner_sphere` 组成的封闭反射空间。`render3()` 命中外壳后计算 `reflect`/`refract`，`render2()` 最多 6 次内部 bounce，并叠加 Beer-like 衰减、Fresnel 近似、环境采样与 ACES tone mapping。

授权层面，shader 描述写明 CC0；源码内引用的辅助函数还标了 WTFPL、MIT 和若干 Unknown 来源。知识库可把整体作为开放学习样本，但若直接抽取某些 polyhedral/tonemapping 辅助函数，应保留原注释并注意 Unknown 来源的再利用风险。教学上重点讲“封闭空间反射如何放大几何复杂度”。
