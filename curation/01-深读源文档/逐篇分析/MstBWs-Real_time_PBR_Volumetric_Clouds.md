# Real time PBR Volumetric Clouds

```yaml
id: MstBWs
name: Real time PBR Volumetric Clouds
author: robobo1221
source_url: https://www.shadertoy.com/view/MstBWs
local_folder: assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds
thumbnail: assets/love-top-1000/000142-MstBWs-Real_time_PBR_Volumetric_Clouds/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_clouds
```

## 简介

一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。

## 视觉理解

画面是低角度云海和太阳散射：远处太阳穿过厚云层，天空有 Rayleigh/Mie 风格蓝白渐变，云体边缘有强烈体积光和大气雾化。缩略图里能看到 Bayer 抖动造成的细颗粒采样纹理。

原始标签包括：volume, clouds, light, sky, volumetric, scattering, realtime, pbr, physicallybased, atmospheric, cloudscape。原始描述说明它是作者的实时 PBR 体积云实验。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的体积云和大气散射 shader。`gatherPositions()` 从屏幕坐标和鼠标生成视线、太阳方向和世界方向；`rsi()` 用 ray-sphere intersection 找云层上下边界，把地球半径、云底 `cloudHeight` 和云厚 `cloudThickness` 当成球壳处理。

云密度由 `getClouds()` 生成：`Get3DNoise()` 把一张 2D 噪声纹理当作 packed 3D noise 分层采样，然后叠加 1x、2x、7x、16x 四个频率，并用高度阈值让云只存在于云层中部。`calculateVolumetricClouds()` 沿视线做 16 步积分，累积 scattering，并用 transmittance 做 Beer 式衰减；`getSunVisibility()` 沿太阳方向做 12 步 shadowing，让云体内部有明暗遮挡。

