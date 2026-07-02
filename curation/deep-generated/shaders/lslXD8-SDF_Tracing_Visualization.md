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
