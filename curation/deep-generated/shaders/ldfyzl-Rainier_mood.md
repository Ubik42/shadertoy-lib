# Rainier mood

```yaml
id: ldfyzl
name: Rainier mood
author: Zavie
source_url: https://www.shadertoy.com/view/ldfyzl
local_folder: assets/love-top-1000/000290-ldfyzl-Rainier_mood
render_sample: artifacts/render-samples/ldfyzl-Rainier_mood.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像雨滴打在玻璃或水面上，底下有绿色、蓝灰和白色的模糊纹理，上层覆盖大量同心圆涟漪。涟漪既有凸起的折射，也有暗线和高光，整体更像“雨天玻璃情绪”而不是真实场景。

## 代码理解

单 Image pass。核心是一个无导数的涟漪法线估计。像素先按鼠标控制的 `resolution` 转到网格空间，取当前格周围 `MAX_RADIUS` 范围内的所有格子。每个格子用 hash 得到一个随机涟漪中心和相位 `t`，半径随时间扩张。

对每个涟漪，代码计算距离 `d`，再在 `d-h` 与 `d+h` 上分别采样一维波形，使用中心差分 `(p2-p1)/(2h)` 得到局部坡度。所有邻域涟漪的坡度累加成 `circles`，再组成法线 `n = vec3(circles, sqrt(...))`。最终用这个法线偏移纹理采样，并叠加沿光向的高光。

## 重写简介

一个用哈希网格生成雨滴涟漪的折射 shader。每个网格单元随机产生扩散圆波，代码用中心差分而不是屏幕导数估计涟漪坡度，把累积坡度转成法线后偏移底图采样，从而得到雨滴玻璃般的折射和高光。

## 可复用技巧

- 用网格哈希分布涟漪中心，可以避免全局粒子状态。
- 中心差分估计波形坡度，可以绕开屏幕导数导致的 2x2 alias。
- 多个涟漪坡度累加后再归一化，比直接叠加亮度更像水面法线。
- 鼠标控制 resolution 可以快速测试不同尺度的雨滴密度。

## 局限

- 涟漪没有真实流体交互，只是程序波形叠加。
- 依赖底图纹理，换图后情绪和可读性会明显变化。
- 作者描述里提到 tile 间仍有 glitch 待修。

