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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间与帧号：当前帧状态
    鼠标位置：二维位置，像素空间；叠加镜头旋转
    上一帧Buffer A：RGBA云高度缓存
    上一帧Buffer B：RGBA天空云缓存；右上角RGB保存当时分辨率

输出
    最终颜色：RGBA；RGB经过Reinhard曝光、暗角与ITU gamma，A=1

Pass/模块依赖
    当前Buffer A读取上一帧A与上一帧B，生成或复用云高度缓存
    当前Buffer B读取当前A，只在左下半宽半高区域计算完整天空云，右上角单像素写分辨率
    Image读取当前A与当前B；A供可选调试路径，B供天空云重建和太阳颜色采样

核心数据
    云高度缓存A：RGBA状态；RGB为周期8、4、10的三组多频高度噪声，A未承载有效云数据
    场景参数：记录；含世界空间相机、太阳方向、局部云坐标基、动画参数、镜头类型与淡变权重
    云采样区间：两个无符号距离，沿观察射线，单位=米；由云底/云顶球壳和相机位置裁出
    首云距离：无符号近似距离，沿观察射线，单位=米；由经验高度场步进得到，只调度细密积分
    三类眼向光学深度：非负向量；分别累计Rayleigh、Mie与云经验密度
    半分辨率天空云B：RGBA瞬时Pass产物；左下四分之一纹理区域编码完整画面，其他区域为红色哨兵，右上角例外保存分辨率

函数 f生成或复用云高度缓存（源码 calcCloudHeightMap_bufA）(
    当前像素: 二维位置<像素空间>,
    当前分辨率与帧号: 状态,
    上一帧A: RGBA状态纹理,
    上一帧B: RGBA状态纹理
) -> RGBA云高度缓存

函数 f计算半分辨率天空云（源码 calcCloudsAndSky_bufB）(
    当前像素: 二维位置<Buffer B像素空间>,
    当前A: RGBA云高度缓存,
    时间与鼠标: 当前帧输入
) -> RGBA天空云产物

函数 f联合积分大气与云（源码 atmEval_WithClouds）(
    观察射线: 射线记录<世界空间>,
    首云距离: 无符号距离<沿观察射线>,
    云采样区间: 距离区间<沿观察射线>,
    当前A: RGBA云高度缓存,
    场景参数: 记录
) -> 线性RGB辐射近似

顶层流程
    当前A = f生成或复用云高度缓存(当前像素, 屏幕尺寸, 帧号, 上一帧A, 上一帧B)
    当前B = f计算半分辨率天空云(当前像素, 当前A, 时间, 鼠标位置)
    最终颜色 = f重建并合成最终图像(当前像素, 当前A, 当前B, 时间, 鼠标位置)

关键子过程 f生成或复用云高度缓存
    [1] 从上一帧B右上角读取记录分辨率
    如果分辨率未变且帧号 > 2:
        返回上一帧A同像素
    纹理坐标 = 当前像素 / 屏幕尺寸
    当前A.rgb = 分别以周期8、4、10执行六层Alligator叠加
    返回当前A；每层Alligator内部检查3乘3邻域

关键子过程 f计算半分辨率天空云
    如果当前像素是右上角:
        返回当前屏幕分辨率
    如果像素不在左下半宽半高区域:
        返回红色哨兵
    [2] 场景参数 = f按69秒周期选择日落飞行或机舱镜头，并叠加鼠标旋转(时间, 鼠标位置)
    把左下区域纹理坐标放大2倍，生成对应完整画面的世界空间观察射线
    云采样区间 = f按相机位于云层外内或下方裁出云底云顶球壳区间(观察射线)
    如果机舱遮挡测试表明舷窗外不可见:
        返回舱内遮挡色并跳过云工作
    [3] 从云区间入口沿经验高度场最多推进100次，达到abs(高度差) <= 0.0004 * 射线距离或越过出口时停止
    首云距离 = 命中距离或无穷远；它只决定细密云积分从何处启动
    返回f联合积分大气与云(观察射线, 首云距离, 云采样区间, 当前A, 场景参数)

