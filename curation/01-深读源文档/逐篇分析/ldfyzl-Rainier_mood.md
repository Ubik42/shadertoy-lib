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

## 简介

一个用哈希网格生成雨滴涟漪的折射 shader。每个网格单元随机产生扩散圆波，代码用中心差分而不是屏幕导数估计涟漪坡度，把累积坡度转成法线后偏移底图采样，从而得到雨滴玻璃般的折射和高光。

## 视觉理解

截图像雨滴打在玻璃或水面上，底下有绿色、蓝灰和白色的模糊纹理，上层覆盖大量同心圆涟漪。涟漪既有凸起的折射，也有暗线和高光，整体更像“雨天玻璃情绪”而不是真实场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。核心是一个无导数的涟漪法线估计。像素先按鼠标控制的 `resolution` 转到网格空间，取当前格周围 `MAX_RADIUS` 范围内的所有格子。每个格子用 hash 得到一个随机涟漪中心和相位 `t`，半径随时间扩张。

对每个涟漪，代码计算距离 `d`，再在 `d-h` 与 `d+h` 上分别采样一维波形，使用中心差分 `(p2-p1)/(2h)` 得到局部坡度。所有邻域涟漪的坡度累加成 `circles`，再组成法线 `n = vec3(circles, sqrt(...))`。最终用这个法线偏移纹理采样，并叠加沿光向的高光。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。

学习说明：

一个用哈希网格生成雨滴涟漪的折射 shader。每个网格单元随机产生扩散圆波，代码用中心差分而不是屏幕导数估计涟漪坡度，把累积坡度转成法线后偏移底图采样，从而得到雨滴玻璃般的折射和高光。

学习要点：
- 用网格哈希分布涟漪中心，可以避免全局粒子状态；每帧都能从 cell id 复现同一批扩散圆波。
- 中心差分估计波形坡度，可以绕开屏幕导数导致的 2x2 alias，并直接得到可用于折射的局部法线扰动。
- 多个涟漪坡度先累加再归一化，比直接叠加亮度更像水面/玻璃法线。
- 鼠标控制 resolution 可以快速测试不同尺度的雨滴密度，说明参数化调试对屏幕空间效果很重要。

练习方向：
- 第一阶段建立无状态涟漪网格。把屏幕坐标映射到 cell 空间，为每个 cell 用 hash 生成涟漪中心、时间相位和半径偏移，显示 cell id、随机中心和相位调试图。先确认每帧可复现同一批圆波。
- 第二阶段只画亮度环。遍历当前格周围 `MAX_RADIUS` 邻居，计算像素到扩散圆波前沿的距离，先输出圆环亮度、邻域覆盖和 tile 边界。这个阶段负责排查 cell seam 和作者提到的 tile glitch。
- 第三阶段把亮度环升级成法线坡度。在 `d-h` 与 `d+h` 上采样同一个波形，用中心差分得到坡度，并沿 `normalize(v)` 累加。和直接叠加亮度环对比，观察法线连续性、折射方向和高光读感的差异。
- 第四阶段合成折射和高光。把累积坡度转成 `vec3(circles, sqrt(...))` 法线，偏移底图采样，再加入暗线、specular 高光和轻微色彩调整。单独开关折射、暗线、高光、底图对比四层。
- 第五阶段调密度和底图依赖。用鼠标控制 resolution，测试大雨、小雨、密集细雨和稀疏雨滴；再替换底图，观察折射可读性、情绪和瑕疵位置如何变化。底图纹理越丰富，折射越容易被看见。
- 第六阶段和反馈雨痕对照。把它与维护历史状态的雨痕/水迹 shader 对比：本例轻量、可重复、无历史 buffer，但交互持久性和真实流动较弱。文档中把它定位为 screen-space hash ripple normal，而非真实水面模拟。
- 增加 ripple cell inspector。显示当前 cell、邻域 cell、hash 中心、相位 `t`、扩张半径、波前距离和 tile seam 状态。
- 做亮度环到法线的转换面板。圆环 brightness、`d-h/d+h` 波形采样、中心差分坡度、累积 `circles`、最终 normal 五栏并排。
- 建底图折射对照。无底图、纯渐变、纹理丰富图、当前底图四版下同一法线扰动的可读性比较。
- 做 density/resolution 参数扫描。resolution、MAX_RADIUS、波形频率、specular 指数和法线 z 强度组合预览，标记 alias、过密和过弱区域。
- 前端展示建议：提供 hash-ripple grid viewer、normal-slope debugger、background dependency compare、resolution/density slider、feedback-rain comparison 和“无状态涟漪”标签。

