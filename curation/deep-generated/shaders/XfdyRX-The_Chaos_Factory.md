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
draft_source: curation/generated/shaders/XfdyRX-The_Chaos_Factory.md
```

## 视觉判断

这是一个 GPU 多 buffer 2D 刚体物理引擎案例，重点是 Box2D-lite 思路如何用 RGBA 纹理保存 Body、Joint、Contact 并做多轮冲量迭代。它应作为 simulation / rigid body impulse solver 学习，不是太空、SDF 或普通 UI shader。

原始标签包括：2d, collision, simulation, interactive, bounce, box, box, solver, physics, dynamic, rigidbody, factory, friction, impulse, box2d。

原始描述线索：The Chaos Factory I needed a small 2D physics engine for other shaders to I implemented this (Box2D-lite, https://github.com/erincatto/box2d-lite, MIT License) You can add/push/pull boxes with the top-left selection!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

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

## 重写简介

The Chaos Factory 是一个太空、星云或天体视觉效果。代码结构属于 multi-buffer renderer，主要技术线索包括 SDF / distance field、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XfdyRX-The_Chaos_Factory.md`
- Local folder: `assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory`
- Thumbnail: `assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg`

## 质量审计记录

审计结论：这是 GPU 多 buffer 2D 刚体物理引擎案例，应放在 systems.simulation-fluid-particles / rigid body impulse solver 节点。机器初稿中的太空、SDF、体积等分类应被覆盖；真实核心是 Box2D-lite 思路在 Shadertoy buffer 纹理中的实现。

教学拆解应以“纹理即结构化内存”展开：Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 读取上一轮状态，处理初始化、鼠标添加盒子、力和速度积分、contact/joint 预计算；Buffer B/C/D 连续调用 `physicsIteration()` 做三轮冲量迭代；碰撞由 `collide/preStepContact/applyContactImpulse` 处理，关节由 `preStepJoint/computeJointImpulse/applyJointImpulse` 处理；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

质量边界：并行纹理 pass 的迭代次数有限，堆叠稳定性和收敛不如 CPU Box2D；交互模式也依赖鼠标输入。手册中应把它作为 shader 数据结构和多 pass simulation 的重点案例，而不是视觉效果样本。
