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

### 当前代码阅读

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
