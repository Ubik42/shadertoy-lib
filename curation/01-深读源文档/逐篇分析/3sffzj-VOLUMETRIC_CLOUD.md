# VOLUMETRIC CLOUD

```yaml
id: 3sffzj
name: VOLUMETRIC CLOUD
author: alro
source_url: https://www.shadertoy.com/view/3sffzj
local_folder: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD
thumbnail: assets/love-top-1000/000135-3sffzj-VOLUMETRIC_CLOUD/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_cloud_runtime
```

## 简介

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

## 视觉理解

画面是蓝天中一朵白色厚云，云底柔和、边缘蓬松，像云体渲染技术 demo。默认不是云海场景，而是一个可用鼠标环绕观察的单个 volumetric cloud。

原始标签包括：raymarching, noise, cloud, lighting, perlin, volumetric, worley, phase, density, beerlambert。Common 中源码许可为 MIT。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：标量，当前帧索引
    鼠标状态：位置与按下标识，像素空间
    噪声Atlas_上一帧：状态，Buffer A 自反馈
    相机状态_上一帧：状态，Buffer B 自反馈固定纹素
    云图_上一帧：状态，Buffer C 自反馈
    蓝噪声纹理：采样器，1024x1024 随机偏移

输出
    Buffer A 输出：RGBA atlas，R/G=相邻 z 层 Perlin-Worley，A=有效标记
    Buffer B 输出：状态纹理，前四纹素保存相机与分辨率状态
    Buffer C 输出：云分布图，当前帧二维覆盖与高度
    最终颜色：RGBA，显示空间

核心数据
    噪声Atlas_当前帧：状态，6x6 个 34x34 图块，核心 32x32 且含一像素 halo
    相机状态_当前帧：状态，Buffer B 写入，Image 当前帧读取
    云图_当前帧：状态，Buffer C 写入，Image 当前帧读取
    云密度：非负标量，世界空间体积消光密度
    主视线区间：距离区间，射线位于云 AABB 内的入口到出口
    云累积颜色：线性 RGB，前到后散射贡献
    剩余透射率：RGB 权重，范围 0..1

函数 f生成或复用三维噪声Atlas(
    当前像素：二维位置<像素空间>,
    噪声Atlas_上一帧：状态,
    帧号：标量
) -> RGBA<atlas像素>

函数 f查询世界空间云密度(
    世界点：三维位置<世界空间>,
    噪声Atlas_当前帧：采样器,
    云图_当前帧：采样器,
    时间：标量<秒>
) -> 标量<非负体积密度>

函数 f沿太阳积分十步入射光(
    云样本点：三维位置<世界空间>,
    太阳方向：单位方向<世界空间>,
    视光夹角余弦：标量
) -> RGB<入射散射亮度>

函数 f沿主视线积分云层(
    相机位置：三维位置<世界空间>,
    观察射线：单位方向<世界空间>,
    首样本偏移：权重<0..1>
) -> 云累积颜色与剩余透射率

Pass 依赖
    Buffer A 当前帧读取自身上一帧，首帧生成静态噪声 atlas，稳定帧复制
    Buffer B 当前帧读取自身上一帧，更新相机固定纹素
    Buffer C 当前帧读取 Buffer B 当前帧和自身上一帧，首帧或分辨率变化时重画云图
    Image 当前帧读取 A、B、C 与蓝噪声纹理，直接输出颜色；不累积历史颜色

