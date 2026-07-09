# Are Gee Be

```yaml
id: MlSXzG
name: Are Gee Be
author: jasminpatry
source_url: https://www.shadertoy.com/view/MlSXzG
local_folder: assets/love-top-1000/000116-MlSXzG-Are_Gee_Be
thumbnail: assets/love-top-1000/000116-MlSXzG-Are_Gee_Be/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_blobby_sdf_reflections
draft_source: curation/generated/shaders/MlSXzG-Are_Gee_Be.md
```

## 视觉判断

缩略图是紫色天空/雾背景中的红色、蓝色、绿色 blobby 软体球群，主物体有高光和反射，地面带雾化透视。它像早期 SDF raymarch + 软融合球 + 低 roughness PBR 光照实验。

视觉重点是 RGB 三个软融合球体、重复 cell 分布、多 bounce 反射、GGX/Fresnel 高光和高度雾。

## 代码理解

单 Image pass，无外部输入。源码开头提供一组功能开关：primary ray 数、specular importance sampling、DOF、motion blur、bounce 数、soft-min 算法、调色方案、AO/阴影 debug 等。默认 `RAY_COUNT=1`、`g_cBounce=3`，importance sampling、DOF 和 motion blur 关闭。

几何由 `SdfBlobby` 生成：三颗随时间振荡的 sphere 通过 `SdfSoftMin` 软融合，材质分别偏绿、蓝、红。`PosWrap` 把 xy 空间按 `g_sRepeat=800` 重复，并对非中心 cell 做 hash 偏移；`DSCellEdge` 估计到 cell 边界的距离，`FIntersectScene` 用 `min(sdf.m_s, dSEdge+sEdgeSlop)` 前进，减少跨 cell 漏检。地面和高度上限通过额外距离惩罚约束。

光照部分包括 GGX specular、Fresnel、soft shadow / cone trace AO、天空雾和多 bounce 镜面反射。`RgbIntersectScene` 对每条光线最多追踪 3 次反弹；`mainImage` 生成 AA/IS/DOF/MB 随机数，设置固定相机，调用 `RgbIntersectScene`，最后做 tonemap、vignette 和少量噪声抑制 banding。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:default image output |

## 重写简介

一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反射。

## 可复用技巧

- Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。
- 重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。
- 即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。
- 开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

## 局限

- 默认每像素只有 1 条 primary ray，复杂反射和高光会有噪声/闪点风险。
- 很多高级开关默认关闭，缩略图只能代表当前配置，不代表所有源码能力。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

## 二次复查记录

这个条目适合放在“完整 SDF 小渲染器模板”章节，而不是只按 metaball 分类。它同时覆盖了软融合几何、材质插值、空间重复、多 bounce 镜面、GGX/Fresnel、AO、fog 和实验开关，是一个从短 demo 过渡到结构化 raymarch renderer 的好样本。

最值得讲的是 `SdfSoftMin` 不只是融合距离，也在融合材质信息。RGB 三个球体的颜色不是后期随便涂上去的，而是跟随 soft-min 一起参与 blobby 形体生成，因此融合区域自然出现颜色过渡。这个思路可以作为“metaball 材质怎么跟几何一起混合”的教学重点。

`PosWrap` 与 `DSCellEdge` 是另一个亮点。重复空间中的 SDF 很容易因为一步跨过 cell 边界而漏检，这里用到 cell edge 的距离来限制前进，说明空间重复不仅是造型技巧，也会影响 raymarch 的数值安全。手册里可以把它和无限重复地面、mod tunnel、voxel grid 放在一起，专门讲“重复坐标下的步进约束”。

## 后续复查重点

- 分别开启 DOF、motion blur、importance sampling 做本地对比截图。
- 把 `SdfSoftMin` 的材质插值逻辑整理成 metaball 技巧卡。
- 检查 shader.json 中 Image pass 输出为空的元数据异常是否影响查看器展示。

## 质量审计记录

- 分类确认：应放在 SDF primitive/soft-min blobby 小渲染器章节。它不只是 metaball，而是带重复空间、材质插值和多 bounce 镜面的小型 raymarch renderer。
- 技术可信度：已有分析准确覆盖 RGB 球 soft-min、材质同步插值、PosWrap、DSCellEdge、GGX/Fresnel、AO/fog、多反射和实验开关。需保留授权待查和默认配置说明。
- 学习价值：适合作为从基础 SDF 到结构化渲染器的过渡样本。读者能学到几何、材质、空间重复和 renderer switches 如何组织。
- 对照关系：可与 Simple path tracer、Möbius balls、Sparse grid marching 和 SDF metaball 案例对照；本例代表 blobby SDF renderer 模板。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlSXzG-Are_Gee_Be.md`
- Local folder: `assets/love-top-1000/000116-MlSXzG-Are_Gee_Be`
- Thumbnail: `assets/love-top-1000/000116-MlSXzG-Are_Gee_Be/thumbnail.jpg`
