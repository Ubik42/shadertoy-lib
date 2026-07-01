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
