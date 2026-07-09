# Rolling hills

```yaml
id: Xsf3zX
name: Rolling hills
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xsf3zX
local_folder: assets/love-top-1000/000199-Xsf3zX-Rolling_hills
render_sample: artifacts/render-samples/Xsf3zX-Rolling_hills.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 视觉判断

截图是低机位的绿色草坡，远处山丘起伏，天空发白，右上角有强烈太阳光晕。草不是一张平面贴图，近景能看到许多细碎草尖和局部模糊，画面有电影裁切黑边。

## 代码理解

代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。它先用 `Terrain` 的多层 2D noise 构造大尺度丘陵高度，`Scene` 对高度场做 ray march，命中后用二分细分提高地面交点精度。

草的关键在 `GrassBlades`。地形命中后并不直接上色，而是沿当前视线进入一个更细的草状距离场 `DE`，循环 15 步积累 grass alpha。`DE` 结合 Voronoi、噪声和风动 sin 偏移，产生白色草尖和绿色叶片密度；`CircleOfConfusion` 根据距离给出采样半径，让远处草自然变成模糊块。最后有天空雾、阳光 glare、gamma、饱和度和暗角。

## 重写简介

一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片柔软草地和远处雾化山丘。

## 可复用技巧

- 大地形和细草可以分两阶段：先找高度场交点，再局部进入细密草场。
- 对草这种高频结构，按距离增加模糊半径比硬采样更稳定。
- 电影黑边和强镜头光晕会显著增强简单地形的成片感。

## 局限

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 草场依赖很多经验参数，换比例或镜头后需要重调。

## 二次复查记录

这条应作为“高度场地形 + 局部草叶体积”的自然场景案例。它先用 `Terrain` 的三层 2D noise 生成大尺度丘陵，`Scene` 用高度差 `p.y - Terrain(p.xz)` 前进，并在命中后用二分细分获得更准交点。这个阶段只负责地形轮廓，不直接解决草的高频细节。

草是第二阶段。`TerrainColour` 在命中地面后调用 `GrassBlades(pos, dir, mat, dis)`，沿视线进入 `DE` 定义的草密度场再走 15 步。`DE` 把地形基准高度、噪声高度、Voronoi 草尖和风动 sin 偏移混合起来，返回距离、绿色叶片密度和白色草尖 seed。`CircleOfConfusion` 根据距离扩展采样半径，使远处草由细线自然退化成模糊块。

教学中重点是“两级细节预算”：大地形用较稳定的高度场 raymarch，草叶只在已命中地面附近追加局部 marching。再叠加雾、太阳 glare、电影黑边和后期调色，简单丘陵就能变成有镜头感的草坡。

## 后续复查重点

- 标签建议：CC BY-NC-SA、地形高度场、草叶体积、Voronoi 草尖、Circle of Confusion、电影后期。
- 教学中应把 Terrain trace 与 GrassBlades trace 明确分层。
- 可与海面高度场、森林 impostor、粒子草和 shell grass 技术对比。

## 质量审计记录

审计结论：这篇应归入 heightfield terrain plus local grass volume / distance-aware grass filtering / CC BY-NC-SA cinematic landscape。它不是大规模真实植被系统，而是把丘陵高度场和局部草叶 marching 分开预算的自然场景案例。

教学手册中建议按两级细节讲：`Terrain` 用三层 2D noise 生成大尺度起伏，`Scene` 按 `p.y - Terrain(p.xz)` 前进，并在命中后用 `BinarySubdivision` 细化地面交点；命中后 `TerrainColour` 再调用 `GrassBlades`，沿视线在 `DE` 定义的草密度场中最多走 15 步。`DE` 混合地形基准高度、噪声高度、Voronoi 草尖和风动 sine 偏移，`CircleOfConfusion` 随距离扩大采样半径，让远处草由细碎线条退化成稳定模糊块。最后用雾、太阳 glare、电影裁切和后期调色完成镜头感。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。草叶依赖大量经验参数和固定低机位视角；学习书中应把它作为“地形先命中、草只局部细化”的预算策略，而不是通用草地渲染方案。
