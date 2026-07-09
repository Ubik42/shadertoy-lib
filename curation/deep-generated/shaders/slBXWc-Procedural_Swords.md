# Procedural Swords

```yaml
id: slBXWc
name: Procedural Swords
author: SnoopethDuckDuck
source_url: https://www.shadertoy.com/view/slBXWc
local_folder: assets/love-top-1000/000140-slBXWc-Procedural_Swords
thumbnail: assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_pixelart_generator
draft_source: curation/generated/shaders/slBXWc-Procedural_Swords.md
```

## 视觉判断

Procedural Swords 是一个像素风武器生成器。缩略图中是一把居中的垂直像素剑，背景是棕色棋盘格；剑刃有白色高光和多级彩色渐变，护手和握柄有绿色/蓝色宝石感图案，整体接近 DawnBringer 调色板的像素艺术。

原始标签包括：procedural, generative, sword, pixelart, cool, weapon, dawnbringer。

原始描述线索：作者说明代码 fork 自另一个 shader，并提供了粗略解释文章和交互版 sword maker。

## 代码理解

代码结构为 Common + Buffer A + Buffer B + Buffer C + Image，复杂度 high。它不是渲染已有剑贴图，而是在多个 buffer 中分别生成宝石/剑刃 mask、手柄形状、手柄纹理噪声，最后在 Image pass 中组合、配色和绘制背景。

主要技术归类为：procedural pixel art generation、multi-buffer sprite pipeline、cellular automata shape generation、symmetric handle mask、gem/blade mask generation、palette mapping、mirrored noise material、DawnBringer-like pixel palette。

- GLSL 行数：520
- GLSL 字节数：16762
- 主要函数名：`setDimGem`, `setDimHandle`, `randIndex`, `hexagon`, `hexTop`, `stepHole`, `chooseN`, `CA`, `Cell`, `sumNeighbours`, `prodNeighbours`, `hasWhiteNeighbour`, `darkMap`, `lightMap`, `handleMap`, `noise`, `mainImage`

- bufferReads: 4
- textureSamples: 0
- loops: 1
- noiseMentions: 19
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |

核心链路：

- Common 定义全局 seed `randStart`、每个 sprite 的生命周期 `reset=120`、宝石/剑刃尺寸 `setDimGem` 和手柄尺寸 `setDimHandle`。
- Buffer A 生成剑刃/宝石区域。`hexagon` 根据 top variant 生成点尖、斜切、方头等轮廓，输出通道含 outline、interior outline、interior。
- Buffer A 的 `stepHole` / `chooseN` 用分段条纹给内部区域生成像素高光/暗部层次。
- Buffer B 生成手柄 shape。初始化时用左右镜像的随机噪声，加中心 pole 和边界裁剪；随后多帧运行 cellular automata。
- Buffer B 后半段把空白邻近实心的像素变成 outline，清理内角/外角/孤立点，最终形成像素风护手和握柄 mask：`0` 背景、`0.5` outline、`1` 实体。
- Buffer C 生成左右镜像的 simplex/fbm 噪声，作为手柄实体内部的线条和材质变化。
- Image pass 计算屏幕到低分辨率像素 sprite 的坐标，用 `ceil` 保持像素块边缘；分别采样 Buffer A/B/C。
- `darkMap`、`lightMap`、`handleMap` 把 buffer 的离散值映射到蓝、红、绿、棕、灰、粉等调色板。
- Image 还用时间和 `randIndex` 为不同周期选择颜色组合，用棋盘格绘制背景，最后让宝石/剑刃覆盖手柄和背景。

## 重写简介

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

## 可复用技巧

- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 `abs(x-center)` 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 `0/0.5/1` 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Image pass 用 `ceil` 映射屏幕坐标，可保持低分辨率像素艺术边缘。

## 局限

- 形状生成跨 120 帧完成，依赖 feedback buffer 和帧序；直接跳帧可能看不到稳定最终剑。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。
- 它生成的是单把垂直武器 sprite，不是通用道具系统；想扩展盾牌/法杖需要重写 mask 逻辑。
- thumbnail: assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg
- no external media dependency detected

## 二次复查记录

Procedural Swords 应放在“程序化 2D sprite 生成器 / 像素艺术 mask 管线”的分支。它和多数 3D shader 完全不同：重点不是光照或 raymarch，而是如何把一个低分辨率武器 sprite 拆成多个可组合的离散通道。

Buffer A 生成剑刃和宝石。`hexagon` 与尺寸参数决定剑尖、斜切、方头等轮廓，输出通道区分外轮廓、内轮廓和实体；`stepHole/chooseN` 进一步生成条纹式高光与暗部。Buffer B 生成手柄/护手：先用镜像随机噪声初始化，再多帧运行 cellular automata，并清理孤立点、内外角和 outline。Buffer C 生成左右镜像的噪声纹理，专门服务手柄内部材质。

Image pass 才负责“像素艺术”观感：屏幕坐标被映射到低分辨率 sprite 网格，并用 `ceil` 保持硬边；`darkMap/lightMap/handleMap` 将离散 mask 值映射到不同调色板。这个设计非常适合教学“先做结构 mask，最后统一配色”的 2D 程序生成策略。

复刻时可以不碰完整 fork 源码，而是学习架构：mask pass、CA shape pass、noise material pass、palette compose pass。把剑换成盾牌、徽章或道具时，保留 pass 分工，重写 mask 规则即可。

## 后续复查重点

- 可作为 procedural pixel art、multi-buffer generator、cellular automata sprite 的重点样本。
- AI 检索时适合用来回答“生成像素武器/道具”的需求，但应返回流程和结构，不直接复制 fork 源码。
- 前端预览应支持等待/跳到稳定帧，因为生成过程跨 120 帧。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/slBXWc-Procedural_Swords.md`
- Local folder: `assets/love-top-1000/000140-slBXWc-Procedural_Swords`
- Thumbnail: `assets/love-top-1000/000140-slBXWc-Procedural_Swords/thumbnail.jpg`

## 质量审计记录

审计结论：这是完整的程序化像素武器 sprite 生成管线，适合放在 systems.shader-app-game-ui / procedural pixel art generator 节点。作者说明它是 fork 作品，因此公开复用时需要追踪上游来源；知识库中应以架构分析为主。

教学拆解应按 pass 分工讲：Common 固定 seed、生命周期和尺寸；Buffer A 生成剑刃/宝石 mask 与高光暗部分区；Buffer B 用镜像随机初始化和 cellular automata 生成护手/握柄轮廓，再清理 outline、孤立点和角；Buffer C 生成镜像噪声作为手柄材质；Image pass 把低分辨率 sprite 坐标离散化，并用 `darkMap/lightMap/handleMap` 做调色板映射。核心方法是“先 mask，后调色”，不是直接画最终图。

质量边界：生成跨约 120 帧，依赖 feedback 帧序；它只覆盖单把垂直剑，扩展到盾牌、法杖或通用道具需要重写 mask 规则。手册中应把它作为多 buffer sprite pipeline 的例子，而不是武器素材库。
