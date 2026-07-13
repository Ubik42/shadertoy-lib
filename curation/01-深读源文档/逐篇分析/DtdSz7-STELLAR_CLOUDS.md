# STELLAR CLOUDS

```yaml
id: DtdSz7
name: STELLAR CLOUDS
author: alro
source_url: https://www.shadertoy.com/view/DtdSz7
local_folder: assets/love-top-1000/000336-DtdSz7-STELLAR_CLOUDS
thumbnail: assets/love-top-1000/000336-DtdSz7-STELLAR_CLOUDS/thumbnail.jpg
render_sample: artifacts/render-samples/DtdSz7-STELLAR_CLOUDS.png
deep_status: reviewed_visual_and_code_volumetric_nebula_preview_issue
```

## 简介

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

## 视觉理解

缩略图是一个偏电影感的星云体积：画面中间有蓝白色透光云腔，周围被粉红、紫灰、暗红色厚云包围，局部还有细小星点。它的亮部不是普通贴图叠加，而像光从体积内部或边缘穿过云层后被散射出来；暗部也不是纯黑，而是随着密度和透射逐渐变厚。整体可以归为“有限盒体内的程序体积云/星云 raymarch”。

本地自动截图是白屏，这与源码中的分 tile 渲染、历史 buffer、blue noise 检测和预览低步数逻辑有关。白屏不代表 shader 视觉为空；源码与缩略图高度一致：它用 gyroid/fbm 生成云密度，在视线方向积分密度和散射，再沿太阳方向做次级积分估计透光和阴影。

## 代码理解与教学拆解

### 当前代码阅读

结构由 Common、Buffer A、Buffer B 和 Image 组成。Common 只提供常量和 `saturate` 等基础工具。Buffer A 不渲染画面，只在前四个 texel 存相机状态：鼠标极角、鼠标位置、相机位置、分辨率变化标记和鼠标按下状态。这个小状态表让 Buffer B 能在交互时更新视角，并在分辨率变化时重置分帧渲染。

Buffer B 是主体。它先定义 `CLOUD_EXTENT` 形成一个 `[-10, 10]` 的 AABB 云盒，`intersectAABB` / `getCloudIntersection` 用 slab 方法求视线与云盒的进入和离开距离。这样 raymarch 只在体积盒内部发生，避免在空背景里浪费步数。

密度来自 `clouds(p)`。底层是 `gyroid` 和 12 层 `fbm`：每层把点乘、sin/cos 和旋转缩放结合起来，形成卷曲、连续、带洞的三维纹理。`clouds` 再用点到中心的距离和噪声阈值塑造大结构，得到中心较空、边缘有厚云团的星云形态。代码里还加了很小的基础密度，让背景 haze 不至于完全断掉。

光照分两层。`mainRay` 沿相机射线步进，每个采样点读取密度；如果有云，就调用 `lightRay` 沿太阳方向继续采样一小段，估计太阳光到达这个点时被云吸收了多少。散射项使用 Rayleigh/Ozone 风格的系数并做了艺术化放大，phase function 混合前向和后向 Henyey-Greenstein，让顺光和逆光都保留细节。

积分时使用 Beer-Lambert 透射：`sampleSigmaE` 控制这一小段对光的吸收，`totalTransmittance` 记录从相机到当前采样点的剩余透光率。颜色累加使用 Hillaire/Frostbite 风格的能量守恒近似 `(luminance - luminance * transmittance) / sigmaE`，比简单 `color += density * light` 更稳定，也更容易形成厚云边缘的层次。

画面中的星点不是背景贴图，而是 `getStars(p)` 在体积空间里用 cell hash 找最近随机点，再用 palette 和 glow 做局部发光。星光会乘以密度阈值参与 ambient，让星点像嵌在云中，而不是贴在屏幕上。

性能上，Buffer B 有两套步数：静止全质量 `STEPS_PRIMARY=75` / `STEPS_LIGHT=32`，交互预览低质量 `7/7`。它还用 blue noise 加 golden ratio frame offset 抖动 ray 起点，减少体积 marching 的条带。高分辨率时不是每帧重画全屏，而是按横向 tile 分帧更新；未更新区域沿用旧 Buffer B 内容。

