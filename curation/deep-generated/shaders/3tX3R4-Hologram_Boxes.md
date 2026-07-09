# Hologram Boxes

```yaml
id: 3tX3R4
name: Hologram Boxes
author: kaneta
source_url: https://www.shadertoy.com/view/3tX3R4
local_folder: assets/love-top-1000/000206-3tX3R4-Hologram_Boxes
render_sample: artifacts/render-samples/3tX3R4-Hologram_Boxes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景中的蓝色全息装置：一个从上方投下来的光锥照亮圆形区域，区域里有大量细小竖直方块/柱子，像城市沙盘、音频频谱或者科幻投影。画面重点不是物体细节，而是蓝色体积光和高度跳动带来的“全息扫描”感。

## 代码理解

场景是单 pass raymarch。`map` 把 xz 平面重复成 0.2 的网格，每个格子里放一个很窄的竖直 box，高度由 `animHeight` 控制。`animHeight` 使用 fbm、时间相位和 7 秒左右的循环，把每个格子的高度做成不完全同步的起伏。

渲染分成两层：第一层 raymarch 到 box 表面，根据高度和圆形边界给蓝色发光材质；第二层沿相机射线做 60 次体积采样，把采样点投影到上方光源平面，使用该位置的 `animHeight` 累积光锥亮度。最后用 ACES/gamma 类处理压住高光，让中心区域非常亮但仍然有层次。

## 重写简介

一个全息沙盘式 raymarch 场景。它在圆形区域内重复生成大量细小竖直方块，用噪声动画控制高度，再沿视线累积蓝色体积光，形成像投影灯束扫过微型建筑群的科幻效果。

## 可复用技巧

- 低成本“全息城市”可以用平面网格中的窄 box 阵列实现，复杂度主要来自高度函数。
- 体积光不必真的散射，可沿视线采样并查询同一个高度场来制造光柱存在感。
- 圆形边界和高度四次方亮度可以把简单几何变成更强的舞台式视觉。

## 局限

- 几何本身很抽象，主要依赖光效成立。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应放在“全息体积光 / 网格高度场”的教学小节。几何部分非常克制：`map` 只在半径 5 的圆内重复 0.2 网格，每格放一个 `vec3(0.03,height,0.03)` 的窄 box，高度由 `animHeight(id*0.2)` 控制。它像一个程序频谱/城市沙盘，而不是具体建筑模型。

`animHeight` 是节奏核心。7 秒循环里分阶段改变高度 scale、旋转采样坐标、整体淡出，并叠加脉冲项 `pls`。因此柱阵不是随机乱跳，而是有“投影装置启动、旋转、升起、收束”的时间结构。教学中可以强调：简单几何只要有良好的时间分段，也能有科幻仪式感。

第二层 60 步体积采样是视觉成立的关键。shader 沿相机 ray 前进，把采样点投影回顶部光源平面，再查询同一个 `animHeight` 来决定光锥亮度。也就是说，体积光和地面柱阵共享高度场，光束看起来像真的被下方结构调制。

## 后续复查重点

- 标签建议：全息投影、网格 box 阵列、动画高度场、体积光锥、ACES tone mapping、科幻 UI。
- 教学中应把实体 box raymarch 与光锥采样分成两层。
- 可与音频频谱柱、城市沙盘、projection mapping 和 volumetric beam 案例互相链接。

## 质量审计记录

审计结论：这篇应归入 hologram heightfield columns / shared field volumetric beam / sci-fi projection vignette。它的几何很简单，真正教学价值在“同一个动画高度场同时驱动实体柱阵和体积光”。

教学手册中建议分两层讲：实体层中 `map` 只在半径 5 的圆形区域内按 0.2 网格重复，给每格放 `vec3(0.03,height,0.03)` 的细竖 box，`height = animHeight(id*0.2)*0.5`；动画层 `animHeight` 用 7 秒循环分段改变噪声 scale、旋转坐标、整体高度和淡出，并叠加 pulse，让柱阵有投影装置启动/旋转/收束的节奏。体积层沿相机射线做 60 次采样，把采样点投影回顶部光源平面，再查询同一 `animHeight` 来累积蓝色光锥亮度，最后用 ACES/gamma 压住高光。

质量边界：源码未见明确许可证。它不是真实 volumetric scattering，也不是具体城市模型；学习书中应作为低成本全息舞台、频谱柱和 projection mapping 的构图案例。
