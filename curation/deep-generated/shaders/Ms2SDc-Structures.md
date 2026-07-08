# Structures

```yaml
id: Ms2SDc
name: Structures
author: rez
source_url: https://www.shadertoy.com/view/Ms2SDc
local_folder: assets/love-top-1000/000167-Ms2SDc-Structures
render_sample: artifacts/render-samples/Ms2SDc-Structures.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一段橙褐色的有机建筑通道，中心有暗洞，周围结构呈重复蜂窝和岩洞混合感。画面没有复杂材质，靠距离场形状、法线色和雾化暗部形成空间深度。

## 代码理解

单 Image pass，代码很短，核心集中在 `scene1`。它先加入 ground plane，再用 `mod(p,2)-1` 形成重复单元。`t1` 是主结构体，来自重复点到中心的长度并叠加 `cos/sin` 扰动；`t3` 做切片或隔板；`t5` 是重复球状 lattice；`bubble`、`hole`、`tube` 分别控制鼓包、孔洞和管状边界。

最终距离返回式是多个 `min/max` 的组合：用 `min` 取并集，用 `max` 做扣洞和裁切，再叠加 tube 约束。这样少量标量项就能产生像洞穴、管道和重复结构混合的空间。

相机随 `iTime*.5` 前进并旋转。raymarch 最多 96 步，步长用 `k*.5` 缩放；命中后用邻域采样估算法线，颜色主要来自法线方向和距离参数，形成低成本的橙色结构可视化。

## 重写简介

一个极简 SDF 结构实验。它用重复坐标、球状 lattice、扣洞和管状约束，在很短代码里生成有机建筑通道。

## 可复用技巧

- `mod(p, cell)-cell/2` 是快速生成重复空间结构的基础，适合洞穴、晶格、管廊。
- 用 `min/max` 组合正负距离可以快速表达布尔并集、交集和差集。
- 对学习阶段来说，这类短 shader 很适合拆解 SDF 布尔表达式和视觉结果的对应关系。

## 局限

- 材质和光照非常简化，视觉辨识主要依赖形体轮廓。
- 布尔表达式压缩较狠，可读性需要通过逐项可视化才能完全掌握。

## 二次复查记录

这条应放进“SDF 布尔雕刻与重复空间结构”章节。它的教学价值不在完整材质，而在说明一个很短的 `scene1` 如何用 `mod` 重复空间、用长度场生成球状/管状基本形，再靠 `min/max` 组合出类似建筑、洞穴和晶格混合的结构。

`bubble`、`hole`、`tube` 不应理解成三套独立物体，而是三个约束项：`bubble` 改变重复单元的鼓包尺度，`hole` 从结构里扣出穿孔，`tube` 进一步把空间收束到管道边界。最终返回式把 `-t1`、`-hole`、`ground+bubble`、`t3+t5` 等项交错组合，适合在手册里逐项开关讲解 SDF 布尔表达式如何变成视觉拓扑。

渲染侧非常克制：raymarch 命中后只做有限差分法线和法线方向配色，雾化/暗部负责空间感。因此它可以作为“先把形体看懂，再谈材质”的练习，不适合作为真实洞穴或建筑材质案例。

## 后续复查重点

- 标签建议：SDF 布尔、空间重复、管状约束、蜂窝结构、法线配色、极简 raymarch。
- 手册中建议画出 `mod repeat -> bubble/hole/tube -> min/max composition -> normal color` 的链路。
- 前端备注可提示“适合逐项可视化”，否则压缩的返回式对学习者不直观。
