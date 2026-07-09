# Seigaiha Mandala

```yaml
id: WdtGWf
name: Seigaiha Mandala
author: PixelPhil
source_url: https://www.shadertoy.com/view/WdtGWf
local_folder: assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala
thumbnail: assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/WdtGWf-Seigaiha_Mandala.md
```

## 视觉判断

这是一个纯程序 Seigaiha / mandala 极坐标纹样案例，主体由同心圆鳞片、极角分区、半格错位 ring、premultiplied alpha 和显式 motion blur 组成。它应作为装饰纹样和风格化图案学习，不是太空星云或音频可视化。

原始标签包括：motion, hypnotic, pattern, japanese, scales, fabric。

原始描述线索：A design inspired by scales patterns found on traditional japanese fabric and indian mandala art. It also features motion blur. Best viewed in full screen. Try staring at it for a minute ;)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。

- GLSL 行数：172
- GLSL 字节数：5415
- 主要函数名：`autoRing`, `dblRing`, `fullImage`, `mainImage`, `noise21`, `premulMix`, `ring`, `roundPattern`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/alvydasm/the-heart-of-reiki-1 | 0:4dfGRr |

## 重写简介

Seigaiha Mandala 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个纯程序 Seigaiha / mandala 图案 shader，不是太空星云，也不是音频响应。metadata 里挂了 SoundCloud `musicstream`，但源码没有采样 `iChannel0`、没有 FFT 读取，也没有用 `iChannelTime[0]` 驱动画面；音乐只是页面配乐信息。

源码关键路径：

- `roundPattern()` 用同心圆 triangle wave 和 soft mask 生成单个青海波鳞片。
- `ring()` 把极角切成扇区，在每个扇区中心放置圆形鳞片。
- `dblRing()` 用两个半格错位的 ring 叠加，并让奇偶层随时间轻微上下舞动。
- `autoRing()` 根据半径自动增加鳞片数量，越外圈越密。
- `fullImage()` 取当前、前一、后一圈做 premultiplied alpha 混合，保证环之间覆盖关系自然。
- `mainImage()` 对四个略有时间偏移的样本求平均，形成显式 motion blur。

可学习点：

- 极坐标分区 + premultiplied alpha 是做装饰纹样/mandala 的核心结构。
- 青海波纹样可以由同心圆遮罩和重复扇区构成，不需要贴图。
- 如果需要做“随音乐呼吸”的版本，可以额外把 ring offset 或时间速度接到音频；原始源码本身没有音频特征输入。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdtGWf-Seigaiha_Mandala.md`
- Local folder: `assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala`
- Thumbnail: `assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala/thumbnail.jpg`

## 质量审计记录

审计结论：这是纯程序 Seigaiha / mandala 极坐标纹样案例，应放在 composition.style-illustration / polar ornamental pattern 节点。机器初稿中的太空/音频响应分类应被覆盖；metadata 虽有 musicstream，但源码没有采样音频，音乐只是页面配乐。

教学拆解应按纹样生成讲：`roundPattern()` 用同心圆 triangle wave 和 soft mask 生成单个青海波鳞片；`ring()` 将极角分扇区，在每个扇区放一个鳞片；`dblRing()` 叠两组半格错位 ring，让奇偶层随时间轻微上下运动；`autoRing()` 随半径增加外圈鳞片数，形成从中心到外圈逐渐密集的 mandala；`fullImage()` 取相邻环做 premultiplied alpha 混合，`mainImage()` 用四个时间偏移样本做显式 motion blur。

质量边界：它是装饰纹样和 motion blur，不是音频可视化。手册中应把它与 Hexagon X5 等 2D ornament pattern 对照，突出极坐标分区和 premultiplied alpha。
