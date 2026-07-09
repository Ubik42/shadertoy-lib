# [TWITCH] Sous l'ocean

```yaml
id: wsfXDS
name: "[TWITCH] Sous l'ocean"
author: Flopine
source_url: https://www.shadertoy.com/view/wsfXDS
local_folder: assets/love-top-1000/000185-wsfXDS-_TWITCH_Sous_l_ocean
render_sample: artifacts/render-samples/wsfXDS-_TWITCH_Sous_l_ocean.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是彩色玻璃/马赛克风格的海底场景：蓝色海水、粉红地面、黄色太阳和绿色海草都由黑色线框分割成 Voronoi 彩块。整体像 stained glass，而不是真实水体。

视觉分类应以 2D Voronoi mosaic 为核心，水下主题只是构图语义。

## 代码理解

单 Image pass，无外部资源。`voro` 基于 Book of Shaders 与 IQ Voronoi lines 思路，先在邻域 cell 中找最近点，再在更大邻域计算边界线距离。`blue_grid`、`green_grid`、`red_grid`、`magenta_grid` 分别把 Voronoi 线和随机色映射到不同区域。

`ground_mask1/2`、`seaweed_mask`、`sun_mask` 定义场景形状，`ground`、`seaweed`、`sky`、`sun` 组合不同颜色网格，`framed` 输出完整画面。`moda` 用于太阳的径向重复/装饰。

## 重写简介

一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。

## 可复用技巧

- Voronoi line 不只适合噪声，也适合彩色玻璃、马赛克和地图分区。
- 复杂 2D 插画可用 mask 先分层，再给每层套不同程序纹理。
- 颜色函数按区域拆分，比一个通用 palette 更容易控制画面叙事。
- `moda`/径向重复可用于太阳、花朵、装饰纹样。

## 局限

- 代码作者自述 messy，函数分层虽清晰但参数比较手工。
- 没有真实光照/折射，水下感完全来自配色和构图。
- 黑色线框很粗，缩小显示时细节会糊成块。

## 二次复查记录

这条应放进“2D 程序插画与 Voronoi 彩窗”章节。它的核心不是水体模拟，而是 `voro` 产生的 cell border distance：第一轮找最近随机点，第二轮对邻居中心做边界距离估计，最后 `smoothstep(0.05,0.07,v.z)` 把边界变成黑色铅线，形成 stained-glass 风格。

构图是典型 mask layering。`ground_mask1/2` 用正弦边界切出两层海底，`seaweed_mask` 用几组随 y 摆动的细长 step 形状画海草，`sun_mask` 用圆形加 `moda` 径向重复做太阳装饰。每个区域再套不同颜色的 Voronoi grid：sky 用 blue，seaweed 用 green，ground 用 red/magenta，sun 用 red。

教学上应把它作为“程序纹理不只服务自然噪声，也能服务平面插画”的案例。它展示的是先用简单 mask 建立语义图层，再给图层赋不同 cellular 材质；这和 3D shader 的光照管线完全不同，但对 UI 背景、海报、直播视觉很有参考价值。

## 后续复查重点

- 标签建议：2D 插画、Voronoi lines、stained glass、mask layering、径向重复、Twitch shader。
- 可在手册里分解为 `voro lines -> colored grids -> scene masks -> framed composition`。
- 应避免归到水体/海洋技术；水下主题主要来自配色和图层语义。

## 质量审计记录

审计结论：这篇应归入 2D Voronoi stained-glass illustration / region-mask composition / Twitch livecoding style。它的“海底”是插画主题，不是水体渲染技术。

教学手册中建议按图层管线讲：`voro` 先找最近随机点，再用邻域中心估计 cell border distance；各色 `*_grid` 把这个边界距离通过 `smoothstep(0.05,0.07,v.z)` 变成黑色铅线和彩色玻璃块。场景层由 `ground_mask1/2`、`seaweed_mask`、`sun_mask` 分区，再分别套 red/magenta/green/blue grid；太阳用 `moda` 做径向重复装饰。最终 `framed` 只是把这些 2D 图层相加。

质量边界：源码未见明确许可证，无外部资源。知识库应把它放在平面程序插画章节，避免归到海洋/水面；它没有折射、散射、波浪或真实水下光照。
