# Volumetric explosion

```yaml
id: lsySzd
name: Volumetric explosion
author: Duke
source_url: https://www.shadertoy.com/view/lsySzd
local_folder: assets/love-top-1000/000569-lsySzd-Volumetric_explosion
render_sample: artifacts/render-samples/lsySzd-Volumetric_explosion.png
deep_status: reviewed_visual_and_code_bounded_volumetric_explosion
```

## 简介

一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。

## 视觉理解

本地截图可信。画面是黑底上的球形爆炸云，内部橙黄色高温发光，外部有深红/黑色烟团遮挡，边缘有体积 glow。它明显是体积 raymarch，而不是贴一张爆炸图。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入噪声纹理和 keyboard。`VolumetricExplosion` 从 `Sphere(p,4.)` 开始，把球体距离与多层 `noise`、`fbm` 和 `SpiralNoiseC` 叠加，形成凹凸、旋涡和破碎的云团密度。`RaySphereIntersect` 先求射线与包围球的进入/退出距离，避免对整个空间积分。

主循环沿球内射线步进，采样 `map` 得到密度，再用 `computeColor(density, radius)` 将高密度/半径映射成黑烟、红色和黄色高温。代码有 `DITHERING`、可切换质量和键盘 1/2/3 缩放。最后用 Filmic tone mapping 控制高亮。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。

学习要点：
- `RaySphereIntersect` 先求包围球进入/退出距离，主循环只在球内积分，避免全空间体积步进。
- `VolumetricExplosion` 从球体距离出发，把 fBM 和 `SpiralNoiseC` 加入密度场，塑造翻滚破碎的烟火边缘。
- `computeColor(density,radius)` 同时使用密度和到中心半径，能把黑烟、红焰、黄白高温核心分开。
- `DITHERING` 通过纹理扰动采样位置或步进，减轻固定步长体积积分的条带感。
- 这是程序密度场体积爆炸，不是压力波/燃烧化学/流体求解器；键盘只改变观察缩放。

练习方向：
- 先写 ray 与包围球求交，只在近远交点之间做固定步数体积采样，并输出积分区间调试色；不要全空间无目标步进。
- 用球体距离加 fBM 生成基础烟团，再加入 spiral noise 观察边缘卷曲、破碎和翻滚变化；分别输出 sphere base、fbm、spiral contribution。
- 按 density 和 radius 做二维 color ramp，分别调出黑烟外壳、红色中层和黄白核心，并单独显示密度/半径图。
- 加 dithering 和 Filmic/tone mapping，对比有无抖动时的步进条带和高亮控制；爆炸核心高亮需要 tone mapping 才不糊成白块。
- 做步数/质量扫描：低步数、默认步数、高步数和开启/关闭 DITHERING，记录噪声、条带、边缘稳定性和成本。
- 用键盘缩放或质量宏做几组截图，说明交互只改变观察尺度/质量，不改变核心体积算法。
- 明确它是程序密度场积分，不是压力波、燃烧化学或流体求解器；没有 3D volume 资源，外部纹理只做噪声/抖动。
- 文档中归为包围球体积积分 / explosion density field，学习重点是 RaySphereIntersect、density-radius ramp、spiral noise 和 HDR 压缩。
- 做时间演化设计：即使原例偏静态，也可设计半径扩张、密度衰减、黑烟外壳加厚三段参数曲线，观察体积爆炸从火球到烟团的可读变化。
- 建立二变量调色面板：横轴 radius、纵轴 density，显示每个区域对应黑烟、红焰、黄白核心或透明。爆炸颜色不是单纯“密度越大越亮”，半径分层同样关键。
- 做安全步数范围表：球内步长、最大步数、dither 强度和 early-exit alpha 逐项扫描，记录条带、噪点、核心糊白和边缘破碎的临界值。

### 学习拆解与前端展示补充

