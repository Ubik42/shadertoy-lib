# Twisted Columns

```yaml
id: Xl2GRc
name: Twisted Columns
author: iq
source_url: https://www.shadertoy.com/view/Xl2GRc
local_folder: assets/love-top-1000/000195-Xl2GRc-Twisted_Columns
render_sample: artifacts/render-samples/Xl2GRc-Twisted_Columns.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是强烈的二维扭曲图案：多条彩色纹理带围绕中心旋转，像被拧成漩涡的柱阵或复古 tunnel 效果。黑色分隔线和重复小纹理让它有 90 年代 demo effect 的味道，而不是三维真实柱子。

## 代码理解

代码只有一个 image pass，核心函数 `segment` 把屏幕空间拆成多段柱状/环状区域，然后对采样坐标做旋转、扭曲、抗锯齿和 motion blur。原描述提到基于 Ring Twister，且可以取消注释看 columns，说明它本质是 2D texture coordinate warp。

这个 shader 的价值在于“低成本复古扭曲”：用少量几何分段和纹理采样就能得到厚重的旋涡柱面，不需要 raymarch 或真实圆柱建模。

## 重写简介

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

## 可复用技巧

- 屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。
- 对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。
- 抗锯齿和 motion blur 能让简单 2D trick 看起来更高级。
- 纹理图案的方向性会显著增强扭转感。

## 局限

- 效果强依赖输入纹理，换图后风格会明显变化。
- 不是物理柱体，无法提供真实遮挡或空间导航。
- 视觉目标很单一，更适合作为 postprocess/retro trick 模块。
