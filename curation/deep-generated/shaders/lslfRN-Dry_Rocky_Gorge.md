# Dry Rocky Gorge

```yaml
id: lslfRN
name: Dry Rocky Gorge
author: Shane
source_url: https://www.shadertoy.com/view/lslfRN
local_folder: assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge
thumbnail: assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
draft_source: curation/generated/shaders/lslfRN-Dry_Rocky_Gorge.md
```

## 视觉判断

本地缩略图是干燥岩石峡谷飞行镜头：两侧陡峭岩壁、谷底少量绿色植被、远处雾化山体和浅色天空。它应主要归入 terrain fly-through、canyon/gorge、procedural terrain，而不是抽象图案。

原始标签包括：noise, terrain, clouds, flythrough, canyon, gorge。

原始描述线索说明这是一个 simple canyon/gorge fly-through。作者注释也直说几何很基础：渲染一个平面，切出方形/圆形混合管道，让它沿相机路径弯曲，再加入噪声层。

## 代码理解

代码结构为 single image pass，复杂度为 medium。核心是一个沿 `path(z)` 扭曲的峡谷 SDF/height-like map，配合 triplanar texture、bump、软阴影、AO、远景云层和雾。

主要技术归类应收敛为：terrain raymarching、canyon tunnel carving、procedural noise terrain、camera path fly-through、triplanar texture mapping、texture bump mapping、soft shadow/AO、fake cloud layers、distance fog。

- GLSL 行数：662
- GLSL 字节数：25381
- 主要函数名：`calcAO`, `cloudLayers`, `doColor`, `fmap`, `getNormal`, `getObjectColor`, `getSky`, `hash21`, `hash31`, `hash33`, `mainImage`, `map`, `n2D`, `n3D`, `path`, `r2`, `smax`, `smin`, `softShadow`, `terrain`, `tex3D`, `texBump`, `trace`, `tri`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 21
- raymarchMentions: 0
- sdfMentions: 14
- lightingMentions: 16
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dfGRr |

核心链路：

- `path(z)` 定义随时间前进的峡谷中心线，`mainImage` 同步把 camera、look-at 和 light 都沿同一路径移动，形成连续 fly-through。
- `terrain` 用 5 层 2D smooth noise 叠加岩石起伏，`map` 先把 `p.xy` 减去 `path(p.z)`，再用圆形/方形混合截面从平面中切出峡谷，最后加噪声变成岩壁。
- `trace` 做 160 步距离场步进，命中后 `getNormal` 用四面体采样估计法线。
- `tex3D` 和 `texBump` 对单张岩石纹理做三平面映射和法线扰动，让峡谷壁有真实纹理方向感。
- `doColor` 组合软阴影、AO、点光源衰减、diffuse/specular、坡度驱动的绿色植被混色。
- `getSky` 和 `cloudLayers` 提供远景天空/稀薄云，最后用距离雾和 vignette 把场景压成峡谷飞行镜头。

## 重写简介

Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。

## 可复用技巧

- 用同一个 `path(z)` 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。
- 峡谷可由“平面 - 管道截面 + 噪声”构造，不需要复杂高度图或 mesh。
- 三平面贴图适合陡峭岩壁，能避免普通 UV 在垂直面上拉伸。
- 坡度/法线 `n.y` 可作为植被、雪、岩石材质混合权重，成本低且直观。
- 远景云层和雾可以很简化；对峡谷题材来说，空间深度通常比物理准确性更重要。

## 局限

- 作者注释明确说光照和云层有不少 fudged/hacky 部分，不应当作物理地形渲染参考。
- 单张岩石纹理对最终观感影响很大，本地资源缺失或替换会明显改变画面。
- 几何主要是沿路径的峡谷管道，适合飞行镜头，不适合直接扩展成可自由探索的大地形。

## 后续复查重点

- 录制几秒 fly-through，确认路径、相机倾斜和岩壁纹理是否稳定。
- 把 `path -> map -> trace -> texBump/doColor` 整理成教学图。
- 如果后续生成类似峡谷效果，可优先复用路径驱动构图，而不是追求完整地形系统。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lslfRN-Dry_Rocky_Gorge.md`
- Local folder: `assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge`
- Thumbnail: `assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge/thumbnail.jpg`
