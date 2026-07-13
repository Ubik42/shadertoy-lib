# Shaderdough fairy

```yaml
id: 4lGyW1
name: Shaderdough fairy
author: tdhooper
source_url: https://www.shadertoy.com/view/4lGyW1
local_folder: assets/love-top-1000/000196-4lGyW1-Shaderdough_fairy
render_sample: artifacts/render-samples/4lGyW1-Shaderdough_fairy.png
deep_status: reviewed_visual_and_code
```

## 简介

一个二十面体折叠和扭曲生成的霓虹抽象体。它把空间折叠到 inflated icosahedron 的对称域，按最近 face/vertex 分配光谱颜色，再围绕顶点扭曲并做循环重复，raymarch 时累积接近表面的发光颜色，形成像透明彩色橡皮泥的精灵形态。

## 视觉理解

截图是紫色背景上的霓虹半透明“橡皮泥精灵”形体。它由多个彩色泡状面片和卷曲结构组成，像透明糖果、玻璃虫茧或抽象小精灵，边缘有强烈青、黄、粉色 glow。

## 代码理解与教学拆解

### 当前代码阅读

这是单 pass raymarch/glow 作品，变体来自作者自己的 Shaderdough 系列。它使用 HG_SDF 的空间折叠工具、IQ palette、knighty 的 icosahedron folding 思路。核心几何是一个 inflated icosahedron：`initIcosahedron` 设置折叠平面，`icosahedronIndex`/`icosahedronVertex` 用二十面体区域决定最近顶点和 face index，`pTwistIcosahedron` 围绕最近顶点对空间做扭曲。

`model` 先旋转坐标、设定 twist center，再对二十面体做 twist 和无缝循环的 polar repetition。`fInflatedIcosahedron` 返回距离和由 face index 映射出的 spectrum 颜色。主循环不做传统表面命中材质，而是 raymarch 时每步根据 `h` 与阈值的接近程度累积 `m.colour * pow(max(0, .02-h), 10)`，因此产生彩色半透明壳层和霓虹 glow。

### 教学拆解建议

- 标签建议：二十面体折叠、face ID 调色、顶点扭曲、透明壳层、glow accumulation、Shaderdough。
- 教学中应把 `face index -> color` 和 `distance -> glow density` 两条线分开讲。
- 可与 orbit trap 材质、folding fractal、near-surface accumulation 互相索引。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、坐标系统、时间驱动与调色。难度 4，定位：核心样本。

学习说明：

一个二十面体折叠和扭曲生成的霓虹抽象体。它把空间折叠到 inflated icosahedron 的对称域，按最近 face/vertex 分配光谱颜色，再围绕顶点扭曲并做循环重复，raymarch 时累积接近表面的发光颜色，形成像透明彩色橡皮泥的精灵形态。

学习要点：
- 这篇不是 opaque SDF 表面，而是多面体折叠、face-ID 调色、顶点扭曲和 near-surface glow 的组合。
- `initIcosahedron/icosahedronIndex` 建立二十面体对称域，同时提供稳定 face index 给光谱调色。
- `icosahedronVertex` 找最近顶点，`pTwistIcosahedron` 围绕该顶点相关轴扭曲空间，把硬多面体变成橡皮泥般的有机卷曲。
- inflated icosahedron 仍然提供距离场，但主循环不是只在命中点着色。
- 每步 `pow(max(0,.02-h),10)` 把接近表面的程度转成彩色发光密度，形成半透明霓虹壳层。
- face index 到颜色、distance 到 glow density 是两条独立学习线，混在一起会误读几何来源。
- 源码引用 HG_SDF、IQ palette、knighty folding 等来源，复用前要逐段确认授权。

