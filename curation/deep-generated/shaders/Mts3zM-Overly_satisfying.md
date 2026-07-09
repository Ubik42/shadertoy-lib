# Overly satisfying

```yaml
id: Mts3zM
name: Overly satisfying
author: nimitz
source_url: https://www.shadertoy.com/view/Mts3zM
local_folder: assets/love-top-1000/000208-Mts3zM-Overly_satisfying
render_sample: artifacts/render-samples/Mts3zM-Overly_satisfying.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上由多层同心短弧组成的发光圆形结构。橙、红、紫、蓝的弧线按半径错位，像机械表盘或音频环形 UI，中心有更小的浅色弧段。

## 代码理解

源码说明基础 gif 效果本身大约十行，额外部分主要展示作者称为 triangle noise 的纹理扰动。主函数把屏幕坐标转极坐标，`lp` 决定半径，`id=floor(lp*NUM+.5)/NUM` 量化到 20 个环。每个环按 `id*11` 旋转偏移，再用 `sin(plr.x*pi*NUM)` 画同心圆，用 `enp = angle + sin(time+id*5.5)*1.52 - 1.5` 切成随时间开合的短弧。

`triangleNoise` 用 `tri/fract` 构造廉价三角噪声，多层旋转叠加后调制弧线亮度。颜色来自 `sin(PALETTE+id*5+time)`，因此不同半径自然分出彩色相位。

## 重写简介

一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。

## 可复用技巧

- 用半径量化 `floor(length*p)` 可以快速生成同心环层。
- 每个环用不同旋转/相位，静态公式也能产生复杂机械感。
- `tri(fract())` 多层叠加是比完整噪声更便宜的亮度扰动。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 主要是 2D 动态图案，没有场景空间、材质或真实光照。

## 二次复查记录

这条应放进“极坐标 UI 动效 / 圆环图案”的教学章节。它的基础形态来自三个步骤：先用 `length(p)` 得到半径，再用 `id = floor(lp*NUM + .5)/NUM` 把半径量化成 20 个环，最后用 `atan(p.y,p.x)` 进入极坐标角度空间。这样每个环都可以拥有独立的旋转相位、颜色和弧段长度。

`ROT_OFST` 和 `MIRROR` 是构图关键。每个环按 `id*11` 旋转，避免所有弧段同向；`p.y = abs(p.y)` 把画面镜像成更对称的“机械表盘”感。弧段开合由 `enp = angle + sin(time + id*5.5)*1.52 - 1.5` 控制，等于给每个半径层一个不同时间相位的角度窗口。

triangle noise 是它的纹理亮点。`tri(fract())` 风格的折线噪声比完整 value/perlin noise 便宜，叠几层旋转扰动后足以让弧线亮度不那么干净。教学中可把它作为 HUD、音乐环、加载动画、能量阵图案的基础案例。

## 后续复查重点

- 标签建议：CC BY-NC-SA、极坐标、同心环、角度窗口、triangle noise、HUD 动效、正弦调色板。
- 教学中应把“半径量化”和“角度裁切”拆开讲。
- 可与 kaleidoscope、radial waveform、loading spinner、polar tunnel 放在同一图案章节。

## 质量审计记录

审计结论：这篇应归入 polar-ring HUD animation / radius quantization and angular clipping / CC BY-NC-SA triangle-noise demo。它不是场景或材质，而是极坐标图案动效的精炼教材。

教学手册中建议分三步讲：`lp=length(p)` 后用 `id=floor(lp*NUM+.5)/NUM` 把半径量化成 20 个环；`ROT_OFST` 让每个环按 `id*11` 旋转，`MIRROR` 把上半空间镜像成对称表盘；`plr=vec2(lp, atan(p.y,p.x))` 后用 `sin(plr.x*pi*NUM)` 画环，用 `enp = angle + sin(time+id*5.5)*1.52 - 1.5` 切出随时间开合的短弧。`triangleNoise(p/(w*w))` 再给亮度加廉价纹理，`sin(PALETTE+id*5+time)` 生成半径相位色。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。学习书可借它讲极坐标、半径量化、角度窗口和 triangle noise，但不应当成无限制商用 HUD 模板。
