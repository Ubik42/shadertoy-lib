# 20240331_Brainfiller

```yaml
id: lctGRB
name: 20240331_Brainfiller
author: 0b5vr
source_url: https://www.shadertoy.com/view/lctGRB
local_folder: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller
thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_limited
draft_source: curation/generated/shaders/lctGRB-20240331_Brainfiller.md
```

## 视觉判断

20240331_Brainfiller 是一个 4k intro 风格的音画程序：视觉上是黑色立体盒体和高亮青白符号组成的空间隧道 / 城市网格，画面带明显 path tracing 噪声、发光图案和随节拍出现的图形面板。

原始标签包括：3d, pathtracing, quadtree。

原始描述线索：The shadertoy port of "Brainfiller", my Windows 4kb intro https://www.pouet.net/prod.php?which=96542

它不是地形自然景观，而是程序化 3D 场景、随机 cell / quadtree 布局、路径追踪材质和程序化音频合成的组合。视觉和声音共享时间与 beat 逻辑，但 visual pass 没有直接采样 sound buffer。

## 代码理解

代码结构是 path-traced accumulation buffer + passthrough image + procedural sound，复杂度为 high。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：789
- GLSL 字节数：23575
- 主要函数名：`cheapFilterSaw`, `cheapnoise`, `cis`, `cyclicNoise`, `hash3f`, `isectBox`, `isectSphere`, `ladderLPF`, `mainImage`, `mainSound`, `orthBas`, `quant`, `rotate2D`, `shotgun`, `swing`, `twoPoleHPF`, `unswing`

- bufferReads: 0
- textureSamples: 2
- loops: 7
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Sound | sound | `sound.glsl` | - | - |

核心链路：

- `Image` pass 只有一行关键逻辑：把 `Buffer A` 的结果贴到屏幕上，真正的视觉渲染都在 `buffer_a.glsl`。
- `Buffer A` 每帧做 `SAMPLES_PER_FRAME = 15` 条随机样本、每条最多 `TRAVERSAL_STEPS = 30` 次 traversal，并把新结果与上一帧 buffer 以 0.5 混合，形成噪声逐步收敛的路径追踪观感。
- 场景不是传统 mesh，而是在射线前进时按 quadtree cell 生成盒体、球体、holo 面板、grafix 图案和发光元素；`hash3f` 和 `beat` 决定每个 cell 的类型、尺寸和图形。
- 碰撞主要靠 `isectBox` / `isectSphere`，材质用 `mat3` 打包 baseColor、emissive、roughness / metallic，再用随机 GGX 或 diffuse 反弹更新 `colRem`。
- `Sound` pass 是完整程序化配乐：`mainSound` 内含 kick、hihat、clap、shaker、crash、ride、additive riff、oidos drone，并用 `ladderLPF`、`twoPoleHPF`、`shotgun`、`cyclicNoise` 生成节奏和音色。

## 重写简介

20240331_Brainfiller 更适合归档为“程序化 demo scene / 4k intro 级 shader”。复刻时应先复用 cell traversal + 随机材质生成 + 单 buffer accumulation，而不是从普通 raymarch 场景入手。声音部分可作为 Shadertoy `mainSound` 结构参考，尤其是按 beat 分层打开乐器和滤波器的写法。

## 可复用技巧

- 用 quadtree cell 生成稀疏 3D 场景，可以用很少的显式几何描述做出复杂空间。
- 单 buffer accumulation 能让低 sample path tracing 在 Shadertoy 中逐帧收敛，同时保留实时动效。
- 用 emissive 图案面板补充照明和识别度，比单纯堆金属盒体更容易形成音乐可视化氛围。
- 程序化音频可以按 kick / hat / clap / riff / drone 分层组织，视觉侧只共享 `beat` 和时间轴即可获得同步感。

## 局限

- 当前本地视觉渲染可以分析 `Buffer A`，但声音 pass 的实际播放能力需要 audio pipeline 支持后再完整验证。
- 代码为 4k intro 移植风格，可读性故意很紧凑；AI 复用时应拆成 cell generation、intersection、BRDF、sound arrangement 几个模块。
- path tracing 依赖时间积累，单帧截图会有噪声；对比预览时需要让 buffer 运行足够帧数。
- thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
- no external media dependency detected
- contains sound pass; visual-only renderer will not fully validate it

## 后续复查重点

- audio 支持完成后，用本地 viewer 验证 `mainSound` 输出与视觉 beat 是否同步。
- 可把 `Buffer A` 的 quadtree traversal 单独抽成“程序化城市/符号空间”技术页。
- 前端源码入口应优先指向 `buffer_a.glsl`，`image.glsl` 只是 passthrough。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lctGRB-20240331_Brainfiller.md`
- Local folder: `assets/love-top-1000/000143-lctGRB-20240331_Brainfiller`
- Thumbnail: `assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg`
