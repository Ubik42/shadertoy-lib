# Bumped Sinusoidal Warp

```yaml
id: 4l2XWK
name: Bumped Sinusoidal Warp
author: Shane
source_url: https://www.shadertoy.com/view/4l2XWK
local_folder: assets/love-top-1000/000261-4l2XWK-Bumped_Sinusoidal_Warp
render_sample: artifacts/render-samples/4l2XWK-Bumped_Sinusoidal_Warp.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张金属/岩石般的浮雕表面，灰银色基底上有金色和蓝色高光，表面被正弦流形挤压成凹槽、褶皱和圆滑凸起。它看起来像实际三维凹凸，但本质是平面 bump mapping。

## 代码理解

`W(vec2 p)` 是核心 warp：坐标先放大，然后三轮叠加 `cos(p.yx*3...)` 和 `sin(p.yx...)` 的反馈扰动，每轮再乘以 1.3，最后加一点 jitter 并映射到 `[-1,1]`。`bumpFunc` 直接返回 `length(W(p))*.7071`，把二维 warp 的长度当作高度场。

主渲染不是 raymarch 复杂几何，而是对一个平面求交后，根据 `bumpFunc` 的局部差分生成法线，做点光源、specular、Fresnel、反射色和纹理调制。画面中真实的凹凸感主要来自法线扰动和高光，而不是改变几何轮廓。

## 重写简介

一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。

## 可复用技巧

- 多轮 `p += sin/cos(p.yx)` 能快速生成流动褶皱。
- 高度场不一定要存纹理，可以从 warp 函数实时计算。
- bump mapping 加强高光后，可以让平面看起来像真实雕刻表面。
- 少量 jitter 可减轻高频区域的规则锯齿。

## 局限

- 轮廓仍是平面，近边缘或大视差下不会有真实几何遮挡。
- 材质观感高度依赖光照方向和高光参数。
- 结构是抽象 warp，不对应可控物体形状。

## 二次复查记录

Bumped Sinusoidal Warp 是“程序高度场 + 差分法线”的清晰样本。截图有金属浮雕和湿润凹槽感，但源码没有真正移动几何，也没有 raymarch 体积；所有深度错觉都来自 `bumpFunc` 的高度差、法线扰动、点光源和高光。这一点适合放在 bump mapping 入门之后，用来说明“平面如何靠法线变成可感知的表面”。

`W(vec2 p)` 是视觉纹理的根。它先把坐标放大，再用三轮 `cos(p.yx*3.0...)` 与 `sin(p.yx...)` 做反馈式坐标扰动，每轮乘以 1.3，最后用 `mod(p, 2.0)-1.0` 折回局部单元。`bumpFunc` 只取 `length(W(p))*.7071`，这会把二维 warp 的距离场变成 0 到 1 的高度场，因此沟槽并不是建模出来的，而是函数值的梯度被解释成表面坡度。

法线构造是教学重点：主程序对当前点、x 偏移点、y 偏移点各采样一次高度，然后用 `(fx-f)/eps.x` 和 `(fy-f)/eps.x` 得到局部梯度，再把 `vec3(fx, fy, 0)*bumpFactor` 加到平面法线 `vec3(0,0,-1)` 上。后面的 diffuse、specular、attenuation、伪环境反射都在强化这个扰动法线。它展示了一个很实用的结论：如果高度函数连续且高光够明确，即使没有真实位移，观众也会读出凹凸、湿润和金属感。

复用时应把它看成“程序纹理 bump 材质模板”，而不是空间变形模板。能复用的是 warp 函数、差分法线、纹理坐标轻微偏移和 crevice darkening；不能直接提供物体轮廓、遮挡、投影或大视角下的视差。若要升级成真实表面，需要结合 parallax occlusion mapping、heightfield raymarch 或实际网格位移。

## 后续复查重点

- 教学书中和普通 normal map、parallax mapping、SDF displacement 分开讲，避免把视觉凹凸误归为真实几何。
- 可补一张“高度函数采样 -> 梯度 -> 法线 -> 高光”的小示意。
- 前端标签建议补 procedural-bump、sinusoidal-warp、finite-difference-normal。

## 质量审计记录

审计结论：这篇应归入程序高度场 bump mapping，而不是几何变形或真实位移。截图的金属褶皱、凹槽和湿润高光来自二维高度函数的差分法线，画面轮廓仍是一个平面。

教学重点应落在 `W(vec2 p)` 和 `bumpFunc` 的关系上：三轮 sin/cos 坐标反馈产生连续 warp，`length(W(p))*.7071` 把它转成高度；随后用当前点、x 偏移点、y 偏移点做有限差分，得到局部梯度并扰动 `vec3(0,0,-1)` 平面法线。这个样本特别适合解释“法线、高光、环境反射如何让没有位移的平面读起来像浮雕”。

质量边界：输入 texture 只提供颜色/细节，核心凹凸由程序函数给出。教学书中要把它和 normal map、parallax mapping、heightfield raymarch 分开排布：它是成本最低、视差最弱的一档，但对于材质表面学习非常清晰。
