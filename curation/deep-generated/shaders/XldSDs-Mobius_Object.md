# Mobius Object

```yaml
id: XldSDs
name: Mobius Object
author: Shane
source_url: https://www.shadertoy.com/view/XldSDs
local_folder: assets/love-top-1000/000156-XldSDs-Mobius_Object
render_sample: artifacts/render-samples/XldSDs-Mobius_Object.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗色岩石地面上的莫比乌斯环状装置。主体像由四条轨道和一圈圈方形横梁组成的扭转圆环，表面带蓝紫高光，周围是粗糙抽象地形。

## 代码理解

单 Image pass，主体由 `Mobius(q)` 构造。函数先把点投到 xz 平面求角度 `a=atan(p.z,p.x)`，再把点沿 toroidal radius 扫到局部坐标：`p.xz *= r2(a)`，`p.x -= toroidRadius`，接着 `p.xy *= r2(a*polRot)` 做 poloidal 方向扭转。这样相当于一个截面沿圆环路径扫掠，同时绕自身翻转。

Mobius 物体分两部分。rail section 对连续局部坐标做 `p=abs(abs(p)-.25)`，生成四条平行轨道，并用 makeshift octagon SDF 控制截面。repeat ring section 则把圆周角量化为 `ringNum=32` 个 cell，用 cell 中心角 `ia` 重新构造局部坐标，生成不连续的方形环横梁。`mObjID=step(ring,rail)` 保留 rail 与 ring 的材质区别，两者用 `smin` 轻微融合。

环境地形由 `terrain(p)` 生成。它用 Nimitz 风格 triangle function `tri(fract(x)-.5)` 多层折叠/旋转，得到锯齿岩石高度。`map` 将 Mobius 物体放到 `p.y - terrain(p)` 的地面上，并用 `smax` 做出一个平坦基座区域。

渲染部分是完整 SDF raymarch：`trace` 96 步，`getNormal` 同时计算几何 edge，terrain 额外使用 Voronoi `doBumpMap` 做凹凸，物体/地面都用 triplanar texture 和 `texBump`。光照包括 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge darkening 和距离雾。

## 重写简介

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

## 可复用技巧

- 莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。
- 连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quantize 上区分。
- `objID` 和 `mObjID` 分层记录命中部件，方便同一 SDF 场景做不同材质。
- 地形与主体可以用 smooth max/min 做基座融合，而不需要额外模型。

## 局限

- 作者说明拓扑命名不严格，文档应按“Mobius-based object”理解。
- 大量纹理 bump、Voronoi bump、soft shadow 和 AO 让单 pass 成本偏高。
- 场景风格受输入纹理影响明显。

## 二次复查记录

这条应放进“拓扑启发 SDF：toroidal sweep、poloidal twist 与量化横梁”章节。`Mobius(q)` 先把点投到 xz 平面取得圆环角 `a`，再把坐标扫到 toroidal 局部截面：旋转到圆环半径、减去 `toroidRadius`，再按 `a*polRot` 对截面做扭转。这是 Mobius-like 形体的核心。

物体由连续 rail 和量化 ring 两层组成。rail 对连续局部坐标做 `abs(abs(p)-.25)`，生成多条平行轨道；ring 则把角度量化为 `ringNum=32` 个 cell，用 cell 中心角重新构造局部坐标，得到一圈离散横梁。`mObjID` 区分 rail/ring，材质阶段可以分别处理。

场景包装也值得讲：`terrain` 用 triangle function 多层折叠做岩石地形，`map` 用 smooth max/min 做基座融合；命中后 `getNormal` 同时估计 edge/curvature，terrain 和物体再叠 triplanar texture、Voronoi bump、soft shadow、AO、Fresnel 和雾。手册中应按“Mobius-inspired object”而非严格数学莫比乌斯带来介绍。

## 后续复查重点

- 标签建议：Mobius-like object、toroidal sweep、poloidal twist、quantized rings、terrain base、triplanar bump。
- 手册中建议画出连续 rail 与角度量化 ring 的同源坐标体系。
- 可与 Shaderdough/多面体 twist 对比：本条 twist 沿圆环参数，Shaderdough 沿多面体顶点轴。

## 质量审计记录

审计结论：这是一个 Mobius-inspired SDF 装置场景，源码没有明确统一许可证。它的重点是 toroidal sweep 加 poloidal twist，以及连续 rail 与量化 ring 共用局部坐标体系。

教学拆解应先讲 `Mobius(q)` 的坐标变换：用圆环角把点转到 toroidal 截面，再用 `a*polRot` 扭转截面。rail 使用连续角度生成多条轨道，ring 使用 `ringNum=32` 的量化角度重新构造局部坐标生成横梁。地形、基座、triplanar bump 和光照是场景包装。

质量边界：作者也提示拓扑命名不严格，应按 Mobius-like object 理解；纹理/bump/阴影成本较高。手册中应避免把它当严格数学莫比乌斯带教程。
