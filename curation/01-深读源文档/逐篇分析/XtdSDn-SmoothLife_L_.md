# SmoothLife(L)

```yaml
id: XtdSDn
name: SmoothLife(L)
author: chronos
source_url: https://www.shadertoy.com/view/XtdSDn
local_folder: assets/love-top-1000/000178-XtdSDn-SmoothLife_L_
render_sample: artifacts/render-samples/XtdSDn-SmoothLife_L_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。

## 视觉理解

截图是黑底上的青色细胞网络，既像 Conway Life 的 glider/colony，又因为连续卷积规则呈现出柔软的胶状边界。当前画面有许多发亮边缘和小圆点，说明系统已经进入自组织的 SmoothLife 动态。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 保存并迭代状态，Image pass 把状态映射成颜色。Buffer A 的状态通道含义很明确：`x` 是当前细胞值，`y/z` 存外环和内盘卷积结果。`convolve` 对半径 `r.x=10`、`r.y=3` 的邻域求积分，分别得到 ring 与 disk 的平均占用率。

SmoothLife 规则由四个阈值 `b1/b2/d1/d2` 和两个平滑宽度 `alpha_n/alpha_m` 定义。`transition_function` 用 sigmoid 组合 birth/survival 曲线，再以 `dt=0.30` 更新 `color.x += dt * (2*transition - 1)`。空格或前 10 帧会用 hash 加 texture 初始化；鼠标可画环形扰动；上下键用于清空或查看 transition function。Image pass 用 `buffer.x/y/z` 给细胞、外环、内盘上色，并用相邻采样增强边缘发光。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 4，定位：进阶样本。

学习说明：

一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。

学习要点：
- 连续 cellular automaton 文档应先说明状态通道含义和卷积半径。
- ring/disk 两类邻域可以在同一卷积循环里同时累积。
- 用 sigmoid 代替硬阈值能把 Life 规则推广到连续密度场。
- 交互调试键可以显示 transition function 或重置场，便于调参。

练习方向：
- 第一阶段分清状态通道。把 Buffer A 的 `x` 细胞状态、`y` outer ring 卷积、`z` inner disk 卷积分别显示，避免把状态和统计量混读。
- 第二阶段实现 ring/disk 卷积。用 `r=vec2(10,3)` 的朴素双循环同时累计外环和内盘，在同一初始图案上显示内盘平均、外环平均和差值。
- 第三阶段画转移函数。用 `b1/b2/d1/d2/alpha_n/alpha_m` 画 sigmoid birth/survival 函数，并把当前像素的 ring/disk 坐标投到函数图上辅助调参。
- 第四阶段推进连续密度。按 `color.x += dt * (2*transition - 1)` 更新，逐步调 `dt`、clamp 和平滑参数，观察从硬阈值 Life 到柔软游走细胞的变化。
- 第五阶段加交互与调试视图。加入鼠标环形扰动、Space/reset、上下键调试，比较不同初始化和规则参数下全灭、全满、振荡、活跃网络的状态。
- 第六阶段做半径/分辨率成本表。记录卷积半径、采样次数、分辨率和帧率的关系，说明朴素双循环是主要限制。
- 第七阶段和离散 Conway Life、反应扩散、粒子系统对照，固定同一初始图案观察演化语义差异。SmoothLife 是连续 CA，不是化学扩散或个体粒子。
- 第八阶段写模拟边界。依赖 self-buffer、初始化纹理、keyboard 和 mouse；学习价值在连续场状态如何用 feedback buffer 演化，而不是画面着色。

## 其他信息

### 可复用技巧

- 连续 cellular automaton 文档应先说明状态通道含义和卷积半径。
- ring/disk 两类邻域可以在同一卷积循环里同时累积。
- 用 sigmoid 代替硬阈值能把 Life 规则推广到连续密度场。
- 交互调试键可以显示 transition function 或重置场，便于调参。

### 局限

- 朴素卷积双循环代价随半径平方增长，分辨率高时很贵。
- 初始纹理和随机场会显著影响短时间截图形态。
- 规则参数很敏感，稍微改动可能从活跃图案变成全灭或全满。

### 二次复查记录

复查日期：2026-07-03

源码复查确认：这是 Stephan Rafler SmoothLife 连续自动机的 Shadertoy 实现。它应归入 continuous cellular automata / reaction-diffusion-like simulation，而不是普通噪声纹理或粒子系统。

补充源码依据：

- Buffer A 的 `color.x` 是细胞状态，`color.yz` 保存 outer ring / inner disk 两个卷积统计。
- 半径参数为 `r=vec2(10.0, 3.0)`，`convolve()` 在外半径范围内双循环，同时累积 ring 与 disk。
- `transition_function()` 由 `sigmoid_ab()` 和 `sigmoid_mix()` 拼 birth/survival 平滑曲线，参数为 `b1/b2/d1/d2/alpha_n/alpha_m`。
- 每帧用 `color.x += dt * (2.0 * transition_function(...) - 1.0)` 更新，再 clamp 到 `[0,1]`。
- Space 或前 10 帧用 hash 与纹理初始化；鼠标可以画环形扰动；上下键用于 transition/debug 或清空。
- Image pass 读取 `buffer.x/y/z` 上色，并额外用偏移采样增强边缘发光。

学习价值：

- 这是连续 CA 规则解释的好样本，关键是把“邻域统计”和“状态更新”分清。
- 可用于对比离散 Conway Life：硬阈值变成 sigmoid，二值细胞变成连续密度。
- 性能瓶颈明确在朴素卷积，可作为后续优化到 separable/filter/mipmap 的候选。

### 质量审计记录

审计结论：这篇应归入 continuous cellular automata / SmoothLife simulation / feedback buffer field。它不是粒子系统，也不是反应扩散的化学模型，而是 Stephan Rafler SmoothLife 的连续 CA 实现。

教学手册中建议先纠正常见误读：Buffer A 输出的 `x` 是当前细胞状态，`y/z` 才是 outer ring 与 inner disk 的卷积统计；源码顶部的 x/y 注释指的是 `convolve()` 返回值，不是最终 buffer 三通道整体语义。规则层面，`convolve` 在 `r=vec2(10,3)` 的邻域里采样状态场，`transition_function` 用 sigmoid 组合 birth/survival 区间，每帧以 `dt=0.30` 推进连续密度。

质量边界：依赖 self-buffer、初始化纹理、keyboard 和 mouse；朴素双循环卷积是主要成本和分辨率限制。它的学习价值在“连续场状态如何用 feedback buffer 演化”，不是画面着色本身；手册里应把初始化、卷积、转移函数、显示 pass 分开讲。
