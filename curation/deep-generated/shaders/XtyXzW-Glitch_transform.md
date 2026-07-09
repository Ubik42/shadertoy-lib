# Glitch transform

```yaml
id: XtyXzW
name: Glitch transform
author: tdhooper
source_url: https://www.shadertoy.com/view/XtyXzW
local_folder: assets/love-top-1000/000363-XtyXzW-Glitch_transform
render_sample: artifacts/render-samples/XtyXzW-Glitch_transform.png
deep_status: reviewed_visual_and_code_object_aware_glitch_sdf_morph_quality
```

## 视觉判断

截图是灰色背景中的低多边形白色立体体块，上方有黑白水平条和灰色矩形错位块。glitch 不是全屏随机噪声，而是贴着模型附近出现，像模型自身的空间/屏幕变换被打断。

## 代码理解

单 Image pass。几何部分用 generalized distance field 写了 `fDodecahedron` 和 `fIcosahedron`，`mainModel` 根据 `Progress` 在十二面体和二十面体之间形变，并沿 y 方向做渐进的 `ShapeBlend` 与 `SpinBlend`，所以模型会像分层翻转/扭转一样变形。

glitch 部分不是简单后处理。`glitchSeed` 会对当前屏幕坐标重新调用 `raymarchPixel`，如果打到模型，就用模型材质亮度提高 glitch 概率。因此块状交换、冻结时间、静态噪声和条纹颜色更容易出现在模型区域，看起来像 glitch 附着在物体上。`glitchSwap` 做多尺度块交换，`glitchTime` 局部冻结时间，`glitchColor` 在小条带里放大/截断颜色。

## 重写简介

一个物体驱动的 glitch 变形 shader。它用 SDF 在十二面体和二十面体之间分层 morph，并把 glitch 概率绑定到模型命中结果，让块状位移、局部时间冻结和条纹高亮随模型一起运动。

## 可复用技巧

- glitch 不必全屏均匀应用，可以通过二次 raymarch 做对象遮罩。
- 多面体 SDF 之间的纵向 blend 能产生“从一端开始变形”的过渡。
- 位置交换、时间冻结和颜色条带是三种可以叠加的 glitch 维度。

## 局限

- glitch 仍发生在屏幕坐标层，物体遮罩只是提高概率，不是真几何破碎。
- 模型是两个规则多面体之间的 morph，语义结构较简单。
- 代码长且后处理和几何耦合，复用时应拆成 SDF morph 与 glitch mask 两部分。

## 二次复查记录

Glitch transform 是“对象感知的屏幕 glitch”样本。很多 glitch shader 只是在最终图像上随机横向错位或加噪声，这篇多了一层对象遮罩：`glitchSeed` 会用当前屏幕坐标再调用一次 `raymarchPixel(p, true)`，根据是否打到 `glitchModel` 以及材质亮度决定 glitch 概率。因此故障块更容易贴着正在变形的物体出现。

几何层本身也值得拆开讲。`mainModel` 在 dodecahedron 和 icosahedron 的 GDF 距离之间插值，`ShapeBlend(p.y, progress)` 让形状变化沿 y 方向扫过，`SpinBlend` 让旋转也分层传播。结果不是简单 crossfade，而像一个多面体从一端开始翻转并重构。材质亮度也随 shapeBlend 改变，让形变带有明暗节奏。

glitch 层由三类效果组成。`glitchSwap` 在多尺度网格中交换块坐标；`glitchTime` 对局部区域冻结 `time`，让形变动画分块停顿；`glitchColor` 在窄条带中截断或放大颜色。它们都发生在屏幕坐标，但由于概率来自 SDF 遮罩，看起来像物体自身正在破碎。这个“屏幕空间效果 + 几何遮罩”的组合非常适合迁移到网页和游戏后处理。

教学手册应强调它不是几何破裂模拟。真正的模型仍然完整，glitch 只是改变采样坐标、时间和颜色。复用时可保留两套接口：一个 SDF/mesh pass 输出对象 mask 或深度，另一个 post pass 根据 mask 做块交换、冻结和条带。这比把 glitch 写死在几何 shader 里更可维护。

## 后续复查重点

- 教学书中归入“后处理与对象遮罩”章节，并和纯全屏 glitch、CRT、datamosh 类效果区分。
- 可补“二次 raymarch 生成 glitch 概率”的性能提醒：效果准确但代价高，实时项目可用已有 mask 代替。
- 前端可增加标签：SDF morph、object-aware glitch、screen-space block swap。

## 质量审计记录

这篇应归到“对象感知 glitch / SDF 多面体 morph / 屏幕空间块交换”。本地样张是灰底上的白色低多面体，故障条和矩形错位主要贴着模型上缘出现，说明它不是全屏均匀噪声后处理。

源码几何层用 HG_SDF 的 `fDodecahedron()` 和 `fIcosahedron()`，`mainModel()` 通过 `ShapeBlend()` 和 `SpinBlend()` 沿 y 方向传播形变与旋转。glitch 层的关键是 `glitchSeed()` 会调用 `raymarchPixel(p, true)`，用 `glitchModel()` 的命中亮度作为概率；随后 `glitchSwap()` 做多尺度块交换，`glitchTime()` 局部冻结时间，`glitchStatic()` 加静态噪声，`glitchColor()` 叠条带高亮。

教学上它适合讲“屏幕空间效果如何借对象 mask 获得附着感”。真实几何并没有破碎，故障只是采样坐标、时间和颜色的局部扰动。源码未见明确标准许可证；复用时应改成由渲染管线提供对象 mask，避免每个 glitch seed 都二次 raymarch。