顶层流程
    Buffer A:
        [1] 如果 帧号为首帧 或 上一帧左下纹素无效: 将 6x6 图块和 halo 映射回三维体素，生成当前与下一 z 层 Perlin-Worley 写入 R/G；否则复制上一帧 atlas
    Buffer B 与 Buffer C:
        [2] Buffer B 由鼠标历史更新极角、相机位置、分辨率变化和按键状态；Buffer C 在首帧或分辨率变化时绘制三个相交圆的云图，否则复制上一帧
    Image:
        相机位置, 观察射线 = f从当前相机状态建立世界空间射线(当前像素, 屏幕尺寸)
        [3] 云密度函数 = f查询世界空间云密度；二维云图给覆盖和高度，atlas 主形与细节噪声依次侵蚀密度
        [4] 入射光函数 = f沿太阳积分十步入射光；累计太阳光路密度后应用四阶双瓣相位消光近似与 powder 效应
        [5] 体积积分规则 = 在云 AABB 区间内固定 32 步，按解析段散射贡献前到后累积并乘 Beer-Lambert 透射率，透射率 RGB 长度 <= 0.001 时早停
        [6] 首样本偏移 = f由蓝噪声与帧号模32黄金比例序列生成抖动(当前像素, 蓝噪声纹理, 帧号)
        云累积颜色, 剩余透射率 = f沿主视线积分云层(相机位置, 观察射线, 首样本偏移)
        线性颜色 = 0.5 * 云累积颜色 + f生成日间天空(观察射线) * 剩余透射率
        最终颜色 = (f应用ACES和伽马(线性颜色), 1)

关键子过程
    f沿主视线积分云层:
        主视线区间 = f求射线与云AABB的入口出口(相机位置, 观察射线)
        如果 区间为空: 返回 ((0,0,0), (1,1,1))
        步长 = 区间长度 / 32；样本点 = 入口点 + 首样本偏移 * 步长 * 观察射线
        云累积颜色 = (0,0,0)；剩余透射率 = (1,1,1)
        最多循环 32 次:
            云密度 = f查询世界空间云密度(样本点, 噪声Atlas_当前帧, 云图_当前帧, 时间)
            如果 云密度 > 0:
                入射光 = 环境光 + f沿太阳积分十步入射光(样本点, 太阳方向, dot(观察射线, 太阳方向))
                解析计算本段散射并按剩余透射率累加；剩余透射率 *= exp(-云密度 * 步长)
                如果 length(剩余透射率) <= 0.001: 结束循环
            样本点 += 步长 * 观察射线
        返回云累积颜色与剩余透射率
