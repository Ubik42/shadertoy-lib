# Sparks drifting

```yaml
id: MlKSWm
name: Sparks drifting
author: Sjeiti
source_url: https://www.shadertoy.com/view/MlKSWm
local_folder: assets/love-top-1000/000465-MlKSWm-Sparks_drifting
render_sample: artifacts/render-samples/MlKSWm-Sparks_drifting.png
deep_status: reviewed_visual_and_code_noise_field_pseudo_particle_sparks_quality
```

## 视觉判断

截图底部是一条明亮火线，上方有少量橙红火舌、上升烟雾和漂浮火星。整体构图很克制：大部分画面是黑和灰烟，亮点集中在底部与少量飞散粒子。

它看起来像粒子系统，但实现上更偏程序噪声场，不需要真实粒子数组。

## 代码理解

单 Image pass。前半段包含 Ashima simplex noise，后面定义 `prng`、`noiseStack` 和 `noiseStackUV`。主函数按屏幕高度算 `ypartClipped`，让底部燃料强、上方衰减；再构造随时间上升的 `flow` 和 `timing`，让噪声向上漂。

火焰主体来自多层 simplex noise：先用 `noiseStackUV` 生成位移，再采样另一个噪声坐标得到 `noise`，通过高度衰减和横向燃料函数形成火舌。火星和烟感来自同一套空间坐标/噪声分布的阈值化与颜色映射，而不是独立对象。

## 重写简介

一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。

## 可复用技巧

- 火焰/烟雾可以用高度衰减 + 上升噪声流完成，不一定需要模拟粒子。
- `noiseStackUV` 先生成二维位移，再采样主体噪声，能让火焰不显得球形或网格化。
- 用横向 `xfuel` 控制中心燃料，可以自然得到中间亮、两侧弱的火线。

## 局限

- 本地截图火星数量较少，可能需要更长时间或不同时间点才能看到更丰富漂浮效果。
- 没有真实流体反馈，烟雾只是噪声动画。
- 代码前半是通用 simplex noise，理解时要跳到后半主逻辑。

## 二次复查记录

这篇的重点是“没有粒子数组的粒子感”。火焰主体用屏幕坐标建立燃料场：`xfuel` 让中间燃料强、两侧弱，`ypartClipped` 和 `ypartClippedFalloff` 控制火焰高度衰减，`flow` 在底部给出向上和向中心的流动趋势。`noiseStackUV` 先生成二维位移，再拿位移后的坐标采样 3D simplex noise，这让火舌像被气流扭曲，而不是普通噪声块。

火星部分更有教学价值。作者把屏幕空间按 `sparkGridSize` 切成格子，用 `floor(sparkCoord/sparkGridSize)` 得到稳定的格子索引，再用 `prng(gridIndex)` 生成每个格子的随机寿命、大小和旋转角。格子坐标又被上升速度、噪声位移和交错行偏移扰动，所以看起来像漂浮火星，而不是整齐棋盘。每个火星仍然只是格子内的径向渐变，没有任何跨帧状态。

烟、火、火星共用同一套上升时间和空间流场，这是它比普通“噪声火焰”更完整的地方。教学手册中可以把它拆成三层：高度燃料场决定火焰，噪声位移决定火舌，网格伪随机决定火星。它说明很多粒子效果可以先用空间哈希做“可重复的伪粒子”，只有需要碰撞或真实生命周期时才引入状态 buffer。

## 质量审计记录

这篇应归到“程序火焰 / 空间哈希伪粒子 / 无状态粒子感”。本地样张里底部火线、上升烟和少量火星都成立，但它没有真正的粒子数组、粒子生命周期 buffer 或流体反馈。它的价值在于说明：很多火星漂浮效果可以先用屏幕格子和 hash 伪造，只有需要碰撞、轨迹记忆或交互时才升级到状态模拟。

源码前半是 Ashima simplex noise，标注 MIT；主逻辑从 `prng`、`noiseStack`、`noiseStackUV` 和 `mainImage` 开始。火焰主体用 `xfuel`、`ypartClipped` 和 `ypartClippedFalloff` 建立燃料与高度衰减，再用上升 `flow`、`timing` 和多层 simplex noise 扭出火舌。烟雾是同一坐标场里的灰度噪声，火星则按 `sparkGridSize` 分格，使用 `floor(sparkCoord/sparkGridSize)` 和 `prng(sparkGridIndex)` 得到稳定随机点。

教学书里可以把它作为“粒子系统之前的一课”：先建立空间场，再用 hash 让每个格子拥有可重复的随机属性，最后用局部径向渐变画火星。这样能帮助学习者理解为什么 shader 里经常用空间哈希替代真实对象列表。
