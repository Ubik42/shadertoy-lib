# Structured Vol Sampling

```yaml
id: Mt3GWs
name: Structured Vol Sampling
author: huwb
source_url: https://www.shadertoy.com/view/Mt3GWs
local_folder: assets/love-top-1000/000217-Mt3GWs-Structured_Vol_Sampling
render_sample: artifacts/render-samples/Mt3GWs-Structured_Vol_Sampling.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是星空下的黄昏云海，云层横向铺开，边缘有柔和霞光，整体像从云里或贴近云层飞行。画面不是为了展示某个云造型，而是展示“相机在体积内时如何采样才不闪烁/走样”。

## 代码理解

注释说明这是 camera-in-volume 的结构化体积采样算法，来源关联 `huwb/volsample`。`SetupSampling` 是关键：它不是沿 ray 做固定步长采样，而是计算当前 ray 与两组世界空间采样平面的交点，得到两套 start offset、step delta 和 blend weight。这样相机移动时采样点锁在世界平面上，减少体积内部穿行时的条纹和 temporal aliasing。

`raymarch` 使用 `SAMPLE_COUNT 40`，先调用 `SetupSampling`，再在两套采样序列之间加权混合。云密度来自 LUT texture 的 3D value noise/fbm，最后根据 alpha 和 `sky(rd)` 混合。鼠标点击可切回 naive raymarching，用来对比结构化采样的稳定性。

## 重写简介

一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。

## 可复用技巧

- 相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。
- 给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。
- 云体本身可普通，真正的知识点在采样分布和权重混合。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 注释说明场景混合参考了 Clouds 和 Cloud Ten，整理时应保留来源。
