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

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA，显示空间，alpha=1
核心数据
    屏幕坐标：二维位置，按屏高归一化的图案空间
    极角与中心距离：归一化角度 0..1 与无符号平面距离
    鳞片样本：预乘 alpha RGBA，RGB 已乘实体遮罩，alpha 还包含软影
    时间样本累计：RGB，当前帧内累加 4 次后平均
运行条件
    Image 是唯一有效 Pass；声明的 musicstream 从未采样，不参与画面

函数 f生成预乘Alpha鳞片(鳞片坐标：二维位置<鳞片局部空间>) -> RGBA<预乘alpha>:
    半径 = length(鳞片坐标)
    像素过渡宽度 = 8 / 屏幕宽度
    [1] 同心线 = smoothstep(0.25 - 10 * 像素过渡宽度, 0.25 + 10 * 像素过渡宽度, abs(fract(11 * 半径 + 0.3) - 0.5))
    颜色 = f组合青蓝渐变、白色同心线、红色中心与红色外边
    实体遮罩 = smoothstep(0.5, 0.49, 半径)
    软影遮罩 = smoothstep(0.8, 0.2, 半径)
    返回 (颜色 * 实体遮罩, clamp(实体遮罩 + 0.55 * 软影遮罩, 0, 1))

函数 f把鳞片量化到单环(屏幕坐标：二维位置<图案空间>, 极角：归一化角度, 角偏移：标量, 环半径：平面距离, 扇区数：标量) -> RGBA<预乘alpha>:
    [2] 扇区编号 = floor(极角 * 扇区数 + 角偏移)
    扇区中心角 = (扇区编号 + 0.5 - 角偏移) * 2π / 扇区数
    鳞片坐标 = (屏幕坐标 + f方向(扇区中心角) * 环半径) / 0.23
    返回 f生成预乘Alpha鳞片(鳞片坐标)

函数 f组合径向反相的错位双环(屏幕坐标：二维位置<图案空间>, 极角：归一化角度, 环半径：平面距离, 时间：秒) -> RGBA<预乘alpha>:
    径向摆动 = sin(3 * 时间 + 10 * 环半径) * 0.05
    旋转偏移 = 时间 * 环半径 * 0.4 + 0.2 * sin(时间 + 5 * 环半径)
    扇区数 = 1 + floor(23 * 环半径)
    前环 = f把鳞片量化到单环(屏幕坐标, 极角, 旋转偏移, 环半径 * (1.05 + 径向摆动), 扇区数)
    后环 = f把鳞片量化到单环(屏幕坐标, 极角, 0.5 + 旋转偏移, 环半径 * (1.05 - 径向摆动), 扇区数)
    [3] 双环 = f预乘Alpha覆盖(前环, 后环)
    返回 双环 * (1 - 0.4 * 环半径²)

函数 f合成相邻三个离散环(屏幕坐标：二维位置<图案空间>, 极角：归一化角度, 中心距离：平面距离, 时间：秒) -> RGB:
    当前环半径 = floor(中心距离 / 0.1) * 0.1
    前一环 = f组合径向反相的错位双环(屏幕坐标, 极角, 当前环半径 - 0.1, 时间)
    当前环 = f组合径向反相的错位双环(屏幕坐标, 极角, 当前环半径, 时间)
    后一环 = f组合径向反相的错位双环(屏幕坐标, 极角, 当前环半径 + 0.1, 时间)
    如果 当前环半径 > 0:
        [4] 返回 f预乘Alpha覆盖(前一环, f预乘Alpha覆盖(当前环, 后一环)).rgb
    返回 当前环.rgb

顶层流程
    屏幕坐标 = 0.9 * (像素坐标 - 0.5 * 分辨率) / 屏幕高度
    极角 = atan(屏幕坐标.y, 屏幕坐标.x) / 2π + 0.5
    中心距离 = length(屏幕坐标)
    像素抖动 = f哈希噪声(屏幕坐标 + 时间)
    累计颜色 = (0, 0, 0)
    [5] 对 样本号 从 0 到 3:
        样本时间 = 时间 - (样本号 + 像素抖动) * 0.03
        累计颜色 += f合成相邻三个离散环(屏幕坐标, 极角, 中心距离, 样本时间)
    输出颜色 = (累计颜色 / 4, 1)
