# electron

```yaml
id: MslGRn
name: electron
author: gopher
source_url: https://www.shadertoy.com/view/MslGRn
local_folder: assets/love-top-1000/000200-MslGRn-electron
render_sample: artifacts/render-samples/MslGRn-electron.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是在黑底中发光的蓝青色能量球，中心偏蓝，外层有大量细碎粒子和电弧状丝线，像电子云、等离子团或微观粒子轨道。它没有实体表面，视觉完全来自球体内部的体积采样和噪声密度累积。

## 代码理解

这是单 pass 体积效果。代码先用 `intersectSphere` 求相机射线与半径 0.5 球体的进入/离开距离，然后沿球内走 `SLICES` 次采样。每个采样点用到中心距离算一个球形 falloff `s`，再叠三层 fbm：每层把 `fbm(5.0*curpos*b + time/b)` 映射到接近奇异的 `1/abs(...)` 形式，制造细亮丝状密度。

颜色由 `gradient(s)` 决定，中心偏蓝，外缘偏青绿；采样结果直接累加到 `col.rgb`，没有透明排序或吸收模型，所以画面更像 additive particle cloud。鼠标 x 旋转相机，鼠标 y 控制缩放。

## 重写简介

一个球体内的电子云/等离子体体积效果。它先计算射线穿过球体的区间，再在球内分层采样 fbm 密度，用距离中心的 falloff 决定蓝到青的颜色梯度，累加出发光、丝状、粒子化的能量团。

## 可复用技巧

- 简单球体体积可以先做解析球相交，只在球内采样，避免全屏无效 marching。
- `1/abs(noise)` 类密度能快速生成电弧、等离子丝和高能粒子云。
- 用球心距离驱动颜色梯度，比固定颜色更容易表现中心和外壳层次。

## 局限

- 不是物理电子轨道模拟，而是视觉化噪声体积。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
