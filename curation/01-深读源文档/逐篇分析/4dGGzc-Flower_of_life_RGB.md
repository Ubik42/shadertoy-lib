# Flower of life RGB

```yaml
id: 4dGGzc
name: Flower of life RGB
author: xoihazard
source_url: https://www.shadertoy.com/view/4dGGzc
local_folder: assets/love-top-1000/000136-4dGGzc-Flower_of_life_RGB
thumbnail: assets/love-top-1000/000136-4dGGzc-Flower_of_life_RGB/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_hex_rgb_flower_pattern_deep
```

## 简介

一个基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader。它把屏幕坐标旋转并转换为 cube hex 坐标，在多个周期 cell 中计算 hex 距离和中心距离的混合值，再送入正弦波形成花形/晶格纹样；RGB 三个通道用轻微不同的时间采样生成色差式彩边。画面像 Flower of Life、曼陀罗和光谱干涉的混合。

在学习地图里，它适合作为“hex 坐标如何塑造二维图案”的入门案例，尤其适合和普通 square grid、polar coordinate 图案对比。

## 视觉理解

缩略图是高饱和 RGB 曼陀罗纹样：中心向外呈六角/三角对称，青、粉、黄、蓝色边缘互相错位，像花形、晶格和光谱干涉叠在一起。它并不是传统圆圈相交版的 Flower of Life，而是用 hex 坐标和波形函数生成的六角对称图案。

画面最值得学的是 RGB 分离和 hex 坐标。三个颜色通道不是同一图案简单复制，而是用很小的时间偏移分别计算，产生类似色差和光谱边缘的效果。hex 坐标则让图案天然具有六向对称和三角格结构。

它适合放在“2D 坐标系和对称纹样”章节。代码不长，函数命名清楚：`coordToHex`、`hexToCell`、`hexToFloat`、`calc` 基本就是从坐标到图案强度的完整流水线。

## 代码理解与教学拆解

### 当前代码阅读

`rotate` 是标准二维旋转。`coordToHex(coord, scale, angle)` 先旋转输入坐标，再把笛卡尔坐标转换为 cube hex 坐标 `(q,r,-q-r)`。这种坐标满足三个分量相加为 0，适合处理六边形格和三方向对称。

`hexToCell(hex, m)` 使用 `fract(hex/m)*2.0-1.0` 把 hex 空间按周期折回到 -1..1 的局部 cell。`absMax` 取三个 hex 分量绝对值的最大值，类似 hex 格中的 Chebyshev 距离。`hexToFloat(hex, amt)` 在两种度量之间插值：

- `absMax(hex)` 更像六边形/菱形边界。
- `1.0 - length(hex)/sqrt(3.0)` 更像从中心向外的圆形衰减。

`amt` 随时间变化，因此图案会在不同几何感之间呼吸。

主图案在 `calc(tx,time)` 中生成。它先计算旋转角：

```glsl
angle = PI * nsin(time * 0.1) + PI / 6.0;
```

再用 `gridSize * nsin(time * 0.1)` 控制 hex 网格尺度。`len = 1.0 - length(tx)*nsin(time)` 把到中心的距离引入波相位，让中心和外围有不同节奏。

循环三次：

```glsl
for (int i = 0; i < 3; i++)
```

每次取不同 `offset` 和不同 cell 周期 `1.0 + float(i)`，把多个 hex 周期叠加。核心强度是：

```glsl
nsin(hexToFloat(cell, nsin(len + time + offset))
     * wave * nsin(time * 0.5 + offset) + len + time)
```

也就是说：hex 局部距离 -> 波形相位 -> 归一化正弦 -> 三层平均。最后 `mainImage` 对 RGB 三通道分别调用 `calc(tx, time + i*displace)`，再平方增强对比度：

```glsl
rgb[i] += pow(calc(tx, time2), 2.0);
```

这个微小的 `displace=0.01` 让三个通道在时间上略微错开，形成彩色边缘和干涉感。

### 教学拆解

建议按五步读：

1. 先读 `coordToHex`。理解 q/r/s 三个分量如何表达六角格。
2. 再读 `hexToCell`。这是把无限 hex 空间折回周期 cell 的关键。
3. 再读 `hexToFloat`。它在 hex 边界感和圆形中心感之间混合。
4. 再读 `calc` 的三层循环。多周期叠加让图案比单层 hex 更丰富。
5. 最后读 RGB 通道时间偏移。彩色边缘主要来自三个通道不是完全同步。

练习时可以先让三个 RGB 通道使用同一个 `time`，观察图案变成灰白；再把 `displace` 调大，观察色差增强；最后把 `gridSize` 或 `wave` 改小，观察六角结构如何变化。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 1，定位：案例样本。

学习说明：

一个基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader。它把屏幕坐标旋转并转换为 cube hex 坐标，在多个周期 cell 中计算 hex 距离和中心距离的混合值，再送入正弦波形成花形/晶格纹样；RGB 三个通道用轻微不同的时间采样生成色差式彩边。画面像 Flower of Life、曼陀罗和光谱干涉的混合。

在学习地图里，它适合作为“hex 坐标如何塑造二维图案”的入门案例，尤其适合和普通 square grid、polar coordinate 图案对比。

学习要点：
- 这篇的六向对称来自 cube hex 坐标，不是传统圆形相交 Flower of Life；先读 `coordToHex(q,r,-q-r)`。
- `hexToCell` 把无限 hex 空间周期折回局部 cell，形成重复的六角/三角晶格结构。
- `hexToFloat` 在 `absMax` 硬六边形度量和圆形中心衰减之间插值，让图案在几何边界与柔和波纹之间呼吸。
- `calc` 叠加三层不同周期 cell，把 hex 距离送入正弦波得到花形/曼陀罗强度。
- RGB 三个通道用微小时移分别计算同一图案函数，彩色边缘来自图案本身错时采样，不是单独后处理。

