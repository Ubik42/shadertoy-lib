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

## 简介

一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。

## 视觉理解

截图是一张黑白粒子/波纹图，许多细密短线构成像人群、流场或水面干涉一样的涡旋纹理。亮区像粒子密度或速度边界，暗区像空洞，整体是动态群体运动的空间痕迹，而不是传统海浪。

## 代码理解与教学拆解

### 当前代码阅读

这是多 buffer feedback 作品。Common 里有随机和数据写入辅助，Buffer A/B/C 保存粒子、Voronoi 或轨迹状态，Image pass 只负责读取状态并显示。原描述提到 Voronoi particle tracking、boids、write2xy，说明它用纹理 buffer 把粒子位置/ID/邻域关系编码到像素里。

截图中的“波”来自大量粒子在反馈 buffer 中累积和互相追踪，而不是高度场水面。键盘输入可切换 ID/Voronoi 等调试模式。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：进阶样本。

学习说明：

一个多 buffer 的 Voronoi 粒子追踪 shader。它把粒子或 boids 状态写进 buffer，用反馈帧维护位置和邻域，再把密集轨迹显示成黑白涡旋波纹，适合作为 Shadertoy 中用纹理存状态的群体模拟案例。

学习要点：
- 纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。
- Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。
- 单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。
- 键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。

练习方向：
- 第一阶段建立粒子数据库。Buffer A 把每个粒子的 position/velocity 打包到像素中，实现前三帧初始化、边界回绕、阻尼和鼠标 repulse，并显示粒子 id 网格。
- 第二阶段维护最近邻场。Buffer B 为屏幕像素保存最近 4 个粒子 ID，写简化 `list_insert`，输出最近 id、距离、第二近距离和 Voronoi 边界。
- 第三阶段让邻域反推粒子运动。Buffer A 反向读取 Buffer B 的最近邻场，加入排斥压力、平均速度粘性、随机扰动和鼠标力，观察数据库如何驱动 boids-like 更新。
- 第四阶段生成轨迹波纹。Buffer C 把最近粒子画成 Gaussian blobs 并混合上一帧轨迹，对比无历史、短历史、长历史和过强反馈下的 crowd wave。
- 第五阶段整理交互模式。增加 Space/D/S/P 等调试视图，分别检查 Voronoi id、最终 trace、drain、swirl、push 和普通鼠标 repulse。
- 第六阶段写分类边界。说明它是 multi-buffer particle database / nearest-id tracking，不是水面高度场；前端应保留键盘模式提示，否则静态图容易被误判为普通水波。
- 第七阶段做粒子数量表。改变数据库尺寸、屏幕分辨率和最近邻保存数量，记录 Voronoi 边界质量、群体流动细节和成本。
- 第八阶段做交互力对照。repulse、drain、swirl、push 四种模式分别录短序列，说明同一粒子数据库如何被不同鼠标力解释成不同 crowd wave。
- 第九阶段做状态可视化规范。前端详情页至少显示 Buffer A 粒子状态、Buffer B 最近邻 id、Buffer C 轨迹和最终 Image 四层，避免把它当普通图案 shader。

- 增加粒子数据库视图。显示 Buffer A 每个粒子的 position、velocity、id、初始化帧、边界回绕、鼠标力和当前状态纹理坐标。
- 做最近邻 ID 场 inspector。显示 Buffer B 保存的最近 4 个粒子 id、距离、第二近距离、Voronoi 边界、`list_insert` 更新结果和丢失粒子重新插入。
- 建轨迹反馈拆层。显示 Buffer C Gaussian blob、上一帧混合权重、短/长历史 trace、过强 feedback 残影和最终黑白 crowd wave。
- 做键盘交互模式面板。Space/Voronoi debug、D drain、S swirl、P push、普通 repulse 分别录制或分帧显示，说明静态截图无法代表状态系统。
- 前端展示建议：提供 BufferA particle database、BufferB nearest-id field、BufferC trace feedback、interaction-mode clips、particle-count/cost table 和“多缓冲群体追踪非水面波浪”提示。

## 其他信息

### 可复用技巧

- 纹理 buffer 可以当粒子数据库，按像素写入位置、ID 或临时状态。
- Voronoi/邻域追踪适合表现人群、粒子群、流场和“crowd wave”。
- 单独的 image pass 保持简单，让复杂逻辑留在 buffer 中。
- 键盘调试模式对状态型 shader 很重要，可以切换 ID 或中间场。

### 局限

- 静态截图难以说明粒子运动方向，需要多帧观察。
- buffer 状态和键盘模式强相关，复现时要记录初始帧和交互。
- “waves” 容易被误解成水面，本质更接近粒子/人群流场。

### 二次复查记录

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

### 质量审计记录

审计结论：这篇应归入 multi-buffer particle database / Voronoi nearest-id tracking / interactive crowd-flow simulation。它截图像水波或流体纹理，但技术核心是粒子状态纹理和最近粒子 ID 场，不是水面高度场。

教学手册中建议按数据布局讲：Common 明确 Buffer A 的 `xy` 是 position、`zw` 是 velocity；Buffer B 为每个像素保存最近 4 个粒子 id，`list_insert` 负责维护 top-4；Buffer A 每帧从 Buffer B 查询邻近粒子，加入排斥压力、平均速度粘性、随机扰动和鼠标力，再更新粒子位置；Buffer C 把最近粒子画成 Gaussian blobs，并与上一帧轨迹混合；Image pass 只是在最终轨迹和 Space 键 debug/Voronoi 视图之间切换。D/S/P 等键把鼠标交互改成 drain、swirl、push。

质量边界：这是注释重构 fork，描述中明确引用 rory618 的 Crowdy waves 和 Voronoi particle tracking 方法，源码未见统一许可证。学习书中应把它作为“纹理即粒子数据库”的状态型 shader 案例；前端应保留键盘模式提示，否则读者只看静态黑白纹理会误判为噪声水波。