```

### 逻辑梳理

一句话心智模型：先把三维 Perlin-Worley 噪声缓存成二维 atlas，再用云图和两级噪声查询密度，最后沿视线与太阳方向双重积分得到受光体积云。

1. **首帧建立可插值噪声 atlas。** Buffer A 把 `32x32x36` 周期体噪声铺成 6x6 个 34x34 图块，一像素 halo 负责跨图块边界，R/G 保存相邻 z slice。输出当前帧 atlas 给 Image；稳定帧直接复制上一帧，所以它是静态缓存，不是时间演化模拟。
2. **维护相机和二维云分布。** Buffer B 在固定四个纹素中更新极角、鼠标、相机位置和分辨率标志，Buffer C 据此在首帧或 resize 时重画三个相交圆的云图。输出共享相机状态与覆盖图给 Image，既统一多 Pass 视角，也避免每帧重算静态分布。
3. **把缓存还原为世界空间密度。** Image 已拿到 atlas 与云图后，先由二维云图决定覆盖、云底和云顶，再用 atlas 的主形噪声和细节噪声依次侵蚀。输出非负云密度给两条积分射线；大尺度分布与蓬松碎边职责分开，空覆盖区域可提前跳过昂贵噪声。
4. **估计每个云样本的太阳入射。** 主视线遇到正密度后，从该点沿太阳方向到 AABB 出口固定取 10 个密度样本，累计光学厚度并应用双瓣相位、四阶经验多散射与 powder。输出入射亮度给主积分；云背光暗部和亮边由此形成，但最坏情况下每个主样本都追加十次密度查询。
5. **前到后积分三十二段云体。** 相机射线只在 `[-100,100] x [0,100] x [-100,100]` AABB 的入口出口间等距采 32 步，每段按 Beer-Lambert 更新 RGB 透射并解析累加散射。输出云色与剩余透射率；透射率长度降到 `0.001` 时早停，浓云可少走后续步骤。
6. **抖动层带并合成天空。** 当前像素的蓝噪声加帧号模 32 的黄金比例序列只偏移首个体积样本，随后剩余透射率让日间天空穿过云层。输出经 ACES 和 `1/2.2` 伽马的 RGBA；抖动把固定层带换成时间颗粒，但没有历史颜色平均，不会自行收敛。

### 关键算法

**1. 二维 atlas 用显式页布局模拟三维周期噪声。** 每个核心 slice 是 `32x32`，外围 halo 把相邻边界折回；`get3Dfrom2D` 用图块编号恢复 z。R 写本层，G 写下一层，Image 的 `getPerlinWorleyNoise` 一次 RG 读取后按 `fract(z)` 混合。生成阶段最重的是 Worley 的 `3x3x3` 邻域搜索，并叠加多个 cell 频率。

**2. 反馈纹理承担静态缓存和稀疏状态。** 这对应[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的初始化/回读骨架，但更新语义不同：A/C 初始化后原样保持，B 只有四个纹素逐帧更新。B 前 10 帧强制极角为 `(2.3,1.7)`；只有鼠标当前帧和上一帧都按下时才累计拖动，避免按下瞬间跳变。

**3. 密度塑形把分布、垂直轮廓和两级侵蚀分开。** C 的三个圆只决定大尺度覆盖；`clouds` 先按归一化高度修圆底部/顶部，再以 `shapeSize=0.4` 和 `detailSize=0.8` 两次采 A。这是[多频信号叠加](../公共逻辑/多频信号叠加.md)的分层应用。参数 `sampleNoise` 在函数体内完全未使用，因此 `lightRay` 在累计密度大于 `0.3` 后把它设为 `false` 并不会减少细节采样，源码注释所说的性能剪枝实际没有发生。

**4. 光路估计把方向性与多次散射观感压成低成本近似。** `lightRay` 固定 10 步累加密度，`multipleOctaves` 再循环 4 次，以逐级衰减的消光、权重和 HG 参数模拟更高阶散射。powder 项在侧逆光角度增强厚云边缘；它不是继续追踪四条真实光路。

**5. 主积分使用解析段贡献而非简单密度加色。** 该流程符合[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)：每段 `Tseg=exp(-sigmaE*density*ds)`，贡献为 `Ttotal*(L-L*Tseg)/(sigmaE*density)`，然后更新 `Ttotal*=Tseg`。AABB 给出严格入口/出口，预算为 32 个主样本；只有非空样本触发 10 步光线，所以成本随云覆盖变化。

**6. 抖动只改变当前帧采样相位。** 蓝噪声按屏幕像素取值，叠加 `(iFrame % 32)*goldenRatio` 后取小数，偏移范围恰为一个主步长。这里没有历史 Buffer 接收 Image，因此画面会以时域噪声替代固定 banding；关闭抖动不会改变平均密度，但会让 32 层采样带固定在屏幕上。

### 难点效果怎样形成

- 云的整体轮廓先由三个圆形 cloud map 决定，再由高度函数修圆底部与顶部；主形噪声切开大块轮廓，细节噪声继续挖出小孔洞。删除 detail 侵蚀后，云仍有完整体积和光照，但边缘会变得平滑、团块尺度单一。
- 亮边与暗腹来自“视线累计透射率 + 每点太阳向遮挡 + 双瓣 HG/powder”的组合。只保留环境光会保留柔软轮廓，却失去太阳方向和内部厚度。
- 四阶 `multipleOctaves` 让深部不至于完全黑死。替换成单次 `exp(-density)` 后成本降低，但逆光与暗部层次会明显收缩。
- halo 与 R/G 双 slice 共同避免 atlas 图块缝。去掉 halo 后，三维坐标跨过 x/y 图块边界时会采到错误 slice；只去掉 G 插值则会出现沿 z 方向的层状跳变。

## 其他信息

### 可复用技巧

- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。
- blue noise + golden ratio frame offset 能显著降低 banding。

### 局限

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。
- `sampleNoise` 是未生效参数，当前源码不会按光路累计密度关闭细节噪声。

### 原有代码阅读

这是 Common + Buffer A/B/C + Image 的完整体积云管线。

Buffer A 在第一帧生成 Perlin-Worley / Worley 3D 噪声 atlas。atlas 是 6x6 个 34x34 tile，每个 tile 对应 32x32 的 z slice，外围有 halo cell 方便插值；R/G 两个通道存相邻 z 层，后续一次纹理读取即可做层间 mix。Buffer B 只在前几个像素保存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态。Buffer C 生成三团重叠圆形组成的 cloud map，控制云在哪里出现。

Image pass 读取三类数据做体积积分。`clouds()` 先用 cloud map 和高度 shaping 得到基础密度，再用 Buffer A 的 Perlin-Worley 主形状和 detail noise carve 掉空洞。`mainRay()` 在云 AABB 内做 32 步 primary raymarch，遇到密度后调用 `lightRay()` 沿太阳方向做 10 步采样，结合 Beer-Lambert、powder effect、双瓣 Henyey-Greenstein 和多重散射近似。为了减少低步数 banding，代码读取 blue noise texture，并把黄金比例偏移叠加到帧序列里。最后用 ACES Filmic tone mapping 和 gamma 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A<br>1:buffer Buffer B<br>2:buffer Buffer C<br>3:texture `/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer self-feedback | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer Buffer B<br>1:buffer self/history | 0:4sXGR8 |

