# Asteroid Debris

```yaml
id: tsGXWm
name: Asteroid Debris
author: Shane
source_url: https://www.shadertoy.com/view/tsGXWm
local_folder: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris
thumbnail: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
draft_source: curation/generated/shaders/tsGXWm-Asteroid_Debris.md
```

## 视觉判断

本地缩略图是蓝紫色空间隧道中的小行星碎石带：大量岩石沿镜头方向分布，近处岩石有坑洼表面和粉红/蓝色边缘光，远处以雾化方式汇聚到亮点。它应归入 asteroid field、space tunnel、cubemap-packed distance fields、raymarched debris，而不是生物或抽象图案。

原始标签包括：3d, volume, raymarch, cube, space, map, field, rock, asteroid。

原始描述线索明确说明：用一个 cubemap face 存几种 3D distance field，再实时读取并 raymarch 小行星场。这个数据打包技巧是本条的核心。

## 代码理解

代码结构为 cubemap + image，复杂度为 high。`Cube A` 预计算并打包三种 3D 等值场，`Image` 用平滑 3D 读取重建距离场并 raymarch。

主要技术归类应收敛为：cubemap data packing、3D distance field atlas、voxel field precomputation、asteroid field raymarching、Voronoi/gradient noise rocks、trilinear interpolation from cubemap face、triplanar rock texture、bump mapping、space fog/glow。

- GLSL 行数：1096
- GLSL 字节数：42100
- 主要函数名：`BlurTri`, `Voronoi`, `bumpSurf3D`, `calcAO`, `convertCoord`, `doBumpMap`, `fBm`, `fBm2`, `getView`, `gradN3D`, `hash33`, `hash33G`, `hash41`, `mainCubemap`, `mainImage`, `map`, `n3D`, `normal`, `path`, `rot2`, `smax`, `smaxExp`, `smin`, `sminExp`, `softShadow`, `tMap`, `tMapSm`, `tex3D`, `texMapSmooth`, `trace`, `tx`

- bufferReads: 0
- textureSamples: 0
- loops: 12
- noiseMentions: 42
- raymarchMentions: 2
- sdfMentions: 10
- lightingMentions: 26
- derivativeMentions: 19

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |
| Common | common | `common.glsl` | - | - |

核心链路：

- `common.glsl` 先解释 3D 坐标如何塞进 1024x1024 cubemap face：使用 100x100x100 voxel cube，Z 切片按 10x10 小方块铺在一张 face 上，RGB 三通道分别存三种等值场。
- `convertCoord` 把 cubemap face 的 2D uv 还原成 0..1 的 3D 坐标；`tMap`/`tMapSm`/`texMapSmooth` 把场景 3D 坐标映射回 cubemap face，并做 8 邻域三线性插值。
- `cubemap.glsl` 的 `mainCubemap` 初始化时计算三组昂贵场：梯度噪声基础场、Voronoi/gradient 混合中频场、另一组 Voronoi 结构场，并把结果写入 RGB；alpha 写分辨率作为初始化标记。
- `image.glsl` 的 `map` 读取低频和高频 packed fields，把小行星吸附到主密度结构上，再用 `smax` 从中间切出沿 `path(z)` 的飞行隧道。
- `trace` 对 `map` 做 raymarch，并在步进过程中用全局 `glow3` 累积蓝色发光感。
- 命中后用 `doBumpMap` 从 packed field 取坑洼 bump，`tex3D` 对岩石纹理做三平面映射，结合 AO、伪阴影、diffuse/specular/fresnel、fog 和 glow 输出空间碎石画面。

## 重写简介

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

## 可复用技巧

- 用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。
- RGB 三通道可一次 texel read 取回多个场：低频密度、坑洼/中频 Voronoi、结构 mask 等。
- 昂贵 Voronoi/gradient noise 可在 Cube pass 初始化时预计算，Image pass 只做插值读取和组合。
- 用路径函数切出飞行隧道，既保证相机不撞岩石，又保留周围密集碎石。
- 体数据读取出来后仍可叠加三平面纹理和函数 bump，让低分辨率 voxel field 看起来更细。

