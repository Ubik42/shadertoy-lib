# Snail

```yaml
id: ld3Gz2
name: Snail
author: iq
source_url: https://www.shadertoy.com/view/ld3Gz2
local_folder: assets/love-top-1000/000798-ld3Gz2-Snail
render_sample: artifacts/render-samples/ld3Gz2-Snail.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是近景蜗牛爬在植物茎旁，左侧有带水滴的叶片，背景大面积虚化。蜗牛壳有螺旋纹理，身体有半透明湿润质感，叶片水滴能折射背景。它是目前语料里很强的“程序建模 + 摄影构图”样本。

## 代码理解

单 Image pass，但依赖多张纹理。主体是复杂 SDF 场景：

- `mapShell` 塑造壳体和螺旋。
- `mapSnail` 组合身体、触角、眼睛、足部。
- `mapLeaf` / `mapLeafWaterDrops` 做叶片和水滴。
- `mapOpaque` 与 `mapTransparent` 分开处理不透明物体和透明水滴。
- `shadeOpaque` / `shadeTransparent` 分开材质着色。

代码同时有 SSS、AO、软阴影、透明法线、水滴折射和背景 DOF。蜗牛不是模型，而是许多 SDF primitives、Bezier 距离和纹理扰动组合出来的。

## 重写简介

一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。

## 可复用技巧

- 复杂生物可以拆成多个局部 SDF map，再统一 raymarch。
- 透明水滴最好单独 map 和 shade，不要混在不透明材质里。
- 纹理可以只用于细节/颜色，形体仍由程序距离场控制。
- 背景虚化能把注意力集中到主体上，减少远景建模压力。

## 局限

- 代码体量大，人工理解成本高。
- 依赖纹理输入，不能归为纯程序无资源 shader。
- 源码有严格用途限制，后续训练/公开使用要过滤。

