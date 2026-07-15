# Fast Atmosphere

```yaml
id: lcfSRl
name: Fast Atmosphere
author: Fewes
source_url: https://www.shadertoy.com/view/lcfSRl
local_folder: assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere
thumbnail: assets/love-top-1000/000137-lcfSRl-Fast_Atmosphere/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit
```

## 简介

Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 `GetAtmosphere` 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。

## 视觉理解

本地缩略图是日落/黄昏时分的行星地表视角：远处山体、湖面、地平线雾化、低角度太阳和暖色天空形成完整的大气透视。它也支持太空视角和云层，但当前缩略图更像“带地形的快速大气散射 renderer”，不是单纯云 shader。

原始标签包括：clouds, sky, approximation, scattering, atmosphericscattering, atmosphere, mit, approximate, atmospheric。

原始描述线索明确强调 fast analytic、semi-physical atmospheric scattering、planet view、aerial perspective 和 space view。知识库应把它归为 atmospheric scattering、aerial perspective、planet terrain、multi-pass cached renderer、MIT reference implementation。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积 Alpha 合成
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多频信号叠加

函数 f缓存地形(像素, 上一帧A):
    如果 帧号大于0 且 分辨率哨兵匹配: 返回 上一帧A同像素
    [1] 地形深度, 压缩法线, 边缘量 = f步进十二频地形(相机射线, 最多512步, 最远200000)
    返回 (地形深度, 压缩法线, 边缘量)

函数 f积分云层(像素, 当前A, 上一帧C):
    云段 = f求射线与云层双球壳及地形的交集()
    [2] 云结果 = f前到后步进云层(云段, 最多64步, 初始步长100且每步乘1.05, 透射率阈值1e-5)
    [3] 返回 f固定权重历史混合(云结果, 上一帧C, 鼠标按下或首帧时重置, 历史权重0.85)

函数 f估计遮挡(像素, 当前A, 当前C, 上一帧B):
    [4] 当前遮挡 = f重投影采样地形深度与云深度(大气遮挡4样本, 日月阴影各4样本, 云阴影2样本, AO4样本)
    返回 f按太阳与分辨率哈希混合历史(当前遮挡, 上一帧B, 权重上限0.98)

函数 f快速大气(射线, 距离, 光源, 雾, 遮挡):
    [5] 根据行星与大气球交、Rayleigh_Mie_Ozone系数和相函数解析近似散射与透射率
    返回 (散射颜色, RGB透射率, 行星未遮挡标记)

函数 f合成场景(像素, 当前A, 当前B, 当前C, 上一帧D):
    地表颜色 = f着色地形雪草水面(当前A, 当前B)
    大气颜色 = f快速大气(视线, 地表或水面距离, 太阳与月亮, 高度雾, 大气遮挡)
    [6] 颜色 = f按云深度解析并合成地表_水面反射_云_星空_日月_大气(地表颜色, 大气颜色, 当前C)
    如果 命中水面: 颜色 = f固定权重历史混合(颜色, 上一帧D, 历史权重0.95)
    返回 fACES曝光与伽马(颜色)

函数 f最终输出(像素, 当前D):
    [7] 返回 f应用FXAA与蓝噪声抖动(当前D)
