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

函数 f读取伪三维噪声(三维坐标):
    [1] 取z的相邻两个整数切片
    从iChannel0按切片偏移读取两个红通道值
    返回 两切片间线性插值

函数 f云密度(世界点):
    把世界点y转换成相对地球球面的高度
    若高度不在1600到2100米: 返回0
    [2] 叠加1x、2x、7x、16x四层移动噪声，权重0.5、0.25、0.125、0.0625
    用smoothstep覆盖阈值和上下高度曲线整形
    返回 密度 * 0.03

函数 f太阳可见度(云样本点):
    沿太阳方向以500/12为步长循环12次累计f云密度
    [3] 返回 exp2(-累计密度 * 500/12)

函数 f积分云层(视线, 天空颜色, 抖动, 太阳颜色):
    用射线球交取云底球与云顶球的正向远根
    起点 = 视线*云底根; 终点 = 视线*云顶根
    步长向量 = (终点-起点)/16; 样本点 = 起点 + 抖动*步长向量
    散射 = 0; 透射率 = 1
    [4] 循环16步:
        光学厚度 = f云密度(样本点) * length(步长向量)
        若 光学厚度 > 0:
            入射散射 = f双叶HG相函数与Beer-Powder光照(光学厚度, f太阳可见度)
            散射 += 入射散射 * 透射率
            透射率 *= exp2(-光学厚度)
        样本点 += 步长向量
    返回 按云入口距离淡回天空(天空*透射率 + 散射)

函数 f积分高度雾体积光(视线, 已有颜色, 抖动, 太阳颜色):
    从相机到云底高度切成8步
    [5] 循环8步:
        用指数高度雾得到本步光学厚度
        沿太阳方向跨云层取4个云密度样本作为云影
        累加HG太阳散射与天空散射，并更新透射率
    返回 已有颜色*透射率 + 雾散射

函数 f渲染像素(像素):
    [6] 从屏幕和鼠标生成世界视线与太阳方向
    抖动 = f16阶Bayer(像素)
    天空颜色, 太阳透射色 = f解析RayleighMie大气近似()
    颜色 = f积分云层(视线, 天空颜色, 抖动, 太阳透射色)
    颜色 = f积分高度雾体积光(视线, 颜色, 抖动, 太阳透射色)
    应用自定义tone mapping与2.2 gamma
    输出颜色
```

### 逻辑梳理

1. 这是单 Image Pass；`iChannel0` 是线性过滤、repeat 包裹的 2D 噪声纹理，代码把它按 z 切片偏移读取成伪 3D 噪声。没有反馈状态。
2. `gatherPositions` 把屏幕点转为世界视线。当前 `cameraMode=2` 固定相机方向，让鼠标控制太阳方向；未启用球面投影宏。
3. 云层位于地球半径外 1600 到 2100 米。`rsi` 给云底、云顶球交点，主云积分取两者正向远根之间的 16 等分段，并用 Bayer 值偏移首样本。
4. 每个有密度的视线样本沿太阳方向再取 12 个云密度样本，结合双叶 HG、powder 和 Beer 衰减计算单次散射；主循环没有透射阈值早停。
5. 云层之后还有独立的 8 步高度雾积分。每个雾样本用 4 个太阳向云样本估计云影，使云也能遮挡近地体积光。
6. 最终顺序是解析大气天空、云层合成、高度雾体积光、自定义 tone map、gamma；这些层都在同一个像素调用内完成。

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
