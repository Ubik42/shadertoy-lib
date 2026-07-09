# synthetic aperture

```yaml
id: ldlSzX
name: synthetic aperture
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ldlSzX
local_folder: assets/love-top-1000/000223-ldlSzX-synthetic_aperture
render_sample: artifacts/render-samples/ldlSzX-synthetic_aperture.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张橙黄色干涉图。中心是细密斑点和纹理，外圈有一圈亮点源，向外是放射状干涉条纹，局部还有蓝色小点标记源位置。

## 代码理解

这是合成孔径/相控阵波干涉演示。`N=23` 个 sources 可以按键切换为线性、圆形、随机或网格分布。鼠标位置是 target；如果不按鼠标，则 target 自动运动。核心注释写得很清楚：每个源的波相位会根据“目标点到源的波相位”校准。

代码对每个源计算源点 `P`、目标距离 `dm`、当前像素距离 `d`，并把 `Phi[i]=k*(phi-phim)` 存起来。这样所有源在目标点处相位对齐，能量会在 target 附近集中。按键还能切换显示波本身或能量、是否距离衰减、线性/圆形源分布等。

## 重写简介

一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。

## 可复用技巧

- 相位聚焦的关键是从像素相位中减去目标点相位。
- 同一套源列表可展示线阵、圆阵、随机阵列和网格阵列的聚焦差异。
- 显示 waves 和 energy 两种模式有助于同时理解瞬时波形与平均强度。
- 这类算法 demo 很适合做物理/信号处理教学数据。

## 局限

- 源码中未看到明确许可声明。
- 画面不是自然图像，而是干涉/波场算法可视化。
- 交互按键会显著改变结果，本地截图只是默认模式。

## 二次复查记录

synthetic aperture 是“相控阵/合成孔径波场聚焦”的小型物理可视化。它不是图形材质，也不是自然波浪，而是把多个发射源的相位按目标点校准，让目标处发生相干叠加。教学时应放在 wave interference / signal-processing visualization，而不是水波或普通 procedural pattern。

源码的核心变量很直接：`N=23` 个源，波数 `k=2*pi/.04`，波速 `c=.1`。每个像素先根据键盘纹理 `iChannel2` 读取交互开关：`DISPLAY` 切换显示瞬时 wave 还是 time-averaged energy，`RND` 控制源阵列是否随机，`MODE` 在线阵、圆阵、网格/随机阵列之间变化，`POW` 控制是否按距离做 `1/r` 衰减。没有鼠标时 target 会自动运动，鼠标按下时 target 就是鼠标位置。

每个源点 `P` 的相位校准是关键：当前像素到源的距离为 `d`，目标点到源的距离为 `dm`，源码用 `Phi[i] = k*((d-c*t)-dm)`。也就是说每个源都减掉“到目标点的相位”，因此在目标位置所有 `Phi` 会对齐，叠加能量集中。显示 wave 时是 `sum cos(Phi[i])/D2[i]`；显示 energy 时是双重循环 `sum cos(Phi[j]-Phi[i])/(D2[i]*D2[j])`，等价于时间平均后的干涉强度。

独特亮点是它把“为什么相控阵能把能量打到某一点”讲成了可互动图像。蓝色点标出源位置，橙色干涉图显示聚焦结果，键盘可以对比不同阵列形状。前端能力上它依赖 keyboard input，本地预览若没有键盘纹理状态，只能展示默认配置。

## 后续复查重点

- 教学书中放入“波动/干涉/反馈模拟”章节，和水波传播、声音可视化区分。
- 可补公式解释：目标相位校准 `phi - phi_target` 如何制造相干聚焦。
- 前端标签建议补 synthetic-aperture、phased-array-interference、keyboard-controlled-demo、wave-energy-view。

## 质量审计记录

审计结论：这篇应归入 wave interference / phased-array synthetic aperture / keyboard-controlled teaching demo。它不是水面 shader，也不是纯噪声纹理，而是把 MIMO/相控阵的相位聚焦机制直接可视化。

教学手册中建议把它作为“波的相干叠加”案例讲：`N=23` 个源按线阵、圆阵、随机阵或网格阵分布；每个源对当前像素计算 `phi=d-c*t`，再减去目标点到该源的相位 `phim=dm`，得到 `Phi[i]=k*(phi-phim)`；因此目标点处所有源相位对齐。`DISPLAY` 切换瞬时 `sum cos(Phi[i])` 与时间平均能量 `sum cos(Phi[j]-Phi[i])`，`POW` 切换距离衰减。

质量边界：源码未见明确许可证；依赖 keyboard channel 和 mouse target，本地默认截图只代表一种阵列/显示模式。前端应把它标为交互物理可视化，而不是静态视觉作品。
