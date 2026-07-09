# Waves

```yaml
id: 4dsGzH
name: Waves
author: bonniem
source_url: https://www.shadertoy.com/view/4dsGzH
local_folder: assets/love-top-1000/000160-4dsGzH-Waves
render_sample: artifacts/render-samples/4dsGzH-Waves.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫色发光波带叠在红蓝网格背景上。波带从左下向右上穿过画面，中心非常亮，背景保留规则的竖向/横向色块。

## 代码理解

单 Image pass，是本批最短的 2D 效果之一。

背景先使用归一化 `uv`。`BLOCK_WIDTH=.01`，`mod(uv.x, 2*BLOCK_WIDTH)` 和 `mod(uv.y, 2*BLOCK_WIDTH)` 经过 `step` 形成棋盘/网格开关。`bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)`，所以不同格区会在深蓝和暗红渐变之间切换。

波形阶段把 uv 映射到 `[-1,1]`，并略微上移。循环 10 次，每次用 `uv.y += 0.07*sin(uv.x+i/7.+iTime)` 叠加相位不同的正弦扰动。随后 `wave_width = abs(1.0/(150.0*uv.y))`，当扰动后的 `uv.y` 接近 0 时会产生很高亮度，形成一条发光曲线。

每次循环把 `vec3(wave_width*1.9, wave_width, wave_width*1.5)` 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 `1/y` 亮线拉宽成带状光波。

## 重写简介

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 `1/abs(y)` 亮度函数叠加出粉紫色光带。

## 可复用技巧

- `1/abs(distanceToLine)` 是生成强发光线条的最短路径之一。
- 多次相位不同的正弦扰动能把单线变成有厚度的波带。
- 背景网格可用 `mod + step` 快速生成，不需要纹理。

## 局限

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。

## 二次复查记录

这条应放进“极简 2D 信号图案：网格背景、正弦位移与反距离发光”章节。背景部分用 `mod + step` 生成红蓝棋盘/网格，`mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)` 让格子同时带坐标渐变，而不是单纯平铺色块。

波带部分只有一个核心技巧：把 uv 映射到中心空间后，循环 10 次累加不同相位的 `sin(uv.x+i/7.+iTime)` 到 `uv.y`，再用 `abs(1/(150*uv.y))` 把“离 y=0 越近越亮”转成发光线。每层用粉紫色比例叠加，单条线被多次相位扰动拉成较厚光带。

教学上它很适合作为短代码发光线的例子。要同时指出它没有 `fwidth`、没有 tonemap，高亮依赖 `1/abs(distance)`，所以容易过曝或分辨率敏感；但作为理解反距离亮线、正弦扰动和背景网格的最小样例很清楚。

## 后续复查重点

- 标签建议：2D waves、mod grid、sine displacement、inverse-distance glow、minimal shader、no AA。
- 手册中建议展示 `uv.y` 被多次正弦偏移前后的曲线。
- 可和 Plasma Waves 对比：本条极简直接，Plasma Waves 有更完整的 fade/线束层次。

## 质量审计记录

审计结论：这是一个极简 2D 信号图案案例，源码没有明确统一许可证。它适合放在基础 shaping/短代码发光线章节，用来讲 `mod + step` 网格和 `1/abs(distance)` 发光线。

教学拆解应先讲背景网格：`BLOCK_WIDTH`、`mod` 和 `step` 生成红蓝坐标渐变棋盘。波带部分再讲循环中不断把相位不同的正弦扰动加到 `uv.y`，最后用 `abs(1/(150*uv.y))` 让靠近零线的位置爆亮。这个结构非常直接，适合初学者理解距离到线和亮度的关系。

质量边界：没有 `fwidth`、tonemap 或真实波动模型，高亮对分辨率和参数敏感。手册中应把它与 Plasma Waves 对照：本条讲最小技巧，Plasma Waves 讲完整线束层级。
