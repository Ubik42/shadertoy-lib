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

## 简介

一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 `SkipCell` 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。

## 视觉理解

截图是水下海带森林，蓝色水体中有一条大鱼居中游过，后方有多条小鱼、竖直海带和气泡。画面有水下散射、caustics 和柔和背景光，整体偏插画化但空间感完整。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，带 musicstream 输入但本地截图仍能渲染画面。代码可开关 `FISH_ONLY`、`KELP`、`BUBBLES`。场景对象用 SDF/距离估计组合：`Fish` 用 scale sphere、round box、fin/tail/eye 等局部距离塑形；`Kelp` 用重复 cell 和 twist/sway 做海带；`SmallBubbles` 用重复格和带噪球体生成气泡。

`map(p, rd)` 是重点：对鱼、海带、气泡分别用 `Repeat` 空间分块，并根据 hash 决定当前 cell 是否真正有对象；如果没有对象，用 `SkipCell` 直接跳到下一个 cell，避免在空格中细 march。`castRay` 最多 `MAX_STEPS`，`render` 根据 material id 选择 `FishMaterial`、`BubbleMaterial`、`KelpMaterial`。背景由 `background` 给出水下渐变和 god rays，`WaterSurface` 做水面扰动，`Caustics` 给鱼和海带补光，最后加 fog 混向蓝色水体。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 `SkipCell` 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。

学习要点：
- 这是 repeated-cell 水下生态系统，不是海面 shader；鱼、海带、气泡都在重复网格中按 hash 随机放置。
- `map(p,rd)` 的关键是空 cell 跳过：当前 cell 没有对象时用 `SkipCell` 直接到下个 cell，避免在空水体里细 march。
- 鱼体、尾鳍、眼睛、鳍等辅助距离保存在自定义 `de` 结构里，材质阶段能按局部部件做颜色、SSS 和 Fresnel。
- 水下可信度主要来自 `background`、`WaterSurface`、`Caustics`、fog、god rays，而不是单个鱼 SDF 多复杂。
- `FISH_ONLY`、`KELP`、`BUBBLES` 宏适合拆模块学习；musicstream 是资源缺口，不是主体视觉依赖。

练习方向：
- 先做一个重复 cell 场景，用 hash 决定每格是否放鱼、海带或气泡，并输出 cell id 调试色。重复网格和 hash 分布要先稳定，否则后面的生态对象会闪烁或同步出现。
- 实现 `SkipCell`，比较开启/关闭时空水体 raymarch 的步数和画面一致性。水下场景里大部分空间是空水体，空 cell 跳过是性能结构，不是小优化。
- 单独写一个简化鱼 SDF，并把 body、tail、eye、fin 距离写进 `de` 调试图。自定义距离结构能把局部部件信息带到材质阶段，方便做鱼身颜色、眼睛和鳍的分支。
- 分别开关鱼、海带、气泡，建立三个模块的性能和视觉贡献记录。鱼负责主体尺度，海带负责纵向空间，气泡负责水体颗粒感，三者承担不同叙事功能。
- 只保留背景梯度、caustics、fog 和 god rays，观察没有复杂几何时水下空间感是否仍成立。水下可信度很大一部分来自环境光、散射和水面扰动，而不是鱼模型细节。
- 做材质分支练习。根据 `de` 结构和 material id 分别给鱼身、鱼眼、尾鳍、海带叶片、气泡加 SSS、Fresnel 或透明边缘，观察局部部件信息如何让生态对象更可读。
- 做质量档位。关闭 caustics、减少鱼/海带出现概率、关闭气泡、降低最大步数，记录画面损失和帧率收益。作者提示全屏较重，学习时必须把宏开关和性能放在一起看。
- 最后处理 musicstream 元数据：记录它是体验层输入，主体视觉由程序几何和水下光照生成。前端分类应优先标 repeated-cell underwater ecosystem，而不是音频可视化；缺音频不应影响主体学习。

### 学习拆解与前端展示补充

