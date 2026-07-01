# Paint streams

```yaml
id: WtfyDj
name: Paint streams
author: michael0884
source_url: https://www.shadertoy.com/view/WtfyDj
local_folder: assets/love-top-1000/000621-WtfyDj-Paint_streams
render_sample: artifacts/render-samples/WtfyDj-Paint_streams.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图基本可信，但看起来像早期状态：白底上只有两条橙/蓝色弯曲颜料流。这个 shader 需要反馈推进，长时间运行后会形成更复杂的 paint streams；当前 6 秒截图足以确认颜色、笔触和边界，但不代表最终满屏发展状态。

## 代码理解

这是 Common + Buffer A/B/C + Image 的粒子/元胞自动机式流体。作者描述为 cellular automaton particle tracking，用每个像素保存一个 virtual particle。

Common 定义 `particle` 结构：位置 `X`、速度 `V`、质量/颜色 `M`。因为 buffer 通道有限，`encode`/`decode` 把二维向量打包进 float；`saveParticle` 和 `getParticle` 负责状态存取。`Reintegration` 从邻域粒子的更新后分布中重新积分当前像素状态，`Simulation` 根据邻域密度、压力 `Pf`、边界法线和鼠标输入更新粒子。

Buffer A 做 reintegration 和初始随机粒子场；Buffer B 做 simulation，并在左右上方注入两股不同颜色/方向的流；Buffer C 把粒子分布渲染成密度场；Image 根据密度、梯度、边界和色相混合做最终着色。截图里两条弯曲笔触正是两个注入口的早期轨迹。

## 重写简介

一个像素粒子追踪的保守流体/颜料流 shader。每个像素存一个虚拟粒子的位置、速度和质量颜色，通过邻域 reintegration 与 simulation 在反馈 buffer 中推进，再把密度场着色成橙蓝颜料流。适合学习 GPU 上的粒子元胞自动机、状态打包、守恒式 advection 和流体可视化。

## 可复用技巧

- 用 encode/decode 把粒子位置和速度塞进 RGBA float buffer。
- 每个像素一粒子，可以把粒子系统和屏幕网格合并。
- 注入口只需在模拟 pass 中覆盖局部状态，就能持续产生流。
- 渲染 pass 单独从密度梯度做法线/高光，模拟和视觉可以解耦。

## 局限

- 需要较长反馈时间才能看到充分展开的流体结构。
- 算法较定制，依赖固定 buffer 精度和读写顺序。
- 当前截图只记录早期状态，后续可增加更长 settle 时间复测。
