# Neural Stanford Bunny (5 kb)

```yaml
id: wtVyWK
name: Neural Stanford Bunny (5 kb)
author: blackle
source_url: https://www.shadertoy.com/view/wtVyWK
local_folder: assets/love-top-1000/000350-wtVyWK-Neural_Stanford_Bunny_5_kb_
render_sample: artifacts/render-samples/wtVyWK-Neural_Stanford_Bunny_5_kb_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深灰背景中的 Stanford Bunny 形体。模型是黑灰金属/塑料质感，表面带明显细密的条纹和高光，轮廓完整但略有隐式重建的波纹感。

## 代码理解

单 Image pass，没有 mesh、纹理或模型数据。`scene` 是一个手写展开的 SIREN/隐式神经网络：输入点 `p` 先经过多组 `sin` 特征，再经过多层 `mat4` 乘法、跳连和 `sin` 激活，最后输出一个标量 SDF。代码开头也说明它使用 SIREN networks with skip connections。

如果点在单位球外，`scene` 返回简单球外距离作为保护；单位球内才使用网络近似 Stanford Bunny 的 signed distance。`mainImage` 从固定起点沿相机方向 sphere tracing，最多 150 步；命中后用 `norm` 对 `scene` 做差分估算法线，再用反射方向和高频正弦纹理制造条纹高光。鼠标可控制旋转。

## 重写简介

一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 `mat4` 和 `sin` 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。

## 可复用技巧

- 小型 SIREN 网络可以把复杂形体压成一段 shader 代码，不需要 mesh 顶点。
- 对隐式 SDF 做 sphere tracing 与差分法线，渲染流程仍和普通 SDF 一致。
- 单位球外保护距离很重要，否则神经 SDF 在训练域外会产生不可控形体。

## 局限

- 形体来自已训练好的权重，源码本身不说明训练数据和训练流程。
- 网络 SDF 可编辑性低，想改耳朵/姿态几乎只能重新训练或重新拟合。
- 表面条纹是程序高光/网络误差共同形成的视觉特征，不是模型材质纹理。

