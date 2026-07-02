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
draft_source: curation/generated/shaders/wlBXWK-Atmospheric_scattering_explained.md
```

## 视觉判断

本地截图是从高空看地球大气层边缘：下方是浅蓝色行星弧面，上方是黑色太空，地平线处有明亮蓝白色 Rayleigh 大气辉光。画面很克制，主要服务于教程目的，用清晰的地球曲率和薄大气边界展示散射结果。

原始标签包括：raymarching、tutorial、sky、scattering、atmosphere、rayleigh、mie、absorption、ozone。描述中说明可以拖动鼠标改变 time of day，并给出开发仓库链接。

## 代码理解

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

## 重写简介

MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。

## 可复用技巧

- 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。
- 同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。
- Rayleigh、Mie、absorption 分开命名，便于调参和教学。
- `HW_PERFORMANCE` 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

## 局限

- 这是教程级实现，不含多重散射、云、地表材质、大气透视缓存或 LUT 优化。
- 当前截图只验证默认 camera mode 和时间驱动太阳方向；没有抽检鼠标改变昼夜。
- 源码为 MIT License，复用时保留版权与许可文本。

## 后续复查重点

- 把 `calculate_scattering()` 拆成大气散射知识页，配公式变量表。
- 对比生产级 sky rendering 样本，标注从教学版走向 LUT/多重散射的缺口。
- 在 viewer 里为大气类 shader 增加鼠标 time-of-day 抽检。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlBXWK-Atmospheric_scattering_explained.md`
- Local folder: `assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained`
- Thumbnail: `assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained/thumbnail.jpg`
