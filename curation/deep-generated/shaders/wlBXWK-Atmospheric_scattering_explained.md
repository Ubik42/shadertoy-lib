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

## 二次复查记录

这篇应该作为“大气散射基础公式”的核心教学样本。它不是只为了画漂亮天空，而是把 Rayleigh、Mie、臭氧吸收、scale height、optical depth、phase function 和 light ray sampling 都显式命名。对学习者来说，变量名和注释本身就是教材。

`calculate_scattering()` 是主线：先求视线进入/离开大气球壳的区间，再沿 view ray 积分 primary samples；每个 sample 根据高度计算 Rayleigh/Mie/absorption density，同时再沿太阳方向积分 light optical depth；最后用 `exp(-beta * opticalDepth)` 得到透过率，用相函数和散射系数累计颜色。这个双层积分结构是理解天空颜色和地平线辉光的关键。

它的边界同样重要：没有多重散射，没有 LUT，没有云，也没有生产级地表大气透视缓存。手册中应把它定位成“可读、可调、可解释的教学骨架”，后续再接到更工程化的 sky LUT 或 Hillaire/Nishita 体系。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlBXWK-Atmospheric_scattering_explained.md`
- Local folder: `assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained`
- Thumbnail: `assets/love-top-1000/000149-wlBXWK-Atmospheric_scattering_explained/thumbnail.jpg`

## 质量审计记录

审计结论：这是 MIT 许可的大气散射公式教学骨架，适合作为天空/大气章节的核心入门样本。它的价值在变量命名、注释和双层积分结构，而不只是最终地平线辉光。

教学拆解应以 `calculate_scattering` 为主线：视线先求与大气球壳的进入/退出区间，再沿 view ray 采样高度密度与 view optical depth；每个 sample 再沿太阳方向积分 light optical depth，最终用 Rayleigh/Mie/ozone 系数、phase function 和透过率合成散射光。`skylight` 可作为表面暗面补光的补充例子。

质量边界：无多重散射、LUT、云和生产级缓存；截图未覆盖鼠标昼夜交互。手册中应把它定位为可读公式版，再连接到工程化天空 LUT 与多重散射体系。