- 学习入口应是“重复 cell 生态系统与空 cell 跳过”。这篇不只是鱼、海带、气泡的 SDF 集合，关键是用 hash 在重复网格里放置对象，并用 `SkipCell` 避免在空水体中浪费 march 步数。
- 前端应提供模块开关和步数热力图：鱼、海带、气泡、水下背景、caustics、fog、god rays、water surface。配合 step count 可视化，用户能看到哪些模块贵、哪些模块贡献主要空间感。
- `SkipCell` 教学需要单独面板：显示当前 cell id、对象概率、是否跳过、跳到下个 cell 的距离和开启/关闭时的总步数差。这个优化对大量稀疏重复对象非常有迁移价值。
- 材质调试图建议包括 fish body/tail/eye/fin 的 `de` 距离、kelp mask、bubble fresnel、caustics、fog factor 和最终材质 id。水下可信度应从环境光和散射层讲起，不只看鱼的造型。
- 前端展示建议：详情页做“生态模块 + 性能剖面”双栏，左侧逐层显示鱼/海带/气泡/环境光，右侧显示 cell occupancy 和 ray step histogram；同时标注 musicstream 不是主体视觉依赖。

## 其他信息

### 可复用技巧

- 大量重复对象不要逐步 march 空区域，cell 为空时直接 `SkipCell`。
- 水下场景的可信度很大程度来自背景梯度、god rays、caustics 和 fog。
- 鱼类材质可以把 body/fin/eye 的距离辅助量保存在自定义 `de` 结构里。
- 用宏开关拆鱼、海带、气泡，方便性能调试和素材学习。

### 局限

- 作者说明完整效果很重，全屏会压垮高端老显卡。
- musicstream 输入没有成为当前截图重点，本地预览可能缺少原始音频响应。
- 角色和海带建模参数多，改造成通用海洋生态系统需要模块化重写。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计、资源缺口和预览能力缺口；需要把水下生态 SDF、性能开关和音乐流缺口分开记录。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/etheredm/hollywood-principle-breathing-underwater-ether-remix`。没有 buffer、模型、贴图、视频、Sound pass 或 volume。
- 核心算法：宏 `FISH_ONLY`、`KELP`、`BUBBLES` 控制场景分支。`Fish()`、`Kelp()`、`SmallBubbles()` 用 SDF/距离估计建模；`map(p,rd)` 通过重复 cell 和 hash 决定当前 cell 是否放置对象，空 cell 直接 `SkipCell()`，减少无效 march。`Caustics()`、`WaterSurface()`、fog 和背景 god rays 负责水下光照氛围。
- 资源判断：缺口是 musicstream；视觉主体完全程序生成，没有真实鱼/海带模型资产。音乐缺失不影响源码和主要视觉学习。
- 预览边界：静态截图可看整体水下森林，但不能验证鼠标环视、宏开关和高负载全效果；完整效果性能压力大。
- 知识库用途：适合作为“procedural underwater ecosystem”“SkipCell 加速重复对象”“鱼/海带/气泡 SDF”“caustics + fog 水下氛围”的案例。

### 质量审计记录

审计结论：这篇应归入 procedural underwater ecosystem / repeated-cell SDF scene。它的核心是鱼、海带、气泡在重复 cell 中的程序放置与空 cell 跳过，不是模型资产展示，也不是必须依赖音频的音乐可视化。

教学手册中建议重点讲 `Repeat`、`SkipCell` 和 `de` 结构。`map(p,rd)` 对鱼、海带、气泡分别构造重复网格，用 hash 决定当前 cell 是否存在对象；不存在时用 `SkipCell(q,rd)` 一步跳到下个 cell，避免在空水体里做 200 步细 march。材质上鱼体把 body、tail、eye、fin 等辅助距离存入 `de`，海带和气泡也用 material id 分支；水下氛围由 `background`、`WaterSurface`、`Caustics`、fog 和 Fresnel/SSS 近似共同完成。

质量边界：源码标注 CC BY-NC-SA 3.0；`shader.json` 有 SoundCloud `musicstream`，但主体视觉由程序生成，音频缺失不影响分类。作者说明完整效果全屏很重，学习时可用 `FISH_ONLY`、`KELP`、`BUBBLES` 宏拆开理解性能和模块。
