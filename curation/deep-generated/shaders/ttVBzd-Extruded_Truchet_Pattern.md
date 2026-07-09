# Extruded Truchet Pattern

```yaml
id: ttVBzd
name: Extruded Truchet Pattern
author: Shane
source_url: https://www.shadertoy.com/view/ttVBzd
local_folder: assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern
thumbnail: assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern/thumbnail.jpg
render_sample: artifacts/render-samples/ttVBzd-Extruded_Truchet_Pattern.png
deep_status: reviewed_visual_and_code_sdf_truchet
draft_source: curation/generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md
```

## 视觉判断

本地截图是一个斜视角的挤出 Truchet 瓷砖图案：蓝色网格地板上铺着白色圆润管线、金色岛状块和圆形标记点，黑色描边强化了卡通/插画感。它看起来像 2D Truchet 图案被压出厚度后再做 raymarch 光照，而不是普通平面贴图。

原始描述是 basic extruded square grid-based blobby Truchet pattern，源码注释也强调它从几行 2D blobby Truchet 扩展到真实 3D visual。

## 代码理解

这是 single image pass。核心是先定义 2D Truchet SDF，再用 extrusion 转成 3D SDF，最后用 raymarch、AO、soft shadow 和 toon-like coloring 渲染。

关键路径：

- `hash21()` 根据格子坐标随机决定 tile 方向和偏移。
- `dist(vec2 p)` 和 `tr(vec2 p)` 生成 2D blobby Truchet 距离场：圆弧、圆点和边界都在这里组织。
- `opExtrusion(sdf, pz, h, sf)` 把 2D 距离场沿 z 方向挤出，并给侧边/顶面保留一定圆润过渡。
- `m(vec3 p)` 是场景 map：对网格坐标做旋转/偏移，计算挤出 Truchet、背板、圆形 beacon 等对象。
- 主循环里用 `m(o+r*t)` 做 sphere tracing，并累积一点 glow。
- 命中后 `nr()` 做法线，`calcAO()` 和 `softShadow()` 给厚度和接触阴影。
- 末端根据对象 id/距离场分层给蓝色地板、金色 face、白色边缘和黑描边上色。

这个样本适合学习“2D 图案如何挤出成可光照 3D 物体”：先保证 2D SDF 清晰，再用 extrusion 和对象 id 处理厚度、顶面、侧面和底面边缘。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

挤出式 Truchet SDF shader。它把 square-grid blobby Truchet 的 2D 距离场通过 `opExtrusion` 转成有厚度的 3D 结构，再用 raymarch、AO、软阴影、描边和分层配色渲染成插画式瓷砖图案。

## 可复用技巧

- 复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。
- `opExtrusion` 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接函数。
- 对象 id 或距离分层对 Truchet 很重要，否则顶面、侧边、地板和标记点会混在一起。
- toon-like 描边可用距离场边缘和光照边界叠加实现，不必单独做后处理 pass。

## 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 它是特定 square-grid Truchet，不是通用 SVG/字体挤出器。
- 圆润厚度、描边和配色大量依赖 magic numbers，换图案后需要重新调。
- 自动截图只验证默认视角，未检查动画周期中的旋转变化。

## 后续复查重点

- 和 `Truchet + Kaleidoscope FTW`、`Dual 3D Truchet Tiles`、`Weaved 3D Truchet` 做 Truchet 专题。
- 抽出 2D-SDF-to-extrusion 最小模板，用于 UI 图标、装饰纹样和 logo relief。
- 对比平面 Truchet 与挤出 Truchet 的可读性差异。

## 二次复查记录

从学习路径看，这条应放在“2D 距离场如何进入 3D 渲染”的节点，而不是只归到 Truchet 图案。它的核心价值是把 `dist(vec2)`/`tr(vec2)` 里已经很清楚的平面 blobby tile 转成 `m(vec3)` 里的可 raymarch 体积：先让图案在 2D 中闭合、可重复、可随机旋转，再用 `opExtrusion` 负责厚度、倒角和上下表面的过渡。这样学习者能看到一个重要范式：许多复杂 3D 装饰并不是从 3D 建模开始，而是从稳定的 2D SDF 语言开始。

实现上，`hash21` 决定格子内的方向变化，`tr` 把局部 tile 组织成圆弧、圆点和边界，`m` 再把它和背板、灯点等对象放进同一距离场。raymarch 命中后并没有追求物理写实，而是用 `nr`、`calcAO`、`softShadow` 加上对象 id/距离分层做插画式上色。它的亮点在“工程取舍”：距离场负责形状和遮挡，颜色负责可读性，软阴影和 AO 负责厚度感，不把所有视觉任务都塞进几何函数。

和纯平面的 Truchet shader 相比，它更适合教学“花纹 relief”的构建方法；和大型三维 Truchet 迷宫相比，它又更容易拆成最小模板。可以把它迁移到 logo、图标、地砖、UI 装饰纹样：替换 2D SDF，保留 extrusion、法线、AO、边缘高光和描边结构即可。需要提醒的是，它不是通用字体/SVG 挤出器，局部比例和 magic numbers 与当前 square-grid pattern 绑定较深，换图案时要重新校准倒角、厚度和分层阈值。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md`
- Local folder: `assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern`
- Thumbnail: `assets/love-top-1000/000147-ttVBzd-Extruded_Truchet_Pattern/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D blobby Truchet 距离场挤出为 3D relief 的教学案例，源码没有明确统一许可证。它应放在“2D SDF 进入 3D 渲染”的节点，而不只是 Truchet 图案分类。

教学拆解应先保证 2D 图案成立：`hash21` 决定 tile 方向，`dist/tr` 构造圆弧、圆点和边界；再用 `opExtrusion` 把平面距离场转成有厚度、倒角和上下表面的 3D 体；`m` 合成背板、beacon 与主体，命中后用 id/距离分层、AO、soft shadow 和描边完成插画式材质。

质量边界：不是通用 SVG/字体挤出器，倒角、厚度和配色阈值绑定当前 square-grid pattern。手册中应抽出 “2D SDF -> extrusion -> normal/AO/outline” 最小模板。
