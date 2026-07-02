# Lover

```yaml
id: fsjyR3
name: Lover
author: wyatt
source_url: https://www.shadertoy.com/view/fsjyR3
local_folder: assets/love-top-1000/000177-fsjyR3-Lover
render_sample: artifacts/render-samples/fsjyR3-Lover.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是带纸张纹理的浅灰背景，上面有一条深蓝到浅蓝的连续曲线。当前 2.8 秒样本还没有完全显出纸心形态，更像多 buffer 反馈系统早期形成中的纸面线条。

## 代码理解

六 pass：Common 定义宏、坐标索引、Gaussian 权重、heart mask、线段距离、hash/noise/fbm 和梯度；Buffer A 存一串点的状态；Buffer B 做最近点/线段覆盖；Buffer C/D 是中间 buffer 转发；Image 合成纸面和线条。

Buffer A 把每个像素索引当成一条长链上的点，`_12`/`_21` 在像素坐标和线性 id 之间转换。每个点受相邻若干链点的 Gaussian 弹力、Buffer D 中心形/距离场的排斥力影响，再更新速度 `zw` 和位置 `xy`。Buffer B 通过局部传播寻找每个屏幕像素最近的链点 id，并计算与前后点线段的距离，得到线条 mask；同时用 `heart(U)` 从 mask 中扣出纸心影响。Image 根据 Buffer B 的最近点 id 给线条上色，用 `fbm` 梯度做纸纹理，再沿竖直方向采样多次线条 mask 做阴影/压痕。

## 重写简介

一个用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。它把整屏像素映射成链上粒子，Buffer A 更新粒子位置，Buffer B 把粒子链栅格化成线条和心形约束，Image 再加入纸纹理、彩色墨线和阴影。

## 可复用技巧

- Shadertoy 可以把每个像素当作一个粒子，利用 `_12/_21` 做粒子 id 映射。
- 线条渲染可先求最近链点，再用前后点线段距离重建连续 stroke。
- 反馈模拟和最终纸面 shading 应分 pass，方便形成延迟/残影质感。
- 心形或任意 mask 可以作为力场，而不只是最终遮罩。

## 局限

- 作品时间依赖强，短 settle 截图只看到演化阶段。
- 多 buffer 粒子链对分辨率敏感，改变分辨率会改变粒子数量和动态。
- 算法是视觉模拟，不是稳定的物理绳/纸张求解器。
