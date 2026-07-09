# sincos 3d

```yaml
id: XfXGz4
name: sincos 3d
author: ChunderFPV
source_url: https://www.shadertoy.com/view/XfXGz4
local_folder: assets/love-top-1000/000216-XfXGz4-sincos_3d
render_sample: artifacts/render-samples/XfXGz4-sincos_3d.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑紫背景上的霓虹正弦/余弦轨迹，青色和粉色发光线在空间中交叉，端点用亮球强调。它像一个把数学曲线做成 3D 霓虹管的小型 raymarch demo。

## 代码理解

代码很短，主要靠三个宏。`A(v)` 根据鼠标或时间构造旋转矩阵，`W(v)` 计算当前点到 sine/cosine 空间曲线的距离，`P(v)` 计算端点球。主循环最多 raymarch 50 步，把相机点变换到旋转后的空间，使用 `min(max(p.x+lt, W(sin)), P(sin))` 和同样的 cos 距离场合成两条曲线。

颜色来自 march 距离和两条曲线的距离 `k`，把蓝/粉通道交错相加，形成发光轮廓。它没有复杂照明，价值在“用三角函数直接写曲线距离场”的简洁表达。

## 重写简介

一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。

## 可复用技巧

- 参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。
- 宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。
- 对数学可视化类 shader，保留公式比保留风格标签更重要。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 视觉依赖动画和鼠标旋转，静帧只能看到一个角度。

## 二次复查记录

这条适合放进“函数曲线到距离场”的教学小节。它不是建模出管线再渲染，而是直接把 `sin` 和 `cos` 参数曲线写成距离估计：给定当前空间点 `p`，用 `p.x` 当曲线参数，比较 `p.yz` 与 `sin/cos` 在相位偏移后的值，从而得到到曲线管的距离。端点球 `P(v)` 则补上曲线末端的视觉锚点。

源码的压缩宏很短，但层次清楚：`A` 是鼠标/时间驱动的旋转，`W` 是波形管距离，`P` 是端点球。`max(p.x + lt, W(...))` 相当于用半空间裁掉曲线一端，再和端点球取 `min`，让霓虹管有明确终点。颜色不走光照模型，而是利用 march 距离、局部距离 `k` 和通道置换形成青粉发光。

教学上它的价值在“数学函数可视化不必先离散成 mesh”。理解这条后，后续可以扩展到螺旋线、Lissajous 曲线、Bezier 近似管线、示波器/音频曲线等。它应作为轻量曲线 SDF 的例子，而不是归入通用 raymarch 场景。

## 后续复查重点

- 标签建议：参数曲线、函数可视化、曲线 SDF、霓虹发光、鼠标旋转、极简 raymarch。
- 教学练习：把 `sin/cos` 换成 Lissajous 或音频函数，观察距离场结构是否仍稳定。
- 需要说明：这里没有真实 bloom，发光来自颜色函数和高对比距离叠加。

## 质量审计记录

审计结论：这篇应归入 parametric curve distance field / mathematical visualization / compact raymarch。它不是通用 SDF 场景，而是把 sine/cosine 函数曲线直接变成 3D 管线距离场。

教学手册中建议围绕 `W(v)` 讲“函数到空间距离”的转换：`p.x` 被当作曲线参数，`p.yz` 与 `v(p.x + phase + t)` 的差决定到曲线的距离，减去 `lt` 得到霓虹管厚度；`max(p.x+lt, W(...))` 裁出曲线端点，`P(v)` 再补端点球。`A(v)` 只负责鼠标/时间旋转，50 步 march 负责找最近表面，颜色用距离和通道置换伪造青粉发光。

质量边界：源码未见明确许可证。教学价值在极简公式结构，不在物理发光或完整几何建模；学习书中应把它放在 2D/3D 数学曲线可视化，而不是材质或大型场景章节。
