# Displacement with Dispersion

```yaml
id: 4ldGDB
name: Displacement with Dispersion
author: cornusammonis
source_url: https://www.shadertoy.com/view/4ldGDB
local_folder: assets/love-top-1000/000252-4ldGDB-Displacement_with_Dispersion
render_sample: artifacts/render-samples/4ldGDB-Displacement_with_Dispersion.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片强烈的液态彩虹扭曲：颜色像被玻璃、水波或显微镜流体折射过，红绿蓝通道彼此拉开，形成明显的色散和流动纹理。画面更像动态介质的结果，而不是静态滤镜。

## 代码理解

Buffer A 和 Buffer B 都在生成随时间演化的向量/状态场。Buffer A 中有非线性函数、Gaussian 邻域、对角方向采样和 advection，像一个会断裂、聚合的动力系统；Buffer B 再做类似流体的反馈推进。鼠标可以向系统注入扰动。

Image pass 读取这些 buffer 得到位移方向和局部导数，再做色散采样。`sampleWeights(wl)` 给不同波长分配 RGB 权重，`sampleDisp` 沿位移方向做 64 次带波长偏移的采样并加权合成，于是红绿蓝分量不会落在同一点，产生玻璃折射/色散感。

## 重写简介

一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。

## 可复用技巧

- 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。
- 用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。
- 鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。
- 局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。

## 局限

- 多 buffer 反馈和 64 次色散采样成本都不低。
- 效果依赖历史帧，截图只能代表某一时刻的系统状态。
- 这种算法更像动态滤镜/介质，不直接生成具名物体。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、interaction-audit、multi-pass feedback 和 preview-capability-gap；需要把动力系统、位移场和 chromatic dispersion 采样分层记录。
- Pass / 状态结构：Buffer A 读取初始化 texture、keyboard 和自身历史，生成基础动态状态场；Buffer B 读取 Buffer A 并做 reverse advection/邻域推进；Image 读取原始图片和 Buffer A 位移场，输出色散位移图。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A/B 使用 3x3 邻域、反向平流、Gaussian/邻域混合和 mouse/space reset 生成会持续演化的向量/状态场。Image 中 `sampleWeights(wl)` 分配波长到 RGB 权重，`sampleDisp()` 沿归一化位移方向采样 64 次，不同 `wl` 使用不同偏移，因此产生红绿蓝分离的色散。
- 资源判断：外部图片是被扭曲的素材，初始化 texture 是状态种子；核心是反馈位移场和最终多波长采样。
- 当前预览问题：静态截图只代表某个历史状态，无法展示鼠标绘制扰动、reset 后演化和色散强度随时间变化。
- 知识库用途：适合作为“feedback displacement field”“chromatic dispersion postprocess”“multi-pass image warp”“鼠标注入动态介质”的案例。

## 质量审计记录

审计结论：这篇应归入反馈位移场 + chromatic dispersion 后处理。截图像液态玻璃或彩虹流体，但它不是直接绘制彩色纹理，而是先用多 buffer 动力系统生成位移向量场，再对输入图像做多波长偏移采样。

教学手册中建议按 pass 拆解：Buffer A 是 fracturing dynamical system，用非线性、Gaussian 邻域、反向 advection 和鼠标注入生成基础状态；Buffer B 是 fluid-like feedback，用 curl、divergence、laplacian 和 reverse advection 推进位移场；Image pass 用 `sampleWeights(wl)` 给不同波长分配 RGB 权重，`sampleDisp` 循环 64 次沿位移方向采样，让红绿蓝落在不同位置。这个结构适合解释“动态介质”和“最终折射/色散”应分层设计。

质量边界：它依赖历史帧、texture、keyboard reset 和 mouse paint，静态截图只能表达某一时刻。源码中未看到清晰许可证字段，公开复用应回原页确认；教学上可提炼为可重写的系统架构，而不是直接复制源码。
