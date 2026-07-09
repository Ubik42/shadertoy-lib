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

## 二次复查记录

Ray Marching: Part 1 是 SDF ray marching 入门教程的最小可运行样本。它的画面只有红球和黑背景，但这正是教学重点：在加入法线、光照、阴影和布尔运算之前，先把“距离函数如何让射线安全前进到表面”讲清楚。教学书中应把它放在 raymarching fundamentals 的第一层。

核心函数只有三个。`sphereSDF(samplePoint)=length(samplePoint)-1` 给出单位球的 signed distance；`sceneSDF` 当前只包装这个球，预留后续扩展；`rayDirection` 根据垂直 FOV、分辨率和像素坐标构造相机射线，`z=size.y/tan(radians(fieldOfView)/2)` 是透视投影的最小形式。

`shortestDistanceToSurface` 展示了 sphere tracing 的基本循环：从 `MIN_DIST` 开始，查询当前点到场景的最短距离 `dist`，如果 `dist<EPSILON` 就命中，否则 `depth += dist`。如果超过 `MAX_DIST` 或循环 255 次仍未命中，就返回 end。这个过程的关键直觉是：SDF 给的是到最近表面的安全步长，所以只要距离函数可靠，射线不会跨过表面太多。

主函数相机在 `(0,0,5)`，向 -z 看，命中输出纯红，未命中输出透明黑。源码注释中的练习题很适合教学路径：改颜色、改半径、移动相机、用 `sin(iTime)` 振荡大小。这说明它不是为了视觉完成度，而是一个让初学者逐步改动的 scaffold。

## 后续复查重点

- 教学书中把它作为“最小 ray marcher”，后接 Part 2/法线/光照/布尔章节。
- 可补伪代码：depth += sceneSDF(eye + depth * dir)。
- 前端标签建议补 raymarching-basics、sphere-sdf-tutorial、educational-scaffold。

## 质量审计记录

审计结论：这篇应归入 raymarching fundamentals / educational scaffold。它的红球画面看似简单，但在学习地图中是 SDF raymarch 的第一入口，不能按视觉复杂度低而降权。

教学手册中建议作为“最小 sphere tracing”讲：`sphereSDF=length(p)-1` 定义单位球；`rayDirection` 用 FOV 和分辨率构造相机射线；`shortestDistanceToSurface` 每步查询 `sceneSDF(eye+depth*dir)` 并执行 `depth += dist`，小于 `EPSILON` 命中，大于 `MAX_DIST` 放弃。后续练习从改颜色、半径、相机和 `iTime` 振荡开始，再接法线/光照/阴影/布尔。

质量边界：源码未见明确许可证，且关联外部教程文章。知识库应把它标为基础脚手架，不应和完整视觉作品比较艺术完成度。
