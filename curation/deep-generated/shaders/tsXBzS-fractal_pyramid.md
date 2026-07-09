# fractal pyramid

```yaml
id: tsXBzS
name: fractal pyramid
author: bradjamesgrant
source_url: https://www.shadertoy.com/view/tsXBzS
local_folder: assets/love-top-1000/000668-tsXBzS-fractal_pyramid
render_sample: artifacts/render-samples/tsXBzS-fractal_pyramid.png
deep_status: reviewed_visual_and_code_short_folded_fractal_glow_quality
```

## 视觉判断

本地截图可信。画面是紫色背景中的对称发光结构，像由很多小菱形/金字塔碎片围成的拱门。中央有蓝白雾光，边缘碎片强烈发光，整体不是实体表面写实渲染，而是 raymarch 中累积的发光密度。

## 代码理解

单 Image pass，无外部输入，源码非常短。`map` 是核心：在 8 次循环中持续旋转 `p.xz`、`p.xy`，再对 `p.xz` 取绝对值并减去 0.5。这个“旋转 + 折叠 + 平移”的空间折叠会把一个简单距离估计复制成对称的分形碎片。

`rm` 做 64 步 raymarch，但它不是只在命中处着色。每一步都会按 `palette(length(p)*0.1)/(400*d)` 累积颜色，距离越近发光越强；最后 alpha 也来自 `1/(d*100)`。所以截图中的紫蓝光晕是沿射线积分出来的，不是后期 bloom。

## 重写简介

一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。

## 可复用技巧

- `abs` 折叠空间可以用很少代码制造镜像重复结构。
- 把 raymarch 每步的距离反比累加到颜色里，可以得到自然 glow。
- 调色板用位置长度驱动，能让近似单一结构产生渐变层次。
- 相机绕原点旋转比移动物体更省事，适合抽象分形展示。

## 局限

- 距离估计并不严格，视觉目标是发光形态而不是精确几何。
- 没有材质、阴影、法线或真实表面光照。
- 结构较单一，主要依赖折叠参数和颜色来变化。

## 二次复查记录

这篇适合放在“空间折叠分形 / 距离场发光”的基础案例里。它的价值不是建模出一个真实金字塔，而是用极短代码说明：只要在空间里反复做旋转、取绝对值折叠和平移，就能把一个简单距离估计变成对称的分形结构。

`map()` 是全部形体来源。循环 8 次里先按时间旋转 `p.xz` 和 `p.xy`，再对 `p.xz` 取 `abs()` 并减去 `0.5`。`abs` 会把负半空间折回正半空间，等价于不断把空间镜像复制；平移则让折叠后的结构偏离原点，形成一层层菱形/金字塔碎片。最后的 `dot(sign(p),p)/5.` 更像经验距离估计，不是严格 SDF。

`rm()` 的重点也不是“走到表面后着色”。每一步都用 `palette(length(p)*.1)/(400.*d)` 往颜色里加能量，距离越小贡献越大；只有 `d < 0.02` 或太远时退出。这使它更接近沿射线穿过发光密度场，而不是普通硬表面 raymarch。截图里紫蓝色光晕就是这个逐步累积形成的。

手册中可把它和 `Octagrams` 放在同一小节。两者都用距离值做发光积分，但本篇的复杂度来自迭代折叠，`Octagrams` 的复杂度来自 SDF box 的周期重复与组合。学习顺序可以是：先理解 `abs` 镜像折叠，再理解周期 cell，最后再进入 Mandelbox、Kleinian、Menger 等更复杂 fractal DE。

复用时要明确边界：这类 shader 很适合生成符号感、神秘感、舞台背景和 procedural glow，但不适合直接拿来做有法线、阴影、材质控制的实体几何。若要做实体版本，需要重新定义严格距离函数和法线估计。

## 后续复查重点

- 与其它短代码分形条目统一“distance estimator / glow accumulation / strict SDF”的术语。
- 可在教学书里加一张空间折叠示意：rotate -> abs fold -> translate -> repeat。
- 前端可把 `map()` 和 `rm()` 标为源码跳转重点。

## 质量审计记录

这篇主分类应是“几何/空间重复与折叠”或“抽象分形发光”，不要当作实体金字塔建模。预览中的碎片拱门和紫蓝 glow 来自空间折叠后的距离反比累积，不是表面材质、阴影或后期 bloom。

源码极短，适合教学“折叠比 primitive 数量更重要”：`map` 在 8 次循环里旋转 `p.xz`、`p.xy`，对 `p.xz` 取绝对值并减去常量，完成镜像复制和平移；`rm` 每步都按 `palette(length(p)*.1)/(400.*d)` 累积发光，因此射线靠近结构但未真正命中时也会贡献颜色。

源码未见明确许可证注释，索引里不要自动推断可复用授权。手册中可把它作为短代码分形入门样本，用来衔接后续 Mandelbox/Kleinian/Menger 等更严格的 fractal distance estimator。
