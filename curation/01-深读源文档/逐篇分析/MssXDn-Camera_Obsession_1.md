# Camera Obsession #1

```yaml
id: MssXDn
name: Camera Obsession #1
author: WAHa_06x36
source_url: https://www.shadertoy.com/view/MssXDn
local_folder: assets/love-top-1000/000149-MssXDn-Camera_Obsession_1
thumbnail: assets/love-top-1000/000149-MssXDn-Camera_Obsession_1/thumbnail.jpg
render_sample: artifacts/render-samples/MssXDn-Camera_Obsession_1.png
deep_status: reviewed_visual_and_code
```

## 简介

相机景深与衍射星芒粒子 shader。它用薄透镜近似计算粒子在胶片平面的 circle of confusion，再把点光源绘制成彩色散景圆和六向星芒，适合作为 bokeh、焦距、film size、点光源镜头伪影的短代码教学样本。

## 视觉理解

本地截图是黑底上的彩色光点轨迹：64 个粒子形成类似 Lissajous / 螺旋的环形路径，不同深度的粒子被渲染成不同大小的半透明 bokeh 圆斑，靠近焦点的点会出现六向衍射星芒。背景有多层横向和斜向光线，整体像在演示镜头焦距、散景圆和星芒伪影。

原始标签包括：bokeh、camera、particles、stars、rainbow。原始描述提到 varying levels of camera accuracy、circles of confusion 和 fake diffraction stars。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，没有外部输入。代码很短，但主题明确：不做真实 3D 渲染，而是直接模拟相机成像几何。

关键路径：

- `palette()` 用三相正弦生成沿粒子序号变化的彩虹色。
- `starline()` 根据相对 film 坐标、circle of confusion 半径和 film size 生成一条长衍射线。
- `star()` 把 `starline()` 旋转成三组方向，叠出六角星芒。
- `mainImage()` 对 `NumberOfParticles = 64` 个点做循环，粒子位置由三角函数曲线给出，然后通过薄透镜公式计算 `filmdistance`。
- 每个粒子根据 `focaldistance`、`focallength`、`lensradius` 计算 `confradius`，也就是散景圆半径；片元落在圆内时叠加漫散景，另外叠加星芒贡献。

它适合归为 camera effect / bokeh 教学样本：大部分效果来自“点光源投到胶片平面后的 blur kernel”，不是后处理模糊。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 抽出 `confradius` 公式，写成相机/景深知识条目。
- 增加一个可交互版，调整焦距、光圈半径和 film size。
- 与已有 bloom / DOF shader 对比，区分“几何散景绘制”和“图像后处理模糊”。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

相机景深与衍射星芒粒子 shader。它用薄透镜近似计算粒子在胶片平面的 circle of confusion，再把点光源绘制成彩色散景圆和六向星芒，适合作为 bokeh、焦距、film size、点光源镜头伪影的短代码教学样本。

学习要点：
- 直接在屏幕空间绘制点光源散景时，用 confradius 控制圆斑大小，比整屏 blur 更便宜。
- 把星芒写成可旋转的 1D line kernel，再叠加多个方向形成镜头衍射感。
- 用物理量命名变量，例如 focallength、filmsize、focaldistance，能让短 shader 更容易解释。
- 彩虹色粒子可以用相位错开的 sin palette，不需要纹理。

练习方向：
- 第一阶段从单个点光源开始，用薄透镜公式计算 `confradius`，直接在屏幕空间画出随焦距、焦平面和光圈半径变化的散景圆；旁边显示 `filmdistance/confradius` 数值。
- 第二阶段把 64 个粒子的位置换成可控曲线或螺旋轨迹，逐项扫描 `focaldistance`、`focallength`、`lensradius`、`filmsize`，观察粒子深度如何转化为散景半径。
- 第三阶段单独实现 `starline()`，再旋转叠加成三组方向，比较圆形散景、六角星芒、多方向衍射线和只保留 diffuse bokeh 的视觉差异。
- 第四阶段用相位错开的 sin palette 给粒子编号上色，并把亮度衰减、圆斑 alpha 和星芒强度分开控制；确认彩虹色来自公式调色，不依赖外部纹理。
- 第五阶段把焦点从近处扫到远处，记录哪些粒子变清晰、哪些变成大圆斑。这个练习能把景深变量和实际画面对应起来。
- 第六阶段与整屏 DOF blur shader 对照：本例是“点光源几何散景绘制”，成本随粒子数增长，不会对已有图像按深度模糊。
- 第七阶段测试遮挡缺失：让一个散景圆穿过假前景物体，观察它不会被真实遮挡。明确它是点光源 kernel 绘制，不是完整镜头模拟。
- 第八阶段教学手册中抽出 `focallength/focaldistance/lensradius/filmsize` 变量语义页，把它作为摄影概念进入 shader 的轻量案例。

