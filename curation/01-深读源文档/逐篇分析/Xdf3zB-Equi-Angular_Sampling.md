# Equi-Angular Sampling

```yaml
id: Xdf3zB
name: Equi-Angular Sampling
author: sjb
source_url: https://www.shadertoy.com/view/Xdf3zB
local_folder: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling
thumbnail: assets/love-top-1000/000130-Xdf3zB-Equi-Angular_Sampling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_equiangular_volume_sampling_deep
```

## 简介

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。

在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

## 视觉理解

本地缩略图是参与介质采样方法对照图：灰色雾状介质中有几个球体和运动点光源，画面中间有红色竖线分隔。左侧 scattering-distance sampling 噪声更明显，尤其在点光附近出现颗粒状闪烁；右侧 equi-angular sampling 在点光高贡献区域更稳定。它是明确的 rendering technique demo，不是以美术风格为主的三维场景。

原始标签包括：raymarching, media, homogenous, equiangular。

原始描述线索明确指向 Kulla and Fajardo 的 participating media importance sampling，并说明默认 16 spp，左侧是 scattering sampling，右侧是 equi-angular sampling，鼠标可移动分割线。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 single image pass，复杂度为 medium。它没有外部媒体输入，核心是用同一场景比较两种参与介质采样 PDF 对噪声的影响。这个 shader 的好处是变量很少：均匀介质 `SIGMA=0.3`、每像素 `STEP_COUNT=16`、三个解析 sphere、一个点光、一个左右分割线。学习者可以清楚看到采样分布改变后，估计器噪声如何改变。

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
- `sampleScattering` 按均匀介质的指数衰减分布采样距离，PDF 与 `exp(-SIGMA*d)` 成比例。它关心介质的散射距离，但不直接关心点光在哪里。
- `sampleEquiAngular` 先找 ray 上离点光最近的位置 `delta`，计算最近距离 `D`，再把 ray segment 的端点转成 `thetaA/thetaB` 角度区间，在角度域均匀采样。这样样本会更集中在点光附近，因为点光贡献通常随距离平方迅速变化。
- `mainImage` 先计算表面直接光，再循环 `STEP_COUNT=16` 个体积样本。分割线左侧调用 `sampleScattering`，右侧调用 `sampleEquiAngular`，其余光照和遮挡逻辑保持一致。
- 每个体积样本连接到点光，若没有被球体遮挡，则按 `SIGMA * particleIntensity * lightIntensity * geomTerm * trans / pdf` 加入估计值。
- `iMouse.x` 控制红色分割线位置，便于交互比较左右两种估计器。

### 教学拆解

建议按六层阅读：

1. 先读 `intersectSphere` 和 `intersectScene`。场景只有三个解析球体，遮挡关系简单，方便把注意力放在采样上。
2. 再读 `sampleScattering`。它是均匀介质里常见的指数距离采样，PDF 来自 `exp(-SIGMA*d)` 的截断分布。
3. 再读 `sampleEquiAngular`。把点光投影到视线，找到最近点 `delta` 和距离 `D`，再在角度区间采样，这是整篇的核心。
4. 再读体积估计器。每个样本都连接到点光，做遮挡测试，并用 `贡献 / pdf` 累积，这能解释为什么采样函数必须返回 PDF。
5. 再看左右分割线。两个半屏共用同一光源、场景、遮挡和样本数，只换采样函数，所以噪声差异有可比性。
6. 最后看 `STEP_COUNT=16`。低采样数不是缺陷，而是故意保留噪声，让教学差异更明显。

练习时可以把 `STEP_COUNT` 改成 4、16、64，观察两种方法的收敛差异；再移动点光到远离相机 ray 的位置，看等角采样优势如何变化；最后加入一个 `sampleUniform` 对照，帮助理解“不是所有随机采样都一样”。

### 教学拆解建议

