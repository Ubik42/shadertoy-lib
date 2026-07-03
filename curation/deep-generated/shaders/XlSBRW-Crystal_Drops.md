# Crystal Drops

```yaml
id: XlSBRW
name: Crystal Drops
author: spolsh
source_url: https://www.shadertoy.com/view/XlSBRW
local_folder: assets/love-top-1000/000146-XlSBRW-Crystal_Drops
thumbnail: assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
draft_source: curation/generated/shaders/XlSBRW-Crystal_Drops.md
```

## 视觉判断

本地缩略图是电影画幅中的透明晶体液滴：前景大水滴折射出环境，远处多个小液滴被景深虚化，画面带蓝冷色调、色差、暗角和黑边。它应归入 refractive droplets、metaball raymarching、DOF/bokeh postprocess、chromatic aberration，而不是太空或火焰。

原始标签包括：3d, raymarching, metaballs, dof, bokeh, chromatic, aberration, pulfrich, sharpen, multipass, tonemaper, klos。

原始描述线索提到 UE4 Protostar demo、Virgill 的 Liquid Carbon、鼠标相机和 Pulfrich effect，说明它是光学/后处理导向的多 pass 演示。

## 代码理解

代码结构为 Buffer A + Buffer B + Image，复杂度为 medium。A 负责 raymarch 透明液滴并输出颜色+深度，B 根据深度做锐化和 bokeh DOF，Image 做桶形畸变、色差、胶片颗粒、gamma 和暗角。

主要技术归类应收敛为：metaball droplets、refractive raymarching、cubemap environment refraction、depth output for DOF、bokeh blur、sharpen filter、barrel distortion、chromatic aberration、film grain、cinematic letterbox。

- GLSL 行数：412
- GLSL 字节数：11718
- 主要函数名：`Hash22`, `PrintInt`, `SampleDigit`, `barrelDistortion`, `bokeh`, `calcNormal`, `calcTime`, `depthToMask`, `env`, `filmGrainColor`, `hash41`, `mainImage`, `map`, `nrand`, `setCamera`, `sharpen`, `smin`, `spline`, `tonemapping`

- bufferReads: 0
- textureSamples: 13
- loops: 5
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 7
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:cubemap /media/a/488bd40303a2e2b9a71987e48c66ef41f5e937174bf316d3ed0e86410784b919.jpg | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- `buffer_a.glsl` 的 `map` 从一个主球开始，再用 12 个随机偏移的小球通过 `smin` 组合成液滴/metaball 形体，并叠加细小 sine 扰动。
- 命中后用 `calcNormal` 得到法线，计算反射 `rl` 和折射 `rr`，再沿内部步进估计吸收 mask `a`，最后用 cubemap 环境在反射/折射方向之间混合。
- Buffer A 的 alpha/第四通道写入近似 camera-depth，给后续 DOF 使用。
- `buffer_b.glsl` 先做邻域 sharpen，再用 `depthToMask` 生成景深 mask，`bokeh` 以 golden angle spiral 采样并取 max 形成高亮散景。
- `image.glsl` 对 Buffer B 做 barrel distortion 和 chromatic aberration，RGB 分别偏移采样，再叠加 film grain、gamma、vignette 和可选 FPS 数字。
- 画幅裁切通过 `cas` 判断实现，避免 DOF/色差采样污染黑边。

## 重写简介

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

## 可复用技巧

- 主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。
- 透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。
- 第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。
- Golden angle spiral bokeh 适合有限采样下做柔和散景。
- 色差、桶形畸变、胶片颗粒和 letterbox 对“电影镜头”观感贡献很大，应作为整体设计的一部分。

## 局限

- 环境折射依赖 cubemap 输入，换环境会显著改变液滴视觉。
- DOF pass 有 80 次 bokeh 采样，分辨率高时成本不低。
- 光学是近似方案，没有真实多次折射、焦散或厚玻璃能量守恒。

## 后续复查重点

- 用本地 viewer 验证鼠标控制相机和 Pulfrich/景深观感。
- 可把 A/B/Image 三段整理成“液滴渲染 -> DOF -> 电影化后处理”的流程图。
- 若用户要求“液态玻璃”，这条可以作为透明液滴/折射材质的重要参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlSBRW-Crystal_Drops.md`
- Local folder: `assets/love-top-1000/000146-XlSBRW-Crystal_Drops`
- Thumbnail: `assets/love-top-1000/000146-XlSBRW-Crystal_Drops/thumbnail.jpg`
