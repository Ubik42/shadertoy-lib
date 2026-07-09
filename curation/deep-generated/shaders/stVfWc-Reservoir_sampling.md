# Reservoir sampling

```yaml
id: stVfWc
name: Reservoir sampling
author: iq
source_url: https://www.shadertoy.com/view/stVfWc
local_folder: assets/love-top-1000/000118-stVfWc-Reservoir_sampling
thumbnail: assets/love-top-1000/000118-stVfWc-Reservoir_sampling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_reservoir_ao
draft_source: curation/generated/shaders/stVfWc-Reservoir_sampling.md
```

## 视觉判断

缩略图是一个白色石质神庙/廊柱场景，黑色背景下有明显的台阶、屋檐、柱身分段和内侧阴影。视觉主体并不是“炫技的建筑建模”，而是用一个几何细节足够丰富、遮挡关系足够密集的场景来比较 ambient occlusion 采样质量：柱廊内侧、屋檐下方和台阶接缝处最容易暴露噪声、漏光和时间抖动。

这个 shader 的学习重点应放在“同样每像素只付出很少 AO 射线成本，如何通过 reservoir 在空间和时间上复用更有价值的样本”。画面本身像一张灰白 AO/材质预览图，调色很克制，正好让学生把注意力集中在噪声、阴影稳定性和样本复用策略上。

## 代码理解

这是一个多 Buffer 的 reservoir ambient occlusion 实验。作者说明它是对 ReSTIR 中 reservoir 部分的宽松实现，没有实现 PDF resampling；因此它更适合作为“sample reuse 思路入门”，不是严格论文复现。

核心数据结构在 Common 中：`Reservoir` 保存 `y`、`wsum`、`m`。`y` 不是三维向量，而是把半球/球面方向量化到 Fibonacci sphere 后得到的 float ID；`wsum` 是累计权重；`m` 是参与合并的样本数量。`combineReservoirs` 用 `frand()*(a.wsum+b.wsum)<=a.wsum` 在两个 reservoir 的候选方向之间按权重抽一个，同时累加权重和样本数。这就是整套 shader 的最小 reservoir 核心。

Pass 结构可以按数据流读：

- Common：定义随机数、cosine hemisphere sampling、Fibonacci 方向编码/解码、场景 SDF、法线、相机、G-buffer 打包与解包。
- Buffer A：渲染当前帧 G-buffer，并对每个命中像素发射 1 条随机 AO/visibility ray。它把方向 `nor_to_id(dir)`、是否无遮挡 `sha`、法线 ID、物体/距离数据打进 RGBA。
- Buffer B：时间复用。它重建当前像素的世界坐标，用上一帧相机矩阵投影回历史屏幕位置，读取上一帧 reservoir；如果物体 ID 仍匹配，就和当前 reservoir 合并，并对历史 `m` 做上限 clamp。
- Buffer C / Buffer D：空间复用。它们各自从邻域采 32 个像素，检查深度差小于当前距离的 10%、法线夹角小于约 25 度，才合并邻居 reservoir。C 和 D 连续做两轮，让样本在局部表面上传播。
- Image：读取最终 reservoir，并在左右分屏中比较朴素少量 AO 采样和 reservoir 结果。右侧可以直接用 `r.wsum/r.m`，也可以在 `UNBIASED` 分支里重新沿 reservoir 方向打一条 ray。

这里最值得学习的是它没有共享“已经算好的光照值”，而是共享“值得再次尝试的采样方向”。在 AO 语境中，一个未被遮挡的方向就是有价值的信息；把这个方向传播给相邻像素和未来帧，能让低样本数画面更快接近干净结果。

## 重写简介

神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 reservoir AO 的噪声差异。适合学习 ReSTIR/Reservoir 思想在 Shadertoy RGBA buffer 限制下的简化实现。

## 教学拆解

学习时可以按四层推进：