- 在 viewer 中拖动分割线，确认 `iMouse.x` 控制是否正常。
- 可补一张说明图：ray、point light、closest point、thetaA/thetaB、sampled distance。
- 如果后续增加采样算法专题页，应把它和 volume path tracing 条目关联。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：PBR、BRDF、粗糙度与金属度、读 ShaderToy 工程、拆函数与调试。难度 4，定位：进阶样本。

学习说明：

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。

在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

学习要点：
- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 dist 和 pdf，主估计器用 贡献 / pdf 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。

练习方向：
- 第一阶段实现三个解析 sphere、均匀介质、点光源和 `iMouse.x` 左右分割线。确保左右半屏共享同一几何、遮挡、光照和样本数，只改变采样 PDF，这样噪声差异才有可解释性。
- 第二阶段分别写 `sampleUniform()`、`sampleScattering()` 和 `sampleEquiAngular()`。每个函数都返回 `dist` 与 `pdf`，并用调试模式把样本点沿 ray 的位置、pdf 大小和贡献热力图画出来。
- 第三阶段专门图解 equi-angular。画出 ray、点光、ray 到点光的最近点、最近距离 `D/delta`、端点角度 `thetaA/thetaB` 和从角度映射回距离的样本位置，理解为什么样本会集中到点光附近的高贡献区域。
- 第四阶段在主估计器里固定其它因素。每个体积样本都连接点光、做 sphere 遮挡测试、计算散射贡献，并使用 `contribution / pdf` 累积；只替换采样函数，不同时改曝光、相函数或遮挡逻辑。
- 第五阶段做参数表。把 `STEP_COUNT` 调成 4、16、64，并把点光移动到靠近 ray、远离 ray、被球体遮挡和位于体积外四种位置，记录 scattering-distance 与 equi-angular 的噪声差异何时最明显。
- 最后写清算法边界：它覆盖 homogeneous medium + point light 的采样对比，不包含异质介质、多光源、多重散射或复杂相函数。适合放在体积路径采样章节，不作为美术体积云模板。

## 其他信息

### 可复用技巧

- 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。
- 点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。
- 采样函数必须同时返回 `dist` 和 `pdf`，主估计器用 `贡献 / pdf` 保持无偏或近似无偏。
- 鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。
- 即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

### 局限

- 只实现 homogenous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；这是少见的明确算法教学 shader，虽然不是华丽视觉案例，但对体积渲染学习价值很高。
- Pass / 状态结构：单 Image pass；没有外部输入；`iMouse.x` 控制左右分割线；`STEP_COUNT=16` 固定样本数用于对比噪声。
- 源码关键点：`sampleScattering` 做截断指数距离采样；`sampleEquiAngular` 用点光到 ray 的最近点和角度区间生成距离样本；主估计器对每个体积样本连接点光、做遮挡测试，并按 PDF 归一化贡献。
- 资源判断：没有模型资源和媒体资源，场景由三个解析 sphere 和程序点光组成。
- 教学定位：参与介质重要性采样案例，重点是采样 PDF 如何影响点光体积散射的噪声分布。

### 质量审计记录

审计结论：这是参与介质 equi-angular sampling 的明确算法教学 shader，应放在 natural.clouds-fog-volume / volumetric importance sampling 节点。它的目标不是体积美术，而是在同一场景中对比 scattering-distance sampling 与点光等角采样的噪声分布。

教学拆解应严格围绕估计器：`sampleScattering()` 按均匀介质的截断指数分布采样距离，关注散射概率；`sampleEquiAngular()` 把点光投影到相机 ray，计算最近点、最近距离和 `thetaA/thetaB`，在角度域均匀采样，因此样本更集中到点光高贡献区域。主循环每个样本都要连接点光、做球体遮挡测试，并用 `contribution/pdf` 累积。左右分割线共用场景、光照和样本数，只替换采样 PDF，这是非常干净的算法对照设计。

质量边界：只覆盖 homogeneous medium + point light，不包含异质介质、多光源或复杂相函数。手册中应配 ray/light/closest-point/theta 区间图，作为体积路径采样章节的重点案例。
