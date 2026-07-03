# post: bokeh blur, octagon 4pass

```yaml
id: lst3Df
name: post: bokeh blur, octagon 4pass
author: hornet
source_url: https://www.shadertoy.com/view/lst3Df
local_folder: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass
thumbnail: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md
```

## 视觉判断

初步视觉判断：post: bokeh blur, octagon 4pass 主要归入 abstract-pattern: 抽象图案 / 程序纹理；postprocess-image: 后处理 / 图像滤镜。

原始标签包括：blur, lens, filter, dof, bokeh, hex, octa。

原始描述线索：4-pass bokeh (implementation of http://ivizlab.sfu.ca/papers/cgf2012.pdf ) LMB to vary blursize. Bottom test-pattern on the left shows artifacts. BUF-A/BUF-B are the same as BUF-C/BUF-D with different blur-directions.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 multi-buffer renderer，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：274
- GLSL 字节数：8208
- 主要函数名：`hash12n`, `lin2srgb`, `mainImage`, `pattern`, `sampletex`, `srgb2lin`

- bufferReads: 0
- textureSamples: 12
- loops: 4
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer02.png | 0:XdfGR8 |

## 重写简介

post: bokeh blur, octagon 4pass 是一个图像后处理或屏幕滤镜效果。代码结构属于 multi-buffer renderer，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md`
- Local folder: `assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass`
- Thumbnail: `assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass/thumbnail.jpg`
