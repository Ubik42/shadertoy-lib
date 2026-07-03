# Alien Space Jockey

```yaml
id: mdB3Rh
name: Alien Space Jockey
author: dean_the_coder
source_url: https://www.shadertoy.com/view/mdB3Rh
local_folder: assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey
thumbnail: assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_alien_scene_restricted
draft_source: curation/generated/shaders/mdB3Rh-Alien_Space_Jockey.md
```

## 视觉判断

画面是 Alien 风格的阴暗驾驶舱/生物机械空间：肋骨状墙体、管线、圆形平台、座椅和大型瞄具/装置被冷蓝雾气包围，整体有电影感和恐怖科幻气氛。

原始标签包括：3d, raymarching, space, fog, halloween, movie, cineshader, navigator。源码标注 CC BY-NC-SA 3.0，公开复用需遵守非商业与署名相同方式共享限制。

## 代码理解

这是单 Image pass 的大型 SDF 场景建模。基础工具包括 box、cylinder、capsule、torus、smooth min、polar repetition、弯曲 `bend()` 和 repeat。场景被拆成多个高层函数：

- `walls()`：圆筒状墙体、重复管线、侧管、骨架球状节点。
- `dais()`：中心圆形平台、齿轮状外环、径向支架。
- `chair()`：座椅、管道、椅背、躯干、肩部、手臂和头部等生物机械形体。
- `scope()` / `mounts()`：前方长管瞄具和连接支架。

`map()` 把墙体、平台、座椅、瞄具和支架组合成完整 SDF。为了性能，很多部件先做 bounding distance early return，远离时不计算细节。`scene()` 最多 120 步 raymarch，命中后 `N()` 做四点法线，`lights()` 计算主光、反向光、天光、AO、shadow、subsurface scattering 近似和噪声调制，`fog()` 按空间位置混入冷蓝雾。`mainImage()` 在 30 秒周期内移动相机并加入蓝色调、暗角和颗粒。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。

## 可复用技巧

- 复杂 SDF 场景适合拆成语义部件函数，而不是把所有距离逻辑堆在一个 `map()` 中。
- 每个部件先用粗 bounding distance early return，可显著减少细节计算。
- polar repetition、bend、smooth min 很适合生物机械和管线结构。
- 电影感来自建模、雾、颗粒、暗角和相机运动的组合，不只是材质。

## 局限

- 源码经过 shader shrinker 处理，变量紧凑，学习时需要重新格式化和分块。
- 许可为 CC BY-NC-SA 3.0，不适合作为商业项目直接派生。
- 所有几何都在单 pass 中实时计算，扩展更多物体会很快触碰性能上限。

## 后续复查重点

- 做一张部件拆解图：walls、dais、chair、scope、mounts。
- 标注哪些函数是可复用 SDF primitive，哪些是场景特定造型。
- 与其他 cineshader/Alien 场景条目建立“电影级 SDF 场景”集合。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mdB3Rh-Alien_Space_Jockey.md`
- Local folder: `assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey`
- Thumbnail: `assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey/thumbnail.jpg`
