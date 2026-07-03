# Fractal Explorer

```yaml
id: 4s3GW2
name: Fractal Explorer
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4s3GW2
local_folder: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer
thumbnail: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4s3GW2-Fractal_Explorer.md
```

## 视觉判断

初步视觉判断：Fractal Explorer 主要归入 space-astronomy: 太空 / 星云 / 行星；fractal-form: 分形形体。

原始标签包括：3d, fractal, kleinian, apollonian, multipass, fractalexplorer。

原始描述线索：MOUSE click to turn. WASD (or cursor keys) to move. SPACE/SHIFT for speed up. Camera movement is click and drag.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：539
- GLSL 字节数：14917
- 主要函数名：`Albedo`, `BarrelDistortion`, `Colour`, `DoLighting`, `GetNormal`, `Hash`, `Map`, `PostEffects`, `RotationMatrix`, `Scene`, `Shadow`, `SphereRadius`, `TexCube`, `isInside`, `isKeyPressed`, `loadValue1`, `loadValue2`, `loadValue3`, `loadValue4`, `loadValueA1`, `mainImage`, `rot2D`, `storeValue1`, `storeValue2`, `storeValue3`, `storeValue4`

- bufferReads: 0
- textureSamples: 10
- loops: 9
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 7
- lightingMentions: 15
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>3:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>3:musicstream https://soundcloud.com/osage69/aotb-t | 0:XsXGR8 |

## 重写简介

Fractal Explorer 是一个太空、星云或天体视觉效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、lighting / material shading、temporal feedback / accumulation。它还会采样 keyboard、musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是交互式 fractal explorer。Buffer A 用来锁存首次鼠标点击，Buffer B 负责持久化相机位置、旋转、起始点和时间状态，Image pass 读取 Buffer B 后渲染分形空间。
- 关键实现：Buffer B 通过 `isKeyPressed` 读取键盘输入，W/A/S/D、方向键、Space、Shift 控制相机位移，鼠标拖动控制旋转。Image pass 的 `Map` 通过重复 fold/inversion 形成分形距离估计，`Scene` 做最多 120 步命中搜索，`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects` 负责阴影、材质、立方体纹理采样和最终后处理。
- 资源与运行：metadata 中有 `musicstream`，但人工复查没有看到它成为主视觉路径的必要输入；更关键的运行条件是 keyboard/mouse 交互和多 pass feedback 状态。
- 学习价值：适合作为“可漫游分形世界”的工程模板。后续做固定视角版本时，可以跳过 Buffer B 的键鼠状态，把相机 texel 改成常量；做交互版时则保留这一套状态 buffer。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4s3GW2-Fractal_Explorer.md`
- Local folder: `assets/love-top-1000/000141-4s3GW2-Fractal_Explorer`
- Thumbnail: `assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg`
