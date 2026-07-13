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
```

## 简介

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

## 视觉理解

Procedural Swords 是一个像素风武器生成器。缩略图中是一把居中的垂直像素剑，背景是棕色棋盘格；剑刃有白色高光和多级彩色渐变，护手和握柄有绿色/蓝色宝石感图案，整体接近 DawnBringer 调色板的像素艺术。

原始标签包括：procedural, generative, sword, pixelart, cool, weapon, dawnbringer。

原始描述线索：作者说明代码 fork 自另一个 shader，并提供了粗略解释文章和交互版 sword maker。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 可作为 procedural pixel art、multi-buffer generator、cellular automata sprite 的重点样本。
- AI 检索时适合用来回答“生成像素武器/道具”的需求，但应返回流程和结构，不直接复制 fork 源码。
- 前端预览应支持等待/跳到稳定帧，因为生成过程跨 120 帧。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

Procedural Swords 是一个完整的像素剑生成管线。它把“形状生成”和“上色”拆开：Buffer A 负责剑刃/宝石几何，Buffer B 用 cellular automata 生成手柄，Buffer C 生成对称噪声纹理，Image pass 再按调色板组合成最终像素武器。适合学习程序化 2D sprite、像素艺术 mask、CA 形状清理和多 buffer 生成器架构。

学习要点：
- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 abs(x-center) 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 0/0.5/1 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Buffer A/B/C 分别负责剑刃宝石、手柄形状、手柄材质，Image 才做调色组合，是很清楚的多 pass sprite 管线。
- 生成过程跨约 120 帧，学习和前端预览都要考虑 settle frame，而不是只截首帧。

练习方向：
- 第一阶段建立低分辨率像素网格。固定 sprite 尺寸和像素坐标，生成一把左右对称剑刃 mask，通道区分外轮廓、内轮廓、实体和宝石区域。先不要做平滑插值或高分辨率抗锯齿，保持像素硬边。
- 第二阶段拆剑刃规则。分别控制剑尖长度、刃宽、中心脊线、缺口、宝石孔和高光条，输出每个规则的 mask。这个练习让学习者理解程序 sprite 的可控性来自规则通道，而不是最终颜色。
- 第三阶段生成手柄初始噪声。用镜像随机得到护手、握柄和尾端的候选像素，显示 raw noise、对称约束和边界限制。左右对称应在随机阶段就满足，否则后续 CA 很难修正。
- 第四阶段运行 cellular automata。保存 0、1、2、4、8、16、120 帧状态，观察随机点如何收敛成可读护手轮廓，并记录孤立点、洞、细脖子和过度膨胀等常见问题。
- 第五阶段使用离散 mask 值。用 `0/0.5/1` 或更多离散值输出背景、轮廓、实体、暗面、高光和宝石层，并单独显示每层。离散通道是像素生成器的骨架，调色、描边和高光都应从这些通道派生。
- 第六阶段生成镜像材质 pass。为握柄、宝石和剑刃生成左右镜像的噪声纹理，比较对称噪声和非对称噪声的观感。材质噪声必须服务武器结构，否则会像随机脏图。
- 第七阶段在 Image pass 中调色。用 2 到 3 套调色板映射同一套 mask，测试钢铁、黄金、魔法、腐蚀、冰霜五种风格。换 palette 不应改变轮廓，这能验证“结构生成”和“美术配色”分离是否干净。
- 第八阶段处理生成帧序。记录等待 120 帧、手动 reset、固定 seed、随机 seed、首帧截图和稳定帧截图的差异。多 buffer sprite 生成器的预览重点是稳定结果，而不是首帧。
- 第九阶段扩展资产类型。把同一架构迁移到盾牌、法杖、匕首、药水瓶和徽章，评估哪些 pass 可复用、哪些 mask 规则必须重写。它是程序化 2D sprite pipeline，不是现成武器素材库。

### 学习拆解与前端展示补充

- 推荐学习定位：这是程序化像素武器生成器样本，适合放在 sprite mask、多 buffer 生成器和 cellular automata 之后学习。
- 前端分层建议：显示 Buffer A 剑刃/宝石 mask，Buffer B 手柄 CA 形状，Buffer C 镜像材质噪声，Image palette compose 和最终像素剑。
- 关键运行展示：首帧、CA 中间帧、120 帧稳定帧、不同 seed 和 reset 结果应并排展示，避免把生成过程误判成静态贴图。
- 参数扩展建议：剑尖、刃宽、宝石孔、护手形状、握柄长度、调色板和材质噪声都应形成可交互生成器控件。
- 前端展示建议：做成“Procedural Pixel Sword Pipeline 页”，用 mask 通道和调色板映射解释像素武器如何从多 pass 数据生成。

## 其他信息

### 可复用技巧

- 程序化 sprite 可以先生成 mask 和分区通道，再最后统一调色。
- 对称武器/角色部件可以用 `abs(x-center)` 生成镜像随机数。
- Cellular automata 适合把随机噪声收敛成可读的像素风手柄/护手轮廓。
- 用 `0/0.5/1` 这类离散 mask 值区分背景、轮廓和实体，后续配色很方便。
- Image pass 用 `ceil` 映射屏幕坐标，可保持低分辨率像素艺术边缘。

### 局限

- 形状生成跨 120 帧完成，依赖 feedback buffer 和帧序；直接跳帧可能看不到稳定最终剑。
- Common 注释说明重置尺寸有 bug 倾向，当前通过大初始尺寸规避。
- 作者明确说明这是 fork 作品，并提供外部解释/交互版本链接；公开复用要追踪上游来源。
- 它生成的是单把垂直武器 sprite，不是通用道具系统；想扩展盾牌/法杖需要重写 mask 逻辑。
- no external media dependency detected

### 二次复查记录

Procedural Swords 应放在“程序化 2D sprite 生成器 / 像素艺术 mask 管线”的分支。它和多数 3D shader 完全不同：重点不是光照或 raymarch，而是如何把一个低分辨率武器 sprite 拆成多个可组合的离散通道。

Buffer A 生成剑刃和宝石。`hexagon` 与尺寸参数决定剑尖、斜切、方头等轮廓，输出通道区分外轮廓、内轮廓和实体；`stepHole/chooseN` 进一步生成条纹式高光与暗部。Buffer B 生成手柄/护手：先用镜像随机噪声初始化，再多帧运行 cellular automata，并清理孤立点、内外角和 outline。Buffer C 生成左右镜像的噪声纹理，专门服务手柄内部材质。

Image pass 才负责“像素艺术”观感：屏幕坐标被映射到低分辨率 sprite 网格，并用 `ceil` 保持硬边；`darkMap/lightMap/handleMap` 将离散 mask 值映射到不同调色板。这个设计非常适合教学“先做结构 mask，最后统一配色”的 2D 程序生成策略。

复刻时可以不碰完整 fork 源码，而是学习架构：mask pass、CA shape pass、noise material pass、palette compose pass。把剑换成盾牌、徽章或道具时，保留 pass 分工，重写 mask 规则即可。

### 质量审计记录

审计结论：这是完整的程序化像素武器 sprite 生成管线，适合放在 systems.shader-app-game-ui / procedural pixel art generator 节点。作者说明它是 fork 作品，因此公开复用时需要追踪上游来源；知识库中应以架构分析为主。

教学拆解应按 pass 分工讲：Common 固定 seed、生命周期和尺寸；Buffer A 生成剑刃/宝石 mask 与高光暗部分区；Buffer B 用镜像随机初始化和 cellular automata 生成护手/握柄轮廓，再清理 outline、孤立点和角；Buffer C 生成镜像噪声作为手柄材质；Image pass 把低分辨率 sprite 坐标离散化，并用 `darkMap/lightMap/handleMap` 做调色板映射。核心方法是“先 mask，后调色”，不是直接画最终图。

质量边界：生成跨约 120 帧，依赖 feedback 帧序；它只覆盖单把垂直剑，扩展到盾牌、法杖或通用道具需要重写 mask 规则。手册中应把它作为多 buffer sprite pipeline 的例子，而不是武器素材库。
