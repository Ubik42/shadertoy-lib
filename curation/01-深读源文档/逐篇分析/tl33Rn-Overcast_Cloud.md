# Overcast Cloud

```yaml
id: tl33Rn
name: Overcast Cloud
author: blackjero
source_url: https://www.shadertoy.com/view/tl33Rn
local_folder: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud
thumbnail: assets/love-top-1000/000144-tl33Rn-Overcast_Cloud/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_raymarch
```

## 简介

Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。

## 视觉理解

Overcast Cloud 是一个从飞机舷窗看云海的大气渲染 shader：窗框内部是厚重的低空云层、蓝天渐变、太阳方向散射，以及带 fogbow / glory 意图的云相函数效果。缩略图处于 cabin/window seat 镜头，外部云层有强烈体积感，内部舷窗边缘提供近景遮挡和尺度感。

原始标签包括：sunset, cloud, lensflare, atmosphere, glory, overcast, fogbow, alligator, windowseat, afterburner。

原始描述线索：Trying to integrate clouds and atmosphere together, and a crude attempt at a cloud phase function with fogbow/glory. 3 cameras (sunset, afterburner, window seat) look around with mouse.

原作者明确写了三个镜头：sunset、afterburner、window seat，并允许鼠标环视。这个条目应归入“大气 + 云层体积 + 机舱窗口合成”，不是水面或抽象纹理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::视线样本的光向光学深度单次散射

函数 f生成云高度缓存(像素, 当前帧, 上一帧A, 上一帧B):
    [1] 读取上一帧B右上角记录的分辨率
    如果 分辨率未变 且 当前帧 > 2:
        返回 上一帧A同位置值
    uv = 像素 / 分辨率
    高度缓存.x = f六层Alligator叠加(uv * 8, 周期8)
    高度缓存.y = f六层Alligator叠加(uv * 4, 周期4)
    高度缓存.z = f六层Alligator叠加(uv * 10, 周期10)
    返回 高度缓存

函数 f计算半分辨率天空云(像素, 当前A):
    如果 像素是右上角: 返回 当前分辨率
    如果 像素不在左下半宽半高区域: 返回 红色哨兵值
    [2] 场景参数 = f按时间段选择日落飞行机舱镜头并叠加鼠标旋转()
    视线 = f由相机生成世界射线(像素映射后的全分辨率uv)
    云区间 = f求视线与地球云底云顶球面的有效段(视线)
    如果是机舱镜头 且 f舷窗遮挡测试(视线) 表明看不到外部: 返回 遮挡色
    [3] 首云距离 = f距离步进云高度场(视线, 云区间, 当前A, 最多100次)
    返回 f联合积分大气与云(视线, 首云距离, 云区间, 当前A)

函数 f联合积分大气与云(视线, 首云距离, 云区间, 云高度缓存):
    求地球与大气球交点，确定视线积分起止
    眼向光学深度 = 0; 入射辐射积分 = 0
    云距离 = 首云距离; 已用云步数 = 0
    [4] 循环 41 个大气采样点:
        采样Rayleigh和Mie密度
        若样本不在地球阴影:
            用15段梯形积分估计样本到太阳的大气光学深度
            累加入射辐射，并更新眼向大气光学深度
        当大气步跨过云距离:
            本条视线云预算 = 按近地平线从25到70次平滑增加
            在全条视线上共享该预算循环:
                读取云密度与到高度边界的距离
                云步长 = 在绝对距离与剩余距离均分之间渐变
                若跨出当前大气段或云区间: 截断本步并暂停云循环
                若不在地球阴影:
                    沿太阳方向最多取10个云样本积分云光学深度
                    累加受眼向与光向透射衰减的云散射
                更新眼向云光学深度与云距离
    [5] 分别用Rayleigh相函数、Cornette-Mie相函数、云相函数加权积分
    若命中地球则合成地表漫反射，否则合成透射后的太阳盘
    返回 辐射颜色

函数 f最终合成(像素, 当前B):
    重新构造当前镜头与视线
    若机舱镜头: [6] 最多120步追踪舱壁SDF并计算5点AO和太阳阴影
    从当前B左下半区钳制读取4个像素并双线性重建天空云
    从当前B的太阳中心取样得到太阳实际颜色
    叠加太阳glow、五向尖峰、光谱flare
    应用Reinhard曝光、暗角、ITU gamma和镜头切换淡入淡出
    输出最终颜色

