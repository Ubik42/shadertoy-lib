# Fractal Explorer

```yaml
id: 4s3GW2
name: Fractal Explorer
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4s3GW2
local_folder: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer
thumbnail: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_interactive_fractal_explorer_preview_gap
draft_source: curation/generated/shaders/4s3GW2-Fractal_Explorer.md
```

## 视觉判断

这不是普通太空/星云 shader，而是一个可漫游的分形洞穴世界。缩略图显示大量球形孔洞、反复嵌套的圆洞结构、金属/岩壁质感和强烈的透光层次，像是在 Apollonian / Kleinian fold 生成的空间里向前观察。画面重点不是天体，而是“由距离场折叠生成的可进入三维结构”。

原始标签包括：3d, fractal, kleinian, apollonian, multipass, fractalexplorer。

原始描述线索：MOUSE click to turn. WASD (or cursor keys) to move. SPACE/SHIFT for speed up. Camera movement is click and drag.

本地当前没有稳定 render sample，知识库应优先引用缩略图和源码判断。它的学习价值在“交互相机 + feedback 状态 + 分形距离估计 + 材质采样 + 后处理”的组合，而不是单张静态图。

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

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

## 可复用技巧

- 把相机位置、旋转和交互状态写进 feedback buffer，可以让 Shadertoy 获得类似第一人称漫游的连续控制。
- 分形距离估计的核心是 `Map` 内部的重复 fold / inversion；视觉上的“洞中洞”和球形孔隙来自空间被反复折叠后的最短距离。
- `Scene` 用较高步数搜索命中，`Shadow` 和 `DoLighting` 再把距离场变成可读的体积深度、遮挡和高光。
- `TexCube` 把外部纹理按三平面/立方体方向混入材质，让抽象分形表面有岩石、金属或腐蚀感。
- Image pass 末端的 `PostEffects` 负责色调、暗角、gamma 和轻微屏幕畸变，应作为“让复杂 raymarch 画面可读”的后处理样本学习。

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

## 质量审计记录

本条应从“分形形体”和“交互探索器”两个角度同时归档。前端主分类如果只落在 interaction-demo，会丢失它作为分形距离场范例的价值；如果只落在 abstract fractal，又会丢失它的相机状态系统。学习书中建议主线放在“分形距离场与空间折叠”，邻接章节链接到“交互相机与 feedback 状态”。

源码路径清楚：Buffer A 锁存首次鼠标点击，Buffer B 读取 keyboard / mouse 并保存相机运动，Image pass 读取相机状态后执行 `Map`、`Scene`、`GetNormal`、`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects`。它不是靠模型资源构图，所有球洞和空间尺度感来自过程式距离场；外部纹理主要用于表面材质，musicstream 对主视觉不是必要条件。

教学拆解应重点解释：fold/inversion 如何把空间坐标反复压回一个基本域，为什么 raymarch 会看到多层球形孔洞，三平面/立方体纹理如何给抽象表面提供材质锚点，以及 feedback camera 为什么能把静态分形公式变成“可学习的场景”。这类 shader 很适合做固定视角改写练习：先冻结 Buffer B 相机，再调整 `Map` 参数观察结构变化。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4s3GW2-Fractal_Explorer.md`
- Local folder: `assets/love-top-1000/000141-4s3GW2-Fractal_Explorer`
- Thumbnail: `assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg`
