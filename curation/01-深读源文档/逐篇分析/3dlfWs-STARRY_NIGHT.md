# STARRY NIGHT

```yaml
id: 3dlfWs
name: STARRY NIGHT
author: alro
source_url: https://www.shadertoy.com/view/3dlfWs
local_folder: assets/love-top-1000/000163-3dlfWs-STARRY_NIGHT
render_sample: artifacts/render-samples/3dlfWs-STARRY_NIGHT.png
deep_status: reviewed_code_local_preview_issue_moonlit_cloud_atlas
```

## 简介

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。

## 视觉理解

本地截图接近黑屏，只能看到极弱的亮度变化；这和源码描述的星空、月亮、月光云层不一致。当前判断为本地多 buffer/反馈纹理初始化或通道绑定问题，源码仍按完整多 pass 结构整理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::视线样本的光向光学深度单次散射

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：标量，当前帧索引
    鼠标状态：位置与按下标识，像素空间
    相机状态_上一帧：状态，Buffer A 自反馈
    夜景Atlas_上一帧：状态，Buffer B 自反馈
    蓝噪声纹理：采样器，启用条件=尺寸恰为 1024x1024

输出
    Buffer A 输出：状态纹理，前四纹素保存累计角、目标方向、分辨率和鼠标状态
    Buffer B 输出：RGBA atlas，RG=相邻 z 层噪声，B=云图，A=月面纹理
    最终颜色：RGBA，显示空间

核心数据
    相机状态_当前帧：状态，Buffer A 写入，Image 当前帧读取
    夜景Atlas_当前帧：状态，Buffer B 写入，Image 当前帧读取
    云密度：非负标量，世界空间体积消光密度
    云AABB区间：距离区间，世界空间 `[-1000,1000] x [0,1000] x [-1000,1000]`
    云累积颜色：线性 RGB，月光散射贡献
    剩余透射率：标量权重，范围 0..1
    夜空背景：线性 RGB，星点、月周 haze 与月面

函数 f更新夜空相机状态(
    当前像素：二维位置<像素空间>,
    相机状态_上一帧：状态,
    鼠标状态,
    帧号：标量,
    屏幕尺寸：二维尺寸<像素>
) -> 相机状态_当前帧

函数 f生成或复用夜景Atlas(
    当前像素：二维位置<像素空间>,
    相机状态_当前帧：状态,
    夜景Atlas_上一帧：状态,
    帧号：标量
) -> RGBA<atlas像素>

函数 f查询夜云密度(
    世界点：三维位置<世界空间>,
    夜景Atlas_当前帧：采样器,
    时间：标量<秒>
) -> 标量<非负体积密度>

函数 f沿月亮方向积分十步透射(
    云样本点：三维位置<世界空间>,
    月亮方向：单位方向<世界空间>,
    视光夹角余弦：标量
) -> RGB<月光亮度>

函数 f沿主视线积分月光云(
    相机位置：三维位置<世界空间>,
    观察射线：单位方向<世界空间>,
    首样本偏移：权重<0..1>
) -> 云累积颜色与剩余透射率

Pass 依赖
    Buffer A 当前帧读取自身上一帧，更新相机固定纹素
    Buffer B 当前帧读取 Buffer A 当前帧与自身上一帧，初始化或复用噪声、云图和月面 atlas
    Image 当前帧读取 Buffer A、Buffer B 与蓝噪声纹理，直接输出夜空和体积云；不累计历史颜色

顶层流程
    Buffer A:
        [1] 前 5 帧将累计鼠标角初始化为 (0.1,0.07)；之后仅在连续两帧按住鼠标时累加位移，并写目标方向、分辨率标志和按下状态
    Buffer B:
        [2] 首帧或历史像素0全零时，将 6x6 个 34x34 图块及一像素 halo 映射回三维体素，写相邻 z 层 Perlin-Worley 到 RG、二维云图到 B、月面斑纹到 A；稳定帧复用，resize 只重算 B/A
    Image:
        相机位置, 观察射线 = f从当前相机状态建立夜空射线(当前像素, 屏幕尺寸)
        月亮方向 = f根据时间生成月亮方向(时间)
        夜空背景 = f生成星点月周雾和月面(观察射线, 月亮方向, 夜景Atlas_当前帧)
        [3] 云密度函数 = f查询夜云密度；B 云图控制覆盖和云顶，RG atlas 的主形与细节噪声依次侵蚀，最终乘 0.075
        [4] 月光函数 = f沿月亮方向积分十步透射；累计密度后应用四层递减双瓣 HG、Beer 近似和 powder 效应
        [5] 体积积分规则 = 在云AABB区间固定 64 步前到后累积，透射率 <= 0.01 时置零并早停
        [6] 如果 蓝噪声纹理尺寸为 1024x1024: 首样本偏移 = fract(蓝噪声 + (帧号 mod 32) * 黄金比例)；否则使用默认偏移
        云累积颜色, 剩余透射率 = f沿主视线积分月光云(相机位置, 观察射线, 首样本偏移)
        线性颜色 = 0.5 * 云累积颜色 + 夜空背景 * 剩余透射率
        最终颜色 = (f应用ACES和伽马(线性颜色), 1)

