# doski canady

```yaml
id: ldS3Wm
name: doski canady
author: w23
source_url: https://www.shadertoy.com/view/ldS3Wm
local_folder: assets/love-top-1000/000231-ldS3Wm-doski_canady
render_sample: artifacts/render-samples/ldS3Wm-doski_canady.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片低角度金色天空，太阳从云层和海平面附近透出，水面或镜面地面反射出同样的云和光。画面有轻微波纹扰动，整体像超低机位看黄昏云海。

## 代码理解

这是单 pass 大气散射与云层反射。源码用地球半径 `R0`、大气半径 `Ra`、Rayleigh 高度 `Hr` 和 Mie 高度 `Hm` 建立球形大气。`densities` 根据采样点高度计算 Rayleigh/Mie 密度，并在 5km 到 10km 的高度带加入 `cloud` 噪声，让云成为 Mie 密度的一部分。`scatter` 沿视线积分 128 步，并在每个采样点沿太阳方向再积分 8 步估计透射。

地面/水面反射很简洁：当视线向下时，代码求与水平面的交点，然后把 `D.y` 反转，并用噪声扰动反射方向。鼠标可以改变太阳方向 `Ds`，所以同一套散射积分能产生不同太阳位置下的金色云景。

## 重写简介

一个球形大气散射和反射云海 shader。它把 Rayleigh/Mie 密度、有限高度云层和太阳方向二次积分组合起来，再用水平面反射与噪声扰动生成金色日落云层在水面上的镜像。

## 可复用技巧

- 把云密度并入 Mie 项，可以用同一套散射积分处理天空和云。
- 低成本水面反射可通过翻转射线 y 分量并加入噪声扰动实现。
- 鼠标控制太阳方向适合快速调试不同日照角度。
- 物理尺度常量能让天空颜色变化更可解释。

## 局限

- 源码标注 License: CC BY 4.0。
- 这是大气/云层近似，不包含真实海浪几何。
- 名称没有语义描述，分类时应按 atmosphere scattering / reflected cloudscape 处理。
