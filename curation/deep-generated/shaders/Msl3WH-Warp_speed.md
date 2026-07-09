# Warp speed

```yaml
id: Msl3WH
name: Warp speed
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Msl3WH
local_folder: assets/love-top-1000/000179-Msl3WH-Warp_speed
render_sample: artifacts/render-samples/Msl3WH-Warp_speed.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高速星际穿越效果：大量白色星点和青紫色 streak 从中心向外拉伸，背景有隧道状层次和微弱旋转。它不是真实星体模拟，而是 fractal/Kali 风格的空间折叠 ray accumulation。

## 代码理解

单 Image pass，代码很短。`uv` 是以屏幕中心归一化的视线，时间驱动横向偏移和一个二维旋转矩阵。外层循环 `r < 100` 沿着 `s` 从近到远累计样本，点位置为 `init + s * vec3(uv, 0.143)`，其中 `init.z` 随时间推进并对 `p.z` 做 `mod(p.z, 2.0)`，制造穿越重复体积的感觉。

内层循环 10 次执行 Kali-style fold：`p = abs(p * 2.04) / dot(p, p) - 0.75`。每个距离样本用 `length(p*p)` 贡献到亮度 `v`，并乘以 `smoothstep(0.0, 0.5, 0.9 - s)` 控制远处衰减。颜色累积时对 RGB 加不同偏置，得到紫色和青色的 warp streak。

## 重写简介

一个极简的 warp speed shader。它沿屏幕射线采样重复空间，在每个采样点运行多次 Kali fractal fold，把折叠后的长度当作星云密度累积，再用 RGB 偏置和时间旋转制造高速穿越星场的错觉。

## 可复用技巧

- Kali fold 可以用很少代码生成高密度星云/隧道纹理。
- `p.z = mod(p.z, period)` 是制作无限前进感的简单方法。
- 外层 ray accumulation 加内层 fractal fold，适合做 space tunnel 但代码量很小。
- 颜色偏置可以直接放在累积项里，不必先生成灰度再调色。

## 局限

- 没有真实相机速度、星体尺度或物理运动模糊。
- 内层 10 次折叠乘外层 100 次采样，短代码不等于低成本。
- 视觉高度依赖固定参数 `2.04`、`0.75` 和 RGB 偏置，改动容易失去结构。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 missing musicstream、warp/fractal 技术标签、暗示的多媒体输入和 Top 技术样本；需要确认音乐槽是否实际参与。
- Pass / 状态结构：单 Image pass。时间由 `(iTime+29.)*60.0` 放大，屏幕 uv 先做横向摆动和 2D 旋转；外层 100 次沿 `s` 累积射线样本，`p.z = mod(p.z, 2.0)` 形成重复空间；每个样本内层 10 次执行 Kali-style fold `abs(p*2.04)/dot(p,p)-0.75`，将 `length(p*p)` 累计为星云/隧道亮度，再用 RGB 偏置形成青紫色速度线。
- 资源判断：没有模型、贴图或真实音频依赖。shader.json 声明了外部 musicstream ch0，但源码没有采样 `iChannel0`；当前效果完全由时间和程序折叠产生。
- 当前预览问题：本地截图可代表主要视觉结构；缺失外部音频不应阻塞预览。需要关注的是高迭代成本和参数敏感性。
- 后续排查动作：导出不同时间和不同采样数的对比；知识库拆“Kali fold space tunnel”“mod z 无限前进”“短代码高迭代成本”三个条目。

## 质量审计记录

审计结论：这篇应归入 fractal accumulation space tunnel / Kali fold warp speed，而不是音频可视化。`shader.json` 声明了 `musicstream`，但源码没有任何 `texture(iChannel0, ...)` 采样，画面完全由时间、`mod(p.z, 2.0)` 和 Kali-style fold 驱动。

教学手册中建议把它作为“短代码高密度体积错觉”的案例讲。外层 100 次沿射线推进，内层 10 次 `abs(p*2.04)/dot(p,p)-0.75` 折叠空间，亮度由 `length(p*p)` 累积；`smoothstep(0.0, 0.5, 0.9-s)` 控制远近衰减，RGB 偏置直接把灰度密度变成青紫速度线。它适合连接“无限前进感”“分形密度场”“非物理运动模糊”三个学习点。

质量边界：源码未见明确许可证；外部 musicstream 只是元数据残留，不影响本地预览。性能上虽然代码短，但每像素约 1000 次折叠，适合作为视觉技巧样本，不适合作为低成本背景模板直接套用。
