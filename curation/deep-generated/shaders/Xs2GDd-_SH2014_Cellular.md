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
