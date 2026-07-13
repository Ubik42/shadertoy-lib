# Buffer pass bloom

```yaml
id: lsBfRc
name: Buffer pass bloom
author: robobo1221
source_url: https://www.shadertoy.com/view/lsBfRc
local_folder: assets/love-top-1000/000154-lsBfRc-Buffer_pass_bloom
render_sample: artifacts/render-samples/lsBfRc-Buffer_pass_bloom.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

## 视觉理解

截图是黑色背景上的三个高亮几何体：左侧橙色圆、中央绿色三角、右侧蓝色方块。每个形状周围都有明显的彩色 bloom，蓝色方块的扩散半径最大。

## 代码理解与教学拆解

### 当前代码阅读

这是三 pass bloom 演示。Buffer A 先生成 HDR 源图：`getSquare`、`getCircle`、`getTriangle` 按屏幕比例画三个基础形状，并给它们远高于 1 的 RGB 强度。输出前用 `pow(color, 1/2.2) / colorRange` 把高动态范围折进 buffer。

Buffer B 负责模糊。`makeBloom` 接收 lod 和 tile offset，从 Buffer A 的指定 mip 层读取一个 10x10 核，权重是基于距离的高次衰减。它把不同 lod 的模糊结果分别写入一个贴图 atlas 的不同位置，等于手工构造多尺度 bloom 金字塔。

最终 Image pass 通过 `bloomTile` 从 Buffer B 的不同 atlas tile 取回 lod 2 到 lod 6 的模糊结果，远层权重更高。原始颜色和 bloom 都转回线性空间后相加，再 gamma 回来，并用 Jodie Reinhard tonemap 压缩亮度。

### 教学拆解建议

- 和 `3s3GDn` 做一页并列案例，标出“解析辉光”和“后处理 bloom”的流程差异。
- 拆出 bloom atlas 布局示意，解释每个 lod tile 的位置和权重。
- 复查是否能在本地查看器里展示 Buffer A、Buffer B、Final 三个阶段截图。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。

学习说明：

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

学习要点：
- 这条演示的是后处理 bloom 管线，不是解析距离 glow；发光来自已经画好的高亮源图扩散。
- Buffer A 用 `colorRange` 把超出 1 的 HDR 亮度折进 LDR buffer，合成时再还原线性强度。
- Buffer B 把不同 lod/mip 的 blur 结果手工摆进同一张 atlas，模拟多级模糊金字塔。
- Image pass 从 atlas 取回多个尺度的 bloom，小尺度保边缘，大尺度扩半径，再与原图线性相加。
- gamma/linear 转换和 tonemap 是 bloom 观感的一部分，忽略颜色空间会导致发灰或过曝。

练习方向：
- 第一阶段做最小三 pass bloom：Buffer A 生成 HDR 高亮源图，Buffer B 生成模糊 atlas，Image 合成原图与多尺度 bloom。分别保存三阶段截图，确认数据流不是单个解析 glow 公式。
- 第二阶段测试 `colorRange` 压缩/还原。用一个亮圆和一个亮方块设置 1、2、4、8 倍亮度，观察超过 1 的亮度如何在 LDR buffer 中保存、还原并影响扩散半径和能量感。
- 第三阶段设计 atlas 布局。用 3 到 5 个 tile 存不同 lod blur，画出 tile 位置、尺寸、采样 offset 和权重示意，并在 shader 中逐个采回检查，避免 tile 互相污染。
- 第四阶段比较单尺度 blur 和多尺度 blur。记录光晕半径、边缘清晰度、小高光保留、大范围扩散和性能差异，理解 bloom 金字塔为什么比单一大核更实用。
- 第五阶段补颜色空间与 tonemap。分别在 gamma 空间和 linear 空间做合成，再用 Jodie Reinhard 或其他 tonemap 收束亮度，观察发灰、过曝和脏边问题来自哪里。
- 最后与解析 `GLOW TUTORIAL` 做流程对照：公式光晕直接由距离函数发光，后处理 bloom 从屏幕高亮源扩散。迁移到真实场景时还需要亮部阈值、曝光稳定和抗闪烁策略。
- 增加 Buffer A/B/Image 数据检查器。分别显示 HDR 源强度、压缩到 buffer 后的值、每个 atlas tile 的 blur 结果、最终采样权重和 tonemap 前后亮度，建立完整后处理数据流。
- 做 atlas 污染测试。故意移动 tile offset、改变 lod 尺寸或采样边界，观察不同层级互相串色、边缘裁切和 ghost glow，帮助理解为什么手工 atlas 需要严格布局。
- 做阈值/曝光扩展实验。在干净几何源之外加入暗背景纹理和中亮物体，测试 bright-pass 阈值、曝光和 bloom 强度，说明真实场景不能简单对所有颜色模糊。
- 做颜色空间错误案例。故意在 gamma 空间 blur、重复 gamma、漏掉还原 `colorRange` 三种错误版本旁边放正确版本，让学习者能识别发灰、脏边和能量不对的问题。
- 前端学习页建议用流程图连接 Buffer A 源图、Buffer B atlas 和 Image 合成，并提供 tile overlay；这条应作为“后处理 bloom 工程约束”样本，而非普通发光图案。

### 学习拆解与前端展示补充

- 学习入口应是“Shadertoy 约束下的 bloom pipeline”。这篇最适合教 Buffer A HDR 源、Buffer B atlas blur、Image 多尺度合成与 tonemap，而不是教距离场发光公式。
- 前端应提供 Buffer atlas 视图：Buffer A 原始亮度、压缩后 LDR 值、Buffer B 每个 lod tile、tile overlay、最终采样权重和 Image 合成。用户需要看见 bloom 金字塔如何被塞进一张 buffer。
- 调试图建议包括 bright source、colorRange 压缩/还原、多尺度 blur、gamma-space 错误、linear-space 正确、tonemap 前后、Jodie Reinhard 曲线和最终光晕。
- 可交互参数建议包括 source HDR 强度、colorRange、blur radius、lod 权重、tile offset、bright-pass threshold、曝光、tonemap 类型和 gamma/linear 切换。要有 atlas 污染测试模式。
- 前端展示建议：详情页做“后处理数据流”面板，按 Buffer A -> Buffer B atlas -> Image 合成排列；点击任何 tile 显示它的 lod、offset、权重和被最终画面采样的位置。

## 其他信息

### 可复用技巧

- 把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。
- 源图用 `colorRange` 折叠 HDR，合成时再还原，是在 LDR buffer 中保留亮度范围的常见技巧。
- 远 lod 权重更高可扩大光晕半径，同时保留近处清晰边缘。

### 局限

- Tile offset 和 lod 权重都是硬编码，换分辨率或换布局需要同步修改。
- 这个 demo 的源形状非常干净；真实场景还需要亮部阈值、曝光和抗闪烁策略。
- gamma/linear 转换分散在多个 pass 中，移植时容易重复或漏做。

### 二次复查记录

这个 shader 是学习 bloom 管线的好基准，因为它几乎把真实引擎里的 bloom 拆成了 Shadertoy 能承载的最小版本：HDR 源图、模糊金字塔、多尺度合成、tonemap。和 `GLOW TUTORIAL` 相比，它的发光不是解析距离函数，而是从已经画好的高亮几何体扩散出来。学习时应把它归在“屏幕后处理/多 pass 图像处理”，不是单纯的图案 shader。

Buffer A 的关键是用 `colorRange` 在 LDR buffer 中存下超出 1 的高亮信息。Buffer B 的关键是 atlas：不同 lod 的 blur 被摆在同一张 buffer 的不同区域里，避免 Shadertoy 没法自由创建多张 mip 链的限制。Image pass 再从这些 tile 采回多个尺度，并把小半径和大半径 glow 累加。这个设计很适合说明“工程限制会改变算法表达形式”，也就是在 Shadertoy 里用 atlas 手工模拟引擎资源。

这篇还可以用于讲颜色空间。源图和 bloom 合成都在做 gamma/linear 的来回转换，最后用 Jodie Reinhard tonemap 收束亮度。教学时需要提醒：如果只复制模糊核但忽略线性空间和曝光，bloom 往往会变脏、发灰或过曝。

### 质量审计记录

审计结论：这是一个 Shadertoy 约束下的多 pass bloom 管线样本，源码没有明确统一许可证。它适合紧接解析 glow 之后讲，让学习者看到从公式光晕到屏幕后处理扩散的工程差异。

教学拆解应按 Buffer A、Buffer B、Image 三层走：Buffer A 生成压缩进 LDR buffer 的 HDR 源图，Buffer B 用 atlas 存不同 lod 的模糊结果，Image pass 再采回多尺度 bloom、线性合成并 tonemap。重点不只是模糊核，而是资源布局、颜色空间和曝光收束。

质量边界：tile 位置、lod 权重和颜色范围都是 demo 级硬编码；真实项目还需要亮部阈值、稳定曝光和抗闪烁。手册中应补 atlas 示意图，并和 `3s3GDn` 做流程对照。