大气部分由 `calcAtmosphericScatter()` 和 `calcAtmosphericScatterTop()` 计算 Rayleigh/Mie 近似，`calculateVolumetricLight()` 还会沿视线对高度雾做 8 步体积光积分，并通过 `getCloudShadow()` 让云影响光束。最后使用 `robobo1221Tonemap()` 和 gamma 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png` | 0:4dfGRr |

### 教学拆解建议

- 拆出“球壳求交、密度函数、视线积分、太阳遮挡”四张学习图。
- 比较它与简化 2D sky cloud shader 的成本和可控性。
- 在前端索引中标注外部 texture 是噪声资源，不是模型或图片主体。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：PBR、BRDF、粗糙度与金属度、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。

学习说明：

一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。

学习要点：
- 2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。
- 云层用球壳而不是平板，远景地平线更自然。
- 主视线积分和太阳方向 shadowing 分离，成本可控且光照层次明显。
- Bayer dither 能减少低步数体积积分的 banding。

练习方向：
- 第一阶段实现球壳范围。用 `rsi()` 对地球半径、云底和云顶球壳求交，画出视线进入/离开云层的距离、miss 情况和地平线附近的路径长度。先证明云层不是无限平板。
- 第二阶段复刻 packed 3D noise。用一张 2D 噪声纹理按 z slice 偏移采样，重建 `Get3DNoise()`，再分别显示 1x、2x、7x、16x 频率和组合密度。确认噪声贴图是资源，不是主体图片。
- 第三阶段调 `getClouds()` 密度模型。单独控制高度阈值、云底/云顶厚度、覆盖度、密度曲线和多频细节，输出云密度切片、沿 ray 采样曲线和最终 alpha。确认远景云海来自体积密度。
- 第四阶段拆主视线积分与太阳遮挡。实现低步数 `calculateVolumetricClouds()`，再加入太阳方向 `getSunVisibility()`，比较只积分密度、加入遮挡、加入 Beer/powder/phase 的三版云体明暗。
- 第五阶段加入大气与工程补丁。接入 `calcAtmosphericScatter()`、`calculateVolumetricLight()`、Bayer dither、tone mapping 和 gamma，记录低步数 banding、dither 噪声、地平线辉光和成本边界。
- 第六阶段写生产缺口。把它定位为实时体积云学习案例：缺少天气图、coverage map、多层风场、多重散射和生产级 LUT。和 2D sky cloud、简单雾、路径追踪体积做对照，说明成本主要来自“视线积分 + 太阳遮挡”。

- 增加球壳范围 inspector。显示相机 ray、地球半径、云底/云顶球面、entry/exit、miss、地平线路径长度和云层厚度，让用户先理解体积云不是无限盒子，而是包在行星外的一层可求交壳体。
- 做 packed 3D noise 调试器。显示 2D 噪声贴图、z slice 偏移、1x/2x/7x/16x 频率、组合 density、height threshold 和 coverage mask，把“从 2D 纹理伪造 3D 云体”的数据路径拆清楚。
- 建视线/太阳双积分面板。主视线 16 步 density、scattering、transmittance，太阳方向 12 步 visibility，Beer、powder、phase 各项逐层输出，用曲线解释亮边、暗部和体积阴影的来源。
- 做大气与工程补丁剥离。Rayleigh/Mie sky、height fog、volumetric light、cloud shadow、Bayer dither、tonemap/gamma 和最终图逐层开关，避免学习者把所有效果误认为同一个“云公式”。
- 前端展示建议：提供 cloud-shell intersection viewer、packed-noise slice inspector、view/sun integration graph、dither/banding compare、atmosphere/cloud layer peel 和“实时近似非生产天气系统”提示。

## 其他信息

### 可复用技巧

- 2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。
- 云层用球壳而不是平板，远景地平线更自然。
- 主视线积分和太阳方向 shadowing 分离，成本可控且光照层次明显。
- Bayer dither 能减少低步数体积积分的 banding。
- Rayleigh/Mie 相位函数和 powder 项是体积云光照的核心检索关键词。

### 局限

- 注释也说明物理参数并不严格，属于视觉近似的 PBR/cloudscape。
- 步数较低，静帧可能有颗粒；提高质量会明显增加成本。
- 云形主要由单张噪声纹理和阈值控制，缺少天气图、coverage map 或多层风场。

### 二次复查记录

这条是体积云学习路径里的核心样本。它先用 `rsi` 对地球半径、云底高度和云顶高度做球壳求交，而不是把云层当无限平板；这样远处地平线和低角度云海更自然。`gatherPositions` 负责从屏幕、鼠标和时间组织相机方向、太阳方向和世界向量，是后续所有积分的输入。

云密度由 `Get3DNoise` 和 `getClouds` 生成：一张 2D 噪声纹理被按 z slice 偏移当 packed 3D noise 使用，再叠加 1x、2x、7x、16x 多频密度，并按高度限制在云层中部。`calculateVolumetricClouds` 沿视线做低步数积分，`getSunVisibility` 沿太阳方向做 shadowing，Beer/powder 项和相位函数决定云体明暗。`calculateVolumetricLight` 则把高度雾、云影和太阳方向整合成大气光束。

教学时要强调它是实时近似，不是严格物理模拟。它值得学习的是模块拆分：球壳范围、密度函数、主视线积分、太阳遮挡、大气散射、dither 和 tone mapping。Bayer 抖动用于掩盖低步数 banding；噪声贴图决定云形质量。它适合和简单 2D sky cloud 对照，让学习者理解体积云成本主要花在哪。

### 质量审计记录

审计结论：这是实时体积云与大气散射学习路径中的核心案例，外部资源是噪声贴图，不是模型或主体图片。它应放在 natural.clouds-fog-volume 的高优先级教程节点，用来解释体积云从范围、密度、光照到后处理的完整链路。

教学拆解应按模块展开：`rsi` 把云层建成地球外壳的上下球面范围，`Get3DNoise/getClouds` 用 packed 2D 噪声模拟 3D 云密度并叠多频细节，`calculateVolumetricClouds` 沿视线做低步数散射积分，`getSunVisibility` 沿太阳方向做遮挡，`calculateVolumetricLight` 和大气散射函数补高度雾、云影和天光。Bayer dither、tone mapping 和 gamma 是实时低步数方案中保持画面稳定的工程补丁。

质量边界：它的 PBR/physically based 是视觉近似，云形主要受单张噪声和阈值控制，缺少天气图、coverage map 和多层风场。教学手册应把它和 2D 天空云、简单噪声雾、路径追踪体积做对照，突出成本来自“视线积分 + 太阳遮挡”。
