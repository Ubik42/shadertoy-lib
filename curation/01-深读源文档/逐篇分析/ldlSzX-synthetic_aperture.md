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

## 简介

一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。

## 视觉理解

截图像一张橙黄色干涉图。中心是细密斑点和纹理，外圈有一圈亮点源，向外是放射状干涉条纹，局部还有蓝色小点标记源位置。

## 代码理解与教学拆解

### 当前代码阅读

这是合成孔径/相控阵波干涉演示。`N=23` 个 sources 可以按键切换为线性、圆形、随机或网格分布。鼠标位置是 target；如果不按鼠标，则 target 自动运动。核心注释写得很清楚：每个源的波相位会根据“目标点到源的波相位”校准。

代码对每个源计算源点 `P`、目标距离 `dm`、当前像素距离 `d`，并把 `Phi[i]=k*(phi-phim)` 存起来。这样所有源在目标点处相位对齐，能量会在 target 附近集中。按键还能切换显示波本身或能量、是否距离衰减、线性/圆形源分布等。

### 教学拆解建议

- 教学书中放入“波动/干涉/反馈模拟”章节，和水波传播、声音可视化区分。
- 可补公式解释：目标相位校准 `phi - phi_target` 如何制造相干聚焦。
- 前端标签建议补 synthetic-aperture、phased-array-interference、keyboard-controlled-demo、wave-energy-view。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 3，定位：参考样本。

学习说明：

一个合成孔径/相控阵干涉可视化 shader。它让多个波源的相位按鼠标目标点校准，使波在目标位置相干叠加，并可切换源分布、距离衰减和波/能量显示模式。

学习要点：
- 这篇是相控阵/合成孔径波场聚焦的物理可视化，不是水面波或普通 procedural pattern。
- `N=23` 个源根据按键切换成线阵、圆阵、随机阵或网格阵，源分布直接决定旁瓣和聚焦形态。
- 核心公式是对每个源计算当前像素相位 `phi=d-c*t`，再减去目标点到该源的相位 `phim=dm`，让目标点处相位对齐。
- `DISPLAY` 切换瞬时 wave 与 time-averaged energy：前者看波形，后者看长期干涉强度。
- mouse target 和 keyboard mode 是理解它的关键，默认截图只代表一种源分布和显示模式。

练习方向：
- 第一阶段用 3 个点源实现 `sum cos(k*(d-c*t))`，观察没有相位校准时的普通干涉。这个阶段只看波纹相遇、相消和相长，不要求能量集中到某个目标点。
- 第二阶段加入目标点相位校准 `phi - phi_target`，让所有源在鼠标位置相位对齐。调试时在目标点画十字或蓝点，并输出每个源到目标的 `dm`，确认聚焦不是靠颜色后处理伪造的。
- 第三阶段把源分布切换为线阵、圆阵、网格阵和随机阵，截图比较主瓣与旁瓣。线阵容易出现方向性旁瓣，圆阵更集中，随机阵会打散规则条纹。
- 第四阶段实现 wave 和 energy 两种显示：瞬时 `sum cos(Phi)` 与时间平均 `sum cos(Phi_j-Phi_i)`。前者能看到实时波峰波谷，后者更接近长期能量聚焦，两个视图都需要保留。
- 第五阶段加入距离衰减开关，观察 `1/r` 对近场亮度、源附近爆亮和目标聚焦图样的影响。不要只看最终漂亮图，要记录物理衰减让图像更真实还是更难读。
- 第六阶段移动鼠标目标点，观察焦点如何跟随、旁瓣如何变化、边缘目标是否变差。相控阵学习的核心是“相位为了目标点重新校准”，静态截图不够。
- 第七阶段把键盘模式、鼠标 target、源位置和当前显示模式画成 overlay 标记，形成可教学的物理可视化，而不是只能靠源码猜当前参数。
- 第八阶段写边界说明：它是合成孔径/相控阵波场聚焦可视化，不是水面波、普通 procedural pattern 或严格工程仿真；源数量、阵列布局和显示模式决定结论。

### 学习拆解与前端展示补充

