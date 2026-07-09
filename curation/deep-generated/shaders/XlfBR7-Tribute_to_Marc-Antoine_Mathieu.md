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

## 二次复查记录

Tribute to Marc-Antoine Mathieu 是“建筑空间错觉 + 黑白漫画风”的代表样本。它的关键不是单个窗户或盒子，而是把直线楼体网格弯成环形/管状空间，再用重复楼层和窗框让人读成一座不可能建筑。教学书中应把它放在“空间变形与风格化构图”章节。

`displaceLoop` 是空间层核心：先把 `pDonut.xz` 变成到圆环半径的距离和角度，再把角度乘回 `donut` 尺度，直线坐标就被弯成环形墙体。随后 `sdCylinder` 定义地面和墙面，`amod` 按角向切分立面，`repeat` 按 y 方向切分楼层，建筑网格因此沿环形连续展开。

窗户和室内元素是第二层。`windowCross` 在局部窗口平面里重复十字框，`window` 再用外框和内框差集形成边框；`boxes` 根据楼层和角向 id 的随机 salt 生成小物件。它们都不是真实房间，而是为黑白建筑迷宫提供密度和尺度参照。

渲染层故意克制：命中后的 shade、shadow 和 smoothstep 高对比把复杂细节压成版画/漫画感。这篇适合提醒学习者，风格化 shader 可以牺牲真实材质，保留形体逻辑、重复节奏和强构图。

## 后续复查重点

- 教学书中和 Trippy Triangle、Tribute 类空间错觉作品形成“固定视角/风格化建筑”小节。
- 可补“直线网格 -> 环形楼体”的坐标变形示意。
- 前端标签建议增加 architectural-illusion、looped-space、monochrome-comic。

## 质量审计记录

审计结论：这篇应作为空间变形建筑/黑白漫画风的重点案例。截图里环形楼体、密集窗格、强黑白阴影和不可能建筑感，与源码中的 `displaceLoop`、`amod`、楼层 `repeat`、`windowCross` 和高对比后处理一致。

学习手册应把它拆成“空间先变形，再填建筑模块”：`displaceLoop` 把原本直线展开的建筑网格弯成圆环，`amod` 按角度复制立面，`repeat` 按高度切楼层，窗户和小盒子再按 cell id 随机填入。这样它的复杂度来自坐标系统，而不是单个窗户 SDF 多精细。

复用边界：它不是可居住建筑模型，而是一幅固定风格的空间悖论图。可用于学习环形空间、重复建筑立面、漫画式黑白渲染；如果要做可探索建筑，需要重新处理门、房间连通、碰撞和多视角一致性。
