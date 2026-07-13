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

## 简介

一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。

## 视觉理解

截图是一个金属感四元数 Julia 分形，像由许多环、管和薄片缠绕成的雕塑，背景简洁，形体表面有强烈高光。相比普通 Mandelbulb，它更像沿一个轴向拉伸的拓扑结构。

## 代码理解与教学拆解

### 当前代码阅读

源码说明这是作者 2007 demo Kindernoiser 的移植，并链接 quaternion Julia 文章。代码定义 `qsqr`、`qmul`、`qconj`、`qlength2` 等四元数运算。`map` 迭代四元数 Julia，同时维护导数/Green function 梯度，用解析方式得到距离估计；描述里也明确说 normal 来自 Green function 梯度，而不是数值差分。

`intersect` 用距离估计 raymarch，`calcNormal` 依赖解析梯度，`softshadow` 处理阴影。orbit trap 被用来伪造 ambient occlusion 和材质变化。`render` 负责相机、阴影、漫反射/高光、雾化和后期。这个条目应归为“高阶分形距离估计/解析法线”，不是一般抽象造型。

### 教学拆解建议

- 标签建议：受限源码、四元数 Julia、距离估计、Green function 法线、orbit trap、解析梯度。
- 授权处理：只保留来源链接和文字分析，不进入源码模板、训练集或可复用片段库。
- 教学中可与 Mandelbulb、Menger sponge、折叠分形并列，突出“迭代公式不同，距离估计策略也不同”。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。

学习说明：

一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。

学习要点：
- 四元数 Julia 不是 primitive 组合 SDF，而是通过 `z = z^2 + c` 的逃逸迭代估计三维分形表面距离。
- 距离估计需要在迭代中传播导数长度；`sqrt(mz2/md2)*log(mz2)` 这类公式决定 sphere tracing 能否稳定前进。
- Green function 解析梯度把法线计算移到迭代过程里，比对复杂分形距离场做数值差分更稳定、更适合金属高光。
- Orbit trap 记录迭代历史中的最小特征，可同时服务 AO、材质分区和局部颜色变化。
- 这类受限源码只适合文字拆解和概念学习；不能把源码当作模板、训练材料或可复用片段。

练习方向：
- 第一阶段从 2D 复数 Julia 入手。先在屏幕平面上做逃逸迭代，固定 `c`、最大迭代次数和 bailout 半径，输出迭代次数、逃逸时间平滑色和未逃逸区域三张图。这个阶段的目标不是好看，而是让学习者真正看懂“同一个递推在不同初值上形成边界”的基本逻辑。
- 第二阶段把 2D 复数扩展到四元数运算，但先不要 raymarch。单独写 `qmul/qsqr/qlength` 等基础函数，对若干手工输入做数值测试，再用 3D 切片或体素点云显示四元数 Julia 的隐式边界。这样可以把“复数平方”到“四元数平方”的概念迁移讲清楚。
- 第三阶段实现距离估计可视化。用最简单的 sphere tracing 渲染四元数 Julia，只输出命中距离、步数、最小距离和失败像素。把安全系数从保守到激进逐步调大，记录漏步、表面穿透和局部噪点出现的位置，建立距离估计稳定性的直觉。
- 第四阶段在迭代里传播导数长度。把 `mz2/md2` 或等价导数量单独输出为灰度图，并与最终 distance estimate 并排显示。重点观察导数过大、过小、接近 bailout 时对步长的影响，避免只把公式当作不可解释的魔法常数。
- 第五阶段比较法线方案。先用命中点附近的数值差分法线，再实现解析/传播梯度法线；用同一个金属高光、同一个 shadow 设置对比高光抖动、细节清晰度和成本。复杂分形表面的材质质量高度依赖法线，这一节应作为核心教学实验。
- 第六阶段加入 orbit trap。先把 trap 的 xyz 和长度分别映射到颜色，再尝试用它控制 AO、材质分区、局部金属度或边缘染色。要强调 trap 记录的是迭代历史中“靠近过什么”，不是普通世界坐标噪声，因此它能产生贴合分形结构的纹理。
- 第七阶段整理成分形隐式面通用笔记。把学习成果归纳为：递推定义形体、导数传播给距离估计、梯度给法线、orbit trap 给材质信息。这四个模块可以迁移到 Mandelbulb、Kleinian、IFS fractal 等案例。
- 第八阶段写清楚授权边界。教学文档只保留概念图、公式结构、链接和自己重写的最小伪代码；该受限源码不能进入模板库、训练材料或任何可复制片段。

