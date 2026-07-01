# The Universe Within

```yaml
id: lscczl
name: The Universe Within
author: BigWIngs
source_url: https://www.shadertoy.com/view/lscczl
local_folder: assets/love-top-1000/000645-lscczl-The_Universe_Within
render_sample: artifacts/render-samples/lscczl-The_Universe_Within.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是黑底中的黄绿色节点网络：大量点互相连线，远近层次叠在一起，有飞行穿梭感。它像神经网络、星图、区块链图谱或意识空间的抽象视觉，不是几何场景或粒子模拟。

## 代码理解

单 Image pass，输入是 musicstream。代码的基本单位是网格 cell：`N21` 给 cell 生成稳定随机数，`GetPos` 让每个 cell 内的点围绕偏移位置缓慢摆动。`NetLayer` 会取当前 cell 和周围 8 个邻居点，画中心点到邻点的线，再额外画几条对角连接，并为节点叠加随时间脉冲的 sparkle。

`mainImage` 把屏幕坐标旋转后分成 4 个深度层。每层的 `z` 控制大小和 fade：近层变大、远层变小，形成飞入网络内部的感觉。音频 FFT 只作为竖向 glow 的强度调制，不改变网络拓扑。颜色由时间驱动，在黄绿、蓝绿之间慢慢变化。

## 重写简介

一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。

## 可复用技巧

- cell hash 生成稳定点位，比真实粒子系统更便宜。
- 只连接 3x3 邻域就能产生复杂网络感。
- 多层 scale/fade 可以模拟深度飞行，不需要 3D raymarch。
- 节点 sparkle 用高次幂脉冲，能制造偶发亮点。

## 局限

- 网络是屏幕空间程序图，不是真实图数据或物理粒子。
- 音频影响较浅，主要是亮度氛围而不是结构同步。
- 视觉语义抽象，适合作背景/音乐视觉化，不适合表达具体物体。
