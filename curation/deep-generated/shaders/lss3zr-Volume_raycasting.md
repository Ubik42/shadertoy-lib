# Volume raycasting

```yaml
id: lss3zr
name: Volume raycasting
author: XT95
source_url: https://www.shadertoy.com/view/lss3zr
local_folder: assets/love-top-1000/000160-lss3zr-Volume_raycasting
render_sample: artifacts/render-samples/lss3zr-Volume_raycasting.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的一团米黄色体积云或烟雾。中心密度高，边缘散开，整体没有复杂背景，像一个基础体积渲染教学样例。

## 代码理解

单 Image pass。前半部分是 IQ 风格的 3D value noise 和 3 octave fbm。

密度函数很短：`scene(p) = .1 - length(p)*.05 + fbm(p*.3)`。它把一个随距离衰减的球形体积和低频 fbm 相加，密度大于 0 的区域才参与散射。

相机使用 IQ 常见 look-at 构造，默认随时间绕场景转动：`mo=vec2(iTime*.1, cos(iTime*.25)*3.)`。相机原点在半径 25 的球面上，看向 `(0,1,0)`。

主循环固定 64 个 primary sample，步长 `zMax/nbSample`。每步计算 density，如果大于 0，就按 `tmp=density/nbSample` 更新透射率 `T *= 1 - tmp*absorption`。当 `T <= .01` 时提前退出。

光照是单方向太阳的二级采样。对每个密度点，沿 `sun_direction` 采样 6 步，得到光路透射 `Tl`。最终颜色叠加两部分：白色环境体积项 `50*tmp*T` 和暖色太阳散射 `80*tmp*T*Tl`。

## 重写简介

一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。

## 可复用技巧

- 体积教学可以从固定步长积分开始，先实现透射率 `T` 和二级 light march。
- 球形衰减加低频 fbm 足以构造可读的云团密度。
- `T <= threshold` 的 early exit 能明显减少厚云区域的无效采样。

## 局限

- 没有边界盒求交，所有 ray 都从相机开始固定步长扫到 `zMax`。
- 散射模型很简化，没有相位函数、多重散射或真实曝光控制。

## 二次复查记录

这条应放进“体积渲染基础：固定步长、透射率与单次光线采样”章节。它是非常干净的教学样例：`scene(p)=.1-length(p)*.05+fbm(p*.3)` 用球形衰减加低频 fbm 构造密度，密度大于 0 的位置才参与吸收和散射。

主积分固定 64 步，步长为 `zMax/nbSample`。每步计算 `tmp=density/nbSample`，用 `T *= 1 - tmp*absorption` 更新视线透射率，并在 `T <= .01` 时提前退出。对有密度的点，再沿 `sun_direction` 做 6 步 light march 得到 `Tl`，最后累加白色环境体积项和暖色太阳散射项。

教学上它适合作为体积 raycasting 的第一课，因为变量少、链路完整、没有边界盒和复杂相位函数干扰。局限也要写清楚：它不做精确体积边界、不做多重散射，也没有能量守恒曝光，只是让学习者先理解 `density -> transmittance -> light transmittance -> color accumulation`。

## 后续复查重点

- 标签建议：volume raycasting、fixed step、transmittance、light march、fbm density、early exit。
- 手册中建议把 `T` 和 `Tl` 两条透射率分别画出来。
- 可作为体积云/烟雾复杂案例之前的基础章节入口。

## 质量审计记录

审计结论：这是一个基础体积 raycasting 教程案例，源码没有明确统一许可证。它结构极简，适合作为体积渲染第一课：密度、视线透射率、光线透射率、颜色累积和 early exit 都在一个 pass 里。

教学拆解应围绕 `scene(p)`、`T`、`Tl` 三个概念：球形衰减 + fbm 给出密度，主循环 64 步更新视线透射率 `T`，有密度时再沿太阳方向 6 步估计 `Tl`，最后累加环境体积项和暖色太阳散射项。`T <= .01` 的提前退出是实用优化。

质量边界：没有包围盒求交、相位函数、多重散射或能量守恒曝光。手册中应把它作为基础模型，后续再接体积云、烟雾和真实散射章节。
