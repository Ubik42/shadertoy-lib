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

## 简介

一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。

## 视觉理解

截图是黑色太空背景中的行星圆盘，底部日照边缘呈橙红色辉光，圆盘内部有淡淡的大气透射阴影。当前视角更像从太空观察大气层边缘，而不是站在地表看天空。

画面虽然暗，但能清楚看到 Rayleigh/Mie 散射模型的典型效果：视线穿过大气切线处路径更长，因此边缘和地平线附近更亮更暖。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。代码定义地球半径 `6360e3`、大气半径 `6420e3`，`isect_sphere` 求射线与球体交点。`get_incident_light` 沿视线做 16 次主采样，`get_sun_light` 对每个采样点朝太阳方向再做 8 次积分，用高度指数衰减估算 optical depth。

散射相函数包括 `rayleigh_phase_func`、`henyey_greenstein_phase_func` 和 Schlick 近似。`mainImage` 根据鼠标状态切换视角；无鼠标时用随时间绕 x 轴旋转的太空视角，鼠标交互可切到接近地表的观察模式。

### 教学拆解建议

- 标签建议：大气散射、Rayleigh、Mie、optical depth、单散射、双重积分、真实尺度。
- 手册中应把 `get_incident_light` 与 `get_sun_light` 分别画成视线路径和太阳路径。
- 可与廉价天空渐变 shader 对比，说明物理模型的成本和可控性差异。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度。难度 4，定位：进阶样本。

学习说明：

一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。

学习要点：
- 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样，并清楚区分行星球体和大气壳。
- 主视线采样乘以太阳光方向采样，是单散射模型的最小骨架：一条路径负责观察者到采样点，另一条路径负责采样点到太阳。
- Rayleigh 与 Mie 密度、相函数和散射系数分开保留，便于之后调天空蓝、日落红、地平线暖色和雾霾感。
- `tau -> exp(-tau)` 的 optical depth 是理解这篇的中心，phase function 决定角度分布。
- 鼠标切换地表/太空视角对验证散射模型很有帮助，但这仍是模型测试，不是完整行星渲染器。

练习方向：
- 先实现地球球体和大气球体的射线求交，只输出射线穿过大气的 t 区间，并标出是否与地表相交；所有散射积分都应该限制在这个有效区间内。
- 写 `get_incident_light`：沿视线做 16 次采样，按高度指数衰减分别累积 Rayleigh 和 Mie optical depth；先显示 `depthR/depthM`，再接入颜色。
- 每个视线采样点再朝太阳方向做 8 次采样，判断太阳路径是否被地球遮挡，并计算采样点到太阳的透过率；单独输出太阳路径 `tau` 和 `exp(-tau)`。
- 分别实现 Rayleigh phase、Henyey-Greenstein/Schlick Mie phase，再把二者的颜色贡献分开显示，观察蓝天、暖边、地平线雾霾和前向散射分别来自哪里。
- 做一个太阳高度扫描：正午、低太阳、地平线以下三种状态，记录天空蓝、日落红和行星边缘亮线如何变化。
- 加地表/太空视角切换、曝光调试和采样数对照，比较 8/16/32 视线采样和 4/8/16 太阳采样的噪声、亮度和成本。
- 与 Scratchapixel/常见大气散射公式做变量对照表：半径、scale height、betaR/betaM、phase、optical depth、transmittance。
- 明确它是单散射模型测试，不包含多次散射、云层、地表反照、真实 HDR 曝光链或完整行星表面；截图偏暗时优先检查曝光和采样路径。

## 其他信息

### 可复用技巧

- 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。
- 主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。
- Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝、日落红和雾霾感。
- 鼠标切换地表/太空视角对验证散射模型很有帮助。

### 局限

- 只有单散射和固定采样数，厚大气、多次散射和地面反照都很简化。
- 默认截图偏暗，若作为图库条目需要补一张地表视角或提高曝光。
- 真实尺度数值对精度敏感，移植到半精度环境要复查。

### 二次复查记录

这条应归入“大气单散射最小骨架”。它采用真实尺度半径、Rayleigh/Mie 海平面散射系数和指数高度衰减，不依赖贴图。`isect_sphere` 先求视线穿过大气球的区间，`get_incident_light` 沿视线做 16 次采样，每个采样点再调用 `get_sun_light` 朝太阳方向做 8 次采样，估计到太阳路径上的 optical depth。

代码最值得讲的是两个积分量的关系。视线积分负责“观察者到采样点”之间的介质密度，太阳光积分负责“采样点到太阳”是否被地球遮挡以及衰减多少；两者合成 `tau` 后用 `exp(-tau)` 得到透过率。Rayleigh phase 和 Henyey-Greenstein Mie phase 分开计算，使蓝天、地平线暖色和前向散射可以独立解释。

交互分支需要在教学中写准：默认无鼠标时使用从地表向天空的 dome 方向采样；按下鼠标时用普通相机 ray，并把向下的 ray 简化成灰色地面。它是一个模型测试，不是完整行星渲染器，没有多次散射、地表反照、云层或 HDR tone mapping，因此截图偏暗是模型输出和曝光没有展开的结果。

### 质量审计记录

审计结论：这篇应归入 physical-scale Rayleigh/Mie single scattering / optical-depth integration / atmosphere model test。它不是完整行星渲染器，而是用真实尺度半径和双重积分解释天空颜色、大气边缘与太阳路径衰减的核心样本。

教学手册中建议从几何区间开始讲：`isect_sphere` 先求视线穿过大气球的 t 范围；`get_incident_light` 沿观察方向做 16 次采样，累积观察路径上的 Rayleigh/Mie optical depth；每个采样点再调用 `get_sun_light` 朝太阳方向做 8 次采样，判断太阳光是否穿过地球以及还剩多少透过率。`tau = betaR * depthR + betaM * depthM` 之后的 `exp(-tau)` 是理解这篇的中心，phase function 只决定散射角度分布。

质量边界：源码未见明确许可证，注释引用 Scratchapixel 大气散射教程。当前模型没有多次散射、地面反照、云层、HDR 曝光管理或真实行星表面；截图偏暗不是 bug，而是模型测试没有完整成片曝光链路。
