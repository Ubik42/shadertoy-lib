# 3.4 半透明、次表面散射与有机材质

[返回教学手册目录](../README.md)

所属阶段：材质与画面可信度：光照、透明、PBR 与后处理

学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

## 学习定位

### 要掌握的概念

- translucency
- SSS
- thickness
- back lighting
- absorption
- organic material

### 练习目标

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #900 subsurface lighting model / SSS 近似材质测试 shader | 已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model） | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径… | [doc](../../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| #627 Realistic Eye / 眼球材质 R&D shader | 已深读，建议二次审计（reviewed_visual_and_code） | Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass… | [doc](../../../deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| #877 Wax (fake subsurface) / SDF 蜡质材质演示 | 已深读，建议二次审计（reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa） | Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作… | [doc](../../../deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| #615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | 胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。 | [doc](../../../deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| #15 Snail / 高度完整的程序化微距自然场景 | 已深读，可直接学习（reviewed_visual_and_code） | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 | [doc](../../../deep-generated/shaders/ld3Gz2-Snail.md) |
| #51 Goo / 半透明黏液材质 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slim… | [doc](../../../deep-generated/shaders/lllBDM-Goo.md) |
| #752 Transparent Lattice / 透明晶格体积累积 shader | 已深读，建议二次审计（reviewed_visual_and_code_transparent_lattice） | 一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。 | [doc](../../../deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| #422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 已深读，已有二次复查记录（reviewed_code_preview_limited） | 一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。 | [doc](../../../deep-generated/shaders/wljSz1-Subsurface_lattice.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：8 个。先读 #877 Wax (fake subsurface) / SDF 蜡质材质演示、#615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader、#15 Snail / 高度完整的程序化微距自然场景，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 空间重复、镜像、折叠与分形距离估计：3 个。先读 #752 Transparent Lattice / 透明晶格体积累积 shader、#251 Sea Creature / 递归 SDF 海洋生物 shader、#355 Biomine / gyroid 驱动的有机矿洞 raymarch，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 云、雾、烟与体积积分：3 个。先读 #425 enlightened dark cloud / 解析薄层散射实验、#546 protoplasm / 透明壳层原生质 shader、#92 furball / raymarched 毛球，比较它们的几何入口、材质项、pass 分工和性能取舍。
- PBR、BRDF、粗糙度与金属度：1 个。先读 #900 subsurface lighting model / SSS 近似材质测试 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 反射、折射、Fresnel 与玻璃/水/晶体：1 个。先读 #627 Realistic Eye / 眼球材质 R&D shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #900 subsurface lighting model / SSS 近似材质测试 shader | 已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model） | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径… | [doc](../../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| #627 Realistic Eye / 眼球材质 R&D shader | 已深读，建议二次审计（reviewed_visual_and_code） | Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass… | [doc](../../../deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| #877 Wax (fake subsurface) / SDF 蜡质材质演示 | 已深读，建议二次审计（reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa） | Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作… | [doc](../../../deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| #752 Transparent Lattice / 透明晶格体积累积 shader | 已深读，建议二次审计（reviewed_visual_and_code_transparent_lattice） | 一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。 | [doc](../../../deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| #425 enlightened dark cloud / 解析薄层散射实验 | 已深读，建议二次审计（reviewed_visual_and_code） | 一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。 | [doc](../../../deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| #251 Sea Creature / 递归 SDF 海洋生物 shader | 已深读，建议二次审计（reviewed_visual_and_code） | 一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。 | [doc](../../../deep-generated/shaders/csB3zy-Sea_Creature.md) |

本章学习目标：学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

## 本章技术分布

- Shader 数量：16
- 难度范围：3-5
- 角色结构：核心 6，教程 3，进阶 3，参考 2，案例 1，封顶 1
- 预览能力：完整可预览 11，媒体缺失 3，视觉可预览 2
- 整理质量：初次深读 16，二次复查 5，二次审计候选 15

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 16 |
| 技术实现/渲染与材质/体积渲染 | 15 |
| 技术实现/渲染与材质/法线_阴影_AO | 13 |
| 技术实现/渲染与材质/次表面散射 | 12 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 11 |
| 技术实现/运行能力/可完整预览 | 11 |
| 技术实现/程序信号/Hash_随机 | 9 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 9 |
| 技术实现/音视频与输入/纹理采样 | 9 |
| 技术实现/运行能力/依赖外部媒体 | 9 |
| 技术实现/运行能力/依赖 Volume 资源 | 7 |
| 技术实现/后处理/色调映射 | 6 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（8）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染、技术实现/程序信号/Hash_随机。 本章目标仍然是：学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #877 Wax (fake subsurface) / SDF 蜡质材质演示 | 4 | 教程 | 沿光方向采样距离场可以便宜近似物体厚度透光。；SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。；蜡质材质需要弱反射、… |
| #615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 5 | 参考 | 复杂生物体可以拆成头、躯干、四肢、附属物等 SDF 模块，再用 smin 软连接。；胶囊半径沿长度插值，比固定半径 capsule 更适合手指、脚趾和肢体。；粗包围体提前返回能显… |
| #15 Snail / 高度完整的程序化微距自然场景 | 5 | 封顶 | 复杂生物可以拆成多个局部 SDF map，再统一 raymarch。；透明水滴最好单独 map 和 shade，不要混在不透明材质里。；纹理可以只用于细节/颜色，形体仍由程序距离… |
| #51 Goo / 半透明黏液材质 shader | 4 | 核心 | SDF 软体材质可以用噪声扰动体积边界。；次表面散射可通过沿内部方向多次采样距离场近似。；后期色差和柔焦能强化黏液/镜头感。；Filmic tone mapping 对高光材质很… |
| #422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 4 | 核心 | 重复 lattice 可以先写成干净 SDF，再用 volume texture 做细微扰动。；smin 适合把球与管线连接成有机结构，避免硬交线。；Fake SSS 可以用少量… |
| #635 Alien cocoons / 外星生物茧 raymarch shader | 4 | 核心 | thickness 可以通过沿反法线方向探测距离场近似，不必真实体积积分。；smooth min 很适合把多个球体/枝条融合成有机形体。；纹理噪声叠加到 SDF 距离上，可快速得… |

