# Let's self reflect

```yaml
id: XfyXRV
name: Let's self reflect
author: mrange
source_url: https://www.shadertoy.com/view/XfyXRV
local_folder: assets/love-top-1000/000461-XfyXRV-Let_s_self_reflect
render_sample: artifacts/render-samples/XfyXRV-Let_s_self_reflect.png
deep_status: reviewed_visual_and_code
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

