# Warping - procedural 1

```yaml
id: 4s23zz
name: Warping - procedural 1
author: iq
source_url: https://www.shadertoy.com/view/4s23zz
local_folder: assets/love-top-1000/000355-4s23zz-Warping_-_procedural_1
render_sample: artifacts/render-samples/4s23zz-Warping_-_procedural_1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅绿、灰白、褐色交织的二维大理石/流体纹理。画面有大量旋涡、拉伸、细线和柔软褶皱，但没有反馈 buffer；它是纯函数域扭曲的静态/缓慢动态纹理。

## 代码理解

单 Image pass，是 IQ 域扭曲教程条目。`fbm4` 和 `fbm6` 提供不同层数的噪声，`fbm4_2`/`fbm6_2` 把两个不同偏移的 fbm 组合成二维向量场。`func` 是核心：先轻微时间扰动坐标 `q`，再用低频 fbm 得到 offset `o`，用 `o` 的高频 fbm 得到二级位移 `n`，最后在 `q + 2*n + 1` 上重新采样得到强度 `f`。

颜色阶段不是直接显示 `f`，而是混合底色、`f`、`dot(n,n)`、`o.y` 和 `abs(n.x)+abs(n.y)`，再通过差分估计法线，做一个 2.5D 的光照感。最终取反、平方、调色，得到浅色浮雕般的程序纹理。

## 重写简介

一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。

## 可复用技巧

- domain warping 的关键是“用噪声坐标去采样另一个噪声”，而不是简单叠加噪声值。
- 输出 offset `o` 和二级位移 `n` 都可参与调色，能显著提升层次。
- 对 2D 强度场做差分法线，可以让平面纹理有浮雕光照感。

## 局限

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 不是反馈流体，所有流动感都来自坐标扭曲和时间扰动。
- 作为教程条目很强，但语义对象很弱，分类时应归入 procedural texture/domain warping。

