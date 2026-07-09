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

## 二次复查记录

Lover 应放在“像素即粒子 / 链式曲线模拟 / mask 力场”的分支。它不是直接画一颗心，而是把屏幕像素映射成长链上的粒子，让曲线在心形场和邻近点约束中逐步演化，最后用纸张 shading 展示出来。

Common 的 `_12` / `_21` 是关键：它们在屏幕坐标和线性粒子 id 之间转换。Buffer A 对每个链点读取周围若干链点，用 Gaussian 权重计算弹力和均值，再读取 Buffer D 中的心形/距离场作为排斥或吸引，更新位置 `xy` 和速度 `zw`。这让整条线像一根带阻尼的长线在纸面上寻找形状。

Buffer B 的任务是把链栅格化回屏幕。它通过邻域传播寻找每个像素最近的链点 id，再读取前后链点，计算到线段的距离，得到连续 stroke mask；心形 mask 还会影响输出强度。Buffer C/D 做水平/垂直宽范围传播或模糊，Image 用最近点 id 给线条着色，并叠加纸纹、阴影和压痕。

教学上，这条适合说明 Shadertoy 多 pass 并不只能做流体：也能把一个 buffer 当粒子数组，另一个 buffer 当栅格化/距离传播结果。它的缺点是分辨率和时间都深度参与模拟，换分辨率或只看早期帧会得到不同作品状态。

## 后续复查重点

- 教学书中可和 `ballpoint sketch` 对比：两者都是线条，但一个是图像梯度笔尖，一个是链式粒子曲线。
- 前端预览应允许跳到更晚时间，避免只看到未收敛的早期线条。
- 可补 pass 图：Buffer A 链点状态 -> Buffer B 最近线段 -> C/D 传播 -> Image 纸面合成。

## 质量审计记录

审计结论：这篇应归入 feedback particle-chain drawing / procedural paper compositing。它不是普通 2D 画线，也不是物理纸张模拟，而是把整屏像素当链式粒子数组，再把链重新栅格化成纸面线稿。

教学手册中建议按 pass 管线讲：Common 的 `_12/_21` 负责像素坐标和线性粒子 id 互转；Buffer A 存粒子位置 `xy` 和速度 `zw`，用前后链点的 Gaussian 弹力与 Buffer D 的 heart/distance 场更新；Buffer B 传播最近链点 id，并用前后点线段距离生成 stroke mask；Buffer C/D 做宽范围模糊/传播；Image 用 Buffer B 的 id 给线条上色，并叠加纸纹、阴影和压痕。这个例子很适合讲“buffer 不只是图像，也可以是数据结构”。

质量边界：源码未见明确许可证；无外部贴图或音频，但强依赖 self-buffer 和固定分辨率。因为粒子数量等于像素数量，分辨率、帧数和初始化都会影响最终形态；学习时应使用较晚时间点观察，不要把早期截图误判成最终视觉。
