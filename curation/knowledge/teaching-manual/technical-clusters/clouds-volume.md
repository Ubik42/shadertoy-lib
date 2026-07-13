# 技术簇：云、雾、烟与体积积分

[返回技术簇目录](README.md)

对应章节：[云、雾、烟与体积积分](../04-natural/03-clouds-fog-volume.md)

体积类 shader 要先分清两个问题：密度场从哪里来，光如何在密度场中累积。不要把短代码雾洞、教学体积积分、生产型云层和大气散射混在同一个复杂度层级里。

## 云雾学习判别地图

云、雾、烟、大气和星云都可能写成“沿 ray 累积颜色”，但学习入口完全不同。先判断密度来源和光照模型，再决定该读公式、噪声、pass 管线、LUT、路径采样还是短代码表达式。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 参与介质公式课 | 这篇主要在解释 `sigmaS/sigmaE`、transmittance、步内积分或采样 PDF 吗？ | [VolumetricIntegration](../../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md)、[Single Scattering](../../../deep-generated/shaders/ltj3zW-Single_Scattering.md) | 前者讲高消光介质里的解析步长积分；后者在均匀介质中用 equiangular sampling 估计小光源单次散射。 | 透射率、消光/散射系数、单次散射、体积阴影、均匀采样与重要性采样。 |
| 入门密度云 | `scene(pos)` 返回的是 density，而不是 SDF surface distance 吗？ | [Cloud raymarching](../../../deep-generated/shaders/WslGWl-Cloud_raymarching.md)、[Volume raycasting](../../../deep-generated/shaders/lss3zr-Volume_raycasting.md) | 固定步长 view ray 积分 density、absorption 和 opacity；光照 march 可先关掉，等 density/alpha 正确后再打开。 | density field、固定步长、early-out、view ray 与 light ray 分离。 |
| 单朵体积云管线 | 云是否有明确的 shape map、detail noise、AABB、light ray 和抖动稳定策略？ | [VOLUMETRIC CLOUD](../../../deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) | Buffer A 生成 3D 噪声 atlas，Buffer C 控制云图，Image 用 primary/light ray、Beer-Lambert、HG 相函数和 blue-noise 抖动渲染单朵云。 | 3D noise atlas、cloud map、density carving、primary/light ray、banding 处理。 |
| 无纹理厚云层 | 云层是否是一整片 overcast slab，而不是单朵英雄云？ | [Volumetric Overcast Clouds](../../../deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md) | 用内置 simplex/fBM 生成大面积云层密度，`volume_sampler_t` 保存透射率/颜色/alpha，光照是简化高度亮度。 | coverage、cloud thickness、Beer-Lambert slab、textureless 密度、阴天参数表。 |
| 大气散射公式与快速近似 | 主体是行星大气、Rayleigh/Mie、optical depth 和 aerial perspective 吗？ | [Atmospheric scattering explained](../../../deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md)、[Fast Atmosphere](../../../deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) | 前者是 MIT 教学版双层积分；后者把大气压成可迁移 `GetAtmosphere()` 近似，并用多 pass 缓存地形、云和遮挡。 | 行星球壳、光学深度、相函数、臭氧吸收、快速大气函数与自然场景缓存。 |
| 生产天空 LUT | 是否把大气积分预计算成多张 LUT，再由最终 pass 查表？ | [Production Sky Rendering](../../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) | Buffer A/B/C 分别生成 transmittance、multiple-scattering 和 sky-view LUT；本地最终预览黑屏时也要先调试 LUT 中间图。 | LUT 参数化、sky-view 映射、多重散射近似、生产大气架构调试。 |
| 高成本随机体积路径追踪 | 光是否在体积、地面和固体之间随机改向并多帧收敛？ | [Photoreal Clouds](../../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) | 用 `ScatterData` 统一空气、云、地面和固体，Buffer A 随机散射并自反馈累积，Image 做 HDR-to-LDR。 | 多次散射、统一介质接口、progressive accumulation、噪声和能量偏差。 |
| 短代码雾洞/发光体积 | 它更像 `1./distance` 亮度累积和 tone map，而不是物理散射吗？ | [Nox](../../../deep-generated/shaders/WfKGRD-Nox.md)、[Tiny Clouds](../../../deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) | 用圆柱/球/重复空间距离、多尺度 sine 或短 fBM 扰动、`1./s` 累积和 `tanh` 压缩制造云洞氛围。 | code-golf 展开、距离反比累积、动态范围压缩、视觉骨架与物理模型的边界。 |

推荐学习顺序：

