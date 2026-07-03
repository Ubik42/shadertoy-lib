# Equi-Angular Sampling

```yaml
id: Xdf3zB
name: Equi-Angular Sampling
author: sjb
source_url: https://www.shadertoy.com/view/Xdf3zB
local_folder: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling
thumbnail: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/Xdf3zB-Equi-Angular_Sampling.md
```

## 视觉判断

本地缩略图是参与介质采样方法对照图：灰色雾状介质中有几个球体和点光源，画面中间有红色竖线分隔。左侧 scattering-distance sampling 噪声更明显，右侧 equi-angular sampling 在点光附近更稳定。它是 rendering technique demo，不是未归类三维美术 shader。

原始标签包括：raymarching, media, homogenous, equiangular。

原始描述线索明确指向 Kulla and Fajardo 的 participating media importance sampling，并说明默认 16 spp，左侧是 scattering sampling，右侧是 equi-angular sampling，鼠标可移动分割线。

## 代码理解

代码结构为 single image pass，复杂度为 medium。它没有外部媒体输入，核心是用同一场景比较两种参与介质采样 PDF 对噪声的影响。

主要技术归类应收敛为：participating media、homogeneous medium、importance sampling、equi-angular sampling、point light volume scattering、Monte Carlo estimator、sampling comparison UI、surface visibility/shadow test。

- GLSL 行数：221
- GLSL 字节数：5693
- 主要函数名：`hash`, `intersectScene`, `intersectSphere`, `mainImage`, `sampleCamera`, `sampleEquiAngular`, `sampleScattering`, `sampleUniform`

- bufferReads: 0
- textureSamples: 0
- loops: 1
- noiseMentions: 2
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 1
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

核心链路：

- `sampleCamera` 固定相机，`intersectScene` 用三个解析 sphere 做遮挡/表面命中测试。
- `sampleScattering` 按均匀介质的指数衰减分布采样距离，PDF 与 `exp(-SIGMA*d)` 成比例。
- `sampleEquiAngular` 先找 ray 上离点光最近的位置，再把 ray segment 的端点转成角度区间，在角度域均匀采样；这样样本会更集中在点光附近。
- `mainImage` 先计算表面直接光，再循环 `STEP_COUNT=16` 个体积样本。分割线左侧调用 `sampleScattering`，右侧调用 `sampleEquiAngular`，其余光照和遮挡逻辑保持一致。
- 每个体积样本连接到点光，若没有被球体遮挡，则按 `SIGMA * particleIntensity * lightIntensity * geomTerm * trans / pdf` 加入估计值。
- `iMouse.x` 控制红色分割线位置，便于交互比较左右两种估计器。

## 重写简介

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。

## 可复用技巧

- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 `dist` 和 `pdf`，主估计器用 `贡献 / pdf` 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。
- 即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

## 局限

- 只实现 homogenous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

## 后续复查重点

- 在 viewer 中拖动分割线，确认 `iMouse.x` 控制是否正常。
- 可补一张说明图：ray、point light、closest point、thetaA/thetaB、sampled distance。
- 如果后续增加采样算法专题页，应把它和 volume path tracing 条目关联。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xdf3zB-Equi-Angular_Sampling.md`
- Local folder: `assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling`
- Thumbnail: `assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg`