```

### 逻辑梳理

1. `Common` 定义米制行星、大气参数、相机映射、噪声和 `GetAtmosphere`；各 Pass 共享同一坐标约定，地面位于半径 `6371000` 的球面附近。
2. Buffer A 只在首帧或横向分辨率变化时重建。`Terrain` 做 12 octave 导数噪声与 curl warp，`MarchTerrain` 最多推进 512 次，并把深度、法线 `xz` 和边缘量缓存下来。
3. Buffer C 先由云层内外球求出视线区间，再受行星和当前 Buffer A 地形深度截断；最多 64 次云密度采样，每个非空样本额外调用一次 `Lum`，其中有 4 次太阳向和 2 次天顶向密度查询。
4. Buffer B 读取当前 A、当前 C 和上一帧自身，利用屏幕深度重投影估计大气遮挡、日月地形/云阴影和 AO，再以太阳位置或分辨率哈希控制同像素历史混合。
5. Buffer D 读取当前 A/B/C 与上一帧 D，分别完成地表材质、水面反射、解析大气、云层 resolve、天体和曝光色调映射；只有水面路径把上一帧 D 以 `0.95` 权重混回当前颜色。
6. Image 只消费当前 Buffer D，FXAA 最多进行 9 次 D 采样，再加入蓝噪声量化抖动并输出不透明颜色。

### 关键算法

**1. 地形缓存把昂贵几何查询从逐帧合成中移出。** `Terrain` 对 `Noised` 做 12 层[多频信号叠加](../公共逻辑/多频信号叠加.md)，同时累计导数用于抑制陡峭区域振幅并施加 curl warp。`MarchTerrain` 的推进量是 `t*1e-3+h*0.7`，低于地形时回退半个上步长，超过 `200000` 写 `-1`。A 的 `(x,yz,w)` 分别是深度、压缩法线和边缘近似；左下角 `w` 被复用为分辨率哨兵。源码中 `Render` 的 `n1/n3`、`n2/n4` 实际成对重复采样，是可删除的重复计算而非四个方向。

**2. 云积分是受球壳和地形共同约束的前到后消光。** 该段对应[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的透射率形式。`Cloud` 每次取 3 个二维噪声频率并做高度 shaping；主循环上限 64，步长从 `100` 每次乘 `1.05`，`lt=exp(-density*step)`、`is=T*(1-lt)`，在出云层、超过 `exit` 或 `T<1e-5` 时停止。最坏情况下主密度 64 次，每个非空样本的 `Lum` 再查询 6 次密度。

**3. 云历史是无重投影的固定权重 EMA。** 它符合[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的固定权重分支：Buffer C 用 `mix(current, prev, 0.85)`，仅首帧或鼠标按下清空。代码虽然读取角落哈希，却注释掉了 `GetTemporalStability`，而角落 `z/w` 又覆盖原本的 alpha/depth；所以动画云和分辨率变化没有可靠历史验证，角落像素也不是普通云数据。

**4. 遮挡不是世界空间二次求交，而是屏幕深度重投影近似。** Buffer B 把地表点沿太阳、月亮或随机半球方向偏移，再用 `GetUV` 投回当前 A/C，比对缓存深度与目标距离。样本预算分别为 4/4/2/4；随后 B 对上一帧同像素做最高 `0.98` 的 EMA。太阳哈希变化会降低阴影历史，分辨率哈希只约束 AO，且没有几何重投影，镜头运动时不能视作严格时域重建。

**5. `GetAtmosphere` 用解析经验式替代大气 raymarch。** 它先求行星/大气球交并把可见长度压成 optical depth，再由高度偏置得到 Rayleigh/Mie 密度，`GetLightTransmittance` 处理低太阳高度的波长消光，`PhaseR/PhaseM` 决定角向散射。函数输出散射和 `transmittance.xyz`，`w=step(planetHit,0)` 是未被行星遮挡标记；雾权重大于零时才做第二次“到大气出口”的近似采样。

**6. `ResolveClouds` 在云深度处重新接入大气，而不是再次 march 云。** C 的 `x/y/z/w` 是直射亮度、环境亮度、alpha、加权深度；D 在该深度查询大气透射率与散射，再按 `cloudColor + background*(1-alpha)` 合成。水面反射则沿反射方向最多重投影查询 A 64 次，并复用 C/B，因此缓存误差也会进入倒影。

**7. 后处理与线性场景合成分离。** D 已完成曝光、ACES 和 `gamma=2`，Image 的 FXAA 只对 D 做邻域亮度判定，最后蓝噪声增加 `dither/255*8`。这意味着抖动加在显示域而非线性辐射域；关闭 Image 的 FXAA/dither 后，几何、云和大气关系保持不变，只会暴露锯齿与量化带。

### 难点效果怎样形成

- 地平线暖色来自低太阳高度下 `GetLightTransmittance` 对 Rayleigh/Mie/Ozone 的波长选择性衰减，再由 `PhaseM` 在太阳附近形成强前向亮斑；这不是一张天空渐变纹理。
- 山体远近层次由 A 的真实深度、B 的缓存阴影/AO 和 D 的 aerial perspective 共同产生。只保留地表直射光会失去远山褪色和地平线空气厚度。
- 云的团块来自三档二维噪声和高度轮廓，内部明暗来自每个非空视线样本的 4+2 次光路密度查询，最后在云深度处重新通过大气。关闭 `Lum` 后轮廓仍在，但云会退化为由 alpha 控制的平涂层。
- 水面不是屏幕空间简单翻转，而是反射方向再次查询地形、云和大气。删除水面反射的 64 步地形重投影后，水仍存在并保留 Fresnel/天空，但不会再映出山体。

## 其他信息

### 可复用技巧

- 把大气散射封装成单个 `GetAtmosphere` 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。
- 地形深度、阴影/遮挡、云层和最终合成分 pass 缓存，比在一个 shader 中重复求所有信息更容易调试和优化。
- 用地形 depth buffer 沿光源方向重投影采样，可快速近似 god rays、地形阴影和空气遮挡。
- 云层可以作为单独体积层输出颜色/alpha/depth，最终再由大气散射统一合成，避免云和地形光照互相纠缠。
- Image pass 只负责 FXAA/dither，让核心 renderer 和显示后处理保持分离。

### 局限

- 它是 semi-physical/analytic approximation，不是完整多重散射物理模拟；很多常量是为视觉匹配调过的经验值。
- 云层仍有体积步进成本，关闭 clouds/terrain 等 feature 才能获得更高速度。
- 多 pass 和大量宏开关会增加迁移成本；工程复用时建议先移植 `GetAtmosphere`，再逐步接入 terrain/cloud/occlusion。
- License 为 MIT，可作为工程参考，但仍应保留版权和许可文本。

### 原有代码阅读

代码结构为 multi-buffer cached renderer，复杂度为 high。它不是普通反馈动画，而是把地形、遮挡、云和最终合成分到多个 buffer 中缓存/复用，再由 Image pass 做 FXAA 和抖动输出。

主要技术归类应收敛为：analytic atmospheric scattering、Rayleigh/Mie approximation、aerial perspective、terrain depth cache、cloud layer raymarching、god rays and occlusion buffer、planet intersection、multi-pass compositing、FXAA/dither postprocess。

- GLSL 行数：1487
- GLSL 字节数：46691
- 主要函数名：`Cloud`, `CloudShape`, `ExpandPackedNormal`, `GetCamera`, `GetCloudShadow`, `GetFogWeight`, `GetRayleighMie`, `GetTemporalStability`, `GetTerrain`, `GetUV`, `Height`, `Lum`, `MarchTerrain`, `Noise`, `Noised`, `PhaseM`, `PhaseR`, `Random`, `Render`, `ResolveClouds`, `Terrain`, `TerrainNormal`, `TonemapACES`, `fxaa`, `hash11`, `hash12`, `hash14`, `hash21`, `hash32`, `mainImage`, `pow4`, `pow8`, `remap01`, `saturate`, `sq`, `tex`

- bufferReads: 0
- textureSamples: 33
- loops: 12
- noiseMentions: 8
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 30
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer03.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>2:buffer /media/previz/buffer00.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>3:buffer /media/previz/buffer02.png<br>2:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>3:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer02.png<br>1:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |

核心链路：

- `common.glsl` 是核心库，MIT 许可，定义行星半径、大气高度、Rayleigh/Mie/ozone 系数、太阳相函数和 `GetAtmosphere`。它用解析近似和一组经验参数替代昂贵全程 ray marching，同时保留地平线变红、透射率、aerial perspective 和夜间补光。
- `Buffer A` 首帧或分辨率变化时渲染地形缓存：`Terrain` 叠加多层 noise/curl warp，`MarchTerrain` 得到地形深度，输出深度、压缩法线和边缘/粗糙度信息。
- `Buffer C` 单独渲染云。它在行星云层上下边界之间步进，`CloudShape` 和多层噪声控制覆盖率，`Lum` 估计单次/多次散射和环境照明，输出云颜色、透明度和深度。
- `Buffer B` 读取地形和云缓存，沿太阳方向采样 terrain depth，生成 atmosphere occlusion、地形阴影、云阴影、月光阴影和 ambient occlusion。
- `Buffer D` 是最终合成：读取 A/B/C，调用 `GetAtmosphere` 混合地形、云、雾、太阳/月光、雪/草/水材质、ACES tonemap 等。
- `Image` 只读取 Buffer D，按开关做 FXAA 和蓝噪声/抖动，属于最后的显示后处理。

### 教学拆解建议

- 用本地 viewer 分别截图地表黄昏、白天高空和太空视角，确认 `GetAtmosphere` 在不同高度的表现。
- 把 `Buffer A/B/C/D/Image` 画成数据流图，作为 AI 调用大气效果时的上下文包。
- 如果后续做实时引擎移植，优先验证 `GetAtmosphere` 与当前相机/世界尺度的单位匹配。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度、地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 `GetAtmosphere` 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。

学习要点：
- 把大气散射封装成单个 GetAtmosphere 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。
- 地形深度、阴影/遮挡、云层和最终合成分 pass 缓存，比在一个 shader 中重复求所有信息更容易调试和优化。
- 用地形 depth buffer 沿光源方向重投影采样，可快速近似 god rays、地形阴影和空气遮挡。
- 云层可以作为单独体积层输出颜色/alpha/depth，最终再由大气散射统一合成，避免云和地形光照互相纠缠。

练习方向：
- 第一阶段单独移植 `GetAtmosphere()`。固定行星半径、大气高度和太阳方向，测试地面、山顶、高空和太空视角的天空颜色。
- 第二阶段拆散射组件。分别打开 `PhaseR()`、`PhaseM()`、Ozone extinction 和 `GetLightTransmittance()`，观察地平线变红、太阳附近亮斑和 aerial perspective。
- 第三阶段建立单位和尺度表。记录世界单位、行星半径、大气高度、fog、occlusion、light color 输入范围，避免迁移时把尺度调乱。
- 第四阶段调试缓存 pass。检查 Buffer A 的 terrain depth/normal cache、Buffer C 的 cloud color/alpha/depth cache、Buffer B 的 sun shadow/occlusion/AO。
- 第五阶段逐步合成场景。在 Buffer D 中逐步合成地形、水面、云、太阳/月光和 `ResolveClouds()`，确认云作为缓存层被大气统一处理。
- 第六阶段收束 Image pass。只让 Image pass 做 FXAA/dither，确认主体自然场景渲染已经在 Buffer D 完成。
- 第七阶段写迁移边界。`GetAtmosphere` 是可迁移核心，多 pass demo 是展示管线；它是 semi-physical 近似，常量需按项目尺度重新校准。

### 学习拆解与前端展示补充

- 增加 atmosphere-core lab。单独运行 `GetAtmosphere()`，展示地面、山顶、高空、太空视角下的 Rayleigh、Mie、Ozone、transmittance 和 aerial perspective。
- 做 multi-pass cache flow。画出 Buffer A terrain depth/normal、Buffer B occlusion/shadow/AO、Buffer C cloud color/alpha/depth、Buffer D resolve/composite、Image FXAA/dither 的数据流。
- 建 scattering-component toggles。分别开关 `PhaseR`、`PhaseM`、light transmittance、ozone extinction、sun/moon、cloud resolve、水面反射和 terrain fog。
- 做 migration-scale checklist。显示 planet radius、atmosphere height、world unit、camera height、fog、occlusion、light color 输入范围和 MIT license 信息。
- 前端展示建议：提供 GetAtmosphere standalone playground、A/B/C/D/Image pass thumbnails、component toggles、terrain/cloud/cache inspectors、viewpoint presets、MIT badge 和“快速半物理大气核心 + 多 pass 自然场景缓存非完整多重散射模拟”提示。

### 既有其他信息

#### 可复用技巧（原记录）

- 把大气散射封装成单个 `GetAtmosphere` 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。
- 地形深度、阴影/遮挡、云层和最终合成分 pass 缓存，比在一个 shader 中重复求所有信息更容易调试和优化。
- 用地形 depth buffer 沿光源方向重投影采样，可快速近似 god rays、地形阴影和空气遮挡。
- 云层可以作为单独体积层输出颜色/alpha/depth，最终再由大气散射统一合成，避免云和地形光照互相纠缠。
- Image pass 只负责 FXAA/dither，让核心 renderer 和显示后处理保持分离。

#### 局限（原记录）

- 它是 semi-physical/analytic approximation，不是完整多重散射物理模拟；很多常量是为视觉匹配调过的经验值。
- 云层仍有体积步进成本，关闭 clouds/terrain 等 feature 才能获得更高速度。
- 多 pass 和大量宏开关会增加迁移成本；工程复用时建议先移植 `GetAtmosphere`，再逐步接入 terrain/cloud/occlusion。
- License 为 MIT，可作为工程参考，但仍应保留版权和许可文本。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“快速近似大气散射函数 + 多 pass 自然场景缓存”的重点案例。教学时不要把它讲成单纯云 shader；云只是其中一个缓存层，核心是 `GetAtmosphere()` 如何用解析近似处理地平线变红、透射率、aerial perspective、太空视角和高度雾。

教学拆解建议按四个问题展开：

- 它如何避免完整大气 ray marching：`GetAtmosphere()` 只做 planet/atmosphere sphere intersection 得到 optical depth，再用 altitude bias、Rayleigh/Mie/Ozone 系数和经验参数近似散射与透射，`GetRayleighMie()` 把积分结果压成指数形式。
- 它如何让太阳贴近地平线时变红：`GetLightTransmittance()` 根据 lightDir.y 调制 Rayleigh/Mie/Ozone extinction，先把光源颜色变成穿过大气后的颜色，再进入相函数计算。
- 它如何和地形/云/水体组合：BufferA 存 terrain depth/normal，BufferB 存 atmosphere occlusion、sun shadow、moon shadow 和 AO，BufferC 存云颜色/alpha/depth，BufferD 统一调用 `GetAtmosphere()` 做地形、云、水面反射和天体合成。
- 它如何保持最终画面稳定：云 pass 使用 dither 和 temporal accumulation，BufferD 可对水面设置较高 temporalWeight，Image pass 只负责 FXAA/dither，避免核心渲染逻辑和显示后处理混在一起。

源码复核补充：

- `PhaseR()` 是 Rayleigh 相函数的低成本近似，`PhaseM()` 是前向散射很强的 Mie 近似；它们共同决定太阳附近的亮斑和天空角度变化。
- `GetAtmosphere()` 输出的 `transmittance.w` 被当作 planet intersection flag，用于云、星空和天体遮挡，不只是颜色函数。
- `ResolveClouds()` 不是重新渲染云，而是把 BufferC 的 direct/ambient/alpha/depth 放回大气中，用云深度处的 transmittance 和 scattering 做合成。
- 水面不是独立反射贴图，而是在 BufferD 里沿反射方向重新查询 terrain/cloud/atmosphere，因此它能把云层和地形反射进湖面，但成本和缓存一致性更复杂。

学习定位：

- 适合放在“大气与自然场景工程组织”章节，作为“一个函数可迁移、一个 demo 展示完整管线”的样本。
- 对 AI 检索很有价值的关键词是：analytic atmosphere approximation、Rayleigh/Mie phase、light transmittance、aerial perspective、terrain depth cache、cloud resolve、atmosphere occlusion、water reflection composite。
- 迁移时应先单独移植 `GetAtmosphere()` 并固定单位，再逐步接 BufferA/B/C/D；直接整体搬运会被宏开关、世界尺度和 Shadertoy buffer 依赖拖住。

### 质量审计记录

审计结论：这是 MIT 授权的快速近似大气散射与多 pass 自然场景缓存参考实现，应放在 natural.clouds-fog-volume / analytic atmosphere core 节点。它是可迁移价值很高的工程条目，核心不是云，而是 `GetAtmosphere()`。

教学拆解应先拆函数再拆管线：`GetAtmosphere` 用行星/大气球交、Rayleigh/Mie/Ozone、相函数和经验透射率近似替代完整大气积分；Buffer A 缓存地形深度/法线，Buffer C 缓存云颜色/alpha/depth，Buffer B 生成遮挡、阴影和 AO，Buffer D 统一合成地形、云、水面反射、太阳/月光和 aerial perspective；Image 只做 FXAA/dither。这样能讲清“一个可迁移大气函数 + 一套展示完整自然场景的缓存管线”。

质量边界：它是 semi-physical 近似，很多常量为视觉匹配；完整 demo 多 pass、宏开关和世界尺度迁移成本高。手册中应建议先移植 `GetAtmosphere` 并固定单位，再逐步接 terrain/cloud/occlusion。
