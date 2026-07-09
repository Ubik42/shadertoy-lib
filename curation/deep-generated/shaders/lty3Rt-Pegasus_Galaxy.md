# Pegasus Galaxy

```yaml
id: lty3Rt
name: Pegasus Galaxy
author: frankenburgh
source_url: https://www.shadertoy.com/view/lty3Rt
local_folder: assets/love-top-1000/000244-lty3Rt-Pegasus_Galaxy
render_sample: artifacts/render-samples/lty3Rt-Pegasus_Galaxy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张完整银河盘面：明亮黄白核心、灰蓝螺旋臂、暗红紫星云背景和大量细小星点。画面接近 demoscene/4k intro 中的宇宙背景，而不是物理星系模拟。

## 代码理解

代码提供 2D/3D noise、`fbmslow` 和 `fbm`。`mainImage` 从相机方向构造空间位置 `cpos`，先用高次幂 fbm 生成星点和背景星云，再分多层沿星系盘累积云状密度。核心区域用更强的噪声幂和颜色增益变亮，外侧螺旋盘用随半径和角度变化的密度形成旋臂。

输入包含 `musicstream`，作者说明它来自 Pegasus 4k intro。代码尾部还带有类似老电视/扫描线的噪声和亮度处理，使画面有 demoscene 质感。

## 重写简介

一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。

## 可复用技巧

- 星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利。
- 银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加。
- 用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感。
- 适当的扫描线/噪声后期能强化 demoscene 画面气质。

## 局限

- 来源是 Pegasus 4k Intro 的 galaxy shader，复用前需要确认该 intro/code 的授权边界。
- 视觉目标是艺术化星系，不是天体物理模拟。
- `musicstream` 输入在本地截图中只是 pass 依赖，文档暂未验证音频驱动对画面的影响。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、media-runtime-audit、missing-media 和 preview-capability-gap；需要把 Pegasus 4k intro 来源、musicstream 缺口和程序星系主体分开。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/virgill/4k-galaxy-pegasus-soundtrack`。没有 buffer、模型、贴图、视频、sound pass 或 volume。
- 核心算法：`noise()`、`fbmslow()` 和 `fbm()` 生成不同尺度的星点、星云背景和银河盘面；高次幂 `pow(fbmslow(...),7/8)` 生成稀疏亮星，分层 loop 沿视线累积盘面云状密度，中心 glow 与扫描线/噪声后期形成 4k intro 质感。
- 资源判断：缺失的是 musicstream 音轨/频谱；视觉主体是纯程序星系背景。由于来源是 Pegasus 4k Intro，复用前要继续确认授权边界。
- 当前预览问题：静态截图能代表银河构图，但不能还原音频同步、intro 时间线或原 4k demo 的完整段落感。
- 知识库用途：适合作为“demoscene procedural galaxy”“fbm 多层星系盘”“高次幂星点生成”“musicstream 缺失但视觉主体可分析”的案例。

## 质量审计记录

审计结论：这篇应归入 demoscene procedural galaxy / layered nebula，而不是物理星系模拟。截图中的盘面、核心、星点和背景星云由多层 fbm、噪声高次幂、半透明盘层累积和后期暗角合成，视觉目标是 4k intro 风格的宇宙背景。

教学手册中建议按“星点、背景雾、盘面尘埃、核心辉光”分层讲：`pow(fbmslow(...),7/8)` 生成稀疏锐利星点，多个 `cpos` 偏移生成蓝紫红背景雾，盘面 loop 根据半径、角度旋转和 alpha saturation 累积螺旋云层，中心 `sundot` 与 `glow` 决定黄白核心。它很适合说明同一套 fbm 如何通过阈值、幂次和空间约束变成不同天体层。

质量边界：元信息明确来自 Pegasus 4k Intro，并带 `musicstream` 输入；当前本地预览能覆盖主要视觉，但不能验证音频同步和原 intro 时间线。复用前要追溯 intro/code 授权，教学书中应标为来源敏感的分析案例。
