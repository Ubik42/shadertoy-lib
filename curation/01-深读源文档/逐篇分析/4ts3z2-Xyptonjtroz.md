# Xyptonjtroz

```yaml
id: 4ts3z2
name: Xyptonjtroz
author: nimitz
source_url: https://www.shadertoy.com/view/4ts3z2
local_folder: assets/love-top-1000/000453-4ts3z2-Xyptonjtroz
render_sample: artifacts/render-samples/4ts3z2-Xyptonjtroz.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_low_sample_dust_fog_alien_landscape_quality
```

## 简介

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

## 视觉理解

截图是一片青绿色外星荒原：低矮地面带有密集 bump 纹理，远处有球状、柱状和藤蔓状结构，空气里充满厚重尘雾。画面像“早晨在外星地表散步”，主体并不锐利，雾和体积尘是主要表现。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 是 raymarch 几何 + 7 层体积雾。`map` 把基础地面高度、随机球体和两组 `vine` 管状结构用 smooth min 组合起来。`march` 做普通距离场推进。

更有特色的是 `fog`：它只采样 7 次 `fogmap`，使用 triangle noise 生成贴地尘雾，并根据当前射线距离和几何命中距离 `mt` 平滑混合，避免雾层穿过实体时出现硬接缝。表面还用 `bnoise` 做程序 bump，用 `curv * fresnel` 生成边缘 glow。Sound pass 由 Dave Hoskins 的噪声合成音组成。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：大型场景组织、材质 ID、模块化与镜头、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。

学习说明：

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

学习要点：
- 这篇的主角是空气，不是几何；SDF 地面、球体和藤蔓只提供遮挡轮廓，低采样尘雾负责空间厚度和异星氛围。
- 7 层体积尘雾成立的关键是采样分布和命中距离融合：靠近实体时用几何深度收住雾，避免雾层穿过物体。
- triangle noise 比普通平滑噪声更适合快速烟尘，因为它容易形成颗粒、条纹和不稳定的贴地流动感。
- 曲率、fresnel 和青绿色 glow 是低成本 SDF 表面的补光手段，可以让抽象几何获得湿润、外星或生物质感。
- Sound pass 与图像逻辑分离；学习图像时应关注 `map/march/fog`，不要把音频通道误认为画面依赖。

练习方向：
- 第一阶段先搭极简 SDF 地表。用低矮地面、少量随机球体和一两条管状结构建立遮挡轮廓，保持几何简单，让雾有足够空间发挥。这个案例的主角是空气，几何只需要提供深度和剪影。
- 第二阶段写低采样贴地尘雾。实现只采样 7 到 10 次的雾函数，记录采样距离递增、triangle noise 动画、高度衰减和密度倍率如何影响厚度。先只输出雾密度灰度，不立即合成彩色画面。
- 第三阶段融合几何命中距离。把 SDF march 的命中距离传给雾函数，用 `smoothstep` 在实体附近收住雾层，专门观察低采样穿帮是否减少。对比“无命中距离收束”和“按命中距离收束”，理解少量采样为什么还能成立。
- 第四阶段拆 triangle noise。把 triangle noise、普通 fBM、value noise 和 hash 颗粒分别用于尘雾，比较颗粒、条纹、贴地流动和闪烁。这个案例的异星风暴感很大程度来自噪声质地。
- 第五阶段给表面添加材质线索。加入程序 bump、曲率近似和 Fresnel glow，不改几何，只用着色提升湿润、外星或生物质感。分别输出 bump 法线、曲率和 Fresnel 强度，确认发光边缘不是新几何。
- 第六阶段做高采样对照。写一版高采样体积雾，比较“少几何、多空气”的方案在性能、稳定性、遮挡正确性和画面厚度上的取舍。总结何时 7 层足够，何时必须增加体积步数。
- 第七阶段构图与调色。调试青绿色 glow、暖色地表、远处雾色、太阳方向和暗角，观察异星晨雾、沙尘暴和生物洞穴三种氛围如何由同一几何基础变体得到。
- 第八阶段标注 Sound pass。把 Sound pass 单独写成音频氛围层，图像练习只围绕 `map/march/fog`；避免把噪声音频误认为尘雾视觉依赖，并保留 CC BY-NC-SA 约束。

