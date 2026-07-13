# Hex Glitch

```yaml
id: lfscD7
name: Hex Glitch
author: igneus
source_url: https://www.shadertoy.com/view/lfscD7
local_folder: assets/love-top-1000/000573-lfscD7-Hex_Glitch
render_sample: artifacts/render-samples/lfscD7-Hex_Glitch.png
deep_status: reviewed_visual_and_code_hex_glitch_bloom_pipeline_quality
```

## 简介

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

## 视觉理解

本地截图可信。画面是灰色背景中的半透明六边形/球状扰动，边缘有 RGB 分离和彩色偏移，像视频信号损坏或折射故障效果。它不是简单贴图偏移，而是较复杂的六边形坐标变换和 bloom 管线。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Common + Buffer A + Buffer B + Image。Common 很大，包含坐标变换、六边形 tiling、反立体投影、随机/PCG、颜色空间、blend mode、光谱采样和 separable blur。

Buffer A 的 `Render` 是主效果：把屏幕坐标转到 view 空间，执行 `Cartesian2DToHexagonalTiling`，再用 `morph`、`phase`、ripple、zoom 和 stereographic-like 变形产生六边形故障体。`Interfere` 叠加静电噪声、水平/垂直位移和色彩 tint，形成信号干扰。Buffer B 对 Buffer A 做 bloom downsample；Image 再把 bloom upsample 回来、加 vignette。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

学习要点：
- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

练习方向：
- 先抽出 Common 里的 hex 坐标转换，单独画出六边形 cell id、局部坐标和边界距离，确认抽象图案的空间基础。hex tiling 是主体几何语言，glitch 和 bloom 只是后续包装。
- 将 glitch 后期拆成 RGB tint、静电噪声、水平位移、垂直位移四个开关，逐层观察哪一层负责“电子故障”质感。真实感来自多种小故障叠加，而不是单一随机偏移；分层开关能帮助复用。
- 跟踪 phase/morph 参数，让同一个 hex 图案从稳定、变形到破碎分阶段演进，而不是只做随机闪烁。phase 让抽象体有动画段落，morph 让结构变化可控，二者比纯噪声跳动更有设计感。
- 手写一个简化 bloom down/up 采样链，比较只提亮中心图案与让故障边缘扩散的观感差异。bloom 放在 glitch 之后会让 RGB 边缘和破碎高光一起扩散，形成更强的电子屏幕感。
- 把 hex 图案替换成圆形或方格底图，判断哪些 glitch 模块可复用，哪些效果强依赖六边形结构。RGB 偏移、静电、bloom 较可复用，hex 局部坐标、边界距离和 morph 则强依赖六边形。
- 复用前把 Common 拆成坐标、随机、后期三个模块；单帧截图只代表动画周期中的一个 morph 状态。这个条目适合高级屏幕空间坐标变形和 glitch 管线学习，不应按静态图归类。
- 增加 Common 模块拆分表。把 hex tiling、随机/PCG、颜色空间、blend mode、Interfere、separable blur 分成独立知识卡，标出每个模块的输入输出和可复用程度。
- 做 hex 坐标探针。鼠标指向画面时显示 cell id、barycentric/local 坐标、边界距离、morph phase 和当前变形量，帮助学习者把抽象发光体拆回六边形局部空间。
- 做 morph 时间轴。冻结 phase 在 0、0.25、0.5、0.75、1.0，分别输出稳定网格、球化、ripple、破碎和恢复状态，说明故障动画是阶段设计而不是随机噪声。
- 做 Interfere 图层矩阵。单独开启静电、块状 jitter、水平位移、垂直位移、RGB tint、jpegDamage、量化和 dither，记录每层对“视频故障感”的贡献。
- 前端学习页建议提供 Buffer A 主体、Buffer B bloom atlas/blur、Image 合成和 Common 模块索引，体现它是完整后期管线而不是单个 hex 图案。

### 学习拆解与前端展示补充

