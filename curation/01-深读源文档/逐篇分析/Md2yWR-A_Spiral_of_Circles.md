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

## 简介

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

## 视觉理解

截图是深绿黑背景上由白色圆点组成的螺旋环。圆点沿圆形路径排列，部分点有橙/蓝色轻微色差，整体像 Dave Whyte 风格的极简 GIF。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 `iCircle=1..63`。每个圆的归一化序号 `circleN` 与时间相加后取 `t=fract(circleN+iTime*.2)`，控制圆点在生命周期内从外到内或从内到外变化。

圆心位置由两个参数决定：`offset=-180-330*t` 给出沿局部 x 方向的距离，`angle=fract(iCircle/16 + iTime*.01 + circleN/8)` 给出旋转角。把当前像素 `p` 旋转到该圆的局部坐标后平移 `-offset`，再计算 `length(p2)-radius`。`radius` 使用 `mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))`，让圆在生命周期中间变大、两端缩小。

循环中保留所有圆的最小 SDF，同时记录命中最近圆的 `dirX=p2.x/radius`。颜色方面，背景是深色 `colorA`，圆是白色 `colorB`；边缘附近根据 `dirX` 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。

### 教学拆解建议

- 标签建议：2D SDF animation、spiral circles、phase offset、chromatic edge、minimal GIF style。
- 手册中建议展示 `index -> phase -> offset/angle/radius` 三个时间函数。
- 可和 KITTIES 对比：两者都是 2D 阵列/动画，本条极简几何，KITTIES 是参数化角色。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。

学习说明：

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

学习要点：
- 多圆点图案可用单循环取 min SDF，不需要数组或纹理。
- fract(indexOffset + time) 很适合做每个元素错相生命周期。
- 记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。
- 极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

练习方向：
- 第一阶段先画单个 2D 圆 SDF。输出距离、边缘 mask、填充 mask 和抗锯齿边界，确认最小图元稳定后再进入多圆循环。
- 第二阶段用循环取 `min` 合成 63 个圆。每个圆根据 index 计算位置和半径，同时输出最近圆 index、最近距离和第二近距离；理解多圆点图案可以是 stateless SDF 阵列，不需要数组状态或粒子 buffer。
- 第三阶段加入错相生命周期。用 `fract(indexOffset + time)` 给每个圆分配 phase，分别可视化 phase、radius、offset 和 angle；观察动画来自 index 排序后的时间偏移，而不是历史轨迹缓存。
- 第四阶段拆螺旋构图。分别固定 offset、固定 angle、固定 radius，再逐项恢复 `offset=-180-330*t`、旋转角和半径衰减；看清径向移动、旋转速度和生命周期曲线如何共同形成螺旋。
- 第五阶段加入局部方向色差。记录最近圆的局部 `dirX`，只在边缘附近混入橙/蓝色差；比较全局染色、边缘染色、方向性色差三种做法，学习如何用最近 primitive 局部坐标做轻量材质。
- 第六阶段做四种变体。参数化圆数量、缩放、生命周期曲线、旋转方向和 min 合成顺序，生成慢速、快速、内收、外放四种极简 GIF 版本；每个版本只改时间函数和构图参数。
- 第七阶段加入 debug overlay。显示当前圆数量、phase 波形、圆心轨迹和最近 index 色，帮助学习者确认这个效果不是物理粒子系统。
- 最后把它定位为 2D SDF 阵列时间函数练习：核心是 phase 编排、极坐标构图和局部方向着色，不需要速度场、反馈 buffer 或复杂光照。

### 学习拆解与前端展示补充

- 这篇应作为 2D SDF 阵列时间函数入门。前端要把单圆距离、63 圆 min 合成、最近圆 index、phase、offset、angle、radius 分开显示。
- 时间函数是核心：`index -> phase -> offset/angle/radius` 的链路要做成曲线图。用户能看到螺旋动画来自错相生命周期，而不是粒子状态或反馈缓存。
- 局部方向色差值得单独展示：最近圆的局部 `dirX`、边缘 mask、橙/蓝色差和最终圆点。这样能说明记录最近 primitive 的局部坐标可以服务材质。
- 它适合做极简 GIF 风格 preset。前端可以提供圆数量、生命周期曲线、旋转方向、内收/外放、缩放和色差强度参数，生成几种变体。
- 前端展示建议：做成“Spiral of Circles 时间函数实验台”，包含单圆/多圆 SDF、phase 曲线、圆心轨迹、最近 index 色、局部方向色差、变体 preset 和非粒子系统边界说明。

## 其他信息

### 可复用技巧

- 多圆点图案可用单循环取 min SDF，不需要数组或纹理。
- `fract(indexOffset + time)` 很适合做每个元素错相生命周期。
- 记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。
- 极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

### 局限

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。

### 二次复查记录

这条应放进“极简 2D 动画：错相生命周期、圆 SDF 与局部方向色差”章节。它的结构非常适合入门：固定循环 63 个圆，用 `circleN=iCircle/(16*4-1)` 给每个元素分配相位，再用 `t=fract(circleN+iTime*.2)` 做生命周期。

圆的位置由两个量决定：`offset=-180-330*t` 给径向距离，`angle=fract(iCircle/16+iTime*.01+circleN/8)` 给旋转角。把像素旋回局部坐标后计算 `length(p2)-radius`，并取所有圆的最小 SDF，得到不需要数组、不需要粒子状态的螺旋圆点动画。

颜色上的小技巧是记录最近圆的 `dirX=p2.x/radius`，边缘附近按局部 x 正负混入橙色或蓝色，形成轻微 chromatic aberration。手册中应把它当成时间函数和构图案例，而不是粒子系统或物理轨迹。

### 质量审计记录

审计结论：这是一个极简 2D SDF 动画案例，源码没有明确统一许可证。它的学习价值在错相生命周期、极坐标构图和局部方向色差，而不是粒子系统或物理轨迹。

教学拆解应按 `index -> phase -> offset/angle/radius` 讲：圆的编号先映射到相位，`fract` 形成循环生命周期，offset 控制径向移动，angle 控制螺旋角，radius 让圆在生命周期中段变大。循环取所有圆的最小 SDF 即可完成图案，不需要数组或状态缓存。

质量边界：分辨率/尺度参数硬编码，参考 GIF 风格明显；可复用的是时间函数和构图方法。手册中应将它作为 2D shaping 入门练习。
