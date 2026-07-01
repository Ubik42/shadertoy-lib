# Singularity [381]

```yaml
id: 3csSWB
name: Singularity [381]
author: Xor
source_url: https://www.shadertoy.com/view/3csSWB
local_folder: assets/love-top-1000/000370-3csSWB-Singularity_381_
render_sample: artifacts/render-samples/3csSWB-Singularity_381_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑洞风格图像：中心有近黑色圆核，周围有红橙与青白色的旋转亮带，左下和右上形成类似引力透镜/吸积盘的弧线。画面强烈依赖色彩和坐标扭曲，而非几何场景。

## 代码理解

单 Image pass，属于 code-golf 公式 shader。代码把屏幕坐标中心化后，用一个对角向量和 `dot(b,b)` 构造透视/引力式扭曲，再用 `log(a)`、时间和旋转矩阵把坐标变成螺旋空间。

循环 9 次对 `v` 做正弦扰动并累计 `w`，相当于生成一组旋转波纹。最终颜色用指数嵌套表达：`c.x` 控制红蓝梯度，`w` 控制波纹明暗，吸积盘半径项强化亮环，`1.0 / a` 让中心变暗，`abs(length(p)-0.7)` 生成外圈 rim highlight。它是数学视觉近似，不做真实广义相对论光线追踪。

## 重写简介

一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。

## 可复用技巧

- 对数半径 + 时间旋转很适合做吸积盘、旋涡和能量环。
- 多次正弦扰动可在很少代码里制造复杂波纹。
- 指数形式的色彩映射能让亮区迅速聚焦，适合 code-golf 发光效果。

## 局限

- 不是物理黑洞模拟，也没有真实光线弯曲积分。
- 代码高度压缩，可读性和可控性低。
- 适合当“公式灵感”学习，不适合作为可维护场景框架。

