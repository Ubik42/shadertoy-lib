# Blue Red Shiny 2

```yaml
id: 7cjGRR
name: Blue Red Shiny 2
author: diatribes
source_url: https://www.shadertoy.com/view/7cjGRR
local_folder: assets/love-top-1000/000153-7cjGRR-Blue_Red_Shiny_2
render_sample: artifacts/render-samples/7cjGRR-Blue_Red_Shiny_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝紫色金属隧道里缠绕的红蓝发光轨迹。画面中心有亮白高光，周围是重复盒状结构和反射造成的霓虹拖影。

## 代码理解

单 Image pass。`P(z)` 定义沿 z 方向前进的相机路径和隧道中心线，x/y 由多组 cos 组成。`map` 同时评估三类结构：`boxen` 生成周期盒状背景，`tun` 限制出隧道墙面，两条 `sin(p.z)` 变化的红/蓝曲线作为发光电缆。全局 `lights` 在距离红蓝线很近时累加强光。

主循环 march 100 步，按 `map(p)*.8` 前进，并把 `lights + 1/max(s,.01)` 加到输出中，形成强烈体积发光感。命中后用四面体差分算 normal，再按 `dot(n,-D)` 做视线方向漫反射。随后再沿反射方向 march 50 步，把第二轮发光叠回原色，制造高反射金属隧道效果。

最终用 `tanh` 和随距离增长的指数颜色权重压缩超高亮度，红通道和蓝通道被拉开，形成标题里的 blue/red shiny。

## 重写简介

一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成强烈红蓝高光。

## 可复用技巧

- 沿 z 定义路径函数 `P(z)`，相机和场景中心可共享同一轨迹。
- 在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。
- 反射方向再 march 一次，能用很少代码增加金属隧道质感。

## 局限

- `lights` 是全局副作用，法线采样和反射 march 会重复改写，扩展时要小心。
- 亮度主要靠经验公式和 `tanh`，不具备物理能量守恒。
- 隧道结构是视觉幻觉式的重复场，几何尺度和曝光绑定很紧。
