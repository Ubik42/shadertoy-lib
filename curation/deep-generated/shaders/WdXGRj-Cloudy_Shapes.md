# Cloudy Shapes

```yaml
id: WdXGRj
name: Cloudy Shapes
author: kaneta
source_url: https://www.shadertoy.com/view/WdXGRj
local_folder: assets/love-top-1000/000217-WdXGRj-Cloudy_Shapes
render_sample: artifacts/render-samples/WdXGRj-Cloudy_Shapes.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝天中的一圈厚云，像被雕成环状的柔软体积。画面简单直接，边缘有体积噪声的毛糙，内部有蓝色环境光和黄白色太阳光。

## 代码理解

这是单 pass 体积 raymarch。开头实现 hash/noise/fbm，并注明 volume raycasting 参考 XT95、体积 march 参考 Shaderbits。`map` 把 fbm 密度和几个形状场混合：椭球、竖向体、torus，以及多个移动球体用 `smin` 平滑合并。`stepUp` 按时间在这些形状之间切换，所以云会从一种体积形态 morph 到另一种。

`cloudMarch` 固定走 `MAX_STEPS 48`，每步采样 density；命中密度后沿 light 方向再走 `SHADOW_STEPS 8` 估算遮光。颜色累积用 `sum.a` 作为剩余透射率，太阳光偏暖，来自上方的二次采样偏蓝。主函数设置绕场相机、jitter 起点、天空渐变和 sun dot。

## 重写简介

一个程序化体积云形态实验。它用 fbm 密度塑造球、竖向体、环和多 blob 混合体，并在体积 raymarch 中加入简化光照/阴影，让云团在蓝天中呈现可动画变形的厚度。

## 可复用技巧

- 体积云的 `map` 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。
- jitter 起点能减少固定步长的层状纹理。
- `sum.a` 作为剩余透射率，是前向体积累积的清晰写法。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 画面依赖动画切换形态，静帧只展示其中一种云形。
