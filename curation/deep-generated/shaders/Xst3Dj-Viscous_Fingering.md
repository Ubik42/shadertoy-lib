# Viscous Fingering

```yaml
id: Xst3Dj
name: Viscous Fingering
author: cornusammonis
source_url: https://www.shadertoy.com/view/Xst3Dj
local_folder: assets/love-top-1000/000264-Xst3Dj-Viscous_Fingering
render_sample: artifacts/render-samples/Xst3Dj-Viscous_Fingering.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白高对比的枝状图案，像墨水在另一种黏性液体里扩张形成的指状分叉。画面密布白色树枝状通道和黑色旋涡核心，既像 viscous fingering，也像反应扩散纹理。

## 代码理解

Buffer A 是连续元胞自动机反馈。每个像素保存三通道状态，代码读取 3x3 邻域，按中心、边邻居、角邻居计算 laplacian。随后从邻域向量差分得到 curl 和 divergence：curl 决定局部旋转角，divergence 与 laplacian 一起影响状态的扩散和收缩。

更新规则把当前向量、laplacian、divergence 和旋转组合成新的 `a,b,div`，并 clamp 到 [-1,1]。前 10 帧或按键 reset 时用噪声初始化。Image pass 非常简单，只取 Buffer A 的三通道归一化后显示 `norm.z`，于是内部状态的 divergence/相位结构被转成黑白指状纹理。

## 重写简介

一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。

## 可复用技巧

- 反馈缓冲加 3x3 邻域足以生成复杂的流体/反应扩散纹理。
- curl 控制局部旋转，divergence 控制收缩/扩张，两者组合能产生分叉。
- 显示层可以极简，只要内部状态设计得好，黑白也很有表现力。
- reset 输入对这类自组织系统很重要，便于重新开始图案演化。

## 局限

- 这是视觉类连续 CA，不是严格 Navier-Stokes 或真实黏性流体。
- 图案高度依赖初始噪声和参数，难以精确控制局部分支。
- 单张截图不能表达它的时间演化过程。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、interaction-audit、multi-pass feedback 和 preview-capability-gap；需要把连续 CA 状态、reset 和视觉化输出分开记录。
- Pass / 状态结构：Buffer A 读取噪声 texture、keyboard 和自身历史 buffer，维护三通道连续状态；Image 读取 Buffer A 并显示归一化后的 `norm.z`。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A 读取 3x3 邻域，计算三通道 laplacian、curl 与 divergence。`curl` 经过 `pow(abs(curl), pwr)` 变成旋转角，状态向量被局部旋转；laplacian、divergence 和 laplacian of divergence 控制扩散/收缩，前 10 帧或 space reset 时用噪声重新初始化。
- 资源判断：外部 texture 只是初始化噪声；核心图案来自反馈自动机。keyboard 只负责 reset，视觉主体不依赖媒体资源。
- 当前预览问题：静态截图不能表现枝状图案的生成过程；前端最好支持时间序列预览或 reset 前后对比。
- 知识库用途：适合作为“continuous cellular automata”“curl/divergence 反馈纹理”“viscous fingering visual approximation”“黑白状态场可视化”的案例。

## 质量审计记录

审计结论：这篇应放在连续元胞自动机/反馈纹理模拟章节。截图中的黑白枝状指进图案来自 Buffer A 的三通道状态演化，不是直接绘制的分支，也不是严格 Navier-Stokes 流体求解。

教学重点是局部算子组合：3x3 邻域给出 laplacian，向量差分给出 curl 和 divergence，curl 变成旋转角，laplacian/divergence 控制扩散与收缩；Image pass 只显示归一化后的 `norm.z`。这说明复杂视觉可以来自状态场自身，渲染层反而可以很薄。

质量边界：keyboard 只负责 reset，texture 主要用于初始化噪声。静态截图不能表达自组织过程，前端最好提供 reset、时间序列或多帧对比；分类上应标 visual CA / feedback simulation，而不是真实流体。
