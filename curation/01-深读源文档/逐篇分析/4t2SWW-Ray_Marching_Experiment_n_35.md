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

## 简介

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

## 视觉理解

截图是一个光滑反射/折射的球状物体，表面被环形凸起和块状位移切成类似糖果或虫壳的层次。背景为灰紫色 cubemap/环境反射，主体有红褐、橙和黄色透明感。

## 代码理解与教学拆解

### 当前代码阅读

`effect` 从 2D texture 生成动态图案，`displacement(p)` 把这个图案映射到 3D 点的 `xz` 平面，并输出位移强度和颜色。`map` 本质上仍是球体 SDF：`dist = osphere(p, 5.-y)`，其中 `y` 由 displacement 控制，所以球面半径被纹理凹凸改变。

命中后 `calcNormal` 用差分法线，`calcAO` 做简单环境遮蔽。材质部分同时采样 cubemap 的 `reflect(rd,n)` 与 `refract(ray,n,refr_a)`，再混入 displacement 颜色和 BRDF 光照，因此画面像半透明、折射、表面带纹理浮雕的球体。

### 教学拆解建议

- 教学书中与 IcePrimitives 对照：一个是位移球的表面折射，一个是透明 SDF 内部出口追踪。
- 可补“平面投影位移 vs 球面 UV 位移”的局限示意。
- 前端标签建议补 displaced-sdf-sphere、cubemap-refraction、texture-driven-geometry、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

学习要点：
- 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。
- 球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。
- 同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。
- map 返回距离和颜色信息，后续材质能与几何位移保持一致。

练习方向：
- 先把 `effect(vec2)` 当作 2D 图案单独显示，确认时间漂移、纹理采样和 `smoothstep` 如何形成位移 mask。这个案例的 3D 形态来自一个已有 2D 动态图案，先看平面效果能帮助理解后续半径位移为什么会出现分层纹理。
- 在 `displacement(p)` 中只采 `p.xz` 平面，调试位移强度和颜色如何同时传给 `map()`。位移强度影响球体半径，颜色信息影响材质混合；几何和材质来自同一个图案源，因此表面起伏和颜色变化能保持一定一致性。
- 用 `osphere(p, 5.-y)` 做半径位移球，比较 noise=0 的光滑球与加入图案后的分层虫壳/凝胶表面。基础几何仍是球，复杂感来自半径被图案推拉；这个思路比完整建模简单，但很适合做虫壳、凝胶、晶体或异形球体。
- 命中后分别打开差分法线、AO、cubemap reflection、cubemap refraction 和 displacement color，记录每层对半透明质感的贡献。差分法线让位移参与光照，AO 增加凹陷层次，reflection/refraction 提供玻璃或凝胶感，位移颜色则让图案不只影响形状。
- 最后尝试球面 UV 位移替代 `p.xz` 投影，观察接缝、拉伸和材质一致性的改善或代价。世界空间 `xz` 投影实现简单，但在球体侧面和背面可能拉伸或接缝；球面 UV 更贴合表面，但需要处理极点和纹理连续性。
- 增加材质贡献剥离图。按 base sphere、displacement normal、AO、reflection cubemap、refraction cubemap、displacement color、Fresnel/BRDF 七层输出，说明“半透明凝胶感”不是单一折射项。
- 做位移投影诊断。把 `p.xz` 投影坐标、采样到的 2D 图案、映射后的半径变化和球面上的拉伸区域同屏显示，帮助学习世界空间投影的优缺点。
- 建 raymarch 性能视图。输出步数、命中距离、法线差分采样次数和 AO 采样次数，比较光滑球与位移球的成本差异。
- 做资源 fallback。cubemap 缺失时用 procedural environment，纹理缺失时用 hash/noise 图案，让前端能区分“材质退化”与“shader 逻辑错误”。
- 前端展示建议：提供 material layer toggles、projection compare、cubemap/refraction A/B、step heatmap、license badge 和“平面投影非球面 UV”提示。

## 其他信息

### 可复用技巧

- 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。
- 球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。
- 同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。
- `map` 返回距离和颜色信息，后续材质能与几何位移保持一致。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 位移基于 `p.xz`，不是严格无缝球面 UV，特定角度可能有拉伸。
- 分类时应标为 displaced SDF sphere / reflective refractive material。

### 二次复查记录

Ray Marching Experiment n°35 是“2D 程序图案驱动 3D SDF 位移材质”的案例。它的基础几何非常简单，几乎就是一个被半径扰动的球，但通过 cubemap 反射、折射和位移颜色混合，做出了半透明凝胶/玻璃虫壳的质感。教学时应放在 displaced SDF sphere / refractive material，而不是复杂物体建模。

`effect(vec2 g)` 来自作者旧的 2D shader 思路：把坐标缩小、随时间横向漂移、加入正弦扭曲，再从 `iChannel1` 纹理采样并经过 `smoothstep` 得到高对比图案。`displacement(vec3 p)` 直接取 `effect(p.xz)`，用颜色点积得到 `dist`，并把颜色一起返回给 `map`。因此几何位移和最终表面颜色来自同一份 2D 图案，视觉上会保持一致。

`map` 仍是球体 SDF：`dist = osphere(p, 5.-y)`，其中 `y=1.-smoothstep(...disp.x)`。这意味着纹理高低不是在真实球面 UV 上采样，而是在世界空间 `xz` 平面投影到球体上，优点是简单，缺点是某些角度会有拉伸/接缝感。raymarch 命中后 `calcNormal(p,0.1)` 用差分包含位移后的法线，`calcAO` 用 5 次外推采样增强凹凸层次。

材质层同时使用 `iChannel0` cubemap：先 `reflect(rd,n)` 得到环境反射，再用 `refract(ray,n,refr_a)` 加一层折射采样，随后乘上 BRDF 近似项，最后和 `map(p).yzw` 的位移颜色混合。这个 shader 的独特亮点是把“图案位移、环境反射、折射、AO、Fresnel”压在一个小型实验里。源码为 CC BY-NC-SA 3.0，复用需要遵守非商业和相同方式共享。

### 质量审计记录

审计结论：这篇应归入 texture-driven displaced SDF sphere / cubemap refraction material。它的几何是简单球体半径位移，质感由二维图案、差分法线、AO、cubemap 反射与折射共同塑造。

教学手册中建议讲“2D 图案升级 3D 材质”的路径：`effect` 从纹理和时间扭曲生成动态图案；`displacement(p)` 直接采样 `p.xz` 并把颜色和强度返回；`map` 用 `osphere(p,5.-y)` 把强度变成球半径位移；命中后 `calcNormal` 包含位移法线，`reflect(rd,n)` 与 `refract(ray,n,refr_a)` 同时采 cubemap，再混入 displacement color。这个案例适合与 IcePrimitives 对照：一个是表面位移折射球，一个是透明几何内部处理。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。位移基于世界空间 `xz` 投影，不是严格球面 UV，复用时要注意拉伸/接缝。
