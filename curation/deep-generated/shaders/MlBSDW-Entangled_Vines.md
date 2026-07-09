# Entangled Vines

```yaml
id: MlBSDW
name: Entangled Vines
author: Shane
source_url: https://www.shadertoy.com/view/MlBSDW
local_folder: assets/love-top-1000/000148-MlBSDW-Entangled_Vines
thumbnail: assets/love-top-1000/000148-MlBSDW-Entangled_Vines/thumbnail.jpg
render_sample: artifacts/render-samples/MlBSDW-Entangled_Vines.png
deep_status: reviewed_visual_and_code_texture_input_cc_by_nc_sa_component
draft_source: curation/generated/shaders/MlBSDW-Entangled_Vines.md
```

## 视觉判断

本地截图是昏暗暖色调的藤蔓/洞穴穿行场景：粗大的有机管线从近景两侧穿过，中景有交错的暗红棕色枝条，表面有高频凹凸纹理和橙色高光，远处有薄雾。它不像植物叶片，而更像被重复晶格扭曲后的有机管网。

原始描述是 Flying through an entangled vine structure at dusk。源码注释说明它本质上是 mutated lattice traversal，并使用 Nimitz 的 log-bisection 方法来提升慢机器上的性能。

## 代码理解

这是 single image pass，输入 1 张纹理。核心由三部分构成：重复扭曲管线的 SDF、log-bisection tracing、纹理 bump + 雾化后处理。

关键路径：

- `map(vec3 p)` 生成藤蔓结构：分别在 `xy`、`yz`、`xz` 平面用 `mod()` 构造重复圆柱，再用 sin/cos perturb 扭曲位置，用 `sminP()` 平滑合并三组管线，并用 `p.x*p.y*p.z` 加一点整体 bump。
- `logBisectTrace()` 来自 Nimitz 思路：先用带 log 的步进靠近零点，如果跨过符号再用二分法收敛。它适合这种薄管线/交错结构，能减少普通 sphere tracing 的低效小步。
- `tex3D()` 对输入纹理做 tri-planar 采样；`doBumpMap()` 用 12 次纹理采样估计灰度梯度，给无 UV 管线增加细节法线。
- `softShadow()`、`calculateAO()`、`getNormal()` 提供局部阴影、AO 和四点法线估计。
- `trigNoise3D()` / `getMist()` 用三角噪声在视线方向采样 4 层假薄雾。
- `firePalette()` 把灰度映射到黑体/火焰式暖色，最终和 fog/mist 混合出 dusk 气氛。

这个样本适合学习“重复 SDF 管线 + 特殊 tracing + tri-planar 纹理 bump”的组合。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg | 0:4dfGRr |

## 重写简介

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

## 可复用技巧

- 对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。
- 三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。
- 无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。
- 少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

## 局限

- 源码中 log-bisection tracing 段落标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 来源组件，复用时要按限制处理。
- 依赖外部纹理，移植时需要替换材质输入。
- 画面质量依赖暖色后处理和纹理 bump；只抽出 `map()` 会显得单薄。

## 后续复查重点

- 把 `logBisectTrace()` 与普通 raymarch 做性能/稳定性对比。
- 抽出“重复圆柱藤蔓 SDF”最小版，去掉纹理后看几何本体是否仍成立。
- 将它和其他 Shane lattice/truchet 样本关联成程序管网专题。

## 二次复查记录

这篇应放在“重复管网 SDF 与特殊 tracing”的章节。几何本体由三组正交平面上的重复圆柱构成，`mod` 负责周期，sin/cos perturb 负责变异，`sminP` 负责把三组管线平滑合并。它看起来像藤蔓，但技术上更接近程序管网、血管、洞穴格架或有机晶格。

`logBisectTrace` 是最值得教学的部分。普通 sphere tracing 在细管和交错结构中容易走很多小步或错过符号变化；这里先用 log 风格步进靠近，再在跨过符号时用二分收敛。它说明 tracing 策略可以针对场景特征定制，不一定只有“距离场返回多少就走多少”一种模式。

材质层同样重要。单独的 `map` 只会得到相对简单的管网，最终的有机质感来自 tri-planar 纹理、12 次灰度梯度 bump、软阴影、AO、暖色 `firePalette` 和 mist。教学手册里应把它拆成几何、追踪、材质、雾化四层，而不是只归到藤蔓题材。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlBSDW-Entangled_Vines.md`
- Local folder: `assets/love-top-1000/000148-MlBSDW-Entangled_Vines`
- Thumbnail: `assets/love-top-1000/000148-MlBSDW-Entangled_Vines/thumbnail.jpg`

## 质量审计记录

审计结论：这是重复管网 SDF、log-bisection tracing、tri-planar bump 和暖色雾化的综合案例，包含 CC BY-NC-SA 3.0 来源组件。它应放在程序管网/有机隧道专题，而不只是藤蔓题材分类。

教学拆解应分四层：几何层用三组正交重复圆柱、sin/cos 变异和 smooth min 生成管网；追踪层用 `logBisectTrace` 针对细管/交错结构收敛；材质层用 tri-planar 纹理和灰度梯度 bump 增加表面细节；氛围层用 soft shadow、AO、firePalette 和 mist 建立 dusk 质感。

质量边界：外部纹理和后处理对观感影响很大，单抽 `map` 会显得单薄；tracing 组件授权需按来源处理。手册中应把它与 Truchet、lattice、血管/管网类样本建立关联。
