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
```

## 简介

一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。

## 视觉理解

画面从船舱舷窗看向粗暴海面：圆形玻璃外是白色泡沫、浪花、海水遮挡和水滴扭曲，舷窗外圈是暗金属船舱结构。缩略图表现出强烈的风暴/沉浮感，亮度会随镜头是否入水而变化。

原始标签包括：3d, waves, raymarch, sound, sea, water, ocean, foam, rough, spray, porthole。源码注释标明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 复用限制。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 是主体，包含海面、舷窗和船舱三部分。`oceanFundamental()` 用多层 hash/noise 和旋转矩阵构造波高；`rayMarchSea()` 沿视线寻找海面命中；`waveDepth()`、`waterPattern()`、`surfFoam()`、`bubbles()` 负责浪尖、泡沫、水下气泡和玻璃上的水痕。`cameraLocation()` 和 `underWaterAtTime()` 模拟船体随波浪上下起伏。

舷窗外部用 SDF 建模：`roundedBox()`、`nut()`、`sdTorusFlat()`、`mapCab()`、`marchCabin()` 负责金属舱壁、螺帽和圆形窗框。`getMaterial()` 使用唯一一张外部纹理给后墙做条纹/污渍，并叠加 bumpmap 和镜面项。

Sound pass 是独立 GPU audio。它用多组 `noise2D()` 叠加 320、600、1300、2200、4400、7500、10000 Hz 附近的噪声层，再通过 `fader()` 做开头淡入和时长淡出，生成类似海浪/风暴的立体噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture cabin/backwall texture | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |

### 教学拆解建议

- 抽检 sound pass 实际听感，确认海浪噪声不是静音或爆音。
- 记录舷窗内外两套 raymarch 的切换逻辑，归入“场景裁剪优化”技巧。
- 与 Seascape、Rough Seas 原版和其他 ocean shader 做技术对照。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：音频、鼠标、键盘与交互控制、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。

学习说明：

一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。

学习要点：
- 它是“风暴海面 + 舱体 SDF + sound pass”的完整叙事场景，不是单独海浪函数。
- 主画面按圆形舷窗裁剪：窗外走 `rayMarchSea()`，舱内/窗框走 `marchCabin()`，减少整屏海面求交成本。
- `cameraLocation()` 与 `underWaterAtTime()` 记录船体随浪起伏和刚入水状态，再驱动玻璃水痕、泡泡和亮度变化。
- 粗浪材质由 wave depth、foam、bubbles、waterPattern、fog 和太阳/天空反射叠加，目标是暴风感而非平静 Fresnel 海面。
- Sound pass 用多频段噪声合成海浪、风和高频喷溅，是视觉海况的音频补充；播放仍受 WebAudio 启动限制。

练习方向：
- 先做圆形舷窗 mask，只在窗口内渲染海面，窗口外渲染简单 cabin SDF。这个练习要明确屏幕区域裁剪：窗内是远处风暴海面，窗框/舱壁是近处 SDF 结构，两套路径不要混在一起。
- 给海面加入 wave depth、foam 和 bubbles 三个独立调试开关，观察粗浪层次。wave depth 负责浪形和遮挡，foam 负责浪尖白沫，bubbles 负责入水/水下的颗粒感；三者叠加才像暴风海。
- 用上一秒相机高度判断“刚入水”，触发玻璃水痕扭曲或水下气泡。这里的重点是镜头叙事状态：视觉不是只由当前高度决定，还依赖刚刚发生过的入水事件。
- 为舷窗螺帽、金属圈和后墙分别输出 material id，确认 cabin SDF 与海面路径分离。窗框材质需要金属粗糙感和暗部遮挡，后墙可用纹理/污渍，海面则走完全不同的水体 shading。
- 写一个简化 Sound pass，用低频、中频、高频噪声分别模拟海浪、风声和喷溅，再和视觉状态对齐。低频可以跟浪涌同步，中频跟风暴持续声，高频跟泡沫喷溅或入水瞬间。
- 增加镜头状态曲线。把相机高度、海面高度、是否水下、刚入水计时和水痕强度画成小型 overlay，理解风暴感来自镜头与海浪的相对运动，而不只是海面函数本身。
- 做声音可视化对照。将 Sound pass 的低/中/高频能量映射成屏幕角落的条形图或水痕强度测试值，确认声音结构与视觉海况同题材，但不要误以为声音反向驱动画面。
- 最后做一组“只海面 / 加舷窗 / 加水痕 / 加 sound”的对照记录，理解完整体验来自场景框架、材质层和声音层共同组织，而不是单个海面函数。

### 学习拆解与前端展示补充

- 增加 porthole-scene routing view。用颜色标出圆形窗口 mask、窗外 `rayMarchSea` 区域、舱内 `marchCabin` 区域、窗框遮挡和玻璃水痕层。
- 做 ocean-layer debugger。分别输出 `oceanFundamental` 高度、wave depth、foam、bubbles、waterPattern、fog、sun/sky reflection 和入水亮度变化。
- 建 camera-state timeline。绘制 camera height、sea height、underWaterAtTime、just-entered-water timer、水痕强度和泡泡强度，说明风暴感来自镜头随浪起伏。
- 做 sound-pass analyzer。把 320/600/1300/2200/4400/7500/10000Hz 附近噪声层、fade in/out、左右声道和最终波形可视化，标注 WebAudio 启动限制。
- 前端展示建议：提供 Image/Sound pass split、porthole mask overlay、sea/cabin route toggles、foam/bubble/water-streak channels、camera-state chart、audio spectrum/waveform preview、CC BY-NC-SA badge 和“风暴舷窗完整场景 + 程序声音非单纯海面函数”提示。

## 其他信息

### 可复用技巧

- 只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。
- 用过去一秒的 `cameraLocation()` 判断是否刚入水，再控制玻璃水痕扭曲，能增强镜头叙事感。
- 海面材质通过 wave depth、泡沫和 fog 混合，适合粗糙海浪而非平静水面。
- GPU sound 可用多频段噪声合成风暴/海浪氛围，不依赖外部音频文件。

### 局限

- 源码注释含 CC BY-NC-SA 3.0，复用时要保留署名和非商业/相同方式共享限制。
- 单 Image 742 行且循环较多，移动端或高分辨率预览可能吃性能。
- 作者描述提到 sound 有时需要 rewind 才播放，本地 WebAudio 也可能受浏览器用户手势限制。

### 二次复查记录

这条应放在“完整场景：海面、舱体和 sound pass 分工”的章节。Image pass 不是单纯海面，而是两个空间系统：圆形舷窗外走 `rayMarchSea()` 找粗浪高度场，舱内/窗框走 `marchCabin()` 处理 SDF 金属结构。主函数根据舷窗区域和射线方向切换这两套路径，避免对整屏都做昂贵海面计算。

海面由 `oceanFundamental()`、`waveDepth()`、`waterPattern()`、`surfFoam()` 和 `bubbles()` 分层组成：高度场负责浪形，泡沫和水痕负责暴风感，`underWaterAtTime()` 和上一秒 `cameraLocation()` 判断是否刚入水，进而控制玻璃水痕和水下泡泡。这是很好的“镜头叙事状态”案例。

Sound pass 使用多频段噪声叠加，320 到 10000 Hz 附近的不同层模拟海浪、风和高频喷溅，再用 `fader()` 控制淡入淡出。教学时应把它作为少见的“视觉海况 + 合成音频”样本，但也提醒 CC BY-NC-SA 3.0 和浏览器 WebAudio 用户手势限制。

### 质量审计记录

- 分类确认：应归入自然水体/完整场景参考，同时挂接音频交互系统。它不是单纯 ocean shader，而是海面、舷窗 SDF、镜头入水状态和 sound pass 的组合。
- 技术可信度：现有分析准确说明了海面高度场、泡沫/水痕、舱体 SDF、区域裁剪和多频段噪声合成音频。需要保留 CC BY-NC-SA 3.0 和 WebAudio 手势限制。
- 学习价值：适合讲“水体效果如何嵌入叙事镜头”。学习者可以看到海浪、泡沫、相机状态和声音如何共同制造风暴舷窗体验。
- 对照关系：可与 `Seascape`、快速海面、纯音频可视化、普通 SDF 室内场景对照；本例的独特性是视觉海况与程序声音同步存在。