Image pass 很薄，只是读取 Buffer B 的颜色。真正的相机、体积、光照、dither、tile 更新都在 Buffer B。

### 教学拆解

### 1. 为什么先求 AABB 交点

体积 raymarch 最怕在空空间里无意义步进。这里先把星云看成一个有限盒子，视线不穿过盒子时直接返回背景；穿过盒子时只在进入点到离开点之间采样。这个步骤很基础，但决定了体积效果是否可用。对学习者来说，AABB 交点是“有限体积云”和“无限雾场”的分界。

### 2. gyroid/fbm 为什么适合星云

普通 value noise 容易像软糊纹理，perlin/fbm 容易形成云状块面；gyroid 的 sin/cos 结构天然带有卷曲洞穴感。多层旋转缩放后，它能产生类似星云、烟雾、珊瑚洞、能量云的连续结构。这个 shader 又用距离场 smoothstep 调整中心和外缘，使星云不是均匀填满盒子，而是有开口、厚边和透光腔。

### 3. 主光线和太阳光线的区别

主光线回答“相机看到多少云”；太阳光线回答“这个云点被照亮多少”。如果只沿主光线累计密度，画面会像雾板，缺少内部阴影。这里每个采样点还沿 `sunDirection` 采样密度，密度越厚，太阳光越少，云团自然出现亮边、暗腹和透光层次。这是体积云教学里最重要的结构。

### 4. phase function 如何控制观感

Henyey-Greenstein phase function 用视线和光线夹角 `mu` 决定散射强度。前向散射会让靠近太阳方向的云边很亮，后向散射能保留背光方向的细节。代码混合两个 lobes，而不是只用一个强前向项，因此缩略图里既有明亮透光边，也有暗部中的柔和体积。

### 5. blue noise 与分帧渲染的作用

体积步数有限时，等距采样会出现条带。blue noise 抖动每个像素的起点，再用 frame index 和 golden ratio 改变 offset，可以把条带变成更自然的噪声。分 tile 渲染则把昂贵全质量积分分散到多帧：交互时先低步数预览，静止后逐块更新到高质量。这是 Shadertoy 体积大片常见的性能策略。

### 6. 为什么它不是粒子星云

画面看起来像有星点和云团，但没有粒子系统、没有星云网格，也没有模型资源。所有云形来自程序密度函数，星点来自空间 hash。它适合学习体积积分和程序密度，不适合直接拿去做可编辑星云资产。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：进阶样本。

学习说明：

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

学习要点：
- 有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。
- gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。
- 主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。
- Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。

练习方向：
- 先关闭分 tile 复用，强制全屏低步数输出 AABB `getCloudIntersection()`，确认相机 ray 进入和离开星云盒。这个案例的第一关是有限体积边界，AABB 交点错误会让后续密度、散射和 blue noise 全部看起来像白屏或空画面。
- 单独调试 `gyroid/fbm` 密度场，显示中心空腔、厚边和背景 haze，避免把白屏误判成无内容。星云形体来自卷曲密度场，先用灰度或热力图看密度，能区分“没有内容”和“曝光/透射参数失控”。
- 实现 `mainRay()` 视线积分和 `lightRay()` 太阳方向次级积分，分别调 `sigmaE`、透射率和前/后向 HG phase。主 ray 决定可见云体，light ray 决定内部透光和阴影；两者共同形成厚重星云，而不是简单密度叠色。
- 打开 `getStars(p)` 空间 hash 星点，观察星点如何嵌入密度场，而不是作为 2D 背景贴图叠上去。空间星点会被云体遮挡和包围，和后期叠星点的读感不同。
- 最后恢复 blue noise、golden-ratio offset、交互低步数和静止分 tile 高质量刷新，记录白屏/settle 帧数等预览风险。这个条目需要前端标注首帧/低质量路径可能异常，完整价值要看 settle 后结果。
- 做能量项拆图：密度、局部消光、光源透射、phase 权重、相机总透射和最终 radiance 分别输出。高质量体积星云必须让散射公式可视化，否则学习者只会看到一团颜色。
- 建立预览状态表：首帧、交互低步数、静止未 settle、完整 tile settle 四个状态分别截图。这个条目的白屏/白块问题应该作为前端预览能力的测试，不只是文档备注。
- 与简单星云对照：用单 pass 2D 噪声叠色、无 lightRay 体积积分、完整 mainRay+lightRay 三版比较，说明厚重云腔来自光路遮挡而不是调色。

