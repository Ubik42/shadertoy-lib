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
