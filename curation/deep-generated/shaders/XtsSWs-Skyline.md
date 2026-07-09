# Skyline

```yaml
id: XtsSWs
name: Skyline
author: otaviogood
source_url: https://www.shadertoy.com/view/XtsSWs
local_folder: assets/love-top-1000/000424-XtsSWs-Skyline
render_sample: artifacts/render-samples/XtsSWs-Skyline.png
deep_status: reviewed_visual_and_code_cc0_procedural_city_skyline_quality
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

## 二次复查记录

这篇适合放在“程序城市/街区 hash 生成”的章节。它不是一张城市贴图，而是把无限街区、楼体、窗格、道路、车辆和雾都写进 SDF/raymarch 管线。教学重点是如何用整数街区坐标和 hash 生成大量看似不同的建筑，同时保留可 raymarch 的距离场。

`CityBlock(p,pint)` 是城市生成核心。`pint=floor(p.xz)` 代表街区 ID，hash 后得到每栋楼的半径、高度、第二层体块、屋顶盒子/圆柱/穹顶等参数。`DistanceToObject()` 用 `fract(p.xz)` 把世界坐标折回当前 block，再调用 `CityBlock`；车辆则沿道路方向重复，用额外的 Repeat/shift 减少平行街道的同步感。

建筑材质不是建模每扇窗，而由 `CalcWindows()` 在命中点局部坐标中生成程序窗格。它根据 block hash 改变 hue、窗宽、反射 mask 和 fake normal，再在 shading 时用 quincunx 多点采样减轻 alias。道路也在材质阶段用 `fract` 生成黄线、白虚线、人行横道和 sidewalk 纹理。

渲染层 `RayTrace()` 结合 2D voxel walk 穿越街区、SDF 距离推进、法线差分、AO、阴影、环境反射和指数雾。远景真实感主要来自雾和 skyline 反射，近景细节来自窗格/道路程序纹理。手册中可把它作为程序城市的骨架：街区 hash 决定宏观差异，局部 UV 程序纹理决定微观可信度，雾负责隐藏重复。

## 质量审计记录

这篇应归到“程序城市 / 街区 hash / 建筑窗格材质 / 雾化天际线”。它不是贴图城市，也不是语义化城市规划系统；它的可扩展性来自整数街区坐标、重复道路格和 per-block hash。本地样张里的楼群高度变化、窗格密度、道路峡谷和远处雾霾都与源码结构一致。

源码核心是 `CityBlock()`、`DistanceToObject()`、`CalcWindows()` 和 `RayTrace()`。`CityBlock()` 以 `floor(p.xz)` 作为街区 ID，hash 出楼体半径、高度、第二层体块、屋顶盒/圆柱/穹顶等参数；`DistanceToObject()` 用 `fract(p.xz)` 折回街区局部坐标，并用镜像/重复生成车辆；`CalcWindows()` 用局部坐标生成窗格、色调、反射 mask 和 fake normal；`RayTrace()` 负责 SDF/voxel walk、AO、阴影、cubemap/程序环境反射和指数雾。

教学书里可把它拆成四层：街区级随机生成、建筑局部材质、道路/车辆重复、雾和环境反射遮蔽重复。源码标注 CC0，复用边界相对宽松；但它仍主要生成盒体城市，近景街道语义、行人、交通规则和真实城市拓扑不是这个 shader 的强项。
