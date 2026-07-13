# Light Propagation Volume

```yaml
id: XdtSRn
name: Light Propagation Volume
author: paniq
source_url: https://www.shadertoy.com/view/XdtSRn
local_folder: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume
thumbnail: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume/thumbnail.jpg
render_sample: artifacts/render-samples/XdtSRn-Light_Propagation_Volume.png
deep_status: reviewed_visual_and_code_lpv_sh_propagation_deep
```

## 简介

一个 Shadertoy 版 `32^3` Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

## 视觉理解

原站缩略图是一个小型 Cornell-box 式 SDF 场景：红墙、蓝墙、白色球体、弯曲白色物体和地面被柔和间接光照亮。画面重点是彩色墙面对白色物体和地面的低频漫反射串色，说明它不是普通 SDF 直射光场景，而是在展示 voxel GI 的光传播效果。

本地截图是黑屏，不能代表原作。这个 shader 需要多个 buffer 在 `32^3` 体素 Light Propagation Volume 中逐帧传播球谐光照；自动 renderer 如果没有正确保持 Buffer C 历史、体素打包尺寸或足够的 settle frames，就容易得到空结果。

## 代码理解与教学拆解

### 当前代码阅读

这是参考 CryEngine 3 Light Propagation Volumes 的 Shadertoy 实现，目标是用一个 `32^3` 体素网格近似 diffuse GI、遮蔽和无限反弹。源码把三件事放在一个工程里：SDF 场景、LPV 数据生成/传播、最终 raymarch 渲染。

Pass 结构：

- Common 定义 `lpvsizei = ivec3(32)`，并提供 2D/3D pack/unpack。`packfragcoord3` 把 3D voxel 坐标线性化，`unpackfragcoord2` 再映射到 2D buffer 坐标。这里是读懂全工程的入口。
- Common 也定义 SDF 场景 `doModel`、材质 `doMaterial`、法线 `calcNormal`、球谐投影/点积/着色 `sh_project`、`sh_dot`、`shade_probe`，以及 ACES tonemap。
- Buffer A 是 geometry volume。它遍历 `32^3` voxel，采样 SDF，靠近表面时写入 `sh_project(normal) * opacity`，相当于把几何遮蔽方向压成低阶球谐。
- Buffer B 是 albedo volume。它在同样的 voxel 位置调用 `doMaterial`，存储后续 bounce 使用的反照率。
- Buffer C 是迭代传播 pass。它把 LPV 的 RGB 三个颜色通道分别分段写入同一张 2D buffer；`fetch_lpv` 会用 `channel * numvoxels` 找到 R/G/B 对应的 SH 系数段。`sample_neighbors` 从六个方向邻居取光，`accum_face` 用 solid angle、geometry volume occlusion 和 albedo bounce 计算传到当前 voxel 的 SH 能量。靠近光源时直接注入 `sh_project(-normal) * lightcolor`。
- Image pass raymarch 原始 SDF 场景，命中后把世界坐标转换到 LPV 归一化坐标，用 `sample_lpv_trilin` 读取周围 voxel 的 SH irradiance，再乘以材质颜色。它还用 `calcFog` 沿视线采样 LPV，让间接光也影响雾化体积。

### 教学拆解

这个 shader 适合放在“多 pass 状态系统”和“全局光照近似”交叉处学习：

1. 先单独理解 3D 体素如何打包进 2D buffer。所有黑屏、错色、闪烁问题都可能来自 pack/unpack 或 channel 分段错位。
2. 再把 LPV 数据分三层：geometry volume 负责遮蔽方向，albedo volume 负责反弹颜色，radiance volume 负责逐帧传播的 SH 光照。
3. 最后读 Image pass，确认最终 SDF 着色不是重新计算 GI，而是把命中点映射回 LPV 采样间接光。

和 path tracing 相比，它牺牲高频准确性，换来固定体素网格上的实时低频漫反射。学习重点是数据组织和稳定传播，不是物理精确。

额外建议把它和 `Path traced GI` 对照学习：path tracing 每个像素沿随机路径采样，噪声高但细节潜力高；LPV 先把世界压进 32^3 体素，再让低阶 SH 光能逐帧扩散，结果更平滑但会光漏。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个 Shadertoy 版 `32^3` Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

学习要点：
- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。

