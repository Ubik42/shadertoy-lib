# Lover 2

```yaml
id: ssjyWc
name: Lover 2
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ssjyWc
local_folder: assets/love-top-1000/000513-ssjyWc-Lover_2
render_sample: artifacts/render-samples/ssjyWc-Lover_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是黑底白线的一笔画/绳线图，线条绕成一个接近心形的复杂轮廓并向右拖出长线。它不是普通矢量曲线，而是多 buffer 粒子/曲线松弛的结果。

## 代码理解

Common 定义 texture 访问宏 `A/B/C/D`、高斯核 `G1/G2`、`heart` 目标函数、噪声和梯度。Buffer A 存储粒子/曲线点位置，空格键或首帧初始化；它根据邻居、噪声梯度和目标心形场调整点位。Buffer B 计算每个屏幕点附近最近的曲线段/粒子索引，并把 `heart(U)` 压入 w 通道；Buffer C/D 对 B 的结果做横向/纵向扩散和混合。Image 最终只显示 `B(U).z` 的白线强度。

它的核心是把一组点松弛成连续曲线，再用距离场/最近点查询把曲线渲成线稿。

## 重写简介

一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。

## 可复用技巧

- 曲线可以由点列反馈迭代生成，而不是直接写解析曲线。
- 最近点 buffer 能把粒子链转成连续线宽。
- 空格键 reset 对实验型反馈 shader 很重要。
- 目标函数如 `heart` 可以作为曲线收敛的隐式吸引场。

## 局限

- 自动截图只捕捉某个迭代状态，最终形态会随时间变化。
- 多 buffer 反馈和键盘 reset 使复现比单 pass 复杂。
- 线条可能交叉，作者描述里也提到仍有 crossings。
