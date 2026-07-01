# Interactive Shoal of fish

```yaml
id: ldd3DB
name: Interactive Shoal of fish
author: iapafoto
source_url: https://www.shadertoy.com/view/ldd3DB
local_folder: assets/love-top-1000/000272-ldd3DB-Interactive_Shoal_of_fish
render_sample: artifacts/render-samples/ldd3DB-Interactive_Shoal_of_fish.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝色背景上的一小群白色鱼，鱼群集中在画面中央附近，形体非常简化，像二维剪影。它的重点明显不在写实水体，而在“鱼群会互相影响、会被鼠标驱赶”的交互行为。

## 代码理解

Common 里定义基础常量，Buffer A 保存每条鱼的位置和速度。每个鱼对应一格或一行纹理数据，`Fish(i)` 从缓冲读取状态。更新时先处理鼠标排斥力，再遍历其他鱼，根据距离做近距离避让、方向调整或聚合倾向，最后写回新的位置/速度。

Image pass 负责绘制。`sdFish(i,p,a)` 用一个简单二维距离场画鱼体，`mainImage` 遍历全部鱼，把每条鱼按其位置和朝向叠到画面上。它是典型的“Buffer 保存 agent 状态，Image 只负责可视化”的多 pass 小型群体系统。

## 重写简介

一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。

## 可复用技巧

- 多 agent 状态可以直接存进缓冲纹理，每个像素/texel 对应一个个体。
- 鱼群、鸟群、粒子群都可从“避让 + 对齐 + 聚合”规则开始。
- 行为模拟和绘制拆分后，视觉形状可以随时替换。
- 鼠标力场是测试群体交互最简单有效的入口。

## 局限

- 鱼形和背景非常简化，不表现真实水体或生物细节。
- 个体数量受循环和缓冲布局限制，规模不宜过大。
- 当前规则偏示范性质，不是完整 boids 物理实现。

