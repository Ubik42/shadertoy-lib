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

