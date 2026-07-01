# Abstract Glassy Field

```yaml
id: 4ttGDH
name: Abstract Glassy Field
author: Shane
source_url: https://www.shadertoy.com/view/4ttGDH
local_folder: assets/love-top-1000/000357-4ttGDH-Abstract_Glassy_Field
render_sample: artifacts/render-samples/4ttGDH-Abstract_Glassy_Field.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红紫色的玻璃状有机隧道。近处有大块半透明紫色团块，远处是红橙热熔背景，边缘带强烈蓝白高光，整体像在发热液体玻璃结构中穿行。

## 代码理解

单 Image pass。`camPath` 生成随 z 前进的弯曲相机路径，`map` 把空间点相对路径平移后，使用 `cos` 和 `sin` 的三维组合变形，再取长度形成“球化”的 blob 距离场。作者也在注释里说明这是廉价的假场，不是真实材料模型。

`trace` 是基础 raymarch，同时在接近表面时积累 `accum` 作为 glow。命中后通过法线、AO、阴影、环境贴图和反射/折射近似生成玻璃质感；`envMap` 从纹理三平面采样做伪环境映射。相机沿路径前进，光源跟随相机前方，镜头还有轻微畸变。

## 重写简介

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

## 可复用技巧

- 三维正弦场取长度可以快速生成连续 blob 结构。
- raymarch 中的接近度累积能廉价模拟内部发光。
- 相机路径与距离场共用同一 `camPath`，能避免穿模并引导镜头穿过结构。

## 局限

- 玻璃和折射是视觉近似，不是物理光线多次折射。
- 形体语义抽象，不能拆成明确对象。
- 高度依赖纹理环境映射和强后处理，换输入纹理会明显改变质感。

