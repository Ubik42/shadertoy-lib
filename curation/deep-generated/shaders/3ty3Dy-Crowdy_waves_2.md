# Crowdy waves 2

```yaml
id: 3ty3Dy
name: Crowdy waves 2
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/3ty3Dy
local_folder: assets/love-top-1000/000194-3ty3Dy-Crowdy_waves_2
render_sample: artifacts/render-samples/3ty3Dy-Crowdy_waves_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张黑白粒子/波纹图，许多细密短线构成像人群、流场或水面干涉一样的涡旋纹理。亮区像粒子密度或速度边界，暗区像空洞，整体是动态群体运动的空间痕迹，而不是传统海浪。

## 代码理解

这是多 buffer feedback 作品。Common 里有随机和数据写入辅助，Buffer A/B/C 保存粒子、Voronoi 或轨迹状态，Image pass 只负责读取状态并显示。原描述提到 Voronoi particle tracking、boids、write2xy，说明它用纹理 buffer 把粒子位置/ID/邻域关系编码到像素里。

截图中的“波”来自大量粒子在反馈 buffer 中累积和互相追踪，而不是高度场水面。键盘输入可切换 ID/Voronoi 等调试模式。

## 重写简介

一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。

## 可复用技巧

- 纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。
- Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。
- 单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。
- 键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。

## 局限

- 静态截图难以说明粒子运动方向，需要多帧观察。
- buffer 状态和键盘模式强相关，复现时要记录初始帧和交互。
- “waves” 容易被误解成水面，本质更接近粒子/人群流场。
