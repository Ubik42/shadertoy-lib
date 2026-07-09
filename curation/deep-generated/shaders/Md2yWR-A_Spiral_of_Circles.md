# A Spiral of Circles

```yaml
id: Md2yWR
name: A Spiral of Circles
author: knarkowicz
source_url: https://www.shadertoy.com/view/Md2yWR
local_folder: assets/love-top-1000/000155-Md2yWR-A_Spiral_of_Circles
render_sample: artifacts/render-samples/Md2yWR-A_Spiral_of_Circles.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深绿黑背景上由白色圆点组成的螺旋环。圆点沿圆形路径排列，部分点有橙/蓝色轻微色差，整体像 Dave Whyte 风格的极简 GIF。

## 代码理解

单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 `iCircle=1..63`。每个圆的归一化序号 `circleN` 与时间相加后取 `t=fract(circleN+iTime*.2)`，控制圆点在生命周期内从外到内或从内到外变化。

圆心位置由两个参数决定：`offset=-180-330*t` 给出沿局部 x 方向的距离，`angle=fract(iCircle/16 + iTime*.01 + circleN/8)` 给出旋转角。把当前像素 `p` 旋转到该圆的局部坐标后平移 `-offset`，再计算 `length(p2)-radius`。`radius` 使用 `mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))`，让圆在生命周期中间变大、两端缩小。

循环中保留所有圆的最小 SDF，同时记录命中最近圆的 `dirX=p2.x/radius`。颜色方面，背景是深色 `colorA`，圆是白色 `colorB`；边缘附近根据 `dirX` 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。

## 重写简介

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

## 可复用技巧

- 多圆点图案可用单循环取 min SDF，不需要数组或纹理。
- `fract(indexOffset + time)` 很适合做每个元素错相生命周期。
- 记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。
- 极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

## 局限

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。

## 二次复查记录

这条应放进“极简 2D 动画：错相生命周期、圆 SDF 与局部方向色差”章节。它的结构非常适合入门：固定循环 63 个圆，用 `circleN=iCircle/(16*4-1)` 给每个元素分配相位，再用 `t=fract(circleN+iTime*.2)` 做生命周期。

圆的位置由两个量决定：`offset=-180-330*t` 给径向距离，`angle=fract(iCircle/16+iTime*.01+circleN/8)` 给旋转角。把像素旋回局部坐标后计算 `length(p2)-radius`，并取所有圆的最小 SDF，得到不需要数组、不需要粒子状态的螺旋圆点动画。

颜色上的小技巧是记录最近圆的 `dirX=p2.x/radius`，边缘附近按局部 x 正负混入橙色或蓝色，形成轻微 chromatic aberration。手册中应把它当成时间函数和构图案例，而不是粒子系统或物理轨迹。

## 后续复查重点

- 标签建议：2D SDF animation、spiral circles、phase offset、chromatic edge、minimal GIF style。
- 手册中建议展示 `index -> phase -> offset/angle/radius` 三个时间函数。
- 可和 KITTIES 对比：两者都是 2D 阵列/动画，本条极简几何，KITTIES 是参数化角色。

## 质量审计记录

审计结论：这是一个极简 2D SDF 动画案例，源码没有明确统一许可证。它的学习价值在错相生命周期、极坐标构图和局部方向色差，而不是粒子系统或物理轨迹。

教学拆解应按 `index -> phase -> offset/angle/radius` 讲：圆的编号先映射到相位，`fract` 形成循环生命周期，offset 控制径向移动，angle 控制螺旋角，radius 让圆在生命周期中段变大。循环取所有圆的最小 SDF 即可完成图案，不需要数组或状态缓存。

质量边界：分辨率/尺度参数硬编码，参考 GIF 风格明显；可复用的是时间函数和构图方法。手册中应将它作为 2D shaping 入门练习。