### 空间重复、镜像、折叠与分形距离估计（3）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/次表面散射、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #752 Transparent Lattice / 透明晶格体积累积 shader | 4 | 核心 | 透明结构可以用“阈值附近多层累积”代替复杂排序。；距离场重复和两套距离组合能快速构造复杂 lattice。；点光距离衰减、Fresnel 和镜面项叠加，可以让假透明更有体积感。；… |
| #251 Sea Creature / 递归 SDF 海洋生物 shader | 4 | 进阶 | SDF 返回距离和颜色，可在 smooth min 中同时混合形状与材质。；包围球内的负距离步进适合渲染半透明有机体内部。；Fresnel 项叠加暖色可快速模拟次表面透光。；递归… |
| #355 Biomine / gyroid 驱动的有机矿洞 raymarch | 4 | 进阶 | Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。；thickness 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。；… |

### 云、雾、烟与体积积分（3）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/体积渲染。 本章目标仍然是：学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #425 enlightened dark cloud / 解析薄层散射实验 | 3 | 教程 | 对教学型散射 shader，先用球体和解析法线建立可控模型，再增加噪声扰动。；用 Rz 保存射线在介质中的路径长度，可以把几何相交和体密度估计拆开。；屏幕分区比较不同公式时，要在… |
| #546 protoplasm / 透明壳层原生质 shader | 3 | 核心 | abs(mod(length(p),period)-period/2) 是生成同心薄壳的紧凑写法。；三路 fbm 位移能把规则球壳变成有机膜状结构。；前向 alpha 累积 f … |
| #92 furball / raymarched 毛球 | 4 | 进阶 | 毛发可以建模为壳层体积密度，而不是单根曲线。；球面 UV + density texture 能控制毛发分布和长度。；前向 alpha 合成适合半透明毛层/草丛/绒毛。 |

## 案例详解

### #900 subsurface lighting model / SSS 近似材质测试 shader

