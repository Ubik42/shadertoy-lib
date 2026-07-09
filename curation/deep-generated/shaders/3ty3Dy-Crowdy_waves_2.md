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

## 二次复查记录

复查日期：2026-07-03

源码复查确认：这是 Fabrice Neyret 注释/重构过的 Voronoi particle tracking 版本。画面像波纹，但技术本质是粒子数据库 + Voronoi 最近粒子追踪 + 轨迹淡出，并非水面高度场。

补充源码依据：

- Common 规定 Buffer A 存粒子 `xy: position, zw: velocity`，Buffer B 存每个像素最近的 4 个粒子 id。
- Buffer A 在前三帧随机初始化粒子位置/速度，然后用 Buffer B 查询邻近粒子，加入排斥压力、平均速度粘性和随机力。
- 鼠标按下时可对粒子 repulse；D/S/P 键切换 drain、swirl、push 等交互力。
- Buffer B 的 `list_insert()` 维护最近 4 个粒子 id，并会随机重新插入可能丢失的粒子，修复 tracking 漏洞。
- Buffer C 根据最近粒子位置画 Gaussian blobs，再和上一帧 `T2(I)` 以 0.9 混合，形成持续轨迹。
- Image pass 用 Space 切换显示 Voronoi id/debug 或最终 trace。

学习价值：

- 这是“用 buffer 当粒子数据库”的好案例，特别适合补进数据布局索引。
- 最近粒子 id 场相当于一种 GPU 侧加速结构，可用于 crowd、boids、粒子轨迹和局部交互。
- 前端预览应提示 Space/C/D/S/P 等键盘模式，否则用户只看默认画面会漏掉调试视图。

## 质量审计记录

审计结论：这篇应归入 multi-buffer particle database / Voronoi nearest-id tracking / interactive crowd-flow simulation。它截图像水波或流体纹理，但技术核心是粒子状态纹理和最近粒子 ID 场，不是水面高度场。

教学手册中建议按数据布局讲：Common 明确 Buffer A 的 `xy` 是 position、`zw` 是 velocity；Buffer B 为每个像素保存最近 4 个粒子 id，`list_insert` 负责维护 top-4；Buffer A 每帧从 Buffer B 查询邻近粒子，加入排斥压力、平均速度粘性、随机扰动和鼠标力，再更新粒子位置；Buffer C 把最近粒子画成 Gaussian blobs，并与上一帧轨迹混合；Image pass 只是在最终轨迹和 Space 键 debug/Voronoi 视图之间切换。D/S/P 等键把鼠标交互改成 drain、swirl、push。

质量边界：这是注释重构 fork，描述中明确引用 rory618 的 Crowdy waves 和 Voronoi particle tracking 方法，源码未见统一许可证。学习书中应把它作为“纹理即粒子数据库”的状态型 shader 案例；前端应保留键盘模式提示，否则读者只看静态黑白纹理会误判为噪声水波。
