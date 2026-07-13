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

## 简介

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

## 视觉理解

截图是暗色岩石地面上的莫比乌斯环状装置。主体像由四条轨道和一圈圈方形横梁组成的扭转圆环，表面带蓝紫高光，周围是粗糙抽象地形。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，主体由 `Mobius(q)` 构造。函数先把点投到 xz 平面求角度 `a=atan(p.z,p.x)`，再把点沿 toroidal radius 扫到局部坐标：`p.xz *= r2(a)`，`p.x -= toroidRadius`，接着 `p.xy *= r2(a*polRot)` 做 poloidal 方向扭转。这样相当于一个截面沿圆环路径扫掠，同时绕自身翻转。

Mobius 物体分两部分。rail section 对连续局部坐标做 `p=abs(abs(p)-.25)`，生成四条平行轨道，并用 makeshift octagon SDF 控制截面。repeat ring section 则把圆周角量化为 `ringNum=32` 个 cell，用 cell 中心角 `ia` 重新构造局部坐标，生成不连续的方形环横梁。`mObjID=step(ring,rail)` 保留 rail 与 ring 的材质区别，两者用 `smin` 轻微融合。

环境地形由 `terrain(p)` 生成。它用 Nimitz 风格 triangle function `tri(fract(x)-.5)` 多层折叠/旋转，得到锯齿岩石高度。`map` 将 Mobius 物体放到 `p.y - terrain(p)` 的地面上，并用 `smax` 做出一个平坦基座区域。

渲染部分是完整 SDF raymarch：`trace` 96 步，`getNormal` 同时计算几何 edge，terrain 额外使用 Voronoi `doBumpMap` 做凹凸，物体/地面都用 triplanar texture 和 `texBump`。光照包括 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge darkening 和距离雾。

### 教学拆解建议

- 标签建议：Mobius-like object、toroidal sweep、poloidal twist、quantized rings、terrain base、triplanar bump。
- 手册中建议画出连续 rail 与角度量化 ring 的同源坐标体系。
- 可与 Shaderdough/多面体 twist 对比：本条 twist 沿圆环参数，Shaderdough 沿多面体顶点轴。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

学习要点：
- 这篇应按 Mobius-inspired SDF 装置学习，不要当严格数学莫比乌斯带教程。
- `Mobius(q)` 先用圆环角把点转到 toroidal 截面，再用 `a*polRot` 做 poloidal twist。
- 连续 rail 和量化 ring 共用同一局部坐标体系，差别在于 ring 把角度量化成 `ringNum=32` 个 cell。
- rail 使用连续角度生成多条轨道，ring 用 cell 中心角重建局部坐标生成离散横梁。
- `mObjID` 区分 rail/ring，`objID` 区分主体和地形/基座，命中后可走不同材质。
- terrain 用 triangle function 多层折叠生成岩石地形，主体与地形通过 smooth max/min 做基座融合。
- triplanar texture、Voronoi bump、edge/curvature、Fresnel 和 fog 是场景包装层，成本也主要在这里。

