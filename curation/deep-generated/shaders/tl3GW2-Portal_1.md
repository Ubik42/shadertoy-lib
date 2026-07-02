# Portal 1

```yaml
id: tl3GW2
name: Portal 1
author: tmst
source_url: https://www.shadertoy.com/view/tl3GW2
local_folder: assets/love-top-1000/000182-tl3GW2-Portal_1
render_sample: artifacts/render-samples/tl3GW2-Portal_1.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红色荒漠地形中的递归门框：金属/紫色边框包围一块同场景画面，里面又有更小的门框，形成 Escher-Droste 式无限嵌套。远处有紫色天空和山脊，门框表面有高光和反射。

## 代码理解

两 pass。Buffer A 生成程序纹理：R 通道供 terrain bump/height，G/B 通道供 sky cloud/star。Image pass 负责所有几何、地形和 Droste 映射。

Image 中 `hitObject` 对门框边界四边形做 SDF sphere tracing，`sdQuadBoundary` 和 closest-point 系列函数描述圆角门框。`terrainAndSky` 先与地面平面相交，再通过 parallax occlusion mapping 采样 Buffer A 的高度纹理，计算 bump normal、灯光、阴影、雾和 skybox。门框命中时用反射方向再次调用 `terrainAndSky` 得到门内图像。最后 `twist` 和 `droste` 对屏幕坐标做复数 log/exp 变换，实现递归画面。

## 重写简介

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

## 可复用技巧

- Droste 效果核心是对屏幕坐标做 `log -> fract scale -> exp`，与场景渲染可分离。
- 门框这种薄边界物体适合用 quad boundary distance，而不是完整盒体。
- Buffer A 生成的噪声纹理可同时服务 terrain bump、cloud 和 stars。
- 递归画面不一定要真正递归渲染，可以靠坐标域重复制造视觉递归。

## 局限

- POM 和门框 SDF 都在 Image pass 内完成，代码耦合较强。
- 门内内容是坐标变换后的同一帧，不是多层真实场景递归。
- 鼠标会改变子矩形尺寸和 Droste 参数，静态截图只记录默认状态。
