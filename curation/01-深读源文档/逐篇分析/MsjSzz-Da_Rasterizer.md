# Da Rasterizer

```yaml
id: MsjSzz
name: Da Rasterizer
author: TDM
source_url: https://www.shadertoy.com/view/MsjSzz
local_folder: assets/love-top-1000/000194-MsjSzz-Da_Rasterizer
render_sample: artifacts/render-samples/MsjSzz-Da_Rasterizer.png
deep_status: reviewed_visual_and_code
```

## 简介

一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。

## 视觉理解

截图是一组橙红色线框立方体和圆形叠在灰褐背景上，有远近、旋转和透明重叠关系。它看起来像在片元 shader 中手写了一个极简 3D 线框渲染器，而不是 raymarch 或三维引擎输出。

## 代码理解与教学拆解

### 当前代码阅读

函数名直接说明结构：`getRotMatrix`、`getPosMatrix` 做物体变换，`line` 和 `circle` 做屏幕空间平滑光栅化，`fragment` 负责把几何投影后的线段/圆形转换成像素颜色。`mix3` 处理颜色混合。

这类 shader 的学习价值在于“软件 rasterizer 思路”：在 fragment shader 中手动完成模型变换、投影、线段距离和抗锯齿，适合讲解 3D pipeline 的最小实现。

### 教学拆解建议

- 标签建议：软件光栅化、线段距离场、透视投影、instance 阵列、点线 primitive、渲染管线入门。
- 手册中应把它与 `Rasterizer - Object` 连续讲解：本条负责点线可视化，后者负责三角形填充和插值。
- 可补一张管线图，按 input assembly、vertex transform、perspective divide、screen-space distance rasterization 展开。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。

学习说明：

一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。

学习要点：
- 这篇是最小软件光栅化管线，不是 raymarch；它把 input assembly、vertex transform、perspective divide 和 screen-space primitive coverage 都写在片元 shader 里。
- `getRotMatrix/getPosMatrix` 构造模型与相机变换，cube instance 的 8 个顶点经过矩阵后再用 `1/z` 做透视投影。
- `line(uv,p0,p1,width)` 对每个像素求到线段最近点的距离，用距离场方式画 12 条立方体边。
- `circle` 把投影后的 8 个角点作为点 primitive 绘制，半径可随深度变化，用来展示 point/line primitive 的覆盖逻辑。
- 它没有 z-buffer、三角形填充、裁剪、背面剔除或透视正确插值，因此应作为进入完整 rasterizer 前的可视化预备课。

练习方向：
- 手写一个旋转矩阵和平移矩阵，把 8 个 cube 顶点从模型空间变到相机空间，并把变换前后坐标用颜色或小表格调试出来。这个练习用于建立 input assembly 与 vertex transform 的最小概念。
- 实现 `1/z` 透视投影，把 3D 顶点先画成屏幕点，不连接边。加入 near plane 检查和屏幕外判断，观察 z 接近 0 或在相机后方时投影会怎样崩坏。
- 写屏幕空间 segment distance，绘制 cube 的 12 条边，并分别用 `smoothstep`、`fwidth`、固定像素宽度做抗锯齿。对比这些方案在远近变化时的线宽稳定性。
- 加入随深度变化的点圆、透明叠加和实例颜色，观察没有 z-buffer 时前后线框如何相互穿插。这个阶段要刻意制造遮挡错误，让学习者理解深度缓存解决的是什么问题。
- 做一个简化 z sort 或 depth fade 实验：按实例粗略排序、按线段平均深度衰减或只做透明叠加。记录这些近似能改善哪些问题，又无法替代真正的 per-pixel z-buffer。
- 和真正三角形 rasterizer 对照，列出还缺 z-buffer、裁剪、三角形填充、重心坐标、属性插值和透视正确插值哪些环节。把本条定位成点线 primitive 的管线预备课，而不是完整软件渲染器。
- 做管线表：input cube vertices、instance transform、camera transform、perspective divide、screen primitive、coverage、blend 每一步都输出中间数据。软件光栅教学要像图形管线课，而不是只展示线框结果。
- 增加 near-plane 裁剪实验：让线段穿过相机近平面，比较不裁剪、丢弃整条线和线段裁剪三种结果。投影前裁剪是完整 rasterizer 必须面对的问题。
- 输出 line coverage 热力图：显示像素到线段最近点距离、投影参数 `t`、clamp 后最近点和最终 alpha。这样能把线段光栅化从“画线函数”拆成距离场计算。
- 做透明排序错误图库：两个线框盒前后穿插、实例旋转、深度相近三种情况下展示错误叠加。这个案例很适合说明为什么 z-buffer 和排序是实际渲染器核心。
- 前端学习页建议把它和 `Rasterizer - Object` 串成上下课：本篇点线 primitive，下一篇三角形填充和插值。

