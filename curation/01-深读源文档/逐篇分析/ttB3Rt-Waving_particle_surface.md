# Waving particle surface

```yaml
id: ttB3Rt
name: Waving particle surface
author: jaszunio15
source_url: https://www.shadertoy.com/view/ttB3Rt
local_folder: assets/love-top-1000/000156-ttB3Rt-Waving_particle_surface
render_sample: artifacts/render-samples/ttB3Rt-Waving_particle_surface.png
deep_status: reviewed_visual_and_code_cc_by_3
```

## 简介

一个多 pass 粒子波面 shader。它在 Buffer A 中用格点噪声驱动大量软圆粒子形成起伏表面，再通过 B/C/D/Image 四次 3x3 距离相关 blur，把点阵扩散成青绿色发光曲面。

## 视觉理解

截图是暗色背景上的青绿色粒子波面。大量点状粒子形成起伏的曲面/网格，中心有较亮的波纹边缘，经过多次模糊后呈现柔和光雾。

## 代码理解与教学拆解

### 当前代码阅读

多 pass 结构：Common 提供 hash、noise 和 blur；Buffer A 生成主粒子系统；Buffer B/C/D 和 Image 连续对上一 pass 做模糊。源码注释说明 A 是 main particle system，后续 pass 是 blur 链。

Buffer A 中 `surfaceParticles(uv,pixelSize)` 先取当前格 `rootUV=floor(uv)`，再遍历周围 `[-PARTICLE_ITERATIONS, PARTICLE_ITERATIONS]` 的邻近格。每个格的粒子中心由 `cellPointFromRootUV` 计算：用 `noise2_3(vec3(rootUV*.07 + iTime*.3, ...))` 得到随时间变化的 displacement，乘以迭代尺度后加回 rootUV。`len=dot(displacement,displacement)` 还用于颜色衰减，让移动强的点变暗/变亮。

`particleFromUVAndPoint` 计算当前像素到粒子中心的距离，并用 `smoothstep(PARTICLE_RADIUS, PARTICLE_RADIUS2, dist)` 得到圆形软粒子。开启 `RANDOMIZED_SIZE` 后，每个 rootUV 的 hash 会扰动粒子大小。所有邻近粒子相加后乘 `PARTICLE_COLOR` 和 `BRIGHTNESS`，再用 vignette 与 smoothstep 做初步后处理。

Common 的 `blur` 是 3x3 采样，blurStrength 随离屏幕中心距离增加：`pow(distance(uv,.5), BLUR_RANGE) * resolution.x/100 * BLUR_STRENGTH`。Buffer B blur A，C blur B，D blur C，Image blur D，相当于四级径向增强模糊，最终得到发光波面。

### 教学拆解建议

- 可作为“stateless particles”样本，与反馈粒子/物理粒子分开归类。
- 教学书中补一张对比：单 pass 点阵、一级 blur、四级 blur 的视觉差异。
- 如果要扩展交互，可优先把 `cellPointFromRootUV` 的噪声场接入鼠标或音频。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个多 pass 粒子波面 shader。它在 Buffer A 中用格点噪声驱动大量软圆粒子形成起伏表面，再通过 B/C/D/Image 四次 3x3 距离相关 blur，把点阵扩散成青绿色发光曲面。

学习要点：
- 粒子表面可按网格 cell 遍历邻域生成，不需要存粒子状态。
- 3D 噪声输入 (rootUV,time,secondary) 能让格点中心持续波动。
- 多 pass 反复应用小核 blur，可近似更宽的 glow。
- blurStrength 随离中心距离变化，能让边缘更柔、中心更清晰。

