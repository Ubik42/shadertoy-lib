# [NV15] Space Curvature

```yaml
id: llj3Rz
name: "[NV15] Space Curvature"
author: iq
source_url: https://www.shadertoy.com/view/llj3Rz
local_folder: assets/love-top-1000/000642-llj3Rz-_NV15_Space_Curvature
render_sample: artifacts/render-samples/llj3Rz-_NV15_Space_Curvature.png
deep_status: reviewed_visual_and_code_restricted_space_curvature_vr_sound_quality
```

## 简介

一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。

## 视觉理解

本地截图可信。画面中央是一颗暗色行星/球体，外沿有蓝色大气辉光；背景是星云和星点；地面不是实体地面，而是一张向中心凹陷的发光网格，表达“空间被质量弯曲”的科幻图示。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 加一个 Sound pass。Image 里有两套求交：球体用解析 `shpIntersect` raytrace，弯曲网格平面用 `rayMarch` 在 `map` 距离场中推进。`sphDistance`、`sphSoftShadow`、`sphNormal` 是 IQ 的球体辅助函数，用来做行星交点、软阴影和大气距离。

背景通过 `fancyCube` 从 2D texture 采样构造近似 cube lookup，再叠加 voronoi 星点和雾状星云。球体表面也不是模型贴图，而是从 texture 噪声中混出陆地、云层和边缘大气。网格的弯曲来自 `map` 中对球体距离/平面的组合：靠近球体时平面高度被压弯，raymarch 后再画线格和光晕。

代码还实现了 `mainVR`，说明它面向 NV15/VR 展示，能从 VR ray origin/ray dir 渲染同一场景。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、SDF 基元、布尔组合与 Raymarching。难度 4，定位：案例样本。

学习说明：

一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。

学习要点：
- 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch，能减少无意义的 marching 成本。
- 网格线可以在变形曲面命中后用局部坐标画出来；弯曲来自命中面的高度场/距离场，不是贴图变形。
- 大气辉光可用视线到球体的距离做解析近似，不必体积积分，适合轻量科幻行星边缘。
- `mainVR` 复用同一 `render` 路径，说明作品可以同时支持普通屏幕相机和 VR ray origin/ray dir。
- 空间弯曲在这里是视觉比喻，适合教学“解析几何 + raymarch 混合”，不应当成物理模拟。

练习方向：
- 先写解析球体求交、法线、软阴影和视线距离大气辉光，单独验证行星边缘和暗面读形。球体是简单几何，解析求交比 raymarch 更直接，也能给后续网格遮挡和辉光提供稳定参照。
- 再写一个平面距离场，让靠近球体的位置按距离下陷，raymarch 命中这张弯曲网格面，并用高度调试色显示凹陷形状。空间弯曲的视觉主体是被质量压弯的网格平面，不是贴图变形；调试色应显示真实命中面的高度变化。
- 在网格命中点的局部坐标上画格线、高光和阴影，对比未弯曲平面、弯曲平面和被球体遮挡后的读感。格线让曲面变形可读，阴影和遮挡让网格与行星处在同一空间中。
- 加入程序星云/伪 cubemap 背景和星球表面噪声，分清背景、行星和空间网格三层视觉职责。背景负责宇宙环境，行星负责质量中心，网格负责空间弯曲隐喻；三层不要互相替代。
- 最后补 `mainVR` 入口，保持普通 render 与 VR render 共用同一套场景函数；文档中标明空间弯曲只是视觉比喻。它没有做广义相对论光线积分，适合讲解析几何 + raymarched deformed plane 的混合管线。
- 增加“假物理 vs 真物理”对照说明。把网格高度凹陷、行星遮挡、大气辉光、背景星云分别列成视觉隐喻层，另列真实 GR 光线弯曲、引力透镜、时空度规没有实现的部分，避免过度解释。
- 做 VR 读感检查。用左右眼 ray origin/ray dir 输入同一个 render，观察中央行星、网格凹陷和背景远景在立体视中是否分层；如果只作为屏幕图，也要知道 VR 入口对空间组织的要求。
- Sound pass 只是氛围补充，不影响图像结构；它不应改变视觉分类。受限授权下只保留学习分析和结构说明，不抽取源码。

