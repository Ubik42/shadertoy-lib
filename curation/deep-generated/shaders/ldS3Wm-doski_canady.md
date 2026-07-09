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

## 二次复查记录

doski canady 是“物理启发式大气散射加水平面反射”的样本。它的画面像金色云海或低角度海面日落，但源码重点不是海浪，而是球形大气中 Rayleigh/Mie 密度的积分。教学时应放在 atmospheric scattering / reflected sky，不应按名称或截图误分成普通海面 shader。

源码使用地球半径 `R0`、大气半径 `Ra`、Rayleigh 高度 `Hr`、Mie 高度 `Hm`、散射系数 `bR/bM` 和相函数参数 `g`。`densities` 根据采样点高度给出 Rayleigh 与 Mie 密度，并在 5km 到 10km 高度带把 `cloud` 噪声并入 Mie 项。这个设计很重要：云不是单独贴一层纹理，而是进入散射密度，让太阳透过云时自然偏金、偏灰、偏厚。

`scatter` 是主要成本来源：沿视线走 128 步，每个视线采样点再向太阳方向走 8 步估计透射，最后乘 Rayleigh/Mie 相函数累积天空颜色。它比简单渐变天空贵很多，但颜色变化可解释，尤其适合低太阳高度、长路径透射和云层遮挡。鼠标控制太阳方向，方便观察同一密度场在不同入射方向下的变化。

水面/地面反射非常简洁。当视线向下时，代码求与 `y=0` 平面的交点，把 `D.y` 翻转并加入噪声扰动，再降低反射强度。这不是真实波浪几何，却足以把天空云层镜像到下半屏，形成广阔水面错觉。源码明确标注 CC BY 4.0，进入知识库时应保留许可提醒。

## 后续复查重点

- 教学书中和 Seascape、云层、大气天空条目对照，区分海面几何和天空散射主导的水面错觉。
- 可补 Rayleigh/Mie/云密度三者在 `densities` 中的分工说明。
- 前端标签建议补 atmospheric-scattering、mie-cloud-layer、water-reflected-sky、cc-by。
## 质量审计记录

审计结论：这篇应归入 atmospheric scattering / Mie cloud layer / reflected sky。它的海面感主要来自天空散射结果的水平面反射，核心技术不是水面几何，而是球形大气中的 Rayleigh/Mie 积分和云层密度。

教学手册中建议和普通云图分开讲：`densities` 用高度 `h` 同时计算 Rayleigh 和 Mie，并在 5km 到 10km 范围把 `cloud(pos...)` 加入 Mie；`scatter` 沿视线 128 步，每个采样点再向太阳方向 8 步估计透射，所以低太阳、厚云、长路径时会自然偏金色。视线向下时只做 `D.y` 翻转和微弱噪声扰动，得到镜像水面错觉。

质量边界：源码明确 License: CC BY 4.0。前端和教学书中应把它标为“天空/云主导的反射场景”，不要和真实波浪或海面 BRDF 案例混成同一类。
