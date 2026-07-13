# Multiscale MIP Fluid

```yaml
id: tsKXR3
name: Multiscale MIP Fluid
author: cornusammonis
source_url: https://www.shadertoy.com/view/tsKXR3
local_folder: assets/love-top-1000/000698-tsKXR3-Multiscale_MIP_Fluid
thumbnail: assets/love-top-1000/000698-tsKXR3-Multiscale_MIP_Fluid/thumbnail.jpg
render_sample: artifacts/render-samples/tsKXR3-Multiscale_MIP_Fluid.png
deep_status: reviewed_visual_and_code_multiscale_mip_fluid_quality_audited
```

## 简介

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

## 视觉理解

缩略图是一个青绿、蓝紫、灰白混合的粘稠流体表面。中间有深蓝到紫色的竖向流束，周围是被卷入的绿色和灰色液体，表面有类似塑料/凝胶的高光和凹凸遮蔽。它不是单纯的颜色平流，也不是普通 blur；画面里的大涡、小涡、边缘卷曲和表面高度感都指向一个多尺度 feedback simulation。

本地自动截图是灰屏，说明本地链路没有正确形成多 buffer + mipmap 状态。这个 shader 强依赖 buffer mipmap、`textureLod`、feedback 顺序和持续 pump / mouse 交互。没有这些，Image pass 读不到有意义的压力/速度场。

## 代码理解与教学拆解

### 当前代码阅读

这是一个以 mipmap 尺度空间近似流体动力学的多 pass shader。作者在 Image 注释里直接说明：Buffer B 计算 multiscale turbulence 和 curl，Buffer C 做 multiscale vorticity confinement，Buffer D 做 multiscale Poisson solver，Buffer A 做 subsampled advection 和 velocity update，Image 用 pressure/height 做 bump lighting。

Common 是参数中心。`TURBULENCE_SCALES=11`、`VORTICITY_SCALES=11`、`POISSON_SCALES=11` 表示三个子系统都读取 11 个 mip 层级。`ADVECTION_STEPS=3`、`ADVECTION_SCALE=40` 控制平流步长；`VELOCITY_CONFINEMENT`、`VELOCITY_LAPLACIAN`、`DIVERGENCE_MINIMIZATION`、`DAMPING` 控制速度更新；`PUMP_SCALE` 和鼠标参数提供外力。这里的核心思路是把大范围采样交给 mipmap，而不是在每个 pass 里做巨大的随机核。

Buffer B 从 Buffer A 的速度场读取多级 mip。每个尺度 `degree` 对应 `mip = degree` 和 `stride = 2^degree`，用 3x3 stencil 采样该 mip 的 xy 速度。它用一组矩阵核计算 turbulence 向量和 curl 标量，再按权重函数累加。由于 mip 层已经是降采样的低频信息，单个 3x3 stencil 实际代表了更大尺度的流场结构。

Buffer C 读取 Buffer B 的 curl。它对 `abs(curl)` 做梯度，得到涡量强度变化方向，再把方向向量乘以 curl，生成 vorticity confinement force。这个力的作用是给涡旋边缘补能，防止数值扩散把旋涡完全抹平。它同样跨 11 个 mip 级别累加，因此既能增强小涡边界，也能影响大尺度卷动。

Buffer D 做压力/Poisson 近似。它读取 confinement/vorticity 相关量和自身上一帧压力，用多尺度 stencil 得到一个 pressure-like 标量。源码注释说它收敛很快但不是精确解；用于 divergence minimization 时只需要梯度，所以不追求严格 Poisson 收敛。`diff` / pressure gradient 后续在 Buffer A 中参与修正速度。

Buffer A 是主状态更新。它从 turbulence、confinement、pressure、velocity 四个输入取值，在 `RECALCULATE_OFFSET` 模式下做 3 个 advection substeps。每个 substep 重新计算 offset：