### 学习拆解与前端展示补充

- 增加 finite-volume entry view。显示 AABB 云盒、ray origin/direction、enter/exit distance、空射线剔除和主步进范围，先解决白屏/空画面定位。
- 做 density-field microscope。分层输出 gyroid、fbm octaves、center cavity mask、edge thickness、background haze、final density 和星点 hash 位置。
- 建 scattering-term debugger。分别显示 mainRay density integral、lightRay transmittance、Beer-Lambert extinction、HG phase forward/backward lobes、camera total transmittance 和 radiance accumulation。
- 做 settle-state gallery。对比首帧、交互低步数、静止未 settle、完整 tile settle、blue-noise on/off、golden-ratio offset on/off，记录本地预览白屏风险。
- 前端展示建议：提供 BufferA/BufferB/Image pass split、AABB intersection overlay、density/scattering debug channels、steps-primary/light sliders、blue-noise/tile-settle status、source-thumbnail fallback、preview-risk badge 和“高成本体积星云积分非粒子/贴图星云”提示。

## 其他信息

### 可复用技巧

- 有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。
- gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。
- 主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。
- Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。
- blue noise 起点抖动可以把 marching banding 变成可接受的细噪声。
- 高成本体积效果可做交互低步数、静止分 tile 高质量刷新。

### 局限

- 当前本地预览白屏，需要 renderer 支持足够 settle 帧、Buffer B 历史和 blue noise 输入检测。
- 密度和散射参数偏艺术化，不是严格天体物理模拟。
- 星点来自 hash glow，不是天文数据或粒子资产。
- 分 tile 历史策略对离线截图不友好，必须等完整 tile 更新后再评价最终画面。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：体积云/星云主线样本；自动截图白屏但源码完整，适合补充教学手册的体积积分章节。
- Pass / 状态结构：Buffer A 存相机与分辨率状态；Buffer B 执行 AABB 体积 raymarch、太阳次级光线、blue noise 抖动和分 tile 更新；Image 输出 Buffer B。
- 资源判断：没有模型资源；外部 2D 纹理是 blue noise 辅助输入，星云主体由程序密度生成。
- 预览边界：白屏与历史 buffer、分 tile settle、blue noise 尺寸检测有关，单帧截图不可信。
- 教学定位：放入“体积 raymarch / 星云云体 / 散射与透射 / 分帧高质量渲染”章节。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“有限 AABB 体积星云 + 散射积分 + 分 tile 累积”的高阶体积案例；本地预览白屏问题需继续保留在运行风险里。
- 视觉定位：源站缩略图是粉紫、蓝白、暗红混合的电影感星云云体，主体不是 2D 背景贴图，也不是粒子星场；星点由空间 hash 嵌入云体，云形来自 gyroid/fbm 密度。
- 技术定位：Buffer A 只存相机/分辨率/鼠标状态，Buffer B 才是主体渲染；`getCloudIntersection()` 限定 AABB，`clouds()` 构建密度，`mainRay()` 沿视线积分，`lightRay()` 沿太阳方向估计透光和阴影。
- 预览定位：当前本地样张是白屏，和源码视觉价值不一致；原因集中在 blue noise 尺寸检测、历史 Buffer B、分 tile settle 与首帧低质量路径。前端应优先展示源站缩略图并提示本地样本异常。
- 练习建议：先关闭分 tile 复用，强制全屏低步数输出确认相机与 AABB；再打开/关闭 blue noise offset 对比 banding；最后调 `STEPS_PRIMARY`、phase function 和 `sigmaE` 观察厚云透光。
