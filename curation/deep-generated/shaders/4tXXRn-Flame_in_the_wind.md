# Flame in the wind

```yaml
id: 4tXXRn
name: Flame in the wind
author: kuvkar
source_url: https://www.shadertoy.com/view/4tXXRn
local_folder: assets/love-top-1000/000135-4tXXRn-Flame_in_the_wind
thumbnail: assets/love-top-1000/000135-4tXXRn-Flame_in_the_wind/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_wind_flame_texture_fbm_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一束孤立火焰：中心是接近白色的高温火舌，外层过渡到黄、橙、红，底部有一点蓝色冷焰，背景里有暗红色光晕和轻微颗粒。火焰顶部向一侧弯曲，轮廓不是稳定蜡烛形，而像被风持续推着摆动。

这个 shader 不追求复杂燃烧模拟，也没有体积 raymarch。它的核心是“用一个透明度轮廓画火焰，再用噪声去扭曲轮廓”。因此它适合放在“程序火焰与发光轮廓”章节，作为火焰入门案例：学习者可以清楚看到火焰效果并不一定从流体方程开始，先把形状、颜色、透明度和扰动组织好，就能得到很有说服力的火苗。

它依赖一张外部噪声纹理，单 Image pass 输出。资源依赖很轻，但不是完全无贴图程序噪声。源码使用纹理采样构造简化 fbm，所以数据库里应标记为 texture-assisted procedural flame。

## 代码理解

源码只有 90 行，结构非常直接。`fbm` 并没有自己实现 hash noise，而是对 `iChannel1` 的噪声纹理做三次采样：

```glsl
n  = (texture(iChannel1, uv).r - 0.5) * 0.5;
n += (texture(iChannel1, uv * 2.0).r - 0.5) * 0.5 * 0.5;
n += (texture(iChannel1, uv * 3.0).r - 0.5) * 0.5 * 0.5 * 0.5;
```

这相当于一个低成本多频噪声：第一层给大形扰动，后两层给细节。因为噪声来自纹理，视觉稳定性和速度都很好，缺点是必须带着这张 noise texture。

`mainImage` 先把屏幕坐标转到中心坐标，并用宽高比校正 y 轴。`_uv` 保留原始屏幕空间坐标，`uv` 则会被后续形变。火焰高度由：

```glsl
float variationH = fbm(vec2(iTime * .3)) * 1.1;
```

随时间缓慢变化。这里把时间作为噪声坐标，让火焰顶端的截断高度不断抖动，所以火焰不会像静态水滴形。

真正制造风吹火焰的是这一段：

```glsl
float f = fbm(uv * 0.1 + offset);
float l = max(0.1, length(uv));
uv += rotz(((f - 0.5) / l) * smoothstep(-0.2, .4, _uv.y) * 0.45) * uv;
```

它先从缓慢向上移动的噪声场里取一个扰动值 `f`，再把当前坐标绕原点旋转。`(f - 0.5)` 决定旋转方向，`1/l` 让中心附近的扰动更强，`smoothstep(-0.2, .4, _uv.y)` 让扰动主要发生在火焰中上段。注意这里不是 `uv = rot(...) * uv`，而是 `uv += rot(...) * uv`，所以它像是在原坐标上叠加一份旋转后的坐标，轮廓会被更明显地挤压和弯曲。

火焰轮廓本身非常简单：

```glsl
float flame = 1.3 - length(uv.x) * 5.0;
```

这其实只根据横向距离定义宽度，再用高度方向的 `smoothstep` 裁掉上部。经过 `pow(flame, 3.)` 后，中心更亮、边缘更暗，形成火焰透明度和亮度一起衰减的效果。底部蓝焰来自 `blueflame = pow(flame * .9, 15.0)`，高指数让蓝色只留在很窄的高亮底部区域。

颜色层从黄白核心、红色外焰、蓝色底焰依次混合。最后用 `fragColor *= flame` 和 `fragColor.a = flame` 把火焰轮廓当作 alpha mask，再把背景光晕和火焰按 alpha 混合。末尾的 `rand` 只是非常轻的颗粒噪声，用来打破过于平滑的渐变。

## 重写简介

一个低成本程序火焰 shader。它用噪声纹理构造三层 fbm，让火焰高度和火舌轮廓随时间变化；再用基于噪声的坐标旋转制造风吹弯曲；火焰主体由横向距离场、`smoothstep` 高度裁切和幂函数亮度曲线组成。颜色上用白黄核心、红橙外焰、底部蓝焰和背景光晕共同塑造热感。

在学习地图里，它是“先做对轮廓和透明度，再补扰动和发光”的好例子。它没有真实流体，但把火焰最重要的视觉线索拆成了几个清楚模块：形状、摆动、颜色、alpha、halo、grain。

## 教学拆解

建议按五步读：

1. 先读 `fbm`。确认它是 texture-assisted fbm，不是纯 hash noise。
2. 再读坐标初始化。看懂 `_uv` 和 `uv` 的区别，后面很多裁切仍然依赖未形变坐标。
3. 再读 `uv += rotz(...) * uv`。这是火焰被风吹弯的关键，也是这个 shader 最值得学习的坐标形变。
4. 再读 `flame` 和 `blueflame`。它们展示了怎样用简单标量场分出火焰主体和底部冷焰。
5. 最后读颜色混合、alpha 和 halo。火焰不是只画一块亮色，周围的红色光晕决定了它是否像发光体。

练习时可以先把 `rotz` 形变关掉，只看静态火焰轮廓；再调大 `offset` 的时间速度，观察火焰抖动；最后修改 `pow(flame, 3.)` 和 `pow(..., 15.0)` 的指数，理解核心亮度和蓝焰宽度如何变化。

## 可复用技巧

- 用纹理噪声快速搭建 fbm，可以把学习重点放在形状设计上。
- 用噪声控制坐标旋转，比直接水平偏移更容易得到卷动、扭动的火舌轮廓。
- 火焰轮廓可以先从一维横向距离开始，再用高度 mask 裁切，而不必一开始写复杂 2D SDF。
- alpha、颜色和亮度共用同一个火焰标量场，可以自然保证边缘透明、中心高亮。
- 独立的 halo 层能显著增强发光体存在感，尤其适合火焰、魔法能量、等离子体等效果。

## 局限

- 依赖一张噪声纹理，本地渲染和知识库迁移时必须保留 `iChannel1` 资源。
- 它是视觉火焰小品，不模拟烟、热扰动、燃料、浮力或真实流体。
- 火焰轮廓主要由横向距离生成，形体变化范围有限，适合单束火苗，不适合大面积火海。
- 源码未看到明确许可声明，复用到工程前需要单独检查授权。
