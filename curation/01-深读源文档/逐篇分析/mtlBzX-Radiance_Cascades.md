# Radiance Cascades

```yaml
id: mtlBzX
name: Radiance Cascades
author: fad
source_url: https://www.shadertoy.com/view/mtlBzX
local_folder: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades
thumbnail: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades/thumbnail.jpg
render_sample: artifacts/render-samples/mtlBzX-Radiance_Cascades.png
deep_status: reviewed_visual_and_code_radiance_cascades_gi
```

## 简介

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

## 视觉理解

缩略图是一张 2D 全局光照交互 demo：粗黑线是遮挡墙，彩色手绘线是发光笔刷，背景出现红、绿、蓝、紫、黄的柔和光晕，并且会被黑色遮挡线切断或绕开。它的重点不是几何复杂度，而是“发光线段、遮挡 SDF、方向辐射合并、低频漫反射”的关系。画面像一个可以随手涂光源和墙体的 2D 光照实验台。

本地自动截图是黑屏，原因不在视觉内容本身，而在 Shadertoy 运行链路：它需要 Buffer A/B 的交互绘制状态、keyboard 切换、cubemap feedback，以及多帧 cascade 合并。源码还提供了无鼠标时的自动 mouse fallback，但离线 renderer 必须正确跑过这些 buffer 和 cubemap 历史，单帧黑屏不能代表算法失败。

## 代码理解与教学拆解

### 当前代码阅读

这是 Radiance Cascades 的 2D Shadertoy 移植。算法目标是避免每个像素重新发射大量长距离光线，而是把辐射按空间和方向分层缓存：低层空间分辨率高、方向少、距离近；高层空间分辨率低、方向多、距离远。最终 Image 只从 cascade 0 插值出 fluence。

Common 定义核心布局。`c_dRes=16` 是 cascade 0 的方向基数，`nCascades=5` 是层数，`cubemapUsage` 控制 cubemap 里实际可用的像素数量。`cascadeFetch` 是理解全工程的钥匙：它根据 cubemap 尺寸、屏幕比例、层级 n、空间坐标 p 和方向 d，重新计算该 cascade 的线性存储位置，再映射到 cubemap face/xy texel。也就是说，cubemap 不是天空贴图，而是一个结构化 radiance buffer。

Buffer A 是 lazy brush。它只使用 y=0 的前三个 texel，保存最近三帧平滑鼠标点。无真实鼠标时，它会合成一条自动运动轨迹，并用 `MAGIC` 标记这是 fallback 输入。平滑逻辑来自 lazy brush：笔刷位置不会瞬间跟到鼠标，而是在半径和摩擦系数约束下追踪，避免绘制线段抖动。

Buffer B 把笔刷变成 SDF drawing。`.r` 保存 signed distance，`.g b a` 保存 emissivity。按空格切换发光/非发光笔刷，按 1 可以画临时光源。连续笔刷不是直接画离散圆，而是根据最近三帧点生成 segment 或 quadratic Bezier SDF，保证曲线连续。黑色遮挡和发光线本质上共享同一张 SDF/发光纹理：有 emission 的地方是光源，无 emission 的地方是墙。

Cube A 是 GI 核心。`mainCubemap` 先把当前 cubemap texel 转换成一维 index，再判断它属于哪个 cascade、哪个空间 cell、哪个方向 interval。每个 interval 用 `radiance(ro, rd, tMax)` 沿 SDF drawing 射一条 2D ray：如果命中发光线段，就返回 emissive radiance；如果没有命中，则返回可见性 visibility。随后它把当前区间与更高层 cascade 合并：若不是最高层，就从 `n+1` 层对同方向做双线性插值；若是最高层，就与 analytic sky integral 合并。

这一步很像“反向 mipmap”。普通 mipmap 从高分辨率图像逐级降采样；Radiance Cascades 要从高层远距离/高方向信息向低层近距离/高空间信息合并。源码注释明确说，真实算法可以在一帧内完成 reverse mipmap-like merge，但 Shadertoy 没法让一个 pass 在同一帧循环执行多次，所以它把合并拆到多帧，产生 n-frame temporal lag。

