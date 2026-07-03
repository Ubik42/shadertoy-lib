# More Fractal Ropes

```yaml
id: 7sscW4
name: More Fractal Ropes
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/7sscW4
local_folder: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes
thumbnail: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/7sscW4-More_Fractal_Ropes.md
```

## 视觉判断

初步视觉判断：More Fractal Ropes 主要归入 fractal-form: 分形形体。

原始标签包括：raymarching, template, artofcode。

原始描述线索：still not too good at colors etc,

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 image + common，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：162
- GLSL 字节数：4918
- 主要函数名：`GetDist`, `GetNormal`, `GetRayDir`, `RayMarch`, `Rot`, `h21`, `mainImage`, `mlength`, `pal`, `thc`, `ths`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

More Fractal Ropes 是一个分形结构或迭代形体效果。代码结构属于 image + common，主要技术线索包括 raymarching / sphere tracing、fractal iteration / folding、lighting / material shading、postprocess / screen filter。它还会采样 cubemap 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7sscW4-More_Fractal_Ropes.md`
- Local folder: `assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes`
- Thumbnail: `assets/love-top-1000/000117-7sscW4-More_Fractal_Ropes/thumbnail.jpg`
