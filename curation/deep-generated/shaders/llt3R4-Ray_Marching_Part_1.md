# Ray Marching: Part 1

```yaml
id: llt3R4
name: Ray Marching: Part 1
author: jlfwong
source_url: https://www.shadertoy.com/view/llt3R4
local_folder: assets/love-top-1000/000223-llt3R4-Ray_Marching_Part_1
render_sample: artifacts/render-samples/llt3R4-Ray_Marching_Part_1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色背景中一个纯红色圆形/球体，没有光照和阴影。这正是教程第一部分的极简输出，用来说明 SDF ray marching 的命中与未命中。

## 代码理解

`sphereSDF(samplePoint)` 返回 `length(samplePoint)-1.0`，`sceneSDF` 目前只是调用球体。`rayDirection` 根据视场角、分辨率和像素坐标构造从相机出发的归一化射线。`shortestDistanceToSurface` 从 `MIN_DIST` 开始，每步把当前点到 `sceneSDF` 的距离加到 depth 上，如果小于 `EPSILON` 就认为命中，否则超过 `MAX_DIST` 放弃。

主函数中相机在 `(0,0,5)`，看向 -z，命中时输出红色，未命中时输出黑色。源码注释还列出练习题，例如把圆改黄、改变半径、移动相机或用 `iTime` 让大小振荡。

## 重写简介

一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。

## 可复用技巧

- 最小可教学 ray marcher 应只保留 SDF、射线方向和距离步进。
- 命中阈值 `EPSILON` 与最大距离 `MAX_DIST` 是理解稳定性的第一组参数。
- 用纯色输出能让初学者先看懂几何命中，再加入光照。

## 局限

- 源码中未看到明确许可声明，且它关联外部教程文章。
- 这是教程第一步，不包含法线、光照、阴影或布尔建模。
- 分类时应标为 educational raymarching basics。
