# Abstract Terrain Objects

```yaml
id: ttXGWH
name: Abstract Terrain Objects
author: Shane
source_url: https://www.shadertoy.com/view/ttXGWH
local_folder: assets/love-top-1000/000247-ttXGWH-Abstract_Terrain_Objects
render_sample: artifacts/render-samples/ttXGWH-Abstract_Terrain_Objects.png
deep_status: reviewed_visual_and_code
```

## 简介

一个抽象科幻地形装置 shader。它在程序化山地上重复摆放倒角方环/torus 类金属对象，通过 raymarch、对象 ID、软阴影、AO、bump 和反射 pass 做出荒漠地景与镜面几何融合的 Beeple 风格画面。

## 视觉理解

截图是粉灰色山地上的镜面几何装置：巨大金属框架、反射板和抽象 torus/方环结构像被放在荒漠地形中。画面有强烈 Beeple 式科幻装置感，重点是地形和反光几何的融合。

## 代码理解与教学拆解

### 当前代码阅读

地形由 `surfaceFunc`/`h`/`fbm` 一组噪声函数生成，相机沿 `path(z)` 前进，并用平滑地形高度让镜头跟随起伏。`objects(p)` 把空间按网格重复，将对象放到地形高度附近，再用 `distT` 和 `distP` 构造大半径和小半径距离，形成类似方形 torus/倒角环的 chrome 对象。

`map` 同时返回地形和对象的最小距离，并把二者距离存进全局 `objID`，后续用来判断命中材质。主渲染做了第一次 raymarch、法线、bump、软阴影、AO 和着色；当命中 chrome 对象或边界附近时，还会追加反射 pass，让装置反射地形和天空。

### 教学拆解建议

- 教学书中和 Seascape/Terrain heightfield、chrome object、selective reflection pass 交叉引用。
- 可补“保存 objID 后如何驱动材质与反射分支”的流程图。
- 前端标签建议补 terrain-scene-composition、repeated-chrome-objects、selective-reflection-pass。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个抽象科幻地形装置 shader。它在程序化山地上重复摆放倒角方环/torus 类金属对象，通过 raymarch、对象 ID、软阴影、AO、bump 和反射 pass 做出荒漠地景与镜面几何融合的 Beeple 风格画面。

学习要点：
- 场景 SDF 可同时保留“地形距离”和“对象距离”，后面据此做材质和反射分支。
- 把对象位置绑定到地形采样高度，能让几何装置自然落在起伏地面上。
- 二次反射 pass 不必覆盖全场，只对高反射对象或边界附近启用。
- 路径函数同步驱动相机、灯光和场景 wrap，可保持运动镜头稳定。

练习方向：
- 先单独实现 `path(z)`，让相机、look-at、灯光和 map 坐标共享同一条弯曲路径；调试时画出路径中心线和相机前进方向，确认镜头运动与场景 wrap 没有错位。
- 分别显示 `surfaceFunc` 高度、`surfaceFuncCam` 平滑相机高度和 trench 距离，理解为什么相机高度要用更平滑的低频地形，而不是直接贴着高频地面抖动。
- 把 `objects(p)` 里的重复 cell、地形贴合高度、`distT/distP` 倒角方环拆成三个 debug 视图；先只看对象放置，再看对象 SDF，最后再接回地形，避免重复逻辑和几何逻辑互相干扰。
- 让 `map` 同时保存 terrain/object 距离到 `objID`，用调试色标出地形、金属对象和边界区域；材质 ID 是后续 chrome、bump、反射和雾化分支的组织核心。
- 只在 chrome 对象或对象/地形边界开启 `traceRef` 二次反射，比较全局反射、局部反射和无反射的成本/画面差异；这个案例适合说明复杂场景不必全局多弹光追。
- 给地形和金属对象分别做材质调试：地形看高度/bump/AO，金属看反射方向、Fresnel 和环境色。两类材质的可信度来源不同，不应放进同一套参数里调。
- 复刻一组镜头：低机位沿 path 前进、远处雾化、金属装置重复出现。观察路径函数如何同时服务构图、运动稳定和场景连续性。
- 最后在笔记里写清它是“程序地形 + 抽象反射装置 + 选择性反射 pass”的大型场景组织案例；灵感来源和授权边界要独立标注，不包装成通用 terrain engine。

