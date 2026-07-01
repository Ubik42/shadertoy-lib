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