练习方向：
- 第一阶段实现 `coordToHex`，把 q/r/s 三个分量分别显示为颜色，并画出三组网格方向。理解 cube hex 坐标的三分量约束后，再进入花形图案。
- 第二阶段写 `hexToCell` 周期折叠，只显示单层 hex cell 距离和 cell 边界。这个练习要让学习者看到无限 hex 空间如何被折回局部周期。
- 第三阶段把 `hexToFloat` 拆开：硬六边形 `absMax` 距离、圆形中心衰减、二者插值结果分别显示。这样能看清图案如何在几何边界和柔和波纹之间呼吸。
- 第四阶段叠加三层不同周期 cell，每次只打开一层，观察花形、晶格和曼陀罗强度如何累积。多层叠加是复杂感来源，不能只看最终彩色图。
- 第五阶段让 RGB 三通道使用同一个 time 生成灰度同步版，再逐步增加 `displace` 观察色差增强。这个对照能说明彩边来自三通道错时采样，而不是后期 chromatic aberration。
- 第六阶段对比 square grid、polar coordinate 和 cube hex coordinate 三种二维图案基底，使用同样的正弦波和 RGB 错位。总结不同坐标系如何决定图案对称性。
- 第七阶段做低饱和 UI/材质改写：降低 RGB 错位和饱和度，测试它是否还能作为背景纹样使用。强 RGB 曼陀罗适合视觉实验，不一定适合所有界面。
- 第八阶段写边界说明：它不是严格 Flower of Life 几何教程，而是 hex 坐标、周期 cell、正弦塑形和 RGB 错时采样的二维图案案例。

- 增加 cube hex 坐标 viewer。显示 q/r/s 三个分量、三组网格方向、`q+r+s=0` 约束、旋转角和与 square/polar 坐标的对照。
- 做 hex cell 折叠面板。展示 `hexToCell` 的周期、局部 cell、边界、`absMax` 硬六边形距离、圆形中心衰减和插值后的 `hexToFloat`。
- 建三层 `calc` 叠加调试。分别打开第 1/2/3 层 cell 周期、offset、wave、中心距离 `len` 和最终花形强度，说明复杂感来自多尺度叠加。
- 做 RGB 错时采样对照。比较三通道同 time 灰度版、`displace=0.01` 原版、增大 displace、低饱和 UI 版本和后期 chromatic aberration 的区别。
- 前端展示建议：提供 cube-hex coordinate visualizer、cell-folding/distance explorer、layered-calc toggles、RGB time-offset slider、coordinate-system comparison 和“hex 坐标曼陀罗非严格 Flower of Life 几何”提示。

## 其他信息

### 可复用技巧

- cube hex 坐标适合生成六边形、三角、花形和晶格类图案。
- 在不同距离度量之间插值，可以让图案在硬几何和柔和波纹之间变化。
- RGB 通道轻微错时采样，是制造色差和光谱边缘的简单方法。
- 多个 cell 周期叠加能让短代码图案避免单调重复。

### 局限

- 源码只有 `(c) 2016 xoihazard`，没有看到明确开放许可。
- 这是视觉图案，不是严格的 Flower of Life 几何构造教程。
- 色彩强烈且依赖 RGB 通道错位，复用到 UI 或低饱和场景需要重新调色。

### 二次复查记录

这条适合放在“hex 坐标与 RGB 通道错位”的图案章节。它的六向对称不是由圆规式圆形相交得到，而是由 cube hex 坐标系得到：`coordToHex()` 把旋转后的 2D 坐标转换成 `(q, r, -q-r)`，三个分量天然对应六角格的三组方向。后续所有距离、周期和波形都在这个 hex 空间里发生。

`hexToCell()` 把无限 hex 空间按周期折回局部 cell，`hexToFloat()` 在 `absMax(hex)` 的硬六边形度量和 `1.0 - length(hex)/sqrt(3.0)` 的圆形衰减之间插值。`calc()` 循环三层 cell 周期，把不同尺度的 hex 距离送进正弦波。这个结构可以解释为“hex 度量 -> 周期折叠 -> 波形相位 -> 图案强度”。

RGB 分离是画面鲜艳的关键。`mainImage` 对三个颜色通道分别调用 `calc(tx, time + i*displace)`，`displace=0.01` 很小，但足以让边缘出现青、粉、黄的错位光谱感。教学练习可以先把三通道时间统一，观察图案变成灰白；再逐步增大 `displace`，理解色差不是后处理滤镜，而是图案函数在不同时间采样的结果。

### 质量审计记录

审计结论：这是 cube hex 坐标、周期 cell 和 RGB 时间错位生成六向对称图案的案例，源码只见版权标记未见明确开放许可证。它应放在 foundation.shaping-2d / hex coordinate pattern 节点，而不是严格 Flower of Life 几何教程。

教学拆解应按坐标流水线讲：`coordToHex` 把旋转后的 2D 坐标变成 `(q,r,-q-r)`，`hexToCell` 把 hex 空间周期折回局部 cell，`hexToFloat` 在硬六边形度量和圆形衰减之间插值，`calc` 多层叠加 cell 周期并把 hex 距离送入正弦波。RGB 三通道用微小时移分别计算同一图案函数，形成彩色边缘和光谱干涉感。

质量边界：强饱和 RGB 错位不适合所有 UI/材质场景，授权也需单独确认。手册中应把它作为 hex 坐标和通道错时采样的练习，先展示灰度同步版，再展示 RGB 分离版。
