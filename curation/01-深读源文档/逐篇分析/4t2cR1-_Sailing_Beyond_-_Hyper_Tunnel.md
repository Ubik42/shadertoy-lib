# ♫ Sailing Beyond - Hyper Tunnel

```yaml
id: 4t2cR1
name: "♫ Sailing Beyond - Hyper Tunnel"
author: patu
source_url: https://www.shadertoy.com/view/4t2cR1
local_folder: assets/love-top-1000/000182-4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel
render_sample: artifacts/render-samples/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

## 视觉理解

截图是一个高饱和的彩色体积隧道，中心有青蓝亮核，四周是紫、橙、粉色的云状岩壁和强烈体积雾。左下角显示 `image:musicstream`，说明它原本与音乐流同步；当前截图仍能看到完整视觉结构。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 musicstream。`noise_3` 和 `fbm` 构成体积噪声，`yC` 用三角函数加噪声定义沿 y 轴的弯曲中心线。`map` 把坐标按 `yC` 偏移后，用两个反向无限圆柱 `fCylinderInf` 形成隧道壳，并叠加噪声半径扰动。

`trace` 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。`mainImage` 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 `texelFetch(iChannel0, ivec2(...))` 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。

学习说明：

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

学习要点：
- `yC()` 同时定义隧道轴线和相机/目标点路径，高速 tunnel 场景必须让镜头路径与几何路径绑定。
- `map()` 用两个反向无限圆柱形成 tunnel shell，再叠 fBm 半径扰动，得到云状彩色壁面。
- `trace()` 使用 over-relaxation sphere tracing 并记录 candidate error，减少步数的同时保留命中兜底。
- musicstream 通过 `texelFetch(iChannel0, ...)` 调节亮度和 steam/fog 强度，几何主体仍由时间和程序噪声维持连续性。
- 它的静态截图只能验证 fallback 视觉；学习节奏同步时要记录外部 SoundCloud musicstream 缺口和本地运行状态。

练习方向：
- 第一阶段先写弯曲中心线。实现 `yC()` 或等价路径函数，并同时用于相机位置、目标点和 tunnel SDF 坐标偏移；用调试线显示轴线，检查镜头是否始终沿隧道前进。
- 第二阶段构造基础 tunnel shell。用两个反向无限圆柱形成壳层，再加入 fBM 半径扰动，分别输出原始圆柱、扰动半径、最终距离和命中区域；观察普通管道如何变成云状彩色壁面。
- 第三阶段比较 tracing 策略。实现普通 sphere tracing 和 over-relaxation tracing，记录步数、漏检、candidate error、高速镜头稳定性和兜底命中；这篇适合解释“快但要留退路”的追踪策略。
- 第四阶段拆 steam/fog。把 hit surface、雾密度、远距衰减、颜色渐变和最终合成分层输出，确认隧道体积感来自 shell 命中与雾光叠加。
- 第五阶段模拟 musicstream。用一条本地音量曲线只调制雾强度、亮度和颜色，不改变隧道半径；验证音频缺失时几何仍然稳定，同时给前端 fallback 演示。
- 第六阶段检查真实 musicstream。输出 `texelFetch(iChannel0, ...)` 的采样值、music intensity 和调制量，判断 SoundCloud/musicstream 是否真正生效；静态截图只能验证 fallback 视觉。
- 第七阶段做节奏对照。保存无音频、模拟音量、真实 musicstream 三组参数截图或短录制，标明原 PC intro 的节奏体验与本地预览差异。
- 最后记录 `#pragma optimize(off)`、外部 SoundCloud 资源和源码许可缺口；教学重点是 curved path tunnel、over-relaxation tracing 和音频调制边界。

### 学习拆解与前端展示补充

- 增加 curved-path tunnel inspector。显示 `yC()` 中心线、相机位置、look-at、tunnel axis 偏移、当前速度和镜头是否与 SDF 路径绑定。
- 做 tunnel-shell SDF 面板。分别展示两个反向无限圆柱、fBM 半径扰动、shell 距离、命中点颜色和 steam/fog 密度。
- 建 over-relaxation trace 调试。比较普通 sphere tracing、over-relaxed tracing、candidate error、fallback hit、步数和高速镜头漏检风险。
- 做 musicstream modulation 面板。显示 FFT/强度采样、亮度调制、雾色/steam 强度、synthetic fallback、真实 musicstream 缺口和关键时间段状态。
- 前端展示建议：提供 curved-path axis viewer、tunnel-shell distance split、over-relaxation trace graph、fog/steam layer toggles、musicstream/fallback monitor、compatibility note 和“音乐流驱动 hyper tunnel 非纯程序无资源 shader”提示。

## 其他信息

### 可复用技巧

- 隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。
- 双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。
- Over-relaxation marching 可减少步数，但需要 candidate error 兜底。
- 音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

### 局限

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计、资源缺口和预览能力缺口；需要把 PC intro 来源、音乐流缺口和隧道算法记录清楚。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/neurofunksocietyofpoland/effect-xara-clip`。没有 buffer、模型、贴图、视频、Sound pass 或 volume。
- 核心算法：`noise_3()`/`fbm()` 提供体积噪声；`yC()` 定义弯曲路径，同时驱动 camera path 和 tunnel axis。`map()` 用两个反向无限圆柱 `fCylinderInf` 形成 tunnel shell，并叠加噪声半径；`trace()` 使用 over-relaxation sphere tracing，记录 candidate error。命中后按 fBm 上色，并从 musicstream FFT 采样调节亮度和 steam/fog 强度。
- 资源判断：缺口是 musicstream；视觉主体是纯程序体积隧道。无音频时仍能出图，但不是原 Sailing Beyond aggressive tunnel 的音乐同步版本。
- 预览边界：静态截图只能说明几何和色彩成立，不能验证节奏驱动；`#pragma optimize(off)` 暗示编译器行为敏感，前端/本地渲染器应保留兼容性观察。
- 知识库用途：适合作为“demoscene hyper tunnel”“camera path 与 SDF path 绑定”“over-relaxation marching”“musicstream 调亮度/雾”的案例。

### 质量审计记录

审计结论：这篇应归入 musicstream-reactive hyper tunnel / curved-path SDF shell / over-relaxed volume fog demo。它真实依赖外部 musicstream 做强度调制，但主体隧道几何仍由时间和程序噪声驱动。

教学手册中建议按三条线讲：`yC` 同时定义 tunnel axis 和 camera path，保证相机高速前进时不穿墙；`map` 用两个反向无限圆柱和 fBm 噪声形成彩色 tunnel shell；`trace` 用 over-relaxation sphere tracing 保留 candidate error，降低步数但需要兜底。音乐输入来自 SoundCloud `musicstream`，代码通过 `texelFetch(iChannel0, ...)` 采样频谱/强度来调节亮度和 steam/fog，而不是由 Sound pass 自己合成。

质量边界：源码未见明确许可证，作品说明来自 PC intro 且音乐为外部 SoundCloud 资源。当前本地预览只能说明无音乐时 fallback 视觉成立，不能验证节奏同步；知识库应标为 音乐流缺口和媒体运行时依赖，不能把它当纯程序无资源 shader。
