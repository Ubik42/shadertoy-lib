# Reclaim the streets

```yaml
id: fdSGWw
name: Reclaim the streets
author: evvvvil
source_url: https://www.shadertoy.com/view/fdSGWw
local_folder: assets/love-top-1000/000222-fdSGWw-Reclaim_the_streets
render_sample: artifacts/render-samples/fdSGWw-Reclaim_the_streets.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是左右镜像的城市/有机结构混合体。画面两侧有金色线框建筑和街道网格，中部是黑色藤蔓/管线与灰褐立柱，整体像城市被植物或有机形态重新占据后的正交镜头。

## 代码理解

源码开头说明这是 Revision 2021 Shader Showdown 半决赛现场 25 分钟 live coding 的获胜 shader。代码高度压缩，`bo` 是 box 距离，`fb` 生成环形/柱状/路灯/有机结构片段，`mp` 是主距离/材质场，会在循环中对空间做旋转、折叠、缩放和重复，逐层生成街道与有机管线的混合。

`tr` 是 raymarch 函数，固定正交方向向前 march；主函数计算法线、AO/soft shadow 宏，并用时间 `tt=mod(iTime,62.82)+8.` 驱动转场和形态变化。标题里的 reclaim 体现在城市几何和自然/有机结构的 morph。

## 重写简介

一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。

## 可复用技巧

- livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。
- 正交相机和左右镜像能让有限几何显得更宏大。
- 城市到自然的 morph 可以通过同一 SDF 中的 mix/时间参数实现。
- 现场作品的注释是重要元数据，应记录比赛、时间和创作上下文。

## 局限

- 源码中未看到明确许可声明。
- 代码为现场压缩写法，可读性和可维护性不高。
- 本地截图只是一帧，无法覆盖 62 秒转场。

## 二次复查记录

Reclaim the streets 是 demoscene live coding 语境下的“压缩 SDF 城市/有机体转场”。源码开头记录了 Revision 2021 Shader Showdown 半决赛、25 分钟现场创作和获胜背景，这个上下文很重要：它的代码不是工程化清晰结构，而是为现场速度和视觉冲击服务。教学时应放在 live-coded demoscene SDF / urban morph。

`bo` 是 box SDF，`r2` 是 2D 旋转，`fb` 是主要局部形体生成器。`fb` 会根据传入层级 `i` 和缩放 `s` 生成环状管、垂直柱、路灯、灯泡 glow、黑色有机结构，并通过 `max` 裁剪在局部高度范围内。变量 `b` 由 `cos(op.z*.1+tt*.4)` 得到，会在城市/自然形态之间调制；`g += 0.1/(0.1+la*la*40.)` 累积路灯光晕。

`mp` 是主距离场。它先按时间参数 `bb` 旋转空间，再把 `p.z=mod(p.z-tt,10.)-5.` 做前后重复；循环 5 次执行 `np.xz=abs(np.xz)-2.1+sin(np.y*.5)*.5*b`、旋转、放大 `np*=2.1`，再调用 `fb`。这让同一局部模块在空间中递归生成城市网格、桥架、藤蔓/管线混合形态。地面/墙面由 `p.y+2.+3.*cos(p.x*.35)` 等项补上。

渲染是正交相机：`ro=vec3(uv*8.,-8.)`，`rd=vec3(0,0,1)`。`tr` march 到距离场，命中后用四面体偏移估算法线，宏 `a(d)` 做 AO 近似，`s(d)` 做沿光方向的 soft shadow。材质 id `z.y` 区分黑色有机部分、白色建筑/街道、灯光等。独特亮点是“少数 SDF 函数通过折叠递归和时间参数完成城市被重新占据的叙事”。

## 后续复查重点

- 教学书中和 Descent 3D 对照：一个是网格 DDA 城市，一个是 live-coded SDF 城市 morph。
- 可补 live coding 读法：先找距离场角色，再理解压缩变量。
- 前端标签建议补 livecoding-sdf、urban-organic-morph、orthographic-demoscene、revision-2021。

## 质量审计记录

审计结论：这篇应归入 live-coded demoscene SDF / orthographic urban-organic morph。它不是工程化城市生成器，而是 Revision 2021 Shader Showdown 半决赛 25 分钟现场编码作品，代码压缩和视觉叙事同等重要。

教学手册中建议讲“压缩 SDF 的读法”：`bo` 是 box primitive，`fb` 在一个局部模块里同时承担建筑、路灯、灯泡 glow、黑色有机结构；`mp` 用 `p.z=mod(p.z-tt,10.)-5.` 做行进重复，用 5 次 `abs` 折叠、旋转和缩放把局部模块递归铺开；`b=clamp(cos(op.z*.1+tt*.4),...)` 让城市/有机形态切换。正交相机 `ro=vec3(uv*8.,-8.)` 让画面像舞台构图。

质量边界：源码未见明确许可证。学习书应把它和 DDA/体素城市分开，重点讲 live coding 约束下如何用少量函数制造复杂叙事，而不是要求变量命名或结构可维护。
