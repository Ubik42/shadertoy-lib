# Soft Shadow Variation

```yaml
id: lsKcDD
name: Soft Shadow Variation
author: iq
source_url: https://www.shadertoy.com/view/lsKcDD
local_folder: assets/love-top-1000/000232-lsKcDD-Soft_Shadow_Variation
render_sample: artifacts/render-samples/lsKcDD-Soft_Shadow_Variation.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一排深青色长方体立在浅色地面上，强光从后上方照来，投下很长的柔阴影。画面非常朴素，几何只服务于一个目的：观察不同软阴影估算在 box 与平面上的过渡质量。

## 代码理解

场景距离场只有 `sdPlane` 和重复排列的 `sdBox`。`castRay` 负责从相机命中盒子/平面，`calcNormal` 和 `calcAO` 做常规法线与环境遮蔽。重点函数是 `calcSoftshadow(ro, rd, mint, tmax, w, technique)`。

当 `technique==0` 时，它使用传统 raymarch 软阴影公式 `h/(w*t)`，只根据当前距离和光线步长估算遮挡。当 `technique==1` 时，它使用 Sebastian Aaltonen 的改进思路：根据前一步距离 `ph` 与当前距离 `h` 估计 ray 上更接近遮挡物的点，用三角关系得到 `y` 和 `d`，再用 `d/(w*max(0,t-y))` 更新阴影。`mainImage` 会按时间在两种 technique 之间切换，所以这是一个可视对照 demo。

## 重写简介

一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 `h/(w*t)` 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。

## 可复用技巧

- 算法 demo 场景应尽量简单，方便看出阴影误差而不是被材质干扰。
- 保存前一次 march 距离，可以用很低成本改进软阴影最接近点估计。
- 对照模式用时间切换，适合录制或肉眼比较。
- 重复 box 阵列能在一个画面中暴露多种距离/角度下的阴影表现。

## 局限

- 源码中没有看到明确许可声明。
- 这不是完整渲染作品，而是特定软阴影公式的实验台。
- 分类时应优先标为 raymarch soft-shadow technique / rendering algorithm demo。

## 二次复查记录

Soft Shadow Variation 是“raymarch 软阴影公式对照”的教学型 shader。它的视觉很克制，只有重复盒子和平面，因为目标不是展示复杂材质，而是让观察者直接看到软阴影边缘在不同算法下的差异。教学时应放在 rendering algorithm lab / SDF soft shadow，而不是场景作品分类。

传统方法 `technique==0` 使用经典 `h/(w*t)`：沿光线 march 时，`h` 是当前点到场景的距离，`t` 是从着色点走出的距离，`w` 控制光源宽度。这个估计便宜、稳定，但只看当前采样点，可能错过采样点之间更靠近遮挡物的情况，导致软影边缘不够准确。

改进方法 `technique==1` 保存上一段距离 `ph`，用当前 `h` 与上一点距离构成一个三角近似。`y=h*h/(2.0*ph)` 和 `d=sqrt(h*h-y*y)` 估算光线段上离遮挡物更近的位置，再用 `d/(w*max(0.0,t-y))` 更新阴影。这不是增加大量采样，而是用相邻两次 SDF 信息推断“最近接近点”，所以很适合在实时 raymarch 里学习算法性改良。

`mainImage` 按时间在两种 technique 之间切换，重复 box 阵列提供多个距离、角度和投影长度。这个 shader 的独特亮点是把一个很小的公式差异做成可观察实验：如果画面只看起来像“几个盒子”，就错过了它作为算法比较仪器的价值。

## 后续复查重点

- 教学书中和 IQ soft shadow、AO、penumbra 相关条目归并，形成 SDF 光照算法章节。
- 可补一张 `h/ph/y/d` 的几何示意，帮助理解三角改进。
- 前端标签建议补 raymarch-soft-shadow、algorithm-comparison、sebastian-aaltonen-shadow。
## 质量审计记录

审计结论：这篇应归入 SDF soft-shadow algorithm lab / formula comparison。画面里的盒子和平面只是测试夹具，真正教学对象是传统 `h/(w*t)` 软阴影估计与 Sebastian Aaltonen 三角最近点修正之间的差异。

教学手册中建议用一页公式图解释 `ph/h/y/d`：传统做法只用当前采样点到几何的距离 `h` 估算遮挡；改进做法保留上一段距离 `ph`，用 `y=h*h/(2*ph)` 和 `d=sqrt(h*h-y*y)` 推断光线上更接近遮挡体的位置，再更新 `d/(w*max(0,t-y))`。`mainImage` 每两秒切换 technique，重复 box 阵列用来暴露长阴影边缘误差。

质量边界：源码未见明确许可证，说明里引用 IQ 传统软阴影文章和 Claybook/GDC18 资料。它应作为算法阅读案例，不适合按“方块场景”或“极简建筑”归类。
