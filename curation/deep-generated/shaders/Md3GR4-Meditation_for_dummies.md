# Meditation for dummies

```yaml
id: Md3GR4
name: Meditation for dummies
author: iapafoto
source_url: https://www.shadertoy.com/view/Md3GR4
local_folder: assets/love-top-1000/000148-Md3GR4-Meditation_for_dummies
thumbnail: assets/love-top-1000/000148-Md3GR4-Meditation_for_dummies/thumbnail.jpg
render_sample: artifacts/render-samples/Md3GR4-Meditation_for_dummies.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_sdf_character
draft_source: curation/generated/shaders/Md3GR4-Meditation_for_dummies.md
```

## 视觉判断

本地截图是一个近景程序化人头/半身像：浅蓝背景中，角色后脑占据画面右侧，左侧能看到凹进去的眼眶和偏卡通化的脸部轮廓，下方露出棕黄色衣领。材质是柔和的皮肤/蜡质高光，阴影里有轻微次表面散射感，整体更接近“用 SDF 建模角色头部”的技术练习，而不是写实角色渲染。

原始描述是 Modeling human head and play with animations。源码时间轴会控制睁眼、鼻尖灯光、头部转动、夜间/彩色氛围等状态；截图只截到了其中一个默认动画片段。

## 代码理解

这是 single image pass 的 SDF 角色建模 shader，输入没有声明为外部媒体，但 `noise(vec3)` 会从 `iChannel0` 的默认噪声纹理采样。核心价值是把脸部、眼睛、耳朵、颈部和衣服全部用距离场 primitive 组合出来，再用偏角色渲染的 lighting/shading 做出皮肤观感。

关键路径：

- `dSkinPart()` 是头部建模主体，用 `sdEllipsoid` 塑造头骨和脸部体积，用 `udRoundBox` 做下颌/肩部，用 `sdCapsule` 做嘴部、脸颊和颈部，再用 `smin` 平滑合并、`smax` 做眼眶和额头裁切。
- `dEye()` 单独定义眼球，`iris()` 用 2D fbm 生成虹膜纹理；`colorField()` 根据距离场命中的部件返回材质 id，让皮肤、眼睛、衣服分开上色。
- `map()` 在距离场评估前应用头部旋转矩阵 `g_headRot` / `g_headRotH`，因此动画不是移动 mesh，而是让采样空间本身变换。
- `Trace()` 先用头部和身体 bounding sphere 做裁剪，再在 `g_traceLimit=48` 内 sphere tracing，命中后由 `Normal()` 做四点梯度法线。
- `Shade()` 包含双光源、AO、阴影、镜面、Fresnel、sky reflection 和粗略 subsurface transmission，是皮肤蜡感的主要来源。
- `mainImage()` 是一个时间轴状态机，控制 blink、nose animation、点光源靠近鼻子、环境色切换、抗锯齿采样、桶形畸变和暗角。

这个样本适合学习“复杂 SDF 角色不是只靠一个 `map()`，而是通过部件函数、材质 id、动画空间变换和 shading 分层组织”的写法。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

## 可复用技巧

- 复杂有机角色可以拆成 `dSkinPart`、`dEye`、`dEar`、`dToga` 这类局部距离场函数，再由 `map()` 统一组合。
- 对称结构先 `abs(p.x)`，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。
- 用 `colorField()` 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。
- SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。
- 皮肤观感主要来自 AO 减弱、透射光、低强度反射和高光压缩，几何本体只是第一步。

## 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 角色是固定构型的程序雕刻，不是通用人脸生成器；改脸型需要直接调大量 magic numbers。
- 当前截图只验证默认时间线中的一个视角，没有逐段抽检睁眼、夜间、彩色光和消失动画。
- `noise(vec3)` 依赖默认噪声纹理语义，移植到非 Shadertoy 环境时要确认 `iChannel0` 是否被正确补齐。

## 后续复查重点

- 把 `dSkinPart()` 拆成“程序人脸 SDF primitive 组合”专题。
- 对比 `Face Generator`、`Realistic Eye` 等样本，整理角色/眼睛/皮肤的实现谱系。
- 抽取一个最小头部 SDF demo，去掉时间轴和后处理，验证建模核心是否清晰可复用。

## 二次复查记录

这篇应放在“程序化角色 SDF 建模”的核心章节。它不是一个普通头部模型，而是把人脸拆成大量局部距离场：头骨/脸颊/下颌/耳朵/眼球/嘴/衣领分别由椭球、胶囊、圆角盒和平滑布尔组合出来。学习时应从 `dSkinPart`、`dEye`、`colorField`、`Shade` 四个入口读，而不是在整段 `map` 里找单个“人头公式”。

最有价值的是角色建模和材质 id 的并行组织。`map` 负责距离，`colorField` 用类似逻辑返回部件 id；命中后 `Shade` 根据 id 选择皮肤、眼睛、衣服，再叠加 AO、透射、Fresnel、双光源和虹膜 fbm。这样说明复杂 SDF 角色需要“几何、材质、动画、光照”同时分层，不能只靠 primitive 堆形体。

动画层也值得教学。头部转动通过 `g_headRot/g_headRotH` 变换采样空间实现，眨眼和鼻尖灯光通过时间轴状态驱动。它不是 mesh rig，但已经展示了 SDF 角色如何用空间变换和参数变化做表演。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Md3GR4-Meditation_for_dummies.md`
- Local folder: `assets/love-top-1000/000148-Md3GR4-Meditation_for_dummies`
- Thumbnail: `assets/love-top-1000/000148-Md3GR4-Meditation_for_dummies/thumbnail.jpg`

## 质量审计记录

审计结论：这是程序化角色 SDF 建模与皮肤材质分层案例，源码标注 CC BY-NC-SA 3.0。它应作为 SDF 角色章节的核心样本，而不是普通半身像视觉参考。

教学拆解应从 `dSkinPart`、`dEye`、`colorField`、`Shade` 四个入口读：头骨、眼眶、鼻嘴、耳朵、颈部和衣服由椭球、胶囊、圆角盒和 smooth boolean 组合；材质 id 与距离场并行返回；命中后再由 AO、透射、Fresnel、双光源、虹膜 fbm 和时间轴动画形成皮肤/眼睛/衣物层次。

质量边界：角色是固定程序雕刻，不是通用人脸生成器；动画只覆盖预设时间线，噪声纹理语义依赖 Shadertoy 环境。手册中应把它与 `Realistic Eye`、胎儿/有机体 SDF 等案例建立角色材质谱系。
