# Neural Stanford Bunny (5 kb)

```yaml
id: wtVyWK
name: Neural Stanford Bunny (5 kb)
author: blackle
source_url: https://www.shadertoy.com/view/wtVyWK
local_folder: assets/love-top-1000/000350-wtVyWK-Neural_Stanford_Bunny_5_kb_
render_sample: artifacts/render-samples/wtVyWK-Neural_Stanford_Bunny_5_kb_.png
deep_status: reviewed_visual_and_code_cc0_neural_siren_sdf_bunny_quality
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

## 二次复查记录

这篇适合放在“神经隐式表示 / SIREN SDF 压缩”的高级章节。它的价值不在普通 bunny 渲染，而在展示一个复杂 mesh 形体可以被压成 GLSL 里的小型正弦网络，然后仍然用常规 sphere tracing 渲染。

`scene(p)` 是核心。源码注释说明使用 SIREN networks with skip connections；实现上把输入点的 x/y/z 先送入多组 `sin()` 特征，再经过多层 `mat4` 权重矩阵和 `sin` 激活，最后输出一个标量距离。权重直接硬编码在 shader 里，所以没有外部模型、贴图或 mesh。

单位球外保护很重要。源码注释提到 SDF 在单位球外未定义，因此外部直接返回球形保护距离；只有进入训练域附近才调用网络近似 bunny SDF。没有这个保护，sphere tracing 会采到网络训练域外的异常值，产生不可控形体。

渲染流程和普通 SDF 仍然类似。主循环最多 150 步，每次 `dist=scene(p)` 前进；命中后 `norm(p)` 对 `scene` 做差分估算法线；反射方向 `reflect(cam,n)` 再叠加高频正弦高光，形成截图里的细条纹和金属/塑料感。

手册中应把它和 `Menger Journey` 对照：Menger 是解析规则压缩复杂度，Neural Bunny 是用训练权重压缩具体形体。前者可参数化编辑整体结构，后者能逼近特定模型但可编辑性差。两者都不依赖传统 mesh，但适用场景完全不同。

## 后续复查重点

- 可补“解析隐式 vs 神经隐式”的对照页。
- 标注训练流程缺失，不能从 shader 本身学习如何拟合权重。
- 前端源码重点跳转 `scene()`、单位球保护、`norm()`、march 循环。

## 质量审计记录

这篇应归到“神经隐式 SDF / SIREN 网络压缩 / Stanford Bunny”。本地样张能看见完整兔子轮廓和细密条纹高光；它没有 mesh、顶点、贴图或模型文件，形体来自写死在 GLSL 中的网络权重。

源码 `scene(p)` 是手写展开的 SIREN-like 网络：输入坐标经过多组 `sin()` 特征、多层 `mat4` 乘法、跳连和正弦激活，最后输出标量 SDF。单位球外用 `length(p)-.8` 作为保护距离，因为网络只在训练域内可靠。主循环最多 150 步 sphere tracing，命中后 `norm()` 对 `scene()` 做差分法线，再用反射方向和高频正弦纹理生成条纹 specular。

教学上它适合和解析分形/SDF 对照：神经隐式能压缩具体形体，但几乎不可局部编辑，训练流程也不在 shader 里。源码标注 CC0 1.0 Universal，可作为开放参考样例。