## 其他信息

### 可复用技巧

- 场景 SDF 可同时保留“地形距离”和“对象距离”，后面据此做材质和反射分支。
- 把对象位置绑定到地形采样高度，能让几何装置自然落在起伏地面上。
- 二次反射 pass 不必覆盖全场，只对高反射对象或边界附近启用。
- 路径函数同步驱动相机、灯光和场景 wrap，可保持运动镜头稳定。

### 局限

- 注释说明灵感来自 Beeple/Mike Winkelmann 图像，公开使用时注意风格来源和素材边界。
- 代码较长且全局状态较多，直接改造需要先拆分场景、材质、后期。
- 反射 pass 是效果优先的近似，不是物理精确光线追踪。

### 二次复查记录

Abstract Terrain Objects 是“程序地形 + 重复抽象装置 + 选择性反射 pass”的完整场景样本。它不是单纯地形 shader，也不是单个金属物体 demo，而是把 camera path、terrain height、对象重复、材质 ID、阴影/AO、bump、天空和二次反射组织到一个 Beeple 式科幻地景里。教学时应放在 scene composition / terrain with objects，而不只是 SDF primitive。

地形由 `h/hLow/surfaceFunc` 生成。`h` 叠加 triangle noise 层，`surfaceFunc` 把高度转成地表距离并额外挖出 trench；`surfaceFuncCam` 用更平滑的低频高度驱动相机高度，避免镜头跟随高频地形抖动。`path(z)` 同步偏移相机、look-at、灯光和 `map` 里的世界坐标，让镜头沿弯曲路线前进时，地形和对象始终在同一条路径空间里。

对象部分的关键是 `objects(p)`。空间先按 `sc=vec3(16,4,4)` 在 z 方向重复，取 cell center 的地形高度 `surfaceFunc(ip)`，把金属装置放到地面附近；`distT` 定义大半径截面的 diamond/square-like toroidal axis，`distP` 定义小半径倒角方形截面，组合后形成类似倒角方环/抽象 torus 的 chrome 装置。`map` 同时保存 terrain/object 两个距离到 `objID`，后续通过 `svObjID` 判断材质和是否需要反射。

反射是这条最值得学习的工程取舍。第一 pass 做完整 trace、法线、bump、soft shadow 和 AO；如果命中 chrome 对象或对象/地形边界附近，再沿 `reflect(rd,sn)` 做较低精度 `traceRef`，得到反射颜色；若没有开启 `THIRD_PASS`，第三次反射用 sky 近似。这样能在金属装置上得到明显环境反射，同时避免对全场都做多弹光追。地形 bump 只在 `svObjID==0` 时启用，金属保持光滑。

复用时应先拆模块：terrain height、object repetition、material/object ID、first pass lighting、reflection pass、sky/postprocess。注释明确说明灵感来自 Beeple/Mike Winkelmann 图像，教学书里可以作为“风格参考如何转成程序场景结构”的案例，但公开作品需要注意风格来源和授权边界。

### 质量审计记录

审计结论：这篇应归入大场景组织 / 程序地形与抽象反射装置。它的核心不是某个 torus primitive，而是 terrain height、路径空间、重复对象、材质 ID 和选择性反射 pass 如何共同组成一个完整镜头。

教学手册中建议强调三条工程线：`path(z)` 同步相机、灯光和距离场坐标，避免镜头移动时场景错位；`surfaceFuncCam` 用更平滑的低频地形高度驱动相机，避免高频抖动；`map` 同时保存 terrain/object 距离到 `objID`，命中 chrome 对象或边界附近时才触发 `traceRef` 反射 pass。这个设计能说明复杂场景不一定全局多弹光追，反射可以按材质和边界局部开启。

质量边界：源码说明灵感来自 Beeple/Mike Winkelmann，且未见明确开源许可证，公开复用要确认授权和风格边界。教学书中可把它作为“风格参考如何落成程序场景结构”的案例，但不要把它包装成通用 terrain engine。
