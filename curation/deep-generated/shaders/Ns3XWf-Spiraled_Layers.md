# Spiraled Layers

```yaml
id: Ns3XWf
name: Spiraled Layers
author: Tater
source_url: https://www.shadertoy.com/view/Ns3XWf
local_folder: assets/love-top-1000/000250-Ns3XWf-Spiraled_Layers
render_sample: artifacts/render-samples/Ns3XWf-Spiraled_Layers.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉紫天空下的浅绿色平台，上面排列着许多卷起的螺旋层片/纸卷状结构。形体是 3D raymarch 出来的，颜色柔和，几何重复但每个卷曲都有空间厚度。

## 代码理解

`spiral(p, t, m, scale, size, expand)` 是核心形状函数：它在二维截面中把直线层片逐渐卷成螺旋，并通过参数控制大小、展开程度和重复。`lim`、`idlim`、`lim2` 等函数负责限制和重复坐标，让多个卷层排布在场景中，同时保留 cell id 用于变化。

`map` 组合平台与多组 spiral SDF，返回距离和材质信息。`render` 做 raymarch、法线估计、柔和调色和简单光照；相机可由鼠标控制。作者说明提到用射线交点规避重复结构中的 artifact，这也解释了为什么几何重复但画面没有明显破面。

## 重写简介

一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。

## 可复用技巧

- 复杂重复物体可以先写单个截面 SDF，再用限制/重复函数阵列化。
- 保留重复单元 id，后续可用于颜色、相位或尺寸变化。
- 对螺旋这类卷曲结构，参数化展开程度比静态建模更灵活。
- 柔和配色能降低重复几何带来的视觉疲劳。

## 局限

- 形体依赖 raymarch，直接转成传统 mesh 需要重新建模。
- 当前说明没有完整拆解每个参数的语义，后续可单独补一篇 spiral SDF 文档。
- 画面偏抽象地貌/装置，不是物理真实材料模拟。