```

### 逻辑梳理

一句话心智模型：先生成一枚带软影的预乘 alpha 鳞片，再把它按极角排成错位同心环，最后平均四个时刻得到旋转拖影。

1. **隔离有效输入。** Image 只消费像素、分辨率和时间，musicstream 没有进入后续数据链。因此本步产出一个纯程序图案任务，画面不会随音频变化。
2. **建立极坐标索引。** 屏幕点按高度归一化后，同时产生笛卡尔坐标、归一化极角和中心距离。前两者用于在圆周上定位鳞片，距离用于选择当前径向环。
3. **生成可正确覆盖的鳞片。** 局部半径产生青蓝渐变、白色同心线、红色中心与边缘，并产生实体遮罩和更宽的软影 alpha。RGB 先乘实体遮罩，输出的预乘样本供后续层叠，避免软边重复乘 alpha 而发黑。
4. **把一枚鳞片编排成错位双环。** 极角被量化为扇区，每个扇区产生一个鳞片局部坐标；第二环偏移半格，并与第一环做反向径向摆动。双环预乘覆盖后产生织物式咬合，扇区数随半径阶梯增加；中心附近非正扇区数是未保护边界。
5. **只合成当前带的相邻三环。** 中心距离先按 `0.1` 量化，再固定计算前、当前、后三个双环，产生一个完整时间样本。相邻环补齐跨带遮挡与软影；中心分支虽只消费当前环，其他两环仍已计算，所以成本不变。
6. **在当前帧内构造运动模糊。** 已有单个时刻的完整图案后，每像素用哈希打散起始时刻，固定采样 4 次并平均。产出的不透明 RGB 在旋转和摆动边缘形成短拖影；它没有历史 Buffer、速度纹理或收敛停止，每像素固定计算 24 枚鳞片。

### 关键算法

**1. 三角波阈值生成同心装饰线。** `roundPattern` 对 `abs(fract(dist * 11 + 0.3) - 0.5)` 取阈值，输入是局部半径，输出是白色环线遮罩。过渡宽度固定依赖 `8 / iResolution.x`，并额外放大 10 倍用于环线；它不是 `fwidth`，非等比缩放或极端分辨率下线宽不会严格保持。每个主像素固定调用该函数 24 次。

**2. 极角量化把连续圆周压到一个扇区样本。** `ring` 用 `floor(angle * numcircles + offset)` 得到扇区编号，再重建扇区中心角和局部鳞片坐标。每个双环调用两次，半格偏移 `0.5` 让两层交错；`numcircles` 在半径跨过 `1/23` 时离散跳级，中心附近还可能得到非正扇区数，这是源码未保护的边界。

**3. 预乘 alpha 明确覆盖顺序。** `premulMix(src, dst)` 实现 `dst.rgb * (1 - src.a) + src.rgb`，要求 `src.rgb` 已乘 alpha。它先在 `dblRing` 中让 `ring1` 覆盖 `ring2`，再在 `fullImage` 中让前一环覆盖当前环、当前环覆盖后一环；改成普通 `mix` 会在重叠软影处重复乘 alpha，边缘更暗。

**4. 只取相邻三个离散环处理跨环覆盖。** `fullImage` 以 `0.1` 为环间距，固定计算 `ringRad-space`、`ringRad`、`ringRad+space`。每个时间样本因此调用 3 次 `autoRing`、6 次 `roundPattern`；中心分支只改变合成，不减少调用成本。删除前后环后单环纹样仍在，但环交界会出现缺口，软影与前后遮挡也消失。

**5. 四次抖动时间采样形成显式运动模糊。** `mainImage` 固定调用 `fullImage` 4 次，采样时刻间隔约 `0.03` 秒，并以每像素 `noise21` 平移整组时刻。总计每像素 12 次双环、24 次鳞片计算；没有速度向量、历史 buffer 或收敛条件。替换为单次 `fullImage(..., iTime)` 会保留清晰曼陀罗结构，但旋转和径向摆动边缘失去拖影。

### 难点效果怎样形成

- **鳞片内部层。** 青蓝径向渐变提供底色，三角波阈值给出密集白环，两个反向 `smoothstep` 分别画红色外缘和中心；任一层单独都只是圆形图章，合并后才像青海波鳞片。
- **圆周编排层。** 极角扇区将同一图章复制到圆周，半格错位双环填补相邻鳞片之间的空隙；删除第二个 ring 后会变成稀疏的单列圆环，织物式咬合消失。
- **径向层级。** `floor(centerDist / 0.1)` 建立同心带，`1 + floor(23 * centerDist)` 让外圈拥有更多鳞片；若固定扇区数，外圈鳞片间距会被拉大，曼陀罗的均匀密度被破坏。
- **覆盖与软影层。** 扩大的 alpha 含有 `0.55 * shadow`，而 RGB 只乘实体 mask，因此遮罩外围会压暗后层，形成纸片般的叠放深度；去掉 shadow 后几何仍完整，但环间层次明显变平。
- **时间采样层。** 两个错位环反向径向摆动并按半径改变旋转速度，四个时间样本把这些边缘平均成短拖影；删去 4 样本平均只影响动态柔化，不改变静态图案拓扑。

## 其他信息

### 可复用技巧

- `roundPattern()` 可把同心圆 triangle wave 和 soft mask 组合成青海波鳞片。
- `ring()` / `dblRing()` 用极角分区和半格错位排布图案，适合 mandala、徽章和装饰布纹。
- `autoRing()` 让外圈图案数量随半径增加，是做中心到外圈密度渐变的通用方法。
- `premulMix()` 处理相邻环覆盖关系，比普通 alpha mix 更适合层叠纹样。
- 多个时间偏移样本可以直接做图案 motion blur，不需要额外 buffer。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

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
