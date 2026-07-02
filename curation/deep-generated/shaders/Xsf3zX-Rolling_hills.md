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
