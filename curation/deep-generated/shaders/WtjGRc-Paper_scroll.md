# Paper scroll

```yaml
id: WtjGRc
name: Paper scroll
author: Ping2_0
source_url: https://www.shadertoy.com/view/WtjGRc
local_folder: assets/love-top-1000/000141-WtjGRc-Paper_scroll
thumbnail: assets/love-top-1000/000141-WtjGRc-Paper_scroll/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/WtjGRc-Paper_scroll.md
```

## 视觉判断

这是一个纸片剪贴风 2D 视差插画 shader，画面由圆/椭圆距离形状、草地/山丘图层、悬挂线、云影、纸张纹理和横向视差组成。它应作为 paper cutout / 2D parallax / 风格化插画案例学习，不是体积云、UI 系统或音乐可视化。

原始标签包括：2d, paper, cutting。

原始描述线索：Made with paper, scissors and a little thread. Soundcloud music : Jamal Green - Equilinox game music

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：147
- GLSL 字节数：5878
- 主要函数名：`cloud`, `ground`, `mainImage`, `sdLine`

- bufferReads: 0
- textureSamples: 2
- loops: 0
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:musicstream https://soundcloud.com/jamalgreenmusic/wonderful-waltz?in=jamalgreenmusic/sets/equilinox-full-soundtrack | 0:4dfGRr |

## 重写简介

Paper scroll 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、lighting / material shading、postprocess / screen filter、audio / sound reactive。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-WtjGRc-Paper_scroll/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个“纸片剪贴风”的 2D 程序动画，不是音乐可视化。metadata 描述里有 SoundCloud 音乐，但源码画面只采样 `iChannel0` 纸张/噪声纹理，没有读取 musicstream 通道。知识库里应把它标为 paper cutout、2D parallax、procedural clouds。

源码关键路径：

- 单 Image pass，主要函数是 `ground()`、`cloud()`、`sdLine()` 和 `mainImage()`。
- `ground()` 通过多个宏 `GRND1` 到 `GRND5` 组合椭圆/圆形距离，分层绘制草地/山丘，并用不同速度横向平移形成视差。
- `txc(c,n,f)` 把基础颜色与 `texture(iChannel0, op*f).r` 混合，制造纸张颗粒。
- `sdLine()` 来自 2D distance function，用来画云朵上方细线和线的阴影。
- `cloud()` 用三个圆的最小距离组成简单云形，再分别绘制线影、云影、云体和悬挂线。
- `mainImage()` 依次画天空渐变、地面层和多组不同速度/高度的云，实现轻量横向滚动动画。

可学习点：

- 适合学习“纸艺风”不是靠真实图片拼贴，而是简单距离场形状 + 纹理颗粒 + 阴影关系。
- 视差来自不同层的时间速度差，代码短且非常直观。
- 如果本地音乐资源缺失，不影响画面主体；音乐只是 Shadertoy 页面配乐信息。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WtjGRc-Paper_scroll.md`
- Local folder: `assets/love-top-1000/000141-WtjGRc-Paper_scroll`
- Thumbnail: `assets/love-top-1000/000141-WtjGRc-Paper_scroll/thumbnail.jpg`

## 质量审计记录

审计结论：这是纸片剪贴风 2D 视差插画案例，不是云体积、音乐可视化或 UI 系统。它应放在 composition.style-illustration / paper cutout 风格章节，用来讲“简单距离形状 + 纸张纹理 + 分层视差”。

教学拆解应按图层读：`ground()` 用多个圆/椭圆距离组合草地和山丘，多个 `GRND` 宏以不同速度横向平移形成视差；`cloud()` 用几个圆的最小距离做云朵，再用 `sdLine()` 画悬挂线、线影和云影；`txc()` 把基础颜色与纸张纹理混合，提供剪纸颗粒。画面主体只采样纸张纹理，musicstream 是页面配乐信息，不驱动画面。

质量边界：它是轻量插画动画，不是物理云、不做真实纸张模拟，也没有音频响应。手册中应用它说明风格化 shader 可以从图层关系、阴影和纹理颗粒建立质感。
