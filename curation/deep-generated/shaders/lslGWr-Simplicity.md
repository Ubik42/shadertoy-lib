# Simplicity

```yaml
id: lslGWr
name: Simplicity
author: JoshP
source_url: https://www.shadertoy.com/view/lslGWr
local_folder: assets/love-top-1000/000240-lslGWr-Simplicity
render_sample: artifacts/render-samples/lslGWr-Simplicity.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色深空/云雾中爆出一团金白色分形光。左下最亮，向右逐渐变成暗蓝雾状卷曲，细节像电浆、云团和微小分形纹理混在一起。

## 代码理解

核心 `field(p)` 来自 fractalforums 的简单分形公式。它在 32 次循环里反复做 `p = abs(p) / dot(p,p) + offset`，也就是绝对值折叠加球面反演，再用当前半径平方 `mag` 与上一次 `prev` 的差值做指数权重累积。半径变化越接近某种稳定/周期状态，亮度贡献越强。

`mainImage` 只把屏幕坐标放进一个固定 3D 切片，并加一点慢速时间偏移；颜色由场值 `t` 的不同幂映射到 RGB：红通道用 `t^3`，绿通道用 `t^2`，蓝通道用 `t`，所以亮处偏金白，暗处偏蓝。边缘 vignette 让画面集中在中心区域。

## 重写简介

一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。

## 可复用技巧

- `abs(p)/dot(p,p)+offset` 是少量代码生成复杂分形云纹的高性价比公式。
- 用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。
- RGB 使用不同幂次映射，可以用一个标量场得到自然的热光色。
- 微小时间偏移足够让静态分形产生缓慢漂移。

## 局限

- 未在源码中看到明确许可声明。
- 这是单个 3D 切片/场可视化，不是真正体积 raymarch。
- 语义偏抽象，适合做能量云、宇宙雾和背景纹理。

## 二次复查记录

Simplicity 是“极少代码的反演折叠分形场”样本。它没有 raymarch，也没有表面距离；每个像素只把屏幕坐标放进一个 3D 点，然后在 `field` 中迭代 32 次。教学时应放在 fractal field / formula texture，而不是体积渲染或 SDF。

公式核心是 `p = abs(p)/mag + vec3(-.5,-.4,-1.5)`，其中 `mag=dot(p,p)`。`abs(p)` 把空间折到第一象限，`/mag` 是球面反演式放大，常量 offset 再把点移回一个会产生复杂吸引结构的位置。每轮用 `w=exp(-i/7)` 让前几轮权重大，`exp(-strength*pow(abs(mag-prev),2.3))` 在当前半径平方和上次半径平方接近时增加亮度，因此画面像稳定轨道附近发光。

颜色非常经济。`field` 输出一个标量 `t`，主函数用 `(1.8*t^3, 1.4*t^2, t)` 映射 RGB：低值主要是蓝，强值迅速变成金白。`v` 是边缘 vignette，`p += .2*sin(time/...)` 只做非常慢的三轴漂移。整个效果说明：分形公式本身足够丰富时，调色和动画可以非常克制。

复用上，它适合背景能量云、宇宙雾、封面纹理和过场视觉。如果想转成真正可穿行的体积，需要沿视线多点采样 `field` 并做 alpha/光照积分；如果想做可控形体，则要放弃这种纯公式场或增加 domain mask。源码未见明确许可，公开复用前应确认。

## 后续复查重点

- 教学书中和 Mandelbox、Fractal Land、Nebula 类条目区分“切片公式”和“raymarched fractal”。
- 可补“abs fold + sphere inversion + orbit trap brightness”的示意。
- 前端标签建议补 inversion-fractal-field、formula-texture、abstract-energy-cloud。

## 质量审计记录

审计结论：这篇应归入 inversion fractal field / formula texture，而不是体积 raymarch 或 SDF fractal。每个像素只评估一个 3D 切片点，复杂纹理来自 32 次 `abs(p)/dot(p,p)+offset` 的折叠反演迭代。

教学手册中建议把它作为“公式场如何产生复杂云纹”的短课：`abs(p)` 做镜像折叠，`/mag` 做球面反演式放大，固定 offset 让轨道进入复杂吸引结构；亮度由 `exp(-strength*pow(abs(mag-prev),2.3))` 记录相邻半径平方变化较小的位置，接近 orbit-trap/稳定轨道可视化。RGB 的 `t^3/t^2/t` 映射则把同一个标量场分成金白高光和暗蓝雾。

质量边界：源码只标出 fractalforums 公式来源，未见明确许可证。它适合做背景、能量雾、封面纹理和公式讲解；若要可穿行体积，需要沿射线多次采样并重新做 alpha/散射积分。
