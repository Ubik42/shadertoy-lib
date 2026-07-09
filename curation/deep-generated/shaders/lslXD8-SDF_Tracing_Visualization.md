# SDF Tracing Visualization

```yaml
id: lslXD8
name: SDF Tracing Visualization
author: paniq
source_url: https://www.shadertoy.com/view/lslXD8
local_folder: assets/love-top-1000/000190-lslXD8-SDF_Tracing_Visualization
render_sample: artifacts/render-samples/lslXD8-SDF_Tracing_Visualization.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色背景上的 SDF tracing 教学图：左侧有红色圆形搜索半径和当前 ray 点，右侧有圆形障碍/目标，背景叠加等距线和几何边界。它不是最终艺术图，而是把 sphere tracing 的过程可视化。

画面中红线表示射线推进路径，红圈表示当前位置可安全前进的距离；蓝色等值线帮助理解距离场如何约束步长。

## 代码理解

单 Image pass，但内部先实现了一套类似 Cairo 的 2D 绘图 API：`move_to`、`line_to`、`circle`、`stroke`、`fill`、`set_source_rgba`、矩阵变换和 blur。前半部分用于把线、圆、箭头、路径画出来。

后半部分才是 SDF/tracing 逻辑：`sphere`、`cone`、`plane` 等函数构造距离，`map` 合成场景，循环中按当前距离推进射线并记录调试图形。`debug_gradient`、`grad` 和等值线绘制让距离场本身变成可读的图。

## 重写简介

一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。

## 可复用技巧

- 教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。
- SDF tracing 的关键可视元素是 ray、当前点、distance radius、等值线和命中对象。
- 把 `map` 与绘图层分离，便于替换不同 SDF primitive 做课堂演示。
- 调试可视化本身也能作为知识库条目，不必只整理最终美术效果。

## 局限

- 代码大量篇幅用于绘图 API，真正 tracing 逻辑被包在后半部分，阅读入口较深。
- 不是高性能渲染写法，更偏解释器/教学风格。
- 当前截图是默认状态，交互或时间变化下的步进过程还需要录制才能完整说明。

## 二次复查记录

这条应作为“SDF 算法可视化工具”重点收录。前 300 多行不是场景渲染，而是在 GLSL 里实现了一个极简矢量绘图库：`Context` 保存当前变换、source color、线宽、blur、路径距离；`circle`、`rectangle`、`line_to`、`curve_to` 都把当前片元到图形的距离写进 `_stack.shape`；`fill` 和 `stroke` 再根据这个距离做抗锯齿混合。

后半段才是 sphere tracing 教学内容。`map` 合成平面、带挖洞的球和 cone，`paint` 先画距离场填充和等值线，再从左侧 ray origin 向鼠标方向推进。每一步都会画上一段 ray、一个以当前距离为半径的圆，并尝试一次 over-relaxation：如果前探位置的距离没有变小，就额外前进一小段。最终还用 `grad2d` 画出命中附近的梯度箭头。

手册里应把它当成“如何解释算法”的案例，而不是效果案例。它证明很多 shader 知识库条目不必只展示最终画面，也可以展示算法状态：当前点、安全半径、等值线、梯度和失败边界。对于初学者，这类图比直接看 3D raymarch 场景更容易理解为什么 SDF 步长是安全的。

## 后续复查重点

- 标签建议：SDF 可视化、sphere tracing 教学、矢量绘图 DSL、等值线、梯度、over-relaxation。
- 可在手册中抽出 `map -> distance circle -> t += h` 的流程图。
- 后续前端若支持动图，可录制鼠标移动时 tracing 圆如何变化。

## 质量审计记录

审计结论：这篇应归入 SDF sphere-tracing visualization / shader vector-drawing DSL / algorithm-teaching asset。它的价值不在最终美术，而在把 ray、distance circle、等值线、梯度和 over-relaxation 画成可读算法状态。

教学手册中建议分成两半讲：前半段是 GLSL 内的小型 2D 绘图系统，`Context` 保存当前变换、source color、line width、blur 和 shape distance，`circle/rectangle/line_to/curve_to` 都把当前片元到路径的距离写进 `_stack.shape`，`fill/stroke` 再用抗锯齿混合上色。后半段才是 SDF：`map` 合成平面、挖洞球和 cone，`paint` 先画距离场填充和等值线，再从左侧 ray origin 朝鼠标方向推进。每一步画 ray segment 和以当前距离 `h` 为半径的圆，并尝试 `k=0.2` 的 over-relaxation；最后用 `grad2d` 在命中附近画梯度箭头。

质量边界：源码未见明确许可证。它是教学可视化，不是高性能渲染管线；知识库中应把它放在基础阅读/调试章节，用来解释 `t += map(p)` 为什么安全，以及 over-relaxation 什么时候可能成立。