Image pass 只做最终可视化。它根据屏幕像素映射到 cascade 0 的空间格点，取四邻域 `S0..S3` 插值出 `fluence`，再乘 `2*pi`。为了修复低分辨率 cascade 对线条边缘的模糊，它又调用 `sampleDrawing` 叠加原始 SDF/emissivity，最后用 `1 - 1 / (1 + fluence)^2.5` 做简单 tonemap。

### 教学拆解

### 1. Radiance Cascades 解决什么问题

直接对 2D 场景做全局光照，朴素方法是每个像素发很多方向的 ray，距离越远越贵。Radiance Cascades 的思路是把近处和远处分开：近处需要更高空间分辨率，因为墙和光源边缘细；远处可以降低空间分辨率，但需要更多方向来保留光的角度信息。这样它在空间和方向之间做了一个层级 trade-off。

### 2. 为什么用 cubemap 当数据结构

Shadertoy 没有 SSBO 或自定义 storage buffer。作者把 cubemap 的六个 face 当成一大片线性内存，`cascadeFetch` 负责把 `(cascade, position, direction)` 转成 texel。这个技巧很重要：很多复杂论文算法移植到 Shadertoy 时，难点不是数学，而是如何把数据结构塞进允许 feedback 的纹理。

### 3. SDF drawing 为什么适合 2D GI

Buffer B 的 SDF 让 raymarch 非常直接：沿 ray 走时，每一步读取 signed distance，距离大就大步前进，靠近线段时小步逼近。SDF 还同时服务最终 Image，用来覆盖低分辨率 cascade 的线条边缘。一个数据源同时负责遮挡、发光和边缘修复，结构非常干净。

### 4. radiance interval 如何合并

每个 cascade texel不只是一个方向样本，而是一个方向区间和距离区间的辐射估计。`radiance` 先检查从当前起点到本层最大距离是否命中 SDF；命中光源时返回光源颜色，没命中时保留 visibility。visibility 非零时，说明这条 ray 还可以继续接收远处 radiance，于是与上层 cascade 或 sky integral 合并。这个“当前区间 + 后续可见区间”的组合就是层级 GI 的核心。

### 5. temporal lag 来自哪里

源码注释很关键：延迟不是 Radiance Cascades 算法必然缺陷，而是 Shadertoy pass 调度限制。原本同一帧可以把 cascade 从高层合并到低层；这里必须用 cubemap feedback 跨帧推进。因此交互时光照会有几帧延迟。学习时要区分算法限制和平台限制。

### 6. 小点光 ringing 为什么会出现

方向区间和空间格点都是有限分辨率。非常小、非常亮的点光源落在某些方向 interval 里时，插值和层级合并会出现振铃或条纹。这个 demo 的线状彩色光源更稳定，因为它们在空间和方向上都有一定宽度。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

学习要点：
- 用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。
- 把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。
- Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。
- visibility 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。

练习方向：
- 第一阶段画 cascade 数据布局。标明每层空间分辨率、方向分辨率、距离区间、radiance interval 数量和 cubemap 线性化位置。
- 第二阶段拆交互场景输入。Buffer A 做 lazy brush，Buffer B 写入 SDF 与 emissivity，分别显示笔刷轨迹、遮挡距离场和发光强度。
- 第三阶段实现单层 radiance interval。Cube A 先只追一层，存储 radiance 与 visibility，输出命中距离、可见性和辐射值 debug。
- 第四阶段逐层合并 cascade。加入上层 cascade 或 analytic sky contribution，显示合并前、合并后、只天空、只局部光四种结果。
- 第五阶段 Image pass 只取 cascade 0。采样 cascade 0 的 fluence，再叠加高分辨率 SDF/emissivity 边缘，理解低频光照和高频几何边界的分离。
- 第六阶段做直接光对照。用 brute force 2D ray cast 或少量方向积分做一张参考图，再和 cascade 0 输出比较，观察 radiance cascade 用空间/方向分辨率交换成本后会丢失哪些高频光影。
- 第七阶段设计交互测试场景。分别画单点光、长条灯、狭窄遮挡缝、封闭房间和高亮小物体，记录每类场景在 cascade 合并中出现的漏光、延迟、ringing 和方向模糊。
- 第八阶段做性能账本。列出每层 cascade 的 texel 数、方向数、ray 段数、cubemap face 占用和 pass 间依赖，解释为什么它更像“把 GI 数据结构塞进 Shadertoy”而不是普通后处理。
- 第九阶段写 GI 边界。记录小点光 ringing、temporal lag、cubemap feedback 初始化和 2D 限制，避免把 Shadertoy demo 当成完整 3D 生产 GI。

