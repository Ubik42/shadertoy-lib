# RiverScape

```yaml
id: dlSGWD
name: RiverScape
author: XT95
source_url: https://www.shadertoy.com/view/dlSGWD
local_folder: assets/love-top-1000/000119-dlSGWD-RiverScape
thumbnail: assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_path_tracing_accumulation
draft_source: curation/generated/shaders/dlSGWD-RiverScape.md
```

## 视觉判断

缩略图是噪声明显但空间感很强的岩石峡湾/河道场景：两侧是程序岩壁，中间有水面或浅河，阳光从上方照入，水体和岩石有间接光、散射和反射。画面颗粒感来自 progressive path tracing 的单帧或低帧累积，而不是普通后处理噪声。

原始描述：Another pathtraced Calanque。原始标签包括：water, pathtracing, rocks, calanque。

## 代码理解

这是 Common + Buffer A + Image 的 progressive path tracing shader。

关键路径：

- Common pass 提供随机数、hash/noise、`cosineSampleHemisphere()`、`Fresnel()` 等路径追踪基础工具。
- Buffer A 的 `fractal()` 用 box-fold / sphere-fold 风格迭代生成岩体基础形状，`rock()` 再叠加切片、displacement 和地面限制形成峡湾岩壁。
- `water(p)` 是基于 y=0 的水面距离，并在靠近表面时叠加几层噪声波纹；`map(p)` 取 `rock()` 与 `water()` 的最小值。
- `trace()` 和 `trace2()` 分别用于主场景求交和岩石可见性测试；`normal()` 用 map 差分求法线。
- `sampleRockBRDF()` 对岩石做余弦半球采样，并根据 `moisture()` 概率切到镜面反射；`sampleWaterBSDF()` 用 Fresnel 在反射和折射之间随机选择。
- `pathtrace(ro, rd)` 做 3 次 bounce，遇到天空时加 `skyColor()`，命中非水面时再做一次 jittered sun visibility，水下路径用指数吸收衰减。
- Buffer A 的 `mainImage()` 每帧按像素 seed 随机 jitter，做景深采样、路径追踪和一点 light scattering，最后把当前结果加上 `texture(iChannel0, fragCoord/iResolution.xy)`，即 self-feedback 累积。
- Image pass 读取 Buffer A，用 `col / float(iFrame+1)` 做平均，再做 ACES tone mapping、轻微色彩曲线、暗角和 gamma。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dfGRr |
| Image | image | `image.glsl` | 0:buffer Buffer A | - |
| Common | common | `common.glsl` | - | - |

## 重写简介

一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。

## 可复用技巧

- Path tracing 放在 feedback buffer 中累积，Image pass 只做平均和 tone mapping，这是 Shadertoy progressive 渲染的典型结构。
- 水面 BSDF 可以先用 Fresnel 随机选择反射/折射，再逐步扩展成更完整的水体模型。
- 程序岩壁可以用 fractal 距离场 + slice + displacement 快速得到复杂自然形体。
- 文档里必须标注累积逻辑，否则前几帧噪声很容易被误判为渲染失败。

## 局限

- 需要多帧累积才好看，单帧预览会非常 noisy。
- `map(p) == water(p)` 这种判断依赖浮点结果，逻辑上可读但不够稳健，改造时更适合显式返回材质 ID。
- 没有 BVH 或真实几何资源，复杂场景扩展仍受 shader 内距离场成本限制。

## 后续复查重点

- 本地增加 progressive 预览帧数设置，保存 1/16/64/256 帧对比。
- 把 `sampleWaterBSDF()` 和 `sampleRockBRDF()` 拆到水体/岩石材质专题。
- 和海面、Seascape 类 shader 建立“水体：解析波浪 / raymarch / path tracing”对照。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dlSGWD-RiverScape.md`
- Local folder: `assets/love-top-1000/000119-dlSGWD-RiverScape`
- Thumbnail: `assets/love-top-1000/000119-dlSGWD-RiverScape/thumbnail.jpg`