### 学习拆解与前端展示补充

- 学习入口应是“解析球体 + raymarched 弯曲网格的混合管线”。这篇不是物理仿真，重点是用行星、凹陷网格和星云背景构成空间曲率的视觉隐喻。
- 前端应提供视觉隐喻拆层：解析球体、行星大气边缘、弯曲网格高度场、网格线、阴影遮挡、星云背景、Sound pass 氛围和 VR 入口。每层都应标明它表达什么，不要写成真实 GR 模拟。
- 调试图建议包括球体解析求交、视线到球距离、网格 `map` 高度、raymarch step count、网格局部坐标、未弯曲/已弯曲对照、普通相机/VR ray 对照和 Sound pass 波形摘要。
- 可交互参数建议包括球体半径、网格下陷强度、网格密度、大气辉光、星云强度、相机模式、VR 预览和 sound 开关。另需在详情页固定显示 iq 授权限制和学习分析用途。
- 前端展示建议：详情页做“假物理拆层”面板，左侧最终图，右侧列出已实现的视觉近似和未实现的真实物理项；下方提供普通/VR 两种相机输出对照。

## 其他信息

### 可复用技巧

- 球体这类简单几何用解析求交，复杂形变平面再交给 raymarch。
- 网格线可以在变形曲面命中后用局部坐标画出来。
- 大气辉光可用视线到球体的距离做解析近似，不必体积积分。
- `mainVR` 可以让 Shadertoy 作品保留 VR 渲染路径。

### 局限

- 空间弯曲是视觉比喻，不是广义相对论物理模拟。
- 背景和星球细节依赖噪声/纹理采样，不是真实天体数据。
- 声音 pass 很小，主要是伴随氛围，不影响图像结构。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、Sound pass、解析 raytrace + raymarch 混合、空间弯曲/VR 技术价值；需要补视觉与音频 pass 的边界。
- Pass / 状态结构：Image 用 `shpIntersect/sphDistance/sphSoftShadow/sphNormal` 解析处理中央球体和大气边缘，用 `rayMarch(map)` 命中被球体压弯的网格平面；`fancyCube` 从两张 2D texture 构造背景星云、星点和星球表面/云层噪声；命中网格后按局部坐标画线格、阴影和光晕。`mainVR` 复用同一 `render` 路径。Sound pass 读取 texture ch0 合成短氛围声，不参与图像。
- 资源判断：没有模型资源；两张纹理是噪声/背景采样源，Sound pass 也是程序合成。画面不依赖外部音乐或视频。
- 预览边界：静帧可信，但没有覆盖 VR path、Sound pass 输出和网格弯曲随相机变化的效果。
- 调试建议：导出普通/VR 视角和 sound WAV；知识库拆“analytic sphere + raymarched deformed plane”“texture-based fake cubemap sky”“visual metaphor physics warning”三个条目。

### 质量审计记录

这篇应作为“宇宙科幻/空间弯曲可视化”的案例，而不是严肃物理模拟或普通星球 shader。画面中的发光网格是对引力空间弯曲的视觉比喻，源码并没有做广义相对论光线积分。

技术结构很清楚：中央球体和大气边缘使用 `shpIntersect`、`sphDistance`、`sphSoftShadow`、`sphNormal` 等解析球体函数；弯曲网格平面用 `map` 和 `rayMarch` 处理；`fancyCube` 用 2D texture 伪造 cubemap 背景和星球表面/云层。Sound pass 是程序氛围声，`mainVR` 复用同一 render 路径，适合标记为 VR 兼容样本。

授权是 iq 严格用途声明，包含禁止训练 AI 模型和复用分发。知识库可保留分析和链接，不应抽取源码。学习书中应把它放在“解析几何 + raymarch 混合”的案例里，强调简单几何优先解析求交，复杂变形再交给 marching。
