# Worms

```yaml
id: XsjXR1
name: Worms
author: iq
source_url: https://www.shadertoy.com/view/XsjXR1
local_folder: assets/love-top-1000/000209-XsjXR1-Worms
render_sample: artifacts/render-samples/XsjXR1-Worms.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是大量红、橙、米白、绿色的软管状物体交织在一起。每根管子有轻微条纹和高光，整体像近距离观察一束不断摆动的程序化虫状管线。

## 代码理解

这是单 Image pass 的 SDF raymarch。`map` 把 xz 平面每 2 个单位重复成 cell，用 hash 为每个 cell 生成相位和速度。每个 cell 内放三根沿 y 方向延伸的 cylinder，它们的 xz 坐标随 y 和时间做 cos/sincos 摆动，半径还叠加高频 `sin(200*h.y)` 形成环纹。返回值同时带距离、颜色 seed 和纵向参数。

`intersect` 做 sphere tracing，`render` 命中后计算 normal、ambient occlusion 和基于 seed 的余弦调色。管子颜色随法线、视线角和纵向条纹变化，另有一条沿管身移动的亮带，让画面像有脉冲沿着 worm 流动。相机固定在近距离俯视，AA 根据硬件性能开关，源码还包含 VR 入口。

## 重写简介

一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。

## 可复用技巧

- 对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。
- 返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹。
- 细管密集场景的读图性依赖 AO、法线朝向增亮和雾化衰减。

## 局限

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

## 二次复查记录

这条应作为“长条有机形体 / 程序管线 SDF”的案例。它不是模拟生物行为，而是在重复 cell 里生成三根沿 y 轴延伸的圆柱，并让圆柱中心在 xz 平面随 `p.y`、cell hash 和时间摆动。也就是说，复杂蠕动来自“圆柱轴线的程序位移”，不是骨骼、粒子或曲线网格。

`map` 的返回值非常值得教学：距离之外还返回 `ve` 作为 cell/颜色 seed，返回 `h.y` 作为管身纵向参数。后续 shading 用 `res.y` 做余弦调色，用 `res.z` 生成细密环纹和沿管身移动的亮带。几何命中信息直接驱动材质，这让每根 worm 的颜色、条纹和脉冲都和它所在 cell 绑定。

视觉读图性主要靠 AO、法线朝向、雾化和高光带。细管密集时，如果只上纯色会糊成一团；这里用 `calcOcc` 做近场遮蔽，用 `nor.y` 和 Fresnel-ish 项增强轮廓，再用距离雾压住远处。教学中可把它和后续的 hair、tentacle、fiber field 案例关联。

## 后续复查重点

- 标签建议：受限源码、程序软管、重复 cell、圆柱轴线摆动、纵向参数材质、VR 入口。
- 授权处理：保留文字分析和链接，不纳入可训练语料或模板库。
- 教学中应强调它是 SDF 管线动画，不是真实虫群模拟。

## 质量审计记录

审计结论：这篇应归入 restricted procedural tube field / repeated-cell cylinder-axis animation / longitudinal material parameterization。它不是生物群体模拟，而是大量 SDF 软管的程序轴线摆动和材质编码。

教学手册中建议拆 `map`：先把 `p.xz` 每 2 单位分成 cell，用 `hash(id)` 得到相位与速度，再把局部 `p.xz` 随 `p.y` 和 `iTime` 做 cosine 摆动；每个 cell 放三根沿 y 方向的 cylinder，中心再用 `sincos(p.y - ve*time*ve + phase)` 做局部扭动，半径叠加 `sin(200*h.y)` 环纹。返回值除距离外还带 `ve` 和 `h.y`，shading 用它们生成配色、细纹和沿管身移动的亮带。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只保留文字分析和链接；学习书中可讲“轴线位移生成软管场”和“命中参数驱动材质”，但不复制源码。
