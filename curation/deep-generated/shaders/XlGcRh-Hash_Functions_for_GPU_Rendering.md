# Hash Functions for GPU Rendering

```yaml
id: XlGcRh
name: Hash Functions for GPU Rendering
author: markjarzynski
source_url: https://www.shadertoy.com/view/XlGcRh
local_folder: assets/love-top-1000/000260-XlGcRh-Hash_Functions_for_GPU_Rendering
render_sample: artifacts/render-samples/XlGcRh-Hash_Functions_for_GPU_Rendering.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 8x4 左右的彩色噪声/bitplane 面板，每格显示一种随机位分布或 hash 输出。彩色点非常密，黑色网格把各个区域隔开。它更像论文配套可视化工具，而不是艺术画面。

## 代码理解

Common 文件实现和列出大量 GPU hash/RNG：`hashwithoutsine*`、`pcg3d/pcg4d`、TEA、xorshift、wang、xxhash 等。当前输出函数可以在这些候选 hash 之间切换；截图显示的是把 hash 的位或颜色直接铺到屏幕上。

Image pass 的 `mainImage` 把屏幕分成 8x4 区域，`bit = uint(8.0*uv.x) + 8u*uint(4.0*uv.y)` 用来选择要看的 bitplane。启用 `BITPLANE` 时输出某一位的 0/1，启用 `COLOR` 时把三通道 hash 映射成 RGB；`GRID` 则叠加黑色分隔线。它的价值在于比较 hash 的空间相关性和低位质量。

## 重写简介

一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。

## 可复用技巧

- 随机函数评估不能只看数值范围，也要可视化低位 bitplane。
- 8x4 网格展示 32 位输出能快速暴露坏 hash 的结构性条纹。
- PCG/xxhash/TEA 等可作为 GPU 端随机种子的候选库。
- shader 教程类条目应记录论文/链接来源，方便后续追溯。

## 局限

- 它是比较/教学工具，不是直接生成某种视觉效果的艺术 shader。
- 具体显示哪个 hash 取决于源码里的返回语句和宏配置。
- 若用于生产，需要结合性能、维度需求和目标平台整型支持再选择函数。

## 二次复查记录

Hash Functions for GPU Rendering 应归入“程序随机性基础设施”，而不是视觉主题 shader。它的画面是 8x4 bitplane 可视化面板：每个格子显示 32 位 hash 输出里的某一位，低位、相邻位、空间相关性会直接表现成条纹、棋盘、重复块或彩色偏差。教学意义在于让学习者明白，shader 里的随机函数不是“看起来随机就行”，低位质量和输入维度会显著影响噪声、采样、抖动、粒子和路径追踪。

Common 文件是一个 GPU hash/RNG 小型资料库，列出了 bbs、CityHash、Hash without Sine、Hybrid Taus、IGN、IQ integer hash、LCG、MD5GPU、Murmur3、PCG、TEA、Wang、Xorshift、xxHash 等实现。Image pass 通过 `hash(vec2 s)` 手动切换候选函数，当前默认返回 `pcg3d(u.xyz)`；`uvec4 u = uvec4(s, uint(s.x)^uint(s.y), uint(s.x)+uint(s.y))` 也说明作者在演示二维屏幕输入如何扩展成三维/四维 seed。

可视化结构很值得单独教学。`BITPLANE` 模式下，屏幕坐标被 `mod` 到每个小面板内部，`bit = uint(8.0*uv.x) + 8u*uint(4.0*uv.y)` 选择当前要看的位；`COLOR` 模式把三个 uint 通道直接变成 RGB；`GRID` 只是为了读图方便加分隔线。这个工具最适合做“坏随机函数诊断”：同一个 hash 若低位有规律，bitplane 会比普通灰度噪声更快暴露问题。

复用时不要把整份 Common 盲目搬进项目。应先确定输入维度、是否需要整数、是否可接受 uint 操作、目标平台 WebGL/GLSL ES 支持情况，再选择 PCG/xxHash/Hash without Sine 等少数函数。教学手册里可以把它作为所有噪声、蓝噪声、随机采样章节的前置参考。

## 后续复查重点

- 教学书中建立“hash/RNG 选择指南”：维度、速度、低位质量、平台支持。
- 和 Hash without Sine、Blue Noise、stochastic sampling 条目交叉引用。
- 前端标签建议补 hash-reference、bitplane-visualization、gpu-rng-foundation。

## 质量审计记录

审计结论：这篇应作为全书的 GPU 随机性参考工具，而不是视觉效果案例。截图里的 8x4 彩色噪声面板是 bitplane 诊断界面，用来暴露 hash 输出中低位、相邻位和空间相关性的质量问题。

教学手册里建议把它放在噪声、采样、粒子、路径追踪之前：先解释为什么 shader 中的随机数通常来自确定性 hash，再用 `BITPLANE`、`COLOR`、`GRID` 说明如何肉眼检查随机函数。Common 文件里的 PCG、TEA、Wang、xxHash、Murmur、Hash without Sine 等实现应作为候选表，不应让学习者一次性全部搬进项目。

质量边界：当前 Image 默认返回 `pcg3d(u.xyz)`，所以截图只代表某个被选中的 hash，而不是全部函数的优劣结论。前端知识库应把它标成 reference/foundation，并在教学书里产出一张“输入维度、uint 支持、速度、低位质量、用途”的选择表。
