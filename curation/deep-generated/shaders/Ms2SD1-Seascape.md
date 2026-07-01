# Seascape

```yaml
id: Ms2SD1
name: Seascape
author: TDM
source_url: https://www.shadertoy.com/view/Ms2SD1
local_folder: assets/love-top-1000/002218-Ms2SD1-Seascape
render_sample: artifacts/render-samples/Ms2SD1-Seascape.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是低机位贴近海面的无限海洋：近处有大块起伏浪面和小尺度皱褶，远处浪纹密度逐渐压缩，地平线略弯，天空很简洁，亮点集中在前景水面高光。

这个 shader 不是“贴图海面”，也不是完整海洋场景。它专注于一个摄像机固定、没有岸线和物体交互的程序化海面 benchmark。

## 代码理解

单 Image pass，无外部输入。核心函数很清楚：

- `sea_octave` 生成单层波形。
- `map` / `map_detailed` 把多层波叠成海面高度。
- `heightMapTracing` 沿视线找高度场交点。
- `getNormal` 从高度场差分估算法线。
- `getSeaColor` 混合 Fresnel、天空反射、水体折射色、漫反射和太阳高光。

它的求交不是通用 SDF sphere tracing，而是对高度场做区间逼近：从远近两个采样端逐步插值到海面交点。这就是它能在单 pass 中快速得到连贯海面的原因。

## 重写简介

一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。

## 可复用技巧

- 用高度场追踪替代完整 SDF，适合海面、沙丘、地形这类单值表面。
- 大浪和小浪分开叠加：低频负责轮廓，高频负责表面细节。
- 水色不是单一蓝色，而是由反射、折射、视角和光照共同混合。
- 远处波纹可以靠透视压缩自然形成，不必显式画“远景纹理”。

## 局限

- 没有外部物体、泡沫、岸线或水体体积。
- 摄像机和构图强绑定，换视角后需要重新调海浪尺度和高光。
- 法线来自高度场差分，不是物理水模拟。

