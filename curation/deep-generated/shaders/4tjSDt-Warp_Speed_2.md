# Warp Speed 2

```yaml
id: 4tjSDt
name: Warp Speed 2
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4tjSDt
local_folder: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2
thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/4tjSDt-Warp_Speed_2.md
```

## 视觉判断

初步视觉判断：Warp Speed 2 主要归入 space-astronomy: 太空 / 星云 / 行星。

原始标签包括：3d, effect, warp, starfield, speed。

原始描述线索：Warp Speed 2 Fork of:- https://www.shadertoy.com/view/Msl3WH I had another look at an old shader.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding。

- GLSL 行数：29
- GLSL 字节数：999
- 主要函数名：`mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/jeanmicheljarre/zero-gravity-album-version-preview | - |

## 重写简介

Warp Speed 2 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是 David Hoskins 风格的紧凑 warp/starfield shader，核心是沿视线方向累计混沌 folding 体积感。metadata 里虽然有 `musicstream`，源码没有任何音频采样，也没有使用 `iChannel0`，因此不应归为音频响应。

源码关键路径：

- 单 Image pass，代码非常短，没有外部纹理依赖。
- `uv` 从屏幕坐标归一化到 `[-1,1]`，`time=(iTime-2.0)*58.0` 提供高速前进感。
- `init` 是随时间变化的三维起点，z 分量随时间线性推进。
- 外层循环 100 次沿 `s` 累积采样点：`p = init + s * vec3(uv, 0.05)`，再对 `p.z` 取 `fract()` 形成循环深度。
- 内层循环 10 次执行 `p = abs(p * 2.04) / dot(p, p) - .9`，这是画面复杂星云/隧道纹理的混沌 folding 来源。
- 每一步用 `pow(dot(p,p), .7)` 累计亮度 `v`，再按深度 `s` 混合颜色，最后 `tanh(col)` 做压缩。

可学习点：

- 适合学习超短代码的高速星际隧道：没有 raymarch SDF，也没有真实星点列表，而是 folding 迭代生成密度。
- 外层“深度采样”与内层“混沌折叠”分工清晰，可作为 compact shader 结构模板。
- 如果要做音乐版，可以后续把 `time` 或颜色增益接到音频 FFT；原始源码本身并未这样做。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tjSDt-Warp_Speed_2.md`
- Local folder: `assets/love-top-1000/000140-4tjSDt-Warp_Speed_2`
- Thumbnail: `assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg`
