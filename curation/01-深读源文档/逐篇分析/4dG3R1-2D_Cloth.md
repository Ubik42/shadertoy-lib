# 2D Cloth

```yaml
id: 4dG3R1
name: 2D Cloth
author: iq
source_url: https://www.shadertoy.com/view/4dG3R1
local_folder: assets/love-top-1000/000200-4dG3R1-2D_Cloth
render_sample: artifacts/render-samples/4dG3R1-2D_Cloth.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。

## 视觉理解

截图是黑色背景上的 10x10 质点布料网格。每个节点是彩色圆点，节点之间有蓝色结构线和对角线，整体像被固定在顶部、向下受重力拉扯的弹性网。它是一个非常小但完整的实时物理示例。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 明确使用 MIT License。Buffer A 保存模拟状态，只使用纹理左上角 10x10 像素。每个像素的 RGBA 分别是当前粒子位置 `xy` 和上一帧位置 `zw`。初始化时把粒子放成规则网格，并给上一帧位置一点随机偏移。

运动使用 Verlet 思路：先把重力以 `iTimeDelta^2` 加到当前位置，再做屏幕边界碰撞，然后用 `solveContrainsts` 对上下左右结构弹簧和四个对角弹簧做距离修正。顶部一行 `id.y > 8` 被固定，最后用 `np = 2*p.xy - p.zw` 产生惯性并更新上一帧位置。Image pass 读取 10x10 粒子，使用 `sdSegment` 画结构线和对角线，再画带彩色条纹的节点圆。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。

学习要点：
- 每个粒子绑定到 Buffer A 左上角一个像素，`xy` 存当前位置、`zw` 存上一帧位置；这是理解 Shadertoy buffer 物理状态的最小模型。
- Verlet 更新不显式存速度，`np = 2*p.xy - p.zw` 就能产生惯性，因此非常适合 fragment shader 这种纹理状态系统。
- 重力按 `iTimeDelta^2` 加入，屏幕边界用 clamp 处理，顶行每帧固定回初始位置，共同构成悬挂布料的约束环境。
- 结构边约束保持网格横竖边长，对角约束提供抗剪切能力；两者同时存在时，布料才不会轻易塌成菱形。
- Image pass 直接把粒子和弹簧线画出来，是很好的调试式渲染：读者能看到状态、约束和视觉结果一一对应。

练习方向：
- 第一阶段只建立粒子状态表。Buffer A 左上 10x10 像素中，每个像素 `xy` 写当前位置、`zw` 写上一帧位置；Image pass 左右分屏显示当前位置、上一帧位置和粒子 id，确认每个像素确实对应一个粒子。
- 第二阶段实现最小 Verlet 积分。从 `2*p.xy - p.zw` 得到惯性位置，把重力按 `iTimeDelta^2` 加入，再把旧当前位置写入 `zw`；先不加约束，观察粒子网格如何散开，并理解速度是由位置差隐式表示。
- 第三阶段加入环境约束。屏幕边界用 clamp 或反弹限制，顶行每帧固定回初始坐标；用不同颜色画出固定点、自由点和碰撞点，明确“钉住点”是悬挂布料成立的原因。
- 第四阶段分层打开距离约束。先只开横竖结构边，再加入四条对角抗剪切边，最后提高约束迭代次数；记录布料拉伸误差、菱形塌陷、抖动和收敛速度。
- 第五阶段拆 `react/solveConstraints`。单独显示每条约束的当前长度、目标长度、校正向量和被固定点影响；这样能把约束投影和最终线网渲染分开理解。
- 第六阶段实现调试式渲染。用 `sdSegment` 画横竖边和对角边，用圆形 SDF 画节点，再叠加速度方向、固定点和拉伸热力图；让状态、约束和视觉结果一一对应。
- 第七阶段加入简单交互。用鼠标拖拽某个粒子、切换固定点或施加局部风力，验证状态 buffer、约束投影和可视化是否真正解耦。
- 最后把它作为 MIT Verlet cloth 入门页：10x10 规模很小，但完整覆盖状态存储、隐式速度、距离约束、固定点和调试渲染。

- 增加 10x10 粒子状态表。显示 Buffer A 左上像素坐标、当前位置 `xy`、上一帧位置 `zw`、隐式速度、固定点、自由点和初始化状态。
- 做 Verlet 积分 stepper。展示重力 `dt^2`、边界 clamp、`np=2*p.xy-p.zw`、旧位置写回和无约束时网格散开的对照。
- 建约束投影调试。分别显示横竖结构边、四条对角抗剪切边、当前长度、目标长度、校正向量、固定点影响和迭代次数。
- 做调试式渲染面板。显示 `sdSegment` 弹簧线、节点圆、拉伸热力图、速度方向、固定点颜色和鼠标拖拽/风力扩展练习。
- 前端展示建议：提供 particle-buffer table、Verlet integration timeline、constraint-projection viewer、structural-vs-shear toggles、debug-render overlays、MIT badge 和“最小布料约束教学非高分辨率 cloth solver”提示。

## 其他信息

### 可复用技巧

- 小规模物理模拟可以直接把每个粒子绑定到一个 buffer 像素。
- Verlet 只需要当前和上一帧位置，适合在 fragment shader 中实现。
- 结构弹簧加对角弹簧能显著增强布料抗剪切稳定性。

### 局限

- 规模只有 10x10，主要是教学示例，不是高分辨率布料方案。
- MIT 允许复用，但需要保留版权与许可声明。

### 二次复查记录

这篇适合放在“最小 Verlet 约束物理”的章节。它比大型 cloth solver 更适合教学，因为所有状态都能直接看到：10x10 个 buffer 像素对应 10x10 个粒子，每个粒子的 `xy` 是当前位置，`zw` 是上一帧位置。Image pass 又把这些粒子和弹簧线完整画出来，状态、约束和结果几乎一一对应。

运动更新采用 Verlet 思路。`move()` 先把重力按 `iTimeDelta^2` 加到当前位置，再做屏幕边界 clamp；随后 `solveContrainsts()` 依次对上下左右结构边和四条对角边调用 `react()`，把当前粒子沿邻居方向移动一小步，使边长接近 rest length。最后 `np = 2*p.xy - p.zw` 产生惯性，并把旧当前位置写回 `zw`。

约束类型也很直观。水平/竖直 rest length 是 `0.1`，对角 rest length 是 `0.14142`，也就是 `sqrt(2)*0.1`。结构弹簧保证网格不散，对角弹簧提供抗剪切能力；顶部 `id.y > 8` 的点每帧被固定回初始位置，形成悬挂布料。因为每帧只做一次局部约束迭代，所以它是轻量演示，不是高精度布料。

Image pass 用 `sdSegment()` 渲染弹簧线，用圆形距离场渲染节点，并根据 id hash 给节点着色。这个渲染方式对教学很友好：它没有用纹理布料遮住模拟结构，而是把物理网络暴露出来。学习者可以直接看到重力、固定点、结构边和对角边如何共同决定形状。

手册中可把它作为 `physics engine` 的前置：先理解“一个粒子一个像素、当前位置/上一帧位置、约束投影”的最小模型，再看刚体方块如何把状态扩展为位置、四元数、速度、角速度、碰撞点和约束力。二者都是在 fragment buffer 中做物理，只是状态维度和约束复杂度不同。

### 质量审计记录

审计结论：这篇应归入 minimal MIT Verlet cloth / one-particle-per-buffer-pixel / structural-and-shear constraint teaching demo。它是理解 Shadertoy buffer 物理状态的最小教材，比复杂刚体引擎更适合作为入门。

教学手册中建议直接对照 Buffer A 和 Image：Buffer A 只使用左上 10x10 像素，每个像素 `xy` 存当前位置、`zw` 存上一帧位置；`move` 用 `iTimeDelta*iTimeDelta*vec2(0,-g)` 加重力，做屏幕边界 clamp，再由 `solveContrainsts` 对上下左右 rest length `0.1` 与四条对角 rest length `0.14142` 调用 `react` 做距离投影；`id.y > 8` 的顶行固定，最后 `np = 2*p.xy - p.zw` 产生 Verlet 惯性。Image pass 读取这 10x10 个粒子，用 `sdSegment` 画结构线/对角线，再画彩色节点圆。

质量边界：源码明确 MIT License，复用时需要保留版权和许可声明。规模只有 10x10 且每帧约束迭代很少；学习书中应把它作为约束投影/Verlet 入门，而不是高分辨率布料方案。