### 学习拆解与前端展示补充

- 增加 alien-landscape module viewer。分层显示地面高度、随机球体、两组 `vine` 管状结构、smooth min 合成、表面 bump 和最终 SDF 命中距离。
- 做 low-sample-fog inspector。逐层展示 7 次体积采样的距离分布、triangle noise、贴地高度衰减、密度权重、几何命中距离 `mt` 和实体附近雾收束。
- 建 fog-noise comparison。用 triangle noise、普通 fBM、value noise、hash 颗粒分别驱动尘雾，比较颗粒感、条纹、贴地流动和闪烁。
- 做 atmosphere-vs-geometry lab。分别关闭几何、雾、bump、曲率、Fresnel glow、soft shadow 和调色，说明这个场景的主角是空气透视而非复杂物体。
- 前端展示建议：提供 map/march/fog pipeline、7-sample fog step chart、geometry-depth fade overlay、noise-type switcher、curvature/fresnel debug tabs、sound-pass note、CC BY-NC-SA badge 和“低采样体积尘雾外星地表非明确生物/植物模型”提示。

## 其他信息

### 可复用技巧

- 体积尘不必高采样，按几何命中距离渐入可减少穿帮。
- triangle noise 适合做快速烟尘/雾层。
- 曲率和菲涅尔可以给 SDF 表面补发光边缘。

### 局限

- 颜色和构图很依赖固定相机路径。
- 物体语义抽象，不适合当“明确生物/植物”样本。
- 源码为 CC BY-NC-SA，本地分析可以，后续公开复用要过滤。

### 二次复查记录

这篇是低成本体积尘雾的好样本。几何本身相对克制：`map` 先用正弦高度形成地面，再在 4 单位网格里用 hash 放随机球体，最后把两组周期性 `vine` 管状结构 smooth min 进距离场。它没有堆大量对象，而是让外星地表保持可 march、可读、可被雾遮住。

真正的技术亮点在 `fog`。作者只采样 7 层，但每层的 `fogmap` 用 triangle noise 动画，并且按高度衰减形成贴地尘；采样距离按 1.8 倍递增，让近处密、远处疏。最关键的是混合权重使用 `smoothstep(d-0.4, d+2.+d*.75, mt)`，其中 `mt` 是几何命中距离，所以雾层会在靠近实体命中点时平滑收住，低采样体积不容易穿帮。

表面细节则靠便宜的二次处理补足：`bnoise` 做程序 bump，`shadow` 用 10 步软阴影，`curv` 近似曲率，再乘 fresnel 得到边缘青绿色 glow。教学中可以把它总结为“少几何、多空气”：主体只提供遮挡和轮廓，体积尘雾负责空间层次，曲率辉光负责异星质感。它适合和高采样云体积案例对照，说明风格正确时 7 次采样也能成立。

### 质量审计记录

这篇应归到“低采样体积尘雾 / 外星地表 SDF 场景”。它的主体不是清晰生物或植物，而是一组地面、球状突起和弯曲管状结构被贴地雾遮住后的异星环境。学习重点是空气透视和尘雾融合，而不是复杂几何建模。

源码明确把亮点写在注释里：7 sample volumetric dust storm。`map()` 负责地面高度、随机球和两组 `vine()` 管状结构；`march()` 是普通 SDF 推进；`fogmap()` 用 triangle noise 生成贴地尘雾；`fog()` 只采 7 层，并用 `smoothstep(d-0.4, d+2.+d*.75, mt)` 根据几何命中距离收住雾层，避免低采样雾穿过实体。命中表面后，`bnoise()` 做 bump，`curv()` 近似曲率，fresnel 和曲率叠加出青绿色边缘 glow。

Sound pass 独立存在，由 Dave Hoskins 的噪声音频逻辑生成，不参与图像通道。源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，教学和本地分析没问题，复用时要保留非商用和相同方式共享限制。
