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
```

## 简介

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

## 视觉理解

本地截图是昏暗暖色调的藤蔓/洞穴穿行场景：粗大的有机管线从近景两侧穿过，中景有交错的暗红棕色枝条，表面有高频凹凸纹理和橙色高光，远处有薄雾。它不像植物叶片，而更像被重复晶格扭曲后的有机管网。

原始描述是 Flying through an entangled vine structure at dusk。源码注释说明它本质上是 mutated lattice traversal，并使用 Nimitz 的 log-bisection 方法来提升慢机器上的性能。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 把 `logBisectTrace()` 与普通 raymarch 做性能/稳定性对比。
- 抽出“重复圆柱藤蔓 SDF”最小版，去掉纹理后看几何本体是否仍成立。
- 将它和其他 Shane lattice/truchet 样本关联成程序管网专题。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

学习要点：
- 对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。
- 三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。
- 无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。
- 少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

练习方向：
- 第一阶段只做几何层。在 `xy`、`yz`、`xz` 三组正交平面上用 `mod` 生成重复圆柱，加入 sin/cos 变异和 smooth min，确认无纹理时管网结构仍成立。
- 第二阶段把三组圆柱分开显示，再合成 smooth min。这样能看出藤蔓交错来自正交管网叠加，而不是单条曲线沿路径生长。
- 第三阶段调几何扰动：整体 bump、周期扰动、管径、重复尺度和 smooth min 半径逐项开关，观察规则晶格、血管状扭曲和藤蔓洞穴之间的变化。
- 第四阶段比较 tracing 策略。用普通 sphere tracing 与 `logBisectTrace` 跑同一细管/交错区域，记录步数、漏判、过冲和收敛稳定性，理解薄结构为什么需要定制追踪。
- 第五阶段加入无 UV 材质。用 tri-planar 纹理和多次灰度梯度 bump 生成表面细节，单独显示原始几何法线、bump 法线和混合法线，确认表面粗糙不是几何本体。
- 第六阶段逐层加入 soft shadow、AO、暖色 `firePalette`、fog/mist 和 dusk 调色。每加一层保存截图，区分藤蔓感来自几何、追踪、材质还是雾化氛围。
- 第七阶段做主题迁移：同一管网改成血管、晶体洞穴、电缆束或科幻管廊，只替换管径、材质和调色。这个练习能说明可复用的是程序管网结构，不是藤蔓题材文本。
- 第八阶段写复用边界：外部纹理和 CC BY-NC-SA 来源组件会影响观感与授权；迁移到自己的项目时先抽最小管网、追踪和 tri-planar bump 结构，再决定材质来源。

### 学习拆解与前端展示补充

- 这篇应作为重复管网 SDF 与特殊 tracing 案例。前端要按几何、追踪、材质、雾化四层组织，而不是只展示藤蔓题材。
- 几何层要分开：xy/yz/xz 三组重复圆柱、sin/cos 变异、smooth min 半径、整体 bump、合成后管网。
- 追踪层要对照：普通 sphere tracing 与 `logBisectTrace` 在细管/交错区域的步数、漏判、过冲和收敛稳定性。
- 材质层要显示原始几何法线、tri-planar 纹理、12 次灰度梯度 bump、混合法线、soft shadow、AO 和 mist。
- 前端展示建议：做成“Entangled Vines 程序管网页”，包含三轴管网分解、log-bisection 对照、材质/bump 层开关、血管/晶体/电缆主题迁移和纹理/CC BY-NC-SA 组件提示。

## 其他信息

### 可复用技巧

- 对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。
- 三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。
- 无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。
- 少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

### 局限

- 源码中 log-bisection tracing 段落标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 来源组件，复用时要按限制处理。
- 依赖外部纹理，移植时需要替换材质输入。
- 画面质量依赖暖色后处理和纹理 bump；只抽出 `map()` 会显得单薄。

### 二次复查记录

这篇应放在“重复管网 SDF 与特殊 tracing”的章节。几何本体由三组正交平面上的重复圆柱构成，`mod` 负责周期，sin/cos perturb 负责变异，`sminP` 负责把三组管线平滑合并。它看起来像藤蔓，但技术上更接近程序管网、血管、洞穴格架或有机晶格。

`logBisectTrace` 是最值得教学的部分。普通 sphere tracing 在细管和交错结构中容易走很多小步或错过符号变化；这里先用 log 风格步进靠近，再在跨过符号时用二分收敛。它说明 tracing 策略可以针对场景特征定制，不一定只有“距离场返回多少就走多少”一种模式。

材质层同样重要。单独的 `map` 只会得到相对简单的管网，最终的有机质感来自 tri-planar 纹理、12 次灰度梯度 bump、软阴影、AO、暖色 `firePalette` 和 mist。教学手册里应把它拆成几何、追踪、材质、雾化四层，而不是只归到藤蔓题材。

### 质量审计记录

审计结论：这是重复管网 SDF、log-bisection tracing、tri-planar bump 和暖色雾化的综合案例，包含 CC BY-NC-SA 3.0 来源组件。它应放在程序管网/有机隧道专题，而不只是藤蔓题材分类。

教学拆解应分四层：几何层用三组正交重复圆柱、sin/cos 变异和 smooth min 生成管网；追踪层用 `logBisectTrace` 针对细管/交错结构收敛；材质层用 tri-planar 纹理和灰度梯度 bump 增加表面细节；氛围层用 soft shadow、AO、firePalette 和 mist 建立 dusk 质感。

质量边界：外部纹理和后处理对观感影响很大，单抽 `map` 会显得单薄；tracing 组件授权需按来源处理。手册中应把它与 Truchet、lattice、血管/管网类样本建立关联。
