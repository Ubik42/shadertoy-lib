# Elevated coast

```yaml
id: 4l23Rh
name: Elevated coast
author: guil
source_url: https://www.shadertoy.com/view/4l23Rh
local_folder: assets/love-top-1000/000140-4l23Rh-Elevated_coast
thumbnail: assets/love-top-1000/000140-4l23Rh-Elevated_coast/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_elevated_coast_cc_by_nc_sa
draft_source: curation/generated/shaders/4l23Rh-Elevated_coast.md
```

## 视觉判断

画面是低机位掠过海岸岩石的程序化地形：近处是粗糙暗色礁石，右侧和远处是泛蓝海面，上方有用噪声生成的浅色天空。整体更像技术 demo，重点是海岸地形、海面边界和廉价噪声导数，而不是完整自然光照。

原始标签包括：3d, noise, terrain。原始描述说明它在 iq 的 Elevated terrain 思路上测试带导数的 cheap sine noise。源码内写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

## 代码理解

这是单 Image pass，无外部纹理输入。核心噪声是 `noise(p)` 和 `noised(p)`：前者用三层 sine 噪声叠加，后者同步返回噪声值和近似导数。`terrainIq(x)` 借鉴 iq Elevated 的写法，累计导数 `d` 后用 `1.0 + dot(d,d)` 抑制过陡细节。

`map(p)` 同时定义岩石和海面。`d1 = p.y - .1*p.z + .2 - rocks(p.xz)` 是倾斜地形距离，`d2 = p.y - .4*sea(p.xz)` 是海面距离，返回二者最小值。全局 `dh = d2 - d1` 记录射线命中点附近海面与地形的关系，后续用来区分岩石、浪边和水面反射。

`march()` 最多 128 步，命中精度随距离扩大为 `h < precis * t`。着色时先用 `normalRocks()` 做岩石法线和漫反射，若 `dh < 0.02` 则切入 `normalSea()`，用反射方向采样 `sky()` 并叠加高光。天空自身来自 `fbmabs()` 的正弦颜色调制。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的 compact 样本。它的重点不是复杂材质，而是用噪声导数控制地形粗糙度，并通过 `dh` 在同一 raymarch 结果里拆出岩石和海水的着色分支。

## 可复用技巧

- `map()` 返回 min 距离时额外保留两个场的差值，可在 shading 阶段判断过渡边界。
- 带导数的噪声能在 fbm 累积时抑制过密坡面，减少地形破碎感。
- 海面不一定要单独求交，可以作为另一个高度场直接并入场景距离。
- 简单天空函数也可作为水面反射源，不必先做完整环境贴图。

## 局限

- 光照和水体都是经验模型，没有折射、泡沫厚度或真实海浪动力。
- 地形和海面共用一次 sphere trace，边界处依赖 `dh` 经验阈值，近距离可能不稳定。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

## 后续复查重点

- 与 iq Elevated、海面 raymarch 和 terrain derivative 条目建立交叉引用。
- 前端主题可补充 `terrain-derivative`, `coastline`, `sea-heightfield`, `cc-by-nc-sa`。
- 后续可截一张 `dh` 调试图，解释海面和岩石过渡。

## 二次复查记录

这条适合放在“地形高度场与水面高度场合成”的节点。`map` 同时计算岩石地形 `d1` 和海面 `d2`，返回 `min(d1,d2)` 让一次 march 同时命中海岸和水体；全局 `dh=d2-d1` 则保留两个场的相对关系，后续 shading 用它判断岩石边缘、水面、浪边和反射强度。这个 `dh` 是教学重点：距离场合并后仍要保存“是谁压过谁”的信息。

地形部分 `terrainIq` 借鉴 Elevated terrain，但用 `noised` 同步返回噪声值和导数，fbm 累积时用 `1+dot(d,d)` 抑制过陡的高频细节。海面是另一个 sine/noise 高度函数，不追求完整海洋；天空 `sky` 用 `fbmabs` 生成颜色变化，再被水面法线反射采样。整条管线非常 compact，适合学习海岸线原型。

它的边界是经验阈值明显：`dh<0.02` 一类判断对近景边界和尺度敏感，水也没有折射、泡沫厚度或真实波浪动力。授权为 CC BY-NC-SA 3.0。手册中应把它作为“地形/水面同场求交”的结构案例，而不是完整自然水体渲染。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4l23Rh-Elevated_coast.md`
- Local folder: `assets/love-top-1000/000140-4l23Rh-Elevated_coast`
- Thumbnail: `assets/love-top-1000/000140-4l23Rh-Elevated_coast/thumbnail.jpg`

## 质量审计记录

审计结论：这是地形高度场与海面高度场同场 march 的 compact 海岸样本，源码标注 CC BY-NC-SA 3.0。它应放在 natural.water-ocean / coastline terrain-water composition 节点，并与 Elevated terrain、噪声导数和水面反射主题交叉引用。

教学拆解应围绕 `map` 和 `dh`：`d1` 表示倾斜岩石地形，`d2` 表示海面高度场，返回 `min(d1,d2)` 让一次 march 同时处理岩石与水；同时保存 `dh=d2-d1`，让 shading 阶段知道当前点更接近地形还是海面。`noised` 返回噪声值和导数，地形 fbm 用累计导数抑制过陡高频；水面用简单法线反射 `sky`，形成低成本海岸水体。

质量边界：水面和浪边高度依赖经验阈值，没有真实折射、泡沫厚度或波浪动力。手册中应把它作为“两个高度场如何合并并保留身份信息”的结构案例，复用时遵守非商业相同方式共享授权。
