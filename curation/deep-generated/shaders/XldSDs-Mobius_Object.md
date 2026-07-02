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
