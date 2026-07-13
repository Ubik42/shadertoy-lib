# Flying Centipede

```yaml
id: ttlGR4
name: Flying Centipede
author: Klems
source_url: https://www.shadertoy.com/view/ttlGR4
local_folder: assets/love-top-1000/000138-ttlGR4-Flying_Centipede
thumbnail: assets/love-top-1000/000138-ttlGR4-Flying_Centipede/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。

## 视觉理解

本地缩略图是暗色空间中的一条飞行蜈蚣/节肢生物：分段甲壳、腿、触须和弯曲身体在网格背景前运动，整体偏生物机械和程序怪物展示。它应归入 procedural creature、raymarched insect、animated segmented body、PBR/SSS organic shading，而不是未归类。

原始标签包括：procedural, 3d, raymarch, pbr, insect。

原始描述线索：Also VR compatible! Click to rotate the camera. 说明它同时支持普通鼠标旋转和 VR 入口。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 single image pass，复杂度为 medium-high。所有几何、动画、材质和相机都在 `image.glsl` 中完成，外部纹理主要用于甲壳/噪声细节。

主要技术归类应收敛为：procedural creature、segmented SDF body、raymarching、animated limbs、parametric path animation、PBR lighting、fake subsurface scattering、VR-compatible camera、texture detail sampling。

- GLSL 行数：530
- GLSL 字节数：15954
- 主要函数名：`DistributionGGX`, `GeometrySchlickGGX`, `GeometrySmith`, `body`, `computeLighting`, `computeSSS`, `de`, `fresnelSchlick`, `getBackground`, `getColor`, `getLighting`, `getNormal`, `grid`, `hash33`, `leg`, `mainImage`, `mainVR`, `path`, `pathd`, `paths`, `sdBox`, `sdCappedCylinder`, `smin`, `traceShadow`

- bufferReads: 0
- textureSamples: 2
- loops: 6
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 6
- lightingMentions: 18
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dfGRr |

核心链路：

- `path`、`pathd`、`paths` 定义整条生物身体的三维路径、切线和局部缩放，时间项让身体沿曲线飞行/摆动。
- `leg` 用多段 capped cylinder 和 smooth min 构造腿、触须、末端结构，步态相位由 segment index、`parm` 和时间共同控制。
- `body` 负责单个身体节段：把局部坐标变换到节段空间，组合有机组织、甲壳、腿和端部附属物，并采样纹理参与细节/颜色。
- `de` 遍历 21 个节段，只对最接近 ray 当前位置的两个节段求 `body`，避免每一步都完整评估全部节段。
- `getColor` 做覆盖式 raymarch/采样，命中后由 `getLighting`、GGX 函数、`computeSSS`、`traceShadow` 计算暗色甲壳、高光、阴影和伪次表面散射。
- `mainVR` 是 VR 入口，`mainImage` 复用相同逻辑并用鼠标控制普通相机。

### 教学拆解建议

- 录制鼠标旋转视角下的身体路径和腿部相位，确认动态特征。
- 画出 `path -> segment basis -> body/leg -> lighting` 的结构图，作为程序生物建模参考。
- 若后续索引用于生成 shader，应把关键词侧重在 segmented creature / insect SDF / fake SSS，而不是泛泛的 raymarch。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。

学习要点：
- 用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。
- 只评估离 ray 当前点最近的少数节段，可以显著降低多段生物 SDF 的求值成本。
- 腿部动画可以用 segment index + 相位偏移驱动，不需要骨骼系统也能得到行走/摆动感。
- 甲壳、肉质、触须等材质可共享同一距离场框架，通过 vec2 distance/material 或颜色 alpha 区分。

练习方向：
- 第一阶段只画动态脊柱。显示随时间摆动的 `path()`、`pathd` 切线、`paths` 尺度和局部方向帧，确认身体贴着空间曲线而不是直线复制。先把曲线骨架当作主数据结构理解。
- 第二阶段放置简化节段。在曲线上重复 8 到 12 个 capsule/sphere 节段，用颜色标出 segment index、局部坐标、朝向、缩放和最近节段范围。这个阶段只做身体体量，不加腿和材质。
- 第三阶段制作 body module。单独用 sphere、capsule、capped cylinder 组合躯干、甲壳、腿根、触须和附属物，再接回脊柱重复系统。每个部件输出材质 id 和距离，避免复杂生物变成不可调黑箱。
- 第四阶段加入腿部动画。用 segment index、左右侧、时间相位偏移驱动 capped cylinder 腿，观察错相摆动如何形成爬行/飞行生物动势，避免整排腿同步。腿部动画是程序生物可信度的关键。
- 第五阶段优化节段查询。只评估 ray 当前位置附近的少数 body 段，对比全量 21 段与最近段查询的 raymarch 成本、漏判和视觉收益。多节生物不能无脑全量求值。
- 第六阶段加入材质层。补 texture 壳纹、GGX/Fresnel、阴影、fake SSS 和湿润高光，比较白模、基础材质、完整外壳三版。材质要服务甲壳、肉质、触须等部位区分。
- 第七阶段测试相机与构图。加入 VR/鼠标相机、飞行路径和近景掠过镜头，检查分段身体在不同视角下是否穿帮。程序生物案例必须测试侧面、正面和近景。
- 第八阶段写重写结构。把路径、节段、腿、材质、相机五个模块拆开记录；它是曲线骨架 + 重复局部部件的程序怪物建模参考，不是普通昆虫素材。

## 其他信息

### 可复用技巧

- 用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。
- 只评估离 ray 当前点最近的少数节段，可以显著降低多段生物 SDF 的求值成本。
- 腿部动画可以用 segment index + 相位偏移驱动，不需要骨骼系统也能得到行走/摆动感。
- 甲壳、肉质、触须等材质可共享同一距离场框架，通过 `vec2 distance/material` 或颜色 alpha 区分。
- 暗色 PBR 加少量 fake SSS 能让程序昆虫既有硬壳反光，也有生物组织的半透明感。

### 局限

- 单 pass 内容密度很高，几何、动画、材质和相机耦合在一个文件里，教学时最好拆成“路径、节段、腿、着色”几个模块讲。
- 生物形态高度依赖作者手调参数；直接换形态时需要重调节段尺寸、腿部相位和材质常量。
- 纹理输入会影响甲壳/表面细节，本地渲染要确认纹理采样路径可用。

### 二次复查记录

这条适合放在“程序生物：路径骨架、局部坐标与重复部件”的进阶章节。它的复杂度不是来自 mesh，而是来自一条随时间摆动的 `path()` 脊柱，以及沿脊柱重复放置的 body segment 和 leg SDF。学习时要先把它看成“曲线骨架上的多段局部坐标系”，再看每个局部坐标系里如何拼出虫身、足、壳和细节。

`de()` 的优化思路很值得记录。源码先沿路径寻找离当前采样点最近的 segment 参数，然后只评估最近的两个 body 段，而不是把 21 段全部精确计算一遍。`body()` 内部再调用 `leg()`，并根据 segment index、phase 和路径尺度调整腿的姿态。这个结构说明程序生物的重复模块必须配合空间剪枝，否则 raymarch 每一步都会变得很贵。

材质层也不是普通 lambert。源码包含 GGX 分布、几何项、Fresnel、shadow trace 和伪 SSS，`getLighting()` 把硬壳高光、半透明次表面感和局部 albedo alpha 混在一起，使昆虫身体既有湿润外壳又有肉感。教学时可以把它与简单 SDF 玩具区分开：这里已经是“骨架动画 + 局部部件建模 + PBR-like/SSS 风格着色”的组合案例。前端可把它归为高复杂度 creature shader，而不是普通 tunnel 或 fractal。

### 质量审计记录

审计结论：这是路径骨架驱动的分段程序生物 SDF 案例，源码没有明确统一许可证且依赖纹理细节。它应放在 geometry.sdf-primitives-composition / procedural segmented creature 节点，并与 PBR-like、fake SSS 和 VR camera 主题交叉引用。

教学拆解应按结构分层：`path/pathd/paths` 定义飞行身体的脊柱、切线和尺度；每个节段在局部坐标中由 `body` 组合甲壳、有机体、腿和附属物，`leg` 用 capped cylinder 与相位偏移生成摆动肢体；`de` 通过最近 segment 查询只评估少数 body 段，避免 21 段全量计算；材质层用 GGX、Fresnel、shadow 和 fake SSS 组织湿润外壳与肉感。

质量边界：形态高度手调，几何、动画、材质和相机都耦合在单 pass 中，重写时应拆成路径、节段、腿、材质四个模块。手册中应把它作为“曲线骨架 + 重复局部部件”的程序怪物建模参考，而不是普通昆虫素材。
