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
```

## 简介

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

## 视觉理解

默认画面是灰度 heightmap：中心向外放射出像水流侵蚀形成的细密沟壑，视觉上接近侵蚀地形的高度/法线图。源码注释说明注释掉 `#define HEIGHTMAP` 后可以看 3D terrain visualization，打开 `SHADED` 可做基本着色。

原始标签包括：noise, raytrace, derivative, erosion。它更像 procedural noise 研究样本，而不是完成的景观渲染。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Image 两段结构。Buffer A 生成高度和法线数据：`noised()` 来自 iq 的 2D gradient noise with analytic derivatives，返回 value 和导数；`erosion()` 改写自 guil 的 Gavoronoise，加入方向输入并返回解析导数。`mountain()` 先用 fbm 生成基础高度和斜率，再取导数 curl 得到“沿坡下流”的方向，把这个方向传给多层 erosion noise，并让后一层方向受前一层 erosion 导数影响，形成分叉沟壑。

Buffer A 输出 `vec4(h.xyz,1)`，其中 x 是高度，y/z 近似法线或导数编码。Image pass 默认 `#define HEIGHTMAP`，所以直接显示 `texture(iChannel0, uv).xxxw`。如果关闭 HEIGHTMAP，`march()` 会从一个固定相机沿高度图步进，做极简 3D heightfield visualization；如果打开 `SHADED`，则按高度分层调色并用法线做简单光照。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

### 教学拆解建议

- 在知识库中标记“MIT + CC BY-NC-SA adapted component”的混合授权。
- 把 analytic derivative noise、Gavoronoise、erosion direction 三者关系拆成学习笔记。
- 可生成 heightmap/3D/shaded 三种模式截图，帮助人类理解宏开关。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：进阶样本。

学习说明：

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

学习要点：
- 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。
- 每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。
- 高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。
- 用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。
- 它默认是算法/heightmap 工具，不是完成风景；学习重点应放在导数、方向和沟壑生成。
- 组件授权混合，复用时要把 MIT 部分和 CC BY-NC-SA 改写部分分开记录。

练习方向：
- 先实现带解析导数的 2D gradient noise，把高度、x 导数、y 导数分别输出到 RGB。普通 height noise 只能告诉你哪里高，带导数的 noise 还能告诉你坡面朝哪里变化；侵蚀沟壑的方向感正是建立在这个梯度信息上。
- 用基础高度导数构造顺坡方向，只显示方向场，确认沟壑会沿坡面流动。可以把方向编码成 HSV 或小箭头调试图，观察山脊、山谷和坡面上的流向如何变化。若方向场不连续，后续 erosion 纹理会像随机裂纹，而不是顺地形下切的沟道。
- 写一层 direction-aware erosion noise，让沟线受方向控制，而不是随机覆盖在地形上。练习时先固定一条方向，再接入真实导数方向，对比沟壑从“统一斜纹”变成“跟随地形”的过程。这里的核心是把噪声坐标沿坡向拉伸或偏移，模拟水流长期切割的痕迹。
- 叠加多层 erosion，并让上一层导数影响下一层方向，观察分叉沟壑如何出现。每一层不仅增加高度细节，也会改变后续层的流向，这会自然生成主沟、支沟和细碎纹理。建议输出每一层的高度增量和导数增量，避免把所有层混在一起后只看到一张复杂灰度图。
- 在 Image pass 中做 heightmap、shaded map、简易 3D visualization 三个开关，作为算法调试面板。heightmap 用于检查数据，shaded map 用于检查法线和沟壑可读性，3D visualization 用于确认高度场在透视下是否有可信地形结构。它默认是地形数据工具，不是完成风景作品。
- 在知识库中标注混合授权：基础 Buffer A 主体和改写自 Gavoronoise 的 erosion 组件需要分开记录。复用时应优先学习“导数驱动侵蚀”的方法，而不是直接复制整段代码；若要沉淀为本地工具函数，需要把 MIT 部分与 CC BY-NC-SA 改写部分拆开。

- 增加解析导数噪声面板。显示 `noised()` 的 height、dx、dy、gradient direction、slope magnitude 和基础 terrain，让学习者理解侵蚀并不是后期贴图，而是依赖高度导数构造方向场。
- 做侵蚀方向场 viewer。由基础导数构造的顺坡方向、HSV/箭头编码、流向连续性和方向异常区域可视化，用来检查沟壑是否沿着合理的地貌坡向生长。
- 建 erosion layer stack。每层 Gavoronoise/erosion 高度增量、导数增量、方向更新、主沟/支沟/细纹贡献逐层显示，把复杂地形拆成可解释的多尺度沉积。
- 做输出模式对照。HEIGHTMAP、SHADED、3D visualization、normal/derivative debug 和 fixed-step march 结果并排，让用户区分“算法高度场”和“最终景观渲染”的不同学习对象。
- 前端展示建议：提供 derivative-noise inspector、flow-direction field viewer、erosion-octave stack、heightmap/shaded/3D mode switch、mixed-license badge 和“算法 heightmap 工具非完成景观”提示。

## 其他信息

### 可复用技巧

- 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。
- 每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。
- 高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。
- 用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。

### 局限

- Buffer A 主体为 MIT，但 `erosion()` 改写自 CC BY-NC-SA 3.0 的 Gavoronoise，复用时要区分组件授权。
- 默认输出只是 heightmap，不是完整地形场景；3D 模式也只是简单步进展示。
- `march()` 固定 0.001 步长、最多 1400 步，主要用于调试而非高性能 terrain renderer。

### 二次复查记录

这个条目应放在“程序地形的算法研究”章节。它不是完成的景观渲染，而是把侵蚀纹理的生成过程放到 Buffer A 中，默认 Image pass 只展示 heightmap。对学习者来说，这比直接看最终山景更有价值，因为可以专注理解高度、导数和沟壑方向如何生成。

核心思想是“导数决定侵蚀方向”。基础 `noised()` 返回高度和解析导数，代码从导数里构造沿坡向下的方向，再把方向传给改写后的 Gavoronoise；每层 erosion 的导数还会继续影响下一层方向，于是沟壑自然分叉，而不是简单叠加随机线纹。

手册中要把它和 `Foggy Mountains 2` 区分开：后者是气氛场景，本例是 height/noise 算法工具。这里的 Buffer A 输出高度和导数数据，Image pass 可在 heightmap、3D visualization、shaded map 之间切换，适合教学“先做地形数据，再谈渲染”。

### 质量审计记录

审计结论：这是程序地形侵蚀噪声的算法工具条目，应放在 natural.terrain-landscape / derivative driven erosion noise 节点。它默认展示 heightmap，不是完成景观；教学重点是解析导数如何驱动沟壑方向。

教学拆解应从 Buffer A 开始：`noised()` 提供带解析导数的基础 gradient noise；`mountain()` 先生成基础高度和斜率，再由导数构造沿坡方向；改写自 Gavoronoise 的 `erosion()` 接收方向并返回导数，每一层 erosion 的导数继续影响下一层方向，于是沟壑会分叉并顺坡流动。Buffer 输出高度和导数/法线数据，Image pass 可用宏切换 heightmap、简单 3D visualization 或 shaded map。

质量边界：主体为 MIT，但 erosion 组件改写自 CC BY-NC-SA 3.0，需要混合授权标记；3D march 只是调试展示。手册中应把它作为“先生成地形数据，再讨论渲染”的算法页。
