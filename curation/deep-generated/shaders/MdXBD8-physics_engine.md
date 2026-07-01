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
