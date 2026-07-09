# Piano

```yaml
id: ldl3zN
name: Piano
author: iq
source_url: https://www.shadertoy.com/view/ldl3zN
local_folder: assets/love-top-1000/000145-ldl3zN-Piano
thumbnail: assets/love-top-1000/000145-ldl3zN-Piano/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
draft_source: curation/generated/shaders/ldl3zN-Piano.md
```

## 视觉判断

Piano 是一个完整室内钢琴 SDF 场景。缩略图中有一架深色立式钢琴、黑白琴键、谱架上的乐谱、凳子、木地板和墙面，斜向窗影落在琴体上，整体偏暗、写实且有明显老旧木材质感。

原始标签包括：procedural, 3d, raymarching, distancefield。

原始描述线索：作者说这是他家里的钢琴，原本想加入更多建模细节，但 WebGL 会撑不住。

## 代码理解

代码结构为单 Image pass，依赖一张噪声/纹理输入，复杂度 medium。源码头部有严格使用限制，包括不能托管、分发、改作、用于商业/非商业项目、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。

主要技术归类为：restricted educational reference、SDF hard-surface modeling、procedural interior scene、repeated piano keys、wood/floor material synthesis、sheet music procedural texture、soft shadow/AO、single reflection bounce。

- GLSL 行数：494
- GLSL 字节数：14070
- 主要函数名：`obj1` 到 `obj8`, `map`, `raycast`, `calcNormal`, `softshadow`, `calcAO`, `calcEdges`, `calcColor`, `pianoColor`, `floorColor`, `paperColor`, `benchColor`, `boxmap`

- bufferReads: 0
- textureSamples: 8
- loops: 7
- noiseMentions: 0
- raymarchMentions: 1
- sdfMentions: 11
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg | 0:4dfGRr |

核心链路：

- `obj1` 用 `opRepLim` 重复生成白键；`obj2` 用取模跳过若干位置生成黑键布局。
- `obj3` 是钢琴主体：多个 round box 叠加琴身、背板、下部箱体、侧边柱脚和凸起结构。
- `obj4` 是地板，`obj5` 是墙面，`obj6` 是谱纸，`obj7` 是踏板，`obj8` 是凳子。
- `map` 返回最近距离和材质 id，id 0-7 分别对应白键、黑键、琴体、地板、墙、纸、踏板、凳子。
- `boxmap` 用输入纹理做 biplanar/box style 材质采样，是钢琴、地板、墙和凳子的木纹/粗糙细节来源。
- `floorColor` 程序生成地板板缝、颜色变化和 speckle；`paperColor` 用高频 `sin` 和纹理扰动生成乐谱线条/音符感。
- `raycast` 最多 64 步；命中后 `calcNormal`、`calcAO`、`calcEdges` 提供法线、环境遮蔽和边缘磨损。
- 主渲染循环做 2 次 bounce：第一次正常着色，第二次沿反射方向继续 march，用材质 alpha-like `mate.w` 控制反射衰减。
- 光照包含暖色窗光、窗框硬阴影遮罩、softshadow、环境光、边缘/材质 roughness 混合、tone mapping、去饱和、gamma 和暗角。

## 重写简介

Piano 是一个用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景。它的价值在于展示如何把重复琴键、简单家具、程序纸张纹理、木地板 bump 和窗光阴影组合成完整室内画面。受源码限制，它只应作为本地教育分析和技术索引，不进入可复用代码或训练素材池。

## 可复用技巧

- 大量重复小物件可用 `opRepLim` 限制重复范围，例如琴键。
- SDF 场景中返回材质 id，后续统一进入 `calcColor` 分发表面逻辑。
- 纸面细节可以用高频正弦和噪声纹理生成，不一定需要真实乐谱贴图。
- 窗框阴影可以在光源投影平面上用几何 mask 近似，成本低但氛围强。
- 一次反射 bounce 已足够表现抛光木面，不必做完整 path tracing。

## 局限

- 源码头部明确限制托管、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析。
- 依赖纹理输入，缺失时木纹、墙面和地板细节会明显变弱。
- 建模是手工 SDF 拼装，增加更多真实钢琴细节会迅速增加编译和运行成本。
- 光照与构图强绑定于当前室内视角。
- thumbnail: assets/love-top-1000/000145-ldl3zN-Piano/thumbnail.jpg

## 后续复查重点

- 检索系统应将其标记为 restricted，只允许总结建模和材质机制，不输出可复制源码片段。
- 可与 SDF hard-surface、procedural interior、wood material、restricted IQ samples 关联。

## 二次复查记录

这条是“单 shader 硬表面室内建模”的优秀学习对象，但必须在知识库中保持 restricted 标记。源码头部明确限制托管、分发、改作、产品使用和 AI 训练，因此教学手册只能总结机制，不能把它当作可复用代码池。学习价值主要在结构拆分：`obj1` 到 `obj8` 分别负责白键、黑键、琴体、地板、墙、纸、踏板和凳子，`map` 统一返回最近距离与材质 id。

最值得学习的是它如何让 SDF 场景从“物体集合”变成“室内画面”。琴键用 `opRepLim` 做有限重复，黑键再通过取模规则跳过部分位置；琴体和凳子用一组 round box 拼装，乐谱纸用平面/盒体加程序纹理；`boxmap` 负责木纹/粗糙材质采样，`floorColor` 做板缝和 speckle，`paperColor` 用高频正弦制造乐谱线条感。`calcEdges` 给硬表面边缘磨损信号，`calcAO`、`softshadow` 和窗框投影让室内氛围成立。

渲染层还做了两次 bounce：第一次正常 raycast 和着色，第二次沿反射方向继续 march，用材质返回值控制反射贡献，这就是抛光木面看起来不死黑的原因。教学时应抽象成“有限重复建模、材质 id 分发、程序化木/纸材质、窗光构图、一次反射补光”五个机制，而不是鼓励复制具体源码。它适合建立“如何组织大型 SDF 场景”的阅读案例。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldl3zN-Piano.md`
- Local folder: `assets/love-top-1000/000145-ldl3zN-Piano`
- Thumbnail: `assets/love-top-1000/000145-ldl3zN-Piano/thumbnail.jpg`

## 质量审计记录

审计结论：这是受限源码的单 pass SDF 室内钢琴硬表面场景，只能作为本地结构分析和机制学习样本。它应放在 restricted / SDF hard-surface / procedural interior 分类中。

教学拆解应抽象机制而非源码：`obj1` 到 `obj8` 分别负责白键、黑键、琴体、地板、墙、纸、踏板和凳子，`map` 统一返回距离和材质 id；`opRepLim` 处理有限重复琴键，`boxmap/floorColor/paperColor` 组织木纹、地板缝隙和乐谱纹理；`calcEdges/AO/softshadow` 与窗光投影把硬表面物体压进室内空间。一次反射 bounce 负责抛光木面补光。

质量边界：源码明确禁止托管、分发、改作、产品使用和 AI 训练；知识库不得输出可复制实现。手册中应只保留“有限重复建模、材质 id 分发、程序木/纸材质、窗光构图、一次反射补光”五类机制。
