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

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::视线样本的光向光学深度单次散射

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置，当前模式控制太阳方向
    iChannel0：采样器，2D 噪声切片纹理，linear + repeat + vflip + 非sRGB
输出
    最终颜色：RGBA，显示空间
核心数据
    世界视线：单位方向，世界空间
    云密度：标量，云层外为0
    云透射率：权重，范围=0..1

顶层流程
    [1] 伪三维采样规则 = 从 iChannel0 读取相邻两个 z 切片并线性插值
    [2] 云密度规则 = 在地球半径外 1600..2100 米内叠加 1、2、7、16 倍频移动噪声并做高度门控
    [3] 太阳可见度规则 = 每个有效云样本沿太阳方向固定累计 12 个密度样本
    [4] 云积分规则 = 云底球到云顶球之间固定取 16 个视线样本，无透射阈值早停
    [5] 高度雾规则 = 相机到云底固定取 8 个雾样本，每点再取 4 个太阳向云影样本
    [6] 世界视线, 太阳方向 = f由屏幕和鼠标建立视线与太阳(当前像素, 屏幕尺寸, 鼠标, 相机模式=2)
    Bayer抖动 = f计算十六阶Bayer偏移(当前像素)
    天空颜色, 太阳透射色 = f计算RayleighMie大气近似(世界视线, 太阳方向)
    云颜色 = f积分球壳云层(世界视线, 太阳方向, 天空颜色, 太阳透射色, Bayer抖动, iChannel0, 时间)
    雾后颜色 = f积分近地高度雾与云影(世界视线, 太阳方向, 云颜色, 太阳透射色, Bayer抖动, iChannel0, 时间)
    显示颜色 = f应用自定义色调映射(雾后颜色)
    最终颜色 = (pow(显示颜色, 1/2.2), 1)

关键子过程
    函数 f积分球壳云层(...) -> 线性RGB颜色：
        云入口, 云出口 = f求视线与云底云顶球壳区间(地球半径, 云底=1600, 云厚=500)
        步长向量 = (云出口-云入口)*世界视线/16
        样本位置 = 云入口*世界视线 + Bayer抖动*步长向量
        散射 = 0；云透射率 = 1
        固定循环16次：
            光学厚度 = f查询四频云密度(样本位置)*length(步长向量)
            如果 光学厚度>0：
                太阳可见度 = f沿太阳累计十二步消光(样本位置, 步长=500/12)
                入射散射 = f组合双叶HG与BeerPowder光照(光学厚度, 太阳可见度, 天空颜色, 太阳透射色)
                散射 += 云透射率*入射散射
                云透射率 *= exp2(-光学厚度)
            样本位置 += 步长向量
        返回 f按云入口距离淡回天空(天空颜色*云透射率+散射, 云入口)
