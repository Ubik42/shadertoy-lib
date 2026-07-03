# Terrian

```yaml
id: Xd3fR7
name: Terrian
author: EvilRyu
source_url: https://www.shadertoy.com/view/Xd3fR7
local_folder: assets/love-top-1000/000120-Xd3fR7-Terrian
thumbnail: assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_terrian_feedback_cc_by_nc_sa
draft_source: curation/generated/shaders/Xd3fR7-Terrian.md
```

## 视觉判断

这是一个雪山峡谷与水面的自然景观 shader。缩略图呈现远山、峡谷、水面反射和偏冷的天空光，整体更接近“程序地形风景”而不是单纯海面或云层。画面看起来稳定，重点在地形高度、材质分层、水面交界和远景雾化。

它适合归入“山地地形”“程序水面”“自然场景合成”“iq/Shane 风格景观”参考组。对人类学习来说，它是一个比较完整的中型自然场景：从高度场、求交、法线、水面、阴影、天空到 vignette 都有覆盖。

原始标签：fbm, cloud, water, terrian。

## 代码理解

核心渲染在 Buffer A，Image pass 只采样 Buffer A 并做轻量 vignette。源码注释标注为 CC BY-NC-SA 3.0，并提到受 iq 的 Rainforest 和 Shane 的 Dry Rocky Gorge 启发。

地形部分由 `noise()`、`cloud()`、`terrian()` 和 `terrian_normal()` 组成，`march_terrian()` 使用 Nimitz 风格的 log-bisection tracing 来找高度场交点，比简单固定步长更稳定。材质上通过高度、坡度和纹理采样混合植被、岩石和雪，`bump_mapping()`/`texcube()` 提供局部细节。

水面由 `water()`、`water_normal()` 和 `intersect_water()` 处理。命中水面后，代码会计算反射、折射、泡沫或水体颜色，并和地形、天空混合。`terrian_shadow()` 提供地形遮挡，天空和雾化部分继承了 iq Rainforest 一类的远景处理思路。

Buffer A 里还保留了可选 AA/上一帧摄像机缓存逻辑，但当前宏配置下主要表现为单帧渲染。Image pass 不改变空间结构，只负责最终屏幕调色。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 1: texture `3871...90f0.jpg`<br>0: self buffer `4dXGR8` | 0: `4dXGR8` |

## 重写简介

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

## 可复用技巧

- 高度场地形可用 log-bisection tracing 提高交点稳定性。
- 地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。
- 水面单独求交后再与地形/天空合成，结构比把水写进同一个高度场清楚。
- 远景雾、天空光和 vignette 能显著提高程序地形的空间感。
- 自反馈 buffer 可以为 AA 或摄像机历史状态预留位置，即使当前版本未完全启用。

## 局限

- 复用受 CC BY-NC-SA 3.0 约束，商业或闭源场景需要谨慎。
- `Terrian` 标题拼写保留原作，不代表通用术语。
- 场景是固定自然镜头，不是可自由编辑的大型地形系统。
- 代码综合了多个经典景观 shader 思路，作为学习样本很好，直接复制需保留来源和许可判断。

## 后续复查重点

- 二次深读可重点拆 `march_terrian()`、水面求交和材质混合。
- 可作为“地形 + 水面 + 雪线”的基准参考，和 Seascape、Dry Rocky Gorge、Mountains & Lakes 对照学习。
- 如果后续本地预览出现差异，先检查自反馈 buffer 初始化和 AA 宏。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd3fR7-Terrian.md`
- Local folder: `assets/love-top-1000/000120-Xd3fR7-Terrian`
- Thumbnail: `assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg`
