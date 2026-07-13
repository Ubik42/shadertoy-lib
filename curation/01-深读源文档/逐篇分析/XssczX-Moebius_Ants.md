# Moebius Ants

```yaml
id: XssczX
name: Moebius Ants
author: Klems
source_url: https://www.shadertoy.com/view/XssczX
local_folder: assets/love-top-1000/000143-XssczX-Moebius_Ants
thumbnail: assets/love-top-1000/000143-XssczX-Moebius_Ants/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 `de` 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。

## 视觉理解

Moebius Ants 是一个 Escher 风格的程序几何小品：多只橙黑色蚂蚁沿白色莫比乌斯带爬行，带面有规则方格/孔洞，整体是 toon/sketch 风格的 SDF raymarch 场景。

原始标签包括：3d, raymarch, escher, toon, insect, leg, reproduction。

原始描述线索：Loosely inspired by an Escher sketch. I had a nice anti-aliasing going on at some point (see line 428) but it was too expensive for this shader. Click the screen to rotate the camera!

这篇不是普通抽象图案，而是“复杂小模型 SDF + 拓扑带面 + 漫画描边”的组合。适合作为 procedural insect、Moebius strip、Escher-like looping composition 的学习条目。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，复杂度为 medium。没有外部 texture/buffer，所有蚂蚁、莫比乌斯带、材质和光照都在一个片元着色器中生成。

主要技术归类为：SDF character/insect modeling、Moebius strip coordinate transform、raymarching、IK-like leg construction、toon/sketch lighting、soft shadow cone tracing、mouse camera orbit、no external media。

- GLSL 行数：485
- GLSL 字节数：16475
- 主要函数名：`computeColor`, `computeNormal`, `computeSoftShadows`, `de`, `deAnt`, `deAntLeg`, `hash33`, `intersect`, `mainImage`, `rot`, `sdBox`, `sdCapsule`, `sdEllipsoid`, `smax`, `smin`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 6
- raymarchMentions: 0
- sdfMentions: 17
- lightingMentions: 13
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `deAnt` 用 ellipsoid、capsule、box、smooth min/max 组合蚂蚁头部、胸部、腹部、触角、腿和眼睛，并根据 `phase` 做轻微步行动画。
- `deAntLeg` 先把腿转换到局部平面，再用 `intersect` 求两段腿骨的关节点位置，最后用三段 capsule 拼出腿部；这是一个简化 IK 结构。
- `de` 先把世界坐标变换成莫比乌斯带局部坐标，`theta` 控制带面半扭转；方格带面和蚂蚁位置都在这个坐标系里计算。
- `computeNormal` 通过后向差分求 SDF 法线，`computeSoftShadows` 用 16 步 cone trace 得到软阴影。
- `computeColor` 混合太阳光、补光、环境光、specular、假 subsurface scattering 和素描式明暗分层，形成漫画/插画观感。
- `mainImage` 默认相机在 `vec3(-40,0,0)`，鼠标按下时才旋转相机；raymarch 最多 100 步，并累积 `borderAcc` 生成黑色描边。

### 教学拆解建议

- 可把它加入“程序角色/SDF 生物”专题，和 Happy Jumping、Arlo 等角色样本对照。
- 如果前端展示源码入口，应高亮 `deAnt`、`deAntLeg`、`de`、`computeColor`。
- 后续可补一张 Moebius 坐标变换示意图，帮助人类学习者理解带面和蚂蚁排布。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

Moebius Ants 是纯程序 SDF 场景，核心是把蚂蚁建模和莫比乌斯带坐标变换写进同一个 `de` 距离函数。它适合学习“复杂对象如何用小 SDF 原语组合”以及“如何用拓扑坐标变换把对象排布到循环曲面上”。

学习要点：
- 把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。
- 两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部。
- 莫比乌斯带不需要显式网格，可在距离函数里用 cylindrical coordinate + 半扭转局部坐标描述。
- 黑色边线可以通过 raymarch 过程中的边界累积近似，不必做后处理边缘检测。

练习方向：
- 第一阶段先在平面上建简化蚂蚁。腹部、胸部、头、触角、眼睛分别用 ellipsoid、capsule、box 和 smooth min/max 局部组合，先不进入莫比乌斯带，专心调清比例和朝向。
- 第二阶段单独实现 `deAntLeg`。把腿转到局部平面，用两段长度求交确定膝点，再用三段 capsule 连接髋部、膝点和脚点；给 `phase` 加轻微步行动画，检查腿不会穿过身体或带面。
- 第三阶段拆昆虫材质。给身体、腿、触角、眼睛分别输出 id 色、法线和 toon 阶调，确认复杂 SDF 生物可以按局部部件调试，而不是整体黑盒。
- 第四阶段写莫比乌斯带局部坐标。把世界点转换到柱坐标/半扭转带面坐标，先只画白色带面、格纹、法线和参数线；确认绕一圈后方向翻转的拓扑关系。
- 第五阶段把蚂蚁放进带面坐标系。让位置、朝向、缩放和动画相位都来自同一个带面参数，多个实例沿带面循环排布；对比普通圆环和莫比乌斯带上对象朝向的差异。
- 第六阶段处理描边与阴影。在 raymarch 过程中累积类似 `borderAcc` 的边界项做黑色漫画描边，再加入 cone trace 软阴影、AO 和 toon/sketch 分层光照；分别截图模型、带面、描边、最终合成。
- 第七阶段做拓扑迁移练习。把蚂蚁换成小车、文字、珠子或抽象标记，保持莫比乌斯坐标；再把带面换成普通环、螺旋带或双扭转带，观察对象朝向规则如何变化。
- 最后把它拆成两个索引入口：一条是复杂 SDF 生物/昆虫建模，一条是对象排布到非平凡拓扑域；源码耦合较强，学习时按这两条线拆读。

## 其他信息

### 可复用技巧

- 把昆虫拆成腹部、胸部、头、触角、腿这些局部 SDF 模块，复杂度比一次写整体模型低很多。
- 两圆/两段长度求交可作为腿部 IK 的轻量替代，用 capsule 连接即可形成可信腿部。
- 莫比乌斯带不需要显式网格，可在距离函数里用 cylindrical coordinate + 半扭转局部坐标描述。
- 黑色边线可以通过 raymarch 过程中的边界累积近似，不必做后处理边缘检测。
- 鼠标只控制相机，不影响几何状态，适合做可交互但状态简单的预览样本。

### 局限

- 单 pass 内 SDF、动画、材质、描边全部耦合；改写时应先拆 `deAnt`、Moebius 坐标、lighting 三块。
- 抗锯齿注释中提到更好的方案太贵，当前边缘仍有 sketch/toon 风格下的颗粒和硬边。
- 蚂蚁是程序模型，不是可替换 mesh；想换成其他昆虫需要重写大量 SDF 局部结构。
- no external media dependency detected

### 二次复查记录

这条应放在“复杂 SDF 小模型 + 拓扑坐标排布”的高阶学习节点。蚂蚁本身由 `deAnt` 管理，腹部、胸部、头、触角、腿、眼睛等都拆成 ellipsoid、capsule、box 和 smooth min/max；`deAntLeg` 更有学习价值，它把腿转到局部平面，用两段长度求交的方式确定关节点，再用三段 capsule 连接，近似一个轻量 IK 腿。

莫比乌斯带部分在 `de` 中完成：世界点先进入柱坐标/带面坐标，`theta` 控制半扭转，蚂蚁位置和带面格纹都在这个局部系统中计算。这样不需要显式 mesh，也能把多个程序蚂蚁排布在循环扭转曲面上。渲染上，`computeSoftShadows` 做 cone trace 软阴影，`computeColor` 混合太阳光、补光、环境、specular 和假 SSS，march 过程中的 `borderAcc` 则产生黑色漫画描边。

教学手册里可以把它拆成两条线：一条是“如何用 SDF 原语搭一个可读生物”，另一条是“如何把对象放到非平凡坐标域上”。它和 `Impossible Ring` 的关系是从简单视觉错觉升级到真实拓扑坐标。局限是单 pass 内模型、动画、材质、描边高度耦合，抗锯齿也偏 sketch 风格；复用时应抽象方法，而不是直接复制完整 `de`。

### 质量审计记录

审计结论：这是复杂 SDF 昆虫模型与莫比乌斯带拓扑坐标排布的综合案例，源码没有明确统一许可证。它应放在程序角色/SDF 生物和非平凡曲面排布的交叉章节。

教学拆解应分两条线：`deAnt/deAntLeg` 展示如何用 ellipsoid、capsule、box 和 smooth min/max 建蚂蚁，腿部用两段长度求交近似 IK；`de` 则把世界点转到莫比乌斯带局部坐标，`theta` 控制半扭转，带面格纹与蚂蚁位置都在这个坐标系中生成。`borderAcc` 与 `computeColor` 负责漫画描边和 toon/sketch 材质。

质量边界：模型、动画、材质、描边在单 pass 中耦合，抗锯齿偏 sketch 风格；换生物需要重写大量局部结构。手册中应把它作为“对象建模”和“对象放到拓扑域上”两条路线同时索引。
