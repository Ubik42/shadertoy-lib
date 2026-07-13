# The Chaos Factory

```yaml
id: XfdyRX
name: The Chaos Factory
author: cmgz
source_url: https://www.shadertoy.com/view/XfdyRX
local_folder: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory
thumbnail: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 处理初始化、鼠标添加盒子、速度积分和 contact/joint 预计算；Buffer B/C/D 多轮调用 `physicsIteration` 做冲量迭代；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

## 视觉理解

这是一个 GPU 多 buffer 2D 刚体物理引擎案例，重点是 Box2D-lite 思路如何用 RGBA 纹理保存 Body、Joint、Contact 并做多轮冲量迭代。它应作为 simulation / rigid body impulse solver 学习，不是太空、SDF 或普通 UI shader。

原始标签包括：2d, collision, simulation, interactive, bounce, box, box, solver, physics, dynamic, rigidbody, factory, friction, impulse, box2d。

原始描述线索：The Chaos Factory I needed a small 2D physics engine for other shaders to I implemented this (Box2D-lite, https://github.com/erincatto/box2d-lite, MIT License) You can add/push/pull boxes with the top-left selection!

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：1502
- GLSL 字节数：49739
- 主要函数名：`addBody`, `address`, `address2D`, `applyContactImpulse`, `applyJointImpulse`, `bodyAddress`, `bodyMax`, `bodyStartAddress`, `bufferAddress`, `bufferAddress2D`, `clipSegmentToLine`, `collide`, `computeIncidentEdge`, `computeInvI`, `computeJointImpulse`, `contactAddress`, `contactStartAddress`, `cross2`, `dot2`, `drawChar`, `drawCharIt`, `getContactBodyIds`, `getContactId`, `getForce`, `getTorque`, `hash31`, `ignoreCollision`, `initBody`, `initGlobals`, `initJoint`, `initJoint_Mid`, `initJoint_Second`, `isContactValid`, `isInvisibleBody`, `jointAddress`, `jointAnimation`, `jointMax`, `jointStartAddress`, `m_abs`, `mainImage`, `nContact`, `physicsIteration`, `preStepContact`, `preStepJoint`, `rcp`, `rot`, `saturate`, `sdArrow`

- bufferReads: 0
- textureSamples: 0
- loops: 8
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 39
- lightingMentions: 27
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer02.png | 0:XdfGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿。难度 5，定位：参考样本。

学习说明：

The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 处理初始化、鼠标添加盒子、速度积分和 contact/joint 预计算；Buffer B/C/D 多轮调用 `physicsIteration` 做冲量迭代；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

学习要点：
- RGBA texel 可以作为结构化内存地址，保存 `Globals/Body/Joint/Contact` 而不只是颜色。
- Buffer A 负责初始化、交互、速度积分和 contact/joint 预计算，Buffer B/C/D 负责多轮冲量迭代。
- `preStepContact/applyContactImpulse` 与 joint impulse 分开，有助于理解 Box2D-lite 的求解顺序。
- Image pass 只读取最终状态绘制盒体、关节和 UI，物理状态更新不应混进绘制逻辑。

练习方向：
- 第一阶段先把 RGBA texture 当内存来用。做一个小型地址表，能读写 4-8 个 `Body` 的位置、角度、线速度、角速度、质量和惯量，并用 Image pass 画出对应盒体；确认颜色通道不是颜色，而是结构化状态。
- 第二阶段扩展地址分区。加入 `Globals`、`Joint`、`Contact` 的存储区域，把纹理坐标到结构体索引的映射画成调试网格；这一步要让学习者看懂 shader 中的“内存布局”，否则后面的物理求解会像魔法。
- 第三阶段只做积分和外力。Buffer A 读取上一帧 body 状态，处理重力、鼠标添加盒子、速度积分和位置预测；先不要碰撞，观察对象会如何自由落下和旋转。
- 第四阶段实现单次 box contact。按 `collide -> preStepContact -> applyContactImpulse` 流程处理两个盒子的接触，先只看法线冲量，再加入切线摩擦；用 debug 箭头显示接触点、法线、冲量大小和角速度变化。
- 第五阶段单独测试关节约束。加入 joint 预计算和 joint impulse，只连接两个盒子做连杆/铰链/弹簧效果，避免和普通碰撞堆叠混在一起；记录 joint impulse 如何修正相对速度和位置误差。
- 第六阶段恢复多 pass 迭代。把 A 作为初始化与预计算，B/C/D 连续调用 `physicsIteration()`，比较 1 次、3 次、更多次迭代对堆叠稳定性、穿透修正、摩擦稳定和 pass 成本的影响。
- 第七阶段整理交互与显示。Image pass 只读取最终状态绘制盒体、关节、UI 和操作模式，不负责改物理状态；把“状态更新”和“最终绘制”分开，是这篇最值得学的工程边界。
- 最后写局限性笔记：Shadertoy 多 buffer 的并行纹理 pass 迭代次数有限，堆叠稳定性不等于 CPU Box2D；这篇的价值在 shader 数据结构、多 pass simulation 和冲量求解流程。

## 其他信息

### 可复用技巧

- 用 RGBA texel 地址编码 `Body`、`Joint`、`Contact`，可以在 Shadertoy 中模拟结构化内存。
- Buffer A 做初始化、交互和预计算，Buffer B/C/D 做多轮冲量迭代，适合受限 pass 数下的物理求解。
- `preStepContact` / `applyContactImpulse` 和 joint impulse 分开，有助于理解 Box2D-lite 的求解顺序。
- Image pass 只画最终盒体、关节和 UI，物理状态不应混进绘制逻辑。
- 并行 buffer 迭代次数有限，堆叠稳定性要按演示目标调，不要期望 CPU 物理引擎精度。

### 局限

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

复查日期：2026-07-03

机器初稿把它误判成太空 / ray tracing 类，源码复查后应明确改为“GPU 2D 刚体物理引擎 + 工厂玩具场景”。作者说明里也写明这是 Erin Catto Box2D-lite 思路的 GPU 实现，重点是碰撞、冲量、摩擦、关节和多缓冲迭代，不是视觉特效为主的 shader。

源码关键路径：

- Common 定义 `Globals`、`Body`、`Joint`、`Contact` 等结构，并把它们按地址编码进 RGBA buffer 像素。
- `collide()`、`preStepContact()`、`applyContactImpulse()` 组成盒体碰撞和法线/切线冲量求解。
- `preStepJoint()`、`computeJointImpulse()`、`applyJointImpulse()` 负责 revolute joint / spring-like constraint。
- Buffer A 从上一轮 Buffer D 读取状态，初始化 globals/body/joint/contact，处理鼠标添加盒子，积分速度和力，预计算 contact/joint。
- Buffer B、Buffer C、Buffer D 都调用 `physicsIteration()`，形成三次连续冲量迭代；源码注释也说明理论迭代越多越好，但受 Shadertoy 多 pass 限制这里用 3 次。
- Image pass 读取最终 buffer 状态，遍历 bodies 和 joints 绘制盒体、轮廓、连杆、UI 文字和 top-left 模式选择。
- 鼠标左上角模式可以 add / push / pull boxes，真实交互入口在物理状态更新而非最终绘制。

可学习点：

- 这是知识库里非常重要的“shader 作为数据并行模拟容器”的案例：buffer 不只是后处理反馈，而是结构化内存。
- 可以学习如何在没有 CPU 侧对象数组的情况下，把 body/joint/contact 的状态压进纹理并跨 pass 传递。
- 物理效果有客观限制：每 pass 只能基于上一轮纹理状态做并行更新，堆叠稳定性和迭代收敛不如 CPU Box2D。
- 适合标注为 rigid body、Box2D-lite、impulse solver、multi-pass simulation、interactive physics。

### 质量审计记录

审计结论：这是 GPU 多 buffer 2D 刚体物理引擎案例，应放在 systems.simulation-fluid-particles / rigid body impulse solver 节点。机器初稿中的太空、SDF、体积等分类应被覆盖；真实核心是 Box2D-lite 思路在 Shadertoy buffer 纹理中的实现。

教学拆解应以“纹理即结构化内存”展开：Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 读取上一轮状态，处理初始化、鼠标添加盒子、力和速度积分、contact/joint 预计算；Buffer B/C/D 连续调用 `physicsIteration()` 做三轮冲量迭代；碰撞由 `collide/preStepContact/applyContactImpulse` 处理，关节由 `preStepJoint/computeJointImpulse/applyJointImpulse` 处理；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

质量边界：并行纹理 pass 的迭代次数有限，堆叠稳定性和收敛不如 CPU Box2D；交互模式也依赖鼠标输入。手册中应把它作为 shader 数据结构和多 pass simulation 的重点案例，而不是视觉效果样本。