- 这篇应作为“包围球内体积爆炸”的基础实验台。前端第一层必须显示 `RaySphereIntersect` 得到的 near/far 积分区间，帮助用户理解体积 raymarch 为什么不是全屏无目标步进。
- 密度生成建议拆成 sphere base、fBM、SpiralNoiseC、最终 density 四个视图。球形边界提供火球总体体积，fBM 提供破碎烟团，spiral noise 提供卷曲翻滚边缘，三者分开看才能知道每层负责什么。
- 调色不是单纯密度越大越亮，而是 density 和 radius 双变量共同决定黑烟、红焰、黄白核心。前端可以做二维 ramp 面板，让用户看到不同密度/半径组合如何映射成颜色与透明度。
- 质量调试应包含步数、dithering、tone mapping、低质量宏和键盘缩放。体积爆炸很容易出现 banding、核心糊白或边缘噪点，教学页要把这些失败状态展示出来。
- 前端展示建议：做成“体积爆炸密度实验台”，提供包围球交点、密度分层、density-radius 调色面板、步数/抖动/tone mapping 对比和键盘缩放状态预览。

## 其他信息

### 可复用技巧

- 先与包围球求交，可以显著减少体积步进范围。
- Spiral noise 很适合模拟翻滚、卷曲的爆炸边缘。
- 颜色按 density 和 radius 双变量映射，比单纯按密度更有层次。
- dithering 能减少体积步进条带。

### 局限

- 爆炸不是物理流体模拟，没有压力波或真实燃烧化学。
- 形状主要受噪声函数控制，难以精确导演烟团位置。
- 键盘缩放在自动截图中没有覆盖。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、keyboard visual-only、volumetric/cloud/explosion 和 simulation/fluid 主题；需要说明它是体积噪声积分，不是严格流体求解。
- Pass / 状态结构：单 Image pass。`VolumetricExplosion` 从 `Sphere(p,4.)` 出发，把 IQ noise、fbm 和 `SpiralNoiseC` 加到球体距离场；`RaySphereIntersect` 先求包围球进入/退出距离，主循环只在球内步进。每步用 `map` 得到局部密度，`computeColor(density,radius)` 把密度和半径映射成黑烟、红焰和黄白核心，最后用 dithering 纹理和 Filmic tone mapping 控制条带与高亮。
- 资源判断：没有模型资源；需要两张噪声/抖动纹理和 keyboard ch1。键 1/2/3 只改变观察距离/缩放，不改变核心体积结构。
- 预览边界：静帧可信，但默认截图没有覆盖键盘缩放和质量宏差异。
- 调试建议：导出不同 key 缩放和 LOW_QUALITY 开关对照；知识库拆“bounded sphere volumetric integration”“spiral noise explosion density”“density-radius fire color ramp”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“包围球体积积分 / 爆炸火焰烟团 / spiral noise 密度 / density-radius 颜色映射”。它不是流体求解器，也不依赖 BIN volume 资源；`volumetric` 在这里指沿射线积分程序密度场。
- 源码证据：`VolumetricExplosion` 从 `Sphere(p,4.)` 开始，把 `fbm` 和 `SpiralNoiseC` 加到距离/密度场，形成翻滚破碎的烟团。`RaySphereIntersect` 先求包围球近远交点，主循环只在球内步进，避免全空间积分。
- 着色证据：`computeColor(density, radius)` 同时用局部密度和到中心半径混合黑烟、红焰和黄白核心；`DITHERING` 用纹理扰动步进条带，最后 `ToneMapFilmicALU` 压高亮。本地样张的橙黄色核心、黑烟遮挡和外缘 glow 与源码链路一致。
- 交互与资源：输入只有两张 2D 噪声/抖动纹理和 keyboard；键 1/2/3 改变观察缩放，不改变核心体积算法。没有模型、没有 3D volume 纹理。
- 教学拆法：先讲包围球求交限定积分范围，再拆 `fbm + SpiralNoiseC` 如何塑造烟团，最后解释 density/radius 双变量 color ramp。它适合放进“体积火焰/爆炸”，不是星云章节。
