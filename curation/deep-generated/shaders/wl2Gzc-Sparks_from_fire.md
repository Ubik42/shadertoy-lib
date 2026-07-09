# Sparks from fire

```yaml
id: wl2Gzc
name: Sparks from fire
author: jaszunio15
source_url: https://www.shadertoy.com/view/wl2Gzc
local_folder: assets/love-top-1000/000182-wl2Gzc-Sparks_from_fire
render_sample: artifacts/render-samples/wl2Gzc-Sparks_from_fire.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景上的橙色火星和暗烟。小粒子从底部区域向上飘散，带椭圆形拉伸和 glow，底部有低对比度棕橙烟雾，整体像真实火堆上升的火星素材。

## 代码理解

Image + Common。Common 提供 `hash1_2`、`hash2_2`、`noise1_2`、`noise2_2`，都是 2D hash/noise 基础函数。Image pass 定义了粒子尺寸、颜色、运动方向和层数。

`fireParticles` 在当前 Voronoi cell 中取一个旋转随机点作为火星中心，用两个椭圆 SDF 分别生成核心 spark 和 bloom，并用上下两条随机 smoothstep 曲线控制出现/消失。`layeredParticles` 叠加 15 层不同 scale/alpha/offset 的粒子，模拟景深和空间厚度。烟雾由 `layeredNoise1_2` 叠多层噪声，并再用一层噪声挖洞，最后与火星和 vignette 合成。

## 重写简介

一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火星，用分层噪声生成烟雾和遮挡，再通过暖色 bloom 与 vignette 得到接近视频素材的火堆火星画面。

## 可复用技巧

- 真实火星可以按 Voronoi cell 放置，避免每帧维护粒子状态 buffer。
- 核心 spark 与 bloom 分开算两个椭圆 SDF，形状更可控。
- 多层 scale/alpha/offset 叠加能模拟 2D 粒子的空间深度。
- 烟雾噪声再乘一层噪声挖洞，会比单层雾更自然。

## 局限

- 没有粒子状态反馈，火星轨迹是程序场近似，不是物理粒子模拟。
- 视角固定为素材式 2D 平面，不能直接放进 3D 场景。
- 原作声明 CC BY 3.0，公开复用需要署名。

## 二次复查记录

这条应放在“无状态 2D 粒子素材生成”章节。它没有 buffer 保存粒子生命周期，而是把空间切成 Voronoi-like cell：`rootUV=floor(uv)` 决定粒子 cell，`voronoiPointFromRoot` 给每个 cell 一个随时间旋转的随机中心。只要时间和 uv 连续，粒子看起来就像在流动，但本质是程序场重建。

单个火星分成 spark 和 bloom 两个椭圆 SDF。`tempUV` 先用两层噪声扰动运动轨迹，核心 spark 用较细长的 `PARTICLE_SCALE`，bloom 用更柔软的 `PARTICLE_BLOOM_SCALE`；上下两条随机 `smoothstep` 曲线分别控制出现和消失，因此火星会在画面底部产生、上方消隐。

空间厚度来自 `layeredParticles` 的 15 层 scale/alpha/offset 叠加，烟雾则由 `layeredNoise1_2` 多层噪声生成，并再乘一层噪声挖洞。教学时应把它作为“素材 shader”看：适合背景、转场和火堆火星板片，不是 3D 物理粒子系统。CC BY 3.0 复用时要署名。

## 后续复查重点

- 标签建议：2D particles、stateless particles、Voronoi cell sparks、smoke noise、bloom ellipse、CC BY。
- 手册中可解释无 buffer 粒子如何靠 cell hash 和时间伪装生命周期。
- 可与真实 particle simulation 对比，说明成本、可控性和 3D 交互的差异。

## 质量审计记录

审计结论：这篇应归入 CC BY 3.0 stateless 2D particle material / Voronoi-cell sparks / layered smoke texture。它是可做素材板的程序粒子图，不是物理粒子系统。

教学手册中建议讲“无状态生命周期”：`rootUV=floor(uv)` 给每个 cell 固定身份，`voronoiPointFromRoot` 与 `degFromRootUV` 让中心随时间旋转漂移；`fireParticles` 用一个细长椭圆 SDF 画核心 spark，用另一个更大的椭圆 SDF 画 bloom，再用上下两条随机 `smoothstep` 控制出现和消失。`layeredParticles` 叠 15 层不同 scale、alpha、offset 的粒子来模拟景深，烟雾由多层噪声加噪声挖洞构成。

质量边界：源码标注 Shader License: CC BY 3.0，公开复用需要署名。它没有粒子 buffer、碰撞、受力、深度排序或 3D 场景交互；优势是便宜、稳定、适合背景/转场/火堆素材，不能替代真实 particle simulation。
