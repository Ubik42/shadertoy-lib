# Aurora Explorer [re]

```yaml
id: 4dtSzX
name: Aurora Explorer [re]
author: KylBlz
source_url: https://www.shadertoy.com/view/4dtSzX
local_folder: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_
thumbnail: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4dtSzX-Aurora_Explorer_re_.md
```

## 视觉判断

初步视觉判断：Aurora Explorer [re] 主要归入 space-astronomy: 太空 / 星云 / 行星；fractal-form: 分形形体。

原始标签包括：3d, fractal, raymarch, volumetric, raytrace, controls。

原始描述线索：Must watch for at least 1 minute! Controls: WASD/Arrows, Shift, Space, Mouse!

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：336
- GLSL 字节数：11053
- 主要函数名：`ROSA`, `csqr`, `getAcceleration`, `getValue`, `linearAngle`, `mainImage`, `map`, `raymarch`, `rotateXY`, `traceScene`, `vRotateY`

- bufferReads: 0
- textureSamples: 12
- loops: 2
- noiseMentions: 1
- raymarchMentions: 2
- sdfMentions: 5
- lightingMentions: 10
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

## 重写简介

Aurora Explorer [re] 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、volumetric rendering。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用密度场积分塑造云、雾、烟或体积光。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是一个交互式体积/分形探索器。Buffer A 用 self-feedback 保存相机状态，Image pass 读取这些状态后执行体积 raymarch。
- 关键实现：Buffer A 把速度、位置、旋转和鼠标状态分别写进固定 texel，`getAcceleration()` 从 keyboard 通道读取 W/S/A/D、方向键、Space、Shift，并用 MAX_ACCELERATION、MAX_VELOCITY、FRICTION 做惯性移动；Image pass 再用 `raymarch`、`traceScene`、`ROSA`、`map` 等函数渲染反射球体、地面、灯光和极光/等离子体式分形体积。
- 交互与预览：视觉成立依赖 keyboard、mouse 和较长运行时间，描述里也提示需要观察约 1 分钟；因此它在本地查看器里应归入交互能力与预览能力双重复查，而不是普通静态图案。
- 学习价值：适合作为“shader 内相机状态机”的案例。后续要做可飞行的分形空间、极光探索、键鼠漫游 shader，可以复用它的状态 texel 设计和体积步进结构。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dtSzX-Aurora_Explorer_re_.md`
- Local folder: `assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_`
- Thumbnail: `assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_/thumbnail.jpg`
