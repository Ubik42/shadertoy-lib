# Noise - value - 2D

```yaml
id: lsf3WH
name: Noise - value - 2D
author: iq
source_url: https://www.shadertoy.com/view/lsf3WH
local_folder: assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D
thumbnail: assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D/thumbnail.jpg
render_sample: artifacts/render-samples/lsf3WH-Noise_-_value_-_2D.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

## 视觉理解

本地截图确认这是一个教学型 2D value noise 对比 shader，而不是复杂分形场景。画面被竖线分成左右两块：左侧直接显示高频 value noise，能看到明显的块状晶格插值痕迹；右侧把同一个 `noise` 函数做 4 octave fBM 叠加，块状感被多尺度信号遮住，变成更自然的灰度云状纹理。

它适合放在 Procedural Noise / fBM、Shader 基础与坐标系统两个主题下，用来解释 hash、晶格随机值、平滑插值和 octave 叠加之间的关系。原始标签是 procedural、2d、noise、perlin，但它演示的是 value noise，文档里需要避免误写成 Perlin/gradient noise。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部媒体输入。核心函数只有 `hash`、`noise` 和 `mainImage`。

`hash` 把整数格点坐标映射到 -1 到 1 的伪随机值；`noise` 对 `floor(p)` 周围四个格点采样，并用 `fract(p)` 得到的局部坐标做 cubic 或 quintic 平滑插值。`METHOD` 宏可在整数 hash 和旧式 float hash 之间切换，`INTERPOLANT` 宏可在 cubic 与 quintic 插值之间切换。

`mainImage` 先把像素坐标归一化并做宽高比校正，再加上 `iTime*0.25` 让纹理缓慢平移。`p.x < 0.6` 的区域直接采样 `noise(32.0*uv)`，右侧则把 `uv` 放大后用旋转缩放矩阵连续变换，按 0.5、0.25、0.125、0.0625 权重累加 4 层噪声。中间竖线用 `smoothstep` 压暗，作为可视化分隔。

### 教学拆解建议

- 补图说明格点四角 hash、局部坐标和插值曲线。
- 在术语表中明确 value noise、gradient noise、Perlin noise、fBM 的差别。
- 可考虑做一个本地改写版本，把 cubic/quintic、octave 数量变成滑条。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

学习要点：
- 用 `floor/fract` 把连续 UV 分解成格点坐标和单元内局部坐标，这是所有 lattice noise 的第一步。
- 对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重，得到连续 value noise。
- fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。
- 对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。
- 术语要写准：这是 value noise，不是 Perlin/gradient noise。

练习方向：
- 先做一个“单 cell 放大镜”：把一个 lattice cell 放到全屏，标出四角 hash 值、当前像素的 `fract(p)` 局部坐标，以及 x/y 两次 `mix` 的插值权重。这个练习要让学习者能从一格理解整张噪声图的生成。
- 分别实现 linear、cubic、quintic 三种插值曲线，并把曲线值、噪声图和边界导数并排显示。重点比较格子边界的连续性：linear 容易有折线感，cubic/quintic 会更平滑，但不会改变 value noise 的格点随机本质。
- 复刻原 shader 的左右分屏：左半屏显示单层 `noise(32.0*uv)`，右半屏叠 4 octave fBM，中间保留竖线分隔。然后把 octave 数从 1 增到 6，观察块状晶格感如何被多尺度信号逐步掩盖。
- 给每层 octave 的坐标加入旋转缩放矩阵，做“有旋转/无旋转”的开关比较。记录无旋转时容易出现的轴向重复、斜向条纹和格子对齐感，理解为什么 fBM 常常会在 octave 之间变换坐标系。
- 把同一份 value noise 分别接到三种用途：灰度颜色、阈值 mask、简单 bump normal。每个用途都保留单层和 fBM 版本，帮助区分“基础随机信号”与“材质、形状、法线”等后续语义之间的关系。
- 写一页术语对照笔记：value noise、gradient noise、Perlin noise、simplex noise、fBM 分别是什么，这篇源码属于哪一种。这个练习的目标是避免以后看到标签里的 Perlin 就把所有 lattice noise 都混称为 Perlin。
- 增加 single-cell microscope。放大单个 lattice cell，显示四角 hash、`floor(p)`、`fract(p)`、x/y 两次 `mix`、插值曲线和最终灰度值。
- 做插值曲线对照。linear、cubic、quintic 的曲线、导数、边界连续性、噪声图和格子边界 artifact 并排显示。
- 建 octave/fBM mixer。1-6 octave、每层权重、旋转缩放矩阵、有/无旋转、单层贡献和总和结果分通道查看。
- 做术语与用途面板。value/gradient/Perlin/simplex/fBM 对照，灰度、mask、bump normal 三种下游用途分别展示单层和 fBM 版本。
- 前端展示建议：提供 lattice-noise cell microscope、interpolant switcher、octave stack viewer、term glossary card、usage-output tabs 和 MIT license badge。

## 其他信息

### 可复用技巧

- 用 `floor` / `fract` 把连续 UV 分解成格点坐标和单元内局部坐标。
- 对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。
- fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。
- 对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。
- 教学型 shader 可以用左右分屏直接展示“基础信号”和“组合结果”的差异。

### 局限

- 这是灰度噪声教学，不包含材质、法线、光照或完整场景构图。
- 左侧单层 value noise 有明显块状感，直接用于自然材质时通常需要 fBM、domain warp 或后续滤波。
- `hash` 注释里也提示它不是生产级随机函数，移植到严肃内容时应换成更稳定的 hash。
- 本条目已完成源码与本地截图复核；动态行为只是整体平移，不需要复杂时序分析。

### 复核证据

- 本地截图：`artifacts/render-samples/lsf3WH-Noise_-_value_-_2D.png`
- 本地源码：`assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇应该作为“程序噪声第一课”的核心样本。它的目标不是做漂亮画面，而是让学习者看到 value noise 的完整链条：`floor` 找到格点，`fract` 得到单元内坐标，`hash` 给四个角随机值，插值曲线平滑权重，再用 `mix` 做二维插值。左侧单层噪声故意保留块状晶格感，正好说明基础信号的局限。

右侧 fBM 是第二课：同一个 `noise` 函数用 0.5、0.25、0.125、0.0625 权重叠四层，每层坐标用矩阵旋转缩放，块状感被多尺度细节和方向变化掩盖。这里尤其要纠正术语：标签里可能写 Perlin，但源码是 value noise，不是 gradient noise。学习手册里应把它作为“value noise -> fBM”的标准解释页。

这篇的独特亮点是左右分屏教学设计。很多复杂 shader 里噪声只是材料的一部分，而这里直接可视化基础信号和组合结果，非常适合前端加入“教学模式”：显示 METHOD、INTERPOLANT、octave 数量的可调影响。

### 质量审计记录

审计结论：这是 2D value noise 到 fBM 的标准教学样本，源码为 MIT。它应作为程序噪声第一课，专门纠正 value noise 与 Perlin/gradient noise 的术语混用。

教学拆解应从单个 cell 开始：`floor` 得到格点，`fract` 得到局部坐标，`hash` 给四角随机值，cubic/quintic 插值权重平滑，再用二维 `mix` 生成连续噪声。右侧 fBM 则展示同一函数如何通过多 octave、递减权重和旋转缩放坐标变成自然纹理。

质量边界：这是灰度信号教程，不包含材质、法线或场景；hash 也非生产级随机。手册中应把它做成可交互基础课，优先提供四角插值示意和 octave 控制练习。
