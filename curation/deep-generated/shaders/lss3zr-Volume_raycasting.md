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
