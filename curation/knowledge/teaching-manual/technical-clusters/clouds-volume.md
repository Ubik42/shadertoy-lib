# 技术簇：云、雾、烟与体积积分

[返回技术簇目录](README.md)

对应章节：[云、雾、烟与体积积分](../04-natural/03-clouds-fog-volume.md)

体积类 shader 要先分清两个问题：密度场从哪里来，光如何在密度场中累积。不要把短代码雾洞、教学体积积分、生产型云层和大气散射混在同一个复杂度层级里。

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
