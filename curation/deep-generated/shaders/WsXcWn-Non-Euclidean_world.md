# Non-Euclidean world

```yaml
id: WsXcWn
name: Non-Euclidean world
author: tmst
source_url: https://www.shadertoy.com/view/WsXcWn
local_folder: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world
thumbnail: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/WsXcWn-Non-Euclidean_world.md
```

## 视觉判断

初步视觉判断：Non-Euclidean world 主要归入 terrain-nature: 地形 / 自然景观；geometry-sdf-demo: 程序几何 / SDF 示例；fire-energy: 火焰 / 能量 / 发光体。

原始标签包括：portal, laser, ssao, curvature, noneuclidean, geodesic。

原始描述线索：- The layout comes from tracing a polyhedron's geodesics; pillars are at its vertices - Tall pillars: pos curvature (270° around); arch pillars: neg curvature (450° around) - The "laser" and camera path follow one closed geodesic - Inputs: Mouse, S, D, F

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1628
- GLSL 字节数：50167
- 主要函数名：`blendOnto`, `castRay`, `colormapPhi`, `colormapTerrainGrass`, `colormapTerrainStone`, `computeLighting`, `dsq`, `dsq0Point`, `dsq0Segment`, `dsq1Point`, `dsq1Segment`, `dsq2Point`, `dsq2Segment`, `dsq3Point`, `dsq3Segment`, `dsqPointLine`, `dsqPointRay`, `dsqSegmentLine`, `dsqSegmentRay`, `floorH`, `getClipToWorld`, `glRotate`, `glowPremulFromDsq`, `hash12`, `hitBox2FromInside`, `hitBox2FromOutside`, `hitIntervalFromInside`, `isInInterval`, `mainImage`, `minLineLine`, `minPointLine`, `navigate`, `oProd`, `outline`, `outlineCheck`, `packColor`, `pal`, `paramUnitSquare`, `sdArchA`, `sdArchB`, `sdBox`, `sdFace0`, `sdFace1`, `sdFace2`, `sdFace3`, `sdPillar`, `sdSubtract`, `skyboxGlobal`

- bufferReads: 3
- textureSamples: 6
- loops: 7
- noiseMentions: 0
- raymarchMentions: 3
- sdfMentions: 61
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>1:keyboard /presets/tex00.jpg | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

Non-Euclidean world 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、postprocess / screen filter。它还会采样 keyboard、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WsXcWn-Non-Euclidean_world.md`
- Local folder: `assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world`
- Thumbnail: `assets/love-top-1000/000123-WsXcWn-Non-Euclidean_world/thumbnail.jpg`
