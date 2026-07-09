# Rainier mood

```yaml
id: ldfyzl
name: Rainier mood
author: Zavie
source_url: https://www.shadertoy.com/view/ldfyzl
local_folder: assets/love-top-1000/000290-ldfyzl-Rainier_mood
render_sample: artifacts/render-samples/ldfyzl-Rainier_mood.png
deep_status: reviewed_visual_and_code_rain_ripple_hash_grid_normal_refraction_quality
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

## 二次复查记录

这篇适合放在“屏幕空间雨滴/涟漪法线”的章节。它不像 `Outrun The Rain` 那样维护雨痕 feedback，也不像真实水面那样有连续波方程；它用哈希网格在每个局部 cell 中生成扩散圆波，然后把这些圆波的坡度累加成法线。结果是一个很轻的雨滴玻璃/水面扰动效果。

主函数先用鼠标控制的 `resolution` 把屏幕坐标映射到网格空间。对当前格周围 `MAX_RADIUS=2` 的邻居逐个检查，每个格子通过 `hash22` 得到随机涟漪中心，通过 `hash12` 得到随机时间相位 `t`。半径随 `t` 扩张，距离项 `d = length(v) - (MAX_RADIUS+1)*t` 表示当前像素离这个圆波前沿的相对位置。

法线估计是教学重点。代码没有用 `dFdx/dFdy`，而是在一维波形上手动做中心差分：分别计算 `d-h` 和 `d+h` 处的 `sin(31*d)` 波形值，再用 `(p2-p1)/(2h)` 得到坡度。坡度沿 `normalize(v)` 方向累加到 `circles`，最后构成 `vec3(circles, sqrt(1-dot(circles,circles)))`。这样得到的是水面法线，而不是单纯亮度环。

最终颜色用 `n.xy` 偏移底图采样形成折射，再用 `pow(dot(n, light),6)` 加高光。手册中可把它和 feedback 雨痕类 shader 对比：本篇无状态、可重复、易调密度；feedback 雨痕更自然但需要历史 buffer。复用时要小心 tile glitch 和底图依赖，底图越有纹理，折射越容易看出来。

## 质量审计记录

这篇应归入“无状态雨滴涟漪 / 哈希网格法线 / 折射底图”。它不是真实水面模拟，也不是雨痕 feedback；每一帧都通过局部网格和 hash 重新生成扩散圆波，再把坡度累加成法线。

主函数先用 `resolution` 把屏幕坐标映射到格子，遍历当前格周围 `MAX_RADIUS=2` 的邻居。每个格子用 `hash22` 决定随机涟漪中心，用 `hash12` 决定相位 `t`，圆波半径随时间扩张。距离 `d = length(v) - (MAX_RADIUS+1)*t` 描述像素到波前的相对位置。

法线估计是关键：代码没有用屏幕导数，而是在一维波形上对 `d-h` 和 `d+h` 做中心差分，得到坡度后沿 `normalize(v)` 累加到 `circles`。最终 `vec3(circles, sqrt(1-dot(circles,circles)))` 作为折射法线，偏移底图采样并添加高光。

源码未发现标准许可声明，hash 函数来源自 `Hash without Sine`。教材可把它与反馈雨痕类效果对比：本篇轻量、可重复、无历史状态，但涟漪交互和 tile glitch 需要额外处理。
