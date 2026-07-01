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
