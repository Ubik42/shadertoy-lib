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