### 学习拆解与前端展示补充

- 推荐学习定位：它应作为“分形距离估计”里的高阶样本，前置要求是先理解 2D Julia、sphere tracing 和普通数值法线，再进入四元数迭代与解析梯度。
- 关键技术分层：第一层是四元数乘法和平方，第二层是逃逸迭代，第三层是导数传播得到距离估计，第四层是 Green function 梯度和 orbit trap 材质。
- 可视化重点：前端应提供“迭代次数 / distance estimate / 法线方案 / orbit trap”四个调试页签，让用户看到分形表面不是由几何 primitive 组合出来的。
- 教学风险提示：授权限制需要在展示页显式标记为“只做文字学习与概念拆解”，并避免把源码片段放入模板或改写工具。
- 前端展示建议：把它做成分形学习卡片，左侧为静态预览与来源链接，右侧为“公式结构、距离估计、解析法线、orbit trap 用途”的分层说明。

## 其他信息

### 可复用技巧

- 四元数 Julia 的核心不是普通 SDF，而是迭代距离估计和导数传播。
- 解析法线能减少复杂分形表面的差分噪声。
- orbit trap 适合同时服务 AO、材质和局部细节标记。

### 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 静帧不能体现 quaternion 参数随时间变化的结构演化。

### 二次复查记录

这条应放在“高阶分形距离估计 / 四元数 Julia”的核心位置。它和普通 SDF 的根本区别是：距离不是由几何 primitive 组合出来的，而是由四元数迭代 `z = z^2 + c` 的逃逸行为估计出来。`map` 同时传播导数长度 `md2`，最后用 `0.25 * sqrt(mz2/md2) * log(mz2)` 得到可用于 sphere tracing 的距离估计。

源码保留了四种 normal 计算方法，当前选择 `METHOD 3`，也就是优化后的 Green function 解析梯度。它不对距离场做六次采样差分，而是在迭代过程中传播 Jacobian 的三行，最后把导数投到 `z` 上得到法线方向。这一点非常适合教学：复杂分形表面如果只用数值差分，噪声和成本都会高；解析梯度让金属感高光稳定很多。

orbit trap 在这里也不是装饰。循环记录 `trap = min(trap, vec4(abs(z.xyz), dot(z,z)))`，后续用 `tra.w` 做 ambient occlusion 近似，也可以扩展为材质变化。学习者应把它看成“迭代过程中的历史特征”，而不是普通世界坐标噪声。

### 质量审计记录

审计结论：这篇应归入 restricted quaternion Julia distance estimation / analytic Green-gradient normal / orbit-trap fractal material。它不是普通抽象 SDF，而是四元数迭代逃逸集的距离估计教学样本。

教学手册中建议把 `map` 和 `calcNormal` 拆成两个核心小节：`qsqr/qmul/qconj/qlength2` 给四元数运算，`map` 在 `z = z^2 + c` 迭代中传播 `mz2/md2`，用 `0.25*sqrt(mz2/md2)*log(mz2)` 得到可 sphere trace 的距离；`METHOD 3` 传播 Jacobian 的三行并投到 `z` 上，得到 Green function 的解析梯度法线。orbit trap `trap = min(trap, vec4(abs(z.xyz), dot(z,z)))` 则用于 AO 和材质变化。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只能保留链接、截图和文字分析；学习书可讲距离估计与解析梯度思想，但不要复制源码进入模板库或训练材料。