`offset = -ADVECTION_SCALE * (ADVECTION_VELOCITY * vel + ADVECTION_TURBULENCE * turb - ADVECTION_CONFINEMENT * confine + ADVECTION_DIVERGENCE * div)`

然后它采样 advected velocity，累加 `delta_v`：速度 Laplacian 提供扩散，confinement 增强涡旋，pressure gradient / divergence minimization 降低散度，damping 抑制爆炸。最后再加 pump 或鼠标力，把新的速度和 advection offset 写回 Buffer A 的 RGBA。

Image pass 把 simulation 变成可看的液面。它从 pressure/height 场的 mipmap 读梯度 `diff(uv, mip)`，跨多个 mip 累积一个更平滑的法线梯度，并用 mip 差分做 cheap occlusion。`BUMP=3200` 把很小的压力梯度放大成强烈凹凸，GGX 高光让表面像凝胶/水膜。默认 `VIEW_VELOCITY` 开启，diffuse 颜色来自速度场 xy，最终叠加 spec 和 occlusion。

### 教学拆解

### 1. 为什么用 mipmap 做流体尺度空间

流体里的大涡和小涡同时存在。若直接在原分辨率上采很大邻域，成本很高；若只看局部 3x3，又看不到大尺度运动。mipmap 已经提供了逐级降采样的低频场，所以同样的 3x3 stencil 在 mip0 是小尺度，在 mip8 就是大尺度。这个 shader 把 mipmap 当成廉价尺度空间。

### 2. Buffer B 的 turbulence/curl 学习点

Buffer B 不直接更新速度，而是分析速度场。turbulence 向量来自速度二阶/混合差分核，curl 标量来自旋度核。每个 mip 层都算一次，再按权重累积。这里很适合教学“同一套局部 stencil 如何通过 textureLod 变成多尺度算子”。

### 3. vorticity confinement 为什么需要

数值平流和扩散会让涡旋越来越软，最后变成糊状。vorticity confinement 用涡量强度梯度找到涡旋边缘，再沿合适方向加力，把卷曲感补回来。缩略图里紫蓝流束边缘的卷曲、青绿色块被拉出舌状形，和 confinement 有直接关系。

### 4. 近似 Poisson 的取舍

完整不可压流体需要求解压力 Poisson 方程，把速度场投影到低散度空间。这里的 Buffer D 不做严格迭代解，而是用多尺度 stencil 快速得到 pressure-like 场，再让 Buffer A 用其梯度做 divergence minimization。视觉流体并不总需要物理精确，只要压力梯度足够抑制爆炸和整体膨胀，就能得到稳定观感。

### 5. Buffer A 为什么做多步 advection

`ADVECTION_SCALE=40` 很大，如果一步直接采，容易跳过细节或不稳定。Buffer A 用 3 个 substeps，并可在每步重新计算 offset。它把速度、turbulence、confinement 和 pressure gradient 混合成平流方向，再反向采样旧速度。这个结构比普通 `uv - velocity * dt` 更复杂，因为平流方向本身也被多尺度力场调制。

### 6. pump 和 mouse 的作用

系统需要持续能量。默认 pump 从屏幕边缘交替注入速度，形成不断卷动的流场；鼠标则在局部根据拖动方向添加速度。没有这些外力，数值扩散和 damping 会让画面趋于平静。对预览器来说，必须跑足够帧数让 pump 形成可见结构。

### 7. Image pass 如何把模拟变成“液体”

状态本身是速度和压力，不一定好看。Image 从压力/height mip 计算梯度，用 bump 和 GGX spec 做高光，用 mip 差分做 occlusion，再用 velocity 作为 diffuse 色。也就是说，最终液态表面感来自“模拟状态 + 材质化解释”，不是 simulation 数值直接等于颜色。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

学习要点：
- textureLod + mipmap 可以把同一局部 kernel 扩展成多尺度分析。
- turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。
- vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。
- 近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。

