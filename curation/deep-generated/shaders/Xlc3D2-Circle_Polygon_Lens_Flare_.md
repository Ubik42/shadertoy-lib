# Circle & Polygon Lens Flare 

```yaml
id: Xlc3D2
name: Circle & Polygon Lens Flare 
author: Yusef28
source_url: https://www.shadertoy.com/view/Xlc3D2
local_folder: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_
thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md
```

## 视觉判断

这是一个纯 screen-space 程序镜头光晕 shader，核心是从光源屏幕位置生成径向亮斑、ring、多边形光圈 ghost 和 flare 轴线。它应作为 procedural lens flare / 后处理叠加层学习，不是音频响应，也不包含真实遮挡检测或物理镜头模型。

原始标签包括：sun, lens, lighting, light, flare, lensflare。

原始描述线索：Inspired by Mu6ks and Nimitz's awesome lens flares and pics online I tried and came out with this. Feedback welcome. Interesting is the function for making polygons which can make any regular polygon. I left a link in a comment above that function.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：basic-fragment-shader: 基础片元着色。

- GLSL 行数：110
- GLSL 字节数：3678
- 主要函数名：`circle`, `mainImage`, `regShape`, `rnd`, `sun`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/zongo-1/09-hitori-bocchi-1b?in=zongo-1/sets/serial-experiments-lain-bootleg | 0:4dfGRr |

## 重写简介

Circle & Polygon Lens Flare  是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

这是一个纯程序 screen-space lens flare。虽然 metadata 里有 `musicstream`，源码视觉逻辑没有采样音频通道，因此应归为“程序镜头光晕 / polygon aperture / bokeh flare”，不应当作为音频响应案例。

源码关键路径：

- 单 Image pass，没有真实 buffer feedback。
- `regShape(vec2 p, int N)` 根据角度分区生成正多边形遮罩，可用来模拟光圈叶片形状。
- `circle()` 同时叠加 glow circle、ring、小亮点和 `regShape(..., 6)` 六边形鬼影。
- `sun()` 生成中心光源的强烈径向亮部和角向 frill。
- 主函数中如果鼠标按下就以鼠标为光源位置，否则用 sin/cos 做自动运动。
- 循环生成约 10 个 flare ghost，并沿屏幕中心到光源的轴线分布。

可学习点：

- 适合学习不依赖场景几何的镜头光晕：只需要屏幕坐标、光源位置和一组沿轴线复制的形状。
- `regShape()` 是可复用的小函数，能快速把圆形 flare 换成六边形、八边形等多边形光圈。
- 如果要和真实 3D 场景结合，后续可以把光源屏幕位置作为输入，把这条当作后处理叠加层。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md`
- Local folder: `assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_`
- Thumbnail: `assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg`

## 质量审计记录

审计结论：这是纯 screen-space 程序镜头光晕案例，源码没有明确统一许可证；metadata 中 musicstream 不参与视觉逻辑。它应放在 material.postprocess-color / procedural lens flare 节点，而不是音频响应。

教学拆解应围绕光源屏幕位置：`sun` 生成主光源径向亮斑和角向 frill，`circle` 叠加 glow、ring、小亮点和多边形鬼影，`regShape` 根据角度分区生成正多边形光圈形状；主循环沿屏幕中心到光源的轴线放置约 10 个 flare ghost。鼠标可指定光源位置，否则用时间自动移动。

质量边界：没有遮挡检测、HDR 场景输入或真实镜头模型，只是程序叠加层。手册中应把它作为“给已有场景叠加 flare 的屏幕空间方法”，后续接入真实场景时需由 3D 光源投影提供屏幕坐标和可见性。
