# Raymarched Hexagonal Truchet

```yaml
id: 4td3zj
name: Raymarched Hexagonal Truchet
author: Shane
source_url: https://www.shadertoy.com/view/4td3zj
local_folder: assets/love-top-1000/000332-4td3zj-Raymarched_Hexagonal_Truchet
render_sample: artifacts/render-samples/4td3zj-Raymarched_Hexagonal_Truchet.png
deep_status: reviewed_visual_and_code_hex_truchet_heightfield_relief_quality
```

## 视觉判断

截图像一张高光很强的六边形 Truchet 浮雕纹样。红色底纹上盘绕着奶金色曲线和环形块，每个块内部又有深色小卷纹和黑色描边，整体接近装饰瓷砖、龙纹或舞厅灯光下的浮雕墙面。

## 代码理解

单 Image pass。`heightMap` 先把平面点变换到六边形坐标，找到最近 hex center，并按 hex id 随机翻转局部坐标；再比较几个邻接点距离，得到 Truchet 式曲线/圆弧距离。`map` 把这个 2D 图案折叠成高度值，用 `1 - p.z - height * 0.025` 变成一个带微小起伏的 XY 平面距离场。

raymarch 部分只需要 32 步，因为它本质上是在追一个被高度图抬起的平面。`getNormal` 同时计算法线、边缘强度和曲率，用于黑色轮廓和浮雕感；`Voronoi`、噪声、环境映射和调色把高度图进一步包装成闪亮、复杂的表面纹理。这个 shader 的重点不是真实 3D 结构，而是把 2D hex Truchet 图案转成可光照的 raymarched relief。

## 重写简介

一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。

## 可复用技巧

- 2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。
- hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚点。
- 法线采样时顺便计算 edge/curvature，可以一套采样服务于光照、描边和旧化。
- 复杂装饰感来自多层小纹理叠加，不一定需要复杂几何。

## 局限

- 几何厚度很浅，视觉复杂度主要是材质和描边，不是实际可碰撞结构。
- 调色和风格强绑定，作为通用 Truchet 模块时需要拆掉大量美术层。
- 单 pass 里混合了图案、raymarch、纹理和调色，教学复用前最好拆分。

## 二次复查记录

这篇适合放在“2D 图案高度化 / Hex Truchet 浮雕”的章节。它展示了一个很实用的路线：先把复杂装饰纹样保持在 2D 距离/高度函数里，再把这个高度贴到一个浅平面上 raymarch，从而获得法线、边缘、AO、反射和浮雕感。

`heightMap(p)` 是图案核心。它先把坐标划分到 hex cell，找到最近 hex center；hex id `h` 同时作为随机种子，用来翻转/旋转局部坐标，否则 Truchet 会退化成重复圆环。随后比较多个邻接点距离，得到六边形 Truchet 的圆弧和连接关系。

`map(vec3 p)` 很薄：`1 - p.z - height*0.025`。这说明几何本质还是一张 XY 平面，只是被 2D height map 顶起一点。因为厚度浅，raymarch 32 步就够，这和真正 3D 管道迷宫完全不同。

`getNormal()` 同时计算 normal、edge 和 curvature。它对命中点两侧采样，比较邻域距离和当前距离的差异，`edge` 用来压黑轮廓，`crv` 用来增强弯曲/旧化。也就是说，一套距离采样同时服务于法线、描边和材质变化。

手册中可把它和 `2d signed distance functions` 放在同一路线后面：2D SDF 先学 shape/mask/shadow，本篇进一步说明 2D 图案如何变成可光照的 3D relief。它非常适合 UI、纹样墙面、魔法阵、装饰瓷砖和程序浮雕材质。

## 后续复查重点

- 可抽取“2D pattern -> height map -> relief shading”技术页。
- 源码跳转重点为 `heightMap()`、`map()`、`getNormal()`。
- 与 `UV Mapping Truchet Tiles` 和 hex grid 条目建立专题索引。

## 质量审计记录

这篇应放在“2D 图案高度化 / 程序浮雕材质”章节。它不是完整 3D 管道迷宫，几何厚度非常浅；真实复杂度来自 hex Truchet 图案、height map、法线/边缘采样和材质旧化。

`heightMap(p)` 是主要图案层。它先定位 hex cell 和最近中心点，再用 cell id 做随机翻转/旋转，让圆弧连接关系产生变化。`map(vec3 p)` 只把高度贴到一个薄平面上，类似 `1 - p.z - height*0.025`，因此 raymarch 成本比真正三维实体低得多。

`getNormal()` 的价值在于一套邻域采样同时产出法线、edge 和 curvature：normal 用于光照，edge 用于压黑轮廓，curvature 用于旧化和凹凸强调。教材里应把它接在 2D SDF 基础之后，作为“平面图案如何获得可光照体积感”的进阶。

源码未发现标准许可声明。复用时建议抽象出 hex cell、Truchet 连接、height map 和 relief shading 四个模块，而不是整段复制调色和风格层。
