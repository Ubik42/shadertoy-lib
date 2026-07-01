# Hot Shower

```yaml
id: 4lf3Rj
name: Hot Shower
author: Kali
source_url: https://www.shadertoy.com/view/4lf3Rj
local_folder: assets/love-top-1000/000328-4lf3Rj-Hot_Shower
render_sample: artifacts/render-samples/4lf3Rj-Hot_Shower.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一颗暗红色行星/球体被从右侧或背后来的热流包围。整个画面偏红褐，球体边缘有强烈的炽热弧光，背景和流场像高温粒子、太阳风或热雾冲刷。

## 代码理解

单 Image pass，只有 63 行但效果集中。`wind` 是核心体积密度函数：先根据采样点到球体的距离算出扰动/辉光范围 `d`，在球体附近把流场坐标向外球形扰动，再加上 `iTime*windspeed` 让体积向一个方向流动。随后对坐标做 tile folding，并反复应用 `p = abs(p)/dot(p,p)-fractparam`，也就是 Kali 常用的 kaliset 迭代，生成热粒子状细节。

`mainImage` 沿相机 ray 做约 110 步体积累积。球体外部累积 `wind(p)`，越远越淡；第一次进入球体时记录基于法线方向和纹理扰动的行星表面亮度。最终颜色用 `vec3(v, v*v, v*v*v)` 把体积密度映射成红热色，再加上球体底色和暗角。

## 重写简介

一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。

## 可复用技巧

- `p=abs(p)/dot(p,p)-c` 这类分形迭代很适合生成火花、热风、粒子流。
- 在障碍物附近按距离扭曲体积坐标，可以让流场看起来被球体“绕开”。
- 体积值用 `v, v^2, v^3` 分别控制 RGB，能快速得到热色非线性。
- 单 pass 体积累积不一定需要 SDF 命中，只要密度函数和遮挡/球体判断清晰。

## 局限

- 物理上不是流体模拟，流动只是坐标滚动和分形密度。
- 颜色和镜头固定，作为通用“热风/太阳风”模块要暴露更多参数。
- 依赖噪声纹理通道做 dither/表面扰动，离线预览器要保证纹理加载正确。

