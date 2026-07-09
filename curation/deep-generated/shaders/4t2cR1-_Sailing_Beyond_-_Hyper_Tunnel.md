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

## 视觉判断

截图是一个高饱和的彩色体积隧道，中心有青蓝亮核，四周是紫、橙、粉色的云状岩壁和强烈体积雾。左下角显示 `image:musicstream`，说明它原本与音乐流同步；当前截图仍能看到完整视觉结构。

## 代码理解

单 Image pass，输入 musicstream。`noise_3` 和 `fbm` 构成体积噪声，`yC` 用三角函数加噪声定义沿 y 轴的弯曲中心线。`map` 把坐标按 `yC` 偏移后，用两个反向无限圆柱 `fCylinderInf` 形成隧道壳，并叠加噪声半径扰动。

`trace` 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。`mainImage` 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 `texelFetch(iChannel0, ivec2(...))` 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。

## 重写简介

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

## 可复用技巧

- 隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。
- 双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。
- Over-relaxation marching 可减少步数，但需要 candidate error 兜底。
- 音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

## 局限

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit、missing-media 和 preview-capability-gap；需要把 PC intro 来源、musicstream 缺口和隧道算法记录清楚。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/neurofunksocietyofpoland/effect-xara-clip`。没有 buffer、模型、贴图、视频、sound pass 或 volume。
- 核心算法：`noise_3()`/`fbm()` 提供体积噪声；`yC()` 定义弯曲路径，同时驱动 camera path 和 tunnel axis。`map()` 用两个反向无限圆柱 `fCylinderInf` 形成 tunnel shell，并叠加噪声半径；`trace()` 使用 over-relaxation sphere tracing，记录 candidate error。命中后按 fBm 上色，并从 musicstream FFT 采样调节亮度和 steam/fog 强度。
- 资源判断：缺口是 musicstream；视觉主体是纯程序体积隧道。无音频时仍能出图，但不是原 Sailing Beyond aggressive tunnel 的音乐同步版本。
- 当前预览问题：静态截图只能说明几何和色彩成立，不能验证节奏驱动；`#pragma optimize(off)` 暗示编译器行为敏感，前端/本地渲染器应保留兼容性观察。
- 知识库用途：适合作为“demoscene hyper tunnel”“camera path 与 SDF path 绑定”“over-relaxation marching”“musicstream 调亮度/雾”的案例。

## 质量审计记录

审计结论：这篇应归入 musicstream-reactive hyper tunnel / curved-path SDF shell / over-relaxed volume fog demo。它真实依赖外部 musicstream 做强度调制，但主体隧道几何仍由时间和程序噪声驱动。

教学手册中建议按三条线讲：`yC` 同时定义 tunnel axis 和 camera path，保证相机高速前进时不穿墙；`map` 用两个反向无限圆柱和 fBm 噪声形成彩色 tunnel shell；`trace` 用 over-relaxation sphere tracing 保留 candidate error，降低步数但需要兜底。音乐输入来自 SoundCloud `musicstream`，代码通过 `texelFetch(iChannel0, ...)` 采样频谱/强度来调节亮度和 steam/fog，而不是由 sound pass 自己合成。

质量边界：源码未见明确许可证，作品说明来自 PC intro 且音乐为外部 SoundCloud 资源。当前本地预览只能说明无音乐时 fallback 视觉成立，不能验证节奏同步；知识库应标为 musicstream 缺口和媒体运行时依赖，不能把它当纯程序无资源 shader。
