# Cloud raymarching

```yaml
id: WslGWl
name: Cloud raymarching
author: edo_m18
source_url: https://www.shadertoy.com/view/WslGWl
local_folder: assets/love-top-1000/000176-WslGWl-Cloud_raymarching
render_sample: artifacts/render-samples/WslGWl-Cloud_raymarching.png
deep_status: reviewed_visual_and_code
```

## 简介

一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。

## 视觉理解

截图是紫蓝天空中的一团白色体积云，云体边缘柔软，内部有一些噪声层次。画面简洁，像教学用的 cloud raymarching sample，而不是完整天气系统。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒，只驱动环绕相机
    运行条件：单 Image Pass，无纹理、Buffer 或历史输入；USE_LIGHT=0
输出
    最终颜色：RGBA，云载荷与完整背景直接相加，未做 tone mapping 或 gamma 变换
核心数据
    相机位置：三维位置，世界空间
    观察射线：单位方向，世界空间
    云场值：带符号经验密度标量，正值表示参与云累积，不是 SDF 距离
    视线透射率：标量，初值=1，线性消光近似，可能变为负值
    云累计颜色：RGBA，按固定样本直接加和，alpha 不参与背景遮挡

函数 f查询球形多频云场(世界点: 三维位置<世界空间>) -> 带符号经验密度:
    [1] 多频噪声 = f叠加三层旋转缩放值噪声(0.3 * 世界点)
    返回 0.1 - 0.05 * length(世界点) + 多频噪声

函数 f沿太阳方向近似透射率(
    起始点: 三维位置<世界空间>,
    太阳方向: 单位方向<世界空间>
) -> 透射率<标量，近似值>:
    光采样点 = 起始点；光透射率 = 1
    最多循环 6 次：
        光密度 = f查询球形多频云场(光采样点)
        如果 光密度 > 0：光透射率 *= 1 - (光密度 / 64) * 100
        [2] 如果 光透射率 <= 0.01：结束循环
        光采样点 += 太阳方向 * (20 / 6)
    返回 光透射率

顶层流程
    相机位置, 观察射线 = f建立绕目标运动的相机(当前像素, 屏幕尺寸, 时间)
    样本点 = 相机位置；视线透射率 = 1；云累计颜色 = (0,0,0,0)
    最多循环 64 次，固定覆盖约 40 个世界单位：
        云场值 = f查询球形多频云场(样本点)
        如果 云场值 > 0：
            段密度 = 云场值 / 64
            [3] 视线透射率 *= 1 - 段密度 * 100
            如果 视线透射率 <= 0.01：结束主循环，且本样本不累加颜色
            如果 USE_LIGHT == 1：光透射率 = f沿太阳方向近似透射率(样本点, +X方向)
            否则：光透射率 = 0
            [4] 云累计颜色 += 白色 * 50 * 段密度 * 视线透射率
            如果 USE_LIGHT == 1：云累计颜色 += 粉色 * 30 * 段密度 * 视线透射率 * 光透射率
        样本点 += 观察射线 * (40 / 64)
    背景颜色 = f生成紫蓝垂直渐变(当前像素, 屏幕尺寸)
    [5] 最终颜色.rgb = 云累计颜色.rgb + 背景颜色；最终颜色.a = 云累计颜色.a
    输出 最终颜色
