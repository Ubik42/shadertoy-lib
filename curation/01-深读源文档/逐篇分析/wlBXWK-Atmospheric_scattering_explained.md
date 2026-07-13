# Atmospheric scattering explained

```yaml
id: wlBXWK
name: Atmospheric scattering explained
author: skythedragon
source_url: https://www.shadertoy.com/view/wlBXWK
local_folder: assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained
thumbnail: assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained/thumbnail.jpg
render_sample: artifacts/render-samples/wlBXWK-Atmospheric_scattering_explained.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。

## 视觉理解

本地截图是从高空看地球大气层边缘：下方是浅蓝色行星弧面，上方是黑色太空，地平线处有明亮蓝白色 Rayleigh 大气辉光。画面很克制，主要服务于教程目的，用清晰的地球曲率和薄大气边界展示散射结果。

原始标签包括：raymarching、tutorial、sky、scattering、atmosphere、rayleigh、mie、absorption、ozone。描述中说明可以拖动鼠标改变 time of day，并给出开发仓库链接。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass 的大气散射教程，源码顶部包含 MIT License 和详细更新日志。核心是 `calculate_scattering()`：沿视线采样大气，再从每个视线采样点沿太阳方向采样光路，计算光学深度、Rayleigh/Mie/absorption 的衰减和入射散射。

关键路径：

- 常量区定义行星半径、气层半径、Rayleigh/Mie 系数、臭氧吸收系数、Mie 相函数参数 `G`、尺度高度和采样步数。
- `calculate_scattering()` 先求 ray 与大气球的进入/退出距离，再进行 primary ray integration。
- 每个 primary sample 计算海拔高度、Rayleigh/Mie 指数密度、臭氧吸收分布，并累积 view ray 的 optical depth。
- 内层 light ray loop 从采样点往太阳方向积分，得到该点能接收到多少太阳光。
- 相函数由 `phase_ray` 和 `phase_mie` 表示，最终与 `beta_ray/beta_mie/attn` 合成散射光，再用 opacity 混合 scene color。
- `ray_sphere_intersect()` 只保留给行星本体求交；大气求交已内联在 `calculate_scattering()` 中。
- `skylight()` 额外沿表面法线采样大气，用于给行星暗面补一点 sky light。
- `mainImage()` 选择 camera mode，读取鼠标或时间决定太阳方向，渲染行星和大气。

这个样本适合当作“物理参数可解释的大气散射骨架”，比单纯视觉 sky shader 更适合学习 Rayleigh/Mie/ozone 的变量意义。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 把 `calculate_scattering()` 拆成大气散射知识页，配公式变量表。
- 对比生产级 sky rendering 样本，标注从教学版走向 LUT/多重散射的缺口。
- 在 viewer 里为大气类 shader 增加鼠标 time-of-day 抽检。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。

学习要点：
- 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。
- 同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。
- Rayleigh、Mie、absorption 分开命名，便于调参和教学。
- HW_PERFORMANCE 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

练习方向：
- 第一阶段实现几何壳体。画出行星球、大气外球壳、view ray 的进入/退出距离、地表遮挡和是否在大气内。先把积分区间可视化，避免天空公式在错误的 ray segment 上工作。
- 第二阶段单独研究密度模型。绘制 Rayleigh、Mie 和 ozone absorption 随海拔变化的曲线，调 scale height、臭氧层高度和厚度。这个练习让学习者先理解每个物理量的空间分布，再看颜色结果。
- 第三阶段只做 view optical depth。沿视线 primary samples 累计 Rayleigh/Mie/absorption 深度，输出每个 sample 的高度、密度和累计深度热力图。先不计算太阳光，专门验证相机视线路径上的积分。
- 第四阶段加入 light optical depth。对每个 primary sample 朝太阳方向再积分光学深度，接入 Rayleigh/Mie phase function 和 Beer-Lambert 透过率。用 Rayleigh-only、Mie-only、ozone on/off、absorption off 四组图解释蓝天、日落和地平线衰减。
- 第五阶段做昼夜和性能对照。用鼠标或时间改变太阳方向，比较低太阳、高太阳、背光、太空视角和地表视角；再在 `HW_PERFORMANCE` 不同步数下记录噪声、带状伪影、地平线辉光和成本。
- 第六阶段连接工程边界。整理一页从教学版走向生产版的缺口：多重散射、sky LUT、地表大气透视缓存、云、大气阴影和 Hillaire/Nishita 等体系。本例保留为可读公式骨架，不包装成生产级天空系统。

- 增加大气几何面板。显示行星球、大气外球、view ray entry/exit、地表遮挡、相机高度和太阳方向，让用户先把“天空颜色来自穿过一层空气壳”的几何关系看清楚。
- 做密度/光学深度曲线。Rayleigh、Mie、ozone absorption 随高度分布，view optical depth 和 light optical depth 按采样点逐步累积，帮助区分密度函数、积分长度和最终透射率。
- 建双层积分 stepper。primary sample、light ray samples、phase_ray、phase_mie、Beer-Lambert attenuation 和单步 scattering contribution 同屏显示，用逐步累加解释为什么同一套公式能产生蓝天、地平线雾化和日落色。
- 做物理项开关对照。Rayleigh-only、Mie-only、ozone on/off、absorption off、低/高太阳角和太空/地表视角对比，让学习者看到每个物理项的视觉职责。
- 前端展示建议：提供 atmosphere-shell diagram、density-scale-height graphs、optical-depth accumulator、phase-function visualizer、time-of-day scrubber 和 MIT license badge。

## 其他信息

### 可复用技巧

- 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。
- 同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。
- Rayleigh、Mie、absorption 分开命名，便于调参和教学。
- `HW_PERFORMANCE` 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

### 局限

- 这是教程级实现，不含多重散射、云、地表材质、大气透视缓存或 LUT 优化。
- 当前截图只验证默认 camera mode 和时间驱动太阳方向；没有抽检鼠标改变昼夜。
- 源码为 MIT License，复用时保留版权与许可文本。

### 二次复查记录

这篇应该作为“大气散射基础公式”的核心教学样本。它不是只为了画漂亮天空，而是把 Rayleigh、Mie、臭氧吸收、scale height、optical depth、phase function 和 light ray sampling 都显式命名。对学习者来说，变量名和注释本身就是教材。

`calculate_scattering()` 是主线：先求视线进入/离开大气球壳的区间，再沿 view ray 积分 primary samples；每个 sample 根据高度计算 Rayleigh/Mie/absorption density，同时再沿太阳方向积分 light optical depth；最后用 `exp(-beta * opticalDepth)` 得到透过率，用相函数和散射系数累计颜色。这个双层积分结构是理解天空颜色和地平线辉光的关键。

它的边界同样重要：没有多重散射，没有 LUT，没有云，也没有生产级地表大气透视缓存。手册中应把它定位成“可读、可调、可解释的教学骨架”，后续再接到更工程化的 sky LUT 或 Hillaire/Nishita 体系。

### 质量审计记录

审计结论：这是 MIT 许可的大气散射公式教学骨架，适合作为天空/大气章节的核心入门样本。它的价值在变量命名、注释和双层积分结构，而不只是最终地平线辉光。

教学拆解应以 `calculate_scattering` 为主线：视线先求与大气球壳的进入/退出区间，再沿 view ray 采样高度密度与 view optical depth；每个 sample 再沿太阳方向积分 light optical depth，最终用 Rayleigh/Mie/ozone 系数、phase function 和透过率合成散射光。`skylight` 可作为表面暗面补光的补充例子。

质量边界：无多重散射、LUT、云和生产级缓存；截图未覆盖鼠标昼夜交互。手册中应把它定位为可读公式版，再连接到工程化天空 LUT 与多重散射体系。
