# Phyllotaxes

```yaml
id: wllczX
name: Phyllotaxes
author: tdhooper
source_url: https://www.shadertoy.com/view/wllczX
local_folder: assets/love-top-1000/000143-wllczX-Phyllotaxes
thumbnail: assets/love-top-1000/000143-wllczX-Phyllotaxes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/wllczX-Phyllotaxes.md
```

## 视觉判断

Phyllotaxes 是一个多肉植物 / 莲座叶序的路径追踪作品：多个 succulent bloom 以螺旋叶片排布占满画面，叶片带粉紫、蓝绿、灰白色调，表面有细小斑点、边缘染色、景深和柔和全局光。

原始标签包括：plant, phyllotaxis, succulent, exegfx, nova2020。

原始描述线索：4k executable graphics entry for Nova 2020

它的核心不是普通自然景观，而是 phyllotaxis 叶序建模、SDF 叶片塑形、多 bounce 随机采样和逐帧累积。静态缩略图能体现最终效果，但代码学习价值主要在 `Buffer A`。

## 代码理解

代码结构是 SDF succulent model + path tracing accumulation + final color grading，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。

- GLSL 行数：674
- GLSL 字节数：18128
- 主要函数名：`Luma`, `aces`, `basisMatrix`, `bokeh`, `calcCellData`, `calcNormal`, `calcPhyllotaxis`, `fbm`, `getConeSample`, `getSampleBiased`, `hash`, `hash12`, `hash22`, `hash31`, `hash33`, `mainImage`, `noise31`, `ortho`, `pR`, `rangec`, `shade`, `smax`, `smin`, `voronoi3`

- bufferReads: 3
- textureSamples: 0
- loops: 9
- noiseMentions: 8
- raymarchMentions: 3
- sdfMentions: 3
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

核心链路：

- `calcPhyllotaxis` 根据 `vec2(5,8)` 生成旋转和缩放矩阵，把球面角坐标映射到叶序网格。
- `mBloom` 把局部点转成经纬角 cell，遍历邻近 3x3 cell，调用 `calcCellData` 得到叶片位置和生长时间，再用 `leaf` 生成每片叶子的 SDF。
- `leaf` 通过 smooth min/max、wedge、slice、point 等参数控制叶片厚度、尖端、弯曲和边缘，`BloomSpec` 则定义不同植物的大小、宽度、厚度、颜色倾向。
- `map` 组合三组 bloom：大莲座、左侧偏长叶片、前景小莲座，形成缩略图里的三团植物。
- `Buffer A` 做最多 4 bounce 的路径追踪：`march` 找 SDF 命中，`shade` 用 Voronoi、fbm 和 cell 参数生成叶片斑点/边缘色，再向太阳方向采样阴影并进行 diffuse bounce。
- `Buffer B` 把 `Buffer A` 每帧样本累加，`Image` 用 `iFrame+1` 求平均后做 lift/gain/gamma、luma mix、ACES。

## 重写简介

Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄影感”的高质量案例。复刻时建议先做 phyllotaxis cell 布局和单片叶 SDF，再做多 bloom 组合；路径追踪、bokeh 和后期调色可以后置。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- phyllotaxis 不必显式生成 mesh，角坐标 cell + 邻域遍历就能在 SDF 中排布叶片。
- 把“叶片几何参数”和“植物整体布局参数”分成 `leaf` 与 `BloomSpec`，便于生成多个品种。
- Voronoi + fbm 适合做多肉叶片的斑点、粉霜、边缘染色。
- 用独立 buffer 累积路径追踪样本，再由 image pass 做摄影调色，是静态高质量 shader 的通用结构。
- bokeh jitter 直接扰动相机原点，可以低成本制造景深。

## 局限

- 依赖逐帧累积，低帧数会噪声明显；预览截图需要等待足够样本。
- SDF 叶片是视觉拟合，不是植物学精确建模；叶片交叠和遮挡靠局部参数调出来。
- `Common` 只放预览宏，真正逻辑集中在 `buffer_a.glsl`；前端不要误导用户去看 common。
- thumbnail: assets/love-top-1000/000143-wllczX-Phyllotaxes/thumbnail.jpg
- no external media dependency detected

## 后续复查重点

- 可抽取 `calcPhyllotaxis`、`leaf`、`mBloom` 为“程序化叶序建模”技术页。
- 前端源码入口应优先展示 `buffer_a.glsl` 的 modeling 区和 `Image` 的 ACES 调色。
- 如果做生成任务，可把它标记为“植物/多肉/叶片 SDF/路径追踪”参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wllczX-Phyllotaxes.md`
- Local folder: `assets/love-top-1000/000143-wllczX-Phyllotaxes`
- Thumbnail: `assets/love-top-1000/000143-wllczX-Phyllotaxes/thumbnail.jpg`
