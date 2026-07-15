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

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
函数 f流体状态更新(像素坐标, 帧号, 时间, 上一帧状态):
    [1] 如果 帧号<10: 返回 (速度=(0,0), 密度=1, 墨水=0)
    中心, 上, 右, 下, 左 = f采样十字邻域(上一帧状态, 像素坐标, repeat边界)
    [2] 拉普拉斯 = 上+右+下+左-4*中心
    x差分 = (右-左)/2；y差分 = (上-下)/2
    散度 = x差分.速度x + y差分.速度y
    [3] 新密度 = 中心.密度 - 0.15*(x差分.密度*中心.速度x + y差分.密度*中心.速度y + 散度*中心.密度)
    [4] 来源坐标 = 像素坐标 - 0.15*中心.速度
    新速度, 新墨水 = f线性采样(上一帧状态, 来源坐标).速度墨水
    新速度墨水 += 0.15*(0.5,0.5,0.1)*拉普拉斯.速度墨水
    新速度 -= 0.2*(x差分.密度, y差分.密度)
    当前笔尖 = f双单纯形噪声路径(时间)
    [5] 新速度墨水 += f高斯源(像素坐标, 当前笔尖, 当前笔尖-f噪声路径(时间-0.1))
    新墨水 -= 0.15*0.0005
    返回 f分量钳制((新速度, 新密度, 新墨水), 下限=(-5,-5,0.5,0), 上限=(5,5,3,5))

函数 f图像输出(像素坐标, 当前状态):
    状态 = f线性采样(当前状态, 像素坐标)
    [6] 色相 = f按速度方向余弦调色(f方位角(状态.速度))
    返回 (色相*状态.墨水/5 + f正密度偏差(状态.密度)/10, 1)
