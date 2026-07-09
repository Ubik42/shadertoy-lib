# Hexagonal Maze Flow

```yaml
id: llSyDh
name: Hexagonal Maze Flow
author: Shane
source_url: https://www.shadertoy.com/view/llSyDh
local_folder: assets/love-top-1000/000263-llSyDh-Hexagonal_Maze_Flow
render_sample: artifacts/render-samples/llSyDh-Hexagonal_Maze_Flow.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张六边形迷宫装饰图案：黄绿色管道沿六边形单元连接，背景有灰白底纹和橙色点阵，整体像伪 3D 的机械瓷砖或桌游迷宫。它是二维效果，但通过描边、阴影和纹理做出了浮雕感。

## 代码理解

`hex` 是基础六边形等值函数，`getHex` 返回当前点在最近 hex cell 的局部坐标和唯一 cell ID。`dots` 生成背景点阵，`dfPol` 定义圆弧距离，`df` 则把点阵/纹理应用到 Truchet 弧线上。

主函数先把屏幕坐标缩放并随时间平移，取出 hex cell 后用 cell ID hash 决定是否翻转局部坐标。每个六边形里比较三条候选弧 `da/db/dc` 的距离，选择最近的一条作为 Truchet 路径；随后用 `dBord`、`arcBord` 和多层距离阈值生成管道边框、迷宫墙、点阵和伪光照。流动感来自沿弧的 polar coordinate 动画。

## 重写简介

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

## 可复用技巧

- `getHex` 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。
- Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。
- 对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。
- 沿弧的 polar angle 可作为纹理/流动动画坐标。

## 局限

- 它是二维伪 3D，没有真实深度或可绕行几何。
- 图案规则性强，作为自然纹理使用会显得过于装饰化。
- 迷宫连通性来自局部随机翻转，不是解谜意义上的路径规划。

## 二次复查记录

Hexagonal Maze Flow 是“六边形 Truchet 图案如何做成伪 3D 浮雕”的优秀样本。它不是 3D 迷宫，也不是解谜地图；它的重点是从 hex cell id 出发，选择局部弧线、组织边框、叠加流动点纹，并用阴影/描边把二维图案压成旧游戏式浮雕。

`getHex` 是基础层：它同时测试两套错位六边形中心，返回离当前点最近的局部坐标 `h.xy` 和唯一 cell id `h.zw`。这个 id 被 hash 成随机翻转，决定当前六边形里的 Truchet 弧朝向。随后三条候选弧 `da/db/dc` 比较距离，当前像素只跟最近弧相关。

最值得写进手册的是“流动坐标”的处理。作者没有给六边形弧线直接套普通 UV，而是用弧线的距离场值作为一个坐标，用修正后的 polar angle 作为另一个坐标。`df(vec2(q3.z, a), dir)` 因此能让点阵沿弧流动，并跨 arc 边界保持相对连续。

图层顺序也很关键：背景渐变、相邻 hex 线、迷宫边框、Truchet 阴影、管道填充、移动点阵、边框、高光、hatch 和 vignette 逐层叠加。教学时应把它作为“复杂 2D shader 不是公式复杂，而是 layer order 精准”的案例。

## 后续复查重点

- 教学书中和 Hexagons - distance 形成“hex coordinate -> hex Truchet”的递进。
- 可补“arc distance + polar angle 作为流动 UV”的解释图。
- 前端标签建议增加 hex-truchet、flowing-pattern、pseudo-3d-layering。

## 质量审计记录

审计结论：这篇应作为 hex coordinate -> hex Truchet -> pseudo-3D layering 的递进案例。截图像可走迷宫，但源码本质是二维六边形 cell 中的局部弧线选择、流动点纹和精细图层顺序。

教学重点先讲 `getHex`：它同时给局部坐标和唯一 cell id，后者用于 hash 翻转局部弧。随后三条候选弧 `da/db/dc` 竞争，最近弧给出当前 Truchet 路径；`df(vec2(q3.z, a),dir)` 把弧距离和修正 polar angle 当作流动 UV，让点阵沿弧线运动。最后的描边、阴影、hatch、vignette 才把它变成浮雕风格。

质量边界：它没有真实深度、碰撞或路径规划；迷宫连通来自局部随机规则。教学书中应把它放在二维图案/坐标系统章节，并和 `Hexagons - distance`、Truchet Kaleidoscope 对照。