关键子过程
    f沿主视线积分月光云:
        云AABB区间 = f求射线与夜云AABB入口出口(相机位置, 观察射线)
        如果 区间为空: 返回 ((0,0,0), 1)
        步长 = 区间长度 / 64；样本点 = 入口点 + 首样本偏移 * 步长 * 观察射线
        云累积颜色 = (0,0,0)；剩余透射率 = 1
        最多循环 64 次:
            云密度 = f查询夜云密度(样本点, 夜景Atlas_当前帧, 时间)
            如果 云密度 > 0:
                月光亮度 = 环境高度项 + 月亮功率 * 双瓣HG * f沿月亮方向积分十步透射(样本点, 月亮方向, dot(观察射线, 月亮方向))
                本段透射率 = exp(-云密度 * 步长)
                云累积颜色 += 剩余透射率 * 月光亮度 * 云密度 * (1 - 本段透射率) / 云密度
                剩余透射率 *= 本段透射率
                如果 剩余透射率 <= 0.01: 剩余透射率 = 0 并结束循环
            样本点 += 步长 * 观察射线
        返回云累积颜色与剩余透射率
```

### 逻辑梳理

一句话心智模型：先缓存可插值的夜云噪声、云图和月面，再沿视线与月光方向积分云密度，最后让剩余透射率露出星空和月亮。

1. **用四个纹素共享观察方向。** Buffer A 读取自身上一帧，前五帧初始化累计鼠标角，之后只有连续按住鼠标才更新，并写目标方向、分辨率变化和按下状态。输出当前相机状态给 Buffer B 与 Image，使多 Pass 使用同一视角，而非保存云或颜色历史。
2. **初始化并复用夜景 atlas。** Buffer B 已拿到当前相机标志与上一帧自身；首帧或历史零值时生成 204x204 有效区域，RG 保存相邻 z slice，B 保存二维云图，A 保存月面斑纹。稳定帧复制缓存，resize 只更新 B/A，减少重算但依赖正确的自反馈和至少 204x204 画布。
3. **由缓存恢复世界空间夜云密度。** Image 在 `[-1000,1000] x [0,1000] x [-1000,1000]` AABB 内先用 B 通道决定覆盖和云顶，再用 RG atlas 的主形与细节噪声逐级侵蚀。输出乘 0.075 的非负密度给主视线和月光射线；参数 `sampleDetail` 未被函数体使用，因此不会真的跳过细节成本。
4. **沿月亮方向估计遮挡。** 每个正密度主样本沿月亮方向到 AABB 出口固定采 10 步，累计密度后应用四层递减的双瓣 HG、Beer 近似和 powder。输出月光亮度给主积分；它制造银色云边与暗腹，也是最坏情况下 64x10 次密度查询的主要成本。
5. **沿相机射线积分六十四段。** 观察射线在 AABB 入口出口间等距采 64 步，每个有效段解析累加散射并更新标量透射率。输出云色与剩余透射率；透射率降到 `0.01` 时置零早停，否则走完区间或预算。
6. **建立星空与月面背景。** 体积积分之外，当前观察方向检查邻近 21 个星点纬度层，月面从 atlas A 通道读取，月周再叠加 glow 与蓝色 haze。输出夜空背景给最终合成；这层提供光源和尺度叙事，但不改变云密度。
7. **抖动并合成最终夜景。** 仅当蓝噪声纹理尺寸恰为 1024 时，蓝噪声和帧号模 32 的黄金比例序列偏移首样本；随后以剩余透射率让夜空背景穿过云层，并做 ACES 与 gamma。输出最终 RGBA；抖动会保留时间颗粒，因为流程没有历史颜色平均。

### 关键算法

**1. 四状态像素的反馈生命周期。** Buffer A 对应[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：前 5 帧把角度初始化为 `(0.1,0.07)`，稳定后读取上一帧状态，只有连续两帧按住鼠标才累加位移。像素 2 比较上一帧保存的分辨率，向 B 发出单帧失效标志。其余像素没有赋值但也不被协议读取。

**2. 带 halo 的三维噪声 atlas 缓存。** Buffer B 将 36 个 z 层排成 6×6 瓦片，每瓦片 32² 核心加 1 像素环绕边界，总有效宽高 204。R 是当前层，G 由坐标整体加 1 后生成“下一层”数据；Image 以 `fract(z)` 插值。初始化触发是 `iFrame<1` 或上一帧 B(0,0)长度为零，分辨率变化不会重算 RG，因此源码明确假设画布至少 204×204。

**3. 覆盖图加两级侵蚀密度。** `clouds` 输入世界点并输出密度与归一化高度。先由 B 通道构造浅碗状云高，再用 `1-PerlinWorley(0.05p)` 侵蚀主形，最后用 `PerlinWorley(0.3p)` 侵蚀细节。Atlas 生成与 `multipleOctaves` 都复用[多频信号叠加](../公共逻辑/多频信号叠加.md)骨架。参数 `sampleDetail` 虽由 light ray 根据累计密度切换，但函数体从未读取它，所以所谓“高密度后跳过细节”当前没有实际效果。

**4. 十步月光消光与四层经验多散射。** `lightRay` 复用[视线样本的光向光学深度单次散射](../公共逻辑/视线样本的光向光学深度单次散射.md)，从云点到 AABB 出口切成 10 段，`j=0` 从当前点起采样，累计密度后交给 `multipleOctaves`。后者固定 4 轮，逐轮把消光尺度乘 0.25、贡献和相位偏心乘 0.5，再叠加 powder 项。这不是额外随机 bounce，而是对多次散射亮度的经验近似。

**5. 六十四步能量形式的前到后积分。** `mainRay` 与[固定步长前到后体积Alpha合成](../公共逻辑/固定步长前到后体积Alpha合成.md)共享 AABB 区间、剩余透射和阈值早停骨架。本例使用 `T=exp(-sigmaE*density*ds)`，并以 `T_view*(L-L*T)/sampleSigmaE` 积分常量源项；因 `sigmaS=1,sigmaA=0`，只在 `density>0` 分支执行，避免零除。停止条件是 64 步、离开预先计算的区间或总透射率不高于 0.01。

**6. 蓝噪声只抖动积分位置。** Image 的 `iChannel2` 是 mipmap/repeat 的蓝噪声纹理；通道尺寸为 1024² 时，偏移为 `fract(blueNoise+(iFrame%32)*goldenRatio)`。它同时扰动云首样本和月周 haze，却不累计历史，所以动画会把空间 banding 换成时间噪声，而不会自行收敛。

### 难点效果怎样形成

- **大块夜云与碎边**由二维 B 覆盖图、主形状侵蚀和细节侵蚀三层形成。删除细节噪声仍保留云团与高度，但边缘更平；删除云图则 AABB 内缺少大尺度覆盖控制。
- **银色云边和暗腹**由视线/月光双积分、双叶 HG 和 powder 共同形成。把 `lightRay` 固定为 1 后云仍有密度轮廓，但月光不会被前方云体遮挡，暗部明显变亮。
- **夜空尺度感**来自 21 个邻纬星层、月面 B.alpha 斑纹、月周 glow 与蓝色 haze。删除背景后云积分仍能运行，但剩余透射穿出的区域变黑，月夜叙事消失。
- **层带隐藏**来自蓝噪声加 32 帧低差异偏移。关闭 `DITHERING` 会使 64 个等距视线样本更容易显出固定层带；本例没有历史平均，因此开启后会保留时间颗粒。
- **本地黑屏风险**集中在 B 的首次 atlas 写入和 A/B 通道顺序。若 B 没拿到当前 A 的分辨率标志、上一帧自反馈未保留，或画布小于 204，Image 的密度与月面读数都会失真。

## 其他信息

### 可复用技巧

- 复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。
- 多 buffer shader 可以把交互相机状态写进固定像素，避免每个 pass 重算状态。
- 月光云层适合用低分辨率云图控制覆盖，再用 Perlin-Worley 和细节噪声雕刻边界。

### 局限

- 本地预览黑屏，当前样本不能作为视觉质量证明。
- 依赖 self-feedback 和 atlas 首帧初始化，本地 renderer 若 pass 顺序或通道绑定不完全兼容，会直接影响最终画面。
- `sampleDetail` 是无效参数，光向高密度时并不会真的跳过细节采样。

### 原代码阅读与教学拆解

### 当前代码阅读

三 pass：Common 放常量和 `saturate/remap`，Buffer A 存交互相机状态，Buffer B 生成噪声 atlas，Image 做最终星空和体积云。

Buffer A 把鼠标方向、相机位置、分辨率变化和鼠标按下状态写进前几个像素。没有鼠标输入时使用默认方向 `(0.1, 0.07)`，让 Image pass 可以从 feedback buffer 恢复视角。

Buffer B 是关键预计算。它在首帧生成一个 6x6 tile 的 3D 纹理 atlas，每个 tile 约 32x32，并带 1 像素 halo。红绿通道保存相邻层级的 Perlin-Worley 噪声，蓝通道保存云图，alpha 通道保存月面纹理。之后帧从 `iChannel1` 读取旧数据；如果分辨率变化，则只更新云图和月面相关内容。

Image pass 先从 Buffer A 取相机方向，再计算月亮方向。星空由 `getStars` 构造：它按纬度层分配随机星点，用 `getGlow` 做闪烁和软光。天空背景在月亮方向附近叠加蓝色 haze；当射线击中月亮球面时，`getMoon` 从 atlas alpha 采样月面斑驳纹理。

云层是盒体体积。`getCloudMap` 从 atlas 蓝通道控制大尺度分布，`getPerlinWorleyNoise` 从红绿通道取 3D 噪声并插值。`clouds` 先按云层高度和 AABB 过滤，再用云图、形状噪声、细节噪声逐步削减密度。

最终渲染用 `mainRay` 沿相机射线采样 64 步体积，`lightRay` 朝月亮方向采样 10 步估计透射。散射项使用 Henyey-Greenstein 相位函数、Beer-Lambert 衰减和能量守恒式 alpha 累积。最后把背景星空按剩余 transmittance 混入，并做 ACES 和 gamma。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度。难度 5，定位：参考样本。

学习说明：

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。

学习要点：
- 这条的主体是月光体积云，星空和月亮主要承担背景、光源和尺度叙事。
- Buffer A 用固定像素保存鼠标方向、相机状态和分辨率变化，保证多 pass 共享同一视角。
- Buffer B 首帧生成 6x6 tile 的 3D Perlin-Worley atlas，并把云图、月面纹理分别写入不同通道。
- Image pass 用云图控制大尺度覆盖，再用 Perlin-Worley 和细节噪声削减云密度边界。
- `mainRay` 和 `lightRay` 结合 Beer-Lambert、Henyey-Greenstein、transmittance/alpha 累积完成月光云层。

练习方向：
- 第一阶段只调 Buffer B atlas。做一个 2D atlas 调试页，显示 6x6 tile、halo、每个通道内容和 tile 坐标到 3D 采样坐标的映射。先确认 Perlin-Worley、云图和月面 alpha 都能写入/读取，再进入最终 Image。
- 第二阶段建立最小云体。实现一层 AABB slab 云，只用高度范围和一张 2D 云覆盖图控制密度，输出 ray entry/exit、步数、密度和 alpha。目标是先有可解释的云体积，而不是一开始就叠多层噪声。
- 第三阶段加入 3D Perlin-Worley 形状。比较无细节、只有形状噪声、形状+细节噪声、云图削边四个版本，观察云团边界如何从软块变成破碎的夜云。调试时单独显示密度切片和沿 ray 的累计 alpha。
- 第四阶段写月光散射。让 `lightRay` 朝月亮方向采样约 10 步，加入 Beer-Lambert transmittance 和 Henyey-Greenstein phase，对比不同相位 g 值、吸收系数和步数对云亮边、暗部和银色边缘的影响。
- 第五阶段补背景和调色。加入星点、月面采样、blue-noise offset、ACES、gamma 和曝光控制，逐项开关记录抖动、带状伪影、曝光压缩和夜景色彩的变化。要把星空/月亮定位为光源和背景，不要盖过体积云主体。
- 第六阶段建立黑屏排查流程。若本地预览异常，按顺序导出 Buffer A 状态像素、Buffer B atlas、月面 alpha、云密度切片和最终 Image。这个条目尤其依赖多 pass 初始化，单看最终黑屏不能评价算法或视觉分类。
- 增加 Buffer A/B 初始化检查器。显示相机状态像素、resolution changed 标志、6x6 atlas tile、halo、Perlin-Worley RG、云图 B、月面 alpha 和首帧/settle 后差异。
- 做 atlas-to-3D sampler 面板。tile 坐标、z slice、halo 插值、3D 采样坐标、Perlin-Worley 输出和云图/细节噪声使用路径逐项显示。
- 建云体积积分 debugger。ray entry/exit、64 步 mainRay、density、alpha/transmittance、10 步 lightRay、HG phase 和 Beer-Lambert 贡献同屏显示。
- 做背景/云/调色剥离。星点、月亮、moon alpha、天空 haze、云体积、blue-noise offset、ACES/gamma 和最终夜景逐层开关。
- 前端展示建议：提供 multi-pass atlas health dashboard、cloud-density slice viewer、moonlight-scattering graph、black-screen diagnosis checklist、BufferA/B/Image compare 和“月光体积云为主体/当前预览受限”提示。

### 原其他信息

### 原可复用技巧记录

- 复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。
- 多 buffer shader 可以把交互相机状态写进固定像素，避免每个 pass 重算状态。
- 月光云层适合用低分辨率云图控制覆盖，再用 Perlin-Worley 和细节噪声雕刻边界。

### 原局限记录

- 本地预览黑屏，当前样本不能作为视觉质量证明。
- 依赖 self-feedback 和 atlas 首帧初始化，本地 renderer 若 pass 顺序或通道绑定不完全兼容，会直接影响最终画面。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 pass 反馈、volumetric/cloud/scattering 主题和 Buffer atlas 初始化；需要把黑屏归因到中间 buffer，而不是最终 Image 代码。
- Pass / 状态结构：Buffer A 在固定像素保存 mouse、view direction、resolution changed 和 mouse-down。Buffer B 首帧生成 6x6 tile、每 tile 32x32 且带 halo 的 3D Perlin-Worley atlas，并把云图写入 blue、月面纹理写入 alpha；分辨率变化时复用旧数据并局部更新。Image 从 Buffer A 取相机方向，从 Buffer B 取星空/月面/云噪声，`mainRay` 做 64 步体积云，`lightRay` 朝月亮做 10 步透射，使用 Henyey-Greenstein、Beer-Lambert、blue-noise offset、ACES/gamma。
- 资源判断：没有模型资源；依赖 Buffer A 状态、Buffer B atlas 和 blue-noise texture。历史黑屏通常要先看 Buffer B 是否成功初始化。
- 预览边界：需要导出 Buffer A 状态像素、Buffer B atlas 和 Image；单看最终黑屏无法判断云层或星空算法。
- 调试建议：保存首帧/settle 后 atlas、月面 alpha、Image 最终图；知识库拆“2D atlas for 3D Perlin-Worley clouds”“moonlit volumetric cloud scattering”“buffer state pixels for interactive sky camera”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“自然与环境 / 天空与大气 / 云层_云海”，而不是“宇宙与科幻 / 行星_卫星”。月亮和星空是光源与背景，视觉主体和技术主体都是月光体积云：Buffer B 的 3D Perlin-Worley atlas、云图和月面 alpha 共同为 Image pass 服务。

技术标签保留“体积渲染”“多 Pass 管线”“反馈 Buffer”“纹理采样”“蓝噪声/抗锯齿”“Hash_随机”“Value_Perlin_Simplex 噪声”“Voronoi_Cellular”“色调映射”“鼠标”。本地预览继续标记为异常：当前样张黑屏，thumbnail 与源码证据证明预期是月夜云海，但前端应提示需要中间 buffer/atlas 排查。

教学定位：这条是云层章节的高级样本。它不是简单用 2D 噪声画云，而是把 3D 云形状预计算到 2D atlas，再在主 pass 中做月光方向的 Beer-Lambert 透射、Henyey-Greenstein 相位函数和 alpha/transmittance 累积。适合和普通单 pass 云、生产天空 LUT 分开讲。