```

### 逻辑梳理

一句话心智模型：先用球形衰减与三层噪声定义云的经验密度，再沿视线固定取样衰减透射率并加亮，最后把结果直接叠到紫蓝背景上。

1. **建立无外部资源的环绕相机。** 单一 Image Pass 只拿像素、分辨率和时间，时间改变相机绕目标的位置，像素生成世界空间单位射线。输出的相机位置与方向供固定距离采样使用，没有 Buffer、纹理或跨帧状态。
2. **把球形包络打碎成云场。** 已有世界空间采样点后，三维值噪声以 `0.5、0.25、0.125` 三层叠加，层间旋转并放大约两倍，再加到随半径下降的球形项。产出是正值表示云内的经验密度；它不是可安全 sphere tracing 的距离，因此下一步必须固定步长采样。
3. **沿视线维护线性近似透射率。** 从相机起点出发，在 40 个世界单位内最多取 64 点；正密度先除以 64，再让透射率乘 `1-100*段密度`。透射率到 `0.01` 以下就停止且跳过当前样本贡献，能降低厚云成本，但因未使用真实步长和指数消光，步数变化会改变浓度，单步因子也可能为负。
4. **按编译开关决定是否查询太阳路径。** 上一步仍有透射率时，`USE_LIGHT=1` 才会从当前点沿 `+X` 再走最多 6 步并产生粉色受光项。仓库源码固定为 `USE_LIGHT=0`，所以该路径、`getNormal` 和 `eps` 均不参与当前画面，实际只累计白色环境云载荷。
5. **直接累加云色而非标准 Alpha。** 每个有效样本把 `50*段密度*视线透射率` 的白色 RGBA 加入结果，启用灯光时才另加粉色项。这个产出没有执行 `A += (1-A)*alpha`，alpha 也不控制后续背景，因此它是艺术化近似而非物理正确体积积分。
6. **把完整背景无条件加回。** 循环结果拿到后，紫蓝垂直渐变完整加入 RGB，即使视线透射率已接近零也不会压暗背景。最终 RGBA 不做 tone mapping、gamma、归一化或采样抖动，厚云表现为在背景上增亮，固定切片也可能形成稳定层带。

### 关键算法

**1. 三层 fBM 负责打破解析球形密度。** `fbm` 是[多频信号叠加](../公共逻辑/多频信号叠加.md)的最小实例：权重依次为 `0.5/0.25/0.125`，频率约乘 `2.02/2.03`，固定矩阵 `m` 旋转层坐标。每次 `scene` 调用执行 3 次 value noise，而每次 value noise 需要 8 个 hash；64 个主样本因此固定进行 192 次 noise corner interpolation 之前的噪声层查询。

**2. 光路提前终止只在 `USE_LIGHT=1` 时存在。** 每个有密度的主样本会沿 `+X` 太阳方向再走 6 步，范围 20；`Tl<=0.01` 时停止。默认宏为 0，预处理后整段循环、`Tl` 和粉色 `col2` 都消失，因此当前画面没有云内方向性自阴影。

**3. 视线消光是线性近似，且更新顺序偏暗。** 它与[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)共享“近到远、维护剩余透射率、阈值退出”的骨架，但实际写成 `T*=1-density/64*100`，没有把真实步长 `40/64` 放进指数消光。因而步数变化不会保持相同光学厚度；单步因子还可能变负，并在贡献累加前直接 break。

**4. 颜色贡献不是标准预乘 alpha 递推。** 白色项为 `50*(density/64)*T`，可选光项为 `30*(density/64)*T*Tl`，两者直接加到 `vec4 color`。代码没有累计 `A += (1-A)*alpha`，alpha 通道也跟随白色/粉色项增长且未用于背景合成；这是一种教学性艺术近似，不应解读成严格 Beer-Lambert 解。

**5. 背景始终无条件相加。** 即使 `T` 已接近零，背景仍完整加入 `color.rgb`，所以厚云不会真正遮住背景，只会在其上变亮。把末尾替换为 `cloud + T*background` 后，轮廓位置不变，但厚处会正确压暗背景并显著增强体积感。

### 难点效果怎样形成

- 球形低频项给云团有限范围，三层 fBM 让边缘破碎；删除 `fbm` 后会退化为近似平滑球雾，固定步进结构仍能工作。
- 厚度主要由沿视线连续遇到多少正密度样本以及 `T` 的乘积衰减产生，不存在表面命中。把 `scene` 误当 SDF 并按返回值推进，会跨过密度层并破坏积分。
- 默认白云的层次来自密度与剩余透射率的变化，而非灯光。打开 `USE_LIGHT` 后才会增加太阳向 6 步遮挡与粉色项，最坏成本从每像素 64 次 `scene` 增至“64 次主查询 + 每个非空点 6 次光查询”。
- 固定采样没有 jitter，层纹会稳定附着在视线采样面上。替换为每像素抖动首样本可打散 banding，但单帧会出现噪声，需要额外时域策略才能稳定。

## 其他信息

### 可复用技巧

- 初学体积云时，把 `scene` 明确写成密度函数，不要和 SDF distance 混淆。
- 固定步长 raymarch 更容易解释体积积分，适合作为教学版本。
- 光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。
- 透射率低于阈值时 early out 是体积渲染的重要优化。

### 局限

- 云只有一个球状密度团，没有高度剖面、天气图、风场和多重散射。
- 默认 `USE_LIGHT=0`，截图没有真实太阳透射阴影。
- 固定步长容易在厚云和近景出现采样带状，需要 jitter 或自适应步长改进。
- 背景未乘剩余透射率，RGBA 累积也不是标准预乘 alpha 合成。

### 原有代码阅读

单 Image pass，源码注释明确是学习 cloud raymarching。`noise` 是经典 3D value noise，`fbm` 叠三层并用固定矩阵旋转采样方向。`scene(pos)` 返回云密度而不是普通 SDF：`0.1 - length(pos)*0.05 + fbm(pos*0.3)`，大于 0 表示进入云体。

`mainImage` 设置围绕目标的相机，沿 ray 固定采样 `sampleCount=64` 次，步长 `zMax/sampleCount`。每步取 density，如果大于 0，就用 `tmp = density/sampleCount` 更新 transmittance `T *= 1 - tmp*absorption`，并把 `opacity * tmp * T` 作为白色云贡献累积。`USE_LIGHT` 宏打开时会沿太阳方向再做 `sampleLightCount=6` 次 light marching，计算光路 transmittance；默认截图中关闭了直接 light scattering，只显示 ambient cloud。

### 教学拆解建议

- 标签建议：体积云入门、density field、固定步长积分、transmittance、absorption、light marching。
- 手册中应把它和 Perlin-Worley shape texture 放在相邻小节：一个讲密度资产，一个讲体积积分。
- 需要补图说明 `ray sample` 与 `light sample` 是两条不同积分路径。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。

学习要点：
- 初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。
- 固定步长 raymarch 更容易解释体积积分，适合作为教学版本。
- 光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。
- 透射率低于阈值时 early out 是体积渲染的重要优化。

练习方向：
- 先只显示 `scene(pos)` 的密度值，明确它返回的是 density-like 标量，不是 SDF 距离。这个区别很重要：SDF raymarch 可以按距离安全前进，而云体 raymarch 通常用固定步长或抖动步长积分密度。把密度直接输出成灰度，有助于观察球形衰减和 fbm 噪声如何共同形成云团。
- 实现 64 步固定步长 view raymarch，逐步记录 `tmp = density/sampleCount`、透射率 `T` 和白色云贡献。每一步都不是“命中表面”，而是采样一小段体积并累积颜色与透明度。练习时可以把第 8、16、32、64 步分别输出，观察云从稀疏雾气到厚云的形成过程。
- 加入 `absorption`、`opacity` 和 `T` 阈值 early-out，观察厚云中采样如何提前终止。`absorption` 控制光在体积中被吃掉的速度，`opacity` 控制每次密度对 alpha 的贡献，`T` 越低说明视线剩余透射率越少。early-out 是体积渲染的常见优化，但阈值过高会让云内部显得硬、断层明显。
- 打开 `USE_LIGHT`，沿太阳方向做 6 步 light marching，比较 ambient-only 云和带 `Tl` 透光阴影的云。这里的 light marching 是从当前采样点朝光源方向估计遮蔽，不是完整多重散射。它能显著提升云的厚度和方向感，但也会增加成本，并可能在低步数下产生条带。
- 在固定步长基础上加入起点 jitter 或步数变化，观察 banding、噪声和云边缘稳定性的取舍。固定步长画面稳定但容易有层纹，jitter 能打散层纹但会引入噪声；如果再加时间累积或蓝噪声采样，就能把这个入门云 shader 扩展成更接近实时引擎体积云的练习框架。
- 增加 density vs distance 对照。相同 `scene(pos)` 输出密度图、误当 SDF 的错误步进图和正确固定步长积分图，强化体积云第一课的概念边界。
- 做 view ray sample log。选中像素列出 64 步位置、density、`tmp`、`T`、贡献和 early-out 点，直接展示颜色如何从积分累积出来。
- 建 light marching 双路径图。view ray sample 与 sun ray sample 分开画，显示 `T` 和 `Tl` 的组合关系，避免把光照采样误解成主 ray。
- 做步数/jitter 扫描。32/64/128 步、无 jitter/随机 jitter/蓝噪 jitter 的层纹、噪声和成本矩阵。
- 前端展示建议：提供 density field viewer、sample log table、transmittance graph、light-march toggle、jitter/step compare 和“入门云非天气系统”提示。

### 既有其他信息

#### 可复用技巧（原记录）

- 初学体积云时，把 `scene` 明确写成密度函数，不要和 SDF distance 混淆。
- 固定步长 raymarch 更容易解释体积积分，适合作为教学版本。
- 光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。
- 透射率低于阈值时 early out 是体积渲染的重要优化。

#### 局限（原记录）

- 云只有一个球状密度团，没有高度剖面、天气图、风场和多重散射。
- 默认 `USE_LIGHT=0`，截图没有真实太阳透射阴影。
- 固定步长容易在厚云和近景出现采样带状，需要 jitter 或自适应步长改进。

### 二次复查记录

这条应放进“体积渲染入门：密度、吸收和透射率”章节。它最适合作为体积云第一课，因为 `scene(pos)` 明确返回 density：`0.1 - length(pos)*0.05 + fbm(pos*0.3)`，大于 0 才参与积分。这里没有 SDF surface，也没有 sphere tracing，学习时必须把“距离场推进”和“体积固定步长积分”分开。

主循环结构可以直接作为教材伪代码。64 个视线 sample 按固定 `zstep` 前进，命中密度后计算 `tmp = density/sampleCount`，用 `T *= 1.0 - tmp*absorption` 更新透射率，再把 `opacity * tmp * T` 作为白色云贡献累积。`T` 小到阈值后 early out，是体积渲染最直观的性能优化。

`USE_LIGHT` 宏打开后会沿太阳方向再采 6 次 `scene(lp)`，得到光路透射率 `Tl`，再把 `T*Tl` 乘进光色。默认关掉光照反而更利于教学：先只看密度和 alpha 积分是否正确，再单独开启 light marching 观察云内阴影。

### 质量审计记录

审计结论：这篇应归入 beginner volumetric cloud integration / density-field raymarch。它是教学样本，源码注释也明确表示 cloned/refers to cloud raymarching materials；主线是体积积分，不是 surface SDF。

教学手册中建议把 `scene(pos)` 的语义讲透：它返回 `0.1 - length(pos)*0.05 + fbm(pos*0.3)` 这样的 density-like 值，大于 0 才参与云体积分。主循环固定 64 个 view samples，每个 sample 用 `tmp=density/sampleCount` 更新 `T *= 1.0 - tmp*absorption`，再累积 `opacity * tmp * T` 的白色云贡献。`USE_LIGHT` 默认关闭，开启后才沿太阳方向做 6 次 light samples 估计 `Tl`。

质量边界：无外部资源，源码未见明确许可证；默认画面没有真实云内阴影。它适合放在体积渲染第一课，用来区分“固定步长密度积分”和“sphere tracing 找表面”，不应当作为完整天气系统、云资产管线或多重散射模型。