1. 从 `VolumetricIntegration` 开始，先把 `sigmaS`、`sigmaE`、transmittance 和步内积分学清楚。
2. 读 `Cloud raymarching`，只看 density、view ray、light ray、absorption 和 early-out，不急着追求真实云。
3. 读 `Single Scattering`，理解均匀介质中为什么小光源附近要用 equiangular sampling。
4. 读 `VOLUMETRIC CLOUD`，把噪声 atlas、cloud map、density carving、primary/light ray 和抖动稳定串起来。
5. 读 `Volumetric Overcast Clouds`，学习不靠外部贴图的大面积厚云层参数。
6. 再进入 `Atmospheric scattering explained` 和 `Fast Atmosphere`，区分可读公式版和工程近似版大气。
7. 读 `Production Sky Rendering`，把大气积分从每像素计算推进到 LUT 架构。
8. 最后读 `Photoreal Clouds` 与 `Nox`：一个说明真实多次散射为什么贵，一个说明短代码体积视觉为什么不能当物理云。

最容易混淆的边界：

- density field 不是 SDF。`Cloud raymarching` 的 `scene(pos)` 是密度，不能用 sphere tracing 距离步长去读。
- `VolumetricIntegration` 和 `Single Scattering` 是公式/采样教学，不是美术云层模板；画面朴素是为了让变量关系清楚。
- `VOLUMETRIC CLOUD` 是单朵 AABB 云，不是天气系统；它的价值在数据层、形状层、光照层和稳定层清晰分工。
- `Volumetric Overcast Clouds` 是无纹理厚云层骨架，光照近似简化；不要把它和带太阳方向 shadow ray 的高质量云混为一谈。
- `Atmospheric scattering explained` 是可读双层积分公式版，`Fast Atmosphere` 是可迁移近似函数 + 多 pass 自然场景缓存，`Production Sky Rendering` 是 LUT 架构；三者都属于大气，但学习目标不同。
- `Photoreal Clouds` 是多帧收敛的随机体积路径追踪，单帧噪声高是模型特点，不是普通预览失败。
- `Nox` 这类短代码雾洞靠距离扰动、倒数亮度和 tone map 成立；它适合学视觉骨架和代码展开，不适合当生产云层参考。

## 簇 1：基础体积积分与参与介质

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何沿射线累积密度、吸收、透射率和单次散射。 |
| 最小案例 | `VolumetricIntegration` |
| 标准案例 | `Single Scattering` |
| 变体案例 | `Volumetric Raymarching Sample`、`Equi-Angular Sampling` |
| 边界案例 | `Radial Blur`：有光束感，但核心是屏幕空间后期。 |

核心读法：

1. 找 ray 的进入/离开区间：球、盒、平面 slab 或场景深度。
2. 找每步密度 `density`、步长 `dt`、消光 `sigmaE` 和散射 `sigmaS`。
3. 看透射率 `T` 如何衰减，颜色如何前向累积。
4. 看是否有光源方向的 secondary march 或重要性采样。

常见误解：

- 体积积分不是 alpha 混合一堆半透明平面。
- SDF 可以作为密度骨架，但密度不等于距离。
- 步长越小不一定越好，噪声、抖动和重要性采样同样关键。

练习路线：

1. 在一个盒子内做固定步长 fog。
2. 加 Beer-Lambert 透射率。
3. 加太阳方向一次 light march。
4. 对比均匀采样和靠近光源的重要性采样。

前端展示建议：

- ray 区间和采样点。
- density、transmittance、in-scattering 分屏。
- 步长 slider。
- 均匀采样/重要性采样对比。

## 簇 2：教学型体积云

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何从 fBM 密度函数做出可读云团，并解释每个参数。 |
| 最小案例 | `Cloud raymarching` |
| 标准案例 | `Clouds` |
| 变体案例 | `Volume raycasting`、`Volumetric cloud` |
| 边界案例 | `2D Clouds`：适合作为噪声/平面云入门，不是完整体积云。 |

核心读法：

1. 找云的包围体：球、盒、slab、圆柱或高度层。
2. 找密度函数：fBM、ridged、spiral noise 或纹理切片。
3. 看 coverage/threshold 如何控制云量。
4. 看自阴影是完整 light march、短偏移采样还是简单密度差。
5. 看抖动和 early exit 如何减少条带和成本。

常见误解：

- 云的形状不只来自 noise；包围体和 coverage 同样决定轮廓。
- 单次散射版本适合学习，多次散射/路径追踪版本不适合作为第一步。
- 云的“白”来自光照和透射，不是直接把 density 画白。

练习路线：

1. 在球形包围体内采样 fBM 密度。
2. 加 coverage 阈值和边缘平滑。
3. 加太阳方向 4-8 步 light march。
4. 加随机起点抖动和 early exit。

