# Simple Greeble - Split4

```yaml
id: 4tXcRl
name: Simple Greeble - Split4
author: blackjero
source_url: https://www.shadertoy.com/view/4tXcRl
local_folder: assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4
thumbnail: assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_split4_greeble_cc_by_nc_sa
draft_source: curation/generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md
```

## 视觉判断

缩略图是灰白色科幻战壕/巨大飞船表面，密集的矩形凹凸 greeble 覆盖墙面和地面，镜头沿狭窄沟槽飞行。它明显是“死亡星战壕”方向的程序重建，重点不是单个模型，而是用 shape grammar 生成大量人造科技细节。

视觉重点是 split4 矩形切分、层级 greeble、高速飞行相机、星空/太阳/激光点缀和 AO/阴影。

## 代码理解

单 Image pass，无外部输入，但源码约 51KB，结构较完整。开头宏定义了 `CAMERA_REPEAT`、`RAYTRACE_FIRST_MARCH_DISTANCE`、`RAYMARCH_WITH_LOD`、`AO`、`STARFIELD`、`SUN`、`SORT_OF_MOON`、`LASERS` 等功能，说明它是一个单 pass 内完成的复杂场景。

核心几何来自 `Split4` 和 `sd_TechTiles*`。`sd_Split_b_xxx`、`sd_Split_b_xyy`、`sd_Split_b_xyx`、`sd_Split_b_H` 等函数把一个矩形区域硬编码切成 4 个子块；`sd_TechTilesTestsSub0` 用 hash 决定切分比例、高度、旋转和是否对子块再递归一级；`sd_TechTiles` 把局部 tile 坐标映射到这些切分结果，形成“人造科技表面”的凹凸小块。

`sd_DeathStarTrench` 把这些 tech tiles 应用到左右墙和底面，形成战壕。`warpTrace` 先用解析平面交点把光线跳到粗壳附近，`traceScene` 再用 raymarch 细查，`sd_SceneGrad` 求法线。着色部分包含 GGX/Schlick 光照、分析阴影、AO、fog、星空、太阳眩光和激光体积积分。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。

## 可复用技巧

- 矩形 shape grammar 不一定要写通用树结构，固定几种 split 模板并 hash 参数也能生成丰富 greeble。
- 对战壕这类有明确边界的场景，先用解析平面粗跳到 shell 附近，再 raymarch 细节，可以减少迭代。
- `RAYMARCH_WITH_LOD` 这类粗壳早退能把远处复杂细节降级，避免每步都评估全部 tile。
- 激光可用圆柱/胶囊解析交点确定积分区间，再做少量体积步进。

## 局限

- 单文件非常大，宏和调试分支很多；二次开发前应先拆分 split、trench、camera、lighting、laser 模块。
- 当前构图属于明显 fan art 方向，公开复用需考虑 IP 和许可。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，不能按宽松商业素材处理。

## 后续复查重点

- 把 Split4 四种切分模板画成图，放入人类学习页。
- 记录 `NUM_TILE_EVALS`、`RAYTRACE_FIRST_MARCH_DISTANCE`、`RAYMARCH_WITH_LOD` 对质量/性能的影响。
- 本地动态预览两个 camera path 和 mouse look。

## 二次复查记录

这条应放在“程序 greeble 与矩形 shape grammar”的章节。核心不是单个飞船模型，而是 `Split4` 系列函数把一个矩形 tile 按 `xxx/xyy/xyx/H` 等模板切成四个子块，再由 hash 决定切分比例、高度、旋转和局部递归。大量科技细节来自规则切分的层级组合，而不是手摆模型。

`sd_TechTiles` 把这种 tile 语法映射到局部表面，`sd_DeathStarTrench` 再把它贴到左右墙和底面，形成战壕飞行空间。优化结构也值得单独学：`warpTrace` 先用解析方式跳到粗壳附近，`traceScene` 再 raymarch 细节；`RAYMARCH_WITH_LOD` 让远处或粗略阶段避免完整评估所有小块。

它是大型单文件，宏开关很多，教学时应拆成四层图：Split4 模板、tile 挤出、战壕装配、相机/光照/激光。授权是 CC BY-NC-SA，且主题有明显 fan-art 风险，适合作为程序 greeble 方法学习，不应被当成可直接复用的商业资产。

## 质量审计记录

- 分类确认：应放在 SDF primitive/程序 greeble/shape grammar 章节。它不是普通战壕模型，而是 Split4 矩形语法驱动的人造科技表面。
- 技术可信度：现有分析准确说明 split 模板、hash 参数、tile 挤出、战壕装配、warpTrace 粗跳、LOD、AO/阴影/激光和 CC BY-NC-SA 授权。需保留 fan-art 风险提示。
- 学习价值：适合讲“规则切分如何产生硬表面密度”。读者能从模板、递归、局部挤出到场景装配逐层理解 greeble。
- 对照关系：可与 HardSurface Sphere、Simple Greeble 其他变体、Quadtree Prisms 和程序建筑案例对照；本例代表矩形 shape grammar 的高密度场景化应用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md`
- Local folder: `assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4`
- Thumbnail: `assets/love-top-1000/000120-4tXcRl-Simple_Greeble_-_Split4/thumbnail.jpg`
