# Bandlimited Synthesis 1

```yaml
id: WtScDt
name: Bandlimited Synthesis 1
author: iq
source_url: https://www.shadertoy.com/view/WtScDt
local_folder: assets/love-top-1000/000186-WtScDt-Bandlimited_Synthesis_1
render_sample: artifacts/render-samples/WtScDt-Bandlimited_Synthesis_1.png
deep_status: reviewed_visual_and_code
```

## 简介

一个余弦调色函数的带限合成示例。它把 `cos(x)` 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

## 视觉理解

截图左右分屏对比明显：左侧密集图案出现强烈摩尔纹和混叠，右侧同样的极坐标/网格图案更平滑，中心收束区没有那么刺眼。底部还有一条横向调色带作为频率合成结果。

这是一张算法演示图，不是艺术场景；主题是对余弦调色函数做带限过滤。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`fcos` 实现 box-filtered cosine：`cos(x) * sin(0.5*w)/(0.5*w)`，当一个像素内振荡频率过高时衰减该频率。`mcos` 根据鼠标/模式选择 raw cosine 或 filtered cosine。

`getColor` 把多个不同频率的 cosine 分量叠加成调色函数。`mainImage` 用扭曲坐标生成大量高频线网，左/右区域分别展示 naive 与 band-limited 结果。

### 教学拆解建议

- 标签建议：bandlimiting、analytic filtering、fwidth、cosine palette、反演高频、MIT。
- 手册中应保留公式推导，并解释 `sin(w/2)/(w/2)` 为什么会衰减高频。
- 可加入与 supersampling 的对比：解析过滤更便宜，但需要知道函数形式。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个余弦调色函数的带限合成示例。它把 `cos(x)` 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

学习要点：
- 对周期函数，先对函数本身带限，往往比渲染后模糊更干净，因为 alias 在生成阶段就被抑制。
- `sin(w/2)/(w/2)` 是 box-filtered cosine 的核心衰减因子，`w=fwidth(x)` 表示当前像素覆盖的相位宽度。
- 可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉，而不是让它们变成摩尔纹。
- naive/filtered 分屏对比是这类教学图的关键，必须让学习者同时看到混叠和解析过滤。
- 这个公式只适用于可解析周期函数，迁移到棋盘、Voronoi 或噪声时要重新推导过滤近似。

练习方向：
- 先画一维 `cos(x)` 色带，逐步提高频率，观察屏幕上何时开始出现 alias。频率低时条纹稳定，频率高到一个像素覆盖多个周期时会出现摩尔纹、反向跳动或闪烁；这个观察是理解带限的前提。
- 用 `fwidth(x)` 估计像素相位宽度，实现 `cos(x)*sin(0.5*w)/(0.5*w)`，并处理 `w` 接近 0 的稳定分支。`fwidth` 给出当前像素在相位空间里的覆盖宽度，`sin(w/2)/(w/2)` 则是盒过滤 cosine 的解析衰减因子。小 `w` 时应回到 1，避免除零或数值抖动。
- 做左右分屏：左侧 raw cosine，右侧 filtered cosine，并在中心区域制造极高频坐标。分屏是这个教学图的核心，因为学习者需要同时看到未过滤的 alias 和解析过滤后的频率衰减，才能理解它不是后期模糊。
- 叠加多组不同频率的 cosine palette，逐个打开/关闭高频项，理解带限像频率 LOD。像素下不可分辨的高频项应逐渐衰减，而不是硬切或继续参与颜色计算。这个思路可以迁移到很多程序调色和条纹函数。
- 和 4x/8x supersampling 对比成本与效果，记录解析过滤便宜但依赖函数形式的边界。解析带限通常比多采样便宜且干净，但前提是你能推导出被过滤函数在像素面积内的平均值；复杂图案不一定能直接套用这个公式。
- 文档中保留公式推导，避免把它误读成普通模糊；迁移到棋盘、Voronoi 或噪声时需要重新推导过滤近似。它应作为 analytic anti-aliasing 参考页，而不是通用后处理 blur。
- 增加公式推导卡片。显示像素宽度 `w=fwidth(x)`、box 积分范围、`sin(0.5*w)/(0.5*w)` 衰减因子和 `w` 接近 0 的稳定分支。
- 做频率分量 mixer。8 个 cosine 分量可单独开关，显示每个频率在 raw 与 filtered 模式下的贡献，帮助理解带限像连续频率 LOD。
- 建 alias 观测区。中心反演坐标、普通直线条纹、一维色带三种输入下对比 raw、filtered、4x supersampling、8x supersampling。
- 做迁移边界说明板。cosine、棋盘、Voronoi、noise 四类函数列出可解析程度、近似方式和不能直接复用 `fcos` 的原因。
- 前端展示建议：提供 sinc-attenuation graph、frequency-component toggles、raw-vs-filtered split, supersampling compare、function-boundary cards 和 MIT license badge。

## 其他信息

### 可复用技巧

- 对周期函数，先对函数本身带限，往往比渲染后模糊更干净。
- `sin(w/2)/(w/2)` 是 box-filtered cosine 的核心衰减因子。
- 可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉。
- 这类演示图应保留 naive/filtered 对比，便于学习者直观看差异。

### 局限

- 示例只覆盖 cosine 合成，对任意程序纹理需要推导对应过滤公式。
- 鼠标模式会影响分屏/对比，截图只记录当前默认状态。
- 高级过滤概念需要配合公式解释，单看画面容易误认为普通模糊。

### 二次复查记录

这条应作为“程序函数解析带限”核心教学条目。`fcos` 直接使用 `fwidth(x)` 估计当前像素覆盖下参数 `x` 的变化宽度，然后把 `cos(x)` 乘以 `sin(0.5*w)/(0.5*w)`。这不是后期 blur，而是对周期函数在像素 box 内积分后的解析结果。

`getColor` 叠加 8 个不同频率的 cosine palette 分量，最高频达到 131.1 倍。`mainImage` 又用 `p = 2*q/dot(q,q)` 制造中心附近极高频的反演坐标，因此 raw cosine 会出现强混叠。分屏中的 `mode` 由鼠标或时间控制，左侧直接用 `cos`，右侧用 `fcos`，底部色带则展示同一 palette 在一维上如何被过滤。

教学时应强调“带限就是在当前像素看不清时降低该频率贡献”。这个思路能迁移到条纹、棋盘、调色函数和程序纹理 LOD，但每类函数都需要自己的过滤近似。源码为 MIT 许可，适合作为可复现公式案例。

### 质量审计记录

审计结论：这篇应归入 MIT analytic bandlimiting / box-filtered cosine palette / anti-aliasing formula reference。它是程序函数自身带限的教材，不是后期模糊效果。

教学手册中建议保留公式推导：对一个像素宽度 `w=fwidth(x)` 内的 `cos(x)` 做 box 积分，可得到 `cos(x)*sin(0.5*w)/(0.5*w)`；当像素内振荡超过可分辨频率时，sinc 因子自然衰减该项。`getColor` 叠 8 个不同频率的 cosine palette，`p=2*q/dot(q,q)` 又制造中心高频，左/右分屏因此能直观看到 raw cosine 的摩尔纹和 `fcos` 的带限结果。

质量边界：源码为 MIT License，复用时保留版权与许可声明。该公式只适用于类似 cosine 的可解析周期函数；迁移到棋盘、Voronoi、noise 或 SDF pattern 时，需要重新推导或选择别的过滤近似。