前端展示建议：

- 包围体显示。
- density field 切片。
- coverage 阈值 slider。
- 主视线采样点和太阳方向采样点。
- 抖动开关和条带对比。

## 簇 3：生产型云、天空 LUT 与缓存

| 字段 | 内容 |
|---|---|
| 学习问题 | 高成本云天空如何拆成噪声 atlas、云图、相机状态、LUT 和最终合成。 |
| 最小案例 | `VOLUMETRIC CLOUD` |
| 标准案例 | `Production Sky Rendering` |
| 变体案例 | `Overcast Cloud`、`STARRY NIGHT`、`Himalayas` |
| 边界案例 | `Photoreal Clouds`：更像体积路径采样研究，不是实时生产型 LUT 管线。 |

核心读法：

1. 先画 pass 图：噪声生成、云图、相机状态、LUT、主渲染、后处理。
2. 看 3D 噪声如何打包为 2D atlas。
3. 区分 shape noise、detail noise、weather/coverage map。
4. 找时间重投影或多帧收敛逻辑。
5. 找天空、大气、云层和地形如何共享太阳方向与曝光。

常见误解：

- 生产型云的价值不是行数多，而是分层清楚：形状、细节、光照、缓存、合成。
- LUT 不是美术贴图，而是把昂贵积分预先映射到参数空间。
- 云和天空分开算后，色调映射/曝光必须统一，否则会像拼贴。

练习路线：

1. Buffer A 生成 2D atlas 噪声。
2. Buffer B 保存云 coverage/weather map。
3. Image pass 采样 atlas 做体积云。
4. 增加一个低分辨率或历史累积 pass。

前端展示建议：

- 噪声 atlas 页查看。
- cloud map、shape noise、detail noise 分层。
- LUT 参数取样。
- 云层关闭/开启、低分辨率/全分辨率对比。

## 簇 4：大气散射与行星天空

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用行星球壳、Rayleigh/Mie、optical depth 和相函数得到天空、霞光和太空视角。 |
| 最小案例 | `Atmospheric Scattering Sample` |
| 标准案例 | `Atmospheric scattering explained` |
| 变体案例 | `Fast Atmosphere`、`Atmosphere system test` |
| 边界案例 | `The sun, the sky and the clouds`：集合了多个天空近似，适合作综合对照。 |

核心读法：

1. 把地球/行星当内球，大气层当外球。
2. 先求视线与大气球壳的交点区间。
3. 视线积分中再沿太阳方向估计 light optical depth。
4. Rayleigh 控制蓝天和红霞，Mie 控制前向散射和太阳周围亮雾。
5. scale height 决定密度随高度衰减。

常见误解：

- 天空渐变不是简单上蓝下黄，太阳角度和观察高度会改变光路长度。
- Rayleigh/Mie 不是颜色常量，而是波长、相函数和光学深度共同作用。
- 大气散射可近似，但参数语义要保留，便于迁移到引擎。

练习路线：

1. 写球壳 ray intersection。
2. 做只含 Rayleigh 的天空。
3. 加 Mie 前向散射。
4. 加地面/山体遮挡和雾。

前端展示建议：

- 行星内球/大气外球截面。
- view optical depth 与 light optical depth 曲线。
- Rayleigh/Mie 分量分屏。
- 太阳高度 slider。

## 簇 5：短代码雾洞、烟和丝状体积

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何用少量循环和距离反比累积做强视觉体积感。 |
| 最小案例 | `Tiny Clouds` |
| 标准案例 | `Nox` |
| 变体案例 | `Ether`、`Fur Space 3`、`Phosphor 2` |
| 边界案例 | `VOLUMETRIC CLOUD`：同属体积，但复杂度和工程目标完全不同。 |

核心读法：

1. 还原短代码中的空间变换、距离函数和累积变量。
2. 找 `1./d`、`tanh`、指数衰减或 glow 累积。
3. 区分“看起来像云雾”和“物理体积积分”。
4. 看变量复用是否隐藏了 fBM octave 或步长控制。

常见误解：

- 短代码体积视觉强，不代表物理正确。
- `1./distance` 累积容易爆亮，通常依赖 tone map 压住动态范围。
- 这类案例适合学习视觉骨架和代码压缩，不适合作真实云层参考。

练习路线：

1. 用圆柱或球距离做基础空间。
2. 加正弦/fBM 扰动。
3. 沿 ray 累积 `1.0 / max(d, eps)`。
4. 用 `tanh` 或 filmic tone map 压缩亮度。

前端展示建议：

- 还原后的可读代码片段。
- 原始距离、扰动距离、亮度累积。
- tone map 前后对比。
- 步数与画质/性能对比。