### 学习拆解与前端展示补充

- 推荐学习定位：这是最小软件光栅化的前置课，用来把 3D 管线拆成输入顶点、矩阵变换、透视除法、屏幕 primitive 覆盖和混合几个可见步骤。
- 核心教学对象：它渲染的是点和线，不是完整三角形；优势在于每一步都容易画出来，适合先建立 rasterizer 术语，再进入重心坐标和 z-buffer。
- 前端调试通道：建议提供“顶点点云 / 线段覆盖 / 深度衰减 / 透明叠加错误 / near-plane 崩坏”几个视图，帮助用户理解真实渲染器需要补哪些环节。
- 和相邻样本联动：应与 `Rasterizer - Object` 串成上下篇，本篇讲点线 primitive 和投影，下一篇讲三角形填充、插值和深度。
- 前端展示建议：做成“手写渲染管线拆解页”，预览旁显示 pipeline stepper，用户可以逐步打开顶点、边、圆点、透明混合和深度错误案例。

## 其他信息

### 可复用技巧

- 线段和圆可以用屏幕空间距离场实现平滑抗锯齿。
- 手写矩阵和投影有助于把传统 3D pipeline 拆成 shader 内部步骤。
- 透明线框适合调试排序、深度感和几何关系。
- 简单 rasterizer 可以作为教学工具，解释比效果更重要。

### 局限

- 它不是完整三角形 rasterizer，没有通用网格、深度缓存或裁剪。
- 视觉目标偏教学，艺术表现比较克制。
- 复杂模型需要大量额外数据结构，不适合直接扩展成完整引擎。

### 二次复查记录

这条应放在“最小软件渲染管线”章节，而不是普通 2D 线框章节。它把传统图形管线拆成非常可见的几步：先手写旋转和平移矩阵，再把 18 个 cube instance 的 8 个顶点变换到相机空间，随后用 `1/z` 完成透视投影，最后用屏幕空间 `line` 距离函数把 12 条边累加到当前像素。

它的独特价值在于“讲解用的可见性”。`line` 函数不是在画真实三角形，而是对每个片元求它到线段最近点的距离，并用反比和平方把距离变成柔和亮度；后半段的 `circle` pipeline 又把 8 个立方体角点作为投影圆来画，半径和深度相关。这样读者能直接看见顶点处理、primitive assembly、投影和片元覆盖之间的关系。

教学时要明确它和完整 rasterizer 的差异。这里没有 z-buffer、背面剔除、裁剪和透视正确属性插值，颜色也是按实例顶点深度和 `fragment` 函数做叠加，因此它更像“点线 primitive 的软件投影器”。正因为功能少，它适合作为进入 `Rasterizer - Object` 之前的预备案例。

### 质量审计记录

审计结论：这篇应归入 minimal software rasterizer / screen-space line distance / pipeline teaching precursor。它不是完整三角形 rasterizer，而是把 input assembly、顶点变换、透视投影和点线覆盖拆给读者看的入门样本。

教学手册中建议沿代码注释顺序讲：`getRotMatrix`、`getPosMatrix` 构造模型/相机变换；每个 cube instance 重建 8 个顶点，执行 `vec4(vert,1)*mat` 后用 `1/z` 做 perspective divide；12 条边通过 `line(uv,p0,p1,width)` 转成屏幕空间距离亮度；后半段再把 8 个角点作为圆 primitive，用 `circle` 画出随深度变化的点。`fragment` 用顶点深度和 sin 相位调色，形成透明线框叠加。

质量边界：源码未见明确许可证。这里没有 z-buffer、裁剪、背面剔除、三角形填充或透视正确插值；学习书中应把它放在 `Rasterizer - Object` 之前，作为点线 primitive 和软件管线术语的可视化预备课。