练习方向：
- 第一阶段先实现体素地址系统。写 `packfragcoord3/unpackfragcoord2`，把 `32^3` voxel 坐标映射到 2D buffer，并输出 xyz 坐标渐变、slice id、边界线和反向解码误差；没有可靠布局，后面 LPV 全部不可读。
- 第二阶段拆三类 volume。分别生成 geometry volume、albedo volume、radiance volume 的 debug 视图，明确 geometry 存遮挡/法线，albedo 存反射颜色，radiance 存传播光能；不要把 LPV 当成一个黑盒后期。
- 第三阶段写 geometry volume。对每个 voxel 采样 SDF 场景，靠近表面的 voxel 写入 opacity 和 `sh_project(normal)`，并显示表面厚度、法线方向和 SH 系数；理解低阶 SH 如何表达方向遮蔽。
- 第四阶段写 albedo volume。把 SDF 场景材质映射进 voxel，输出 voxel albedo、材质 id 和空 voxel；观察体素化时薄物体和材质边界如何丢细节。
- 第五阶段只传播一个颜色通道。Buffer C 先只让单色光从一个注入点传播，检查六方向 neighbor sampling、face accumulation、occlusion 和 bounce；确认能量扩散方向正确后再扩展 RGB。
- 第六阶段扩展到 R/G/B 三段 layout。检查 `channel * numvoxels` 的索引没有错位，分别显示 R/G/B radiance slice 和 SH 系数；这一步用于排查最常见的 channel packing bug。
- 第七阶段在 Image pass 中采样 LPV。raymarch 命中原 SDF 后用 `sample_lpv_trilin` 读取 irradiance，并额外沿视线采样雾光；比较无 LPV、单 bounce、持续传播、多帧稳定后的低频 diffuse GI。
- 最后记录 LPV 边界：需要多帧历史、正确 packing、低阶 SH 和 32^3 分辨率约束；天然会有低频、光漏和细节模糊，但它清楚展示了体素 GI 缓存的工程结构。

## 其他信息

### 可复用技巧

- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。
- 用同一个 SDF 场景同时生成体素缓存和最终 raymarch 画面，可以避免 mesh 资产和 UV 展开。
- LPV 很适合做“GI debug view”：单独显示 geometry、albedo、R/G/B radiance channel 和最终采样结果。

### 局限

- 当前本地样本黑屏，后续需单独调试多 buffer 历史、`32^3` 打包尺寸和 Buffer C 传播帧数。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 光泄漏、体素分辨率不足和边界稳定性是 LPV 的天然问题，不能把它当 path tracing 结果。
- 源码把 SDF 场景、体素化、传播和渲染耦合在一个 Shadertoy 工程中，复用时需要拆模块。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，原因包括预览受限、`32^3` LPV、球谐光照、multi-pass propagation 和体素打包复杂度；需要把当前黑屏定位到体积数据链路，而不是视觉内容缺失。
- Pass / 状态结构：Common 定义 `lpvsizei=ivec3(32)`、2D/3D pack/unpack、SDF `doModel`、`doMaterial`、SH 投影/点积/irradiance。Buffer A 把场景采进 geometry volume，存 `sh_project(normal)*opacity`；Buffer B 存 albedo volume；Buffer C 读取 geometry/albedo/上一帧 LPV，按 RGB channel 分三段写 `32^3` radiance volume，`sample_neighbors` 从六方向邻居取 SH，`accum_face` 结合 solid angle、occlusion、反照率和 bounce 传播光。Image raymarch SDF 后用 `sample_lpv_trilin` 或 debug sampling 读取 LPV 给材质着色。
- 资源判断：没有模型、贴图或音频资源；场景和体素光照全程序生成。关键运行要求是 `32^3` 体素到 2D buffer 的尺寸/坐标一致，以及 Buffer C 历史反馈保留。
- 预览边界：黑屏最可能来自 LPV buffer 未初始化/未传播、channel 分段错位或自动 renderer 没有等待传播帧。
- 教学定位：放入“体素 GI / Light Propagation Volume / SH 低频光照 / 多帧传播缓存”章节；后续导出 geometry volume、albedo volume、LPV RGB SH 三段和 Image。

### 质量审计记录

审计结论：这篇应归入 multi-pass voxel GI / Light Propagation Volume / spherical-harmonics radiance propagation。它是低频 diffuse GI 缓存系统，不是 path tracing、screen-space GI 或普通 SDF 直射光 demo。

教学手册中建议按数据链路讲：Common 先定义 `lpvsizei=32^3`、SDF 场景和 `packfragcoord3/unpackfragcoord2`；Buffer A 写 geometry volume，把靠近表面的体素法线投影成 SH 遮蔽；Buffer B 写 albedo volume；Buffer C 把 RGB 三个 radiance channel 分三段存入同一张 2D buffer，并通过 `sample_neighbors/accum_face` 从六方向邻居取 SH 光通量，叠加 occlusion 与 bounce；Image pass raymarch 原 SDF 后用 `sample_lpv_trilin` 采样 LPV 给材质着色。

质量边界：源码未见明确许可证，并引用 CryEngine 3 LPV 论文与注释资料。当前本地黑屏应标为运行链路限制，不应把视觉样本当作算法失败；它需要多帧 Buffer C 历史、正确 3D-to-2D 打包尺寸和 channel 分段一致。学习重点是体素缓存与低阶 SH 传播，LPV 天然会有低频、光漏和分辨率边界。
