# Undulating Urchin

```yaml
id: 332XWd
name: Undulating Urchin
author: ChunderFPV
source_url: https://www.shadertoy.com/view/332XWd
local_folder: assets/love-top-1000/000264-332XWd-Undulating_Urchin
render_sample: artifacts/render-samples/332XWd-Undulating_Urchin.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一颗极其鲜艳的发光海胆或管状花冠。中央是黄橙绿色核心，向外铺开大量蓝紫青色刺状管束，每根刺末端有亮点，整体呈旋涡排列，像海洋生物、分形烟花和霓虹装置的混合体。

## 代码理解

核心 `map(vec3 u, float v)` 把 `u.xy` 转成极坐标：角度和半径成为管束排列的基础。循环中按半径层 `y` 进行量化，给每层加入随时间变化的角向偏移和 `z` 波，再用 `max(length(p.xy), -p.z - z*A)` 这类距离构造许多沿径向/螺旋排列的管状刺。

`mainImage` 从远处相机发射射线，用户鼠标控制视角；raymarch 命中后根据迭代距离、法线或局部参数着色。颜色宏 `H(a)` 用余弦相位生成彩虹 hue，配合强高光和阴影，让几何像发光的有机刺阵。它不是真实海胆模型，而是极坐标管束分形。

## 重写简介

一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。

## 可复用技巧

- 极坐标变换非常适合做放射状刺、花瓣、海胆和烟花结构。
- 半径层量化加角向旋转，可以制造螺旋排列而不需要实例数组。
- 余弦调色宏适合给周期结构快速生成连续彩虹色。
- 鼠标视角对高密度径向图案很有价值，可以检查中心和边缘结构。

## 局限

- 作品是抽象有机形态，不是生物学准确的海胆。
- 高饱和颜色和密集高光容易在截图中压缩细节。
- 几何控制来自少数宏和硬编码参数，局部编辑能力有限。

## 二次复查记录

Undulating Urchin 是“极坐标层状管束”生成有机形体的紧凑样本。它看起来像海胆、烟花或发光花冠，但机制上是把空间转成角度和半径后，按半径层生成一圈圈动态管状结构。教学时应放在 radial/polar modeling，而不是自然生物复刻。

`map` 先把 `u.xy` 转为 `(angle, radius)`，然后循环 5 层。每层把半径量化到 `y`，让角度乘以 `y` 后再按 `2pi` 取整回局部扇区；`z = cos(y*t*TAU)*.5+.5` 控制每一层沿 z 的波动和管束长短。`max(length(p.xy), -p.z-z*A)` 形成向外伸出的管状/刺状距离。

主 raymarch 里还有一个重要变形：根据半径 `r` 算 `z = abs(1-r*r)`，在球边缘附近缩小步长并做 spherize，让平面极坐标图案包到近球形表面上。颜色 `H(a)` 是余弦相位 hue，随层、z 和时间变化；同时在 marching 循环里累积 `exp(s/-.05)`，让刺边缘更柔软。

复用时可把它看成一类“二维极坐标图案 -> 球面/体积有机物”的模板。若要更可控，应把层数、角向重复、波幅、颜色相位和球面映射拆成参数，而不是只调宏 `A` 和时间。

## 后续复查重点

- 教学书中和 Phyllotaxes、Biological Particles、Magic Particles 对照，整理 radial organic pattern。
- 可补“polar layer quantization”示意，说明半径层如何变成刺阵。
- 前端标签建议增加 polar-tubes、radial-organic、cosine-palette。

## 质量审计记录

审计结论：这篇应归入极坐标层状建模/有机径向管束。截图像海胆或发光花冠，但源码核心是 `map` 把 `u.xy` 转为角度和半径后，按半径层量化、旋转和 z 波生成大量管状刺。

教学手册中可用它讲“二维极坐标图案如何包成三维有机体”：半径层决定刺阵行列，角向重复和时间偏移给出螺旋，raymarch 中的 spherize 把平面径向结构压到球面附近，`H(a)` 余弦调色和 tip glow 负责霓虹生命感。cubemap 是背景/反光辅助，不是模型资源。

质量边界：它不是真实海胆生物建模，局部可控性有限。若要工程化，建议把层数、角向重复、波幅、球面映射、颜色相位和鼠标视角拆成参数。
