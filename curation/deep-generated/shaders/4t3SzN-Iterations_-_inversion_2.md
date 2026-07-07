# Iterations - inversion 2

```yaml
id: 4t3SzN
name: Iterations - inversion 2
author: iq
source_url: https://www.shadertoy.com/view/4t3SzN
local_folder: assets/love-top-1000/000121-4t3SzN-Iterations_-_inversion_2
thumbnail: assets/love-top-1000/000121-4t3SzN-Iterations_-_inversion_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_spiral_inversion_iteration_deep
draft_source: curation/generated/shaders/4t3SzN-Iterations_-_inversion_2.md
```

## 视觉判断

画面是一个暖棕、红、奶白交织的 2D 抽象反演纹理：大块流体状带纹被多个旋涡吸入，局部有非常细密的层状曲线和螺旋核。它看起来像流体、木纹、地貌切片或大理石，但代码里没有流体模拟，也没有纹理贴图，而是反复对同一个 2D 点做螺旋反演。

这是一个很适合学习“迭代映射如何生成复杂纹理”的案例。它不需要 raymarch，也不需要噪声函数，复杂度来自连续 48 次坐标变换。

原始标签包括：procedural, 2d, inversion, iteration。

原始描述线索：A set of 48 spiral inversions at random positions performed to the input point.

## 代码理解

这是 single image pass，无外部媒体依赖。源码包含作者的严格权利声明，适合作为教育分析和链接引用，不适合直接复用、托管或训练用途。

- GLSL 行数：86
- GLSL 字节数：2904
- 主要函数名：`shape`, `mainImage`
- 关键技术：2D iterative map、spiral inversion、多中心变换、基于亮度梯度的伪法线、AA、暗角

### 48 次螺旋反演

`shape(uv)` 先把屏幕 uv 映射到以中心为原点的 2D 坐标 `z`，然后循环 48 次。每次循环做几件事：

- 用循环编号 `j` 生成一个伪随机频率 `f`。
- 根据时间和 `s = j / 16` 生成反演中心 `c`。
- 把当前点 `z` 平移到这个中心附近。
- 计算半径 `zr` 和角度 `ar`。
- 在角度中加入 `zr * 0.6`，形成螺旋扭转。
- 用单位方向除以半径，把点反演到另一侧。
- 再平移回原中心。

这种变换会把局部区域拉伸、翻转、卷曲，并且多个中心连续作用后，普通平面坐标会变成复杂的流线结构。

### 颜色如何积累

颜色一开始是白色。每次反演后，代码根据当前 `z` 到中心的距离衰减，从颜色中减去一小段带有相位差的 RGB 值。也就是说，颜色不是最后根据坐标一次性生成，而是在每次迭代后逐渐“刻”出局部痕迹。

由于反演会不断放大/压缩局部区域，某些地方会累积很多细线，形成缩略图里的等高线和木纹状结构。

### 伪光照

`mainImage` 对 `shape` 做 2x2 超采样。随后它用相邻 uv 的亮度差估计一个伪法线：把颜色亮度当成高度图，取 x/y 方向差分，再加 z 分量。这个法线被用来叠加暖色斜向光和正面提亮，让纯 2D 图案看起来像有浅浮雕。

最后通过非统一 gamma、暗角和 clamp 得到偏摄影/材质感的成片。

## 重写简介

Iterations - inversion 2 是一个纯 2D 螺旋反演迭代 shader。它对输入点连续执行 48 个移动中心的螺旋反演，每次迭代都在颜色里留下距离衰减痕迹，最后再用亮度梯度做伪法线和暖色光照。它的核心学习价值是：复杂抽象纹理可以来自坐标映射本身，而不是噪声、贴图或模拟。

## 教学拆解

1. 从中心化 2D 坐标开始，而不是先写颜色。
2. 选择多个随时间变化的反演中心。
3. 对每个中心做平移、极坐标角度扭转、半径反演、平移回去。
4. 在每次迭代后根据当前坐标贡献颜色。
5. 把结果亮度当作高度图，做邻域差分伪法线。
6. 加 AA、暗角和 gamma，让数学纹理更像可观看图像。

## 可复用技巧

- 坐标反演能快速制造流体、木纹、旋涡、地貌切片类纹理。
- 迭代里的颜色累积比最终一次调色更容易出现丰富层次。
- 用 `atan + radius` 改角度，可以把普通反演变成螺旋反演。
- 2D 纹理也能通过亮度差分获得“浮雕光照”。
- 这种 shader 很适合做材质底纹、海报背景和抽象能量图。

## 局限

- 它是 2D 坐标映射，不是流体模拟；局部运动不遵守物理连续性。
- 参数较少但高度耦合，想精确控制某个旋涡位置并不容易。
- 高频细节来自反演放大，低分辨率下容易闪烁或摩尔纹。
- 源码权利声明较严格，应作为学习案例，不应直接复制到工程资产。
