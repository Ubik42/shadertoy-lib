# Full Scene Radial Blur

```yaml
id: XsKGRW
name: Full Scene Radial Blur
author: Shane
source_url: https://www.shadertoy.com/view/XsKGRW
local_folder: assets/love-top-1000/000177-XsKGRW-Full_Scene_Radial_Blur
render_sample: artifacts/render-samples/XsKGRW-Full_Scene_Radial_Blur.png
deep_status: reviewed_visual_and_code
```

## 简介

一个展示全场景径向模糊/god rays 后处理的 shader。Buffer A 只负责提供高对比 raymarched lattice，Image pass 沿屏幕焦点方向重复采样并衰减累积，让整个场景像被强光从焦点向外拉伸。

## 视觉理解

截图是一个被强烈径向拖曳的抽象场景，中心偏右形成黑色焦点，橙色和灰色结构向外放射，效果接近 god rays / radial blur。它把一个简单 raymarched lattice 场景处理成早期 demo 风格的强光拖影。

## 代码理解与教学拆解

### 当前代码阅读

两 pass。Buffer A 生成底图场景：`map` 是正弦 lattice 表面，带小 bump 和三平面纹理；`logBisectTrace` 用 Nimitz 风格 log-bisection 追踪难命中的超越函数表面；命中后使用四面体法线、tri-planar bump、AO、soft shadow、fresnel 和暖色背景。相机沿 `camPath(iTime)` 前进，并把 ray 随时间旋转。

Image pass 才是作品重点。它从当前像素 `uv` 出发，计算指向伪光源焦点的 `dTuv`，先取原图 0.25，再用 `SAMPLES = 24` 沿径向方向逐步采样 `iChannel0`，每次乘以衰减中的 `weight`。采样前用 hash jitter 打散 banding，最后乘一个以焦点为中心的 spotlight，再 smoothstep 和 sqrt。

### 教学拆解建议

- 标签建议：radial blur、god rays 近似、屏幕空间后处理、sample jitter、log bisection、lattice 底图。
- 手册中应用一张采样路径图解释 `uv -> dTuv -> weighted accumulation`。
- 可与真实体积光区分：本条没有深度遮挡和散射积分。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个展示全场景径向模糊/god rays 后处理的 shader。Buffer A 只负责提供高对比 raymarched lattice，Image pass 沿屏幕焦点方向重复采样并衰减累积，让整个场景像被强光从焦点向外拉伸。

学习要点：
- 这条的主线是 Image pass 屏幕空间径向采样，Buffer A 的 lattice 只是提供高对比输入底图。
- `tuv = uv - .5 - l.xy*.45` 决定屏幕焦点，`dTuv = tuv*density/SAMPLES` 决定每次回采样方向和跨度。
- 24 次沿 `uv - focus` 方向取样并按 `weight *= decay` 衰减，形成 demo 风格 god rays / radial blur。
- hash jitter 用来打散低样本径向采样的条带，spotlight 乘法负责把视觉注意力压回焦点。
- 这个效果没有深度遮挡、体积散射和真实灯光投影，本质是可移植的屏幕空间后处理。

