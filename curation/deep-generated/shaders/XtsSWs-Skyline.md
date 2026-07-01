# Skyline

```yaml
id: XtsSWs
name: Skyline
author: otaviogood
source_url: https://www.shadertoy.com/view/XtsSWs
local_folder: assets/love-top-1000/000424-XtsSWs-Skyline
render_sample: artifacts/render-samples/XtsSWs-Skyline.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是雾霾中的现代城市天际线：大量高楼、街道峡谷、窗格纹理和远处灰白城市雾。画面不像简单方块阵列，楼体高度、立面、窗格、道路和车辆都有程序化变化。

## 代码理解

单 Image pass，但结构很完整。`CityBlock` 以整数街区坐标 hash 出每栋楼的半径、高度、第二层体块和屋顶细节；`DistanceToObject` 通过 `fract(p.xz)` 让城市街区重复，并额外用镜像/重复生成车辆。`CalcWindows` 给建筑侧面生成窗格、色调、反射 mask 和假法线细节。

渲染是 SDF raymarch。`RayTrace` 设置相机和天空，命中后按材质索引处理建筑、道路、车辆和环境反射。代码还保留了 non-realtime block renderer，用于高质量截图时分块累积。

## 重写简介

一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。

## 可复用技巧

- 用整数街区 hash 控制楼体参数，是程序城市的核心。
- 建筑窗格可以用程序纹理和法线扰动完成，不必建模每扇窗。
- 同一 SDF 场景可以同时服务实时预览和分块离线高质量渲染。

## 局限

- 城市建筑风格主要是盒体变化，缺少语义化道路系统和街景细节。
- 代码体量大，适合拆成“街区生成/建筑材质/车辆/雾”子主题。
- 远景真实感来自雾化，近距离看会暴露重复模式。

