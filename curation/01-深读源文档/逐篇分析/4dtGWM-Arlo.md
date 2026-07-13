# Arlo

```yaml
id: 4dtGWM
name: Arlo
author: iq
source_url: https://www.shadertoy.com/view/4dtGWM
local_folder: assets/love-top-1000/000126-4dtGWM-Arlo
thumbnail: assets/love-top-1000/000126-4dtGWM-Arlo/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

## 视觉理解

本地缩略图是绿色卡通恐龙 Arlo 站在开阔荒原上，远景有岩石地形和蓝天云层。它的核心不是普通地形，而是用 SDF 重建一个具备头、长颈、身体、四肢、尾巴、眼睛、脚趾和材质层次的角色。

原始标签包括：procedural, 3d, raymarching, distancefield, sdf。

原始描述线索明确说明：这是 Pixar 电影 The Good Dinosaur 中 Arlo 的简化 procedural distance field fan-art，并使用 ray differentials 做 heightmap 和 texture filtering，避免边缘伪影。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 single image pass，复杂度为 high。一个 pass 内同时完成角色 SDF、地形高度、ray differentials、材质过滤、阴影/AO、天空云和最终调色。

主要技术归类应收敛为：SDF character modeling、procedural fan-art、Bezier limb/neck/tail SDF、ellipsoid body modeling、terrain height field、ray differentials texture filtering、soft shadow/AO、cartoon material shading、restricted IQ license。

- GLSL 行数：882
- GLSL 字节数：26548
- 主要函数名：`base`, `calcNormal`, `calcOcclusionArlo`, `calcOcclusionTerrain`, `calcShadowArlo`, `calcShadowTerrain`, `cloud`, `det`, `getClosest`, `headTransform`, `leg`, `legSimple`, `mainImage`, `mapArlo`, `mapArloSimple`, `mapTerrain`, `mapTotal`, `raycast`, `render`, `sdBezier`, `sdEllipsoid`, `sdSegment`, `sdSphere`, `setCamera`, `shade`, `smax`, `smin`, `sphIntersect`, `texcube`, `textureImproved`

- bufferReads: 0
- textureSamples: 9
- loops: 7
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 45
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dfGRr |

核心链路：

- 文件头部声明严格许可限制，并说明这是手工 eyeballing 的 SDF fan-art，没有使用 Pixar 资产。
- `mapArlo` 用 ellipsoid、segment、Bezier tube、smooth min/max 拼出身体、尾巴、脖子、头、嘴、眉毛、眼窝、鼻孔、四肢、脚掌和指甲；`headTransform` 单独控制头部姿态。
- `mapArloSimple` 是简化几何，主要用于阴影等低成本查询。
- `mapTerrain` 用纹理采样构造远景地形高度、石块扰动和草地 mask；`mapTotal` 将角色和地形组合。
- `raycast` 先检查 Arlo 的 bounding sphere，再分别对 Arlo 和 terrain 做 raymarch，减少角色 SDF 的无效求值。
- `shade` 根据 material id 区分 Arlo 皮肤、眼睛、地形和指甲；核心亮点是 ray differentials 计算 `dposdx/dposdy`，再用 `textureGrad`/`texcube` 做抗伪影过滤。
- 光照由太阳、天空 dome、地面 bounce、背光、AO、软阴影、Fresnel/SSS 近似和雾共同组成。

### 教学拆解建议

- 在 UI/检索结果中保留 restricted 标记，AI 调用时只总结机制，不生成可复制源码。
- 单独整理 `mapArlo -> raycast -> shade` 的结构图。
- 如果做角色 SDF 专题，可和 `Happy Jumping`、`Monster` 等 iq 角色样本对照。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可严格受限，知识库中只作为机制学习和链接引用，不作为可复用代码素材。

学习要点：
- 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。
- 用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。
- ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。
- 皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。

练习方向：
- 第一阶段做原创角色骨架。不要复刻原题材，先用一个自定义小生物作为练习对象：身体用 ellipsoid，脖子/尾巴用 Bezier tube，四肢用 segment capsule，头部放在局部坐标系里。目标是学习复杂 SDF 角色的分层组织，而不是学习某个具体角色外形。
- 第二阶段单独拆肢体函数。以一条腿为例，把大腿、小腿、膝盖、脚掌、脚趾、指甲和软连接分别做成 SDF 小件，用 smooth min/max 组合。输出每个子件的 material id 和距离值，帮助理解角色感来自多个简单 primitive 的比例关系。
- 第三阶段建立部位级局部坐标。为头、眼、嘴、四肢、尾巴分别建立局部变换，测试旋转、缩放和偏移如何改变表情与姿态。复杂 SDF 角色的可维护性取决于局部坐标是否清晰，这一节要画出结构树。
- 第四阶段写简化阴影 SDF。为完整角色单独写 simple map 服务 shadow/AO 查询，比较完整 SDF 与简化 SDF 在阴影成本、轮廓误差、接触阴影和穿帮上的差异。这个练习能解释高复杂度角色为什么常需要多套距离场。
- 第五阶段加入 bounding sphere 或 coarse proxy。先用粗略包围体裁掉无效角色求值，再进入精细角色 SDF；记录不同相机距离和屏幕占比下的性能收益。它是单 pass 复杂角色能跑起来的重要工程技巧。
- 第六阶段练 ray differentials。命中后计算相邻屏幕射线差分，把 `dposdx/dposdy` 传给 `textureGrad` 或三平面采样，观察远处地形、皮肤纹理、斑点和噪声的闪烁变化。把普通 `texture` 和带梯度采样并排录屏。
- 第七阶段分层恢复完整镜头。按角色白模、角色材质、地形、天空云、太阳光、天空光、地面反弹、SSS 近似、雾和色调的顺序打开；每层写明它解决的是形体、空间、质感、气氛还是镜头统一问题。
- 第八阶段形成 SDF 角色学习模板。总结为“primitive 组合 -> 局部坐标 -> 简化查询 -> 纹理过滤 -> 光照整合”的路线。受限边界要写清楚：只保留机制抽象、结构图和原创练习，不照搬 fan-art 造型或源码。
- 增加角色 SDF 拆层。分别显示身体 ellipsoid、长颈/尾巴 Bezier tube、四肢 segment capsule、头部局部坐标、眼嘴鼻细节、脚趾/指甲、材质 id 和 smooth union/cut 结果。
- 做表情/姿态参数面板。显示 `headTransform`、头部朝向、眼睛/嘴部局部构造、四肢比例、尾巴曲线和局部变换如何改变最终轮廓。
- 建材质与轮廓可读性对照。关闭纹理/光照只看 silhouette，逐层打开皮肤区域、背部斑纹、眼睛高光、SSS 近似、AO、soft shadow、地形和背景，说明角色识别来自比例与关键特征。
- 做工程边界剖面。对比完整角色 SDF、`mapArloSimple` 简化阴影版本、bounding sphere 裁剪、ray differentials 纹理过滤和三张纹理输入，说明复杂单 pass 角色的性能与资产依赖。
- 前端展示建议：提供 character-shape layer viewer、expression/pose phase graph、silhouette readability compare、material-id debugger、ray-differential texture panel、license/source badge 和“角色结构学习非通用模型资产”提示。

## 其他信息

### 可复用技巧

- 角色建模可分为身体 ellipsoid、四肢 segment/ellipsoid、尾巴/脖子 Bezier tube、头部局部变换几个模块。
- 用简化 SDF 版本服务阴影查询，可降低复杂角色的额外 raymarch 成本。
- ray differentials 能把 raymarched 命中点的屏幕导数传入纹理采样，改善地形和皮肤纹理的边缘过滤。
- 皮肤颜色可以用位置、法线和纹理噪声混合，形成腹部、鼻子、背部斑纹等区域差异。
- 地形、角色、天空云可以在单 pass 内做出完整构图，但需要严格控制 bounding 和采样成本。

### 局限

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；只能作为学习笔记与链接引用。
- 角色是固定姿态 fan-art，不是可动画骨骼模型。
- 材质依赖三张纹理输入；本地渲染要确保资源完整。
- 单 pass 高耦合，拆成教学材料时应按 geometry、terrain、filtering、lighting 分段讲。

### 二次复查记录

Arlo 是“复杂 SDF 角色场景”的高价值案例，应该放在教学书的高级章节。它不是靠一个巧妙公式生成图案，而是把角色建模、地形、天空、纹理过滤、阴影和调色全部压进单个 Image pass。学习者不应先复制代码，而应先学它的分层组织方式。

角色建模可以拆成几个模块：身体是多个 ellipsoid 的平滑组合，四肢由 segment/ellipsoid/paw/nail 组成，尾巴和脖子用 Bezier tube，头部先通过 `headTransform` 进入局部坐标再构建嘴、眉、眼窝、鼻孔和眼球。`leg` 函数尤其适合教学，因为它展示了一个肢体如何由上肢、下肢、膝盖、脚掌、脚趾和指甲多个 SDF 小件组合成有角色感的结构。

渲染链路上，`raycast` 先用 Arlo 的 bounding sphere 避免无意义地评估复杂角色 SDF；阴影使用 `mapArloSimple` 的简化版本降低成本；地形由 height field 和纹理输入构建。最值得单独成章的是 ray differentials：`render` 计算相邻屏幕射线，`shade` 把命中点差分 `dposdx/dposdy` 传入 `textureGrad` 和 tri-planar `texcube`，让 raymarched 物体上的贴图过滤不至于在边缘和远处严重闪烁。

材质也不是单一 cartoon diffuse。皮肤有腹部、鼻子、背部斑纹、纹理扰动和近似 SSS；眼睛有独立材质和高光；地形有石头/草地混合；整体光照包含太阳、天空 dome、地面 bounce、背光、AO、软阴影和雾。它的独特亮点是“用 SDF 做到接近完整角色镜头”，但也正因为如此，高耦合和许可限制都很强。教学书中应强调机制提炼，不把它当模板工程。

### 质量审计记录

审计结论：这是受限授权的复杂 SDF 角色镜头案例，应放在 geometry.sdf-primitives-composition / advanced character SDF and ray differentials 节点。它的核心价值是展示角色建模、terrain、纹理过滤、简化阴影 SDF 和完整光照如何在单 pass 中协作。

教学拆解应按模块讲：`mapArlo()` 用 ellipsoid、segment、Bezier tube、smooth min/max 和头部局部变换构造身体、长颈、尾巴、四肢、脚趾、眼睛和嘴鼻；`mapArloSimple()` 服务阴影查询，避免每条阴影 ray 都评估完整角色；`raycast()` 先用 bounding sphere 裁掉无效角色求值；`shade()` 计算 ray differentials，把命中点差分传给 `textureGrad/texcube`，解决 raymarched 表面纹理过滤和远处闪烁问题。材质层再叠皮肤区域、眼睛、高光、SSS 近似、地形和天空雾。

质量边界：源码限制托管、分发、改作、产品使用、NFT 和 AI 训练；题材也是 fan-art。手册中应只做机制抽象和结构图，不把它作为可复制角色模板。
