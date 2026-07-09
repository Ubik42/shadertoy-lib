# [SIG2014] - Total Noob

```yaml
id: XdlSDs
name: "[SIG2014] - Total Noob"
author: dynamite
source_url: https://www.shadertoy.com/view/XdlSDs
local_folder: assets/love-top-1000/000291-XdlSDs-_SIG2014_-_Total_Noob
render_sample: artifacts/render-samples/XdlSDs-_SIG2014_-_Total_Noob.png
deep_status: reviewed_visual_and_code_beginner_polar_hue_ring_quality
```

## 视觉判断

截图是一个黑背景上的彩色光环，环上颜色按角度从红、黄、绿、青、蓝、紫过渡，外侧有柔和的发光 halo。它是很直接的 polar-coordinate 练习，但视觉干净，适合作为入门 shader 样本。

## 代码理解

单 Image pass，只有几十行。像素坐标先转成中心化坐标 `p`，再用 `atan` 和 `length` 转成极坐标。`uv.x` 表示角度，`uv.y` 表示半径；颜色通过 `xCol = mod((uv.x - iTime/3.0)*3.0, 3.0)` 在 RGB 三段之间循环插值。

光环不是 SDF 圆环，而是一个按半径反比衰减的 beam：`beamWidth` 里有 `1 / (30 * uv.y)`，因此靠近目标环附近更亮；再乘以角向变化的颜色，得到彩色环形光束。

## 重写简介

一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。

## 可复用技巧

- `atan` + `length` 是做环形 UI、雷达、色相环的基本模板。
- 角度归一化后再 `mod`，可以做沿圆周循环的颜色带。
- 简单的 `1/r` 型衰减就能得到可用的光束感。
- 入门 shader 可以保留清晰变量名，便于教学和二次修改。

## 局限

- 没有抗锯齿、物理光照或复杂形体。
- 视觉深度有限，更适合作为教程/入门案例。
- `beamWidth` 对半径接近零较敏感，中心区域主要靠画面构图规避。

## 二次复查记录

[SIG2014] - Total Noob 是非常适合作为第一批入门练习的 shader。它几乎只做三件事：屏幕坐标中心化、转极坐标、用角度和半径上色。对于学习者来说，它比复杂 SDF 场景更重要，因为它把 shader art 中最常见的坐标重映射讲得很直接。

`p = (2.0*fragCoord - iResolution.xy)/iResolution.y` 建立以短边归一化的中心坐标，`atan(p.x,p.y)` 给角度，`length(p)*.75` 给半径。`uv.x` 进入 `mod(..., 3.0)` 后在 RGB 三段之间手写插值，形成沿圆周流动的色相环；`uv.y` 进入 `1.0/(30.0*uv.y)` 型衰减，得到环形 beam 的亮度。

它的教学亮点是变量都可以直接映射到视觉：改 `atan` 影响环向颜色，改 `length` 影响径向强度，改 `cos(uv.x*...)` 影响圆周条纹。这样的样本很适合放在教学书开头，作为从 “fragCoord 到 polar UV” 的第一课。

复用时应补上抗锯齿、中心保护和更稳定的亮度控制。当前 `beamWidth` 在半径接近零时会放大，代码靠构图和颜色遮住问题；如果做产品 UI 或可调参数组件，应加最小半径 clamp。

## 后续复查重点

- 教学书中作为 polar coordinates/angle color 的入门练习。
- 可和 UI noise halo、Oblivion radar 对照，说明同样的极坐标可发展成色环、能量环和雷达 UI。
- 前端标签建议增加 polar-coordinate、beginner-glow、hue-ring。

## 质量审计记录

这篇应归入“入门极坐标 / 色相环 glow”。它的重要性不在复杂度，而在教学清晰度：从 `fragCoord` 到中心化坐标，再到 `atan` 角度和 `length` 半径，几乎每个变量都能直接对应画面变化。

`uv.x` 表示归一化角度，进入 `mod(...,3.0)` 后在 RGB 三段之间手写插值，得到沿圆周移动的彩色带。`uv.y` 表示半径，`beamWidth = ... * abs(1/(30*uv.y))` 形成基础径向衰减和圆环光感。

它适合放在教学书非常靠前的位置，用来说明极坐标在 shader art 中如何生成环、雷达、色相盘和 UI halo。后续可以紧接 `UI noise halo`，展示同一极坐标框架如何通过噪声半径、高光和 alpha 抽取变成更产品化的组件。

源码未发现标准许可声明。复用到真实 UI 时应补半径 clamp、抗锯齿和亮度上限，否则中心附近的 `1/r` 衰减容易产生不稳定高亮。
