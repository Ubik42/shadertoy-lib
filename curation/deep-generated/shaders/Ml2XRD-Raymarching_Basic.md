# Raymarching Basic

```yaml
id: Ml2XRD
name: Raymarching Basic
author: gyabo
source_url: https://www.shadertoy.com/view/Ml2XRD
local_folder: assets/love-top-1000/000177-Ml2XRD-Raymarching_Basic
render_sample: artifacts/render-samples/Ml2XRD-Raymarching_Basic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是彩色抽象管线/空间结构，视角像在一个由重复圆管和波动墙面组成的隧道中穿行。颜色来自 ray 方向和距离，画面更像 raymarching 入门练习，而不是完整材质场景。

## 代码理解

单 Image pass，只有 45 行。`map` 混合了两类距离：`w1/w2` 是带正弦扰动的平面/墙体项，`s1/s2` 是 `mod` 重复后的圆形截面项，形成周期性柱/管和波状墙面。`rot` 是二维旋转。

`mainImage` 把屏幕坐标变成 ray direction，并随时间两次旋转/换轴，让相机在 `pos = vec3(0,0,time)` 中向前移动。主循环 100 步，`t += map(...) * 0.45`，命中阈值 `0.001`。颜色用 `sqrt(t*0.1)` 和 `abs(dir)` 做简单映射，并加了 `map(ip - 0.1) - tt` 形成近似边缘/法线感；alpha 写成 `1/(t^4)`。

## 重写简介

一个极简 raymarching 基础示例。它用一个 `map` 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。

## 可复用技巧

- 入门 shader 可以只保留 `map`、`rot`、march loop 三块，便于讲清 raymarching。
- `mod(p.xy, period)` 是快速生成无限重复管线的常用手段。
- 没有显式法线时，也可以用相邻 SDF 值差做一点边缘强调。
- 多次旋转和轴置换能让简单重复结构变得更有空间变化。

## 局限

- 没有真实法线、光照、阴影和材质。
- 距离函数混合不严格，`t += d*0.45` 只是保守推进。
- alpha 的 `1/t^4` 更像视觉实验，实际合成中未必有意义。
