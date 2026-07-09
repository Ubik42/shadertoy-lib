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

## 二次复查记录

Ray Marching Experiment n°35 是“2D 程序图案驱动 3D SDF 位移材质”的案例。它的基础几何非常简单，几乎就是一个被半径扰动的球，但通过 cubemap 反射、折射和位移颜色混合，做出了半透明凝胶/玻璃虫壳的质感。教学时应放在 displaced SDF sphere / refractive material，而不是复杂物体建模。

`effect(vec2 g)` 来自作者旧的 2D shader 思路：把坐标缩小、随时间横向漂移、加入正弦扭曲，再从 `iChannel1` 纹理采样并经过 `smoothstep` 得到高对比图案。`displacement(vec3 p)` 直接取 `effect(p.xz)`，用颜色点积得到 `dist`，并把颜色一起返回给 `map`。因此几何位移和最终表面颜色来自同一份 2D 图案，视觉上会保持一致。

`map` 仍是球体 SDF：`dist = osphere(p, 5.-y)`，其中 `y=1.-smoothstep(...disp.x)`。这意味着纹理高低不是在真实球面 UV 上采样，而是在世界空间 `xz` 平面投影到球体上，优点是简单，缺点是某些角度会有拉伸/接缝感。raymarch 命中后 `calcNormal(p,0.1)` 用差分包含位移后的法线，`calcAO` 用 5 次外推采样增强凹凸层次。

材质层同时使用 `iChannel0` cubemap：先 `reflect(rd,n)` 得到环境反射，再用 `refract(ray,n,refr_a)` 加一层折射采样，随后乘上 BRDF 近似项，最后和 `map(p).yzw` 的位移颜色混合。这个 shader 的独特亮点是把“图案位移、环境反射、折射、AO、Fresnel”压在一个小型实验里。源码为 CC BY-NC-SA 3.0，复用需要遵守非商业和相同方式共享。

## 后续复查重点

- 教学书中与 IcePrimitives 对照：一个是位移球的表面折射，一个是透明 SDF 内部出口追踪。
- 可补“平面投影位移 vs 球面 UV 位移”的局限示意。
- 前端标签建议补 displaced-sdf-sphere、cubemap-refraction、texture-driven-geometry、cc-by-nc-sa。
## 质量审计记录

审计结论：这篇应归入 texture-driven displaced SDF sphere / cubemap refraction material。它的几何是简单球体半径位移，质感由二维图案、差分法线、AO、cubemap 反射与折射共同塑造。

教学手册中建议讲“2D 图案升级 3D 材质”的路径：`effect` 从纹理和时间扭曲生成动态图案；`displacement(p)` 直接采样 `p.xz` 并把颜色和强度返回；`map` 用 `osphere(p,5.-y)` 把强度变成球半径位移；命中后 `calcNormal` 包含位移法线，`reflect(rd,n)` 与 `refract(ray,n,refr_a)` 同时采 cubemap，再混入 displacement color。这个案例适合与 IcePrimitives 对照：一个是表面位移折射球，一个是透明几何内部处理。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。位移基于世界空间 `xz` 投影，不是严格球面 UV，复用时要注意拉伸/接缝。
