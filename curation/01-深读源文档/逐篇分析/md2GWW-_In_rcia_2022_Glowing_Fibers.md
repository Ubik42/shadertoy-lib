# [Inércia 2022] Glowing Fibers

```yaml
id: md2GWW
name: "[Inércia 2022] Glowing Fibers"
author: Kamoshika
source_url: https://www.shadertoy.com/view/md2GWW
local_folder: assets/love-top-1000/000184-md2GWW-_In_rcia_2022_Glowing_Fibers
render_sample: artifacts/render-samples/md2GWW-_In_rcia_2022_Glowing_Fibers.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

## 视觉理解

截图是黑白灰的发光纤维场：大量细管状线条在画面中心交错、伸展和散焦，亮部像霓虹丝线或高速摄影下的光纤束。画面带明显颗粒、运动模糊和景深采样痕迹，符合 live coding / demoparty shader 的审美。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 引入 music 输入，但主图像代码主要使用 `iTime`、BPM 修正时间和随机种子驱动，没有直接采样音频频谱。`hash12`、`perlin1d`、`stepNoise` 和 `fiberShape` 负责生成纤维沿长度方向的周期性弯曲轮廓。

核心循环分两层：外层 `nS` 次采样用于 motion blur 和 DOF，内层最多 50 次把空间切成一系列纤维平面并做 raycasting。命中后根据 `fiberShape` 的梯度调整法线，用视线、伪光照、随机 ID 和沿线滚动的亮点叠加强发光。`common.glsl` 中保留了相近的 live coding 版本，`image.glsl` 是整理后的主实现。

### 教学拆解建议

- 标签建议：live coding、平面求交、光纤、motion blur、DOF、BPM 时间、非频谱音乐语境。
- 手册中应说明“音频元数据存在”和“代码未直接 FFT 响应”的区别。
- 可补一张截面图，说明平面交点如何被 `fiberShape` 转成弯曲细管。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。

学习说明：

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

学习要点：
- 这篇是 livecoding fiber raycasting：用平面求交近似细管，而不是为每根纤维建真实圆柱。
- 内层约 50 个水平平面先求 ray-plane 交点，再在平面局部坐标中用 `fiberShape` 弯曲中心线。
- 命中条件近似为 `abs(p.x) < width`，几何便宜但需要后续法线修正补视觉可信度。
- `fiberShape` 的差分梯度参与法线修正，让非严格 SDF 的弯曲细线也能有可用高光。
- 外层 `nS=8` 同时承担 motion blur、DOF 镜头抖动和随机曝光，是 demoscene 快速出画质的典型做法。
- `music` 元数据和 BPM 语境存在，但 Image pass 未直接采样 FFT/音频纹理，分类应写作 BPM/演出语境而非音频响应。
- `common.glsl` 保留草稿/原版记录，教学主线应以 `image.glsl` 的 corrected normal 版本为准。

练习方向：
- 第一阶段写单条平面纤维。让 ray 与水平平面相交，再用 `fiberShape(y,time)` 弯曲中心线，输出局部横向距离和命中宽度 debug 色，确认它不是为每根线建真实圆柱。
- 第二阶段扩展到多层纤维。增加 10/25/50 个平面层，给每层随机旋转、偏移和 ID，形成纤维束，同时记录层数增加对噪声、厚度、遮挡和性能的影响。
- 第三阶段加入流动亮点。沿纤维局部坐标叠加时间相位、随机闪烁和黑雾衰减，观察细线如何从静态发光条变成演出版流动丝束。
- 第四阶段修正法线。加入 `fiberShape` 梯度法线修正，对比无修正、有圆截面法线、有梯度修正三版高光，理解非严格 SDF 也能补出可用法线。
- 第五阶段组合镜头采样。把 motion blur、DOF 和随机曝光放进同一个外层采样循环，测试采样数 1/4/8 的差异，保存单帧、运动帧和焦外帧的代表截图。
- 第六阶段区分音乐语境。做一页“music metadata vs actual audio sampling”检查，区分 BPM/演出语境、music 输入元数据和真正 FFT 驱动画面，避免把它归入音频响应案例。
- 第七阶段阅读源码版本。以 `image.glsl` 的 corrected normal 版本为主，`common.glsl` 中的草稿/备份只作为 live coding 过程资料；文档里保留 corrected normal 为什么重要。
- 第八阶段写学习定位。把它放在 livecoding fiber raycasting / plane-intersection tube approximation 下，学习重点是便宜几何近似、法线修正和多采样镜头感。

### 学习拆解与前端展示补充

- 这篇应作为 live coding 光纤近似案例。前端要把“平面求交近似细管”讲清楚：ray 与多个水平平面相交，再在平面局部坐标里用 `fiberShape` 弯曲中心线。
- 几何层建议显示单平面、10/25/50 平面、多层 id、局部横向距离、命中宽度和最终纤维束。这样用户能看到它不是为每根纤维建真实圆柱。
- 法线修正是重点：无修正、圆截面法线、`fiberShape` 梯度修正三版高光要并排。非严格 SDF 也能通过梯度补出可用发光形体，这正是 demoscene 近似的价值。
- music 元数据和实际 FFT 响应要分开。前端应显示 BPM/演出语境、music 输入元数据和“Image pass 未直接采样 FFT”的检查结果，防止归错到音频响应案例。
- 前端展示建议：做成“Glowing Fibers livecoding 拆解台”，包含平面交点、fiberShape 曲线、层数/采样数、法线修正、motion blur/DOF 外层采样、BPM 语境说明和 corrected normal 版本标注。

## 其他信息

### 可复用技巧

- 纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。
- 把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。
- 用曲线函数差分得到局部梯度，可为非 SDF 形状补一个可用法线。
- live coding 作品整理时应区分 common 中的草稿/备份和 image 中的最终主逻辑。

### 局限

- 50 个平面乘多次采样成本较高，画质强依赖采样数。
- 图像 pass 虽有 music 输入元数据，但当前源码没有明确 FFT 驱动，不能当作音频响应 shader 归类。
- 灰阶强噪声是风格的一部分，批量截图的单帧不一定代表动效最佳时刻。

### 二次复查记录

这条应放在“live coding 光纤 / 平面求交近似管线”章节。主实现没有真正采样 `iChannel0` 音频频谱，音乐关系主要体现在注释、BPM=128 的时间校正和原始演出语境。前端可以显示 music 输入，但教学分类不应把它当作频谱响应案例。

核心技巧是用 50 个水平平面近似很多纤维截面。对每个平面先解 `t = -(ros.y+i*0.05)/rds.y`，得到 ray 与该平面的交点，再把 xz 坐标旋转、平铺、按 ID 加随机偏移，用 `fiberShape(p.y,time)` 让纤维中心线沿长度方向弯曲。命中条件只是 `abs(p.x) < width`，所以几何成本比真实圆柱求交低。

画质来自外层 `nS=8` 采样：同一循环同时做 motion blur、DOF 镜头抖动和随机曝光。命中后法线先按圆截面估算，再用 `fiberShape` 的梯度和纤维旋转角修正；流动亮点、闪烁亮点和黑雾衰减叠在一起形成 demoparty 风格的发光丝束。`common.glsl` 保留了法线错误的原版注释，`image.glsl` 是修正后的版本。

### 质量审计记录

审计结论：这篇应归入 livecoding fiber raycasting / plane-intersection tube approximation / BPM-timed motion-DOF sampling。它带 `music` 元数据和演出语境，但主图像源码未直接采样 FFT/音频纹理。

教学手册中建议按“近似几何”讲：外层 `nS=8` 同时做 motion blur 和 DOF；内层 50 个水平平面先求 `t = -(ros.y+i*0.05)/rds.y`，把 ray 与每个平面相交，再把 xz 坐标旋转、平铺、随机偏移。`fiberShape(p.y,time)` 用 1D Perlin 曲线弯曲纤维中心线，命中条件只是 `abs(p.x)<width`，因此用平面截面近似很多细管。命中后用圆截面法线加 `fiberShape` 梯度修正，叠加流动亮点、随机闪烁和黑雾衰减。

质量边界：源码未见明确许可证。metadata 有 `music`，注释有 BPM 和外部音乐语境，但 image pass 没有读取 `iChannel0`；前端应区分“音乐语境/BPM 时间”与“实际音频响应”。`common.glsl` 是原版/错误法线记录，主教学应以 `image.glsl` 的 corrected normal 版本为准。