练习方向：
- 第一阶段写最小 radial blur。用高对比测试图实现 `uv -> focus -> dTuv -> weighted accumulation`，并画出每个像素的采样路径、焦点位置、回采样方向和样本编号。先确认屏幕空间采样结构。
- 第二阶段量化采样成本。把 sample 数从 8、16、24、48、96 逐级增加，记录条带、成本、拖影长度、亮度损失和低端设备可接受范围。径向模糊很容易用样本数换质量，需要明确预算。
- 第三阶段加入 jitter。开关 hash jitter、时间抖动、固定随机偏移和无抖动，对比低样本下的放射状 banding、噪点、闪烁和时间稳定性。Jitter 是减少条带，不是增加真实体积信息。
- 第四阶段整理核心参数。分别调 `density`、`decay`、`weight`、曝光、spotlight 半径和焦点位置，输出参数表说明它们如何控制 god rays 亮度、尾迹长度、焦点聚拢感和画面过曝。
- 第五阶段替换输入底图。把同一个 Image pass 接到 lattice、文字、亮点粒子、普通场景图、暗背景高光和低对比图，验证径向模糊后处理与底图内容解耦，同时记录哪些输入最适合产生光束。
- 第六阶段拆 Buffer A 与 Image pass。先把 Buffer A 当作任意高对比素材，再把 Image pass 单独套到其他图上；教学里应强调学习主线是径向采样，lattice 只是测试底图。
- 第七阶段做遮挡对照。加入一张简单 depth 或 mask 图，模拟有/无遮挡版本，观察屏幕空间径向 blur 缺少深度遮挡时会产生的穿透感。这个练习帮助理解它和真实 god rays 的差距。
- 第八阶段写边界。说明它是屏幕空间径向采样后处理，没有真实体积散射、灯光投影或几何遮挡；复杂场景需要另加深度/遮挡信息或体积光模型。

## 其他信息

### 可复用技巧

- 径向 blur 最好拆成独立 Image pass，输入可以是任意场景 buffer。
- 每个像素沿 `uv - focus` 方向多次回采样即可得到 god rays 基础形态。
- 少样本 radial blur 必须加 jitter，否则会出现明显条带。
- blur 场景底图应保持简单高对比，复杂材质会被拖影吞掉。

### 局限

- 焦点跟随的是伪光源屏幕偏移，不是真实投影出来的灯位。
- 后处理不会考虑遮挡体积，只是屏幕空间拖影。
- 24 次采样对全屏后处理仍有成本，移动端需要降样本或分辨率。

### 二次复查记录

这条应放进“屏幕空间后处理与径向采样”章节。它的结构非常适合教学：Buffer A 只提供一个高对比底图，Image pass 才是主题。后处理从当前 `uv` 出发，计算 `tuv = uv - .5 - l.xy*.45`，再用 `dTuv = tuv*density/SAMPLES` 得到每次回采样的步长，循环 24 次向焦点方向取样并乘以递减权重。

Buffer A 本身也有可讲点。底图是一个正弦 lattice 表面，`map` 使用超越函数，不是标准 signed distance。作者因此采用 Nimitz 风格 `logBisectTrace`，当符号跨越但没有准确命中时再用二分 refine。这个部分可以作为“复杂隐式曲面不一定能用普通 sphere tracing”的旁支案例。

不过手册主线应强调后处理的可移植性：径向 blur 不关心底图来自 raymarch、模型渲染还是贴图，只要有高对比输入即可。`hash(uv + fract(iTime))` 的 jitter 用于打散 24 样本产生的条带，最后的 spotlight 乘法把注意力压回焦点附近。它适合说明很多 demo 风格 god rays 其实是屏幕空间采样，不是体积光照。

### 质量审计记录

审计结论：这篇应归入 screen-space radial blur / god-rays approximation。Buffer A 的 raymarched lattice 是输入素材，Image pass 的径向采样才是学习主线。

教学手册中建议先讲 Image pass：`tuv = uv - .5 - l.xy*.45` 决定屏幕焦点，`dTuv = tuv*density/SAMPLES` 决定回采样方向和跨度，24 次循环中逐步 `uv -= dTuv` 并按 `weight *= decay` 衰减累积，hash jitter 用来打散低样本条带。随后再补充 Buffer A：它用非标准隐式 lattice 和 `logBisectTrace` 生成高对比底图，说明后处理输入可以来自任意渲染结果。

质量边界：依赖一张纹理和 buffer pass；源码未见明确许可证。这个 god rays 没有深度遮挡、体积散射或真实灯光投影，焦点也是屏幕空间伪光源。它的价值在可移植的后处理采样模式，而不是真实体积光模型。
