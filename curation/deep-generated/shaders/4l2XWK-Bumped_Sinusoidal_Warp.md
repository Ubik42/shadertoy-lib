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

