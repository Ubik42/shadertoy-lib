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

## 二次复查记录

这个 shader 是理解“每个 texel 一个 agent”的最小清晰案例。Buffer A 只用一行纹理保存鱼群状态：每条鱼的 `xy` 是位置，`zw` 是速度，`Fish(i)` 直接从第 i 个 texel 读取状态。这样 agent 系统不需要数组对象或 SSBO，也能在 Shadertoy 的普通 buffer 里持续更新。

行为更新由几类力相加：边界用 `1/abs(pos)` 形式把鱼推回画面内；鼠标位置产生强排斥力，按住鼠标时鱼群会被驱赶；遍历其他鱼时，根据距离函数产生吸引/排斥混合力，近处避免重叠，远处维持聚集；最后加速度和速度分别按 `MAX_ACC`、`MAX_VEL` 限幅。它不是标准 boids 的三项显式“分离、对齐、聚合”，但效果上完成了局部交互群体。

Image pass 完全不参与行为，只把 agent 状态解释成鱼形。`sdFish` 用旋转后的二维距离场生成鱼体和尾部，并用 `cos(i+9*iTime)` 做轻微摆动；朝向来自速度 `atan(fish.w, fish.z)`。背景 halo 则根据速度长度从蓝到红混色，给运动状态一个可视化反馈。

迁移时可以把它作为粒子/群体系统模板：状态 buffer 保存位置速度，更新 pass 负责力和积分，渲染 pass 负责形状。要扩展到更大群体，需要空间划分或邻域加速；要提高生物可信度，需要显式对齐项、视野角、随机目标和避障，而不是每条鱼全局遍历所有其他鱼。