关键子过程 f联合积分大气与云
    解析求地球和大气外球交点，得到视线大气积分区间
    眼向光学深度 = 0; 三类受照辐射累计 = 0
    云距离 = 首云距离; 已用云步数 = 0
    [4] 沿大气区间固定遍历41个梯形积分端点:
        查询当前点Rayleigh与Mie密度
        如果当前点不在地球阴影中:
            用15段梯形积分估算样本到太阳的大气光学深度并累计受照大气辐射
        当当前大气段跨过云距离:
            本射线云总预算 = 按接近地平线程度从25平滑增至70
            在全射线共享预算内自适应推进云:
                查询云经验密度与到高度边界的距离
                在绝对边界距离和剩余区间均分步长之间渐变
                若本步跨出当前大气段则截断并暂停，下一大气段继续
                若云样本受太阳照明，则沿太阳方向最多取10个云密度样本估算光向云深度
                累加受眼向与光向指数透射衰减的云辐射并更新云距离
    [5] 分别以Rayleigh、Cornette-Mie和艺术化云相函数加权三类积分
    地球命中时合成地表漫反射，否则合成经透射衰减的太阳盘
    返回RGB辐射近似；云循环没有alpha饱和早停，只受区间与总预算终止

关键子过程 f重建并合成最终图像
    重新建立当前镜头和世界空间观察射线
    如果当前为机舱镜头:
        [6] 沿舱壁严格SDF最多推进120步，并计算5点AO与太阳阴影，得到全分辨率舱内颜色
    从当前B左下有效区域钳制读取4个像素，双线性重建完整天空云
    在当前B中采样太阳中心的实际颜色，再叠加太阳glow、五向尖峰和光谱flare
    应用Reinhard曝光、暗角、ITU gamma与镜头切换淡入淡出
    返回不透明最终颜色
```

### 逻辑梳理

一句话心智模型：先缓存三张云高度噪声，再以四分之一像素数联合积分大气和云，最后在全分辨率重建天空并叠加清晰的机舱与镜头效果。

1. **用跨帧协议准备云高度缓存。** Buffer A拿到上一帧A和上一帧B，先读取B右上角记录的分辨率；前3帧或分辨率变化时，RGB分别重算周期8、4、10的六层Alligator噪声，否则回读上一帧A。这个产出供当前B查询云高度，每次重算含大量3乘3邻域读取，缓存直接决定稳定性和成本。
2. **选择镜头和云坐标基。** 当前A可用后，Buffer B按69秒周期选择日落、飞行或机舱镜头，并叠加鼠标旋转，输出相机、太阳方向、局部云基和动画参数。世界点随后投影到随该局部竖直方向变化的平面云坐标；它是球壳内的参数化云带，不是完整球形天气体。
3. **裁出区间并寻找细密积分起点。** 世界空间观察射线与云底、云顶球面解析求交，根据相机处于云层外、内或下方得到有效距离区间。源码再沿经验高度差最多推进100次，只输出首云距离；该值用于调度后续云积分，不是表面颜色，也不是严格SDF距离。
4. **交织大气与云的两套采样。** 首云距离和球壳区间已知后，视线固定遍历41个大气端点，每个受照点用15段太阳向积分；当大气段跨过云距离时，再消费整条射线共享的25至70步云预算，每个受照云样本最多增加10次光向云查询。它输出Rayleigh、Mie和云三类受照积分；停止来自区间与预算，没有alpha饱和提前结束。
5. **用艺术化相函数形成天空云。** 三类积分分别乘Rayleigh、Cornette-Mie和云相函数，后者手工加入尾波、fogbow与glory的RGB振荡，再与地表或太阳盘合成线性天空颜色。Buffer B只在左下半宽半高区域存完整画面，其余写红色哨兵，右上角单像素另存分辨率，因此有效云成本降到四分之一像素数。
6. **全分辨率完成舱内与镜头合成。** Image从B有效区域钳制读取4点并双线性放大天空；机舱镜头则另用最多120步严格SDF追踪舱壁，并计算5点AO和太阳阴影，保持舷窗边缘清晰。最后叠加从B采得的太阳实际颜色、glow、尖峰和flare，再做Reinhard曝光、暗角、ITU gamma与镜头淡变。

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
