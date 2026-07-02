# Realistic Eye

```yaml
id: XsfGWj
name: Realistic Eye
author: TekF
source_url: https://www.shadertoy.com/view/XsfGWj
local_folder: assets/love-top-1000/000150-XsfGWj-Realistic_Eye
thumbnail: assets/love-top-1000/000150-XsfGWj-Realistic_Eye/thumbnail.jpg
render_sample: artifacts/render-samples/XsfGWj-Realistic_Eye.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/XsfGWj-Realistic_Eye.md
```

## 视觉判断

本地截图显示一只被眼睑裁切的蓝灰色眼球：左侧巩膜受强光照亮并带红色血丝，右侧虹膜有径向纹理和黑色瞳孔，整体放在棕色背景前。默认预览依赖 texture 和 keyboard 输入，但在无交互状态下已经能表现主要眼球材质。

草稿把它写成海面效果是错误的。它应归入 lighting-materials、raymarching-sdf、texture-media、interaction-game-ui 和 visual-composition，重点是眼球材质、虹膜折射、反射、巩膜次表面散射和眼睑遮蔽。

## 代码理解

单 Image pass，输入包含随机纹理和 keyboard 状态。`ReadKey` 从 keyboard texture 读取开关，用于控制折射、fake photon mapping、subsurface scattering、reflection、ambient occlusion、虹膜颜色和法线等调试项。

几何部分由 `Isosurface` 定义眼球和角膜鼓包，`Trace` 做 sphere tracing，`GetNormal` 通过差分估算法线。`ComputeEyeRotation` 通过鼠标或噪声时间序列驱动眼球转动，`ApplyEyeRotation` 把世界点映射到眼球局部空间。

`Shading` 是核心：它先用 `GetEyelidMask` 裁掉眼睑区域，再对虹膜区域做折射近似，求 ray 与虹膜平面的交点。`GetIrisPattern` 用噪声生成虹膜纹理与法线扰动，fake photon mapping 尝试模拟角膜/眼球几何对虹膜照明的聚焦效果。巩膜区域混入血丝纹理，按光照方向做近似 SSS；最后叠加 sky reflection、specular、Fresnel 和眼睑反射遮蔽。

## 重写简介

Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。

## 可复用技巧

- 复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。
- 虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。
- 角膜折射、Fresnel 和 sky reflection 是眼球可信度的关键组合。
- 眼睑遮罩既参与可见性，也可以参与 AO 和反射遮蔽。
- 对巩膜用视角、血丝噪声和近似 SSS 混合，可避免纯白塑料感。

## 局限

- 许多光学效果是艺术近似，不是完整生理或物理眼球模型。
- 默认预览没有交互键切换，无法覆盖源码中所有 debug 模式。
- 源码没有明确许可标记，后续复用应保留来源并避免直接复制完整实现。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/XsfGWj-Realistic_Eye.png`
- 本地源码：`assets/love-top-1000/000150-XsfGWj-Realistic_Eye/image.glsl`
- 输入资源：`texture` x1，`keyboard` x1。
