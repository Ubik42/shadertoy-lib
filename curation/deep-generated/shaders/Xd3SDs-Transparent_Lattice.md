# Transparent Lattice

```yaml
id: Xd3SDs
name: Transparent Lattice
author: Shane
source_url: https://www.shadertoy.com/view/Xd3SDs
local_folder: assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice
thumbnail: assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_transparent_lattice
draft_source: curation/generated/shaders/Xd3SDs-Transparent_Lattice.md
```

## 视觉判断

画面是半透明晶格/玻璃迷宫，许多方管和小结构重复堆叠，边缘呈白色高光，局部带绿色/灰色体积感。视觉像透明塑料或玻璃框架内部穿行。

原始标签包括：transparent, lattice。原始描述说明这是 point lit transparent lattice，并强调很多 lighting 是 fake。

## 代码理解

这是单 Image pass 的透明体积累积。`map(p)` 构造重复 lattice：先把空间按 3 单位重复，使用 `min(max(...))` 得到三向方管状结构；再按 4/3 尺度重复第二组细小对象，最后把两组距离用 `max(abs(c.x), abs(c.y))` 与 `length(c)` 混合成透明晶格的距离场。

渲染不是传统“命中一次表面后着色”，而是在 raymarch 中靠近表面阈值时累积颜色。循环最多 64 步，达到 31 层、亮度足够或距离过远时退出。每次 `abs(d)` 小于阈值附近，就计算近似法线、点光方向、漫反射、镜面、Fresnel 和距离衰减，并把这层透明表面的贡献加到 `col`。步进使用 `max(abs(d)*.75, thD*.25)`，不会严格收敛到表面，而是保持穿透式采样。

最后根据距离做雾化，再混入偏暖 vignette 和方向相关的颜色扰动，输出 `sqrt(clamp(col))`。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。

## 可复用技巧

- 透明结构可以用“阈值附近多层累积”代替复杂排序。
- 距离场重复和两套距离组合能快速构造复杂 lattice。
- 点光距离衰减、Fresnel 和镜面项叠加，可以让假透明更有体积感。
- 对 ray 起点加入少量 jitter 可缓解层状 banding。

## 局限

- 作者已说明物理性不强，透明度、光照和深度排序都是视觉近似。
- 没有真实折射或多重反射，只有表面累积高光。
- 阈值、步长和层数互相耦合，改参数容易出 banding 或过曝。

## 二次复查记录

这个条目应放在“透明材质的近似策略”章节。它不是找到最近表面后做一次透明材质，而是沿 ray 穿过 lattice 时，在 `abs(d)` 接近阈值的多个位置累积光照。这样绕开了透明几何排序问题，用多层贡献制造玻璃框架厚度。

`thD`、`layers` 和步长更新必须一起讲。`aD = (thD - abs(d)*31/32)/thD` 决定当前点离透明表面有多近；`layers` 控制最多积累多少层；`t += max(abs(d)*.75, thD*.25)` 则避免 ray 过度收敛到单一表面。这三者共同决定透明厚度、banding 和性能。

它适合与真实折射玻璃、体积雾、alpha blending 作对比。本例没有折射路径和排序，也不追求物理准确；它的学习价值在于展示“透明结构也可以用距离场阈值多层累积来假装”。对于程序晶格、能量框架、玻璃迷宫，这个套路非常实用。

## 后续复查重点

- 把 `map()` 的两层重复结构画成示意图。
- 做一版显示 layer count 的调试输出，解释透明厚度来自哪里。
- 与透明 cube field、玻璃材质、体积 fog 类条目建立对比。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd3SDs-Transparent_Lattice.md`
- Local folder: `assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice`
- Thumbnail: `assets/love-top-1000/000137-Xd3SDs-Transparent_Lattice/thumbnail.jpg`

## 质量审计记录

审计结论：这是透明晶格的距离场阈值多层累积案例，源码没有明确统一许可证。它应放在 material.transparency-sss / transparent surface accumulation 节点，而不是真实折射玻璃或体积散射。

教学拆解应分清几何和累积：`map` 用重复空间和两套距离组合生成方管 lattice；march 时并不只取最近命中，而是在 `abs(d)` 接近 `thD` 的多个位置计算法线、点光、Fresnel、镜面和衰减，把透明表面贡献逐层加到颜色中；步长 `max(abs(d)*.75, thD*.25)` 刻意避免收敛到单层表面。`layers`、`thD` 和步长共同决定透明厚度、banding 与性能。

质量边界：没有真实折射、排序、多重反射或物理 alpha；作者也说明 lighting 多为 fake。手册中应把它作为“透明结构的视觉近似策略”，并与玻璃折射 shader、体积 fog 和 alpha blending 章节对照。