## 局限

- 当前只使用一个 cubemap face 的一部分容量，作者也提到还有更高效的 packing 空间。
- `texMapSmooth` 每次 8 次 texel read，距离函数里重复调用会有成本；扩大体分辨率或增加场数量需要重新权衡。
- cubemap 预计算依赖初始化标记和上一帧内容，本地渲染器需要确认 cubemap feedback 行为与 Shadertoy 一致。
- 物理和光照是视觉近似，真正值得复用的是数据打包和预计算机制。

## 后续复查重点

- 本地渲染时单独检查 Cube A 初始化后的 cubemap face 是否写入稳定。
- 画一张 `3D coord -> 100³ atlas -> cubemap face uv -> texMapSmooth` 的示意图，方便人类学习。
- 如果后续扩展为通用 volume cache，评估 3D texture/texture array 替代 cubemap face 的工程实现。

## 二次复查记录

### 学习定位

这是 1000 个样本里很重要的“GPU 数据布局”案例。它的学习重点不是小行星长得多像，而是如何把昂贵的 3D 噪声/距离信息预计算到 cubemap face，再让 Image pass 像读体纹理一样快速查询。

### 源码确认

`common.glsl` 明确用 `size=vec3(100)` 和 `cubeMapRes=vec2(1024)` 把 100^3 体素铺到一个 2D face 上，`convertCoord` 完成 3D 坐标到 atlas uv 的映射。`cubemap.glsl` 负责初始化/写入体场，RGB 三通道分别保存三套距离或密度信息。Image pass 的 `texMapSmooth` 做 8 邻域插值，`map` 再组合这些场，并叠加路径、bump、glow 和飞行空间。

### 和相邻案例的区别

和常规 raymarch 场景相比，它把距离函数的一部分从实时公式迁移成 texture lookup；和普通 buffer feedback 相比，它不是历史模拟，而是把 cubemap 当只读体数据缓存。它也不同于真正 3D texture 工程实现，因为 Shadertoy 环境下用 cubemap face 规避了资源类型限制。

### 学习建议

建议先画出 `3D voxel -> 2D atlas -> cubemap face -> texMapSmooth` 的数据流，再读视觉渲染。复现时先只读一个通道、关闭 bump 和 glow，确认体数据坐标稳定；本地渲染器要重点检查 cubemap 初始化和 feedback 行为，否则 Image pass 会读到空数据或上一帧残留。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/tsGXWm-Asteroid_Debris.md`
- Local folder: `assets/love-top-1000/000129-tsGXWm-Asteroid_Debris`
- Thumbnail: `assets/love-top-1000/000129-tsGXWm-Asteroid_Debris/thumbnail.jpg`

## 质量审计记录

审计结论：这是 cubemap face 预计算 3D distance/volume field 的重要工程案例，应放在 geometry.voxel-grid / packed 3d field atlas 节点。它的核心不是小行星题材，而是在 Shadertoy 缺少 3D texture 的限制下，用 cubemap face 当 2D atlas 存储 100^3 体数据。

教学拆解应先讲数据布局：`common.glsl` 用 Z 切片把 3D voxel cube 铺到 1024x1024 face，RGB 三通道保存不同场；`convertCoord` 和 `texMapSmooth` 在 Image pass 中把 3D 坐标映回 atlas，并做 8 邻域三线性插值。Cube A 负责预计算昂贵的 gradient/Voronoi 场，Image pass 再组合这些场、切出沿 `path(z)` 的飞行隧道，并叠加 bump、tri-planar 岩石纹理、AO、雾和 glow。

质量边界：cubemap 初始化和 feedback 行为对本地渲染器要求较高，读到空数据时视觉会整体失效；`texMapSmooth` 的多次采样也有成本。手册中应优先画数据流图，把它作为 GPU 数据缓存/体纹理替代方案讲。
