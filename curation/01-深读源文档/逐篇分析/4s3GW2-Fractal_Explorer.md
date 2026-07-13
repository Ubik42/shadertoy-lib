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
```

## 简介

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

## 视觉理解

这不是普通太空/星云 shader，而是一个可漫游的分形洞穴世界。缩略图显示大量球形孔洞、反复嵌套的圆洞结构、金属/岩壁质感和强烈的透光层次，像是在 Apollonian / Kleinian fold 生成的空间里向前观察。画面重点不是天体，而是“由距离场折叠生成的可进入三维结构”。

原始标签包括：3d, fractal, kleinian, apollonian, multipass, fractalexplorer。

原始描述线索：MOUSE click to turn. WASD (or cursor keys) to move. SPACE/SHIFT for speed up. Camera movement is click and drag.

本地当前没有稳定 本地样张，知识库应优先引用缩略图和源码判断。它的学习价值在“交互相机 + feedback 状态 + 分形距离估计 + 材质采样 + 后处理”的组合，而不是单张静态图。

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

学习要点：
- 这篇要同时按“分形距离场”和“交互探索器”读：Buffer A/B 保存鼠标、键盘、相机位置和旋转，Image pass 才负责分形渲染。
- `Map` 内部的重复 fold/inversion 把空间压回基本域，形成多层球形孔洞和可进入的分形结构。
- `Scene` 做高步数命中搜索，`GetNormal/Shadow/DoLighting/Albedo` 再把抽象距离场转换成有深度、遮挡和高光的空间。
- `TexCube` 用外部纹理给分形表面提供岩石/金属/腐蚀感，说明材质锚点能显著改善抽象几何的可读性。
- musicstream 不是主视觉必要条件；更关键的是 keyboard/mouse 与 feedback state 是否按 Shadertoy 语义工作。

练习方向：
- 冻结 Buffer B 相机状态，直接在 Image pass 写死 `ro/rd` 或读取固定 texel，先做一个固定视角版本。这样可以把学习焦点放在 `Map/Scene/GetNormal` 的分形几何上，而不是一开始被键鼠状态和反馈 buffer 干扰。
- 输出 `Map` 的距离、inside mask、迭代层级或孔洞强度调试图，观察 fold/inversion 如何把空间反复压回基本域。练习时记录几个参数变化前后的截图，帮助理解多层球形孔洞和可进入空间不是模型资源生成的。
- 分别关闭 `TexCube` 纹理、阴影、AO/遮挡感和 `PostEffects`，每次只恢复一层。目标是确认哪些代码负责材质锚点，哪些负责深度，哪些负责镜头色调和暗角，避免把所有可信度都误归因给分形公式。
- 单独写一个最小第一人称相机 feedback demo：Buffer 保存位置、朝向和时间，Image 只画简单网格或球体。等这个状态系统稳定后，再把它接回分形渲染，理解交互探索器的工程拆分。
- 做“固定视角版”和“交互漫游版”的学习对照：同一套 `Map` 参数下，一个像公式展示，一个像可探索场景。用文档说明反馈状态、键盘鼠标输入和相机速度如何改变 shader 的学习体验。
- 检查外部纹理和 musicstream 的实际视觉必要性，把核心链路拆成几何、材质、交互、后期四个模块。复刻时优先保证分形和相机状态，纹理资源可以换成本地自制材质图，音频只在确认被采样后再纳入视觉任务。
- 增加 feedback-camera state viewer。显示 Buffer A 鼠标锁存、Buffer B 相机位置、旋转、速度、时间、键盘输入和固定 texel 状态。
- 做 fractal-map inspector。展示 `Map` 的 fold/inversion 步骤、距离、inside mask、迭代层级、球形孔洞强度和固定视角切片。
- 建渲染链路分层。分别显示 Scene 命中、normal、shadow、lighting、Albedo、TexCube 材质、PostEffects、barrel distortion 和最终画面。
- 做固定视角/交互漫游对照。提供冻结相机、自动路径、键鼠漫游、状态重置、musicstream 无关性标记和纹理替换实验。
- 前端展示建议：提供 camera-feedback buffer viewer、fold/inversion map debugger、fixed-vs-interactive mode switch、material/postprocess layer toggles、input-state reset tools 和“可漫游分形世界非普通太空背景”提示。

## 其他信息

### 可复用技巧

- 把相机位置、旋转和交互状态写进 feedback buffer，可以让 Shadertoy 获得类似第一人称漫游的连续控制。
- 分形距离估计的核心是 `Map` 内部的重复 fold / inversion；视觉上的“洞中洞”和球形孔隙来自空间被反复折叠后的最短距离。
- `Scene` 用较高步数搜索命中，`Shadow` 和 `DoLighting` 再把距离场变成可读的体积深度、遮挡和高光。
- `TexCube` 把外部纹理按三平面/立方体方向混入材质，让抽象分形表面有岩石、金属或腐蚀感。
- Image pass 末端的 `PostEffects` 负责色调、暗角、gamma 和轻微屏幕畸变，应作为“让复杂 raymarch 画面可读”的后处理样本学习。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是交互式 fractal explorer。Buffer A 用来锁存首次鼠标点击，Buffer B 负责持久化相机位置、旋转、起始点和时间状态，Image pass 读取 Buffer B 后渲染分形空间。
- 关键实现：Buffer B 通过 `isKeyPressed` 读取键盘输入，W/A/S/D、方向键、Space、Shift 控制相机位移，鼠标拖动控制旋转。Image pass 的 `Map` 通过重复 fold/inversion 形成分形距离估计，`Scene` 做最多 120 步命中搜索，`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects` 负责阴影、材质、立方体纹理采样和最终后处理。
- 资源与运行：metadata 中有 `musicstream`，但人工复查没有看到它成为主视觉路径的必要输入；更关键的运行条件是 keyboard/mouse 交互和多 pass feedback 状态。
- 学习价值：适合作为“可漫游分形世界”的工程模板。后续做固定视角版本时，可以跳过 Buffer B 的键鼠状态，把相机 texel 改成常量；做交互版时则保留这一套状态 buffer。

### 质量审计记录

本条应从“分形形体”和“交互探索器”两个角度同时归档。前端主分类如果只落在 interaction-demo，会丢失它作为分形距离场范例的价值；如果只落在 abstract fractal，又会丢失它的相机状态系统。学习书中建议主线放在“分形距离场与空间折叠”，邻接章节链接到“交互相机与 feedback 状态”。

源码路径清楚：Buffer A 锁存首次鼠标点击，Buffer B 读取 keyboard / mouse 并保存相机运动，Image pass 读取相机状态后执行 `Map`、`Scene`、`GetNormal`、`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects`。它不是靠模型资源构图，所有球洞和空间尺度感来自过程式距离场；外部纹理主要用于表面材质，musicstream 对主视觉不是必要条件。

教学拆解应重点解释：fold/inversion 如何把空间坐标反复压回一个基本域，为什么 raymarch 会看到多层球形孔洞，三平面/立方体纹理如何给抽象表面提供材质锚点，以及 feedback camera 为什么能把静态分形公式变成“可学习的场景”。这类 shader 很适合做固定视角改写练习：先冻结 Buffer B 相机，再调整 `Map` 参数观察结构变化。
