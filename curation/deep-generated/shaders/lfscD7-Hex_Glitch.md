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

## 视觉判断

本地截图可信。画面是灰色背景中的半透明六边形/球状扰动，边缘有 RGB 分离和彩色偏移，像视频信号损坏或折射故障效果。它不是简单贴图偏移，而是较复杂的六边形坐标变换和 bloom 管线。

## 代码理解

结构是 Common + Buffer A + Buffer B + Image。Common 很大，包含坐标变换、六边形 tiling、反立体投影、随机/PCG、颜色空间、blend mode、光谱采样和 separable blur。

Buffer A 的 `Render` 是主效果：把屏幕坐标转到 view 空间，执行 `Cartesian2DToHexagonalTiling`，再用 `morph`、`phase`、ripple、zoom 和 stereographic-like 变形产生六边形故障体。`Interfere` 叠加静电噪声、水平/垂直位移和色彩 tint，形成信号干扰。Buffer B 对 Buffer A 做 bloom downsample；Image 再把 bloom upsample 回来、加 vignette。

## 重写简介

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

## 可复用技巧

- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

## 局限

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。

## 二次复查记录

这篇适合放在“屏幕空间坐标变形 + 后期 bloom”的章节。它不是把画面简单做 RGB 偏移，而是先构造一个会变形的六边形几何/折射主体，再叠加信号干扰和 bloom。教学上要把它拆成三层：Common 提供坐标、随机、颜色和 blur 工具；Buffer A 生成 glitch 主画面；Buffer B/Image 完成亮部扩散和合成。

Buffer A 的 `Render()` 是核心。它先把屏幕坐标转到 view 空间，再通过 `Cartesian2DToHexagonalTiling()` 得到 hex 单元的 barycentric 坐标和格子 ID。`phase`、`morph`、`KickDrop`、ripple、zoom 和 stereographic-like 变形决定当前动画阶段：有时像一个半透明球体，有时被压扁成六边形网格，有时突然细分成更多 hex cell。这样 glitch 的形体不是随机跳动，而是有阶段性和结构感。

`Interfere()` 负责把它变成“视频故障”。它会修改采样坐标、返回是否出现强位移，并改变 tint；后面还有 per-block hash、jpegDamage、颜色量化、AA/dither 等处理。真正像故障的地方来自多种小错误叠加：水平/垂直位移、色彩 tint、随机块状抖动、局部量化和动态 motion blur，而不是单一噪声。

后期链路也值得单独讲。Buffer B 对 Buffer A 做 `SeparableBlurDown()`，Image 再用 `SeparableBlurUp()` 把 bloom 扩回全分辨率，并叠回主画面加 vignette。这个 shader 很适合教学“抽象效果也需要工程化 pass 分层”：如果只保留 hex tiling，画面会像图案；如果只保留干扰，会像坏信号；两者加 bloom 才形成发光故障体。

## 质量审计记录

本轮复核把它稳定归入“屏幕空间坐标变形 / glitch 后期管线”。本地样张显示半透明六边形主体、RGB 边缘偏移和灰色背景；源码结构是 Common + Buffer A + Buffer B + Image，说明它不是单 pass 贴图偏移，而是完整的效果管线。

主要学习价值在分层工程组织：Common 提供 hex tiling、随机、颜色空间和 blur 工具；Buffer A 用 `Cartesian2DToHexagonalTiling()`、phase/morph、ripple、interference 生成主体；Buffer B 和 Image 完成 separable bloom、合成和 vignette。它适合放在高级 2D 后期章节，作为“抽象几何主体 + 视频故障 + bloom”的案例。

本地源码未见明确开源许可文本；知识库中按学习分析归档，不把它标为可直接复用代码。复用时更适合抽取概念层次：hex 坐标变换、干扰分层、buffer bloom 管线，而不是整体搬运。
