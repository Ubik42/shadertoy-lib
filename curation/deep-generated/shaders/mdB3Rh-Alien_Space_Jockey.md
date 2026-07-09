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

## 二次复查记录

### 学习定位

这个条目应归入“电影级 SDF 场景搭建”和“生物机械形体组合”。它的学习重点不是单个 primitive，而是如何把多个语义部件组织成完整空间：墙体、平台、座椅、瞄具和连接支架共同服务同一电影氛围。

### 源码确认

源码许可标注为 CC BY-NC-SA 3.0。`map` 直接串联 `walls`、`dais`、`chair`、`scope`、`mounts`，这些函数内部大量使用 capsule、cylinder、torus、box、smooth min、bend 和 polar repetition。`scene` 最多 120 步推进，命中后由 `N` 求法线，`lights` 组合 shadow、AO、SSS 近似和方向光，`fog` 再把空间推向冷蓝色恐怖科幻气氛。

### 和相邻案例的区别

它和抽象 SDF 物体不同，几何都带明确叙事职责；也和 `Robotic Arm Hunting Lights` 不同，本条目是 SDF/raymarch 场景建模，机器人条目是解析 primitive ray tracing。它适合作为“复杂场景靠分块命名函数维持可读性”的案例。

### 学习建议

教学时先不要从 `map` 的最终结果读起，而是逐个屏蔽 `walls/dais/chair/scope/mounts`。练习可以先复刻墙体肋骨和管线，再加入座椅，最后才处理雾、颗粒和暗角。这样能把“造型结构”和“电影气氛”分开吸收。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mdB3Rh-Alien_Space_Jockey.md`
- Local folder: `assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey`
- Thumbnail: `assets/love-top-1000/000137-mdB3Rh-Alien_Space_Jockey/thumbnail.jpg`

## 质量审计记录

审计结论：这是复杂电影级 SDF 生物机械场景案例，源码标注 CC BY-NC-SA 3.0，且题材本身有明确 Alien 电影 fan-art 语境。它应放在 composition.large-scene-organization / cinematic SDF scene 节点，并保留 rights-sensitive 与非商业授权提示。

教学拆解应按语义部件讲：`walls/dais/chair/scope/mounts` 分别承担墙体、平台、座椅、瞄具和支架，内部大量使用 capsule、cylinder、torus、box、bend、polar repetition 和 smooth min；`map` 串联部件，`scene/N/lights/fog` 再负责 raymarch、法线、AO、shadow、SSS 近似、冷蓝雾和颗粒。复杂度来自“部件函数 + 电影氛围”共同组织，而不是单个神奇 primitive。

质量边界：源码经过压缩，且 IP/授权边界不适合直接复刻场景造型。手册中应抽象为“复杂 SDF 场景如何分块命名、早期剔除和气氛塑造”，而不是复用具体 Alien 空间。
