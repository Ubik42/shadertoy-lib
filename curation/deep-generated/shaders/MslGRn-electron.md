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

## 二次复查记录

这条应归入“解析包围体内的加性体积采样”。它没有用 SDF 找表面，而是先对相机 ray 与半径 0.5 的球做解析相交，得到 `tmin/tmax` 后只在球体区间内走 `SLICES=50` 次采样。这个结构很适合教学能量球、星云团、魔法核心等效果：用简单包围体限制采样范围，把成本集中在有效体积里。

密度的核心是奇异化噪声。每层 `fbm` 被映射到 `1/abs((fbm*2-1)/a)`，噪声接近 0 的地方会变成很亮的丝线，三层频率/振幅递变后形成电弧和粒子云。`s=(0.5-length(curpos))*2` 再平方，作为球心到外壳的衰减，让外层稀薄、内层更亮。

颜色不是基于光照，而是 `gradient(s)` 的径向梯度叠加；最终 `col.rgb += gradient(s)*max(d*s,0)` 是纯加性累积，没有吸收和 alpha 合成。因此它应被讲成“视觉化等离子体体积”，不要误写成真实电子云或物理散射。

## 后续复查重点

- 标签建议：解析球相交、加性体积、电子云、等离子丝、奇异噪声、鼠标旋转缩放。
- 教学中应强调包围体裁剪采样区间的价值。
- 可与 Ball Of Fire、Cloudy Shapes、星云体积效果对比不同体积累积方式。

## 质量审计记录

审计结论：这篇应归入 analytic bounded additive volume / singular fbm plasma strands / energy-orb visual effect。它不是电子物理模拟，而是在解析球体内部采样奇异化噪声，做出蓝青等离子体团。

教学手册中建议先讲包围体优化：`intersectSphere` 求相机射线与半径 0.5 球的 `tmin/tmax`，循环只在球体区间内走 `SLICES=50` 次；每个采样点用 `s=(0.5-length(curpos))*2` 的平方作为径向 falloff。密度部分三层循环把 `fbm(5.0*curpos*b + time/b)` 映射成 `1/abs(...)`，噪声接近零的位置形成极亮丝线；颜色用 `gradient(s)` 从中心蓝到外层青绿，最后直接 `col.rgb += gradient(s)*max(d*s,0)` 加性累积。

质量边界：源码未见明确许可证。它没有吸收、阴影、相函数或 alpha 排序，只是视觉化 additive volume；学习书中应把它和 Ball Of Fire、星云、Cloudy Shapes 放在“体积累积方式对比”里，而不是物理散射章节。
