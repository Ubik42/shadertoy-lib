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

## 二次复查记录

这条应归入“程序场景 + 屏幕空间 Droste 递归”章节。Buffer A 先生成一张多用途程序纹理：R 通道作为 terrain height/bump，G 通道作为 sky cloud intensity，B 通道作为 stars。Image pass 中 `bumpTex`、`skyTex`、`bumpTexNormal` 都围绕这张 buffer 工作，因此 terrain、sky 和 stars 并不是外部资源。

场景渲染分成两条路径。`terrainAndSky` 与地面平面相交后，用 POM 步进采样 Buffer A 的高度，得到 bump 后的位置、法线、阴影、雾和 sky；`hitObject` 则对由四个角点定义的 portal 边界做 SDF marching，`sdQuadBoundary` 和 closest-point 函数描述圆角门框。门框命中后用反射方向再次调用 `terrainAndSky`，让金属边框带同场景反射。

真正的递归感来自最后的 `twist` 与 `droste`。它们在屏幕坐标上做扭曲、log/scale/fract/exp 式变换，把同一 scene 映射成不断缩小的子画面，而不是实际递归渲染多个 portal。教学中应明确这是坐标域重复制造的 Droste 视觉，适合做无限嵌套错觉，但不等价于多层场景渲染。

## 后续复查重点

- 标签建议：multi-pass、Droste、portal、POM terrain、procedural buffer、quad boundary SDF、screen-space recursion。
- 手册中应画 pass 和坐标流：Buffer A 纹理 -> terrain/sky -> portal reflection -> twist/droste。
- 可与真正 render-to-texture portal 对比，说明本条是视觉递归，不是物理相机递归。

## 质量审计记录

审计结论：这篇应归入 multi-pass procedural portal illusion / POM terrain and sky buffer / screen-space Droste recursion。它是坐标域递归错觉，不是真正多相机 render-to-texture portal。

教学手册中建议先画资源流：Buffer A 生成 R/G/B 三通道程序纹理，R 做 terrain height/bump，G 做 cloud intensity，B 做 stars；Image 中 `terrainAndSky` 与地面平面相交后用 POM 采样高度，算 bump normal、阴影、雾和 sky。Portal 边框由 `sdQuadBoundary` 与 closest-point 函数描述，`hitObject` 做 SDF marching；命中边框后用反射方向再次调用 `terrainAndSky` 得到金属/紫色门框反射。

质量边界：源码未见明确许可证。递归嵌套主要来自 `twist/droste` 对屏幕坐标做复数 `log/fract/exp` 变换，把同一帧映射成越来越小的子画面；这不会产生真实 portal 后方空间，也不会正确处理多层遮挡和相机递归。它适合讲 Droste 视觉与 POM 场景组合。
