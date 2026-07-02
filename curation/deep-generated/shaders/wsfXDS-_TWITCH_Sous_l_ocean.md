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
