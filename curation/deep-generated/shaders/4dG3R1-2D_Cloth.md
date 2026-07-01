# 2D Cloth

```yaml
id: 4dG3R1
name: 2D Cloth
author: iq
source_url: https://www.shadertoy.com/view/4dG3R1
local_folder: assets/love-top-1000/000200-4dG3R1-2D_Cloth
render_sample: artifacts/render-samples/4dG3R1-2D_Cloth.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是黑色背景上的 10x10 质点布料网格。每个节点是彩色圆点，节点之间有蓝色结构线和对角线，整体像被固定在顶部、向下受重力拉扯的弹性网。它是一个非常小但完整的实时物理示例。

## 代码理解

这个 shader 明确使用 MIT License。Buffer A 保存模拟状态，只使用纹理左上角 10x10 像素。每个像素的 RGBA 分别是当前粒子位置 `xy` 和上一帧位置 `zw`。初始化时把粒子放成规则网格，并给上一帧位置一点随机偏移。

运动使用 Verlet 思路：先把重力以 `iTimeDelta^2` 加到当前位置，再做屏幕边界碰撞，然后用 `solveContrainsts` 对上下左右结构弹簧和四个对角弹簧做距离修正。顶部一行 `id.y > 8` 被固定，最后用 `np = 2*p.xy - p.zw` 产生惯性并更新上一帧位置。Image pass 读取 10x10 粒子，使用 `sdSegment` 画结构线和对角线，再画带彩色条纹的节点圆。

## 重写简介

一个极简 2D Verlet 布料模拟。它把 10x10 个粒子的当前位置和上一帧位置存在 buffer 像素中，通过重力、边界碰撞、结构/对角约束和顶部固定点形成下垂网格，再用距离场线段与圆点把弹簧网络渲染出来。

## 可复用技巧

- 小规模物理模拟可以直接把每个粒子绑定到一个 buffer 像素。
- Verlet 只需要当前和上一帧位置，适合在 fragment shader 中实现。
- 结构弹簧加对角弹簧能显著增强布料抗剪切稳定性。

## 局限

- 规模只有 10x10，主要是教学示例，不是高分辨率布料方案。
- MIT 允许复用，但需要保留版权与许可声明。
