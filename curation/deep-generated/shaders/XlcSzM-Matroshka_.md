# Matroshka!

```yaml
id: XlcSzM
name: Matroshka!
author: BigWIngs
source_url: https://www.shadertoy.com/view/XlcSzM
local_folder: assets/love-top-1000/000146-XlcSzM-Matroshka_
thumbnail: assets/love-top-1000/000146-XlcSzM-Matroshka_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/XlcSzM-Matroshka_.md
```

## 视觉判断

这是一个复杂程序化俄罗斯套娃 SDF 角色/物件案例，几何由球、capped cylinder、smooth min/max 组合出上下分离和内部小套娃，装饰全部由程序贴花完成。它应作为“复杂对象程序建模 + 程序贴花”学习，不是抽象图案或泛泛生物角色。

原始标签包括：raymarching, russian, matroshka, doll。

原始描述线索：Put fullscreen and see if you can find the easter egg ;) Please see comment block for details.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：1160
- GLSL 字节数：37065
- 主要函数名：`CameraSetup`, `Eyes`, `Face`, `Flower`, `GetStoneTiles`, `Ground`, `GroundAO`, `GroundMat`, `GroundNormal`, `Hair`, `Kremlin`, `L2`, `Leaf`, `MatroshkaBottom`, `MatroshkaDist`, `MatroshkaMat`, `MatroshkaNormal`, `MatroshkaTex`, `MatroshkaTop`, `Mouth`, `N1`, `N2`, `N21`, `N31`, `Noise`, `NoiseTex`, `PointFlower`, `PolarCoords`, `RoseTex`, `RotY`, `RotZ`, `Scarf`, `SpiralCoords`, `SplitMatroshkaAO`, `SplitMatroshkaDist`, `TowerMask`, `X2`, `background`, `circ`, `mainImage`, `remap01`, `render`, `sSph`, `sdCappedCylinder`, `sdSphere`, `smax`, `smin`, `square`

- bufferReads: 0
- textureSamples: 0
- loops: 6
- noiseMentions: 5
- raymarchMentions: 5
- sdfMentions: 5
- lightingMentions: 26
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/officialskorge/skorge-tetris-theme | 0:4dfGRr |

## 重写简介

Matroshka! 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000146-XlcSzM-Matroshka_/thumbnail.jpg
- preview support limited by musicstream input
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的程序 SDF 俄罗斯套娃角色 shader，metadata 挂了 SoundCloud `musicstream`，源码开头明确说明节奏要和音乐同步。
- 关键实现：`MatroshkaDist`、`MatroshkaTop`、`MatroshkaBottom`、`SplitMatroshkaDist` 用 sphere/capped cylinder/smooth min/max 组合套娃外形、上下分离和内部小套娃；`MatroshkaTex`、`Face`、`Eyes`、`Hair`、`Scarf`、`Flower`、`RoseTex`、`Kremlin` 负责全部程序贴花和装饰纹理。
- 演出逻辑：`render` 做 raymarch 和材质着色，`MatroshkaMat` 结合 AO、法线、表面纹理和内部遮蔽；源码里 `t = iTime*.96` 用来贴合 Tetris 主题音乐节奏，属于时间同步视觉而非频谱采样。
- 学习价值：适合作为“复杂角色/物件完全程序建模”的案例。后续做 SDF 玩偶、瓷器、民俗角色、开合嵌套物件、程序贴花与面部图案时优先索引。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlcSzM-Matroshka_.md`
- Local folder: `assets/love-top-1000/000146-XlcSzM-Matroshka_`
- Thumbnail: `assets/love-top-1000/000146-XlcSzM-Matroshka_/thumbnail.jpg`

## 质量审计记录

审计结论：这是复杂程序化俄罗斯套娃 SDF 角色/物件案例，metadata 有 musicstream，但源码更偏时间同步演出而非频谱响应。它应放在复杂物件程序建模与程序贴花章节。

教学拆解应以 `MatroshkaDist/MatroshkaTop/MatroshkaBottom/SplitMatroshkaDist` 为几何入口：套娃外壳、上下分离和内部小套娃由 sphere、capped cylinder、smooth min/max 组合；`Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin` 负责全部程序贴花和民俗装饰；`render/MatroshkaMat` 统一 raymarch、AO、法线、材质和内部遮蔽。

质量边界：音乐节奏通过 `iTime*.96` 贴合原曲，不等于可泛化 audio reactive；当前缺完整 render_sample，需按缩略图和源码阅读审计。手册中应把它作为“复杂对象完全程序建模 + 程序贴花”的案例。
