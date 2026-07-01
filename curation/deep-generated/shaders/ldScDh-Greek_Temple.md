# Greek Temple

```yaml
id: ldScDh
name: Greek Temple
author: iq
source_url: https://www.shadertoy.com/view/ldScDh
local_folder: assets/love-top-1000/000357-ldScDh-Greek_Temple
render_sample: artifacts/render-samples/ldScDh-Greek_Temple.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是山海远景中的希腊神庙。右侧前景是柱廊和石阶，左侧远处有岛屿、海湾和暖色阳光。场景看起来像完整 3D 建筑渲染，但源码说明很多光照和远景是为当前镜头手工调过的。

## 代码理解

多 pass：Buffer A 渲染主场景，Image pass 主要读取 Buffer A 并加 vignette。`terrain` 从纹理采样生成远处地形，并有 false perspective 的处理。`temple` 是核心 SDF 建筑函数：柱子用重复盒/圆柱类距离场排列成 9x5 阵列，柱身有正弦凹槽和高度扰动，地板、台阶、屋顶、石块通过多个 `sdBox`/rhombus/重复操作组合。

`map` 在地形和神庙之间取最近距离并返回材质 id，`intersect` 做 256 步 raymarch。光照不是通用 PBR：源码头部明确说没有 GI，前景和背景用了不同太阳方向，AO 与 bounce lighting 大量手工绘制。`calcShadow` 和 `calcOcclusion` 提供基础阴影/遮蔽，`skyColor` 负责夕阳天空和远雾。它是一个“为固定镜头优化的程序插画场景”。

## 重写简介

一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。

## 可复用技巧

- 建筑类 SDF 可以用重复柱、盒体、倒角和局部扰动快速搭出可信结构。
- 为固定构图手工调 AO/bounce light，是 shader 插画常见且有效的做法。
- 主渲染放在 Buffer A，Image pass 只做最终后处理，便于分离场景和出片。

## 局限

- 源码头部明确禁止用于训练 AI 模型，也限制再发布和二次使用；本文档仅作本地理解。
- 光照和远景大量面向当前镜头调参，泛化成自由相机需要重做。
- 地形是 false perspective，不是真实可漫游的大地形系统。

