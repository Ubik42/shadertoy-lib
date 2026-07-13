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

## 简介

一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。

## 视觉理解

截图是蓝色背景上的 SDF tracing 教学图：左侧有红色圆形搜索半径和当前 ray 点，右侧有圆形障碍/目标，背景叠加等距线和几何边界。它不是最终艺术图，而是把 sphere tracing 的过程可视化。

画面中红线表示射线推进路径，红圈表示当前位置可安全前进的距离；蓝色等值线帮助理解距离场如何约束步长。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但内部先实现了一套类似 Cairo 的 2D 绘图 API：`move_to`、`line_to`、`circle`、`stroke`、`fill`、`set_source_rgba`、矩阵变换和 blur。前半部分用于把线、圆、箭头、路径画出来。

后半部分才是 SDF/tracing 逻辑：`sphere`、`cone`、`plane` 等函数构造距离，`map` 合成场景，循环中按当前距离推进射线并记录调试图形。`debug_gradient`、`grad` 和等值线绘制让距离场本身变成可读的图。

### 教学拆解建议

- 标签建议：SDF 可视化、sphere tracing 教学、矢量绘图 DSL、等值线、梯度、over-relaxation。
- 可在手册中抽出 `map -> distance circle -> t += h` 的流程图。
- 后续前端若支持动图，可录制鼠标移动时 tracing 圆如何变化。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。

学习要点：
- 教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。
- SDF tracing 的关键可视元素是 ray、当前点、distance radius、等值线和命中对象。
- 把 map 与绘图层分离，便于替换不同 SDF primitive 做课堂演示。
- 调试可视化本身也能作为知识库条目，不必只整理最终美术效果。

练习方向：
- 第一阶段不写 raymarch，只写 2D drawing DSL。实现线段、圆、矩形、箭头、半透明填充、描边抗锯齿和简单标记文字；目标是得到一个能表达算法状态的画布，而不是最终美术 shader。
- 第二阶段把绘图状态封装成 `Context`。让 transform、line width、blur、source color、shape distance 都通过统一结构传递，再写 `fill/stroke` 混合；这一步用于理解为什么教学可视化需要比普通 fragment shader 更多“界面层”代码。
- 第三阶段把 SDF `map` 和绘图层完全分离。用圆、盒、线段、挖洞平面三个 primitive 做测试，每次替换场景时绘图代码不变；学习目标是把算法解释器和被解释的距离场解耦。
- 第四阶段画出 sphere tracing 的关键变量。每一步显示 ray segment、当前位置、`h = map(p)` 对应的安全圆、累计距离 t、命中阈值和最终交点，让 `t += h` 从代码语句变成可观察的几何过程。
- 第五阶段增加等值线和梯度箭头。在背景中绘制距离场正负区域、等值线密度和命中附近 `grad2d` 方向；观察法线估计其实就是在距离场里找局部上升方向。
- 第六阶段做错误案例开关。增加 over-relaxation、步长倍数、薄物体、过大 EPSILON、过少最大步数等参数，专门展示越过薄物体、震荡、提前命中和漏命中的画面；这比只展示正确结果更适合教学。
- 第七阶段用鼠标交互做课堂素材。让鼠标控制 ray 方向或 primitive 位置，录制几张 tracing 圆变化关键帧，整理成“为什么 SDF 可以安全步进”的图解材料。
- 最后把这篇作为调试可视化模板保存：以后分析复杂 SDF shader 时，先用类似图层显示 step count、最近距离、normal、AO sample，而不是只盯最终渲染结果。

### 学习拆解与前端展示补充

- 学习入口应是“SDF sphere tracing 可视化教具”。这篇的重点不是渲染效果，而是把 `t += map(p)` 的每一步画成 ray segment、安全圆、等值线和梯度箭头。
- 前端应提供算法状态时间线：当前 step、ray origin、ray dir、采样点、SDF 距离、安全半径、累计 t、EPSILON、over-relaxation 状态和命中/失败原因。鼠标改变 ray 时同步更新。
- 调试图建议包括绘图 DSL 图层、距离场正负区、等值线、梯度、每一步安全圆、over-relaxation 前后、错误案例和最终教学图。绘图 DSL 和 SDF 逻辑应分标签展示。
- 可交互参数建议包括 primitive 类型、ray 方向、EPSILON、最大步数、步长倍率、over-relaxation、薄物体开关、等值线密度和显示/隐藏矢量绘图辅助层。
- 前端展示建议：详情页做“Raymarch 教学白板”，左侧是可交互图，右侧是步进表和伪代码；支持导出关键帧序列，用作其它 SDF 文档的基础解释素材。

## 其他信息

### 可复用技巧

- 教学型 shader 可以先实现小型 2D drawing DSL，再复用它绘制算法状态。
- SDF tracing 的关键可视元素是 ray、当前点、distance radius、等值线和命中对象。
- 把 `map` 与绘图层分离，便于替换不同 SDF primitive 做课堂演示。
- 调试可视化本身也能作为知识库条目，不必只整理最终美术效果。

### 局限

- 代码大量篇幅用于绘图 API，真正 tracing 逻辑被包在后半部分，阅读入口较深。
- 不是高性能渲染写法，更偏解释器/教学风格。
- 当前截图是默认状态，交互或时间变化下的步进过程还需要录制才能完整说明。

### 二次复查记录

这条应作为“SDF 算法可视化工具”重点收录。前 300 多行不是场景渲染，而是在 GLSL 里实现了一个极简矢量绘图库：`Context` 保存当前变换、source color、线宽、blur、路径距离；`circle`、`rectangle`、`line_to`、`curve_to` 都把当前片元到图形的距离写进 `_stack.shape`；`fill` 和 `stroke` 再根据这个距离做抗锯齿混合。

后半段才是 sphere tracing 教学内容。`map` 合成平面、带挖洞的球和 cone，`paint` 先画距离场填充和等值线，再从左侧 ray origin 向鼠标方向推进。每一步都会画上一段 ray、一个以当前距离为半径的圆，并尝试一次 over-relaxation：如果前探位置的距离没有变小，就额外前进一小段。最终还用 `grad2d` 画出命中附近的梯度箭头。

手册里应把它当成“如何解释算法”的案例，而不是效果案例。它证明很多 shader 知识库条目不必只展示最终画面，也可以展示算法状态：当前点、安全半径、等值线、梯度和失败边界。对于初学者，这类图比直接看 3D raymarch 场景更容易理解为什么 SDF 步长是安全的。

### 质量审计记录

审计结论：这篇应归入 SDF sphere-tracing visualization / shader vector-drawing DSL / algorithm-teaching asset。它的价值不在最终美术，而在把 ray、distance circle、等值线、梯度和 over-relaxation 画成可读算法状态。

教学手册中建议分成两半讲：前半段是 GLSL 内的小型 2D 绘图系统，`Context` 保存当前变换、source color、line width、blur 和 shape distance，`circle/rectangle/line_to/curve_to` 都把当前片元到路径的距离写进 `_stack.shape`，`fill/stroke` 再用抗锯齿混合上色。后半段才是 SDF：`map` 合成平面、挖洞球和 cone，`paint` 先画距离场填充和等值线，再从左侧 ray origin 朝鼠标方向推进。每一步画 ray segment 和以当前距离 `h` 为半径的圆，并尝试 `k=0.2` 的 over-relaxation；最后用 `grad2d` 在命中附近画梯度箭头。

质量边界：源码未见明确许可证。它是教学可视化，不是高性能渲染管线；知识库中应把它放在基础阅读/调试章节，用来解释 `t += map(p)` 为什么安全，以及 over-relaxation 什么时候可能成立。