### 教学拆解建议

- 在 Web 查看器里确认多 buffer 初始化顺序和 self-feedback 是否稳定。
- 输出 Buffer A atlas、Buffer C cloud map 和最终图的三联图。
- 把这条和 `Real time PBR Volumetric Clouds` 建成体积云学习对照：单朵云 vs 云海/大气。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

学习要点：
- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。

练习方向：
- 第一阶段只看 Buffer A。导出 6x6 tile 的 Perlin-Worley/Worley 3D atlas，确认 halo cell、R/G 双 z-slice 插值和 atlas 坐标寻址正确。
- 第二阶段只看 Buffer C。输出三团 cloud map、天气分布和高度 shaping，再把 Image pass 的 `clouds()` 切到大尺度密度 debug。
- 第三阶段拆密度层。逐层打开主形状噪声、detail noise carving 和 `sampleNoise` 性能剪枝，观察云体从团块到空洞边缘的变化。
- 第四阶段实现主 ray。AABB 内做 32 步 `mainRay()`，输出密度、累计 alpha、透过率、实际步数和 early exit 状态。
- 第五阶段实现光 ray。加入 10 步 `lightRay()`，分别开启 Beer-Lambert、powder effect、双瓣 HG 和 multiple scattering 近似，记录每一项对云边亮度和内部阴影的贡献。
- 第六阶段测试抖动策略。对比无 blue noise、固定 blue noise、golden-ratio frame offset 三种起点抖动，记录低步数 banding 与时域噪声差异。
- 第七阶段写管线定位。它是 MIT 授权的单朵体积云完整管线，默认不是天气系统或大范围云海；教学材料应配 Buffer A atlas、Buffer C cloud map 和最终云体三联图。

- 增加 Buffer A atlas inspector。显示 6x6 tile、32x32 core、1 像素 halo、R/G 相邻 z slice、atlas 坐标寻址和 z mix，先验证 2D atlas 如何模拟 3D texture。
- 做 Buffer C cloud map 与高度 shaping 面板。展示三团 cloud map、大尺度分布、云底/云顶修圆、height mask 和 AABB intersection 区间。
- 建密度层 stack。逐层打开 Perlin-Worley 主形、detail noise carving、coverage、`sampleNoise` 剪枝、最终 density 和 early exit，解释云体空洞与边缘来自哪一层。
- 做光照积分图。显示 primary 32 步密度/透射率、light 10 步遮挡、Beer-Lambert、powder effect、双瓣 HG、multiple scattering、blue-noise/golden-ratio 起点抖动。
- 前端展示建议：提供 3D-atlas viewer、cloud-map/height-shaping panel、density-carving stack、primary/light ray graphs、dither/banding comparison、MIT badge 和“单朵 AABB 体积云非天气系统”提示。

