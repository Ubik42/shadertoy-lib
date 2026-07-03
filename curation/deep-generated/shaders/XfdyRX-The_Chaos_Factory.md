# The Chaos Factory

```yaml
id: XfdyRX
name: The Chaos Factory
author: cmgz
source_url: https://www.shadertoy.com/view/XfdyRX
local_folder: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory
thumbnail: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/XfdyRX-The_Chaos_Factory.md
```

## 视觉判断

初步视觉判断：The Chaos Factory 主要归入 space-astronomy: 太空 / 星云 / 行星；geometry-sdf-demo: 程序几何 / SDF 示例；ui-text-game: 文字 / UI / 游戏。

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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XfdyRX-The_Chaos_Factory.md`
- Local folder: `assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory`
- Thumbnail: `assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg`