- 原站：https://www.shadertoy.com/view/dltGWl
- 深读：[doc](../../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：3 / 教程，优先级 97
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model）
- 技术标签：PBR、BRDF、粗糙度与金属度、相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、曲线_线段距离、SDF_Raymarching、抗锯齿、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径对透光感的影响。

**做法拆解**

单 Image pass，无外部输入。intersect 用解析 ray-sphere intersection 遍历 10 个球体，布局为 5 列 2 行；命中后根据 id/5 区分上排 skin material 和下排 leaf material，并用 id%5 控制 SSS 半径。 lighting(type, n, l, rd, kl, kd, ks, ksr, km, kn) 是核心。它先计算 Lambert 的正向 pndl 和背向 nndl，再用两种可选近似产生 subsurface 项：指数式或高斯式。随后计算 half vector、GGX/Trowbridge-Reitz 近似高光，以及 Schlick Fresnel。最终返回 pndl*(kd + kr*ggx) + kd*ks*ksr*sss 的经验模型。 render 对每个球叠加 key light 和 rim light，mainImage 做 3x3 AA、相机环绕、tonemapping、gamma 和 vignette。代码注释也说明这个 subsurface 不是 PBR，只是视觉近似。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

用一排相同几何、不同参数的球体做材质模型对比，学习成本很低。；SSS 可以先用 N dot L 的正负两侧做经验曲线，而不是一开始就做真实随机游走。；把 SSS 半径设成 RGB 向量，可以模拟红光/绿光在材质中传播距离不同的效果。；解析球体求交适合作为材质教学场景，避免 raymarch 误差干扰观察。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#877 Wax (fake subsurface) / SDF 蜡质材质演示、#422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#627 Realistic Eye / 眼球材质 R&D shader、#752 Transparent Lattice / 透明晶格体积累积 shader

**边界与注意**

- 源码明确说这个 subsurface 完全不是 PBR，应当当作视觉近似而非真实皮肤模型。
- 只测试球体，没有厚度、背光距离或多层结构，因此不能代表生产级 SSS。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #627 Realistic Eye / 眼球材质 R&D shader

- 原站：https://www.shadertoy.com/view/XsfGWj
- 深读：[doc](../../../deep-generated/shaders/XsfGWj-Realistic_Eye.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。

**做法拆解**

单 Image pass，输入包含随机纹理和 keyboard 状态。ReadKey 从 keyboard texture 读取开关，用于控制折射、fake photon mapping、subsurface scattering、reflection、ambient occlusion、虹膜颜色和法线等调试项。 几何部分由 Isosurface 定义眼球和角膜鼓包，Trace 做 sphere tracing，GetNormal 通过差分估算法线。ComputeEyeRotation 通过鼠标或噪声时间序列驱动眼球转动，ApplyEyeRotation 把世界点映射到眼球局部空间。 Shading 是核心：它先用 GetEyelidMask 裁掉眼睑区域，再对虹膜区域做折射近似，求 ray 与虹膜平面的交点。GetIrisPattern 用噪声生成虹膜纹理与法线扰动，fake photon mapping 尝试模拟角膜/眼球几何对虹膜照明的聚焦效果。巩膜区域混入血丝纹理，按光照方向做近似 SSS；最后叠加 sky reflection、specular、Fresnel 和眼睑反射遮蔽。

**独特亮点**

复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。；虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。；角膜折射、Fresnel 和 sky reflection 是眼球可信度的关键组合。；眼睑遮罩既参与可见性，也可以参与 AO 和反射遮蔽。；对巩膜用视角、血丝噪声和近似 SSS 混合，可避免纯白塑料感。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#877 Wax (fake subsurface) / SDF 蜡质材质演示、#355 Biomine / gyroid 驱动的有机矿洞 raymarch、#98 Luminescence / 程序深海水母群渲染器、#635 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- 许多光学效果是艺术近似，不是完整生理或物理眼球模型。
- 默认预览没有交互键切换，无法覆盖源码中所有 debug 模式。
- 源码没有明确许可标记，后续复用应保留来源并避免直接复制完整实现。

### #877 Wax (fake subsurface) / SDF 蜡质材质演示

- 原站：https://www.shadertoy.com/view/lslXRj
- 深读：[doc](../../../deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、键盘、鼠标、纹理采样、抗锯齿
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。

**做法拆解**

这是单 Image pass，输入包括噪声纹理、镜头污渍/flare 纹理和 keyboard。ReadKey() 从 iChannel3 读取按键纹理，Toggle() 用 toggle 行控制功能开关。默认效果由这些开关决定，因此本地查看器支持 keyboard 贴图时才能完整验证交互。 几何由 DistanceField() 定义，组合了球体、八面体、cube frame 和底部球体。Trace() 做 sphere tracing，Normal() 用四点近似梯度。Shade() 是核心：先算 ambient 和基于距离场的 AO，再对两个光源计算 direct light、shadow mask、specular、reflection 和 Fresnel。 假次表面散射来自 thickness 近似：沿光照方向采样 DistanceField(pos + lightDir * transmissionRange)，再用 smoothstep() 得到 transmission，把暖色 vec3(1,.8,.5) 叠进光照。这不是真正体积随机游走，但对蜡、塑料和半透明小物体很有效。 相机部分支持鼠标旋转。BarrelDistortion()、LensFlare()、vignette、film noise 和高光压缩共同形成柔和镜头感。kDarkScene、kLensFX 等开关适合做教学对照。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1: t…

**独特亮点**

沿光方向采样距离场可以便宜近似物体厚度透光。；SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。；蜡质材质需要弱反射、暖色透光、柔和高光和轻雾化共同配合。；四点法线估计比六点差分更省采样，可用于中等精度 SDF。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#627 Realistic Eye / 眼球材质 R&D shader、#51 Goo / 半透明黏液材质 shader、#98 Luminescence / 程序深海水母群渲染器、#615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束。
- 次表面散射是启发式 thickness，不是物理准确的 BSSRDF。
- 造型简单，主要服务材质演示，不适合作为复杂建模参考。

### #615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader

- 原站：https://www.shadertoy.com/view/lldyWn
- 深读：[doc](../../../deep-generated/shaders/lldyWn-_SH18_BabyToy.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、鼠标、音乐 FFT、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 媒体缺失

**为什么读它**

胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。

**做法拆解**

结构是 Common + Buffer A + Image。Common 提供 hash、2D/3D 平滑噪声和分层噪声。Buffer A 只在前几帧或分辨率变化时生成背景噪声，并把屏幕宽度写入 alpha 作为重建检测，这张 buffer 后续用于背景纹理衰减。 Image pass 是主体。Map 用多个 SDF 组合胎儿：dHead 建头、耳、眼缝、嘴和鼻；dBody 建躯干；dCord 建螺旋脐带；dHand 和 dFoot 用可变半径 capsule、toe capsule、指甲和脚趾细节构造四肢。大量 smin 负责把球、胶囊和细节软连接起来，USE_BOUNDING_VOLUMES 用粗包围体提前返回，减少远处复杂部件的计算。 Render 先用 RaySphere 求羊膜球交点，未进入球体时只画背景。进入球体后会轻微弯曲视线制造折射感，再用 CastRay 以最多 200 步 raymarch 胎儿 SDF。命中后用四点差分法线、环境遮蔽、可移动光源、Fresnel 和廉价 SSS 上色。SSS 的做法是在命中点沿视线推进一点再调用 Map，用穿透距离给手脚等位置补红色透光。

**独特亮点**

复杂生物体可以拆成头、躯干、四肢、附属物等 SDF 模块，再用 smin 软连接。；胶囊半径沿长度插值，比固定半径 capsule 更适合手指、脚趾和肢体。；粗包围体提前返回能显著降低角色 SDF 的远距离求值成本。；球壳相交后弯曲 ray direction，可以廉价模拟液体/膜内折射感。；沿视线推进一点再查距离场，可以做近似次表面散射的红色透光。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#51 Goo / 半透明黏液材质 shader、#15 Snail / 高度完整的程序化微距自然场景、#98 Luminescence / 程序深海水母群渲染器、#877 Wax (fake subsurface) / SDF 蜡质材质演示

**边界与注意**

- 源码注释也说明编译和运行都比较重，低端设备帧率会吃紧。
- 角色形态高度手工调参，复用时更适合当建模范例，而不是直接参数化生成任意角色。
- metadata 声明了 SoundCloud musicstream，但当前源码没有实际采样该通道；本地预览使用默认/合成纹理也能呈现主体画面。

### #15 Snail / 高度完整的程序化微距自然场景

- 原站：https://www.shadertoy.com/view/ld3Gz2
- 深读：[doc](../../../deep-generated/shaders/ld3Gz2-Snail.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。

**做法拆解**

单 Image pass，但依赖多张纹理。主体是复杂 SDF 场景： - mapShell 塑造壳体和螺旋。 - mapSnail 组合身体、触角、眼睛、足部。 - mapLeaf / mapLeafWaterDrops 做叶片和水滴。 - mapOpaque 与 mapTransparent 分开处理不透明物体和透明水滴。 - shadeOpaque / shadeTransparent 分开材质着色。 代码同时有 SSS、AO、软阴影、透明法线、水滴折射和背景 DOF。蜗牛不是模型，而是许多 SDF primitives、Bezier 距离和纹理扰动组合出来的。

**独特亮点**

复杂生物可以拆成多个局部 SDF map，再统一 raymarch。；透明水滴最好单独 map 和 shade，不要混在不透明材质里。；纹理可以只用于细节/颜色，形体仍由程序距离场控制。；背景虚化能把注意力集中到主体上，减少远景建模压力。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader、#98 Luminescence / 程序深海水母群渲染器、#877 Wax (fake subsurface) / SDF 蜡质材质演示、#51 Goo / 半透明黏液材质 shader

**边界与注意**

- 代码体量大，人工理解成本高。
- 依赖纹理输入，不能归为纯程序无资源 shader。
- 源码有严格用途限制，后续训练/公开使用要过滤。

### #51 Goo / 半透明黏液材质 shader

- 原站：https://www.shadertoy.com/view/lllBDM
- 深读：[doc](../../../deep-generated/shaders/lllBDM-Goo.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、麦克风_摄像头、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 2，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。

**做法拆解**

三段结构：Buffer A 渲染主体，Buffer B 做小型模糊/后期，Image 做色调映射和色差采样。Buffer A 的 map 用噪声距离场定义黏液形状；intersect 做 raymarch；normal 差分法线；ggx 提供高光；subsurface 沿视线/法线采样距离场，估计半透明内部透光；shade 合成漫反射、GGX 高光和次表面散射。 Image pass 的 ca 对 RGB 做轻微不同偏移，形成镜头色差；filmic_reinhard 压缩亮度，让高光不爆。

**独特亮点**

SDF 软体材质可以用噪声扰动体积边界。；次表面散射可通过沿内部方向多次采样距离场近似。；后期色差和柔焦能强化黏液/镜头感。；Filmic tone mapping 对高光材质很重要。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#98 Luminescence / 程序深海水母群渲染器、#615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader、#635 Alien cocoons / 外星生物茧 raymarch shader、#877 Wax (fake subsurface) / SDF 蜡质材质演示

**边界与注意**

- 没有真实流体动态，形状主要来自程序噪声。
- SSS 是经验近似，不是物理路径追踪。
- 视觉强依赖单一材质和浅绿色配色。

### #752 Transparent Lattice / 透明晶格体积累积 shader

- 原站：https://www.shadertoy.com/view/Xd3SDs
- 深读：[doc](../../../deep-generated/shaders/Xd3SDs-Transparent_Lattice.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_transparent_lattice）
- 技术标签：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分、SDF_Raymarching、法线_阴影_AO、反射_折射_Fresnel、次表面散射、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。

**做法拆解**

这是单 Image pass 的透明体积累积。map(p) 构造重复 lattice：先把空间按 3 单位重复，使用 min(max(...)) 得到三向方管状结构；再按 4/3 尺度重复第二组细小对象，最后把两组距离用 max(abs(c.x), abs(c.y)) 与 length(c) 混合成透明晶格的距离场。 渲染不是传统“命中一次表面后着色”，而是在 raymarch 中靠近表面阈值时累积颜色。循环最多 64 步，达到 31 层、亮度足够或距离过远时退出。每次 abs(d) 小于阈值附近，就计算近似法线、点光方向、漫反射、镜面、Fresnel 和距离衰减，并把这层透明表面的贡献加到 col。步进使用 max(abs(d)*.75, thD*.25)，不会严格收敛到表面，而是保持穿透式采样。 最后根据距离做雾化，再混入偏暖 vignette 和方向相关的颜色扰动，输出 sqrt(clamp(col))。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

透明结构可以用“阈值附近多层累积”代替复杂排序。；距离场重复和两套距离组合能快速构造复杂 lattice。；点光距离衰减、Fresnel 和镜面项叠加，可以让假透明更有体积感。；对 ray 起点加入少量 jitter 可缓解层状 banding。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#355 Biomine / gyroid 驱动的有机矿洞 raymarch、#627 Realistic Eye / 眼球材质 R&D shader、#309 Transparent Cube Field / 低成本透明立方体体积场、#546 protoplasm / 透明壳层原生质 shader

**边界与注意**

- 作者已说明物理性不强，透明度、光照和深度排序都是视觉近似。
- 没有真实折射或多重反射，只有表面累积高光。
- 阈值、步长和层数互相耦合，改参数容易出 banding 或过曝。

### #422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验

- 原站：https://www.shadertoy.com/view/wljSz1
- 深读：[doc](../../../deep-generated/shaders/wljSz1-Subsurface_lattice.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_limited）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、Hash_随机
- Pass/Input：pass image 1；input texture 2，volume 1；预览 完整可预览

**为什么读它**

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

**做法拆解**

单 Image pass，但依赖 volume 与 texture 输入。map 先沿 z 和时间旋转局部坐标，再用 hash 给每个 cell 随机半径和相位；随后 mod 做空间重复，用中心 sphere 与三组连接 cylinder 通过 smin 合成 lattice。开启 BUMPY 时还会采样 volume texture 扰动位置。 march 最多 100 步推进到表面，normal 用差分求法线。命中后代码用两层采样做抗锯齿与简易 motion blur：随机数来自 iChannel0，法线和颜色再混入 texture/volume 细节。subsurface 从表面附近沿视线反向走 7 步，累计内部路径紧密度；这个值与背面法线朝光程度混合，形成 fake SSS。高光则由 ggx 近似。

**独特亮点**

重复 lattice 可以先写成干净 SDF，再用 volume texture 做细微扰动。；smin 适合把球与管线连接成有机结构，避免硬交线。；Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。；多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#98 Luminescence / 程序深海水母群渲染器、#51 Goo / 半透明黏液材质 shader、#635 Alien cocoons / 外星生物茧 raymarch shader、#309 Transparent Cube Field / 低成本透明立方体体积场

**边界与注意**

- 历史本地预览失败，需用当前 viewer 重新渲染并复核 volume 采样、mipmap 和 vflip。
- 次表面散射是经验项，不是物理可校准的 BSSRDF。
- 单 pass 同时做 raymarch、AA、motion blur 和材质，参数耦合较重。

### #425 enlightened dark cloud / 解析薄层散射实验

- 原站：https://www.shadertoy.com/view/4slGWM
- 深读：[doc](../../../deep-generated/shaders/4slGWM-enlightened_dark_cloud.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、鼠标、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。

**做法拆解**

单 Image pass。代码先引入 iq 的 hash/noise/fbm，再用 perturb3 对观察射线做噪声扰动，让解析球面呈现烟云边界。intersectSphere 与全局 Rz 记录射线在球体薄层中的有效路径长度；computeNormal 得到被扰动后的球面法线；computeTransmittance 根据 NDotL、NDotO 和 LDotO 计算光从薄层穿出的透射量。 核心对比在 constantDensityTransmittance 和 linearDensityTransmittance。默认开启 LINEAR_DENSITY，用 DENS、H、球半径和入射/观察夹角估算薄 skin 内的密度积分。mainImage 再把透射量乘以高能量 sunColor，用 alpha 与 skyColor 混合，并画出当前光源方向的小标记。

**独特亮点**

对教学型散射 shader，先用球体和解析法线建立可控模型，再增加噪声扰动。；用 Rz 保存射线在介质中的路径长度，可以把几何相交和体密度估计拆开。；屏幕分区比较不同公式时，要在文档中标注诊断线，避免误认为是画面错误。；鼠标控制光向的 shader 做批量截图时，应记录默认鼠标状态。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#546 protoplasm / 透明壳层原生质 shader、#635 Alien cocoons / 外星生物茧 raymarch shader、#309 Transparent Cube Field / 低成本透明立方体体积场、#627 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 作者原描述已说明没有处理曲率影响，物理上只是薄层近似。
- 本地截图展示的是默认光向下的诊断画面，不覆盖交互光照的完整变化。
- 代码没有真正 raymarch 体积云，复用时不能当作通用 volumetric cloud 模板。

### #635 Alien cocoons / 外星生物茧 raymarch shader

- 原站：https://www.shadertoy.com/view/MsdGz2
- 深读：[doc](../../../deep-generated/shaders/MsdGz2-Alien_cocoons.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_input_cc_by_nc_sa_3）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、Hash、随机、噪声与 fBM、SDF_Raymarching、音乐 FFT、纹理采样、色调映射、Hash_随机
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。

**做法拆解**

单 Image pass。map 是核心 SDF：先用纹理噪声形成地表起伏，再加入几个球形/茧状局部光源或实体；随后对 p.xz 做 60 单位重复，生成周期分布的 cocoon 主体和 branch 结构。主体用两个球形 SDF 通过 smin 融合，并叠加 texture noise 形成粗糙表面。 raymarche 是经典 distance field raymarch，最多 128 步；normal 用差分估算法线；shade 负责次表面/半透明近似。它定义三个动态光源位置，距离衰减受 iChannel1 musicstream 频谱采样影响。thickness 沿反法线方向多次探测内部距离，近似物体厚度；ambientOcclusion 在法线半球随机采样，估计遮蔽。 着色时，表面 diffuse 来自多个彩色光源，透光项 trans1/2/3 用视线、光线和法线方向构造，再乘以 thickness 形成从内部透出的橙色 SSS 效果。最后混入天空雾和 vignette。

**独特亮点**

thickness 可以通过沿反法线方向探测距离场近似，不必真实体积积分。；smooth min 很适合把多个球体/枝条融合成有机形体。；纹理噪声叠加到 SDF 距离上，可快速得到皱褶和外星表面质感。；musicstream 可驱动光源衰减或颜色，但本地 fallback 只能保留“有频谱输入”的结构。；AO 和 thickness 都是多次 map 查询，适合在重点材质处使用，不宜全场滥用。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#98 Luminescence / 程序深海水母群渲染器、#51 Goo / 半透明黏液材质 shader、#422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#615 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader

**边界与注意**

- musicstream 不能还原原曲频谱，当前截图只能证明视觉主结构可渲染。
- SSS 是近似透光，不是物理体积散射。
- 画面很暗，换曝光或 gamma 后视觉判断会明显变化。

### #251 Sea Creature / 递归 SDF 海洋生物 shader

- 原站：https://www.shadertoy.com/view/csB3zy
- 深读：[doc](../../../deep-generated/shaders/csB3zy-Sea_Creature.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、水体与海面、解析几何求交、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。

**做法拆解**

map(p,time) 是递归/fractal SDF。它循环 20 次，每次旋转坐标、做 smooth mirror、平移和缩放，距离场在主体和最后一节 flagellum 之间变化；颜色随迭代层数、位置和 cosine 调制。smin 不只混合距离，也把颜色一起平滑混合。 主渲染先用包围球 sphIntersect 限制 raymarch 范围。在球内，外部用正距离步进，进入生物内部后改用 -dis+0.002 继续推进并按 dt 生成透明度，前向 alpha 累积颜色。着色中加入法线、AO、随距离衰减的主光、Fresnel 式 subsurface scattering 和遮蔽。另一个 mapCITA/raycastCITA 生成背景中的小颗粒/微生物。

**独特亮点**

SDF 返回距离和颜色，可在 smooth min 中同时混合形状与材质。；包围球内的负距离步进适合渲染半透明有机体内部。；Fresnel 项叠加暖色可快速模拟次表面透光。；递归缩放层数可以自然产生触手、绒毛和分形细节。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#98 Luminescence / 程序深海水母群渲染器、#422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#635 Alien cocoons / 外星生物茧 raymarch shader、#309 Transparent Cube Field / 低成本透明立方体体积场

**边界与注意**

- 源码有 IQ 严格声明：不能托管、分发、商用/非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解。
- 属于单个生物姿态，不是可控生物动画系统。
- 背景颗粒是辅助气氛，不是完整生态模拟。

### #355 Biomine / gyroid 驱动的有机矿洞 raymarch

- 原站：https://www.shadertoy.com/view/4lyGzR
- 深读：[doc](../../../deep-generated/shaders/4lyGzR-Biomine.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、纹理采样、色调映射、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。

**做法拆解**

作者注释里明确说它的基础是 gyroid surface。path 让相机和空间沿 z 轴弯曲前进，map 先把场景坐标减去这条路径，再构造一个由 dot(cos(p*pi/2), sin(p.yzx*pi/2)) 得到的 gyroid 值。这个值同时参与两类对象：一类是生物管 bio，另一类是隧道墙 tun。objID 区分射线命中的是墙面还是 biotube。 材质完全是函数式的，没有外部纹理。墙面使用高频 noise 和 cellTile 做粗糙矿洞 bump；生物管用 cellular tile 叠加正弦扰动，形成血管/筋膜感。thickness 沿反法线方向采样，给生物管增加便宜的透光/次表面散射；又用 eMap 做假反射和折射，增强湿润流体感。整体光照包括 AO、衰减、Fresnel、specular 和红色 translucency。

**独特亮点**

Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。；thickness 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。；函数式 cellular bump 加环境映射，可以在无贴图条件下做出湿润复杂表面。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#627 Realistic Eye / 眼球材质 R&D shader、#752 Transparent Lattice / 透明晶格体积累积 shader、#877 Wax (fake subsurface) / SDF 蜡质材质演示、#251 Sea Creature / 递归 SDF 海洋生物 shader

**边界与注意**

- 视觉方向强烈偏异星有机矿洞，泛化为别的洞穴题材需要重调色彩和材质。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #309 Transparent Cube Field / 低成本透明立方体体积场

- 原站：https://www.shadertoy.com/view/ll2SRy
- 深读：[doc](../../../deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、SDF_Raymarching、体素_网格遍历、Blur_Gaussian_Bokeh、Hash_随机、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。

**做法拆解**

这是单 image pass，无外部输入。hash33 根据格子坐标给每个立方体一点偏移，map 在重复空间里生成圆角立方体距离，注释明确说圆角/凸面比完全平面更能捕捉光。主循环沿 ray 前进 56 步，不是传统“命中就停”的 SDF 渲染，而是在接近表面阈值时累积颜色和距离。 这种做法模拟了透明体积：ray 会穿过多个近表面层，颜色按距离、表面接近度和雾化衰减不断叠加。单位 ray 还被 hash jitter 扰动，用来隐藏层状伪影，并让透明场更柔软。场景中的反射球主要作为视觉焦点，让透明 cube field 有尺度参照。

**独特亮点**

透明/体积感可以通过“近表面累积”近似，不必真正排序所有交点。；对 ray 加少量 jitter 能减少层状伪影，也会带来艺术化颗粒感。；重复立方体场要加 cell offset，否则画面会太机械。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#98 Luminescence / 程序深海水母群渲染器、#51 Goo / 半透明黏液材质 shader、#422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#546 protoplasm / 透明壳层原生质 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 作者注释提到多处灵感来源和相关 shader，整理分类时应保留“demoscene/透明体积近似”脉络。

### #546 protoplasm / 透明壳层原生质 shader

- 原站：https://www.shadertoy.com/view/lllSWr
- 深读：[doc](../../../deep-generated/shaders/lllSWr-protoplasm.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。

**做法拆解**

单 Image pass，基于 raymarch 和透明累积。噪声部分复用了 IQ 的 3D value noise/fbm，并扩展出 sfbm 与 sfbm3，后者用三个偏移噪声组成三维位移向量。 主函数把像素构造成简短 ray：p=vec4(w,0,1)/iResolution.yyxy-.5，d=p，再把起点 p.z += 10.。循环变量 i 从 1 递减到 0，既作为 march 进度，也参与颜色混合权重。 每一步先用 floor(p/vec4(8,8,1,1)+3.5) 生成分块旋转参数 u，再对局部点 t 进行 xy/xz 旋转。随后用 sfbm3(t.xyz/2.+vec3(.5*T,0,0)) 大幅扭曲空间，扭曲强度随 cos(T/16.) 缓慢变化。 几何距离不是普通实体，而是壳层：x = abs(mod(length(t.xyz),1.)-.5) 生成一系列同心球壳，x1=length(t.xyz)-7. 作为外部裁剪，x=max(x,x1)。当 x<.01 时视为命中薄壳，颜色 c=5.*texture(iChannel0,t.xy).rrrr 参与前向 alpha 累积：f += (1.-f)*.2*mix(bg,c,i*i)。

**独特亮点**

abs(mod(length(p),period)-period/2) 是生成同心薄壳的紧凑写法。；三路 fbm 位移能把规则球壳变成有机膜状结构。；前向 alpha 累积 f += (1-f)*density 适合做半透明体，而不必求精确表面法线。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#425 enlightened dark cloud / 解析薄层散射实验、#635 Alien cocoons / 外星生物茧 raymarch shader、#309 Transparent Cube Field / 低成本透明立方体体积场、#92 furball / raymarched 毛球

**边界与注意**

- 授权继承了 CC BY-NC-SA 噪声来源约束，复用要留意许可证。
- 画面主要依赖纹理和透明累积，没有真实散射或光照。

### #98 Luminescence / 程序深海水母群渲染器

- 原站：https://www.shadertoy.com/view/4sXBRn
- 深读：[doc](../../../deep-generated/shaders/4sXBRn-Luminescence.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_jellyfish_volume_tentacles）
- 技术标签：SDF 基元、布尔组合与 Raymarching、水体与海面、曲线_线段距离、SDF_Raymarching、鼠标、音乐 FFT、纹理采样、色调映射
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通 SDF 表面多了一层内部采样，也比纯体积云更有明确外形。学习它的重点不是记住某个水母公式，而是理解半透明生物通常需要同时解决外壳轮廓、内部密度、边缘反射、发光纹理、细长附属结构和环境雾化。

**做法拆解**

这是单 Image pass，但内部结构接近一个完整的水母群渲染器。代码包含相机、空间重复、raymarch、伞体 SDF、触须距离场、局部体积采样、水体背景、调色和后期。因为没有拆成多个 buffer，阅读时要主动把它分成“场景组织、单体建模、材质体积、背景合成”几层。 空间层的关键是 Repeat 和 CastRay。水母被放进一个重复网格里，随着时间整体向上漂浮，相机同时向前移动。CastRay 不会在每一步都完整评估水母 SDF，而是先判断当前 ray 离 cell 中心水母是否足够近；如果离得远，就推进到下一个 cell 边界。这个技巧让“很多个水母”的场景仍能在单 pass 内运行，是学习重复场景加速的好例子。 单只水母的伞体由 map 构造。代码先用 per-cell hash 生成随机相位和位置，再计算 pump 作为收缩节奏。伞体基本形状来自两个 sphere SDF 的布尔组合：上半球保留，下面用另一个球形区域切掉，再通过平滑布尔形成柔和边缘。这样得到的不是完整球，而是类似水母伞盖的空腔形状。 触须分成内外两组。内层触须用极坐标重复出较少的主触须，外层触须用更多重复形成周边细丝。距离函数本质上是“到一条随高度变细、随时间摆动的管线的距离”，再叠加正弦扰动和水流偏移。这里可以学到一个很实用的做法：柔软细长结构不一定要骨骼模拟，距离场线段、极坐标重复和时间相位已经能做出很强的生物感。 半透明材质由 VolTex、JellyTex 和 render 共同完成。JellyTex 根据伞体局部坐标生成表面条纹和放射纹；VolTex 用角度、壳层位置、泵动参数生成内部密度和发光纹理。render 命中伞体后…

**独特亮点**

半透明生物适合把 SDF 表面和局部体积采样结合，而不是只画一个硬壳。；重复网格渲染群体时，可以先做 cell 级距离判断，远离主体时直接跳到下个 cell 边界。；触须、藤蔓、毛发一类细长结构可以用线段/管线距离场、极坐标重复和时间扰动低成本构造。；表面纹理和体积纹理要分工：表面给方向性和边缘细节，体积给厚度和内部发光。；半透明物体的真实感很依赖环境：水体雾、背景光束和距离衰减会反过来增强主体材质。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#51 Goo / 半透明黏液材质 shader、#251 Sea Creature / 递归 SDF 海洋生物 shader、#635 Alien cocoons / 外星生物茧 raymarch shader、#877 Wax (fake subsurface) / SDF 蜡质材质演示

**边界与注意**

- 代码注释标明 CC BY-NC-SA，公开再利用或训练分发需要额外注意授权。
- 水母运动是程序摆动，不是流体或软体模拟。
- 单 pass 里塞入建模、体积、光照和相机，后续整理应拆为水母 SDF、触须、体积发光三个子主题。

### #92 furball / raymarched 毛球

- 原站：https://www.shadertoy.com/view/XsfGWN
- 深读：[doc](../../../deep-generated/shaders/XsfGWN-furball.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质
- 难度与角色：4 / 进阶，优先级 85
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、纹理采样、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。

**做法拆解**

单 Image pass。先用球相交找到毛层入口，然后沿射线在球体体积内分层采样。furDensity 把三维位置转球面 UV，读取毛发纹理，用 furThreshold 决定哪里有毛，并按半径位置 t 让毛发沿长度衰减。 furNormal 对密度场做差分当作法线，furShade 使用 Kajiya-Kay 风格的发丝高光近似：基色来自第二张纹理，深度越靠外越亮，并叠加 specular。前向 alpha 合成让毛层逐步累积，透明度到 0.95 就提前停止。

**独特亮点**

毛发可以建模为壳层体积密度，而不是单根曲线。；球面 UV + density texture 能控制毛发分布和长度。；前向 alpha 合成适合半透明毛层/草丛/绒毛。

**学习动作**

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

**对照阅读**

#422 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#309 Transparent Cube Field / 低成本透明立方体体积场、#546 protoplasm / 透明壳层原生质 shader、#627 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 毛发方向主要受球面和纹理控制，不是真实发丝动力学。
- 只适合近似球体毛发，泛化到任意模型需要 UV/法线支持。
- 依赖两张纹理输入。
