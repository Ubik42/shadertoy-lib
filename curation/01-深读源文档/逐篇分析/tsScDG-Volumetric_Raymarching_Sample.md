# Volumetric Raymarching Sample

```yaml
id: tsScDG
name: Volumetric Raymarching Sample
author: suyoku
source_url: https://www.shadertoy.com/view/tsScDG
local_folder: assets/love-top-1000/000147-tsScDG-Volumetric_Raymarching_Sample
thumbnail: assets/love-top-1000/000147-tsScDG-Volumetric_Raymarching_Sample/thumbnail.jpg
render_sample: artifacts/render-samples/tsScDG-Volumetric_Raymarching_Sample.png
deep_status: reviewed_visual_and_code_volumetric_raymarch
```

## 简介

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

## 视觉理解

本地截图是一个教学式体积烟/雾场景：深色棋盘地面上有一团绿色到紫色的半透明体积雾，右侧品红点光、左侧绿色点光和上方蓝色点光照亮烟团。烟体内部有 fbm 颗粒和层次，底部贴近地面，顶部向上卷起。画面明确用于展示体积 raymarch + 多点光照，而不是完整自然云景。

原始描述说明这是 simple-ish volume raymarcher，鼠标可移动相机，并提供 `PERFORMANCE_MODE` 供慢设备降低质量。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，核心分成 opaque scene、volumetric SDF、体积积分和局部光源可见性。

关键路径：

- `IntersectOpaqueScene()` 先处理地面、球形灯等不透明物体，得到普通几何深度、材质和法线。
- `QueryVolumetricDistanceField()` 用多个随时间运动的 `sdSphere()` 平滑合并成烟团体积，再叠加 `fbm_4()` 扰动边界。
- `IntersectVolumetric()` 在视线方向寻找进入体积的深度，最大深度受 opaque depth 限制，避免烟雾穿过前景几何。
- `GetFogDensity(position, sdfDistance)` 把 SDF 距离转成密度，内部区域密度高，边界柔和。
- `BeerLambert()` 做吸收衰减；`GetLightVisiblity()` 从体积采样点朝灯光方向二次 marching，估计光在雾内被遮挡的程度。
- `CalculateLighting()` 负责不透明物体直接光照，体积部分则在 `Render()` 的 raymarch loop 中累积散射和吸收。
- `IsColorInsignificant()` 这类早退判断帮助减少无贡献采样。

这个样本适合学习“体积雾如何和普通几何共存”：先求 opaque depth，再在其前方积分体积，并为每个体积采样点估计灯光可见性。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 和 `Volume raycasting`、`VolumetricIntegration`、`Chill Smoke Orb` 建立体积渲染学习路线。
- 抽出 opaque-depth-clamped volume marching 模板。
- 给 viewer 加一个体积类 shader 的步数/性能标记。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

学习要点：
- 体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。
- SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。
- 点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。
- PERFORMANCE_MODE 这类宏适合给体积 shader 保留低端设备路径。

练习方向：
- 第一阶段先实现不透明场景。写 `IntersectOpaqueScene()`，只渲染棋盘地面、灯球和普通几何，并输出 opaque depth、surface id 和 normal；这是后续体积截断的参照。
- 第二阶段构造 SDF 体积骨架。用 `QueryVolumetricDistanceField()` 叠多个平滑 SDF 球，再加入 `fbm_4()` 扰动；单独显示原始 SDF、扰动后边界、密度阈值和体积包围范围。
- 第三阶段实现体积进入/退出。写 `IntersectVolumetric()`，找到视线进入体积的位置，并把最大 marching 距离截断在 opaque depth 前方；用 debug 图证明烟雾不会覆盖前景不透明物体。
- 第四阶段把距离场转成密度。实现 `GetFogDensity()`，调试负距离、近零边界、噪声扰动、密度 falloff 和 alpha；明确 SDF 在这里不是表面命中，而是体积密度骨架。
- 第五阶段做主视线 Beer-Lambert 积分。在 raymarch loop 中累积 transmittance、in-scattered color 和 alpha，分屏显示密度、透射率、累积颜色和最终合成。
- 第六阶段加入彩色点光 visibility。每个采样点朝点光做短 raymarch，估计 `GetLightVisibility()`，比较无 visibility、固定 visibility、二次 marching 三种版本；理解点光照体积时“遮挡层次”来自额外积分。
- 第七阶段做性能矩阵。切换 `PERFORMANCE_MODE`、灯光数量、主步数、light visibility 步数和体积分辨率，记录成本如何接近“主 march x 光照 march”；这是生产级体积优化前必须建立的预算直觉。
- 最后把它归为体积入门进阶：opaque depth 截断、SDF 密度场、Beer-Lambert、点光 visibility 四件事构成核心，暂不涉及真实相函数、多重散射或阴影缓存。

## 其他信息

### 可复用技巧

- 体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。
- SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。
- 点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。
- `PERFORMANCE_MODE` 这类宏适合给体积 shader 保留低端设备路径。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 这是教学体积，不含真实相函数、多次散射、阴影缓存或时间稳定性优化。
- 多点光二次 marching 成本较高，移动端需要降低步数和灯光数量。
- 鼠标相机未在自动截图中抽检。

### 二次复查记录

这篇应作为“体积 raymarch 与普通几何共存”的教学样本。它比 `smoke columns` 更系统：先用 `IntersectOpaqueScene` 得到地面和灯球等不透明深度，再用 `IntersectVolumetric` 找视线进入体积的起点，最终在 opaque depth 之前积分雾体，避免体积错误覆盖前景几何。

体积本体由 `QueryVolumetricDistanceField` 定义，多个 SDF 球平滑合并再叠加 fbm 扰动；`GetFogDensity` 把 SDF 距离转成密度；`BeerLambert` 负责吸收。更进一步，每个体积采样点都会向彩色点光再走一条短 ray，通过 `GetLightVisiblity` 估计光在雾中被遮挡的程度。这就是它比普通屏幕雾更有层次的原因。

教学时应强调它的成本结构：主视线 marching 乘以灯光 visibility marching，点光越多、步数越高越贵。它适合当体积渲染基础骨架，不是生产级多重散射方案。

### 质量审计记录

审计结论：这是体积 raymarch 与不透明几何共存的教学样本，源码没有明确统一许可证。它应作为 `smoke columns` 之后的体积入门进阶，强调 opaque depth 截断、SDF 密度场和点光 visibility marching。

教学拆解应按渲染顺序讲：`IntersectOpaqueScene` 先得到地面/灯球等不透明深度，`IntersectVolumetric` 再找视线进入体积的位置并限制在 opaque depth 前方；`QueryVolumetricDistanceField` 用平滑 SDF 球和 fbm 定义烟团骨架，`GetFogDensity` 转密度，主视线用 Beer-Lambert 积分，每个采样点再向彩色点光走短 ray 估计遮挡。

质量边界：没有真实相函数、多重散射、阴影缓存和时间稳定性；主 marching 乘以 light visibility marching 成本较高。手册中应把它标为体积骨架教程，而不是生产级云雾方案。
