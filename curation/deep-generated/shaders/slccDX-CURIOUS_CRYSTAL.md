# CURIOUS CRYSTAL

```yaml
id: slccDX
name: CURIOUS CRYSTAL
author: alro
source_url: https://www.shadertoy.com/view/slccDX
local_folder: assets/love-top-1000/000128-slccDX-CURIOUS_CRYSTAL
thumbnail: assets/love-top-1000/000128-slccDX-CURIOUS_CRYSTAL/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_refractive_crystal_volume
draft_source: curation/generated/shaders/slccDX-CURIOUS_CRYSTAL.md
```

## 视觉判断

画面是透明切面晶体，内部有蓝、橙、粉色雾状结构，外表带法线细节和 cubemap 反射/折射。它像玻璃宝石里封存了彩色云雾或另一个空间。

原始标签包括：3d, volumetric, glass, transparent, ice, translucent, gem, transmission, crystal。原始描述以档案物品口吻讲述 strange places on the far side。

## 代码理解

这是 Common + Buffer A + Buffer B + Image 的折射晶体 shader。Buffer A 在前几个像素存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态，用于鼠标旋转观察。Buffer B 在第一帧或分辨率变化时生成噪声 atlas：R/G 通道存相邻 z layer 的 3D Perlin 噪声，B 通道存 2D 噪声 normal map。

Image pass 的外形是一个多面切割晶体。`getSDF()` 从大球开始，用 7 组旋转平面通过 `opSmoothSub()` 切出侧面、顶部和底部切面。`distanceToScene()` 先用正 SDF 找近表面，再在晶体内部用负 SDF 找远表面。`getNormal()` 算几何法线，`getDetailNormal()` 用 Buffer B 的 B 通道做 triplanar normal detail。

材质核心在 `getEnvironment()`：进入晶体时根据 IOR=2.0 折射 ray，在远表面再次折射到 cubemap；如果发生全反射则改用 reflect。同时 `getInterior()` 沿晶体内部做 20 步体积采样，`getInternalDensity()` 读取 3D Perlin atlas 并结合中心/顶部 mask 形成内部彩色密度，`lightRay()` 做短程光线衰减。最终 `shading()` 用 Fresnel 在内部透射颜色和表面反射 cubemap 之间混合，最后 ACES 和 gamma 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap `/media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg`<br>0:buffer Buffer A<br>2:buffer Buffer B | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:texture `/media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg`<br>2:buffer Buffer A<br>0:buffer self-feedback | 0:XsXGR8 |

## 重写简介

一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积分形成玻璃宝石效果。

## 可复用技巧

- 宝石外形可用球体减去多组旋转平面得到，参数比 mesh 更易程序化。
- 用正/负 SDF 两次 marching 可以找入射点和出射点，估算介质厚度。
- 3D 噪声 atlas + triplanar normal map 能同时服务内部体积和表面细节。
- Fresnel 混合环境反射和内部透射，是透明材质的基本结构。

## 局限

- 依赖 cubemap 和外部噪声纹理，资源缺失时效果退化明显。
- 内部体积只有 20 步，复杂细节靠噪声和调色补足。
- IOR 和全反射处理是视觉近似，没有完整多次折射路径。

## 后续复查重点

- 在前端标注 cubemap 资源和 Buffer B atlas 的作用。
- 做外形 SDF、normal map、内部密度三张调试图。
- 与液态玻璃/透明材质条目建立直接参考关系。

## 二次复查记录

### 学习定位

这个条目应放在“透明介质 + 内部体积”的进阶章节。它比单纯玻璃/钻石多了一层内部散射密度：外表用切面 SDF 和 Fresnel 建立晶体边界，内部用 3D 噪声 atlas 和短步数积分制造彩色云雾。

### 源码确认

源码中 Buffer A 只写前四个像素，保存鼠标、极角、相机位置、分辨率变化和鼠标状态。Buffer B 首帧或分辨率变化时生成 6x6 tile 的 3D Perlin atlas，R/G 通道表示相邻 z 层，B 通道给表面 normal detail。Image pass 的 `getSDF` 用球体减 7 组旋转平面，`distanceToScene` 先找近表面，再在 `getEnvironment` 中用负 SDF 找远表面；`getInterior` 20 步采样内部密度并做 Beer-Lambert 衰减。

### 和相邻案例的区别

它和 `A lonely diamond...` 都是透明宝石方向，但钻石强调多次切面折射和色散，本条目强调体积内容与表面细节。它也和普通体积云不同，体积被限制在晶体外壳内部，并通过 IOR/Fresnel 与环境贴图耦合。

### 学习建议

教学时建议分三层输出：只显示 SDF 命中外形，只显示 Buffer B normal/noise atlas，只显示 `getInterior` 的颜色。练习可以把 `STEP_COUNT`、`DENSITY` 和 `IOR` 分别调低，理解体积密度、折射强度和表面反射之间的平衡。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/slccDX-CURIOUS_CRYSTAL.md`
- Local folder: `assets/love-top-1000/000128-slccDX-CURIOUS_CRYSTAL`
- Thumbnail: `assets/love-top-1000/000128-slccDX-CURIOUS_CRYSTAL/thumbnail.jpg`

## 质量审计记录

审计结论：这是透明折射外壳与内部体积密度结合的进阶材质案例，应放在 material.reflection-refraction-fresnel / refractive volume object 节点。它不是单纯玻璃宝石，而是外部切面晶体、cubemap 折射/反射、内部 3D noise atlas 和 Beer-Lambert 积分共同构成的透明介质。

教学拆解应按三层输出：外形层用球体和多组旋转平面 smooth subtraction 切出 gem；介质边界层用正 SDF 找入射面，再用负 SDF 找出射面，IOR=2.0 控制折射，全反射时转 reflect，Fresnel 混合环境反射和透射；内部层由 Buffer B 生成 Perlin atlas 与 normal detail，`getInterior()` 20 步采样彩色密度并做衰减。Buffer A 只承担相机/鼠标状态保存。

质量边界：依赖 cubemap 和噪声 atlas，内部体积步数较低，多次折射路径是视觉近似。手册中应把它作为液态玻璃、宝石、透明容器体积效果的重点参考。