练习方向：
- 第一阶段复刻 stateless cell 粒子表面。按 `floor(uv)` 遍历邻近 cell，用时间噪声决定每个格点粒子中心，再用 soft circle 画点；先只输出单 pass 点阵，不开任何 blur。
- 第二阶段做粒子数据调试图。单独显示 cell id、粒子中心、displacement 长度、随机半径和当前像素最近粒子，确认粒子运动来自程序噪声场，而不是 buffer 历史或真实粒子速度。
- 第三阶段分阶段加入 blur。输出无 blur 点阵、一级 3x3 blur、两级 blur、四级多 pass blur 四张图，观察发光波面主要如何由后处理扩散出来，而不是点本身就有体积。
- 第四阶段调关键参数。修改 `PARTICLE_ITERATIONS`、粒子半径、亮度、噪声速度、blurStrength 与离中心距离关系，记录粒子密度、中心清晰度、边缘雾化和性能之间的平衡。
- 第五阶段改写 `cellPointFromRootUV`。让鼠标、音频幅度或自定义场影响噪声位移和粒子半径，比较程序粒子波动、音频驱动波面和有历史状态的 feedback 粒子之间的差别。
- 最后写清边界：它没有真实粒子状态、碰撞、速度积分或物理波面；主体运动来自每帧重算的噪声位移，发光体积感来自多 pass blur 链。
- 做 pass 链路图：Buffer A 点阵、Buffer B 一级模糊、Buffer C 二级模糊、Buffer D 三级模糊、Image 最终模糊分别截图。多 pass glow 的学习价值就在逐级扩散过程。
- 建立成本预算表：邻域粒子遍历次数、分辨率、blur pass 数量、每 pass 采样数和最终帧耗时。无状态粒子本身不一定贵，连续模糊链才是主要成本来源。
- 做视觉替代方案：单 pass 大半径 soft circle、单 pass bloom 近似、多 pass 3x3 blur 三版对比。这样能说明为什么作者选择多级小核 blur，以及这种选择的替代成本。

## 其他信息

### 可复用技巧

- 粒子表面可按网格 cell 遍历邻域生成，不需要存粒子状态。
- 3D 噪声输入 `(rootUV,time,secondary)` 能让格点中心持续波动。
- 多 pass 反复应用小核 blur，可近似更宽的 glow。
- blurStrength 随离中心距离变化，能让边缘更柔、中心更清晰。

### 局限

- 多 pass blur 成本和延迟都高于单 pass 粒子。
- 粒子没有持久状态，运动完全由噪声场决定。
- 颜色和粒子参数固定，缺少交互或音频响应。

### 二次复查记录

Waving particle surface 应放在“无状态程序粒子表面 + 多级 glow blur”的分支。它看起来像一张流动粒子网，但 Buffer A 并不保存粒子状态；每帧都按网格 cell 和时间噪声重新计算粒子中心。后续多 pass blur 才把点阵扩成柔和发光波面。

`surfaceParticles` 先把 uv 放大并取 `rootUV=floor(uv)`，再遍历周围 `[-PARTICLE_ITERATIONS, PARTICLE_ITERATIONS]` 的邻近 cell。每个 cell 的粒子中心由 `cellPointFromRootUV` 计算：`noise2_3(vec3(rootUV*.07 + iTime*.3, ...))` 给出随时间变化的 displacement，乘以迭代尺度后加回 cell。`particleFromUVAndPoint` 用当前像素到中心的距离和 `smoothstep` 生成软圆点，并可用 hash 扰动粒子大小。

Buffer B/C/D/Image 都调用 Common 里的 `blur`，每次只是 3x3 采样，但连续四级叠加后形成更宽的 glow。`blurStrength` 随离屏幕中心距离增长，所以中心保留更多点状结构，边缘更雾化。教学上应强调：主体运动来自噪声位移，发光体积感来自多 pass blur，而不是真实粒子历史或物理波面。

### 质量审计记录

审计结论：这是 CC BY 3.0 授权的无状态程序粒子表面 + 多级 blur 案例。它看起来像波面粒子系统，但粒子位置每帧由 cell 和噪声重算，发光体积感来自后续 blur 链。

教学拆解应先讲 Buffer A：`surfaceParticles` 遍历邻近 cell，`cellPointFromRootUV` 用时间噪声给每个 cell 粒子中心位移，`particleFromUVAndPoint` 用 soft circle 画点。再讲 Buffer B/C/D/Image 连续调用 Common `blur`，用四级 3x3 blur 扩展 glow，且 blurStrength 随离中心距离增大。

质量边界：没有真实粒子状态或物理波面；多 pass blur 有成本和延迟。手册中应与 Magic Particles 区分：本条是 stateless particles + blur，Magic Particles 是 feedback 拖尾。