练习方向：
- 先只做二十面体 folding，用 face id 给每个对称域上色，不加 twist、glow 或材质，确认 `initIcosahedron/icosahedronIndex` 提供的是稳定对称域与调色索引。调试图至少要能看出相邻面域、顶点聚合点和对称重复的边界。
- 加入 inflated icosahedron 距离场，先渲染普通 opaque 命中表面版本，再和源码的透明发光版本并排，建立“硬表面 SDF”基线。这样可以区分几何本身的二十面体壳形和后续 glow accumulation 带来的 fairy/能量体读感。
- 加入 `pTwistIcosahedron`，围绕最近顶点扭曲空间，并把最近顶点 id、扭曲轴和扭曲强度输出成调试色，观察硬几何如何有机化。重点记录 twist 是作用在采样空间上，而不是在命中后移动顶点模型。
- 把命中着色改成沿 ray 的 near-surface accumulation，对比 opaque 表面、半透明壳层和纯发光密度三种渲染路径的层次差异。练习时把每步的距离、累积 alpha、累积亮度分开显示，避免把“离表面近”误解成真实体积散射。
- 单独练 face id 调色：先让每个对称域固定色，再让 palette 随 face id、距离、时间轻微变化，观察色彩如何强化多面体结构。这个练习对学习“拓扑/对称域驱动材质”比学习角色造型更有价值。
- 单独练 distance-to-glow：固定几何与颜色，只调 glow 阈值、幂次、衰减和步数上限，记录哪个参数控制结构识别、哪个控制霓虹质感、哪个控制噪点与性能。把它和 bloom 后期分开理解，源码里的发光主要来自 shader 内部累积。
- 做一个低成本复用实验：保留 folding 和 glow，把二十面体替换成十二面体、球壳或重复晶格，检查调色索引、扭曲中心和发光阈值是否仍然成立。若结构失控，通常说明 face id 与几何域绑定太紧。
- 复用时把 HG_SDF、IQ palette、knighty folding 等引用来源单独列出；学习重点放在 face id 调色、对称空间扭曲与 distance-to-glow。不要把它归为具体角色或实体建模案例，它更像一个多面体能量体/透明发光壳层的程序结构课。
- 增加 icosahedral-folding inspector。显示折叠前坐标、二十面体对称域、face id、最近顶点、顶点轴、twist 强度和 inflated icosahedron 距离。
- 做 face-id color panel。分别展示固定 face 色、IQ palette 光谱色、时间调色、距离调色和最终彩色壳层，说明颜色索引来自几何对称域。
- 建 near-surface glow 累积视图。沿 ray 显示每步距离 `h`、`max(0,.02-h)`、幂次权重、累计颜色、累计 alpha/亮度和最终透明霓虹效果。
- 做 opaque vs glow 对照。并排展示普通表面命中版、半透明壳层、纯发光密度、加 bloom 版和原效果，区分几何表面与发光体积读感。
- 前端展示建议：提供 icosahedral-domain viewer、face-id palette inspector、twist-axis debugger、near-surface accumulation timeline、opaque/glow compare、license-source notes 和“多面体发光壳层非具体角色模型”提示。

## 其他信息

### 可复用技巧

- 多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。
- 在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。
- `pTwistIcosahedron` 这类“按最近顶点轴扭曲”很适合做有机化的几何对称体。

### 局限

- 它是抽象形体，语义分类要落在“折叠对称、neon/glow、透明橡皮泥”而非具体物体。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应放进“多面体折叠 / glow accumulation”的抽象几何章节。它的几何不是手工捏出的泡状体，而是先 `initIcosahedron` 建立二十面体折叠平面，再通过 `icosahedronIndex` 把点折到对称域，同时得到 face index。这个 index 又进入 `spectrum` 调色，所以形体的对称结构和颜色分区来自同一套多面体坐标。

`pTwistIcosahedron` 是它从硬几何变成“橡皮泥精灵”的关键。代码找出最近二十面体顶点，用该顶点相关的 axis/distance 对空间做扭曲；再叠加 polar repetition，让 inflated icosahedron 的面片像被拧动和拉伸。`fInflatedIcosahedron` 仍然返回表面距离，但主循环并不只在命中点着色。

真正的视觉风格来自 marching 中的接近表面累积：每步取 `m.colour * pow(max(0,.02-h),10)`，只要 ray 靠近彩色壳层就加 glow。它更接近透明壳/体积发光，而不是普通 opaque SDF。教学中可用来解释“距离场不仅能找表面，也能作为发光密度权重”。

### 质量审计记录

审计结论：这篇应归入 polyhedral folding glow sculpture / icosahedral face-ID coloring / near-surface accumulation。它不是普通 opaque SDF，而是利用距离场的“接近表面程度”累积出透明霓虹壳层。

教学手册中建议按三段拆：先用 HG_SDF 风格反射和 `initIcosahedron` 建立二十面体对称域，`icosahedronIndex` 一边把点折叠到 face 区域，一边给材质提供稳定 face id；再用 `icosahedronVertex` 和 `pTwistIcosahedron` 找最近顶点并绕该顶点相关轴扭曲空间，让硬多面体变成橡皮泥般的卷曲形体；最后主循环每步都加 `m.colour * pow(max(0,.02-h)*19.5,10)*150`，只要 ray 靠近壳层就发光，而不是等待唯一命中点着色。

质量边界：源码注释标出 HG_SDF、IQ palette、knighty icosahedron folding 等来源，但未见统一明确许可证。学习书中应把它作为抽象几何生成和 glow density 的分析条目；如果进入可复用代码库，需要逐段补授权。
