# Julia - Quaternion 1

```yaml
id: MsfGRr
name: Julia - Quaternion 1
author: iq
source_url: https://www.shadertoy.com/view/MsfGRr
local_folder: assets/love-top-1000/000214-MsfGRr-Julia_-_Quaternion_1
render_sample: artifacts/render-samples/MsfGRr-Julia_-_Quaternion_1.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是一个金属感四元数 Julia 分形，像由许多环、管和薄片缠绕成的雕塑，背景简洁，形体表面有强烈高光。相比普通 Mandelbulb，它更像沿一个轴向拉伸的拓扑结构。

## 代码理解

源码说明这是作者 2007 demo Kindernoiser 的移植，并链接 quaternion Julia 文章。代码定义 `qsqr`、`qmul`、`qconj`、`qlength2` 等四元数运算。`map` 迭代四元数 Julia，同时维护导数/Green function 梯度，用解析方式得到距离估计；描述里也明确说 normal 来自 Green function 梯度，而不是数值差分。

`intersect` 用距离估计 raymarch，`calcNormal` 依赖解析梯度，`softshadow` 处理阴影。orbit trap 被用来伪造 ambient occlusion 和材质变化。`render` 负责相机、阴影、漫反射/高光、雾化和后期。这个条目应归为“高阶分形距离估计/解析法线”，不是一般抽象造型。

## 重写简介

一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。

## 可复用技巧

- 四元数 Julia 的核心不是普通 SDF，而是迭代距离估计和导数传播。
- 解析法线能减少复杂分形表面的差分噪声。
- orbit trap 适合同时服务 AO、材质和局部细节标记。

## 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 静帧不能体现 quaternion 参数随时间变化的结构演化。
