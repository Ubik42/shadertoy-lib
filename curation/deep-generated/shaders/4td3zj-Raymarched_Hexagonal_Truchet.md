# Raymarched Hexagonal Truchet

```yaml
id: 4td3zj
name: Raymarched Hexagonal Truchet
author: Shane
source_url: https://www.shadertoy.com/view/4td3zj
local_folder: assets/love-top-1000/000332-4td3zj-Raymarched_Hexagonal_Truchet
render_sample: artifacts/render-samples/4td3zj-Raymarched_Hexagonal_Truchet.png
deep_status: reviewed_visual_and_code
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

