# Ray Marching Experiment n°35

```yaml
id: 4t2SWW
name: Ray Marching Experiment n°35
author: aiekick
source_url: https://www.shadertoy.com/view/4t2SWW
local_folder: assets/love-top-1000/000225-4t2SWW-Ray_Marching_Experiment_n_35
render_sample: artifacts/render-samples/4t2SWW-Ray_Marching_Experiment_n_35.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个光滑反射/折射的球状物体，表面被环形凸起和块状位移切成类似糖果或虫壳的层次。背景为灰紫色 cubemap/环境反射，主体有红褐、橙和黄色透明感。

## 代码理解

`effect` 从 2D texture 生成动态图案，`displacement(p)` 把这个图案映射到 3D 点的 `xz` 平面，并输出位移强度和颜色。`map` 本质上仍是球体 SDF：`dist = osphere(p, 5.-y)`，其中 `y` 由 displacement 控制，所以球面半径被纹理凹凸改变。

命中后 `calcNormal` 用差分法线，`calcAO` 做简单环境遮蔽。材质部分同时采样 cubemap 的 `reflect(rd,n)` 与 `refract(ray,n,refr_a)`，再混入 displacement 颜色和 BRDF 光照，因此画面像半透明、折射、表面带纹理浮雕的球体。

## 重写简介

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

## 可复用技巧

- 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。
- 球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。
- 同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。
- `map` 返回距离和颜色信息，后续材质能与几何位移保持一致。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 位移基于 `p.xz`，不是严格无缝球面 UV，特定角度可能有拉伸。
- 分类时应标为 displaced SDF sphere / reflective refractive material。
