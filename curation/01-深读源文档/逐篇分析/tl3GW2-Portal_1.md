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

## 简介

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

## 视觉理解

截图是红色荒漠地形中的递归门框：金属/紫色边框包围一块同场景画面，里面又有更小的门框，形成 Escher-Droste 式无限嵌套。远处有紫色天空和山脊，门框表面有高光和反射。

## 代码理解与教学拆解

### 当前代码阅读

两 pass。Buffer A 生成程序纹理：R 通道供 terrain bump/height，G/B 通道供 sky cloud/star。Image pass 负责所有几何、地形和 Droste 映射。

Image 中 `hitObject` 对门框边界四边形做 SDF sphere tracing，`sdQuadBoundary` 和 closest-point 系列函数描述圆角门框。`terrainAndSky` 先与地面平面相交，再通过 parallax occlusion mapping 采样 Buffer A 的高度纹理，计算 bump normal、灯光、阴影、雾和 skybox。门框命中时用反射方向再次调用 `terrainAndSky` 得到门内图像。最后 `twist` 和 `droste` 对屏幕坐标做复数 log/exp 变换，实现递归画面。

### 教学拆解建议

- 标签建议：multi-pass、Droste、portal、POM terrain、procedural buffer、quad boundary SDF、screen-space recursion。
- 手册中应画 pass 和坐标流：Buffer A 纹理 -> terrain/sky -> portal reflection -> twist/droste。
- 可与真正 render-to-texture portal 对比，说明本条是视觉递归，不是物理相机递归。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：大型场景组织、材质 ID、模块化与镜头、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：进阶样本。

学习说明：

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

学习要点：
- 这篇是 multi-pass procedural portal illusion：程序地形、门框 SDF、反射和屏幕空间 Droste 递归组合。
- Buffer A 生成多用途程序纹理：R 通道做 terrain height/bump，G 做 sky cloud，B 做 stars。
- `terrainAndSky` 与地面平面相交后做 POM 高度采样，计算 bump normal、阴影、雾和天空。
- 门框由 `sdQuadBoundary` 和 closest-point 函数描述薄边界，比完整盒体更适合圆角 portal 框。
- 门框命中后用反射方向再次调用 `terrainAndSky`，得到金属/紫色边框的同场景反射。
- `twist/droste` 在屏幕坐标上做 `log/fract/exp` 变换，把同一帧映射成递归子画面。
- 它不是真正多相机 portal，不处理多层遮挡和真实 portal 后方空间。

练习方向：
- 第一阶段画 pass 流程。把 Buffer A 程序纹理、terrain/sky、portal frame、reflection、twist/Droste 的数据来源和顺序画清楚。
- 第二阶段拆 Buffer A 通道。分别显示 R terrain height/bump、G cloud、B stars，确认多用途程序纹理绑定正确。
- 第三阶段写 `terrainAndSky` 基线。先做地面平面相交，再逐层加入 POM 高度采样、bump normal、雾、天空和阴影。
- 第四阶段实现 portal frame。写 `sdQuadBoundary` 门框，并比较薄边界距离、完整 box 门框和圆角边界的造型差异。
- 第五阶段加入边框反射。门框命中后用反射方向再次调用 `terrainAndSky`，对比无反射、弱反射、强金属反射三种版本。
- 第六阶段接入 Droste 坐标。调试 `log -> fract scale -> exp` 每一步屏幕坐标，显示子画面区域、递归层级和鼠标参数影响。
- 第七阶段做真实 portal 对照。画一张对比表：screen-space recursion、render-to-texture portal、多相机 portal 分别能处理什么遮挡和相机空间。
- 第八阶段写边界说明。它是屏幕空间视觉递归，不是真正 portal 后方空间；没有多层遮挡、真实相机递归或跨空间物理。

## 其他信息

### 可复用技巧

- Droste 效果核心是对屏幕坐标做 `log -> fract scale -> exp`，与场景渲染可分离。
- 门框这种薄边界物体适合用 quad boundary distance，而不是完整盒体。
- Buffer A 生成的噪声纹理可同时服务 terrain bump、cloud 和 stars。
- 递归画面不一定要真正递归渲染，可以靠坐标域重复制造视觉递归。

### 局限

- POM 和门框 SDF 都在 Image pass 内完成，代码耦合较强。
- 门内内容是坐标变换后的同一帧，不是多层真实场景递归。
- 鼠标会改变子矩形尺寸和 Droste 参数，静态截图只记录默认状态。

### 二次复查记录

这条应归入“程序场景 + 屏幕空间 Droste 递归”章节。Buffer A 先生成一张多用途程序纹理：R 通道作为 terrain height/bump，G 通道作为 sky cloud intensity，B 通道作为 stars。Image pass 中 `bumpTex`、`skyTex`、`bumpTexNormal` 都围绕这张 buffer 工作，因此 terrain、sky 和 stars 并不是外部资源。

场景渲染分成两条路径。`terrainAndSky` 与地面平面相交后，用 POM 步进采样 Buffer A 的高度，得到 bump 后的位置、法线、阴影、雾和 sky；`hitObject` 则对由四个角点定义的 portal 边界做 SDF marching，`sdQuadBoundary` 和 closest-point 函数描述圆角门框。门框命中后用反射方向再次调用 `terrainAndSky`，让金属边框带同场景反射。

真正的递归感来自最后的 `twist` 与 `droste`。它们在屏幕坐标上做扭曲、log/scale/fract/exp 式变换，把同一 scene 映射成不断缩小的子画面，而不是实际递归渲染多个 portal。教学中应明确这是坐标域重复制造的 Droste 视觉，适合做无限嵌套错觉，但不等价于多层场景渲染。

### 质量审计记录

审计结论：这篇应归入 multi-pass procedural portal illusion / POM terrain and sky buffer / screen-space Droste recursion。它是坐标域递归错觉，不是真正多相机 render-to-texture portal。

教学手册中建议先画资源流：Buffer A 生成 R/G/B 三通道程序纹理，R 做 terrain height/bump，G 做 cloud intensity，B 做 stars；Image 中 `terrainAndSky` 与地面平面相交后用 POM 采样高度，算 bump normal、阴影、雾和 sky。Portal 边框由 `sdQuadBoundary` 与 closest-point 函数描述，`hitObject` 做 SDF marching；命中边框后用反射方向再次调用 `terrainAndSky` 得到金属/紫色门框反射。

质量边界：源码未见明确许可证。递归嵌套主要来自 `twist/droste` 对屏幕坐标做复数 `log/fract/exp` 变换，把同一帧映射成越来越小的子画面；这不会产生真实 portal 后方空间，也不会正确处理多层遮挡和相机递归。它适合讲 Droste 视觉与 POM 场景组合。