### 学习拆解与前端展示补充

- 推荐学习定位：这是现代实时 GI 数据结构移植案例，应作为独立 Radiance Cascades 专题，而不是普通光照后处理。
- 前端首屏应放数据流图：Buffer A lazy brush，Buffer B SDF/emissivity，Cube A radiance interval cache，Image cascade 0 fluence。
- 调试视图建议：cascade 布局、cubemap 线性化地址、每层方向区间、visibility、radiance、上层合并、direct reference 和最终 fluence。
- 预览边界：当前本地黑屏来自多帧 cubemap feedback、keyboard/mouse 和 settle 条件；页面应以算法结构和调试图为主，单帧截图不作为判断。
- 前端展示建议：做成“Radiance Cascades 2D GI 实验页”，提供交互画笔、cascade inspector、temporal lag 说明和 ringing 测试场景。

## 其他信息

### 可复用技巧

- 用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。
- 把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。
- Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。
- `visibility` 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。
- 最终 Image 只取 cascade 0 插值，再叠加高分辨率 SDF 边缘，是很实用的低频/高频分离。

### 局限

- 当前本地截图黑屏，需要正确支持 cubemap feedback、keyboard、自动鼠标和多帧 cascade settle。
- 这是 2D GI demo，不是 3D 生产级全局光照系统。
- 小点光会有 ringing artifact，方向/空间离散化仍然会留下误差。
- Shadertoy 版有多帧 temporal lag，不能直接代表论文算法在正常 compute pipeline 中的延迟表现。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Radiance Cascades 属于现代实时 GI 重点算法；本地黑屏但源码结构完整，适合独立教学章节。
- Pass / 状态结构：Common 定义 cascade 布局和 `cascadeFetch`；Buffer A 平滑鼠标；Buffer B 存 SDF + emissivity；Cube A 计算 radiance interval 并与上层 cascade / sky 合并；Image 插值 cascade 0 fluence。
- 资源判断：无模型资源；cubemap 是 radiance cache，不是视觉资产。
- 预览边界：需要多帧 cubemap feedback 和初始化 drawing；离线单帧不可信。
- 教学定位：放入“实时全局光照 / Radiance Cascades / 结构化纹理存储 / 交互 SDF 光源”章节。

### 质量审计记录

审计结论：这篇应归入 interactive 2D GI system / Radiance Cascades data-structure mapping / cubemap-backed radiance cache。它是现代实时 GI 算法移植案例，重点在 cascade 布局和 Shadertoy 存储约束。

教学手册中建议从 Common 的 `cascadeFetch` 入手：cubemap 六个 face 被当作线性内存，`(cascade n, spatial p, direction d)` 被转换成一维 index，再映射回 cubemap face/xy。Buffer A 用 lazy brush 保存最近三帧鼠标点；Buffer B 把笔刷轨迹写成 SDF 和 emissivity；Cube A 对每个 radiance interval 沿 SDF drawing 追 ray，命中光源就返回辐射，没命中则保留 visibility 并与上层 cascade 或 analytic sky 合并。Image pass 只从 cascade 0 插值 fluence，再用原始 SDF/emissivity 修复线条边缘并 tone map。

质量边界：源码未见明确许可证，并引用 Radiance Cascades 论文、Mathis sky integral、Envy24 Bezier SDF、fad Smooth Mouse Drawing 等来源。当前本地黑屏主要是 cubemap feedback、keyboard/mouse 和多帧 settle 条件没跑完整；知识库应保留算法分析，但不要把单帧预览作为失败结论。它是 2D 交互 GI demo，不是 3D 生产 GI。
