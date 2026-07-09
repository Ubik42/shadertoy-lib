# Creepy Mountains

```yaml
id: Xlf3Rj
name: Creepy Mountains
author: Kali
source_url: https://www.shadertoy.com/view/Xlf3Rj
local_folder: assets/love-top-1000/000136-Xlf3Rj-Creepy_Mountains
thumbnail: assets/love-top-1000/000136-Xlf3Rj-Creepy_Mountains/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_creepy_mountains_2d
draft_source: curation/generated/shaders/Xlf3Rj-Creepy_Mountains.md
```

## 视觉判断

画面是黑白剪影式的阴森山景：远处太阳或月亮强逆光，前景有树和山脊剪影，天空中有小鸟或蝙蝠，整体带雾和体积光感。它是 2D 程序绘制，不是 3D 场景 raymarch。

原始标签包括：2d。原始描述说明它包含随机树生成、鸟或蝙蝠、正弦/噪声地形、雾，以及类似体积光的效果。

## 代码理解

这是单 Image pass，`iChannel0` 是噪声纹理：`_media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png`。`noise(p)` 直接从该纹理读取，`fnoise()` 做四层纹理噪声叠加。

`terrain(x)` 用正弦和递减振幅迭代生成山脊高度。`tree(p, tx)` 是程序树剪影：先把 x 方向按树间距重复，再用多轮 abs folding、缩放、旋转和矩形距离近似生成分叉结构。`bird(p)` 用周期性折叠和抛物线翅膀形状生成小飞鸟剪影。

`scene(p)` 把地形、随机树和 bird 合成成 0/1 剪影；`aascene()` 用 4 次偏移采样做简单抗锯齿。`mainImage()` 的关键是 50 次循环：它用逐渐增大的 scale 对同一个 `scene(p+c)` 采样，并按中心亮斑权重累积 `v`，形成从光源向外扩散的体积光/雾感。最终再叠加云雾 `clo` 和远山层，输出单通道灰度。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png` | - |

## 重写简介

一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。

## 可复用技巧

- 2D scene mask 经过多尺度重复采样，可以模拟廉价体积光。
- 树枝可用 abs folding、重复单元和旋转矩阵生成，不必画独立几何。
- bird/bat 小剪影可以用时间相位和抛物线翅膀快速生成。
- 单通道灰度加开场 fade 能强化阴森氛围，不需要复杂材质。

## 局限

- 依赖外部噪声纹理，缺纹理时山雾和树形随机性会变化。
- 所有元素都是 2D mask，无法自由移动相机或产生真实深度遮挡。
- 体积光是经验累积，光源位置和遮挡关系不能按物理解释。

## 二次复查记录

这个条目应放在“2D 剪影与假体积光”章节。它不是地形 raymarch，也不是真实光散射，而是先构造一个 2D `scene` mask，再对同一个 mask 做多尺度采样累积，让逆光区域看起来有雾和光束。这个结构非常适合教学便宜的氛围画面。

树和鸟的程序生成也值得保留为知识卡。`tree` 用重复、abs folding、缩放和旋转生成分叉剪影，`bird` 用小型周期形状生成远处飞鸟；它们都服务于同一个 mask 系统。读者可以学习如何把多个小型 2D 形状函数合成完整插画，而不是一开始就进入 3D。

50 次循环的 light accumulation 是独特亮点。它用逐渐变化的 scale/offset 重复采样遮挡图案，再按中心光源权重累积，形成“光穿过山树轮廓”的错觉。手册里应把它和后处理径向光、god rays、体积雾区分开：这是 2D 图案空间里的经验光效。

## 后续复查重点

- 与 2D silhouette、cheap volumetric light 和 procedural tree 条目建立交叉引用。
- 前端主题补充 `2d-silhouette`, `procedural-tree`, `fake-volumetric-light`, `noise-texture`。
- 后续可抽出 `scene()` mask 与 50 次 light accumulation 的教学图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xlf3Rj-Creepy_Mountains.md`
- Local folder: `assets/love-top-1000/000136-Xlf3Rj-Creepy_Mountains`
- Thumbnail: `assets/love-top-1000/000136-Xlf3Rj-Creepy_Mountains/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D 剪影场景与假体积光的氛围插画案例，源码没有明确统一许可证且依赖噪声纹理。它应放在 composition.style-illustration / 2D silhouette lighting 节点，而不是 3D 地形或真实体积散射。

教学拆解应围绕 `scene` mask：`terrain` 生成山脊，`tree` 用重复、abs folding、缩放和旋转生成树枝剪影，`bird` 生成远处小飞鸟；`aascene` 做简单抗锯齿。`mainImage` 的 50 次循环对同一 mask 做不同 scale/offset 采样，并按中心光源权重累积，制造逆光雾和光束错觉。它很适合讲 2D 图案空间里的低成本氛围光。

质量边界：没有真实深度、相机自由度或物理遮挡关系；光束是经验累积。手册中应配 `scene()` mask 与最终 light accumulation 的对比图。
