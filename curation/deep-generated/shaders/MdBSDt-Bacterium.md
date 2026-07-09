# Bacterium

```yaml
id: MdBSDt
name: Bacterium
author: vgs
source_url: https://www.shadertoy.com/view/MdBSDt
local_folder: assets/love-top-1000/000149-MdBSDt-Bacterium
thumbnail: assets/love-top-1000/000149-MdBSDt-Bacterium/thumbnail.jpg
render_sample: artifacts/render-samples/MdBSDt-Bacterium.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/MdBSDt-Bacterium.md
```

## 视觉判断

本地截图显示一个绿色显微镜式生物场景：大量胶囊状细菌漂浮在黑色空间里，部分近景细菌有黄色/绿色纹理和发光边缘，背景还有带刺球体。它不是后处理滤镜，而是 raymarch 生成的 SDF 生物体阵列。

应归入 raymarching-sdf、patterns-geometry、lighting-materials、texture-media 和 visual-composition。原始描述提到作者第一次尝试 eiffie 的 AA 方法，因此它也是一个 raymarch 边缘抗锯齿示例。

## 代码理解

单 Image pass，使用一张 texture 做三平面/立方体式表面纹理和 bump。`spikedBall` 用空间重复和角度重复 `rep` 生成带刺球体；`capsules` 在 4 单位网格中重复胶囊体，并按 cell id 和时间旋转，制造漂浮细菌阵列。`map` 取 spiked ball 和 capsule 的最小距离。

`normal` 对距离场做差分；`cubeMap` 根据法线权重采样 `p.yz/p.xz/p.xy` 三个平面，得到没有 UV 的表面纹理；`bumpMap` 再从纹理梯度扰动法线。`shade` 在绿色和黄色之间按纹理值混色，并用视角项强调边缘亮度，远距离用 `exp(-.008*t*t)` 衰减。

`mainImage` 的 raymarch 部分实现了 eiffie 风格的抗锯齿辅助：在 march 过程中记录几个可能越过细薄结构的位置到 `stack`，命中后用这些候选点重新混合 shading，减轻小物体边缘闪烁和锯齿。

## 重写简介

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

## 可复用技巧

- 胶囊体是细菌、虫体、管状生物的基础 SDF。
- 对角度做 `mod` 可以快速生成放射状刺结构。
- 三平面 texture 采样适合给程序几何增加表面细节。
- 用 texture 梯度扰动法线，可以在低几何复杂度下增加有机质感。
- raymarch 过程中保存边缘候选点，有助于给细小重复结构做抗锯齿。

## 局限

- 物体之间没有碰撞避让，源码注释也说明 collision avoidance 仍需改进。
- 生物运动主要是 cell 内旋转，不是真实流体或粒子模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/MdBSDt-Bacterium.png`
- 本地源码：`assets/love-top-1000/000149-MdBSDt-Bacterium/image.glsl`
- 输入资源：`texture` x1，本地预览可加载。

## 二次复查记录

这篇适合放在“有机 SDF 与三平面纹理”的学习单元。几何层其实很简洁：`capsules` 在网格中重复胶囊体，`spikedBall` 用角度/空间重复生成带刺球，`map` 取二者最小值。显微镜式丰富感主要来自纹理、bump 和边缘亮度，而不是复杂生物模拟。

教学重点有两层。第一层是形体词汇：胶囊 SDF 适合表达细菌、虫体、血管、管状生物；放射状刺可以通过重复角度快速构造。第二层是无 UV 贴图：`cubeMap` 按法线权重在三个平面采样纹理，`bumpMap` 用纹理梯度扰动法线，给简单几何增加有机表面。

它还展示了 raymarch AA 的一个实用方向：在 march 过程中记录可能跨过细薄结构的位置到 `stack`，命中后用候选点重新混合 shading。对于大量细小重复胶囊，这比只靠最终命中点更能缓解闪烁和锯齿。

## 后续复查重点

- 抽一页“胶囊 SDF -> 重复细菌群 -> 三平面 bump”的步骤图。
- 记录 eiffie AA 方法与普通 supersampling 的差别。
- 与 Larval 区分：Bacterium 是具体生物形体阵列，Larval 是 KIFS 抽象有机分形。

## 质量审计记录

审计结论：这是重复胶囊/带刺球 SDF 生物体、三平面纹理和 raymarch AA 案例，源码没有明确统一许可证。它应放在有机 SDF 形体与无 UV 贴图章节。

教学拆解应分三层：几何层用 capsule 表达细菌，用角度/空间重复构造 spiked ball；材质层用 cubeMap/tri-planar texture 和 bumpMap 给简单几何增加绿色有机纹理；渲染层在 raymarch 中记录边缘候选 stack，改善细小重复结构的锯齿和闪烁。

质量边界：没有真实生物碰撞、流体运动或半透明物理；纹理输入决定表面观感。手册中应把它与 Larval 区分为“具体形体阵列”与“抽象分形有机体”。