### 既有其他信息

#### 可复用技巧（原记录）

- 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。
- cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。
- Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。
- primary ray 和 light ray 分开积分，是体积云光照的核心结构。
- blue noise + golden ratio frame offset 能显著降低 banding。

#### 局限（原记录）

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是库里非常适合讲“体积云从数据到光照”的教学样本。它不是只在 Image pass 里堆 noise，而是先构造可重复采样的 3D 噪声 atlas，再把 cloud map、主形状噪声、细节噪声、光线积分和时间抖动组合成完整云体管线。

教学拆解建议按四层讲：

- 数据层：Buffer A 第一帧生成 6x6 个 tile 的 3D Perlin-Worley / Worley atlas。每个 tile 有 32x32 核心和 1 像素 halo，R 通道存当前 z slice，G 通道存下一层 z slice，因此 Image pass 的 `getPerlinWorleyNoise()` 一次纹理读取就能做 z 方向 mix。
- 形状层：Buffer C 给出大尺度 cloud map，`clouds()` 再按高度把底部和顶部修圆；主 Perlin-Worley 噪声负责大团块，detail noise 负责挖掉边缘和内部空洞。
- 光照层：`mainRay()` 只在云 AABB 内走 primary ray，遇到非零密度才调用 `lightRay()`。`lightRay()` 沿太阳方向估计遮挡，再用 Beer-Lambert、powder effect 和多 octave HG 近似返回入射光。
- 稳定层：低步数会有 banding，所以 Image pass 读 blue noise，并把 golden ratio frame offset 加进初始采样位置；这是用时空抖动换取低步数体积积分稳定性的典型做法。

源码复核补充：

- `insideAABB()` / `getCloudIntersection()` 明确把云限制在 `[-CLOUD_EXTENT, CLOUD_EXTENT]` 与高度区间内，默认是单朵可绕看的云，不是无限云海。
- `clouds(p, cloudHeight, sampleNoise)` 允许 light ray 在累计密度过高后关闭 detail noise，这是一个性能剪枝：阴影估计不需要每一步都采完整细节。
- `multipleOctaves()` 用四组不同衰减的 HG 相函数近似多重散射，直接提升云体暗部的可读性。
- `mainRay()` 使用 `totalTransmittance * (luminance - luminance * transmittance) / sampleSigmaE` 的形式做能量更稳定的积分，比简单 `color += density * light` 更适合教学。

学习定位：

- 适合放在“体积云基础管线”章节，作为从 2D/3D 噪声走向体积积分的桥梁样本。
- 对 AI 检索很有价值的关键词是：Perlin-Worley atlas、halo cells、cloud map height shaping、density carving、primary raymarch、light raymarch、Beer-Lambert、powder effect、two-lobed Henyey-Greenstein、blue-noise dithering。
- 后续对照阅读应配 `Fast Atmosphere` 和 `Photoreal Clouds`：这篇讲单朵云的工程结构，前者讲大气/地形合成，后者更偏路径追踪式体散射。

### 质量审计记录

审计结论：这是 MIT 授权的单朵体积云完整管线案例，应放在 natural.clouds-fog-volume / volumetric cloud pipeline 核心节点。它非常适合讲从 3D 噪声数据到体积光照的全流程。

教学拆解应按四层讲：Buffer A 生成 Perlin-Worley/Worley 3D noise atlas，使用 halo cell 和 R/G 双 slice 支持 z 插值；Buffer C 生成 cloud map 并控制大形分布；Image pass 的 `clouds` 结合高度 shaping、主形状噪声和 detail noise carving 得到密度；`mainRay/lightRay` 分别做 primary raymarch 和太阳方向遮挡，再用 Beer-Lambert、powder effect、HG 相函数、多重散射近似、blue noise 与黄金比例帧偏移稳定画面。

质量边界：默认是 AABB 内单朵云，不是天气系统或大范围云海；多 buffer 初始化、blue noise 和 self-feedback 都会影响质量。手册中应配 Buffer A atlas、Buffer C cloud map 和最终云体三联图。
