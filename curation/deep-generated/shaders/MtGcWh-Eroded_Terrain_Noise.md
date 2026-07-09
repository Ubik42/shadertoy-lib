# Eroded Terrain Noise

```yaml
id: MtGcWh
name: Eroded Terrain Noise
author: clayjohn
source_url: https://www.shadertoy.com/view/MtGcWh
local_folder: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise
thumbnail: assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_eroded_terrain_noise_mit_mixed
draft_source: curation/generated/shaders/MtGcWh-Eroded_Terrain_Noise.md
```

## 视觉判断

默认画面是灰度 heightmap：中心向外放射出像水流侵蚀形成的细密沟壑，视觉上接近侵蚀地形的高度/法线图。源码注释说明注释掉 `#define HEIGHTMAP` 后可以看 3D terrain visualization，打开 `SHADED` 可做基本着色。

原始标签包括：noise, raytrace, derivative, erosion。它更像 procedural noise 研究样本，而不是完成的景观渲染。

## 代码理解

这是 Buffer A + Image 两段结构。Buffer A 生成高度和法线数据：`noised()` 来自 iq 的 2D gradient noise with analytic derivatives，返回 value 和导数；`erosion()` 改写自 guil 的 Gavoronoise，加入方向输入并返回解析导数。`mountain()` 先用 fbm 生成基础高度和斜率，再取导数 curl 得到“沿坡下流”的方向，把这个方向传给多层 erosion noise，并让后一层方向受前一层 erosion 导数影响，形成分叉沟壑。

Buffer A 输出 `vec4(h.xyz,1)`，其中 x 是高度，y/z 近似法线或导数编码。Image pass 默认 `#define HEIGHTMAP`，所以直接显示 `texture(iChannel0, uv).xxxw`。如果关闭 HEIGHTMAP，`march()` 会从一个固定相机沿高度图步进，做极简 3D heightfield visualization；如果打开 `SHADED`，则按高度分层调色并用法线做简单光照。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

## 可复用技巧

- 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。
- 每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。
- 高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。
- 用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。

## 局限

- Buffer A 主体为 MIT，但 `erosion()` 改写自 CC BY-NC-SA 3.0 的 Gavoronoise，复用时要区分组件授权。
- 默认输出只是 heightmap，不是完整地形场景；3D 模式也只是简单步进展示。
- `march()` 固定 0.001 步长、最多 1400 步，主要用于调试而非高性能 terrain renderer。

## 二次复查记录

这个条目应放在“程序地形的算法研究”章节。它不是完成的景观渲染，而是把侵蚀纹理的生成过程放到 Buffer A 中，默认 Image pass 只展示 heightmap。对学习者来说，这比直接看最终山景更有价值，因为可以专注理解高度、导数和沟壑方向如何生成。

核心思想是“导数决定侵蚀方向”。基础 `noised()` 返回高度和解析导数，代码从导数里构造沿坡向下的方向，再把方向传给改写后的 Gavoronoise；每层 erosion 的导数还会继续影响下一层方向，于是沟壑自然分叉，而不是简单叠加随机线纹。

手册中要把它和 `Foggy Mountains 2` 区分开：后者是气氛场景，本例是 height/noise 算法工具。这里的 Buffer A 输出高度和导数数据，Image pass 可在 heightmap、3D visualization、shaded map 之间切换，适合教学“先做地形数据，再谈渲染”。

## 后续复查重点

- 在知识库中标记“MIT + CC BY-NC-SA adapted component”的混合授权。
- 把 analytic derivative noise、Gavoronoise、erosion direction 三者关系拆成学习笔记。
- 可生成 heightmap/3D/shaded 三种模式截图，帮助人类理解宏开关。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MtGcWh-Eroded_Terrain_Noise.md`
- Local folder: `assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise`
- Thumbnail: `assets/love-top-1000/000125-MtGcWh-Eroded_Terrain_Noise/thumbnail.jpg`

## 质量审计记录

审计结论：这是程序地形侵蚀噪声的算法工具条目，应放在 natural.terrain-landscape / derivative driven erosion noise 节点。它默认展示 heightmap，不是完成景观；教学重点是解析导数如何驱动沟壑方向。

教学拆解应从 Buffer A 开始：`noised()` 提供带解析导数的基础 gradient noise；`mountain()` 先生成基础高度和斜率，再由导数构造沿坡方向；改写自 Gavoronoise 的 `erosion()` 接收方向并返回导数，每一层 erosion 的导数继续影响下一层方向，于是沟壑会分叉并顺坡流动。Buffer 输出高度和导数/法线数据，Image pass 可用宏切换 heightmap、简单 3D visualization 或 shaded map。

质量边界：主体为 MIT，但 erosion 组件改写自 CC BY-NC-SA 3.0，需要混合授权标记；3D march 只是调试展示。手册中应把它作为“先生成地形数据，再讨论渲染”的算法页。