执行顺序:
    当前Buffer A = f生成云高度缓存(上一帧A, 上一帧B)
    当前Buffer B = f计算半分辨率天空云(当前Buffer A)
    Image = f最终合成(当前Buffer B)
```

### 逻辑梳理

1. 三个短 Pass 文件只展开 `common.glsl` 末尾的宏。实际顺序是 Buffer A 先生成或复用高度缓存，Buffer B 读取当前 A 计算天空云，Image 再读取当前 B；A 读取 B 时得到上一帧内容，只用于分辨率失效判断。
2. Buffer A 的 RGB 是三张周期不同的高度噪声缓存。每个通道调用一次六层 Alligator 叠加，每层内部检查 3×3 邻域；首三帧或分辨率变化时重算，之后直接回读上一帧 A。
3. `getCloudDist` 把地心世界点投影到局部云平面，读取 A 的多通道高度并构造 `cloud_start=1 km` 到 `cloud_end=6 km` 的上下边界；`getCloudTraceRange` 则用球面交点裁出可采样段。
4. Buffer B 只使用纹理左下角 0.5×0.5 区域表示完整画面。它先用最多 100 次距离步进找首个云表面，再在 40 个大气分段中穿插云积分，形成同一条视线上的大气和云透射。
5. 每个可见大气样本都额外做 15 段太阳向大气积分；每个云样本还会做最多 10 个太阳向云样本。云步预算在整条视线上共享，普通方向约 25 到 35 次，近地平线最多增到 70 次。
6. 云颜色不只来自密度：`CloudPhaseFunction` 在基础前向散射轮廓上手工加入尾波、fogbow 和 glory 的分色振荡，然后与 Rayleigh、Mie 三类积分分别加权。
7. Image 对 B 的有效半区做边缘钳制双线性重建；机舱镜头另行追踪舱壁 SDF，最后才加太阳眩光、flare、曝光、暗角、gamma 和镜头淡变。

### 关键算法

**1. 带显式失效条件的多频云高度缓存。** `calcCloudHeightMap_bufA` 的输入是当前像素、`iFrame`、上一帧 A/B，输出是三通道高度噪声。它复用了[多频信号叠加](../公共逻辑/多频信号叠加.md)的频率递增、振幅递减骨架；本例每个 `alligator6_12` 固定展开 6 层，频率倍率 2、持久度 0.5，而 RGB 又分别以周期 8、4、10 生成三组场。缓存只在前 3 帧或 B 右上角记录的分辨率不匹配时重算。删除缓存复用不会改变公式，但会把这些 6×9 邻域查询重新施加到每帧每像素。

**2. 镜头与坐标系同时决定云投影。** `getSceneParams` 在 69 秒周期内依次选择 15 秒日落、28 秒飞行、26 秒机舱镜头，输出相机矩阵、太阳方向、局部基 `b`、云滚动量和前景开关。世界点先按 `b.x/y/z` 投影，再用 `8e6*n.xy/n.z` 映射到平面云纹理；因此源码注释所说的云是随当前竖直坐标系参数化的平带，并非完整球形天气体。

**3. 球壳区间加首表面距离调度。** `getCloudTraceRange` 根据相机处于云顶外、云层内或云底内分别组合云底/云顶球交点，输出 `[t0,t1]` 或 `(0,0)`。`traceClouds` 从 `t0` 起最多迭代 100 次，以高度场距离推进，到 `abs(d)<=0.0004*t` 或越过 `t1` 停止。它找的是启动细密云积分的首距离，不直接输出表面颜色。

**4. 大气固定分段与云自适应步进交织。** 太阳侧与相机侧的联合衰减属于[视线样本的光向光学深度单次散射](../公共逻辑/视线样本的光向光学深度单次散射.md)，但本例把大气和云分配到不同采样调度中。`atmEval_WithClouds` 对视线使用 40 段、41 个端点；太阳向大气光学深度由 `opticalDepth2` 的 15 段梯形积分得到。云循环则维护全局 `cloud_step`，按离边界距离和剩余预算渐变步长，并在每个大气段边界暂停，直到云区间结束或 25 到 70 次总预算耗尽。它没有 Alpha 饱和早停，停止条件是大气段数、云预算和区间边界。

**5. 三类密度各自配对相函数。** `Iv_sum.r/m/c` 分别保存 Rayleigh、Mie、cloud 的受透射散射积分，结尾用 `calc_Fr_r`、`calc_Fr_m(g=0.8)`、`calc_Fr_c` 加权。`CloudPhaseFunction` 把视线太阳夹角变成角度，叠加前向峰、尾波、fogbow 与 glory，并对 RGB 使用不同正弦频率；这是一条艺术化拟合，源码也注明其球面积分归一化仍需调整。

**6. 半分辨率云与全分辨率舱壁分工。** Buffer B 只在左下半宽半高计算完整天空，其余像素写红色哨兵，右上角单像素写分辨率。Image 用 4 次 `texelFetch` 对有效区域做钳制双线性重建，而舱壁保留全分辨率最多 120 步 SDF、5 点 AO 和一次太阳阴影追踪。这样舷窗轮廓保持清晰，高成本体积层则以四分之一像素数计算。

### 难点效果怎样形成

- **厚云与地平线层次**来自高度缓存定义的上下边界、球壳有效区间、眼向/光向两套光学深度共同作用。删掉太阳向 `opticalDepth3` 后，云轮廓仍在，但内部遮光与逆光亮边会塌成近似均匀亮度。
- **fogbow 与 glory**来自 `CloudPhaseFunction` 在特定散射角附近的窄波和 RGB 错相振荡。替换成单一 HG 后仍是可读云海，但太阳反方向的彩色环和尾波会消失。
- **飞机舷窗的尺度感**由独立的舱体 SDF、AO、软/硬太阳阴影和窗口内缘辉光形成。删除 `renderPlaneCabin` 只留下大气云海，画面会失去近景遮挡和“从机内观察”的空间叙事。
- **低步数仍较平滑**依赖 Buffer B 半分辨率计算后的边缘钳制重建以及近地平线额外云预算。把 `NICER_HORIZON` 关闭会降低成本，但源码指出的地平线闪点与奶油色伪影会更明显。
- **摄影镜头感**最后由真实太阳中心取色、glow、五向尖峰、光谱 flare、Reinhard 曝光、暗角和 ITU gamma 叠加；关闭这些后体积积分仍成立，但不再具有缩略图中的舷窗摄影观感。

## 其他信息

### 可复用技巧

- 将云高度缓存转成 `cloud_start/cloud_end` 之间的密度带，再在限定 trace range 内积分，是这篇云海成立的核心。
- 用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。
- 用球壳求交先给云层限定 trace range，是大气/云场性能优化的核心。
- 云 phase function 可以不只用单一 HG；手工加入 fogbow / glory 波纹能显著增强真实摄影感。
- 先低分辨率算 sky/cloud，再在 final pass clamp 上采样，是复杂云层 shader 的实用折中。
- 近景舷窗 SDF 能让大尺度云海有“人眼所在位置”的空间叙事。

### 局限

- 作者在注释里说明云层不是完整球面体积，而是按当前垂直相机位置参数化的 flat band，因此物理泛化能力有限。
- 成本很高，源码也写明总体开销 prohibitive；工程复用时需要降采样、缓存、减少积分步数或拆到 compute。
- 当前没有建模飞机对 glory 的投影阴影，高太阳高度下颜色也可能偏白/米色。
- no external media dependency detected
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 原代码阅读与教学拆解

### 当前代码阅读

代码结构是 common 宏入口驱动的 cloud cache + downsampled sky/cloud buffer + final composite，复杂度为 very high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1803
- GLSL 字节数：69962
- 主要函数名：`ApproximateSGIntegral`, `CloudPhaseFunction`, `CornetteSingleScatteringPhaseFunction`, `D_GGX`, `F_cooktorrance`, `F_schlick`, `G_neumann`, `HenyeyGreensteinPhaseFunction`, `RayleighScattering`, `SGDiffuseFitted`, `SGIrradianceFitted`, `add_light_contrib`, `add_sun_glow_and_flares`, `add_vec9`, `add_vec9_c`, `alligator6_12`, `applyFlyingCamera`, `atmEval_WithClouds`, `bump3y`, `calcCloudHeightMap_bufA`, `calcCloudsAndSky_bufB`, `calcFallOff`, `calcFinalImage`, `calc_Fr_c`, `calc_Fr_m`, `calc_Fr_r`, `calc_Isky_div_Is_approx`, `calc_Isky_div_Is_approx_per_wavelength`, `calc_alligator_noise`, `calc_alligator_noise_`, `calc_angle`, `calc_rho_atm_only`, `contrast`, `exp_decay`, `flare_noise1s`, `gForClouds`, `gPlaneCabin`, `gamma_correction`, `gamma_correction_itu`, `getCloudDensityAndDistance`, `getCloudDist`, `getCloudTraceRange`, `getFlyingCameraPath`, `getSunCenterUV`, `get_horizon_elevation`, `get_ray_elevation`, `get_view_dir`, `hash11`

- bufferReads: 0
- textureSamples: 0
- loops: 10
- noiseMentions: 9
- raymarchMentions: 0
- sdfMentions: 12
- lightingMentions: 19
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |

核心链路：

- `image.glsl`、`buffer_a.glsl`、`buffer_b.glsl` 只有宏名，真正实现都在 `common.glsl`；末尾把 `BUFFERA` 映射到 `calcCloudHeightMap_bufA`，`BUFFERB` 映射到 `calcCloudsAndSky_bufB`，`IMAGE` 映射到 `calcFinalImage`。
- `Buffer A` 生成并缓存云层高度贴图，用多层 `alligator6_12` 噪声写入 `xyz`，并通过 `Buffer B` 右上角写入的分辨率信息判断是否需要重算。
- `getCloudDist` 把世界点投到以当前坐标系为中心的 cloud texture 平面，采样高度贴图后构造 `cloud_start/cloud_end` 之间的云层距离场；`getCloudDensityAndDistance` 再把负距离转成密度。
- `getCloudTraceRange` 用地球、云层起止半径和视线求交，给云积分确定有效区间，避免无意义步进。
- `CloudPhaseFunction` 在 Henyey-Greenstein / Cornette 基础上手工叠加前向峰、trailing wave、fogbow 和 glory 色散，是视觉辨识度的关键函数。
- `Buffer B` 在降采样区域预计算 sky/cloud；`Image` pass 读取它做边缘 clamp 上采样，再叠加机舱窗口 SDF、太阳 glare / flare、Reinhard tonemap、vignette 和 ITU gamma。

### 教学拆解建议

- 可单独抽取 `CloudPhaseFunction`、`calcCloudHeightMap_bufA`、`atmEval_WithClouds` 三个技术页。
- 本地 viewer 需要验证三个 camera mode 和鼠标环视是否都能触发。
- 前端源码入口应跳到 `common.glsl` 末尾宏入口和云函数，而不是 `image.glsl` 的 `IMAGE` 占位。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度。难度 5，定位：综合案例。

学习说明：

Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。

学习要点：
- Buffer A 缓存云高度/噪声，Buffer B 降采样预计算 sky/cloud，Image pass 负责舷窗和镜头合成。
- `getCloudTraceRange` 用地球和云层球壳求交限定积分区间，是大气云层性能优化的关键。
- `CloudPhaseFunction` 在 HG/Cornette 基础上叠加 fogbow/glory 特征，是这篇区别于普通云 raymarch 的核心。
- 用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。

练习方向：
- 第一阶段只跑云高度缓存。运行 Buffer A 的 `calcCloudHeightMap_bufA()`，导出 alligator noise 云高度图、缓存刷新和分辨率变化重算逻辑。
- 第二阶段把缓存转成云带密度。用 `getCloudDist()` 投射到 `cloud_start/cloud_end`，单独显示距离、密度、负距离区域和云底/云顶边界。
- 第三阶段限制积分区间。实现 `getCloudTraceRange()` 的地球/云层球壳求交，只在有效区间做云积分，对比无限步进的浪费和错误采样。
- 第四阶段拆降采样管线。Buffer B 降采样计算 sky/cloud，Image pass clamp 上采样，并单独显示低分辨率云、上采样云、边缘 artifact 和最终混合。
- 第五阶段实验 `CloudPhaseFunction()`。从 HG/Cornette 开始，再加入前向峰、fogbow、glory 和色散波纹，观察摄影感和逆光云边的来源。
- 第六阶段做成本拆分。分别关闭云高度缓存、降采样、phase 特征、flare 和舷窗前景，记录质量和性能变化。这个案例的学习价值在管线组织，不是某个单函数。
- 第七阶段补镜头合成边界。叠加舷窗 SDF、太阳 glare/flare、tonemap 和 gamma；标注它是高成本云海镜头工程，不是普通体积云入门或完整全球天气系统。
- 第八阶段整理可迁移模块：云高度缓存、球壳 trace range、phase 函数、降采样上采样和前景合成。每个模块都应有单独调试图，避免读 1800 行源码时迷失。

### 原其他信息

### 原可复用技巧记录

- 将云高度缓存转成 `cloud_start/cloud_end` 之间的密度带，再在限定 trace range 内积分，是这篇云海成立的核心。
- 用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。
- 用球壳求交先给云层限定 trace range，是大气/云场性能优化的核心。
- 云 phase function 可以不只用单一 HG；手工加入 fogbow / glory 波纹能显著增强真实摄影感。
- 先低分辨率算 sky/cloud，再在 final pass clamp 上采样，是复杂云层 shader 的实用折中。
- 近景舷窗 SDF 能让大尺度云海有“人眼所在位置”的空间叙事。

### 原局限记录

- 作者在注释里说明云层不是完整球面体积，而是按当前垂直相机位置参数化的 flat band，因此物理泛化能力有限。
- 成本很高，源码也写明总体开销 prohibitive；工程复用时需要降采样、缓存、减少积分步数或拆到 compute。
- 当前没有建模飞机对 glory 的投影阴影，高太阳高度下颜色也可能偏白/米色。
- no external media dependency detected
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

这篇适合放在“云海大气 / 复杂镜头合成”的高级章节。它不是单一 cloud raymarch demo，而是把云高度缓存、大气散射、云相函数、降采样缓存、太阳 flare 和舷窗前景都组合成一个飞机窗口镜头。学习时应拆成管线，而不是逐行读 1800 行 common 文件。

三段 pass 分工是理解入口。`Buffer A` 通过 `calcCloudHeightMap_bufA()` 生成云高度/噪声贴图，并在分辨率没变时复用上一帧，避免每次云采样都重新算多层 alligator noise；`Buffer B` 用 `calcCloudsAndSky_bufB()` 在降采样区域预计算云和天空；`Image` 的 `calcFinalImage()` 读取 Buffer B，上采样后叠加窗口 SDF、太阳光晕、flare、tonemap 和 gamma。这个分层正是高成本云 shader 的工程折中。

云密度不是直接 3D 噪声体，而是平面缓存投射到大气高度带。`getCloudDist()` 把世界点投到以局部坐标系为中心的云 texture 平面，采样多层高度值，再在 `cloud_start/cloud_end` 之间构造距离；`getCloudDensityAndDistance()` 把负距离转成密度。`getCloudTraceRange()` 又用地球半径和云层起止半径求视线与云壳的有效区间，减少无意义步进。

视觉辨识度来自 `CloudPhaseFunction()`。它不是只用一个 Henyey-Greenstein；代码在前向峰、前向 ramp、尾部波纹、fogbow 和 glory 位置手工叠加多段曲线，并给部分角度加入轻微 spectralized 波动。缩略图里的云海、窗口和底部彩色辉光，正是这种云相函数加合成层共同形成的。

手册中可把它和 `Volumetric cloud` 对照：后者是球形包围体内的单团云，适合学习 density + HG + Beer/Powder 的体积基础；本篇是大型镜头工程，适合学习缓存、球壳区间、大气积分和前景合成。它的局限也应客观说明：云层是 flat band 参数化，不是完整全球天气系统。

### 质量审计记录

审计结论：这是云海、大气、云相函数、降采样缓存和舷窗前景合成的高级镜头工程案例，源码没有明确统一许可证。它应作为 natural.clouds-fog-volume 的 capstone，不适合当普通体积云入门。

教学拆解应按管线而非逐行读：Buffer A 生成并缓存云高度/噪声贴图，Buffer B 降采样预计算 sky/cloud，Image pass 上采样并叠加机舱窗口 SDF、太阳 glare/flare、tonemap 和 gamma。云层部分由 `getCloudTraceRange` 限定球壳区间，`getCloudDist/getCloudDensityAndDistance` 将高度缓存转为密度，`CloudPhaseFunction` 在 HG/Cornette 基础上叠加 fogbow/glory 视觉特征。

质量边界：云是 flat band 参数化，不是完整全球体积天气系统；成本高，源码也提示开销大。手册中应抽出 `CloudPhaseFunction`、云高度缓存和大气合成三页单独讲。