1. 先把它当普通 SDF 场景读：`map`/`raycast`/`calcNormal` 负责神庙、柱体、台阶和屋檐，视觉复杂度只是为了提供遮挡测试场。
2. 再读 Buffer A：每个像素只有一个初始候选方向，`sha` 表示这条方向是否无遮挡，G-buffer 还要同时塞下法线、物体 ID 和距离。
3. 再读 Buffer B/C/D：时间复用解决“上一帧有没有可借的方向”，空间复用解决“邻近表面有没有可借的方向”。深度/法线/物体 ID 检查就是样本有效性边界。
4. 最后读 Image pass 的对比逻辑：左侧是同成本少样本 AO 或 ground truth 对照，右侧是 reservoir 聚合结果；这能让学生直观看到“采样方向复用”和“光照结果模糊”之间的区别。

这个案例还适合讲 Shadertoy 工程限制：RGBA32F 不够存完整结构体，所以方向和法线都被压成 Fibonacci sphere ID；上一帧相机矩阵也塞进 buffer 的前三个像素，供时间重投影使用。

## 可复用技巧

- Reservoir 的最小形式可以只保存候选、权重和样本数；先理解这个结构，再扩展到 direct lighting、visibility 或 importance sampling。
- 空间复用必须有有效性检查。至少要比较深度、法线和材质/物体 ID，否则会把不同表面的采样方向错误传播。
- 时间复用要能从当前世界点投影回历史屏幕位置，并保存历史相机信息；这比简单读取上一帧同屏幕像素可靠。
- 在 buffer 通道紧张时，可以把单位方向量化成 Fibonacci sphere ID，用一个 float 存储，再解码回近似方向。
- 教学演示中使用左右分屏对比非常有效，可以直接说明“同样 ray 数下 reservoir 更干净，但也可能引入偏差”。

## 局限

- 作者明确说明这不是严格 ReSTIR 实现，没有做 PDF resampling，数学上可能有偏差。
- `UNBIASED` 关闭时直接使用 `r.wsum/r.m` 会更干净但不严格；打开后重新 raycast 更合理但噪声更明显。
- 空间合并只用经验性的深度/法线阈值，不适合直接当生产级 sample validation。
- 场景是程序 SDF，没有模型资源；外部纹理主要是 blue-noise/随机采样辅助，不是几何或材质资产。
- 若本地 renderer 的 buffer feedback、float 精度或历史帧顺序不一致，reservoir 结果会明显退化。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：优先级 96；这是少数直接围绕 ReSTIR/reservoir 思想的 shader，适合补进“采样、时间复用、空间复用”教学主线。
- 视觉复查：缩略图为灰白神庙廊柱 AO 场景，遮挡集中在柱廊、台阶和屋檐内侧。画面服务于 AO 质量比较，不是模型资源展示。
- Pass / 状态结构：Buffer A 生成初始 G-buffer 和 1 条 AO 候选方向；Buffer B 做历史相机重投影和 temporal reservoir reuse；Buffer C/D 各做一轮 32 邻域 spatial reservoir reuse；Image 读取最终 reservoir 并分屏对比朴素 AO 与 reservoir AO。
- 源码关键点：`Reservoir(y, wsum, m)`、`combineReservoirs`、`nor_to_id/id_to_nor`、`store_gbuffer/read_gbuffer`、`camera_to_raster/raster_to_camera` 是理解这份 shader 的主轴。
- 资源判断：没有模型资源；神庙由 SDF/raycast 程序生成，外部贴图用于随机/blue-noise 采样。
- 后续可扩展笔记：拆成“Reservoir sample reuse 最小数学结构”“Fibonacci sphere 方向打包”“temporal reprojection validation”“spatial reuse validity heuristics”四篇技术卡。

## 质量审计记录

- 分类确认：应归入多 pass feedback/采样复用/Reservoir AO 章节。它不是建筑建模案例，神庙只是提供复杂遮挡测试场。
- 技术可信度：现有分析准确覆盖 Reservoir(y,wsum,m)、Fibonacci 方向打包、Buffer A 初始候选、Buffer B temporal reuse、Buffer C/D spatial reuse 和 Image 对比。需要保留“非严格 ReSTIR/PDF resampling 缺失”的边界。
- 学习价值：适合讲现代实时渲染中的样本复用思想。读者能理解复用方向而不是模糊结果的差别。
- 对照关系：可与 path tracing accumulation、temporal AA、blue-noise AO 和 ReSTIR direct lighting 概念对照；本例负责 Shadertoy 中 reservoir 最小实现。
