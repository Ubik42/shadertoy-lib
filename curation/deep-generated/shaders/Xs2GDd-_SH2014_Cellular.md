# [SH2014] Cellular

```yaml
id: Xs2GDd
name: "[SH2014] Cellular"
author: vug
source_url: https://www.shadertoy.com/view/Xs2GDd
local_folder: assets/love-top-1000/000213-Xs2GDd-_SH2014_Cellular
render_sample: artifacts/render-samples/Xs2GDd-_SH2014_Cellular.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是白底上排列的红、蓝、青色圆形细胞图案，每个格子里有不同大小和偏移的小圆，边缘带一点透视/径向变形。整体像一群二维单细胞在规则网格里转动、停顿和呼吸。

## 代码理解

代码非常短。`disk` 用 `smoothstep` 画抗锯齿圆盘。主函数先把屏幕坐标做波浪和径向放大，再按 `side = 0.5` 分成网格。每个 cell 的整数坐标 `i/j` 和连续坐标 `ii/jj` 都参与动画相位。

每格先画一个红色底圆，半径随 `sin(t+ii*jj)` 变化；再计算 `tt`，通过 `floor(tt)+smoothstep(...)` 让角度按 `PI/2` 分段旋转，中间有停顿，于是蓝色子圆做离散转向运动；最后叠加一层黄色/红色脉冲并加全局 vignette。

## 重写简介

一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。

## 可复用技巧

- 规则网格内的局部相位差能快速生成“群体但不完全同步”的动画。
- `floor + smoothstep` 可以做带停顿的离散旋转，而不是连续匀速转动。
- 少量圆盘叠色就能表达细胞感，不需要复杂噪声。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 这是轻量 2D 图案，不应和真实生物模拟混淆。

## 二次复查记录

这条应归到“2D 网格动画 / 圆形 mask 组合”，不是生物模拟。它的全部形体基本来自 `disk`：一个带固定 smoothstep 宽度的抗锯齿圆盘。复杂感来自每个 cell 内叠三层圆：底部红橙圆随 `sin(t + ii*jj)` 呼吸，蓝色子圆按离散角度旋转，黄色脉冲层再用 cell index 调相。

最值得教学的是“带停顿的离散旋转”。`tt = iTime*speed + 0.1*i + 0.08*j` 给每个格子不同相位；`floor(tt) + smoothstep(0.0, 1.0-stopRatio, fract(tt))` 让角度大部分时间停在当前象限，只在小段时间内过渡到下一个象限。乘上 `PI/2` 后，蓝色子圆就像按 90 度一步步转动，而不是连续绕圈。

它适合放在 2D 基础章节里，承接“画一个圆”之后的内容：如何用 cell id 制造局部差异，如何用连续坐标 `ii/jj` 和整数坐标 `i/j` 分别控制半径与相位，如何用少量层级获得群体动画。

## 后续复查重点

- 标签建议：2D 圆形 mask、网格动画、离散旋转、相位错开、程序细胞图案。
- 教学中要说明它是图案动画，不涉及流体、粒子或生物力学。
- 可作为 `floor/fract/mod` 网格切分章节的练习案例。

## 质量审计记录

审计结论：这篇应归入 2D grid mask animation / discrete rotation timing / simple procedural cell pattern。它不是生物模拟，而是用圆形 mask、cell id 和分段时间函数做二维图案动画。

教学手册中建议把 `disk` 当第一教学点：`smoothstep(radius-0.008, radius+0.008, length(r-center))` 给每个圆盘抗锯齿边缘；再讲 `mod/floor` 如何把平面切成 `side=0.5` 的格子，同时保留整数 cell id `i/j` 和连续格坐标 `ii/jj`。最有用的动画技巧是 `floor(tt) + smoothstep(0.0, 1.0-stopRatio, fract(tt))`，乘 `PI/2` 后形成带停顿的 90 度离散转向。

质量边界：源码未见明确许可证。学习书中应把它作为 2D shaping/floor-fract 基础练习，避免把“细胞”标题误解为粒子、流体或真实生物运动。
