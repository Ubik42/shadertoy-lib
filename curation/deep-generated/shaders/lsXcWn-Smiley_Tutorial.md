# Smiley Tutorial

```yaml
id: lsXcWn
name: Smiley Tutorial
author: BigWIngs
source_url: https://www.shadertoy.com/view/lsXcWn
local_folder: assets/love-top-1000/000251-lsXcWn-Smiley_Tutorial
render_sample: artifacts/render-samples/lsXcWn-Smiley_Tutorial.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景上的卡通笑脸：黄色圆脸、大眼睛、眉毛、腮红和嘴部都由干净的渐变与边缘遮罩组成。它明显是教程型 shader，目标是把 2D 形状组合讲清楚。

## 代码理解

代码按面部组件拆分：`Head` 画头部圆形、阴影和高光，`Eye` 画眼白/瞳孔/高光，`Brow` 画眉毛，`Mouth` 画嘴形，`Smiley` 负责把这些部件组合并镜像左右眼。辅助函数 `remap`、`remap01`、`within` 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。

这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。

## 重写简介

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

## 可复用技巧

- 卡通 UI/表情 shader 很适合按语义部件拆函数。
- `remap` 和 `within` 这类小工具能让局部形状参数更好调。
- 左右对称部件可以通过坐标镜像复用同一函数。
- smoothstep mask 加渐变，比硬圆形更接近插画质感。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。

## 二次复查记录

Smiley Tutorial 是“2D procedural illustration”最适合作为入门教学的样本之一。它没有 raymarch、没有纹理、没有复杂噪声，而是用局部坐标、smoothstep mask、范围 remap、alpha 混合和镜像，把一个干净的卡通表情拆成可读的语义部件。它适合放在 2D shaping/UI icon 章节，作为从函数画圆到可维护插画 shader 的桥。

源码结构非常教学化：`Head` 负责脸部圆形、边缘阴影、rim 和高光；`Eye` 负责眼白、虹膜、瞳孔、反光和视线跟随；`Mouth` 根据 `smile` 改变嘴形和牙齿/舌头位置；`Brow` 根据表情调整眉毛角度和阴影；`Smiley` 用 `within` 把全局 uv 映射到各部件局部矩形，并用 alpha 把返回的 `vec4` 合成。每个部件都有提前的 bounding 判断，避免对不相关区域做复杂计算。

交互层也值得讲：鼠标位置转成 `m` 后既影响视线，也通过 `uv -= m*sat(.23-d)` 让脸部整体产生轻微跟随偏移；未移动鼠标时，用 sin/cos 自动环视。`smile = sin(t*.5)*.5+.5` 不是只切换表情，而是连续驱动眉毛、瞳孔大小、嘴部曲率和高光抖动，这说明一个表情参数可以贯穿多个局部部件，形成统一情绪。

复用上，它最适合作为 2D shader 组件化范式：把图形按语义函数拆开，每个函数返回颜色和 alpha，最后由主组合函数混合。它不适合直接当商业表情库，因为源码是 CC BY-NC-SA 3.0；但作为学习如何组织 2D procedural illustration，非常清楚。

## 后续复查重点

- 教学书中和 2D SDF glyph、UI HUD、logo shader 放在同一大章。
- 可补“全局 uv -> 局部 rect -> 部件 alpha 合成”的流程图。
- 前端标签建议补 procedural-2d-illustration、smoothstep-mask、noncommercial-license。

## 质量审计记录

审计结论：这篇应归入 2D procedural illustration 入门教程。它不是 SDF primitive 炫技，也不是贴图图标，而是用语义函数和 alpha 合成组织一个可交互卡通表情。

教学手册中建议把它作为“从局部坐标到组件化插画”的第一课：`within` 把全局 uv 映射到眼睛、嘴、眉毛等局部矩形；每个组件返回 `vec4` 颜色与 alpha；`Smiley` 通过镜像复用左右眼，再按顺序混合。`smile` 参数同时影响眉毛角度、瞳孔尺寸、嘴部弯曲和高光抖动，展示一个表情参数如何驱动多个局部部件。

质量边界：源码 CC BY-NC-SA 3.0，适合学习但不能当商业表情库直接使用。教学书里要把它和 NEON LOVE/Power 区分：它更偏 smoothstep mask 和插画组织，不是 Bezier 路径模板，也不是复杂 SDF 角色肖像。
