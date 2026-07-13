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
```

## 简介

Seigaiha Mandala 是一个纯程序 Seigaiha / mandala 极坐标纹样 shader。`roundPattern` 生成单个青海波鳞片，`ring` 和 `dblRing` 把鳞片排进极角扇区并做半格错位，`autoRing` 随半径增加外圈密度，`mainImage` 用多个时间偏移样本做显式 motion blur。它适合作为装饰纹样、极坐标分区和 premultiplied alpha 混合案例。

## 视觉理解

这是一个纯程序 Seigaiha / mandala 极坐标纹样案例，主体由同心圆鳞片、极角分区、半格错位 ring、premultiplied alpha 和显式 motion blur 组成。它应作为装饰纹样和风格化图案学习，不是太空星云或音频可视化。

原始标签包括：motion, hypnotic, pattern, japanese, scales, fabric。

原始描述线索：A design inspired by scales patterns found on traditional japanese fabric and indian mandala art. It also features motion blur. Best viewed in full screen. Try staring at it for a minute ;)

## 代码理解与教学拆解

### 当前代码阅读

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

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。

学习说明：

Seigaiha Mandala 是一个纯程序 Seigaiha / mandala 极坐标纹样 shader。`roundPattern` 生成单个青海波鳞片，`ring` 和 `dblRing` 把鳞片排进极角扇区并做半格错位，`autoRing` 随半径增加外圈密度，`mainImage` 用多个时间偏移样本做显式 motion blur。它适合作为装饰纹样、极坐标分区和 premultiplied alpha 混合案例。

学习要点：
- `roundPattern` 用同心圆 triangle wave 和 soft mask 生成单个青海波鳞片。
- `ring/dblRing` 通过极角分区和半格错位组织 mandala 圆环。
- `autoRing` 随半径增加外圈鳞片数量，负责从中心到边缘的密度渐变。
- `premulMix` 和多时间偏移采样分别解决层叠透明与显式 motion blur。
- 风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。

练习方向：
- 先实现 `roundPattern()`，用同心圆 triangle wave、soft mask 和颜色层生成单个青海波鳞片；单独输出鳞片 mask、线条和填色。
- 用 `ring()` 把极角分成扇区，再用 `dblRing()` 做半格错位，观察奇偶层交错如何形成织物感；调试时给相邻扇区不同颜色。
- 写 `autoRing()`，让外圈图案数量随半径增加，调试中心稀疏到边缘密集的 mandala 结构；记录半径到图案密度的映射关系。
- 用 `premulMix()` 混合当前环、前一环和后一环，比较普通 alpha mix 与预乘 alpha 在层叠纹样上的差异；透明层叠是这个 ornament 能干净合成的关键。
- 在 `mainImage()` 中对 4 个时间偏移样本平均做 motion blur，分别显示无模糊、2 样本、4 样本版本；这是显式时间采样，不是后处理拖影。
- 换三组 palette：传统青海波、霓虹曼陀罗、低饱和纸艺，保持 ring 结构不变，观察配色与几何图案的分工。
- 确认 musicstream 只是页面配乐，不驱动画面；不要把它归为音频响应 shader。
- 文档中归为 polar ornamental pattern：学习重点是极坐标分区、半格错位、预乘 alpha 和显式 motion blur。
- 做 `roundPattern` 分解图：同心圆 triangle wave、单个鳞片 mask、线条层和填色层分别显示。装饰纹样的最小单元要先独立成立。
- 建立 ring 结构表：半径、扇区数量、半格错位、奇偶层偏移、当前/前/后一圈混合权重都列出来。mandala 的复杂感来自规则层级，不是随机噪声。
- 对比 premultiplied alpha 与普通 alpha：在相邻 ring 重叠处放大，检查边缘是否发灰、变暗或穿帮。层叠纹样要把 alpha 语义讲清楚。
- 做 motion blur 成本表：1、2、4、8 个时间样本分别截图，记录边缘柔化、拖影长度和性能。这里的 blur 是显式重采样，不是后处理 smear。
- 前端学习页建议提供“单鳞片、单 ring、错位双 ring、完整 mandala、motion blur”五级预览，并标注 musicstream 非视觉输入。

## 其他信息

### 可复用技巧

- `roundPattern()` 可把同心圆 triangle wave 和 soft mask 组合成青海波鳞片。
- `ring()` / `dblRing()` 用极角分区和半格错位排布图案，适合 mandala、徽章和装饰布纹。
- `autoRing()` 让外圈图案数量随半径增加，是做中心到外圈密度渐变的通用方法。
- `premulMix()` 处理相邻环覆盖关系，比普通 alpha mix 更适合层叠纹样。
- 多个时间偏移样本可以直接做图案 motion blur，不需要额外 buffer。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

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

### 质量审计记录

审计结论：这是纯程序 Seigaiha / mandala 极坐标纹样案例，应放在 composition.style-illustration / polar ornamental pattern 节点。机器初稿中的太空/音频响应分类应被覆盖；metadata 虽有 musicstream，但源码没有采样音频，音乐只是页面配乐。

教学拆解应按纹样生成讲：`roundPattern()` 用同心圆 triangle wave 和 soft mask 生成单个青海波鳞片；`ring()` 将极角分扇区，在每个扇区放一个鳞片；`dblRing()` 叠两组半格错位 ring，让奇偶层随时间轻微上下运动；`autoRing()` 随半径增加外圈鳞片数，形成从中心到外圈逐渐密集的 mandala；`fullImage()` 取相邻环做 premultiplied alpha 混合，`mainImage()` 用四个时间偏移样本做显式 motion blur。

质量边界：它是装饰纹样和 motion blur，不是音频可视化。手册中应把它与 Hexagon X5 等 2D ornament pattern 对照，突出极坐标分区和 premultiplied alpha。
