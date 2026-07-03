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

## 后续复查重点

- 做关闭 feedback 的对比，分离几何本体和时间拖影。
- 把 15 次 box 迭代画成分形构造流程图。
- 与其他 fractal/SDF tree 条目建立“程序树”学习集合。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dXSzn-The_cubitree.md`
- Local folder: `assets/love-top-1000/000134-4dXSzn-The_cubitree`
- Thumbnail: `assets/love-top-1000/000134-4dXSzn-The_cubitree/thumbnail.jpg`