- 学习入口应写成“hex 坐标主体 + glitch 图层 + bloom 管线”。这篇不是单个六边形图案，也不是单纯 RGB 错位，而是用结构化的 hex 变形主体承载一整套视频故障和发光后期。
- 前端应把 Common 拆成知识卡：hex tiling、随机/PCG、颜色空间、blend mode、Interfere、separable blur。每张卡显示输入、输出和可复用程度，避免学习者被大 Common 文件淹没。
- 主体调试图建议包括 hex cell id、局部坐标、边界距离、phase/morph、ripple/zoom、stereographic 变形和 Buffer A 最终主体。对抽象 shader 来说，局部坐标探针比最终图更能解释画面为什么这样变形。
- 后期调试图建议包括静电、块状 jitter、水平位移、垂直位移、RGB tint、jpegDamage、量化/dither、bloom downsample、bloom upsample 和 final。每层单独开关后，glitch 由小错误叠加而来的逻辑会清楚很多。
- 前端展示建议：详情页提供“模块矩阵”视图，横轴为 hex 主体阶段，纵轴为故障/后期层；点击格子时同步显示对应中间图和源码片段，帮助用户从抽象画面反推坐标和 pass 结构。

## 其他信息

### 可复用技巧

- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

### 局限

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。

### 二次复查记录

这篇适合放在“屏幕空间坐标变形 + 后期 bloom”的章节。它不是把画面简单做 RGB 偏移，而是先构造一个会变形的六边形几何/折射主体，再叠加信号干扰和 bloom。教学上要把它拆成三层：Common 提供坐标、随机、颜色和 blur 工具；Buffer A 生成 glitch 主画面；Buffer B/Image 完成亮部扩散和合成。

Buffer A 的 `Render()` 是核心。它先把屏幕坐标转到 view 空间，再通过 `Cartesian2DToHexagonalTiling()` 得到 hex 单元的 barycentric 坐标和格子 ID。`phase`、`morph`、`KickDrop`、ripple、zoom 和 stereographic-like 变形决定当前动画阶段：有时像一个半透明球体，有时被压扁成六边形网格，有时突然细分成更多 hex cell。这样 glitch 的形体不是随机跳动，而是有阶段性和结构感。

`Interfere()` 负责把它变成“视频故障”。它会修改采样坐标、返回是否出现强位移，并改变 tint；后面还有 per-block hash、jpegDamage、颜色量化、AA/dither 等处理。真正像故障的地方来自多种小错误叠加：水平/垂直位移、色彩 tint、随机块状抖动、局部量化和动态 motion blur，而不是单一噪声。

后期链路也值得单独讲。Buffer B 对 Buffer A 做 `SeparableBlurDown()`，Image 再用 `SeparableBlurUp()` 把 bloom 扩回全分辨率，并叠回主画面加 vignette。这个 shader 很适合教学“抽象效果也需要工程化 pass 分层”：如果只保留 hex tiling，画面会像图案；如果只保留干扰，会像坏信号；两者加 bloom 才形成发光故障体。

### 质量审计记录

本轮复核把它稳定归入“屏幕空间坐标变形 / glitch 后期管线”。本地样张显示半透明六边形主体、RGB 边缘偏移和灰色背景；源码结构是 Common + Buffer A + Buffer B + Image，说明它不是单 pass 贴图偏移，而是完整的效果管线。

主要学习价值在分层工程组织：Common 提供 hex tiling、随机、颜色空间和 blur 工具；Buffer A 用 `Cartesian2DToHexagonalTiling()`、phase/morph、ripple、interference 生成主体；Buffer B 和 Image 完成 separable bloom、合成和 vignette。它适合放在高级 2D 后期章节，作为“抽象几何主体 + 视频故障 + bloom”的案例。

本地源码未见明确开源许可文本；知识库中按学习分析归档，不把它标为可直接复用代码。复用时更适合抽取概念层次：hex 坐标变换、干扰分层、buffer bloom 管线，而不是整体搬运。
