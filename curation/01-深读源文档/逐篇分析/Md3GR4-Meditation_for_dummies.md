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
```

## 简介

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

## 视觉理解

本地截图是一个近景程序化人头/半身像：浅蓝背景中，角色后脑占据画面右侧，左侧能看到凹进去的眼眶和偏卡通化的脸部轮廓，下方露出棕黄色衣领。材质是柔和的皮肤/蜡质高光，阴影里有轻微次表面散射感，整体更接近“用 SDF 建模角色头部”的技术练习，而不是写实角色渲染。

原始描述是 Modeling human head and play with animations。源码时间轴会控制睁眼、鼻尖灯光、头部转动、夜间/彩色氛围等状态；截图只截到了其中一个默认动画片段。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 把 `dSkinPart()` 拆成“程序人脸 SDF primitive 组合”专题。
- 对比 `Face Generator`、`Realistic Eye` 等样本，整理角色/眼睛/皮肤的实现谱系。
- 抽取一个最小头部 SDF demo，去掉时间轴和后处理，验证建模核心是否清晰可复用。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：参考样本。

学习说明：

SDF 人头角色建模 shader。它用椭球、胶囊、圆角盒和平滑布尔组合出头骨、眼眶、鼻子、嘴、耳朵、颈部和衣服，再用材质 id、虹膜 fbm、双光源、AO、Fresnel 与近似 SSS 做出柔和皮肤观感。

学习要点：
- 复杂有机角色可以拆成 dSkinPart、dEye、dEar、dToga 这类局部距离场函数，再由 map() 统一组合。
- 对称结构先 abs(p.x)，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。
- 用 colorField() 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。
- SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。

练习方向：
- 第一阶段只做头部大形。用椭球和胶囊组合头骨、脸颊、下颌、颈部，先不要加眼睛和耳朵；把每个 primitive 的距离以不同颜色显示，确认 smooth union 的过渡不会把脸部轮廓糊成一团。
- 第二阶段建立左右对称建模习惯。先对 `p.x` 做 `abs` 复用左右两侧，再在局部空间偏移眼眶、耳朵、鼻孔和嘴角。练习时保留“左右拆开显示”的调试开关，用来检查对称复用是否破坏表情和五官比例。
- 第三阶段拆 `dSkinPart`、`dEye`、`dEar`、`dToga` 这类局部函数。每个函数先只返回距离和部件 id，不急着进入高质量 shading；目标是让角色建模从“巨大 map 函数堆公式”变成可增删的局部模块。
- 第四阶段写并行的 `colorField()` 或材质查询函数。用皮肤、眼白、虹膜、衣服、口腔等纯色 id 检查命中范围，然后在 `Shade()` 中分别加入 AO、Fresnel、透射、镜面高光、虹膜 fbm 和皮肤暖色散射。
- 第五阶段练习 SDF 角色动画。头部转动用采样空间变换完成，眨眼用眼皮/眼眶距离参数变化完成，鼻尖灯或近距离点光源用时间曲线控制。记录它和 mesh rig 的差异：局部形体容易参数化，但复杂表情和拓扑细节不容易扩展。
- 第六阶段整理成两版成果：一版是无后期的最小 SDF 头像，便于学习建模；另一版再加入暗角、镜头畸变、时间轴和环境光变化，便于学习作品包装。这样可以清楚区分“角色距离场结构”和“演出化画面处理”。

### 学习拆解与前端展示补充

- 这篇应作为程序化 SDF 人头角色建模案例。前端要把 `dSkinPart`、`dEye`、`dEar`、`dToga`、`colorField`、`Shade` 分成学习入口，而不是让用户从完整 `map` 中硬找人头公式。
- 几何层需要部件树：头骨、脸颊、下颌、眼眶、鼻子、嘴、耳朵、颈部、衣领分别显示距离和 id。这样能看出复杂角色来自局部 primitive 和 smooth boolean 的组合。
- 材质 id 与距离场并行是重点。前端应提供纯色 id、皮肤/眼睛/衣服材质、虹膜 fbm、AO、Fresnel、近似 SSS、双光源逐层开关，让用户理解皮肤观感不是几何本身自动产生的。
- 时间轴也要切片：头部转动、眨眼、鼻尖灯、夜间/彩色氛围、消失阶段分别给固定截图。单帧不能代表这个角色 shader 的表演结构。
- 前端展示建议：做成“SDF 人头角色拆解台”，包含部件距离/id、对称建模、采样空间动画、材质分层、皮肤光照、时间轴切片、CC BY-NC-SA 边界和固定雕刻非通用人脸说明。

## 其他信息

### 可复用技巧

- 复杂有机角色可以拆成 `dSkinPart`、`dEye`、`dEar`、`dToga` 这类局部距离场函数，再由 `map()` 统一组合。
- 对称结构先 `abs(p.x)`，再给眼睛、耳朵、鼻孔等局部特征做偏移，能减少一半建模量。
- 用 `colorField()` 这种伴随距离场的材质 id 查询，可以避免把材质判断散落在 shading 里。
- SDF 角色动画可以通过变换采样空间实现，头部转动、眨眼、鼻部动作都不需要 mesh rig。
- 皮肤观感主要来自 AO 减弱、透射光、低强度反射和高光压缩，几何本体只是第一步。

### 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 角色是固定构型的程序雕刻，不是通用人脸生成器；改脸型需要直接调大量 magic numbers。
- 当前截图只验证默认时间线中的一个视角，没有逐段抽检睁眼、夜间、彩色光和消失动画。
- `noise(vec3)` 依赖默认噪声纹理语义，移植到非 Shadertoy 环境时要确认 `iChannel0` 是否被正确补齐。

### 二次复查记录

这篇应放在“程序化角色 SDF 建模”的核心章节。它不是一个普通头部模型，而是把人脸拆成大量局部距离场：头骨/脸颊/下颌/耳朵/眼球/嘴/衣领分别由椭球、胶囊、圆角盒和平滑布尔组合出来。学习时应从 `dSkinPart`、`dEye`、`colorField`、`Shade` 四个入口读，而不是在整段 `map` 里找单个“人头公式”。

最有价值的是角色建模和材质 id 的并行组织。`map` 负责距离，`colorField` 用类似逻辑返回部件 id；命中后 `Shade` 根据 id 选择皮肤、眼睛、衣服，再叠加 AO、透射、Fresnel、双光源和虹膜 fbm。这样说明复杂 SDF 角色需要“几何、材质、动画、光照”同时分层，不能只靠 primitive 堆形体。

动画层也值得教学。头部转动通过 `g_headRot/g_headRotH` 变换采样空间实现，眨眼和鼻尖灯光通过时间轴状态驱动。它不是 mesh rig，但已经展示了 SDF 角色如何用空间变换和参数变化做表演。

### 质量审计记录

审计结论：这是程序化角色 SDF 建模与皮肤材质分层案例，源码标注 CC BY-NC-SA 3.0。它应作为 SDF 角色章节的核心样本，而不是普通半身像视觉参考。

教学拆解应从 `dSkinPart`、`dEye`、`colorField`、`Shade` 四个入口读：头骨、眼眶、鼻嘴、耳朵、颈部和衣服由椭球、胶囊、圆角盒和 smooth boolean 组合；材质 id 与距离场并行返回；命中后再由 AO、透射、Fresnel、双光源、虹膜 fbm 和时间轴动画形成皮肤/眼睛/衣物层次。

质量边界：角色是固定程序雕刻，不是通用人脸生成器；动画只覆盖预设时间线，噪声纹理语义依赖 Shadertoy 环境。手册中应把它与 `Realistic Eye`、胎儿/有机体 SDF 等案例建立角色材质谱系。
