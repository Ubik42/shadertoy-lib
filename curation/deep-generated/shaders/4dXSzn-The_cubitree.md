# The cubitree

```yaml
id: 4dXSzn
name: The cubitree
author: XT95
source_url: https://www.shadertoy.com/view/4dXSzn
local_folder: assets/love-top-1000/000134-4dXSzn-The_cubitree
thumbnail: assets/love-top-1000/000134-4dXSzn-The_cubitree/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_fractal_cubes_restricted
draft_source: curation/generated/shaders/4dXSzn-The_cubitree.md
```

## 视觉判断

画面是强背光下的抽象方块树：由许多小立方体和球体组成的分形枝条围绕中心生长，背景有明亮黄绿色太阳光和 bloom，整体像数字树、能量雕塑或 demoscene 风格对象。

原始标签包括：fractal, distancefield, sky, tree。源码标注 CC BY-NC-SA 3.0。

## 代码理解

这是 Buffer A + Image 的反馈后处理 shader。Buffer A 做主 raymarch。`map()` 先对空间反复 `abs()` 镜像，再按固定轴旋转，形成对称分形空间；随后循环 15 次，每次平移、旋转并放置一个随 `impulsTime` 脉冲变化尺寸的 box，最后再加一个 sphere。`ill` 全局变量记录当前最近 box 的发光强度，用于后续着色。

`raymarche()` 只做 42 步距离场推进，`normal()` 差分法线，`ambiantOcclusion()` 做 6 步 AO。`shade()` 使用天空色、方向光、`ill` 发光项、AO 和雾化混合。Buffer A 在输出时还与上一帧 `texture(iChannel0,q)` 按 0.8 混合，所以主体有时间拖影/累积感，并通过 jitter 减少锯齿。

Image pass 读取 Buffer A，做高对比幂次调色、IQ 风格 vignette，以及基于 mipmap 的 cheap bloom：`textureLod()` 读取多个 mip level，把亮部扩散出来。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

## 重写简介

一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。

## 可复用技巧

- `abs()` 镜像 + 旋转 + 重复放置 box 是快速生成对称分形物体的基本套路。
- 在 `map()` 中记录命中对象的辅助量，可用于把距离场和发光/材质绑定。
- self-feedback 混合可以给静态 raymarch 物体增加时间残影和柔化。
- mipmap bloom 是很便宜的亮部扩散方案，适合 Shadertoy 后处理。

## 局限

- 许可为 CC BY-NC-SA 3.0，不适合商业直接复用。
- feedback 混合会让首帧和快速切视角时有历史残留。
- 几何语义是抽象“树”，不是真实植物结构。

## 二次复查记录

The cubitree 应归入“分形 SDF 构造物 + feedback/bloom 能量感”的分支。它不像 `Phyllotaxes` 那样从真实植物规律出发，也不像普通树木用枝条递归；它用镜像折叠、旋转和 box 迭代造出一个像树的数字雕塑。教学上要把它当作抽象分形树，而不是植物建模。

`map` 的结构很适合拆解。先对空间多次 `abs` 镜像，并绕固定轴旋转，把空间折到对称区域；随后 15 次循环中，每次把点平移、绕斜轴旋转，再放置一个 box。box 尺寸受 `impulsTime` 和循环序号控制，靠近当前最近 box 时会更新全局 `ill`，用于后续发光。最后再加一个 sphere，避免形体只有硬盒。

`ill` 是这条的教学亮点之一：距离场返回的是几何距离，但作者额外记录“当前几何部件的脉冲发光强度”，让着色阶段能把结构节奏和发光绑定起来。Buffer A 输出时还与上一帧按 0.8 混合，形成残影和柔化；Image pass 用 `textureLod` 从多个 mip level 读取亮部，生成便宜 bloom。几何本体、时间残影和后期 bloom 三者缺一不可。

复刻时可以先关掉 feedback 和 bloom，只看镜像/旋转/box 迭代得到的主体；再加 `ill` 发光；最后加 self-feedback 和 mip bloom。这样学习者能分清“树形结构来自距离场”，“能量感来自时间和后期”。

## 后续复查重点

- 做关闭 feedback 的对比，分离几何本体和时间拖影。
- 把 15 次 box 迭代画成分形构造流程图。
- 与其他 fractal/SDF tree 条目建立“程序树”学习集合。
- 教学书中应与真实植物/叶序样本分开，放在“抽象分形雕塑”下。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dXSzn-The_cubitree.md`
- Local folder: `assets/love-top-1000/000134-4dXSzn-The_cubitree`
- Thumbnail: `assets/love-top-1000/000134-4dXSzn-The_cubitree/thumbnail.jpg`

## 质量审计记录

审计结论：这是抽象分形方块树、self-feedback 残影和 mip bloom 组合案例，源码标注 CC BY-NC-SA 3.0。它应放在 geometry.space-repetition-folding / fractal sculpture feedback 节点，而不是植物建模。

教学拆解应拆成三层：`map` 中多次 `abs` 镜像、旋转和 15 次 box 放置生成树状分形雕塑；全局 `ill` 在距离场求值时记录最近结构的脉冲发光强度，让 shading 能绑定几何节奏；Buffer A 与上一帧按 0.8 混合形成残影，Image pass 再用 `textureLod` 多级采样做便宜 bloom。结构、时间反馈和后期 bloom 三者共同构成能量感。

质量边界：feedback 会产生历史残留，几何语义是抽象“树”，不是真实枝叶系统；授权有非商业与相同方式共享限制。手册中应展示关闭 feedback/bloom 后的主体，帮助区分几何和后期。
