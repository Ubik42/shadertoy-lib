# Dusty nebula 4

```yaml
id: MsVXWW
name: Dusty nebula 4
author: Duke
source_url: https://www.shadertoy.com/view/MsVXWW
local_folder: assets/love-top-1000/000265-MsVXWW-Dusty_nebula_4
render_sample: artifacts/render-samples/MsVXWW-Dusty_nebula_4.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一团橙黄色星云，中心亮得接近恒星爆发，周围有红褐色尘埃云和黑色裂隙状丝状结构，背景散布细小星点。整体像天文照片中的发光气体云，而不是普通烟雾。

## 代码理解

`SpiralNoiseC` 是主要噪声来源：它反复叠加旋转后的 sin/cos 波，并用 `abs` 做 ridged look，能产生丝状、螺旋状的尘埃纹理。`NebulaNoise` 把中尺度 spiral noise、大尺度扰动和 3D spiral noise 组合成密度场，`map` 返回当前点的云体密度。

主函数先用 `RaySphereIntersect` 限定星云体积，再沿射线做体积采样。`computeColor` 根据密度和半径混合中心高亮色与边缘暗尘埃色，背景星点和 filmic tonemap 负责宇宙环境与曝光控制。键盘 1/2/3 还能改变缩放距离。

## 重写简介

一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。

## 可复用技巧

- 星云丝状结构可以由旋转 sin/cos 噪声叠加得到，不一定要昂贵 hash noise。
- 用球体相交限制体积采样范围，能减少无效步进。
- 密度和半径共同决定颜色，可以形成中心亮、边缘暗的宇宙云团。
- 背景星点很小，但能显著增强尺度感。

## 局限

- 源码标注 CC BY-NC-SA 3.0，后续公开使用需要遵守非商业/相同方式共享。
- 它是艺术化星云，不是物理天体模拟。
- 体积步进和高亮 tonemap 参数强相关，换色调容易过曝或变灰。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique、interaction-audit 和 preview-capability-gap；需要记录 Dusty nebula 系列的核心 spiral-noise 体积方法和键盘缩放边界。
- Pass / 状态结构：单 Image pass，输入一张 texture 和 keyboard。没有 buffer、模型、视频、musicstream、sound 或 volume。
- 核心算法：`SpiralNoiseC()` 通过旋转 sin/cos、`abs` 和多尺度叠加产生 ridged filament；`NebulaNoise()` 把中尺度和大尺度 spiral noise 混合成密度；`RaySphereIntersect()` 限定球形体积；主循环采样 `map()`，用 `computeColor(density,radius)` 混合中心亮区、红橙尘埃和暗裂隙，再通过 Hable filmic curve 控曝光。键盘 1/2/3 调整视距/缩放。
- 资源判断：texture 主要作为噪声种子，主体为程序体积星云；keyboard 只影响观察距离。无真实天文或模型资产。
- 当前预览问题：默认截图不能覆盖键盘缩放和不同曝光/密度调参；授权标注为 CC BY-NC-SA 3.0，复用要保留限制。
- 知识库用途：适合作为“spiral noise nebula filaments”“sphere-bounded volume march”“density/radius color mapping”“Dusty nebula 系列源头”的案例。

## 质量审计记录

审计结论：这篇应放在体积星云/spiral noise 密度场章节。截图中的橙黄中心、红褐尘埃、黑色丝状裂隙和星点背景，与 `SpiralNoiseC`、`NebulaNoise`、球体相交限制、体积累积和 `computeColor(density,radius)` 的设计一致。

教学重点是 spiral noise 如何替代昂贵随机噪声生成丝状星云。`SpiralNoiseC` 反复叠加旋转后的 sin/cos，并用 `abs` 得到 ridged filament；`RaySphereIntersect` 限定采样区间，主循环在密度阈值内累计 alpha 和颜色，同时把中心点光叠到云体中。键盘 1/2/3 只改变观察距离，不改变主体算法。

质量边界：许可为 CC BY-NC-SA 3.0；它是艺术化天文照片感，不是物理星云模拟。复用时最容易出问题的是曝光、密度步长和色板，建议在教学书中把它和参与介质散射、普通云雾、太阳表面密度累积分别区分。
