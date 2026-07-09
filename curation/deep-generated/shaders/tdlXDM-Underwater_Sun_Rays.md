# Underwater Sun Rays

```yaml
id: tdlXDM
name: Underwater Sun Rays
author: greenbird10
source_url: https://www.shadertoy.com/view/tdlXDM
local_folder: assets/love-top-1000/000134-tdlXDM-Underwater_Sun_Rays
thumbnail: assets/love-top-1000/000134-tdlXDM-Underwater_Sun_Rays/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_underwater_surface_shafts_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是从水下仰视水面的场景。画面上方是一层起伏水面，左上有强烈的青白色入射光，水体从浅青过渡到深蓝，空间里散布许多小气泡和悬浮微粒。最重要的视觉线索是水面折射后的光束：它不是一根硬边光柱，而是被水波打散成柔软、缓慢变化的亮带。

这个 shader 不是完整海洋渲染，也不是纯后处理滤镜。它把几种技术合在一个单 pass 里：用高度场近似水面，用短步数 raymarch 找到水面命中点，用法线和折射计算水面亮度，再用屏幕空间 fbm 叠加水下光束和气泡扰动。

它适合放在“水体场景的分层构造”章节。学习价值在于看懂一个水下画面可以分成四层：水面几何、表面法线、体积光近似、悬浮气泡。每一层都不是物理上完整的模拟，但组合后能形成可信的水下空间。

源码声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 许可。它没有外部纹理输入，所有噪声和图案都由 GLSL 生成。

## 代码理解

`hash` 和 `noise` 是基础 2D value noise。`map_octave` 是水面波形的核心，它参考了 Seascape 的 wave octave 思路：先把 `uv` 加上噪声扰动，再旋转坐标，然后在 `sin` 与 `cos` 的绝对值之间混合，最后得到一层有交叉波纹感的高度贡献。

`map(vec3 p)` 把水面看成一个隐式高度场：

```glsl
vec2 uv = p.xz + iTime/2.;
...
return val + 3.0 - p.y;
```

可以理解为：`p.xz` 决定水面水平位置，多个 octave 叠加出波浪高度，`p.y` 是射线当前高度。函数返回值穿过 0 的位置就是水面边界。代码叠加了两组方向相反、时间相反的波形，让水面不像单向滚动的条纹。

`raymarch` 名字叫 raymarch，但更像二分查找水面交点。它在 `l=0` 到 `r=26` 的范围内取中点，检查 `map(ro + rd * mid)` 的符号，然后缩小区间。因为这里的目标是找一张水面高度场的交点，不需要标准 sphere tracing 的 signed distance 步长。16 次迭代已经足够得到稳定的水面边界。

法线由近似有限差分得到：

```glsl
float eps = 1./iResolution.x;
vec3 px = p + vec3(eps, 0, 0);
vec3 pz = p + vec3(0, 0, eps);
return normalize(vec3(map(px), eps, map(pz)));
```

在命中点附近 `map(p)` 接近 0，因此 `map(px)` 和 `map(pz)` 可以近似表示 x/z 方向的高度变化。这个法线不精确，但对于水面漫反射和折射高光已经够用。

主函数里相机在 `ro = vec3(0.,0.,2.)`，射线方向由屏幕坐标压缩后指向 `-z`。`uv += bubble(uv, 12.) + bubble(uv, 24.)` 并不是直接把气泡画上去，而是在气泡格子命中时返回一个小的屏幕空间位移，让水面采样和光线方向发生轻微扰动，因此气泡更像水体里的折射粒子。

水面颜色先在深蓝和青蓝之间按 `diffuse` 混合，再加一个高指数亮斑：

```glsl
float diffuse = dot(getNormal(hitPos), rd) * 0.5 + 0.5;
color = mix(seaColor, vec3(15,120,152)/255., diffuse);
color += pow(diffuse, 12.0);
```

折射光来自 `refract(hitPos-lightPos, getNormal(hitPos), 0.05)` 和视线方向的点积。它不是严格物理折射，但能把水面法线变化转换成青白色的局部亮带。

`lightShafts` 完全是屏幕空间近似：先把坐标旋转一个角度，再对两组相反时间方向的 fbm 求和，并乘上 x/y 方向的软 mask。这样得到的光束会随时间变化，但不会真正被几何遮挡。最后做简单 tone map 和 vignette，让画面中心更亮、边缘更暗。

## 重写简介

一个水下仰视场景 shader。它用程序波形高度场表示水面，通过二分式 raymarch 找到水面交点，再用近似法线、折射项和高光模拟水波聚光；屏幕空间 fbm 负责柔软光束，气泡函数负责局部折射扰动，最终用青蓝色调和暗角组织成完整的 underwater mood。

在学习地图里，它是“水体效果不是一个算法，而是一组层”的案例。水面、光束、气泡、调色分别很简单，但它们各自贡献不同视觉线索，组合后才像一张完整水下画面。

## 教学拆解

建议按六步读：

1. 先读 `map_octave`。理解它如何用三角函数和噪声做出交叉波纹。
2. 再读 `map`。把 `val + 3.0 - p.y` 看成水面高度场，而不是一般 SDF。
3. 再读 `raymarch`。重点是它用二分法找高度场交点，不依赖真实距离估计。
4. 再读 `getNormal`。看懂命中点附近的 `map` 采样如何变成水面法线。
5. 再读 `lightShafts` 和 `bubble`。它们是屏幕空间层，负责气氛和局部扰动。
6. 最后读调色、tone map 和 vignette。水下感很大一部分来自色彩空间的统一控制。

练习时可以先关闭 `lightShafts`，只保留水面；再关闭 `bubble`，观察气泡对画面扰动的贡献；最后把 `raymarch` 的 `steps` 从 16 改低，体会交点精度对水面边缘稳定性的影响。

## 可复用技巧

- 水面可以先作为高度场求交，不一定写成完整三维 SDF。
- 对高度场求交时，二分查找比 sphere tracing 更容易稳定。
- 用两组相反方向的波叠加，可以避免水面运动显得单向和机械。
- 屏幕空间 fbm 光束适合做廉价 underwater god rays。
- 气泡不一定直接画圆点，也可以作为折射扰动层影响背后的水面和光照。

## 局限

- 光束是屏幕空间近似，不会根据水面几何真实遮挡或体积散射。
- 气泡层主要是视觉扰动，不是粒子系统，也没有真实上浮轨迹模拟。
- 水面法线是轻量近似，适合这类柔和场景，不适合近距离写实水面。
- 许可为 CC BY-NC-SA 3.0，商用或二次分发要按许可规则处理。

## 二次复查记录

### 学习定位

这个条目适合放在“水体效果分层构造”章节。它的教学重点是水下画面可以由多个便宜层叠出来：高度场水面、近似法线、折射高光、屏幕空间光束、气泡扰动和青蓝调色。

### 源码确认

源码标注 CC BY-NC-SA 3.0，并注明 wave/raymarch 灵感来自 Seascape。`map_octave` 生成交叉波纹，`map` 叠两组相反时间方向的波并返回 `val + 3.0 - p.y`。`raymarch` 用 16 次二分找水面高度场交点，`getNormal` 用 x/z 微偏移估计法线。`lightShafts` 是旋转屏幕坐标上的双向 fbm，`bubble` 返回局部 uv 位移，最终在 tone map 和 vignette 后统一成水下氛围。

### 和相邻案例的区别

它和 `Simpler dither godrays` 都生成光束，但本条目把光束嵌入水下环境，并由水面法线和气泡扰动提供上下文。它和写实海洋不同，水面只是一个有限高度场边界，光束并不经过真实体积积分。

### 学习建议

练习时按层关闭：先只显示水面颜色，再加折射高光，再加 `lightShafts`，最后加气泡扰动。教学中应强调 `raymarch` 这里是二分高度场求交，不是标准 SDF sphere tracing。

## 质量审计记录

审计结论：这是水下仰视场景的分层构造案例，源码标注 CC BY-NC-SA 3.0。它应放在 natural.water-ocean / underwater layered lighting 节点，而不是完整海洋、真实体积散射或后处理滤镜。

教学拆解应按层讲：`map_octave/map` 用多组反向波构成水面高度场，`raymarch` 实际是二分求交，`getNormal` 用高度场差分估法线；折射/高光把水波法线转成亮带；`lightShafts` 是屏幕空间 fbm 光束，`bubble` 返回局部 uv 位移作为折射扰动；最后青蓝调色、tone map 和 vignette 统一水下氛围。每层都简单，组合后才成立。

质量边界：光束不受真实几何遮挡，气泡不是粒子系统，水面法线也偏轻量。手册中应做逐层开关对比：水面、折射高光、光束、气泡扰动。
