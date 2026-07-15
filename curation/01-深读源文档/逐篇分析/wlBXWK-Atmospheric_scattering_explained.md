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

### 整体流程伪代码

```text
引用 公共逻辑::视线样本的光向光学深度单次散射

函数 f计算大气散射(起点, 方向, 场景深度与颜色, 太阳方向, 参数):
    起点 -= 行星位置
    [1] 积分区间 = f求视线与大气外球交集并由场景深度截断()
    如果 区间无效: 返回 场景颜色
    允许Mie = 场景没有在大气出口前遮住视线
    Rayleigh相位, Mie相位 = f由视线太阳夹角计算相函数(允许Mie)
    视线光学深度 = 0; Rayleigh累计 = 0; Mie累计 = 0
    沿积分区间中心固定采样 PRIMARY_STEPS 次:
        [2] 当前密度 = f按海拔计算Rayleigh_Mie指数密度与臭氧层分布()
        视线光学深度 += 当前密度乘视线步长
        光路长度 = f求当前点沿太阳到大气外球出口()
        光路光学深度 = 0
        沿光路中心固定采样 LIGHT_STEPS 次:
            [3] 光路光学深度 += f按海拔计算三种密度()乘光路步长
        [4] 衰减 = exp(-各散射吸收系数乘(视线光学深度+光路光学深度))
        Rayleigh累计 += 当前Rayleigh密度乘衰减
        Mie累计 += 当前Mie密度乘衰减
    [5] 场景透射率 = exp(-各系数乘最终视线光学深度)
    返回 (相位乘散射系数乘累计散射 + 环境项)乘太阳强度 + 场景颜色乘场景透射率

函数 f渲染场景(相机, 视线, 太阳):
    场景 = f求视线与行星球交并计算Lommel_Seeliger表面光()
    如果 命中行星:
        天光 = f计算大气散射(表面点, 朝太阳偏转的法线, 无遮挡黑背景, 太阳, 低步数)
        场景颜色 += 天光乘绿色反照率
    返回 (场景颜色, 场景深度)

函数 f最终输出(像素):
    [6] 相机高度 = f按CAMERA_MODE_2在地表附近到大气外侧往返(iTime)
    太阳方向 = f由鼠标Y或时间决定()
    场景颜色与深度 = f渲染场景(相机, 视线, 太阳方向)
    颜色 = f计算大气散射(相机, 视线, 场景颜色与深度, 太阳方向, 桌面32乘8或移动12乘4步)
    返回 1 - exp(-颜色)
```

### 逻辑梳理

1. 单一 Image Pass 无通道输入和历史状态；常量以米为单位定义地球半径 `6371 km`、大气顶 `6471 km`、三类系数和尺度高度。
2. 默认 `CAMERA_MODE=2`，相机 y 在地表上方约 1 米与大气顶外约 100 km 之间往返；太阳由时间旋转，鼠标 y 非零时改为手动昼夜角。
3. `render_scene` 解析求交行星，天空像素先放入一个小太阳盘；地表像素用 Lommel-Seeliger 项着色，并额外调用一次低步数 `skylight` 大气积分。
4. 主 `calculate_scattering` 内联求大气球的近远根，以场景深度截断后做 32 个桌面视线样本（移动端 12）；每个视线样本再做 8 个桌面太阳向样本（移动端 4）。
5. 每个样本分别累计 Rayleigh、Mie 与臭氧吸收密度，组合 view/light optical depth 得到太阳到样本再到相机的衰减；循环固定执行，没有透射率 early-out。
6. 最终散射与经过大气衰减的场景颜色相加，使用 `1-exp(-color)` 曝光压缩后输出；没有 LUT、多重散射、gamma 或独立后处理 Pass。

### 关键算法

**1. 大气外球和场景深度共同限定视线区间。** `calculate_scattering` 先把起点转到行星中心坐标，内联解大气球二次方程，并把远端钳到 `max_dist`。若场景在大气出口前命中，`allow_mie` 变为 false，Mie 相位被置零，避免太阳亮斑穿过行星或物体。

**2. 三类高度密度有不同空间职责。** Rayleigh/Mie 分别按 `exp(-h/8km)` 与 `exp(-h/1.2km)` 衰减；吸收密度以 30 km 为峰、4 km 为尺度的 `1/(x^2+1)` 分布，再乘 Rayleigh 密度。当前样本密度先乘 view step 后同时进入累计光学深度和散射源。

**3. 太阳向内层积分计算当前点的入射透射率。** 这里完整复用[视线样本的光向光学深度单次散射](../公共逻辑/视线样本的光向光学深度单次散射.md)的双层积分骨架。对每个 primary 点再次求太阳方向到外球出口，取 8 或 4 个中心样本，累计独立 `opt_l`。桌面主调用最坏是 32 次视线密度和 `32x8=256` 次光路密度；行星像素的 `skylight` 还会额外执行 `8x8` 的低步数双层积分。

**4. 衰减包含相机侧与太阳侧的完整光学深度。** `attn=exp(-betaRay*(opt_i.x+opt_l.x)-betaMie*(...)-betaAbs*(...))`，随后当前密度乘该衰减进入 Rayleigh/Mie 累计。它是离散光学深度积分，不是逐段 alpha 合成；采样预算固定，地平线长路径最容易出现离散误差。

**5. 相函数与场景透射分开计算。** Rayleigh 相位近似对称，Mie 由 `g=0.7` 形成太阳附近前向峰；最终 `opacity` 只用视线光学深度衰减 `scene_color`。`AMBIENT_BETA` 当前为零，所以代码保留的环境散射通道不产生贡献。

**6. 场景渲染会递归式复用大气函数一次，但不是函数递归。** `render_scene -> skylight -> calculate_scattering` 先求地表天光，然后 `mainImage` 再对最终视线调用 `calculate_scattering`。`skylight` 把法线向太阳混合 60%，并使用 `LIGHT_STEPS` 同时作为内外循环步数；它不会再次调用 `render_scene`。

### 难点效果怎样形成

- 蓝天来自波长相关 Rayleigh 系数与较大尺度高度，太阳附近白亮区域来自 Mie 前向相位；删除 Mie 后蓝色穹顶仍在，但太阳周围的宽亮斑消失。
- 日落暖色来自低太阳高度时太阳光路显著增长，短波在 `opt_l` 中先被 Rayleigh/臭氧衰减。关闭光路内层积分后，天空仍会随视线厚度变化，却失去可信的昼夜和地平线染色。
- 行星暗面可读性来自 `skylight` 额外采样法线方向的大气。删除该项不会影响天空，但绿色地表背光侧会更接近全黑。
- 把 32x8 替换为 12x4 可显著降成本，整体物理项仍保留，但地平线和太阳附近会更容易出现带状与亮度偏差。

## 其他信息

### 可复用技巧

- 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。
- 同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。
- Rayleigh、Mie、absorption 分开命名，便于调参和教学。
- `HW_PERFORMANCE` 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

### 局限

- 这是教程级实现，不含多重散射、云、地表材质、大气透视缓存或 LUT 优化。
- 双层积分固定执行，桌面主视线每像素最多需要 32x8 次太阳向密度采样。
- 当前截图只验证默认 camera mode 和时间驱动太阳方向；没有抽检鼠标改变昼夜。
- 源码为 MIT License，复用时保留版权与许可文本。

### 原有代码阅读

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

### 既有其他信息

#### 可复用技巧（原记录）

- 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。
- 同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。
- Rayleigh、Mie、absorption 分开命名，便于调参和教学。
- `HW_PERFORMANCE` 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

#### 局限（原记录）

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
