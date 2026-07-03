# You Are Here

```yaml
id: fdSGRy
name: You Are Here
author: tdhooper
source_url: https://www.shadertoy.com/view/fdSGRy
local_folder: assets/love-top-1000/000127-fdSGRy-You_Are_Here
thumbnail: assets/love-top-1000/000127-fdSGRy-You_Are_Here/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/fdSGRy-You_Are_Here.md
```

## 视觉判断

本地缩略图是一个云中漂浮木平台上的橙色双人沙发，背景是浅蓝天空和风格化旋涡云。它不是普通云天空或抽象纹理，而是 4k executable graphics 风格的完整程序场景：精细 SDF 沙发、木地板、云背景和多帧路径追踪收敛共同构成画面。

原始标签包括：revision2021。

原始描述线索说明它是 Revision 2021 4k Executable Graphics entry 的 polished 版本。源码注释还解释了沙发皱褶、木纹和云的构造方式：边缘皱褶来自圆角/平滑并集半径调制，布料纹理由高频 sine warp 产生，木纹是同心圆加 sine 扭曲，云由六边形排列中的空间旋涡叠加而成。

## 代码理解

代码结构为 self-feedback buffer + image，复杂度为 medium-high。`Buffer A` 做场景 SDF、路径追踪和逐帧累积；`Image` 对累积结果做曝光、gamma、ACES 和调色输出。

主要技术归类应收敛为：4k executable graphics、SDF furniture modeling、procedural sofa wrinkles、wood grain shader、stylized procedural clouds、Monte Carlo path tracing、multi-bounce accumulation、ACES color grading。

- GLSL 行数：735
- GLSL 字节数：20483
- 主要函数名：`Luma`, `aces`, `calcNormal`, `cloud`, `cloudDist`, `draw`, `env`, `erot`, `fBox`, `fBox2`, `fHalfCapsule`, `getConeSample`, `getSampleBiased`, `hash12`, `hash22`, `hash31`, `mainImage`, `ortho`, `pR`, `pReflect`, `rndunit`, `scatterclouds`, `skyTex`, `smax`, `smin`, `smoothbump`, `sum`, `swirl`, `unlerp`, `vmax`, `vmax2`, `vmin2`, `voronoi`, `warp`

- bufferReads: 2
- textureSamples: 0
- loops: 9
- noiseMentions: 2
- raymarchMentions: 4
- sdfMentions: 4
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `skyTex` 先通过多层 `swirl` 和六边形/Voronoi 布局扭曲云团，形成背景中装饰性的卷云。
- `fSofa` 是主几何：用 box、half capsule、smooth min/max、reflection 和大量 sine 调制构建扶手、坐垫、靠背、缝线、布料皱褶和颜色变化。
- `shadeModel` 根据 `model.id` 切换材质；木地板会按格子生成 floorboards，并用 hash 和同心/sine 扭曲制造木纹和粗糙度变化。
- `march` 对 `map` 做 SDF 步进，`calcNormal` 做四面体法线估计。
- `draw` 是路径追踪循环，最多 6 次 bounce；每次按材质 specular 概率选择漫反射或粗糙反射方向，并对太阳做 cone sample 直接光与遮挡测试。
- `mainImage` 在鼠标未按下时读取上一帧 buffer 累加，所以画面需要多帧收敛；最终 Image pass 用 sample count 归一化并做 color grading。

## 重写简介

You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。

## 可复用技巧

- 对 SDF 圆角和平滑并集半径做细小调制，可以低成本生成布料边缘皱褶。
- 高密度 sine warp 作用在模型空间，可模拟沙发布料纹理；木纹则可用同心距离场再叠 sine 扭曲。
- 复杂静物可以用短路径追踪 + buffer 累积获得柔和光照，不必写完整离线渲染器。
- 直接光使用 cone sample，能让阴影和高光有轻微面积光质感。
- 把场景渲染和最终调色拆成 Buffer/Image，便于保存 raw accumulation 并统一做 ACES/gamma。

## 局限

- 画质依赖多帧累积，初始帧会有噪声。
- 几何参数高度手调，适合作为建模方法参考，不适合直接参数化复用。
- 沙发、木纹和云的实现都围绕固定构图优化，换相机角度时需要重新检查瑕疵。

## 后续复查重点

- 本地截图应记录 settle frame 数，避免把未收敛噪声当作布料纹理。
- 可单独整理 `fSofa` 的模块示意图：扶手、坐垫、缝线、布料调制、木平台。
- 如果做 AI 生成提示，应强调“程序化沙发静物 + 云中平台 + path traced accumulation”。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fdSGRy-You_Are_Here.md`
- Local folder: `assets/love-top-1000/000127-fdSGRy-You_Are_Here`
- Thumbnail: `assets/love-top-1000/000127-fdSGRy-You_Are_Here/thumbnail.jpg`