### 学习拆解与前端展示补充

- 推荐学习定位：这是点光源散景和简化镜头星芒案例，应放在 bloom/DOF 之前或并列，用来区分“几何绘制 bokeh”和“整屏图像模糊”。
- 公式展示重点：把 `focallength`、`focaldistance`、`lensradius`、`filmsize`、`filmdistance`、`confradius` 做成可读参数卡。
- 前端对照建议：单点光源、64 粒子轨迹、只看散景圆、只看 starline、六向星芒、完整合成这几种模式要能快速切换。
- 技术边界：它适合少量亮点的 kernel 绘制，没有真实遮挡、HDR bloom、光圈形状或完整衍射模拟。
- 前端展示建议：做成“镜头散景公式实验页”，用滑条控制焦距、焦平面、光圈半径和 film size，并实时显示 circle of confusion 半径。

## 其他信息

### 可复用技巧

- 直接在屏幕空间绘制点光源散景时，用 `confradius` 控制圆斑大小，比整屏 blur 更便宜。
- 把星芒写成可旋转的 1D line kernel，再叠加多个方向形成镜头衍射感。
- 用物理量命名变量，例如 `focallength`、`filmsize`、`focaldistance`，能让短 shader 更容易解释。
- 彩虹色粒子可以用相位错开的 sin palette，不需要纹理。

### 局限

- 粒子数固定为 64，属于视觉演示而不是通用粒子系统。
- 相机模型是简化版，没有真实光圈形状、遮挡、HDR bloom 或真实衍射。
- 背景光线来自星芒函数累积，不适合直接作为真实摄影模拟结论。

### 二次复查记录

这篇应放在“相机光学近似/点光源散景”的章节，而不是普通粒子 shader。它没有先渲染清晰图再整屏模糊，而是直接对每个点光源计算薄透镜下的 circle of confusion 半径 `confradius`，然后在片元里画对应大小的 bokeh 圆和星芒。

核心变量都带物理语义：`focallength`、`focaldistance`、`filmsize`、`lensradius`、`filmdistance`。这些名字使它非常适合教学焦距、焦平面、胶片平面和光圈半径如何影响散景大小。`starline`/`star` 则展示了另一类镜头伪影：把一维衍射线旋转成三组方向，形成六向星芒。

它的独特亮点是把“相机效果”从后处理里拿出来，用几何/光学参数直接生成。手册里应明确它和 DOF blur、bloom、lens flare 的边界：这里主要是点光源 kernel 绘制，适合少量明亮粒子，不适合对任意复杂场景做真实景深。

### 质量审计记录

审计结论：这是点光源散景和简化镜头星芒的相机光学近似案例，源码没有明确统一许可证。它应放在后处理/镜头效果章节，但要与整屏 DOF blur 和 bloom 区分。

教学拆解应以薄透镜变量为主：粒子位置先按简化相机模型投到 film plane，`focallength`、`focaldistance`、`filmsize` 和 `lensradius` 决定 circle of confusion 半径，再由片元绘制 bokeh 圆斑。`starline/star` 则把一维衍射线旋转成三组方向，生成六向星芒。

质量边界：只适合少量点光源 kernel 绘制，不是任意场景真实景深；无真实光圈形状、遮挡和 HDR bloom。手册中应把 `confradius` 公式抽成独立相机知识条目。
