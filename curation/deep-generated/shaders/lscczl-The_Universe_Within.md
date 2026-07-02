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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、missing musicstream、抽象网络飞行和音频响应；需要明确音频只调制 glow，不改变网络拓扑。
- Pass / 状态结构：单 Image pass。`N21` 给 cell 生成稳定随机，`GetPos` 让 3x3 邻域节点随时间摆动，`NetLayer` 绘制中心节点到邻居和对角节点的线段，并对节点 sparkle 做高次脉冲。主函数把坐标旋转后分成 4 个 depth layer，用 `z` 控制 size/fade 和鼠标 parallax；最后从 musicstream ch0 的 FFT 取一个低频值，叠加竖向 glow。
- 资源判断：没有模型或贴图资源；外部 musicstream 真实参与亮度气氛。如果没有真实音频，本地 synthetic fallback 只能近似亮度变化，不能还原原曲旁白/节奏氛围。
- 当前预览问题：静帧可以复核网络拓扑和多层飞行，但不能覆盖鼠标 parallax 和音频 glow 的动态。
- 后续排查动作：导出无音频、synthetic FFT、真实音频三组亮度对比；知识库拆“cell hash 程序网络”“多层 2D parallax flythrough”“单频 FFT 氛围增强”三个条目。
