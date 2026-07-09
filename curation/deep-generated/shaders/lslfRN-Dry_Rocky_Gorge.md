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

## 二次复查记录

### 学习定位

这个条目应放在“路径驱动地形飞行”和“峡谷/管道型地形 SDF”交叉位置。它比单纯高度场沙漠更接近可穿行场景：相机、光源和峡谷中心线都绑定到同一个 `path(z)`，学习者能直接看到“路径函数既控制镜头，又控制世界空间变形”的组织方式。

### 源码确认

源码注释和实现都强调几何很基础：`map` 先取 2D 噪声地形，再把 `p.xy` 减去 `path(p.z)`，用圆形和方形截面混合出一条被切开的峡谷管道。`trace` 做 160 步 sphere tracing，命中后通过 `tex3D`/`texBump` 使用三平面岩石贴图，`softShadow`、`calcAO`、`getSky` 和 `cloudLayers` 负责把简单几何包装成完整峡谷镜头。

### 和相邻案例的区别

它和 `desert` 的差异在于：`desert` 是连续高度场，射线只需寻找地表高度；本条目是沿路径挖出的半封闭峡谷，岩壁可以近似垂直，三平面贴图也更关键。它和复杂体积云/地形案例的差异在于：云层只是远景气氛，核心教学对象仍是路径扭曲后的地形 SDF。

### 学习建议

阅读时先临时让 `path(z)` 返回零，观察直峡谷；再恢复路径，理解相机同步移动的必要性。练习可以拆成三步：先实现峡谷截面，再加入 5 层 `terrain` 噪声，最后补三平面材质和雾。这样能把“形体构造”和“画面质感”分开学。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lslfRN-Dry_Rocky_Gorge.md`
- Local folder: `assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge`
- Thumbnail: `assets/love-top-1000/000134-lslfRN-Dry_Rocky_Gorge/thumbnail.jpg`

## 质量审计记录

审计结论：这是路径驱动的干燥岩石峡谷 fly-through 案例，源码没有明确统一许可证且依赖岩石纹理。它应放在 natural.terrain-landscape / path-driven canyon 节点，而不是普通高度场或抽象图案。

教学拆解应以 `path(z)` 为中心：相机、look-at、光源和峡谷中心线共享同一路径；`map` 先把 `p.xy` 减去 `path(p.z)`，再用圆形/方形混合截面从平面中切出峡谷，并叠加多层噪声；命中后 `tex3D/texBump` 用三平面岩石贴图处理陡峭岩壁，`doColor` 再加 AO、软阴影、坡度植被、远景云和雾。路径函数同时塑造世界和镜头，是核心组织方式。

质量边界：作者也说明光照和云层偏 hack，几何更像沿路径的峡谷管道，不适合直接当开放世界地形。手册中应建议先让 `path(z)=0` 观察直峡谷，再恢复路径理解空间变形。