- 增加 phased-array formula panel。逐源显示 source position、current pixel distance `d`、target distance `dm`、`phi=d-c*t`、`phi-phim` 和目标处相位对齐结果。
- 做 source-layout comparison。线阵、圆阵、网格阵、随机阵四种模式并排显示源点、主瓣、旁瓣、聚焦强度和边缘目标表现。
- 建 wave-vs-energy view。切换瞬时 `sum cos(Phi)` 与 time-averaged `sum cos(Phi_j-Phi_i)`，解释波形图和长期能量图的差异。
- 做 interaction overlay。显示 mouse target、keyboard mode、distance attenuation、源编号、目标十字和默认自动目标轨迹。
- 前端展示建议：提供 keyboard/mouse controls panel、source layout presets、phase alignment table、wave/energy toggle、distance attenuation switch、license-unknown badge 和“相控阵/合成孔径物理可视化非水面/普通图案 shader”提示。

## 其他信息

### 可复用技巧

- 相位聚焦的关键是从像素相位中减去目标点相位。
- 同一套源列表可展示线阵、圆阵、随机阵列和网格阵列的聚焦差异。
- 显示 waves 和 energy 两种模式有助于同时理解瞬时波形与平均强度。
- 这类算法 demo 很适合做物理/信号处理教学数据。

### 局限

- 源码中未看到明确许可声明。
- 画面不是自然图像，而是干涉/波场算法可视化。
- 交互按键会显著改变结果，本地截图只是默认模式。

### 二次复查记录

synthetic aperture 是“相控阵/合成孔径波场聚焦”的小型物理可视化。它不是图形材质，也不是自然波浪，而是把多个发射源的相位按目标点校准，让目标处发生相干叠加。教学时应放在 wave interference / signal-processing visualization，而不是水波或普通 procedural pattern。

源码的核心变量很直接：`N=23` 个源，波数 `k=2*pi/.04`，波速 `c=.1`。每个像素先根据键盘纹理 `iChannel2` 读取交互开关：`DISPLAY` 切换显示瞬时 wave 还是 time-averaged energy，`RND` 控制源阵列是否随机，`MODE` 在线阵、圆阵、网格/随机阵列之间变化，`POW` 控制是否按距离做 `1/r` 衰减。没有鼠标时 target 会自动运动，鼠标按下时 target 就是鼠标位置。

每个源点 `P` 的相位校准是关键：当前像素到源的距离为 `d`，目标点到源的距离为 `dm`，源码用 `Phi[i] = k*((d-c*t)-dm)`。也就是说每个源都减掉“到目标点的相位”，因此在目标位置所有 `Phi` 会对齐，叠加能量集中。显示 wave 时是 `sum cos(Phi[i])/D2[i]`；显示 energy 时是双重循环 `sum cos(Phi[j]-Phi[i])/(D2[i]*D2[j])`，等价于时间平均后的干涉强度。

独特亮点是它把“为什么相控阵能把能量打到某一点”讲成了可互动图像。蓝色点标出源位置，橙色干涉图显示聚焦结果，键盘可以对比不同阵列形状。前端能力上它依赖 keyboard input，本地预览若没有键盘纹理状态，只能展示默认配置。

### 质量审计记录

审计结论：这篇应归入 wave interference / phased-array synthetic aperture / keyboard-controlled teaching demo。它不是水面 shader，也不是纯噪声纹理，而是把 MIMO/相控阵的相位聚焦机制直接可视化。

教学手册中建议把它作为“波的相干叠加”案例讲：`N=23` 个源按线阵、圆阵、随机阵或网格阵分布；每个源对当前像素计算 `phi=d-c*t`，再减去目标点到该源的相位 `phim=dm`，得到 `Phi[i]=k*(phi-phim)`；因此目标点处所有源相位对齐。`DISPLAY` 切换瞬时 `sum cos(Phi[i])` 与时间平均能量 `sum cos(Phi[j]-Phi[i])`，`POW` 切换距离衰减。

质量边界：源码未见明确许可证；依赖 keyboard channel 和 mouse target，本地默认截图只代表一种阵列/显示模式。前端应把它标为交互物理可视化，而不是静态视觉作品。