```

### 逻辑梳理

一句话心智模型：先把二维噪声切片还原成球壳云密度，再分别积分云内单次散射和近地高度雾，最后交给大气天空与显示映射收尾。

1. **建立天空方向。** 当前相机模式固定观察方向并让鼠标旋转太阳，产出世界视线和太阳方向；解析大气先用它们生成天空底色与太阳透射色。
2. **查询球壳云密度。** 世界点高度限制在地球表面上方 `1600..2100` 米，四频噪声通过相邻 z 切片插值得到，产出带上下边界渐隐的云密度。
3. **划分云层路径。** 视线与云底、云顶球求交后取两条正向远根，产出 16 等分的球壳路径；稳定的 Bayer 值只偏移首样本以减轻层带。
4. **计算太阳可见度。** 每个非空视线样本沿太阳方向固定取 12 个密度点，产出指数消光；该路径总长固定为 500 米，不随太阳斜率完整穿越云层。
5. **累计云散射。** 双叶 HG、powder、太阳消光和天空光组成当前入射散射，再乘旧透射率从近到远累加，产出云颜色；16 步主循环没有 Alpha 或透射阈值早停。
6. **叠加近地体积光。** 云层结果再进入 8 步高度雾，每个雾样本用 4 个太阳向云密度估计云影，产出会被云遮挡的近地光柱与雾散射。
7. **完成显示变换。** 云和高度雾按顺序覆盖解析天空，随后自定义 tone mapping 与 `2.2` gamma 产出单 Image Pass 的最终颜色。

### 关键算法

**1. 两张切片插值的伪 3D 采样。** `Get3DNoise` 输入三维坐标，将 `floor(z)` 乘 `17/64` 作为二维偏移，读取当前和下一切片后按 `fract(z)` 插值。每次调用固定产生 2 次 `texture(iChannel0)`；repeat 包裹允许切片偏移循环，但纹理布局是否真以 17/64 排列决定空间连续性。

**2. 四频云密度与高度门控。** `getClouds` 每次调用 4 次 `Get3DNoise`，即 8 次纹理读取，并以 `1,2,7,16` 倍频率和 `0.5,0.25,0.125,0.0625` 权重展开[多频信号叠加](../公共逻辑/多频信号叠加.md)。`smoothstep(0.55,0.6,noise)` 控覆盖率，`(1-exp2(-0.01h))*exp2(-0.004h)` 让云底渐入、云顶渐出。

**3. 十二步太阳向消光。** 这一段实现[视线样本的光向光学深度单次散射](../公共逻辑/视线样本的光向光学深度单次散射.md)中的光向光学深度，但使用实时预算。`getSunVisibility` 从当前点前移半步后，以 `cloudThickness/12` 循环 12 次累计云密度，返回 `exp2(-sum*ds)`。它不按太阳仰角延长步长，所以斜射时实际只追固定 500 米射线长度，可能未走完整个云层；停止只来自固定 12 步。

**4. 十六步前到后云积分。** `calculateVolumetricClouds` 维护 scattering 与 transmittance，对应[固定步长前到后体积Alpha合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的剩余透射骨架。每步用 `exp2(-opticalDepth)` 衰减，再将双叶 HG、太阳可见度、powder 与天空光组成的散射乘旧透射累加。它使用以 2 为底的指数且散射闭式积分系数为 1.11，是视觉近似；没有 Alpha 阈值早停。

**5. 八步高度雾与四步云影。** `calculateVolumetricLight` 把相机到云底的距离切成 8 段，每段调用 `getCloudShadow`；后者按太阳 y 分量调整跨层距离并取 4 个云样本。若所有主云和雾样本都有效，单像素最多调用 240 次 `getClouds`，每次 8 个纹理读取，共约 1920 次噪声纹理采样，是本例主要成本。

**6. 屏幕抖动和分层合成。** `bayer16` 给每个像素一个稳定的 `[0,1)` 首样本偏移，减少 16/8 低步数积分的固定层带，但会留下静态颗粒。天空由解析 Rayleigh/Mie 近似先生成，云结果又按入口距离 `length(startPosition)*1e-5` 淡回天空；最后的 tone map 和 gamma 只处理显示值。

### 难点效果怎样形成

- **远景球壳云海**来自地球曲率高度换算和云底/云顶两个球交点。替换成固定 y 平板后近处仍能见云，但地平线路径长度和远处弯曲关系会改变。
- **云的团块与碎边**由四层 packed noise 和高度曲线共同形成。删除 7x/16x 两层只会损失细边；删除 1x 层则大尺度覆盖结构明显破碎。
- **亮边和暗腹**由双叶 HG、powder、太阳 12 步可见度共同形成。把 `getSunVisibility` 固定为 1 后轮廓仍在，但云内遮挡消失，厚云会被均匀照亮。
- **云下光束**来自独立高度雾积分乘云影。关闭 `VOLUMETRIC_LIGHT` 后天空和云层仍完整，但近地太阳光柱与云投影雾化层消失。
- **低步数颗粒感**来自 Bayer 首样本偏移。把 dither 固定为 0 会让采样面对齐，静态噪点减少但 16 步云层和 8 步雾的条带更明显。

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

### 原代码阅读与教学拆解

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

### 原其他信息

### 原可复用技巧记录

- 2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。
- 云层用球壳而不是平板，远景地平线更自然。
- 主视线积分和太阳方向 shadowing 分离，成本可控且光照层次明显。
- Bayer dither 能减少低步数体积积分的 banding。
- Rayleigh/Mie 相位函数和 powder 项是体积云光照的核心检索关键词。

### 原局限记录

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