练习方向：
- 先实现 toroidal sweep：把点转到圆环局部截面，只画普通 torus/环面截面。调试时输出圆环角 `a`、截面坐标和到中心半径的距离，确认局部坐标体系正确。
- 加入 `a*polRot` 扭转，观察截面如何沿圆环翻转。分别测试 0、0.5、1、2 倍扭转，记录它从普通环、半翻转带到更复杂装置的变化；这里学习的是 Mobius-like 形体，不是严格拓扑证明。
- 分别实现连续 rail 和角度量化 ring，并用调试色显示 `mObjID`。连续 rail 使用原始圆环角，量化 ring 使用 cell 中心角重建局部坐标，二者共用同一套 toroidal/poloidal 坐标。
- 给 ring 数量、rail 间距和截面 primitive 做参数面板，把横梁从 8、16、32 增加到 64，观察结构密度和 aliasing。角度量化越细，越接近连续装置，但横梁的分段感会下降。
- 加入岩石地形和基座 smooth blend，确认主体如何“坐”在地面上。主体 SDF 与地形的组合要单独输出距离/材质 ID，避免 smooth blend 把装置根部吞掉。
- 最后加 triplanar bump、soft shadow、edge darkening 和 fog，比较几何主体与场景包装的贡献。纹理和雾能显著提升完成度，但学习时要先把 twist 与 ring 结构拆清。
- 增加 toroidal/poloidal 坐标可视化。输出圆环角 `a`、局部截面坐标、扭转后坐标和半径距离，帮助读者理解它不是普通世界坐标里的盒子组合。
- 做连续 rail 与量化 ring 对照。用同一局部坐标分别显示连续角度版本和 `ringNum` cell 中心角版本，解释横梁为什么能稳定围绕扭转环排列。
- 建拓扑参数矩阵。比较 `polRot`、`ringNum`、rail 间距、截面八边形半径和 smooth blend 强度，观察哪些改变整体拓扑感，哪些只是装饰密度。
- 做场景包装分解。主体白模、主体材质、terrain、base blend、triplanar bump、fog/edge darkening 逐层切换，避免把地形纹理误认为 Mobius 几何本身。
- 前端展示建议：提供坐标变换图、rail/ring ID、参数矩阵、terrain blend debug、材质层开关和“Mobius-inspired 非严格数学”说明。

## 其他信息

### 可复用技巧

- 莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。
- 连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quantize 上区分。
- `objID` 和 `mObjID` 分层记录命中部件，方便同一 SDF 场景做不同材质。
- 地形与主体可以用 smooth max/min 做基座融合，而不需要额外模型。

### 局限

- 作者说明拓扑命名不严格，文档应按“Mobius-based object”理解。
- 大量纹理 bump、Voronoi bump、soft shadow 和 AO 让单 pass 成本偏高。
- 场景风格受输入纹理影响明显。

### 二次复查记录

这条应放进“拓扑启发 SDF：toroidal sweep、poloidal twist 与量化横梁”章节。`Mobius(q)` 先把点投到 xz 平面取得圆环角 `a`，再把坐标扫到 toroidal 局部截面：旋转到圆环半径、减去 `toroidRadius`，再按 `a*polRot` 对截面做扭转。这是 Mobius-like 形体的核心。

物体由连续 rail 和量化 ring 两层组成。rail 对连续局部坐标做 `abs(abs(p)-.25)`，生成多条平行轨道；ring 则把角度量化为 `ringNum=32` 个 cell，用 cell 中心角重新构造局部坐标，得到一圈离散横梁。`mObjID` 区分 rail/ring，材质阶段可以分别处理。

场景包装也值得讲：`terrain` 用 triangle function 多层折叠做岩石地形，`map` 用 smooth max/min 做基座融合；命中后 `getNormal` 同时估计 edge/curvature，terrain 和物体再叠 triplanar texture、Voronoi bump、soft shadow、AO、Fresnel 和雾。手册中应按“Mobius-inspired object”而非严格数学莫比乌斯带来介绍。

### 质量审计记录

审计结论：这是一个 Mobius-inspired SDF 装置场景，源码没有明确统一许可证。它的重点是 toroidal sweep 加 poloidal twist，以及连续 rail 与量化 ring 共用局部坐标体系。

教学拆解应先讲 `Mobius(q)` 的坐标变换：用圆环角把点转到 toroidal 截面，再用 `a*polRot` 扭转截面。rail 使用连续角度生成多条轨道，ring 使用 `ringNum=32` 的量化角度重新构造局部坐标生成横梁。地形、基座、triplanar bump 和光照是场景包装。

质量边界：作者也提示拓扑命名不严格，应按 Mobius-like object 理解；纹理/bump/阴影成本较高。手册中应避免把它当严格数学莫比乌斯带教程。
