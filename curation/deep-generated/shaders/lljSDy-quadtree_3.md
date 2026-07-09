# quadtree 3

```yaml
id: lljSDy
name: quadtree 3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/lljSDy
local_folder: assets/love-top-1000/000209-lljSDy-quadtree_3
render_sample: artifacts/render-samples/lljSDy-quadtree_3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝紫背景上的 quadtree 分割示意：黑色细线划出不同深度的矩形/方格，左侧有一个红色圆盘靠近这些分割区域。画面非常教学化，重点是空间细分结构，不是渲染材质。

## 代码理解

源码很短，主函数直接在屏幕空间模拟“跟随一个圆形对象的 quadtree 细分”。`P` 是随时间运动的圆心，`r` 是圆半径。循环最多 7 层：先检查当前局部坐标 `U` 是否靠近 cell 边界，靠近就把颜色压暗画出边线；再用 `length(P-.5)-r` 判断圆是否与当前 cell 相关，如果离得太远就停止继续细分。

如果需要进入子格，`step(.5,U)` 选择四个子象限，随后把 `U` 和 `P` 都映射到该子格的局部坐标，半径同步放大。每深入一层颜色 `o += .13`，因此越接近目标区域越偏热/亮。最后用圆心和像素相对距离画出对象本身。

## 重写简介

一个极短的 quadtree 可视化 shader。它把屏幕坐标和运动圆心一起递归映射到子象限，只在与圆相关的 cell 继续细分，从而显示一个圆形对象如何驱动四叉树局部细化。

## 可复用技巧

- 教学型空间数据结构可以直接在 fragment shader 里画“局部坐标递归”，不需要真实树节点数组。
- 同时变换像素坐标和对象坐标，是在 shader 中表达层级空间的关键。
- 用颜色深度表达递归层数，比只画边框更容易读出细分逻辑。

## 局限

- 这是 quadtree 概念可视化，不是可直接用于碰撞/渲染加速的数据结构实现。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应归入“空间数据结构可视化 / shader 中的层级坐标”。它没有真实 quadtree 节点数组，也不做存储或查询加速，而是用 fragment shader 的循环把像素坐标 `U` 和对象圆心 `P` 一起映射进当前子象限。每一层相当于进入一个新的局部坐标系，半径 `r` 同步放大，以保持对象与 cell 尺度一致。

核心判断有两个：`min(fU.x, fU.y) < 3*r/H` 用来画当前 cell 的边界；`length(P-.5)-r > .7` 用来判断当前 cell 是否已经远离运动圆，远离就停止继续细分。如果仍相关，就用 `step(.5,U)` 选择子象限，并对 `U/P` 做 `2*x - childId` 的局部化。这个过程很适合解释 quadtree 的“只细分相关区域”。

教学价值在于它把抽象数据结构变成可视化递归坐标变换。学习者不需要先实现 CPU 树结构，也能看懂对象如何驱动局部细化。之后再迁移到碰撞、LOD、tile culling 或稀疏纹理时，概念会更稳。

## 后续复查重点

- 标签建议：quadtree、空间细分、局部坐标递归、数据结构可视化、极短代码。
- 教学中应说明它是概念图，不是工程级 quadtree 数据结构。
- 可与 BVH、octree、mipmap/LOD、clipmap 放在“空间层级”章节。

## 质量审计记录

审计结论：这篇应归入 spatial hierarchy visualization / quadtree local-coordinate recursion / compact teaching shader。它不是工程级 quadtree 存储，而是用 fragment shader 循环画出对象驱动局部细分的概念图。

教学手册中建议讲“像素和对象一起进入子格”：`U` 是当前像素局部坐标，`P` 是运动圆心，`r` 是半径；每层先用 `min(U,1-U)` 画 cell 边界，再用 `length(P-.5)-r > .7` 判断当前 cell 是否远离对象。需要细分时，`step(.5,U)` 选子象限，`U = 2*U - fU`、`P = 2*P - fU` 同时映射到子格，`r *= 2` 保持尺度一致。

质量边界：源码未见明确许可证。学习书中应把它定位为数据结构概念可视化，不能当作实际碰撞、渲染加速或稀疏存储实现；后续可连接 BVH、octree、clipmap、mipmap 的空间层级思想。
