# Sparks drifting

```yaml
id: MlKSWm
name: Sparks drifting
author: Sjeiti
source_url: https://www.shadertoy.com/view/MlKSWm
local_folder: assets/love-top-1000/000465-MlKSWm-Sparks_drifting
render_sample: artifacts/render-samples/MlKSWm-Sparks_drifting.png
deep_status: reviewed_visual_and_code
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

