# physics engine

```yaml
id: MdXBD8
name: physics engine
author: archee
source_url: https://www.shadertoy.com/view/MdXBD8
local_folder: assets/love-top-1000/000206-MdXBD8-physics_engine
render_sample: artifacts/render-samples/MdXBD8-physics_engine.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是多个彩色方块堆叠/碰撞在一块纹理地面上，背景是天空和远处地平线。画面并不追求复杂渲染，重点是 Shadertoy 多 buffer 中运行的刚体碰撞模拟。

## 代码理解

这是四个 buffer 加 Image 的状态模拟。Image 顶部注释已经给出算法说明：Buffer A 为每对 cube 分配 12x4 像素，计算最多 48 个碰撞点；右侧还存 30 种候选分离平面，包括边-边叉乘和平面-顶点情况。Buffer B 从 A 中选择最佳分离平面，同时把上一帧 C 的力作为初值更新速度和角速度。Buffer C 对每个碰撞点计算放松相对速度所需的力，并把切向力限制在 friction cone 中。Buffer D 把力施加到速度/角速度，加入穿透排斥力，更新位置、四元数旋转和重力。

渲染端 Image 反而很直接：没有 raymarch，而是对每个 cube 的六个平面做 ray-box intersection，选最近面，按法线做天空光、太阳光、阴影检查和 Fresnel 反射。截图中的方块位置来自模拟 buffer，不是手写动画。

## 重写简介

一个在 Shadertoy buffer 中实现的刚体方块物理引擎。它用 texture 像素存 cube 的位置、四元数、速度、角速度、碰撞点、分离平面和约束力，通过 Verlet/约束求解、摩擦锥和排斥力模拟 16 个立方体的碰撞堆叠，再用平面相交渲染方块。

## 可复用技巧

- 多 buffer 可以当作小型 compute texture 使用，把每个物体/碰撞对映射到固定像素区域。
- 刚体碰撞要同时存 collision points 和 separating plane，后续解力和穿透修正才有依据。
- 渲染不必复杂；对物理 shader，状态布局和约束求解比画面材质更重要。

## 局限

- 作者说明不同 GPU 上结果会不同，且没有 compute shader 时很难完全消除弹性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这篇适合放在“fragment shader 作为 compute texture / 刚体约束求解”的高级章节。它的画面只是彩色方块堆叠，但真正的技术主体在四个 buffer 的数据布局和求解流程。学习它时不应从 Image pass 的 cube 渲染开始，而应先看作者在源码注释里写明的 A/B/C/D 管线。

Buffer A 是碰撞候选生成。每对 cube 分配 `12x4` 像素，最多保存 48 个碰撞点；右侧区域还保存候选分离平面。`findCollisionPouint()` 取一个 cube 的世界空间边，把它用另一个 cube 的六个平面裁剪，交点作为候选碰撞点。分离平面既包括面-顶点情况，也包括边-边叉乘方向，这对应刚体碰撞里常见的 SAT 思路。

Buffer B 和 C 负责约束选择与力求解。B 从 A 的 30 个候选分离平面里选穿透最小/最合适的平面，同时把上一帧 C 的力作为初值更新速度和角速度；C 对每个碰撞点计算相对速度差，求出减小相对速度的力，并把切向分量限制在摩擦锥里。如果法向分量为负，说明力方向不该继续吸住物体，就清零。

Buffer D 才真正施加结果：它读取碰撞点和 C 中的力，对相关 cube 的线速度和角速度分别加冲量，旋转速度来自 `cross(forcepos-pos, force)`；同时用 B 的最佳分离平面估计穿透，加入排斥力；最后更新位置、四元数和重力。Image pass 只读取 D 中的 cube 状态，用六个平面做 ray-box intersection 渲染可见方块。

手册中可把它定位成“Shadertoy 里用纹理模拟小型物理引擎”的代表。它和 `2D Cloth` 的共同点是状态都存在 buffer 像素中；区别是布料是局部距离约束，本篇是刚体姿态、碰撞点、分离轴、摩擦和冲量的组合。客观看，它不是生产级物理引擎，但作为理解 GPU feedback 如何承载复杂状态机，非常有价值。

## 质量审计记录

审计结论：这篇应归入 multi-buffer GPU feedback simulation / rigid body collision constraints / fragment-shader compute texture。它的价值不在画面，而在把 16 个立方体的刚体状态、碰撞点、分离平面和约束力全部塞进 Shadertoy buffer 像素。

教学手册中建议把 Image pass 放到最后讲：真正主线是 Buffer A 为每对 cube 分配 `12x4` 像素，保存最多 48 个碰撞点，并在右侧保存 30 个候选分离平面；Buffer B 从候选平面中选最佳分离面，并把上一帧 Buffer C 的力作为初值更新速度和角速度；Buffer C 根据碰撞点相对速度求约束力，把切向分量限制在 friction cone 内；Buffer D 施加线速度/角速度冲量、排斥力、四元数旋转更新和重力。Image pass 只是读取 Buffer D 状态，用六个平面做 ray-box intersection 渲染方块。

质量边界：源码未见明确许可证，且依赖一张纹理资源。作者说明不同 GPU 上结果会不同，没有 compute shader 时也很难完全去掉弹性；学习书中应把它作为 GPU feedback 状态机和约束求解案例，而不是稳定可移植的生产级物理引擎。
