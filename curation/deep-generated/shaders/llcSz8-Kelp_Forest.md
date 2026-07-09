# Kelp Forest

```yaml
id: llcSz8
name: Kelp Forest
author: BigWIngs
source_url: https://www.shadertoy.com/view/llcSz8
local_folder: assets/love-top-1000/000176-llcSz8-Kelp_Forest
render_sample: artifacts/render-samples/llcSz8-Kelp_Forest.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是水下海带森林，蓝色水体中有一条大鱼居中游过，后方有多条小鱼、竖直海带和气泡。画面有水下散射、caustics 和柔和背景光，整体偏插画化但空间感完整。

## 代码理解

单 Image pass，带 musicstream 输入但本地截图仍能渲染画面。代码可开关 `FISH_ONLY`、`KELP`、`BUBBLES`。场景对象用 SDF/距离估计组合：`Fish` 用 scale sphere、round box、fin/tail/eye 等局部距离塑形；`Kelp` 用重复 cell 和 twist/sway 做海带；`SmallBubbles` 用重复格和带噪球体生成气泡。

`map(p, rd)` 是重点：对鱼、海带、气泡分别用 `Repeat` 空间分块，并根据 hash 决定当前 cell 是否真正有对象；如果没有对象，用 `SkipCell` 直接跳到下一个 cell，避免在空格中细 march。`castRay` 最多 `MAX_STEPS`，`render` 根据 material id 选择 `FishMaterial`、`BubbleMaterial`、`KelpMaterial`。背景由 `background` 给出水下渐变和 god rays，`WaterSurface` 做水面扰动，`Caustics` 给鱼和海带补光，最后加 fog 混向蓝色水体。

## 重写简介

一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 `SkipCell` 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。

## 可复用技巧

- 大量重复对象不要逐步 march 空区域，cell 为空时直接 `SkipCell`。
- 水下场景的可信度很大程度来自背景梯度、god rays、caustics 和 fog。
- 鱼类材质可以把 body/fin/eye 的距离辅助量保存在自定义 `de` 结构里。
- 用宏开关拆鱼、海带、气泡，方便性能调试和素材学习。

## 局限

- 作者说明完整效果很重，全屏会压垮高端老显卡。
- musicstream 输入没有成为当前截图重点，本地预览可能缺少原始音频响应。
- 角色和海带建模参数多，改造成通用海洋生态系统需要模块化重写。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit、missing-media 和 preview-capability-gap；需要把水下生态 SDF、性能开关和 musicstream 缺口分开记录。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/etheredm/hollywood-principle-breathing-underwater-ether-remix`。没有 buffer、模型、贴图、视频、sound pass 或 volume。
- 核心算法：宏 `FISH_ONLY`、`KELP`、`BUBBLES` 控制场景分支。`Fish()`、`Kelp()`、`SmallBubbles()` 用 SDF/距离估计建模；`map(p,rd)` 通过重复 cell 和 hash 决定当前 cell 是否放置对象，空 cell 直接 `SkipCell()`，减少无效 march。`Caustics()`、`WaterSurface()`、fog 和背景 god rays 负责水下光照氛围。
- 资源判断：缺口是 musicstream；视觉主体完全程序生成，没有真实鱼/海带模型资产。音乐缺失不影响源码和主要视觉学习。
- 当前预览问题：静态截图可看整体水下森林，但不能验证鼠标环视、宏开关和高负载全效果；完整效果性能压力大。
- 知识库用途：适合作为“procedural underwater ecosystem”“SkipCell 加速重复对象”“鱼/海带/气泡 SDF”“caustics + fog 水下氛围”的案例。

## 质量审计记录

审计结论：这篇应归入 procedural underwater ecosystem / repeated-cell SDF scene。它的核心是鱼、海带、气泡在重复 cell 中的程序放置与空 cell 跳过，不是模型资产展示，也不是必须依赖音频的音乐可视化。

教学手册中建议重点讲 `Repeat`、`SkipCell` 和 `de` 结构。`map(p,rd)` 对鱼、海带、气泡分别构造重复网格，用 hash 决定当前 cell 是否存在对象；不存在时用 `SkipCell(q,rd)` 一步跳到下个 cell，避免在空水体里做 200 步细 march。材质上鱼体把 body、tail、eye、fin 等辅助距离存入 `de`，海带和气泡也用 material id 分支；水下氛围由 `background`、`WaterSurface`、`Caustics`、fog 和 Fresnel/SSS 近似共同完成。

质量边界：源码标注 CC BY-NC-SA 3.0；`shader.json` 有 SoundCloud `musicstream`，但主体视觉由程序生成，音频缺失不影响分类。作者说明完整效果全屏很重，学习时可用 `FISH_ONLY`、`KELP`、`BUBBLES` 宏拆开理解性能和模块。
