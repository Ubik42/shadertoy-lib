# Supernova remnant

```yaml
id: MdKXzc
name: Supernova remnant
author: Duke
source_url: https://www.shadertoy.com/view/MdKXzc
local_folder: assets/love-top-1000/000358-MdKXzc-Supernova_remnant
render_sample: artifacts/render-samples/MdKXzc-Supernova_remnant.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_sphere_nebula_supernova_remnant_quality
```

## 视觉判断

截图是黑色星空中的橙红色超新星残骸。中心有明亮白橙光核，周围是破碎火焰状丝状云，外缘有暗红尘埃和大量微弱星点。

## 代码理解

单 Image pass 的球形体积云。`RaySphereIntersect` 先把采样限制在一个大球体内，避免全空间无效 march。密度由 `NebulaNoise` 产生：它把一个盘状衰减项、fbm 纹理噪声和 `SpiralNoiseC` 螺旋噪声叠加，形成残骸的丝状、卷曲、放射结构。

主循环沿射线在球内步进，采样 `map` 得到密度，并用 `computeColor` 按密度和半径给介质上色：中心偏亮白，外缘偏橙红/暗尘。代码还从键盘输入读取几个键值调整相机距离，并在末尾做 filmic tonemapping。描述中提到它基于 Dusty nebula 4，并额外给 filaments 加 emission light。

## 重写简介

一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。

## 可复用技巧

- 用球相交限定体积 march 范围，是星云/云团类 shader 的基础优化。
- 螺旋噪声适合制造丝状、旋卷、放射的 nebula 结构。
- 密度和半径双变量调色能区分核心、外缘和暗尘。

## 局限

- 不是物理超新星残骸模拟，缺少真实冲击波和光谱模型。
- 基于其他 nebula shader 改造，后续应在数据库里标注衍生来源。
- 动画较弱，作者描述也提到还在思考如何 animate。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique、interaction-audit 和 preview-capability-gap；需要标注它与 Dusty nebula 4 的衍生关系和键盘预览边界。
- Pass / 状态结构：单 Image pass，输入两张 texture 和 keyboard。没有 buffer、模型、视频、musicstream、sound 或 volume。
- 核心算法：`RaySphereIntersect()` 限定球形采样区间；`NebulaNoise()` 组合 texture/fbm 与 `SpiralNoiseC()` 生成丝状残骸密度；`map()` 返回体积密度，主循环沿射线累积颜色/alpha；`computeColor(density,radius)` 给中心白橙亮核、外缘红尘和 filament emission 分配颜色，最后走 Hable filmic curve。键盘 1/2/3 改变相机距离/缩放。
- 资源判断：texture 是噪声/细节源；keyboard 只用于视距控制。视觉主体是程序体积星云，不依赖真实天文数据。
- 当前预览问题：静态截图没有覆盖键盘缩放状态，也不能展示作者提到的未来动画方向；它是艺术化 remnant，不是物理冲击波模拟。
- 知识库用途：适合作为“sphere-bounded nebula raymarch”“spiral noise filaments”“emissive supernova remnant coloring”“衍生 shader 标注”的案例。

## 质量审计记录

这篇应归到“球形体积星云 / 超新星残骸 / 螺旋噪声丝状结构”。本地样张显示黑色星空中的橙红发光残骸、中心亮核和破碎丝状边缘；视觉主体是程序体积云，不是真实天文数据或物理冲击波模拟。

源码先用 `RaySphereIntersect()` 限定 raymarch 区间，避免在球外无效采样；`NebulaNoise()` 组合盘状密度、纹理 fbm 和 `SpiralNoiseC()`，`map()` 返回体积密度；主循环在球内累计颜色和 alpha，`computeColor(density, radius)` 用密度和半径区分白橙亮核、红尘和外缘，末尾可走 Hable filmic curve。`iChannel1` 是 keyboard，只控制 1/2/3 缩放视距。

教学上它适合和 Dusty Nebula、Star Nest、Magnetismic 对照，说明“星云体积”可以有球形边界、螺旋噪声、发光核心和背景星点等不同组织方式。源码明确基于多篇 shader，并标注 CC BY-NC-SA 3.0；手册里应保留衍生关系和非商用相同方式限制。
