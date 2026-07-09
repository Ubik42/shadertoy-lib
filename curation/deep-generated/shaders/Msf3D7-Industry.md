# Industry

```yaml
id: Msf3D7
name: Industry
author: srtuss
source_url: https://www.shadertoy.com/view/Msf3D7
local_folder: assets/love-top-1000/000133-Msf3D7-Industry
thumbnail: assets/love-top-1000/000133-Msf3D7-Industry/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_industrial_voronoi
draft_source: curation/generated/shaders/Msf3D7-Industry.md
```

## 视觉判断

画面是黑白机械工厂剪影：多层横向结构、齿轮、风扇、小车和格栅以视差方式滚动，中央有高亮区域，整体像 2D 工业机械装置或抽象自动化生产线。

原始标签包括：2d, voronoi, mechanic, technology。原始描述是 Beeing creative in 2D。

## 代码理解

这是单 Image pass 的程序 2D 机械场景。`hash()` 和 `voronoi()` 用来给每一层、每一段结构生成伪随机布局。`fan()`、`gear()`、`car()` 都是纯 2D 距离/step 形状函数，输出二值遮罩。

`layerA()` 主要生成风扇、支架和 Voronoi 结构；`layerB()` 生成小车、齿轮和更多横向机械层。`mechstep()` 用带衰减振荡的函数模拟低通滤波/机械弹跳，让某些齿轮旋转或小车运动有机械顿挫感。`mainImage()` 把坐标随时间向上推进，用 5 层循环叠加不同 z 值的 `layerA/layerB`，通过 `mix()` 和指数权重形成灰度深浅与视差。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个纯程序 2D 工业场景。它用 hash/Voronoi 安排机械层，用齿轮、风扇、小车等距离函数生成剪影，再通过多层视差和时间推进做出复杂机器持续运转的感觉。

## 可复用技巧

- 复杂 2D 场景可以由许多小型 shape 函数组成，不一定需要贴图。
- `hash(floor(row))` 适合让每条机械层有稳定但不同的配置。
- 带阻尼振荡的 `mechstep()` 可以模拟机械启动、回弹和顿挫。
- 多层 z/parallax 叠加能让黑白剪影场景显得很丰富。

## 局限

- 视觉是二值/灰度剪影，没有材质、光照或真实遮挡。
- 结构由随机规则生成，具体机械语义不可控。
- 代码里有一些预留变量和注释掉的 quake 逻辑，后续整理可再瘦身。

## 二次复查记录

这个条目应归到“2D 程序场景生成”，而不是机械仿真。它看起来像复杂工厂，但每个元素都是平面 shape 函数：风扇、齿轮、小车、支架、Voronoi 结构，再通过多层 z/parallax 叠加形成机器空间感。

学习价值在于“复杂背景如何由小符号库堆出来”。`fan/gear/car/layerA/layerB` 都是很小的函数，单独看并不复杂；真正的丰富度来自 hash 控制的层配置、时间推进和 5 层叠加。手册里可以把它作为做 UI 背景、机械剪影、生成式版头的案例，而不是追求真实工厂结构。

`mechstep()` 是独特亮点。它用阻尼振荡感替代匀速插值，让小车/齿轮动作带有机械顿挫。这个函数可以从本例抽出来放进“运动曲线”小节，说明程序动画的机械感很多时候来自时间函数，而不只是形状本身。

## 后续复查重点

- 把 `fan/gear/car/layerA/layerB` 拆成 2D 程序图标库示例。
- 做一张“5 层视差分解图”，帮助理解最终复杂画面的来源。
- 与 UI/2D generative 条目交叉引用，标注它适合机械背景而不是物理模拟。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Msf3D7-Industry.md`
- Local folder: `assets/love-top-1000/000133-Msf3D7-Industry`
- Thumbnail: `assets/love-top-1000/000133-Msf3D7-Industry/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D 程序工业剪影和多层视差场景案例，源码没有明确统一许可证。它应放在 composition.style-illustration / procedural industrial silhouette 节点，而不是机械仿真或 3D 材质。

教学拆解应按符号库和层级组织讲：`fan/gear/car` 等小型 shape 函数提供机械符号，`layerA/layerB` 用 hash/Voronoi 组合风扇、齿轮、小车和支架，`mainImage` 以 5 层 z/parallax 叠加出机器空间。`mechstep` 用阻尼振荡替代匀速运动，是机械顿挫感的关键时间函数。

质量边界：画面是二值/灰度剪影，没有真实材质、遮挡和可控机械语义。手册中应把它作为“复杂 2D 背景由小符号库和视差堆叠生成”的案例，并可单独抽出 `mechstep` 到运动曲线小节。
