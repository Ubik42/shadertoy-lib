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

## 简介

一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。

## 视觉理解

截图是彩色玻璃/马赛克风格的海底场景：蓝色海水、粉红地面、黄色太阳和绿色海草都由黑色线框分割成 Voronoi 彩块。整体像 stained glass，而不是真实水体。

视觉分类应以 2D Voronoi mosaic 为核心，水下主题只是构图语义。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`voro` 基于 Book of Shaders 与 IQ Voronoi lines 思路，先在邻域 cell 中找最近点，再在更大邻域计算边界线距离。`blue_grid`、`green_grid`、`red_grid`、`magenta_grid` 分别把 Voronoi 线和随机色映射到不同区域。

`ground_mask1/2`、`seaweed_mask`、`sun_mask` 定义场景形状，`ground`、`seaweed`、`sky`、`sun` 组合不同颜色网格，`framed` 输出完整画面。`moda` 用于太阳的径向重复/装饰。

### 教学拆解建议

- 标签建议：2D 插画、Voronoi lines、stained glass、mask layering、径向重复、Twitch shader。
- 可在手册里分解为 `voro lines -> colored grids -> scene masks -> framed composition`。
- 应避免归到水体/海洋技术；水下主题主要来自配色和图层语义。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。

学习要点：
- 这条是 2D Voronoi 彩窗插画，海底只是主题语义，不包含水体折射、散射或波浪技术。
- `voro` 先找最近 cell 点，再估计 cell border distance，用 `smoothstep` 生成黑色玻璃铅线。
- `ground_mask`、`seaweed_mask`、`sun_mask` 等简单形状先建立语义图层，再分别套不同颜色 grid。
- 区域级颜色函数比统一 palette 更适合程序海报，可分别控制天空、地面、海草和太阳叙事。
- `moda` 径向重复用于太阳装饰，说明空间重复也可以服务平面图案而不只用于 3D 分形。

练习方向：
- 实现一个 Voronoi line 函数，分别输出 cell id 随机色、最近点距离和边界线 mask。先确认黑色铅线来自 cell border distance，而不是简单对最近点距离做阈值。
- 用 3 到 4 个 SDF/mask 切出天空、海底、植物和太阳区域，每个 mask 都单独输出一遍。等区域边界稳定后，再给每层套不同 Voronoi 配色，建立“语义图层 -> 纹理填充”的阅读顺序。
- 把黑色铅线宽度、边缘羽化和 cell 尺度做成参数，对比 stained glass、马赛克、地图分区和儿童插画四种观感。这个练习能说明同一个 Voronoi 技术如何靠线宽和色彩策略改变风格。
- 给太阳、花朵或泡泡加入 `moda` 径向重复，先只画一个平面装饰元素，再放回整体构图。目标是把空间重复从 3D 分形思路迁移到 2D 图案设计里。
- 将同一套图层换成非海底主题，比如城市夜景、植物海报或 UI 背景，验证“mask layering + cellular texture”是通用 2D 插画方法。练习中保留原始管线，只替换区域形状和 palette。
- 做一个最终合成顺序调试：依次显示 sky、ground、seaweed、sun、frame，每层带透明叠加开关。这样可以避免初学者把所有区域颜色函数混在一起读，能更清楚地看到程序插画的组织方式。
- 增加 Voronoi 边界算法分解。分别显示最近点、第二轮边界估计、边界距离 `v.z`、黑色铅线 mask 和随机色块，让彩窗风格从算法上可解释。
- 做区域 mask 设计表。列出 sky、ground1、ground2、seaweed、sun、frame 的 SDF/step 条件、优先级和对应 grid 函数，避免图层互相覆盖时难以排查。
- 做线框尺度压力测试。缩小预览、移动端尺寸和高分辨率全屏下比较铅线宽度、羽化和 cell 尺度，记录什么时候 stained glass 会糊成色块。
- 做 palette 迁移练习。保持相同 mask 和 Voronoi 线，改成珊瑚海、夜间水族箱、直播背景、节日海报四组色彩，理解风格主题主要来自区域配色。
- 前端学习页建议按“Voronoi line / scene masks / region palette / final composition”四步展示，并明确它属于程序插画，不进入海洋物理渲染路径。

## 其他信息

### 可复用技巧

- Voronoi line 不只适合噪声，也适合彩色玻璃、马赛克和地图分区。
- 复杂 2D 插画可用 mask 先分层，再给每层套不同程序纹理。
- 颜色函数按区域拆分，比一个通用 palette 更容易控制画面叙事。
- `moda`/径向重复可用于太阳、花朵、装饰纹样。

### 局限

- 代码作者自述 messy，函数分层虽清晰但参数比较手工。
- 没有真实光照/折射，水下感完全来自配色和构图。
- 黑色线框很粗，缩小显示时细节会糊成块。

### 二次复查记录

这条应放进“2D 程序插画与 Voronoi 彩窗”章节。它的核心不是水体模拟，而是 `voro` 产生的 cell border distance：第一轮找最近随机点，第二轮对邻居中心做边界距离估计，最后 `smoothstep(0.05,0.07,v.z)` 把边界变成黑色铅线，形成 stained-glass 风格。

构图是典型 mask layering。`ground_mask1/2` 用正弦边界切出两层海底，`seaweed_mask` 用几组随 y 摆动的细长 step 形状画海草，`sun_mask` 用圆形加 `moda` 径向重复做太阳装饰。每个区域再套不同颜色的 Voronoi grid：sky 用 blue，seaweed 用 green，ground 用 red/magenta，sun 用 red。

教学上应把它作为“程序纹理不只服务自然噪声，也能服务平面插画”的案例。它展示的是先用简单 mask 建立语义图层，再给图层赋不同 cellular 材质；这和 3D shader 的光照管线完全不同，但对 UI 背景、海报、直播视觉很有参考价值。

### 质量审计记录

审计结论：这篇应归入 2D Voronoi stained-glass illustration / region-mask composition / Twitch livecoding style。它的“海底”是插画主题，不是水体渲染技术。

教学手册中建议按图层管线讲：`voro` 先找最近随机点，再用邻域中心估计 cell border distance；各色 `*_grid` 把这个边界距离通过 `smoothstep(0.05,0.07,v.z)` 变成黑色铅线和彩色玻璃块。场景层由 `ground_mask1/2`、`seaweed_mask`、`sun_mask` 分区，再分别套 red/magenta/green/blue grid；太阳用 `moda` 做径向重复装饰。最终 `framed` 只是把这些 2D 图层相加。

质量边界：源码未见明确许可证，无外部资源。知识库应把它放在平面程序插画章节，避免归到海洋/水面；它没有折射、散射、波浪或真实水下光照。
