# Wonderland

```yaml
id: W3fBR7
name: Wonderland
author: praveen
source_url: https://www.shadertoy.com/view/W3fBR7
local_folder: assets/love-top-1000/000128-W3fBR7-Wonderland
thumbnail: assets/love-top-1000/000128-W3fBR7-Wonderland/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_wonderland_sdf_diorama
draft_source: curation/generated/shaders/W3fBR7-Wonderland.md
```

## 视觉判断

画面是 Alice in Wonderland 风格的彩色小型 diorama：圆形草地平台上有 Alice、白兔、蘑菇、会说话的花、彩虹桥、发光传送门和远处城堡。整体偏卡通、明亮、玩具模型感。

原始标签包括：3d, clouds, cartoon, flower, glow, rainbow, castle, portal, trees, mushroom, character, mountain, bunny, girl, diorama, bifrost。源码注释说明参考了多个 Shadertoy/IQ 资料，并提到 AI 辅助创作。

## 代码理解

这是单 Image pass 的超大型 SDF 场景，核心是把很多语义对象拆成独立 SDF 和 paint 函数。前半部分提供 hash、近似 sin/cos、SDF primitive、repeat、smooth min/max、extrusion、polar repetition 等工具。主体对象包括：

- `sdBifrost()`：彩虹桥/传送门路径。
- `sdCastle()` / `sdCastleTower()` / `sdMainBuilding()`：远处城堡、塔楼、女儿墙。
- `sdCloudLayer()`、`sdGrassyMountain()`：传送门内世界的云层和山。
- `sdAlice()`、`sdBunny()`、`sdMushroom()`、`sdTalkingFlowerPlant()`、`sdFlowerBed()`：角色和小物件。

`mainWorld()` 负责前景 diorama，`portalWorld()` 负责传送门后的世界，`map(p, inside, riFlags)` 根据 ray 是否穿过 portal 切换世界。为了控制性能，`getRayIntersectionFlags()` 先用一组 object bounding boxes 判断这条 ray 可能碰到哪些对象，再用 bitmask 控制 `map()` 里只评估相关对象。

`castRay()` 最多 256 步 raymarch；当 ray 穿过 `portal_intersect()` 的圆盘平面时切换 `inside`，并额外累积 portal torus 的 glow。`render()` 命中后做 normal、AO、soft shadow、fresnel、材质调色和 portal 内部雾化；`calcColor()` 针对女孩、兔子、蘑菇、城堡、云、彩虹桥等材质分支配色。相机默认自动摇摆，鼠标可控制 yaw/height。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。

## 可复用技巧

- 大型 SDF 场景应该按对象拆分 `sdObject()` 和 `paintObject()`，否则难以维护。
- ray 级 bounding box bitmask 是降低复杂 SDF map 成本的实用办法。
- 传送门可用“穿过圆盘后切换 inside/world”的状态实现，不必真的递归渲染。
- 卡通 diorama 需要几何、材质、轮廓尺度和调色共同设计。

## 局限

- 单文件 1700 多行，编译和维护成本都高。
- 作者也在注释中提到性能和编译时间仍需优化。
- 场景语义很强，局部函数复用价值高于整体直接复用。

## 二次复查记录

这个条目应放在“大型 SDF 场景工程”章节。它的价值不在某一个公式，而在对象级组织：Alice、兔子、蘑菇、花、城堡、彩虹桥、传送门世界都拆成独立 `sdObject` 函数，再由 `mainWorld` 和 `portalWorld` 组合。手册里要把它作为“如何组织很多语义对象”的案例。

`getRayIntersectionFlags()` 是工程重点。大型 SDF 场景如果每一步都评估所有对象，会很快不可用；这里先用 ray 与对象 bounding box 的粗测试生成 bitmask，再让 `map()` 只计算相关对象。这个模式可迁移到任何复杂 raymarch 场景，尤其适合角色、道具很多的 diorama。

传送门实现也值得拆。它不是递归渲染另一个世界，而是在 ray 穿过圆盘后切换 `inside` 状态，后续 `map()` 从 `mainWorld` 切到 `portalWorld`。这种状态切换比真正递归便宜很多，也足以表达“门后世界”。注释中的 AI 辅助创作信息应作为来源背景保留，但教学重点仍然是对象拆分、bitmask 裁剪和 portal 状态机。

## 后续复查重点

- 做对象结构图：mainWorld、portalWorld、角色、城堡、Bifrost、clouds。
- 单独抽出 bounding box bitmask 优化作为复杂 SDF 场景的工程模式。
- 若前端支持，应提供对象分层开关或至少列出主要 SDF 子模块。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/W3fBR7-Wonderland.md`
- Local folder: `assets/love-top-1000/000128-W3fBR7-Wonderland`
- Thumbnail: `assets/love-top-1000/000128-W3fBR7-Wonderland/thumbnail.jpg`

## 质量审计记录

审计结论：这是大型语义 SDF diorama 的 capstone 案例，应放在 composition.large-scene-organization / object-structured SDF worlds 节点。它的价值不在某个 primitive，而在如何把角色、道具、城堡、彩虹桥、云层和传送门世界按对象级函数组织起来。

教学拆解应抓三个工程模式：第一，`sdAlice/sdBunny/sdMushroom/sdCastle/...` 等对象级 SDF 与对应材质分支分离，避免大型场景变成一团公式；第二，`getRayIntersectionFlags()` 用 ray 与 bounding box 粗测生成 bitmask，让 `map()` 只评估可能命中的对象；第三，portal 不是递归渲染，而是在 ray 穿过圆盘后切换 `inside` 状态，使后续查询从 `mainWorld()` 切到 `portalWorld()`。这三点比单个模型更值得学习。

质量边界：单文件规模大，编译和维护成本高，注释中也有 AI 辅助创作背景。手册中应把它拆成对象结构图、bitmask 优化图和 portal 状态机，而不是直接要求读者通读 1700 行。