练习方向：
- 第一阶段做三层 mip 差分。 在 mip0/mip1/mip2 上用同一 3x3 stencil 估计速度差分，理解 `textureLod` 如何把局部核变成多尺度算子。
- 第二阶段显示尺度贡献。扩展到 turbulence/curl 多尺度累积，分别显示每个 mip 层贡献和最终总和，确认大涡和小涡都进入 Buffer B。
- 第三阶段做 vorticity confinement。用 Buffer C 从 curl 强度梯度构造 confinement 力，单独开关它，观察涡旋边缘是否从糊状恢复成卷曲结构。
- 第四阶段加入 pressure-like 近似。在 Buffer D 做 Poisson/pressure 近似，再把 pressure gradient、confinement、turbulence 和 pump 接回 Buffer A。
- 第五阶段拆 Buffer A 更新。把多步 advection、velocity update、mouse/pump 注入和边界处理分别开关，观察哪一项最影响稳定性。
- 第六阶段材质化显示。用 pressure/height 场做 bump normal、occlusion 和 GGX 高光，把“模拟可视化”和“液体表面渲染”拆成两个独立练习。
- 第七阶段写运行边界。它依赖 mipmap、`textureLod`、多帧反馈和通道过滤顺序，是实验性视觉流体，不是入门 Navier-Stokes 求解器。

## 其他信息

### 可复用技巧

- `textureLod` + mipmap 可以把同一局部 kernel 扩展成多尺度分析。
- turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。
- vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。
- 近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。
- 大 advection scale 应拆成 substeps，必要时每步重算 offset。
- 渲染液体时可把 pressure 当 height，用多 mip 梯度做 bump 和 occlusion。

### 局限

- 强依赖 buffer mipmap 生成和 `textureLod`，本地 renderer 兼容性要求高。
- 它是实验性视觉流体，不是严格 Navier-Stokes 求解器。
- mipmap 会引入插值、各向异性和 NPOT 纹理问题，源码注释也列为主要缺点。
- 参数很多，`ADVECTION_SCALE`、confinement、pressure 和 pump 稍有不当就会爆炸或糊掉。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：mipmap scale-space 流体主线样本；本地灰屏但源码和作者注释完整。
- Pass / 状态结构：Buffer B 计算 turbulence/curl；Buffer C 计算 vorticity confinement；Buffer D 近似 Poisson pressure；Buffer A 执行 advection/velocity update；Image 做 bump/spec/occlusion。
- 资源判断：无外部模型、贴图或音频；核心依赖是多 buffer feedback 和 mipmap。
- 预览边界：需要正确生成 buffer mipmap、运行多帧 pump，并保持通道过滤/尺寸一致。
- 教学定位：放入“多尺度流体 / mipmap 尺度空间 / vorticity confinement / 近似压力投影 / 液体材质化”章节。

### 质量审计记录

这篇应作为“系统/流体模拟”的高级样本，而不是液体材质或普通 feedback shader。当前本地灰屏不是内容不可用，而是预览链路没有正确满足多 buffer、mipmap、`textureLod`、多帧 pump 和通道过滤顺序；分类和教学应以源码结构与作者注释为准。

学习价值在于把 mipmap 当作尺度空间：Buffer B 跨 `TURBULENCE_SCALES` 估计 turbulence/curl，Buffer C 跨 `VORTICITY_SCALES` 做 vorticity confinement，Buffer D 跨 `POISSON_SCALES` 做近似 pressure/Poisson，Buffer A 再用 `ADVECTION_STEPS` 和 pump/mouse 更新速度场。Image 只是把 pressure/height 与 velocity 渲染成凝胶液面。

授权要拆开标注：主 shader 注释为 CC BY-NC-SA，Common 中包含 MIT 工具片段和引用来源。手册中应明确它是实验性视觉流体，不是严格 Navier-Stokes 求解器；它适合讲多尺度近似、涡量补偿、压力梯度和材质化解释，不适合当入门流体第一课。
