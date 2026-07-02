# Atmosphere system test

```yaml
id: XtBXDz
name: Atmosphere system test
author: valentingalea
source_url: https://www.shadertoy.com/view/XtBXDz
local_folder: assets/love-top-1000/000190-XtBXDz-Atmosphere_system_test
render_sample: artifacts/render-samples/XtBXDz-Atmosphere_system_test.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色太空背景中的行星圆盘，底部日照边缘呈橙红色辉光，圆盘内部有淡淡的大气透射阴影。当前视角更像从太空观察大气层边缘，而不是站在地表看天空。

画面虽然暗，但能清楚看到 Rayleigh/Mie 散射模型的典型效果：视线穿过大气切线处路径更长，因此边缘和地平线附近更亮更暖。

## 代码理解

单 Image pass，无外部资源。代码定义地球半径 `6360e3`、大气半径 `6420e3`，`isect_sphere` 求射线与球体交点。`get_incident_light` 沿视线做 16 次主采样，`get_sun_light` 对每个采样点朝太阳方向再做 8 次积分，用高度指数衰减估算 optical depth。

散射相函数包括 `rayleigh_phase_func`、`henyey_greenstein_phase_func` 和 Schlick 近似。`mainImage` 根据鼠标状态切换视角；无鼠标时用随时间绕 x 轴旋转的太空视角，鼠标交互可切到接近地表的观察模式。

## 重写简介

一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。

## 可复用技巧

- 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。
- 主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。
- Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝、日落红和雾霾感。
- 鼠标切换地表/太空视角对验证散射模型很有帮助。

## 局限

- 只有单散射和固定采样数，厚大气、多次散射和地面反照都很简化。
- 默认截图偏暗，若作为图库条目需要补一张地表视角或提高曝光。
- 真实尺度数值对精度敏感，移植到半精度环境要复查。
