# Fluid solver

```yaml
id: XlsBDf
name: Fluid solver
author: davidar
source_url: https://www.shadertoy.com/view/XlsBDf
local_folder: assets/love-top-1000/000135-XlsBDf-Fluid_solver
thumbnail: assets/love-top-1000/000135-XlsBDf-Fluid_solver/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simulation
```

## 简介

Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。

## 视觉理解

Fluid solver 是一个单反馈缓冲的彩色 Navier-Stokes 流体演示。缩略图显示的是黑底上大块 RGB 流动旋涡，颜色主要来自速度方向，亮度来自被注入的 ink/dye。

原始标签包括：fluid。

原始描述线索：Single-pass Navier-Stokes solver, from [url=https://hal.inria.fr/inria-00596050/document]Simple and Fast Fluids[/url]

它适合作为“最小单 buffer 流体 solver”学习样本：一个 Buffer A 同时保存速度、密度/压力和染料，Image 只负责把速度方向和墨水量映射成颜色。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 是流体求解器；Image pass 不参与模拟。

主要技术归类为：single-buffer fluid solver、semi-Lagrangian advection、Navier-Stokes approximation、velocity/density/ink state、simplex-noise pen source、pressure-gradient divergence correction、diffusion/viscosity、color-by-velocity。

- GLSL 行数：141
- GLSL 字节数：3568
- 主要函数名：`mainImage`, `pen`, `random3`, `simplex3d`

- bufferReads: 0
- textureSamples: 2
- loops: 0
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- Buffer A 的状态 `c.xy` 是速度，`c.z` 用作局部流体密度/压力场，`c.w` 是 ink/dye 强度。
- 首 10 帧初始化为 `vec4(0,0,1,0)`，给密度一个稳定基线。
- 每帧读取上下左右邻域，计算 laplacian、x/y 差分和速度散度 `div`。
- `c.z -= dt*(dx.z*c.x + dy.z*c.y + div*c.z)` 做质量守恒的 Euler 步进。
- `c.xyw = T(p - dt*c.xy).xyw` 做半拉格朗日 advection，把速度和 ink 从上一帧回溯位置取回。
- `c.xyw += dt * vec3(nu,nu,kappa) * laplacian.xyw` 加黏性/扩散，`c.xy -= K * vec2(dx.z,dy.z)` 用密度/压力梯度压低散度。
- `pen(iTime)` 用 3D simplex noise 生成移动注入点，并根据当前和上一时刻位置差注入速度与染料。
- Image pass 用 `atan(c.y,c.x)` 映射速度方向到彩虹色，再乘以 `c.w/5`，最后叠加 `c.z` 的密度亮度。

### 教学拆解建议

- 适合加入“fluid solver minimal forms”专题，和多 pass 流体、reaction-diffusion、slime mold 区分。
- 如果做前端实验，可先复制状态布局和色彩映射，再决定是否升级压力求解。
- 本地预览要观察 10 帧后状态是否开始演化，首帧附近看不到最终效果。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。

学习说明：

Fluid solver 是一个压缩到单 buffer 的流体模拟参考。它不追求高精度压力投影，而是把 advection、扩散、密度修正、压力梯度修正和移动源都放在一个 pass 内，适合作为前端或 shader 实验中的“够用型流体彩色背景”基础。

学习要点：
- 将速度、压力/密度、染料打包进 RGBA，可以用一个 feedback texture 完成基础流体。
- 半拉格朗日回溯 `T(p - dt*c.xy)` 是稳定流动感的核心，适合低成本实现。
- 用移动噪声点作为持续注入源，比固定鼠标点更适合自动 demo。
- 速度方向转 hue、染料转亮度，是快速可视化流体向量场的常用方式。

练习方向：
- 先用一个 RGBA feedback buffer 分别显示 `xy` 速度、`z` 密度/压力和 `w` ink，确认状态布局不会互相污染。单 buffer solver 的优点是紧凑，缺点是所有物理量共享同一张纹理，任何通道写错都会在下一帧被放大。
- 实现半拉格朗日回溯 `T(p - dt*c.xy)`，只平流速度和 ink，观察稳定流动感如何先于压力修正出现。回溯采样是低成本稳定流体的核心，即使没有完整压力投影，也能先看到“颜色被速度场带着走”的效果。
- 逐步加入上下左右邻域 laplacian 扩散、密度/压力梯度修正、局部散度项和移动噪声笔尖注入，每加一项都保存调试视图。扩散让场变平滑，梯度修正尝试压低散度，噪声笔尖提供持续输入；逐项开关能帮助理解每一项的角色。
- 将 Image pass 改成多种调试视图：速度方向 hue、ink 亮度、压力灰度、散度热力图和最终彩色流体。最终彩色图很容易掩盖数值问题，散度和压力视图能说明 solver 是否只是漂亮地漂移。
- 最后与多 pass 流体 solver 对照，说明单 buffer 方案紧凑但缺少独立 Poisson/Jacobi 压力求解，速度、密度和染料误差会互相耦合。它适合作为“够用型视觉流体”和 solver 部件入门，不是高精度 Navier-Stokes 实现。
- 做初始化与重置测试：前 10 帧基线、手动清空 buffer、改变分辨率、暂停恢复四种情况下，检查速度、压力和 ink 是否回到预期。反馈模拟最怕历史状态不明。
- 建立数值稳定表：`dt`、黏性 `nu`、扩散 `kappa`、压力系数 `K`、分辨率和源强度分别变化时，记录散度、能量衰减、颜色扩散和爆炸风险。流体调参必须有诊断表，不只看画面漂亮。
- 增加鼠标源与自动源对照：噪声笔尖适合自动 demo，鼠标注入适合交互学习。两者都应输出注入位置、速度增量和 ink 增量，避免把源点逻辑混入 solver 主体。
- 做局部 stencil 可视化：选一个像素，显示上下左右采样值、laplacian、dx/dy 和 div 的计算结果。这样能把 Navier-Stokes 近似从黑盒变成可检查的格点运算。
- 前端学习页建议同时显示最终流体、散度热力图、压力/密度和通道布局。单 buffer solver 的教学核心是 RGBA 状态如何跨帧演化。

## 其他信息

### 可复用技巧

- 将速度、压力/密度、染料打包进 RGBA，可以用一个 feedback texture 完成基础流体。
- 半拉格朗日回溯 `T(p - dt*c.xy)` 是稳定流动感的核心，适合低成本实现。
- 用移动噪声点作为持续注入源，比固定鼠标点更适合自动 demo。
- 速度方向转 hue、染料转亮度，是快速可视化流体向量场的常用方式。
- 单 buffer solver 适合做教学或装饰背景，但不要把它当作严格物理模拟。

### 局限

- 压力投影非常近似，没有多次 Jacobi/Poisson 迭代，长时间运行会有数值伪影。
- 没有鼠标交互，源点由 simplex noise 自动驱动。
- 状态全在一个 buffer 中，调参时速度、密度和染料容易相互影响。
- no external media dependency detected

### 二次复查记录

这篇是流体章节里很好的“最小可读 solver”。它比 curl noise 烟雾更接近物理方程，因为状态里确实有速度、密度/压力和染料，并且执行了 advection、扩散、散度相关修正；但它又没有像多 pass 流体那样单独做 Poisson 压力求解。因此教学定位应该是：用一个 buffer 理解流体 solver 的基本部件，以及为什么这种压缩写法会产生近似和耦合问题。

Buffer A 的 RGBA 打包方式非常清楚：`c.xy` 是速度，`c.z` 是密度/压力基线，`c.w` 是 ink/dye。每帧先读上下左右邻域，算 laplacian、x/y 差分和 `div`。随后 `c.z -= dt*(dx.z*c.x + dy.z*c.y + div*c.z)` 做一个质量/密度的局部更新；`c.xyw = T(p - dt*c.xy).xyw` 通过半拉格朗日回溯平流速度和染料；`c.xyw += dt*vec3(nu,nu,kappa)*laplacian.xyw` 加黏性和扩散；`c.xy -= K*vec2(dx.z,dy.z)` 用压力/密度梯度压低局部散度。

移动注入源 `pen(iTime)` 是另一个适合学习的设计。它用 3D simplex noise 生成随时间移动的笔尖位置，再用当前和上一时刻位置差注入速度，并增加 ink。这样 shader 不依赖鼠标也能持续演化，适合自动 demo 和缩略图。Image pass 没有再做模拟，只把速度方向 `atan(c.y,c.x)` 转成色相，把 `c.w` 当作颜色强度，再叠加 `c.z` 的亮度。

和 `MdSczK` 对照时，这篇的局限会很直观：它的压力修正只看局部梯度，没有单独 divergence buffer，也没有多次 Jacobi/Poisson 迭代；RGBA 共用一个 feedback 后，速度、密度和染料的数值误差会互相影响。可是也正因为它紧凑，读者可以在一屏代码里看到“速度场如何搬运自身和颜色”。手册中应把它作为从视觉反馈走向真实 solver 的桥梁，而不是作为高精度流体的终点。

### 质量审计记录

审计结论：这是单 feedback buffer 打包速度、密度/压力和染料的最小流体 solver 案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / minimal fluid solver 节点，用来连接视觉反馈和真正 Navier-Stokes 求解。

教学拆解应围绕 RGBA 状态：`xy` 存速度，`z` 存密度/压力基线，`w` 存 ink；每帧读上下左右邻域算 laplacian、差分和散度，半拉格朗日回溯 `T(p-dt*c.xy)` 平流速度/染料，扩散项模拟黏性，压力/密度梯度粗略压低散度，`pen(iTime)` 用 simplex noise 自动注入移动速度和染料。Image pass 只把速度方向转色相、染料转亮度。

质量边界：没有独立 divergence/pressure pass 和多次 Poisson/Jacobi 迭代，数值耦合和伪影是结构性限制。手册中应把它作为“看懂 solver 部件”的桥梁，再引到多 pass 流体。