## 其他信息

### 可复用技巧

- 用网格哈希分布涟漪中心，可以避免全局粒子状态。
- 中心差分估计波形坡度，可以绕开屏幕导数导致的 2x2 alias。
- 多个涟漪坡度累加后再归一化，比直接叠加亮度更像水面法线。
- 鼠标控制 resolution 可以快速测试不同尺度的雨滴密度。

### 局限

- 涟漪没有真实流体交互，只是程序波形叠加。
- 依赖底图纹理，换图后情绪和可读性会明显变化。
- 作者描述里提到 tile 间仍有 glitch 待修。

### 二次复查记录

这篇适合放在“屏幕空间雨滴/涟漪法线”的章节。它不像 `Outrun The Rain` 那样维护雨痕 feedback，也不像真实水面那样有连续波方程；它用哈希网格在每个局部 cell 中生成扩散圆波，然后把这些圆波的坡度累加成法线。结果是一个很轻的雨滴玻璃/水面扰动效果。

主函数先用鼠标控制的 `resolution` 把屏幕坐标映射到网格空间。对当前格周围 `MAX_RADIUS=2` 的邻居逐个检查，每个格子通过 `hash22` 得到随机涟漪中心，通过 `hash12` 得到随机时间相位 `t`。半径随 `t` 扩张，距离项 `d = length(v) - (MAX_RADIUS+1)*t` 表示当前像素离这个圆波前沿的相对位置。

法线估计是教学重点。代码没有用 `dFdx/dFdy`，而是在一维波形上手动做中心差分：分别计算 `d-h` 和 `d+h` 处的 `sin(31*d)` 波形值，再用 `(p2-p1)/(2h)` 得到坡度。坡度沿 `normalize(v)` 方向累加到 `circles`，最后构成 `vec3(circles, sqrt(1-dot(circles,circles)))`。这样得到的是水面法线，而不是单纯亮度环。

最终颜色用 `n.xy` 偏移底图采样形成折射，再用 `pow(dot(n, light),6)` 加高光。手册中可把它和 feedback 雨痕类 shader 对比：本篇无状态、可重复、易调密度；feedback 雨痕更自然但需要历史 buffer。复用时要小心 tile glitch 和底图依赖，底图越有纹理，折射越容易看出来。

### 质量审计记录

这篇应归入“无状态雨滴涟漪 / 哈希网格法线 / 折射底图”。它不是真实水面模拟，也不是雨痕 feedback；每一帧都通过局部网格和 hash 重新生成扩散圆波，再把坡度累加成法线。

主函数先用 `resolution` 把屏幕坐标映射到格子，遍历当前格周围 `MAX_RADIUS=2` 的邻居。每个格子用 `hash22` 决定随机涟漪中心，用 `hash12` 决定相位 `t`，圆波半径随时间扩张。距离 `d = length(v) - (MAX_RADIUS+1)*t` 描述像素到波前的相对位置。

法线估计是关键：代码没有用屏幕导数，而是在一维波形上对 `d-h` 和 `d+h` 做中心差分，得到坡度后沿 `normalize(v)` 累加到 `circles`。最终 `vec3(circles, sqrt(1-dot(circles,circles)))` 作为折射法线，偏移底图采样并添加高光。

源码未发现标准许可声明，hash 函数来源自 `Hash without Sine`。教材可把它与反馈雨痕类效果对比：本篇轻量、可重复、无历史状态，但涟漪交互和 tile glitch 需要额外处理。
