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

## 二次复查记录

Spiraled Layers 是“参数螺旋截面 + 坐标限制重复 + SDF 厚度扩展”的抽象几何样本。它看起来像一排卷纸或层状地貌，但机制不是 mesh 复制，而是在 `map` 里把二维截面反复折叠到局部单元，再用 `ext` 给截面加宽度和高度，最后 raymarch 出完整空间厚度。教学时应放在 procedural SDF modeling 的“可展开曲线/卷曲结构”小节。

`spiral(vec2 p, float t, float m, float scale, float size, float expand)` 是核心。它先根据时间 `t` 平移和旋转局部坐标，然后转成极坐标 `(theta, radius)`；`p.y += theta*scale*0.5` 把半径和角度耦合成阿基米德式卷曲；`lim(p.y,m,0,floor(t))` 把多圈层片限制到当前展开范围。后面又计算正在移动的外圈段和未卷起的直线段，让“卷起来”和“还在展开”的部分能共存。

`map` 里有三组 spiral，分别错开 `ltime/3`，形成交错的层片节奏。`idlim/idlim2/lim/lim2` 不只重复坐标，还保留重复单元 id，用来让不同 z lane 和 y stack 的时间相位不同；`diplane` 结合全局 `rdg` 做重复边界的 artifact removal，这是这类重复 SDF 场景里很实际的处理。`d.y` 保存未交界版本的距离，后面 AO 和 shadow 会用它减少边界错误。

渲染层比较朴素，但适合教学：200 步 raymarch、中心差分法线、单方向阴影、两次 AO 采样、法线调色和 pastel 背景。它的亮点不是材质，而是参数化几何本身。源码头部没有明确许可证，公开复用前需要确认；作为学习资料可重点拆 `spiral` 和重复限制函数。

## 后续复查重点

- 教学书中补一个 spiral SDF 参数表：size、scale、m、expand、ltime、lane width。
- 和 polar modeling、repetition/id、artifact removal 三个知识点交叉引用。
- 前端标签建议补 spiral-sdf、repetition-with-id、abstract-layered-geometry。

## 质量审计记录

审计结论：这篇应归入参数化 SDF 建模 / 螺旋层片重复结构。截图里的卷纸状阵列不是 mesh 实例，而是 `spiral` 二维截面经重复限制、厚度扩展和 raymarch 得到的抽象几何场。

教学重点是 `spiral` 与重复函数的组合：局部坐标先旋转和平移，再转成 `(theta, radius)`，通过 `p.y += theta*scale*0.5` 把直线层片卷成阿基米德式螺旋；`lim/idlim/lim2/idlim2` 负责把 lane、stack 和时间相位限制到局部，同时保留 id 参与错相；`ext` 给截面加 3D 厚度，`diplane` 与全局 `rdg` 用于重复边界 artifact removal。这个样本很适合讲“重复 SDF 不是只有 mod，还要处理边界和单元身份”。

质量边界：源码没有清晰许可证字段，公开复用前要确认授权；形体高度依赖 raymarch，不是可直接导出的网格。教学书中应给出 spiral 参数表，把 size、scale、expand、ltime、lane width、stack 的作用拆开。