```

### 逻辑梳理

1. Buffer A 自反馈保存 RGBA 状态：RG 是像素单位速度，B 是以 1 为基线的密度/压力代理，A 是可见墨水；采样器是线性过滤和 repeat 包裹。
2. 前 10 帧无条件重写静止基线，确保反馈从确定状态开始，第 10 帧才执行第一次求解。
3. 每帧先取中心与四邻，在上一帧同一坐标计算拉普拉斯、密度差分和速度散度。
4. 密度用显式 Euler 连续性近似更新；速度与墨水则从 `p-dt*v` 反向采样，再叠加旧邻域拉普拉斯扩散和密度梯度修正。
5. 两个时间点的噪声笔尖差提供速度，当前位置附近同时注入墨水；墨水随后做固定微量衰减，全部通道最终钳制。
6. Image 只读当前 A：速度角决定 RGB，墨水控制主要亮度，超过基线 1 的密度只补少量灰亮。

### 关键算法

**1. 十帧确定性初始化。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，条件是 `iFrame<10`，输出严格为 `(0,0,1,0)`。它同时规定了密度基线与墨水空态；若只清零四通道，后续 `c.z-1` 的显示和压力代理都会改变。代价是前 10 帧完全不演化。

**2. 五点差分骨架。** `mainImage` 在求解帧先采中心、上、右、下、左共 5 次，得到 `laplacian=n+e+s+w-4c`、中心差分 `dx/dy` 和 `div=dx.x+dy.y`。输入四通道一起参与模板，但后续只使用拉普拉斯的 `xyw`、差分的 z 与散度；z 的拉普拉斯是死结果。repeat 边界让流出一侧的状态从另一侧回卷，不是固壁条件。

**3. 密度连续性近似。** B 通道执行 `rho -= dt*(grad(rho)·v + div(v)*rho)`，即展开形式的 `-dt*div(rho*v)`。它使用回采样前的中心速度和同坐标差分，输出再夹到 `[0.5,3]`。这里的 B 同时被作者当作密度与压力代理，没有独立压力变量或状态方程。

**4. 单次半拉格朗日回采样。** 复用[反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)。真实来源是 `p-0.15*c.xy`，只覆盖 `xyw`，B 保留刚完成的 Euler 更新。该次线性采样使求解帧总状态采样数达到 6。拉普拉斯来自未回溯的旧十字邻域，却加到已回溯的速度/墨水上，是紧凑近似而非严格沿轨迹黏性离散。

**5. 自动源、耗散与成本。** `pen(t)` 每次调用两个 `simplex3d`，当前和 `t-0.1` 两个位置合计 4 次 simplex；每次 simplex 又访问 4 个 hash 梯度。高斯半径由 `exp(-|p-m|²/50)` 决定，源速度为两个笔尖之差，墨水源为 1。固定减法会让无源墨水最终归零，钳制则阻止速度、密度和墨水爆出范围；高帧率/低帧率下这些常量都没有按真实 `iTimeDelta` 调整。

**6. 速度方向显示不是物理诊断。** Image 的余弦相位来自 `atan(vy,vx)`，再乘 `ink/5`；静止速度的 `atan(0,0)` 实现相关，但墨水为零时初始化画面仍黑。密度只显示 `clamp(rho-1,0,1)/10`，负密度偏差不可见。删除 Image 调色不会影响反馈；删除墨水通道只剩很暗的正密度区域。

### 难点效果怎样形成

大尺度旋涡首先来自速度对自身和墨水的反向回采样；五点拉普拉斯让速度与墨水变软，密度梯度给速度局部恢复力；连续移动的噪声源持续注入动量和染料；速度角调色把不可见向量场转成彩色卷曲。它没有独立散度纹理、Poisson/Jacobi 压力求解或投影迭代，因此应称为单 Buffer 流体近似，而不是标准不可压 Navier-Stokes 求解器。

删层验证：把 `c.xyw=T(p-dt*c.xy).xyw` 换成同坐标 `T(p).xyw`，移动源仍会产生局部颜色和速度，扩散也仍在，但旧墨水不再沿速度卷走，长条旋涡退化为源附近扩散团；只删除 `c.xy-=K*grad(rho)`，平流彩带仍存在，但密度起伏不再反馈推动速度，更容易积累压缩伪影。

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

### 二次复查记录

这篇是流体章节里很好的“最小可读 solver”。它比 curl noise 烟雾更接近物理方程，因为状态里确实有速度、密度/压力和染料，并且执行了 advection、扩散、散度相关修正；但它又没有像多 pass 流体那样单独做 Poisson 压力求解。因此教学定位应该是：用一个 buffer 理解流体 solver 的基本部件，以及为什么这种压缩写法会产生近似和耦合问题。

Buffer A 的 RGBA 打包方式非常清楚：`c.xy` 是速度，`c.z` 是密度/压力基线，`c.w` 是 ink/dye。每帧先读上下左右邻域，算 laplacian、x/y 差分和 `div`。随后 `c.z -= dt*(dx.z*c.x + dy.z*c.y + div*c.z)` 做一个质量/密度的局部更新；`c.xyw = T(p - dt*c.xy).xyw` 通过半拉格朗日回溯平流速度和染料；`c.xyw += dt*vec3(nu,nu,kappa)*laplacian.xyw` 加黏性和扩散；`c.xy -= K*vec2(dx.z,dy.z)` 用压力/密度梯度压低局部散度。

移动注入源 `pen(iTime)` 是另一个适合学习的设计。它用 3D simplex noise 生成随时间移动的笔尖位置，再用当前和上一时刻位置差注入速度，并增加 ink。这样 shader 不依赖鼠标也能持续演化，适合自动 demo 和缩略图。Image pass 没有再做模拟，只把速度方向 `atan(c.y,c.x)` 转成色相，把 `c.w` 当作颜色强度，再叠加 `c.z` 的亮度。

和 `MdSczK` 对照时，这篇的局限会很直观：它的压力修正只看局部梯度，没有单独 divergence buffer，也没有多次 Jacobi/Poisson 迭代；RGBA 共用一个 feedback 后，速度、密度和染料的数值误差会互相影响。可是也正因为它紧凑，读者可以在一屏代码里看到“速度场如何搬运自身和颜色”。手册中应把它作为从视觉反馈走向真实 solver 的桥梁，而不是作为高精度流体的终点。

### 质量审计记录

审计结论：这是单 feedback buffer 打包速度、密度/压力和染料的最小流体 solver 案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / minimal fluid solver 节点，用来连接视觉反馈和真正 Navier-Stokes 求解。

教学拆解应围绕 RGBA 状态：`xy` 存速度，`z` 存密度/压力基线，`w` 存 ink；每帧读上下左右邻域算 laplacian、差分和散度，半拉格朗日回溯 `T(p-dt*c.xy)` 平流速度/染料，扩散项模拟黏性，压力/密度梯度粗略压低散度，`pen(iTime)` 用 simplex noise 自动注入移动速度和染料。Image pass 只把速度方向转色相、染料转亮度。

质量边界：没有独立 divergence/pressure pass 和多次 Poisson/Jacobi 迭代，数值耦合和伪影是结构性限制。手册中应把它作为“看懂 solver 部件”的桥梁，再引到多 pass 流体。
