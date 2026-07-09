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

## 二次复查记录

这条应放在“高阶分形距离估计 / 四元数 Julia”的核心位置。它和普通 SDF 的根本区别是：距离不是由几何 primitive 组合出来的，而是由四元数迭代 `z = z^2 + c` 的逃逸行为估计出来。`map` 同时传播导数长度 `md2`，最后用 `0.25 * sqrt(mz2/md2) * log(mz2)` 得到可用于 sphere tracing 的距离估计。

源码保留了四种 normal 计算方法，当前选择 `METHOD 3`，也就是优化后的 Green function 解析梯度。它不对距离场做六次采样差分，而是在迭代过程中传播 Jacobian 的三行，最后把导数投到 `z` 上得到法线方向。这一点非常适合教学：复杂分形表面如果只用数值差分，噪声和成本都会高；解析梯度让金属感高光稳定很多。

orbit trap 在这里也不是装饰。循环记录 `trap = min(trap, vec4(abs(z.xyz), dot(z,z)))`，后续用 `tra.w` 做 ambient occlusion 近似，也可以扩展为材质变化。学习者应把它看成“迭代过程中的历史特征”，而不是普通世界坐标噪声。

## 后续复查重点

- 标签建议：受限源码、四元数 Julia、距离估计、Green function 法线、orbit trap、解析梯度。
- 授权处理：只保留来源链接和文字分析，不进入源码模板、训练集或可复用片段库。
- 教学中可与 Mandelbulb、Menger sponge、折叠分形并列，突出“迭代公式不同，距离估计策略也不同”。

## 质量审计记录

审计结论：这篇应归入 restricted quaternion Julia distance estimation / analytic Green-gradient normal / orbit-trap fractal material。它不是普通抽象 SDF，而是四元数迭代逃逸集的距离估计教学样本。

教学手册中建议把 `map` 和 `calcNormal` 拆成两个核心小节：`qsqr/qmul/qconj/qlength2` 给四元数运算，`map` 在 `z = z^2 + c` 迭代中传播 `mz2/md2`，用 `0.25*sqrt(mz2/md2)*log(mz2)` 得到可 sphere trace 的距离；`METHOD 3` 传播 Jacobian 的三行并投到 `z` 上，得到 Green function 的解析梯度法线。orbit trap `trap = min(trap, vec4(abs(z.xyz), dot(z,z)))` 则用于 AO 和材质变化。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只能保留链接、截图和文字分析；学习书可讲距离估计与解析梯度思想，但不要复制源码进入模板库或训练材料。
