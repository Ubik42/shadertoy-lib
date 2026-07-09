# Rough Seas Porthole

```yaml
id: DtBGWW
name: Rough Seas Porthole
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/DtBGWW
local_folder: assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole
thumbnail: assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_rough_seas_sound
draft_source: curation/generated/shaders/DtBGWW-Rough_Seas_Porthole.md
```

## 视觉判断

画面从船舱舷窗看向粗暴海面：圆形玻璃外是白色泡沫、浪花、海水遮挡和水滴扭曲，舷窗外圈是暗金属船舱结构。缩略图表现出强烈的风暴/沉浮感，亮度会随镜头是否入水而变化。

原始标签包括：3d, waves, raymarch, sound, sea, water, ocean, foam, rough, spray, porthole。源码注释标明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 复用限制。

## 代码理解

Image pass 是主体，包含海面、舷窗和船舱三部分。`oceanFundamental()` 用多层 hash/noise 和旋转矩阵构造波高；`rayMarchSea()` 沿视线寻找海面命中；`waveDepth()`、`waterPattern()`、`surfFoam()`、`bubbles()` 负责浪尖、泡沫、水下气泡和玻璃上的水痕。`cameraLocation()` 和 `underWaterAtTime()` 模拟船体随波浪上下起伏。

舷窗外部用 SDF 建模：`roundedBox()`、`nut()`、`sdTorusFlat()`、`mapCab()`、`marchCabin()` 负责金属舱壁、螺帽和圆形窗框。`getMaterial()` 使用唯一一张外部纹理给后墙做条纹/污渍，并叠加 bumpmap 和镜面项。

Sound pass 是独立 GPU audio。它用多组 `noise2D()` 叠加 320、600、1300、2200、4400、7500、10000 Hz 附近的噪声层，再通过 `fader()` 做开头淡入和时长淡出，生成类似海浪/风暴的立体噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture cabin/backwall texture | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

## 重写简介

一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。

## 可复用技巧

- 只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。
- 用过去一秒的 `cameraLocation()` 判断是否刚入水，再控制玻璃水痕扭曲，能增强镜头叙事感。
- 海面材质通过 wave depth、泡沫和 fog 混合，适合粗糙海浪而非平静水面。
- GPU sound 可用多频段噪声合成风暴/海浪氛围，不依赖外部音频文件。

## 局限

- 源码注释含 CC BY-NC-SA 3.0，复用时要保留署名和非商业/相同方式共享限制。
- 单 Image 742 行且循环较多，移动端或高分辨率预览可能吃性能。
- 作者描述提到 sound 有时需要 rewind 才播放，本地 WebAudio 也可能受浏览器用户手势限制。

## 后续复查重点

- 抽检 sound pass 实际听感，确认海浪噪声不是静音或爆音。
- 记录舷窗内外两套 raymarch 的切换逻辑，归入“场景裁剪优化”技巧。
- 与 Seascape、Rough Seas 原版和其他 ocean shader 做技术对照。

## 二次复查记录

这条应放在“完整场景：海面、舱体和 sound pass 分工”的章节。Image pass 不是单纯海面，而是两个空间系统：圆形舷窗外走 `rayMarchSea()` 找粗浪高度场，舱内/窗框走 `marchCabin()` 处理 SDF 金属结构。主函数根据舷窗区域和射线方向切换这两套路径，避免对整屏都做昂贵海面计算。

海面由 `oceanFundamental()`、`waveDepth()`、`waterPattern()`、`surfFoam()` 和 `bubbles()` 分层组成：高度场负责浪形，泡沫和水痕负责暴风感，`underWaterAtTime()` 和上一秒 `cameraLocation()` 判断是否刚入水，进而控制玻璃水痕和水下泡泡。这是很好的“镜头叙事状态”案例。

Sound pass 使用多频段噪声叠加，320 到 10000 Hz 附近的不同层模拟海浪、风和高频喷溅，再用 `fader()` 控制淡入淡出。教学时应把它作为少见的“视觉海况 + 合成音频”样本，但也提醒 CC BY-NC-SA 3.0 和浏览器 WebAudio 用户手势限制。

## 质量审计记录

- 分类确认：应归入自然水体/完整场景参考，同时挂接音频交互系统。它不是单纯 ocean shader，而是海面、舷窗 SDF、镜头入水状态和 sound pass 的组合。
- 技术可信度：现有分析准确说明了海面高度场、泡沫/水痕、舱体 SDF、区域裁剪和多频段噪声合成音频。需要保留 CC BY-NC-SA 3.0 和 WebAudio 手势限制。
- 学习价值：适合讲“水体效果如何嵌入叙事镜头”。学习者可以看到海浪、泡沫、相机状态和声音如何共同制造风暴舷窗体验。
- 对照关系：可与 `Seascape`、快速海面、纯音频可视化、普通 SDF 室内场景对照；本例的独特性是视觉海况与程序声音同步存在。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtBGWW-Rough_Seas_Porthole.md`
- Local folder: `assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole`
- Thumbnail: `assets/love-top-1000/000122-DtBGWW-Rough_Seas_Porthole/thumbnail.jpg`
