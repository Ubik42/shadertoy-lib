# Tribute to Marc-Antoine Mathieu

```yaml
id: XlfBR7
name: Tribute to Marc-Antoine Mathieu
author: leon
source_url: https://www.shadertoy.com/view/XlfBR7
local_folder: assets/love-top-1000/000280-XlfBR7-Tribute_to_Marc-Antoine_Mathieu
render_sample: artifacts/render-samples/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白高对比的建筑/漫画空间：一个巨大弯曲的环形墙体由规则窗口和楼层网格组成，像被弯成莫比乌斯或螺旋的公寓楼。它明显是在致敬 Marc-Antoine Mathieu 式的黑白建筑悖论和空间迷宫。

## 代码理解

单 Image pass。`map` 是整个建筑空间的 SDF。它先把坐标通过 `displaceLoop` 变成环形/甜甜圈空间，再用 `sdCylinder` 做地面和墙体。`amod`、`repeat` 和 `indexY` 把墙面分割成楼层和径向单元，形成规则建筑网格。

窗户由 `windowCross` 和 `window` 构成：先在局部平面内重复十字窗框，再用外框/内框差集形成窗户边界。`boxes` 生成格子内的小立方体房间或窗内物件。整体通过黑白材质、阴影和高对比后处理变成漫画版建筑空间。

## 重写简介

一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。

## 可复用技巧

- `displaceLoop` 可把直线建筑网格弯成环形/管状建筑空间。
- 角向重复 `amod` 适合做圆柱、拱廊、环形楼层等结构。
- 窗户可以由十字框和外框差集构成，再在网格里重复。
- 黑白高对比材质能把复杂 SDF 建筑变成漫画/版画风格。

## 局限

- 主要服务固定的漫画式空间错觉，不是物理建筑结构。
- 高对比会牺牲部分细节层次，但这是风格的一部分。
- 作品名是致敬特定漫画家风格，整理时应保留来源语境。

