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

