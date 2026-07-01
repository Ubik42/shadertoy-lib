# Supernova remnant

```yaml
id: MdKXzc
name: Supernova remnant
author: Duke
source_url: https://www.shadertoy.com/view/MdKXzc
local_folder: assets/love-top-1000/000358-MdKXzc-Supernova_remnant
render_sample: artifacts/render-samples/MdKXzc-Supernova_remnant.png
deep_status: reviewed_visual_and_code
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

