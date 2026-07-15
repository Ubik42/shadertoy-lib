# 6.7 厚度、背光与次表面散射近似

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。

## 学习定位

### 要掌握的概念

- 厚度、背光与次表面散射近似
- 用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。

### 练习目标

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

### 半透明与 SSS 分层读法

半透明材质要先区分“看穿表面”“光在内部走了一段”和“只是柔化高光/背光”的不同层级：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 材质测试 | #900 subsurface lighting model、#877 Wax | 厚度近似、背光、散射颜色、粗糙高光和假 SSS 的可控参数。 |
| 专项器官材质 | #627 Realistic Eye | 角膜、虹膜、湿润高光、折射层和多层材质如何服务一个具体对象。 |
| 有机完整场景 | #15 Snail、#615 BabyToy | 黏液、皮肤、软组织、薄膜和环境光共同塑造微距有机质感。 |
| 黏液/凝胶 | #51 Goo、#635 Alien cocoons | SDF 形体、吸收色、内部亮度和边缘 Fresnel 的组合。 |
| 体数据/预计算透射 | #737 Isosurface with SSS | 把 128^3 density 和 light penetration 缓存成 cubemap page，等值面命中后查询透射光，再和反射、高光、屏幕 blur 合成半透明材质。 |
| 透明晶格 | #752 Transparent Lattice、#422 Subsurface lattice | 半透明也可以是结构体，重点是体积路径、重复格架和内部散射近似。 |

#15 Snail 的价值在“材质服务场景”：壳、身体、黏液和微距光照一起成立。读它时不要只抽 SSS 公式，也要看相机、景深和湿润高光。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #246 subsurface lighting model / SSS 近似材质测试 shader | 已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model） | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径… | [doc](../../../01-深读源文档/逐篇分析/dltGWl-subsurface_lighting_model.md) |
| #394 Wax (fake subsurface) / SDF 蜡质材质演示 | 已深读，已有二次复查记录（reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa） | Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作… | [doc](../../../01-深读源文档/逐篇分析/lslXRj-Wax_fake_subsurface_.md) |
| #469 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_alien_scene_restricted） | 一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科… | [doc](../../../01-深读源文档/逐篇分析/mdB3Rh-Alien_Space_Jockey.md) |
| #715 Flying Centipede / 单 pass 程序生物 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input） | Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局… | [doc](../../../01-深读源文档/逐篇分析/ttlGR4-Flying_Centipede.md) |
| #927 Realistic Eye / 眼球材质 R&D shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass… | [doc](../../../01-深读源文档/逐篇分析/XsfGWj-Realistic_Eye.md) |
| #349 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | 胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。 | [doc](../../../01-深读源文档/逐篇分析/lldyWn-_SH18_BabyToy.md) |
| #296 Snail / 高度完整的程序化微距自然场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_micro_nature_transparency_sss_quality） | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 | [doc](../../../01-深读源文档/逐篇分析/ld3Gz2-Snail.md) |
| #358 Goo / 半透明黏液材质 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_goo_sss_material） | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slim… | [doc](../../../01-深读源文档/逐篇分析/lllBDM-Goo.md) |

### 横向比较顺序

- 厚度、透光与次表面近似：9 个。先读 #246 subsurface lighting model / SSS 近似材质测试 shader、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#564 Alien cocoons / 外星生物茧 raymarch shader，比较厚度估计、吸收色、背光、次表面近似和真实体积散射之间的边界。
- SDF 表面查询与光线步进：5 个。先读 #338 Transparent Cube Field / 低成本透明立方体体积场、#683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#233 Sea Creature / 递归 SDF 海洋生物 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 完整场景与异构模块组织：1 个。先读 #469 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 2D SDF、曲线与覆盖率：1 个。先读 #67 Bubbles / 极简二维气泡动画，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #246 subsurface lighting model / SSS 近似材质测试 shader | 已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model） | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径… | [doc](../../../01-深读源文档/逐篇分析/dltGWl-subsurface_lighting_model.md) |
| #469 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_alien_scene_restricted） | 一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科… | [doc](../../../01-深读源文档/逐篇分析/mdB3Rh-Alien_Space_Jockey.md) |
| #683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 已深读，建议二次审计（reviewed_visual_and_code_alien_orb_cc_by_nc_sa） | 一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。 | [doc](../../../01-深读源文档/逐篇分析/tlcXWX-Math_Zoo_-_Alien_Orb.md) |

本章学习目标：用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。

## 本章技术分布

- Shader 数量：16
- 难度范围：1-5
- 角色结构：核心 6，参考 4，进阶 3，教程 2，封顶 1
- 预览能力：完整可预览 14，视觉可预览 2
- 整理质量：初次深读 16，二次复查 13，二次审计候选 15

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 5 |
| GGX 微表面、PBR 与环境光照 | 4 |
| Sphere Tracing、命中条件与法线估计 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| CSG、Smooth Blend 与距离布尔 | 2 |
| Hash、伪随机与采样序列 | 2 |
| 波面、海洋、水滴与水面光学 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 环境遮蔽、接触探针与步进派生轮廓 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 厚度、透光与次表面近似（9）

合并读法：这一组先判断是屏幕近似、厚度近似还是真正体积路径。半透明成立通常靠背光、吸收色、厚度和柔化法线共同完成。 共享技术主要是 光学界面、折射、Fresnel 与全反射、GGX 微表面、PBR 与环境光照、波面、海洋、水滴与水面光学。 本章目标仍然是：用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #246 subsurface lighting model / SSS 近似材质测试 shader | 3 | 教程 | 用一排相同几何、不同参数的球体做材质模型对比，学习成本很低。；SSS 可以先用 N dot L 的正负两侧做经验曲线，而不是一开始就做真实随机游走。；把 SSS 半径设成 RGB… |
| #113 Biomine / gyroid 驱动的有机矿洞 raymarch | 4 | 进阶 | Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。；thickness 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。；… |
| #564 Alien cocoons / 外星生物茧 raymarch shader | 4 | 核心 | thickness 可以通过沿反法线方向探测距离场近似，不必真实体积积分。；smooth min 很适合把多个球体/枝条融合成有机形体。；纹理噪声叠加到 SDF 距离上，可快速得… |
| #763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 4 | 核心 | 重复 lattice 可以先写成干净 SDF，再用 volume 纹理 做细微扰动。；smin 适合把球与管线连接成有机结构，避免硬交线。；Fake SSS 可以用少量内部步进估… |
| #394 Wax (fake subsurface) / SDF 蜡质材质演示 | 4 | 进阶 | 沿光方向采样距离场可以便宜近似物体厚度透光。；SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。；蜡质材质需要弱反射、… |
| #927 Realistic Eye / 眼球材质 R&D shader | 5 | 参考 | 复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。；虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。；角… |

### SDF 表面查询与光线步进（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Sphere Tracing、命中条件与法线估计、材质载荷、对象装配与复杂 Map 查询、环境遮蔽、接触探针与步进派生轮廓。 本章目标仍然是：用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #338 Transparent Cube Field / 低成本透明立方体体积场 | 3 | 核心 | 透明/体积感可以通过“近表面累积”近似，不必真正排序所有交点。；对 ray 加少量 jitter 能减少层状伪影，也会带来艺术化颗粒感。；重复立方体场要加 cell offset… |
| #683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 4 | 核心 | Gyroid 可作为距离扰动，也可作为发光/星芒/vein mask 多处复用。；Raymarch 过程中保留最小距离，能为阴影、体积近似和发光边缘提供额外信息。；地面闪点用多层… |
| #233 Sea Creature / 递归 SDF 海洋生物 shader | 4 | 进阶 | SDF 返回距离和颜色，可在 smooth min 中同时混合形状与材质。；包围球内的负距离步进适合渲染半透明有机体内部。；Fresnel 项叠加暖色可快速模拟次表面透光。；递归… |
| #366 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch... | 4 | 核心 | Spherical Fibonacci 点适合在球面均匀撒布细节，比经纬网重复更少极点失真。；map 返回距离同时更新颜色/遮蔽信息，可以把几何层级和材质层级绑定。；复杂球面 S… |
| #715 Flying Centipede / 单 pass 程序生物 shader | 5 | 参考 | 用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可… |

## 案例详解

### #246 subsurface lighting model / SSS 近似材质测试 shader

- 原站：https://www.shadertoy.com/view/dltGWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/dltGWl-subsurface_lighting_model.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：3 / 教程，优先级 97
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_subsurface_lighting_model）
- 技术标签：GGX 微表面、PBR 与环境光照、光学界面、折射、Fresnel 与全反射、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径对透光感的影响。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。intersect 用解析 ray-sphere intersection 遍历 10 个球体，布局为 5 列 2 行；命中后根据 id/5 区分上排 skin material 和下排 leaf material，并用 id%5 控制 SSS 半径。 lighting(type, n, l, rd, kl, kd, ks, ksr, km, kn) 是核心。它先计算 Lambert 的正向 pndl 和背向 nndl，再用两种可选近似产生 subsurface 项：指数式或高斯式。随后计算 half vector、GGX/Trowbridge-Reitz 近似高光，以及 Schlick Fresnel。最终返回 pndl*(kd + kr*ggx) + kd*ks*ksr*sss 的经验模型。 render 对每个球叠加 key light 和 rim light，mainImage 做 3x3 AA、相机环绕、tonemapping、gamma 和 vignette。代码注释也说明这个 subsurface 不是 PBR，只是视觉近似。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 把 lighting 函数拆成 Lambert、SSS、GGX、Fresnel 四个公式笔记。 - 对比 type 0 指数模型和 type 1 高斯模型…

**独特亮点**

用一排相同几何、不同参数的球体做材质模型对比，学习成本很低。；SSS 可以先用 N dot L 的正负两侧做经验曲线，而不是一开始就做真实随机游走。；把 SSS 半径设成 RGB 向量，可以模拟红光/绿光在材质中传播距离不同的效果。；解析球体求交适合作为材质教学场景，避免 raymarch 误差干扰观察。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#927 Realistic Eye / 眼球材质 R&D shader、#358 Goo / 半透明黏液材质 shader、#113 Biomine / gyroid 驱动的有机矿洞 raymarch

**边界与注意**

- 源码明确说这个 subsurface 完全不是 PBR，应当当作视觉近似而非真实皮肤模型。
- 只测试球体，没有厚度、背光距离或多层结构，因此不能代表生产级 SSS。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #394 Wax (fake subsurface) / SDF 蜡质材质演示

- 原站：https://www.shadertoy.com/view/lslXRj
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXRj-Wax_fake_subsurface_.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。

**做法拆解**

### 当前代码阅读 这是单 Image pass，输入包括噪声纹理、镜头污渍/flare 纹理和 keyboard。ReadKey() 从 iChannel3 读取按键纹理，Toggle() 用 toggle 行控制功能开关。默认效果由这些开关决定，因此本地查看器支持 keyboard 贴图时才能完整验证交互。 几何由 DistanceField() 定义，组合了球体、八面体、cube frame 和底部球体。Trace() 做 sphere tracing，Normal() 用四点近似梯度。Shade() 是核心：先算 ambient 和基于距离场的 AO，再对两个光源计算 direct light、shadow mask、specular、reflection 和 Fresnel。 假次表面散射来自 thickness 近似：沿光照方向采样 DistanceField(pos + lightDir * transmissionRange)，再用 smoothstep() 得到 transmission，把暖色 vec3(1,.8,.5) 叠进光照。这不是真正体积随机游走，但对蜡、塑料和半透明小物体很有效。 相机部分支持鼠标旋转。BarrelDistortion()、LensFlare()、vignette、film noise 和高光压缩共同形成柔和镜头感。kDarkScene、kLensFX 等开关适合做教学对照。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.…

**独特亮点**

沿光方向采样距离场可以便宜近似物体厚度透光。；SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。；蜡质材质需要弱反射、暖色透光、柔和高光和轻雾化共同配合。；四点法线估计比六点差分更省采样，可用于中等精度 SDF。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#927 Realistic Eye / 眼球材质 R&D shader、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#349 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader、#564 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束。
- 次表面散射是启发式 thickness，不是物理准确的 BSSRDF。
- 造型简单，主要服务材质演示，不适合作为复杂建模参考。

### #469 Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景

- 原站：https://www.shadertoy.com/view/mdB3Rh
- 深读：[doc](../../../01-深读源文档/逐篇分析/mdB3Rh-Alien_Space_Jockey.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_alien_scene_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的大型 SDF 场景建模。基础工具包括 box、cylinder、capsule、torus、smooth min、polar repetition、弯曲 bend() 和 repeat。场景被拆成多个高层函数： - walls()：圆筒状墙体、重复管线、侧管、骨架球状节点。 - dais()：中心圆形平台、齿轮状外环、径向支架。 - chair()：座椅、管道、椅背、躯干、肩部、手臂和头部等生物机械形体。 - scope() / mounts()：前方长管瞄具和连接支架。 map() 把墙体、平台、座椅、瞄具和支架组合成完整 SDF。为了性能，很多部件先做 bounding distance early return，远离时不计算细节。scene() 最多 120 步 raymarch，命中后 N() 做四点法线，lights() 计算主光、反向光、天光、AO、shadow、subsurface scattering 近似和噪声调制，fog() 按空间位置混入冷蓝雾。mainImage() 在 30 秒周期内移动相机并加入蓝色调、暗角和颗粒。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 做一张部件拆解图：walls、dais、chair、scope、mounts。 - 标注哪些函数是可复用 SDF primitive，哪些是场景特定造型。 - 与其他 ci…

**独特亮点**

复杂 SDF 场景适合拆成语义部件函数，而不是把所有距离逻辑堆在一个 map() 中。；每个部件先用粗 bounding distance early return，可显著减少细节计算。；polar repetition、bend、smooth min 很适合生物机械和管线结构。；电影感来自建模、雾、颗粒、暗角和相机运动的组合，不只是材质。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#366 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#715 Flying Centipede / 单 pass 程序生物 shader、#927 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 源码经过 shader shrinker 处理，变量紧凑，学习时需要重新格式化和分块。
- 许可为 CC BY-NC-SA 3.0，不适合作为商业项目直接派生。
- 所有几何都在单 pass 中实时计算，扩展更多物体会很快触碰性能上限。

### #715 Flying Centipede / 单 pass 程序生物 shader

- 原站：https://www.shadertoy.com/view/ttlGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttlGR4-Flying_Centipede.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：GGX 微表面、PBR 与环境光照、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 medium-high。所有几何、动画、材质和相机都在 image.glsl 中完成，外部纹理主要用于甲壳/噪声细节。 主要技术归类应收敛为：procedural creature、segmented SDF body、raymarching、animated limbs、parametric path animation、PBR lighting、fake subsurface scattering、VR-compatible camera、texture detail sampling。 - GLSL 行数：530 - GLSL 字节数：15954 - 主要函数名：DistributionGGX, GeometrySchlickGGX, GeometrySmith, body, computeLighting, computeSSS, de, fresnelSchlick, getBackground, getColor, getLighting, getNormal, grid, hash33, leg, mainImage, mainVR, path, pathd, paths, sdBox, sdCappedCylinder, smin, traceShadow - bufferReads: 0 - textureSamples: 2 - loops: 6 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 6 - lightingMentions: 18 - der…

**独特亮点**

用一条 parametric path 描述整条脊柱，再在局部 Frenet-like 坐标系中生成每个节段，适合蛇、龙、虫类和触手。；只评估离 ray 当前点最近的少数节段，可以显著降低多段生物 SDF 的求值成本。；腿部动画可以用 segment index + 相位偏移驱动，不需要骨骼系统也能得到行走/摆动感。；甲壳、肉质、触须等材质可共享同一距离场框架，通过 vec2 distance/material 或颜色 alpha 区分。；暗色 PBR 加少量 fake SSS 能让程序昆虫既有硬壳反光，也有生物组织的半透明感。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#338 Transparent Cube Field / 低成本透明立方体体积场、#927 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 单 pass 内容密度很高，几何、动画、材质和相机耦合在一个文件里，教学时最好拆成“路径、节段、腿、着色”几个模块讲。
- 生物形态高度依赖作者手调参数；直接换形态时需要重调节段尺寸、腿部相位和材质常量。
- 纹理输入会影响甲壳/表面细节，本地渲染要确认纹理采样路径可用。

### #927 Realistic Eye / 眼球材质 R&D shader

- 原站：https://www.shadertoy.com/view/XsfGWj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGWj-Realistic_Eye.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。

**做法拆解**

### 当前代码阅读 单 Image pass，输入包含随机纹理和 keyboard 状态。ReadKey 从 keyboard texture 读取开关，用于控制折射、fake photon mapping、subsurface scattering、reflection、ambient occlusion、虹膜颜色和法线等调试项。 几何部分由 Isosurface 定义眼球和角膜鼓包，Trace 做 sphere tracing，GetNormal 通过差分估算法线。ComputeEyeRotation 通过鼠标或噪声时间序列驱动眼球转动，ApplyEyeRotation 把世界点映射到眼球局部空间。 Shading 是核心：它先用 GetEyelidMask 裁掉眼睑区域，再对虹膜区域做折射近似，求 ray 与虹膜平面的交点。GetIrisPattern 用噪声生成虹膜纹理与法线扰动，fake photon mapping 尝试模拟角膜/眼球几何对虹膜照明的聚焦效果。巩膜区域混入血丝纹理，按光照方向做近似 SSS；最后叠加 sky reflection、specular、Fresnel 和眼睑反射遮蔽。 ### 教学拆解建议 - 可制作一节“眼球材质分层”：角膜、虹膜、瞳孔、巩膜、眼睑、反射分别讲。 - 前端若支持 keyboard texture，可把这些 debug 开关暴露成 UI，以便教学对比。 - 后续复刻只应实现机制示例，避免直接照搬完整源码。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：反射、折射、Fresnel…

**独特亮点**

复杂材质可以用 keyboard texture 开关逐项调试，让一个 shader 同时承担 demo 和实验台。；虹膜可用平面交点 + 极坐标噪声构造，不必真实建模凹凸。；角膜折射、Fresnel 和 sky reflection 是眼球可信度的关键组合。；眼睑遮罩既参与可见性，也可以参与 AO 和反射遮蔽。；对巩膜用视角、血丝噪声和近似 SSS 混合，可避免纯白塑料感。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#394 Wax (fake subsurface) / SDF 蜡质材质演示、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#349 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader、#564 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- 许多光学效果是艺术近似，不是完整生理或物理眼球模型。
- 默认预览没有交互键切换，无法覆盖源码中所有 debug 模式。
- 源码没有明确许可标记，后续复用应保留来源并避免直接复制完整实现。

### #349 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader

- 原站：https://www.shadertoy.com/view/lldyWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/lldyWn-_SH18_BabyToy.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。

**做法拆解**

### 当前代码阅读 结构是 Common + Buffer A + Image。Common 提供 hash、2D/3D 平滑噪声和分层噪声。Buffer A 只在前几帧或分辨率变化时生成背景噪声，并把屏幕宽度写入 alpha 作为重建检测，这张 buffer 后续用于背景纹理衰减。 Image pass 是主体。Map 用多个 SDF 组合胎儿：dHead 建头、耳、眼缝、嘴和鼻；dBody 建躯干；dCord 建螺旋脐带；dHand 和 dFoot 用可变半径 capsule、toe capsule、指甲和脚趾细节构造四肢。大量 smin 负责把球、胶囊和细节软连接起来，USE_BOUNDING_VOLUMES 用粗包围体提前返回，减少远处复杂部件的计算。 Render 先用 RaySphere 求羊膜球交点，未进入球体时只画背景。进入球体后会轻微弯曲视线制造折射感，再用 CastRay 以最多 200 步 raymarch 胎儿 SDF。命中后用四点差分法线、环境遮蔽、可移动光源、Fresnel 和廉价 SSS 上色。SSS 的做法是在命中点沿视线推进一点再调用 Map，用穿透距离给手脚等位置补红色透光。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：参考样本。 学习说明： 胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边…

**独特亮点**

复杂生物体可以拆成头、躯干、四肢、附属物等 SDF 模块，再用 smin 软连接。；胶囊半径沿长度插值，比固定半径 capsule 更适合手指、脚趾和肢体。；粗包围体提前返回能显著降低角色 SDF 的远距离求值成本。；球壳相交后弯曲 ray direction，可以廉价模拟液体/膜内折射感。；沿视线推进一点再查距离场，可以做近似次表面散射的红色透光。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#927 Realistic Eye / 眼球材质 R&D shader、#394 Wax (fake subsurface) / SDF 蜡质材质演示、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#358 Goo / 半透明黏液材质 shader

**边界与注意**

- 源码注释也说明编译和运行都比较重，低端设备帧率会吃紧。
- 角色形态高度手工调参，复用时更适合当建模范例，而不是直接参数化生成任意角色。
- metadata 声明了 SoundCloud musicstream，但当前源码没有实际采样该通道；本地预览使用默认/合成纹理也能呈现主体画面。

### #296 Snail / 高度完整的程序化微距自然场景

- 原站：https://www.shadertoy.com/view/ld3Gz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3Gz2-Snail.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_micro_nature_transparency_sss_quality）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。

**做法拆解**

### 当前代码阅读 单 Image pass，但依赖多张纹理。主体是复杂 SDF 场景： - mapShell 塑造壳体和螺旋。 - mapSnail 组合身体、触角、眼睛、足部。 - mapLeaf / mapLeafWaterDrops 做叶片和水滴。 - mapOpaque 与 mapTransparent 分开处理不透明物体和透明水滴。 - shadeOpaque / shadeTransparent 分开材质着色。 代码同时有 SSS、AO、软阴影、透明法线、水滴折射和背景 DOF。蜗牛不是模型，而是许多 SDF primitives、Bezier 距离和纹理扰动组合出来的。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。 学习说明： 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 学习要点： - 这篇应按渲染管线学习：mapOpaque 管叶片、茎、身体和壳，mapTransparent 单独管水滴。 - intersectOpaque 先确定不透明深度，intersectTransparent 再只在这个深度前找水滴，这是水滴覆盖叶片和折射已有颜色的关键。 - 蜗牛形体由多个局部 SDF map 组成：壳体对数螺旋、身体/触角 Bezier…

**独特亮点**

复杂生物可以拆成多个局部 SDF map，再统一 raymarch。；透明水滴最好单独 map 和 shade，不要混在不透明材质里。；纹理可以只用于细节/颜色，形体仍由程序距离场控制。；背景虚化能把注意力集中到主体上，减少远景建模压力。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#927 Realistic Eye / 眼球材质 R&D shader、#564 Alien cocoons / 外星生物茧 raymarch shader、#763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#233 Sea Creature / 递归 SDF 海洋生物 shader

**边界与注意**

- 代码体量大，人工理解成本高。
- 依赖纹理输入，不能归为纯程序无资源 shader。
- 源码有严格用途限制，后续训练/公开使用要过滤。

### #358 Goo / 半透明黏液材质 shader

- 原站：https://www.shadertoy.com/view/lllBDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/lllBDM-Goo.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_goo_sss_material）
- 技术标签：GGX 微表面、PBR 与环境光照、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 2，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。

**做法拆解**

### 当前代码阅读 三段结构：Buffer A 渲染主体，Buffer B 做小型模糊/后期，Image 做色调映射和色差采样。Buffer A 的 map 用噪声距离场定义黏液形状；intersect 做 raymarch；normal 差分法线；ggx 提供高光；subsurface 沿视线/法线采样距离场，估计半透明内部透光；shade 合成漫反射、GGX 高光和次表面散射。 Image pass 的 ca 对 RGB 做轻微不同偏移，形成镜头色差；filmic_reinhard 压缩亮度，让高光不爆。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 学习要点： - Goo 的主体是噪声 SDF 软体，不是真实流体；形状靠距离场扰动，材质靠 SSS、高光和后期成立。 - GGX 高光负责湿滑表面，次表面散射估计负责半透明透光，两者叠加才像果冻/黏液。 - Cheap SSS 可以沿内部方向多次采样距离场，估算光在软体内部穿过的厚度和透亮感。 - Buffer B 的模糊/柔化和 Image pass…

**独特亮点**

SDF 软体材质可以用噪声扰动体积边界。；次表面散射可通过沿内部方向多次采样距离场近似。；后期色差和柔焦能强化黏液/镜头感。；Filmic tone mapping 对高光材质很重要。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验、#233 Sea Creature / 递归 SDF 海洋生物 shader、#564 Alien cocoons / 外星生物茧 raymarch shader、#338 Transparent Cube Field / 低成本透明立方体体积场

**边界与注意**

- 没有真实流体动态，形状主要来自程序噪声。
- SSS 是经验近似，不是物理路径追踪。
- 视觉强依赖单一材质和浅绿色配色。

### #683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本

- 原站：https://www.shadertoy.com/view/tlcXWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlcXWX-Math_Zoo_-_Alien_Orb.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_alien_orb_cc_by_nc_sa）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、Shaping、阈值、Mask 与图层混合、Cubemap、视频、体纹理与外部数据解码、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。Gyroid(p) 是核心形体函数：对缩放后的 p 做旋转，然后用 abs(dot(sin(p2), cos(p2.zxy))) 生成周期性 gyroid 花纹。GetDist(p) 把薄球壳 abs(length(p)-1.)-.03 与 gyroid 通过 smin() 组合，并把地面平面加入同一距离场；球体运动方向后方还会用 wake 参数改变地面 gyroid 痕迹。 RayMarch(ro, rd) 返回两个值：射线距离 dO 和过程中遇到的最小距离 dM，后者用于阴影、发光和近似体积效果。相机从 ro = vec3(0,1,-1)*2 出发，随鼠标和时间绕中心旋转，AA=2 做 2x2 supersampling。 着色在 mainImage() 内完成。表面命中后用中心点光源、GetNormal()、阴影和 falloff 生成黑白结构；地面命中时叠加 GlitterLayer() 多尺度闪点。即使没有命中，中心 gyroid 光、RayPlane() 近似的 volumetric starburst，以及前侧的 SSS 红色 vein 都会继续累积，最终经 vignette 和 tone mapping 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与 gyroid、SSS、volumetric starbur…

**独特亮点**

Gyroid 可作为距离扰动，也可作为发光/星芒/vein mask 多处复用。；Raymarch 过程中保留最小距离，能为阴影、体积近似和发光边缘提供额外信息。；地面闪点用多层 hash cell 和时间相位即可获得动态 glitter。；中心点光配合前侧 SSS mask，可以让镂空球体拥有内部生命感。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#338 Transparent Cube Field / 低成本透明立方体体积场、#366 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#564 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- MAX_STEPS=300 且 AA=2，视觉质量高但成本偏重。
- 体积光和 SSS 是视觉近似，不是真实体积散射或材质传输。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #366 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...

- 原站：https://www.shadertoy.com/view/lltBWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/lltBWB-Planet_Fall.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Soft Shadow 与方向可见度步进、材质载荷、对象装配与复杂 Map 查询、环境遮蔽、接触探针与步进派生轮廓、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于球面 Fibonacci 分布的有机星球 raymarch shader。它把球面方向映射到最近的 Fibonacci 采样点，在局部坐标中重复 capsule 形状，形成类似秋季树冠/纤维簇的球形结构，再用软阴影和环境遮蔽强化厚度。

**做法拆解**

### 当前代码阅读 单 Image pass。inverseSF 是修改过的 inverse spherical Fibonacci mapping，用来从球面方向快速找附近的 Fibonacci 点；map 先构造基础球体，再把球面方向吸附到多组 Fibonacci 点上，局部旋转到该点切线空间后用 sdCapsule 生成伸出的枝条/刺状结构。三层循环使用不同点数和缩放，让表面有多尺度簇状细节。 渲染部分先用 sphIntersect 限定球形包围体，再由 raycast 做最多 512 步 SDF marching。命中后 calcNormal 做四点法线，calcSoftshadow 做软阴影，主光、天光、背光、环境遮蔽和颜色 alpha 共同塑造有机星球的体积感。AA 会根据 HW_PERFORMANCE 切换，低性能路径为 1。 ### 教学拆解建议 - 标签建议：spherical Fibonacci、球面细节分布、capsule SDF、有机星球、软阴影、版权受限学习材料。 - 手册中应解释为什么不用经纬网：Fibonacci 分布更均匀、极点伪影少。 - 可与普通 sphere displacement 对比，强调这里是真几何 capsule 簇而非贴图 bump。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个基于球面 Fibonacci 分布的有机星球 r…

**独特亮点**

Spherical Fibonacci 点适合在球面均匀撒布细节，比经纬网重复更少极点失真。；map 返回距离同时更新颜色/遮蔽信息，可以把几何层级和材质层级绑定。；复杂球面 SDF 先做球包围相交，可减少无效 marching。；多层不同密度的同类 primitive 能生成自然的分形式表面。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#233 Sea Creature / 递归 SDF 海洋生物 shader、#715 Flying Centipede / 单 pass 程序生物 shader、#564 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- 原作声明教育用途限制很强，不适合纳入可再分发或模型训练素材。
- 512 步 raycast 和软阴影成本较高，移动端或批量渲染需要降采样。
- 结构高度依赖球面场景，复用到平面地形或任意 mesh 需要重写分布逻辑。

### #564 Alien cocoons / 外星生物茧 raymarch shader

- 原站：https://www.shadertoy.com/view/MsdGz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsdGz2-Alien_cocoons.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_input_cc_by_nc_sa_3）
- 技术标签：CSG、Smooth Blend 与距离布尔
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。

**做法拆解**

### 当前代码阅读 单 Image pass。map 是核心 SDF：先用纹理噪声形成地表起伏，再加入几个球形/茧状局部光源或实体；随后对 p.xz 做 60 单位重复，生成周期分布的 cocoon 主体和 branch 结构。主体用两个球形 SDF 通过 smin 融合，并叠加 texture noise 形成粗糙表面。 raymarche 是经典 distance field raymarch，最多 128 步；normal 用差分估算法线；shade 负责次表面/半透明近似。它定义三个动态光源位置，距离衰减受 iChannel1 musicstream 频谱采样影响。thickness 沿反法线方向多次探测内部距离，近似物体厚度；ambientOcclusion 在法线半球随机采样，估计遮蔽。 着色时，表面 diffuse 来自多个彩色光源，透光项 trans1/2/3 用视线、光线和法线方向构造，再乘以 thickness 形成从内部透出的橙色 SSS 效果。最后混入天空雾和 vignette。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产…

**独特亮点**

thickness 可以通过沿反法线方向探测距离场近似，不必真实体积积分。；smooth min 很适合把多个球体/枝条融合成有机形体。；纹理噪声叠加到 SDF 距离上，可快速得到皱褶和外星表面质感。；musicstream 可驱动光源衰减或颜色，但本地 fallback 只能保留“有频谱输入”的结构。；AO 和 thickness 都是多次 map 查询，适合在重点材质处使用，不宜全场滥用。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#233 Sea Creature / 递归 SDF 海洋生物 shader、#927 Realistic Eye / 眼球材质 R&D shader、#394 Wax (fake subsurface) / SDF 蜡质材质演示、#358 Goo / 半透明黏液材质 shader

**边界与注意**

- musicstream 不能还原原曲频谱，当前截图只能证明视觉主结构可渲染。
- SSS 是近似透光，不是物理体积散射。
- 画面很暗，换曝光或 gamma 后视觉判断会明显变化。

### #763 Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验

- 原站：https://www.shadertoy.com/view/wljSz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/wljSz1-Subsurface_lattice.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_subsurface_lattice_volume_runtime_issue）
- 技术标签：GGX 微表面、PBR 与环境光照
- Pass/Input：pass image 1；input texture 2，volume 1；预览 完整可预览

**为什么读它**

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

**做法拆解**

### 当前代码阅读 单 Image pass，但依赖 volume 与 texture 输入。map 先沿 z 和时间旋转局部坐标，再用 hash 给每个 cell 随机半径和相位；随后 mod 做空间重复，用中心 sphere 与三组连接 cylinder 通过 smin 合成 lattice。开启 BUMPY 时还会采样 volume 纹理 扰动位置。 march 最多 100 步推进到表面，normal 用差分求法线。命中后代码用两层采样做抗锯齿与简易 motion blur：随机数来自 iChannel0，法线和颜色再混入 texture/volume 细节。subsurface 从表面附近沿视线反向走 7 步，累计内部路径紧密度；这个值与背面法线朝光程度混合，形成 fake SSS。高光则由 ggx 近似。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。 学习要点： - 重复 lattice 可以先写成干净 SDF，再用 volume texture 做细微扰动。 - smin 适合把球与管线连接成有机结构，避免硬交线。 - Fake SSS 可以用少量内部步进估计穿…

**独特亮点**

重复 lattice 可以先写成干净 SDF，再用 volume 纹理 做细微扰动。；smin 适合把球与管线连接成有机结构，避免硬交线。；Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。；多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#715 Flying Centipede / 单 pass 程序生物 shader、#358 Goo / 半透明黏液材质 shader、#246 subsurface lighting model / SSS 近似材质测试 shader、#927 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 本地样张仍是失败样本，需继续复核 volume 采样、mipmap、vflip 和 shader viewer 的 3D texture 路径。
- 次表面散射是经验项，不是物理可校准的 BSSRDF。
- 单 pass 同时做 raymarch、AA、motion blur 和材质，参数耦合较重。

### #113 Biomine / gyroid 驱动的有机矿洞 raymarch

- 原站：https://www.shadertoy.com/view/4lyGzR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lyGzR-Biomine.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。

**做法拆解**

### 当前代码阅读 作者注释里明确说它的基础是 gyroid surface。path 让相机和空间沿 z 轴弯曲前进，map 先把场景坐标减去这条路径，再构造一个由 dot(cos(p*pi/2), sin(p.yzx*pi/2)) 得到的 gyroid 值。这个值同时参与两类对象：一类是生物管 bio，另一类是隧道墙 tun。objID 区分射线命中的是墙面还是 biotube。 材质完全是函数式的，没有外部纹理。墙面使用高频 noise 和 cellTile 做粗糙矿洞 bump；生物管用 cellular tile 叠加正弦扰动，形成血管/筋膜感。thickness 沿反法线方向采样，给生物管增加便宜的透光/次表面散射；又用 eMap 做假反射和折射，增强湿润流体感。整体光照包括 AO、衰减、Fresnel、specular 和红色 translucency。 ### 教学拆解建议 - 标签建议：gyroid、隐式曲面、异星矿洞、生物管、函数 bump、cheap SSS、假反射折射。 - 教学中应把 objID 作为核心：同一 map 产生两类表面，然后走不同材质。 - 可与洞穴、血管、organic tunnel、procedural cellular material 案例建立索引。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。 学习说明： 一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲…

**独特亮点**

Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。；thickness 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。；函数式 cellular bump 加环境映射，可以在无贴图条件下做出湿润复杂表面。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#927 Realistic Eye / 眼球材质 R&D shader、#394 Wax (fake subsurface) / SDF 蜡质材质演示、#233 Sea Creature / 递归 SDF 海洋生物 shader、#349 [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader

**边界与注意**

- 视觉方向强烈偏异星有机矿洞，泛化为别的洞穴题材需要重调色彩和材质。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #233 Sea Creature / 递归 SDF 海洋生物 shader

- 原站：https://www.shadertoy.com/view/csB3zy
- 深读：[doc](../../../01-深读源文档/逐篇分析/csB3zy-Sea_Creature.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：IFS、KIFS 与固定轮数仿射折叠、CSG、Smooth Blend 与距离布尔、材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。

**做法拆解**

### 当前代码阅读 map(p,time) 是递归/fractal SDF。它循环 20 次，每次旋转坐标、做 smooth mirror、平移和缩放，距离场在主体和最后一节 flagellum 之间变化；颜色随迭代层数、位置和 cosine 调制。smin 不只混合距离，也把颜色一起平滑混合。 主渲染先用包围球 sphIntersect 限制 raymarch 范围。在球内，外部用正距离步进，进入生物内部后改用 -dis+0.002 继续推进并按 dt 生成透明度，前向 alpha 累积颜色。着色中加入法线、AO、随距离衰减的主光、Fresnel 式 subsurface scattering 和遮蔽。另一个 mapCITA/raycastCITA 生成背景中的小颗粒/微生物。 ### 教学拆解建议 - 教学书中和 Robin、Undulating Urchin、Tissue 对比：SDF 生物、极坐标有机体、纹理体积组织。 - 可补“正距离外部步进 / 负距离内部透明累积”的流程图。 - 前端标签建议补 translucent-organic-sdf、kifs-creature、restricted-iq-reference。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：空间重复、镜像、折叠与分形距离估计、SDF 基元、布尔组合与 Raymarching、水体与海面。难度 4，定位：进阶样本。 学习说明： 一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在…

**独特亮点**

SDF 返回距离和颜色，可在 smooth min 中同时混合形状与材质。；包围球内的负距离步进适合渲染半透明有机体内部。；Fresnel 项叠加暖色可快速模拟次表面透光。；递归缩放层数可以自然产生触手、绒毛和分形细节。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#564 Alien cocoons / 外星生物茧 raymarch shader、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#366 Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch...、#927 Realistic Eye / 眼球材质 R&D shader

**边界与注意**

- 源码有 IQ 严格声明：不能托管、分发、商用/非商用项目使用，也不能用于训练 AI 模型；本记录只做本地理解。
- 属于单个生物姿态，不是可控生物动画系统。
- 背景颗粒是辅助气氛，不是完整生态模拟。

### #338 Transparent Cube Field / 低成本透明立方体体积场

- 原站：https://www.shadertoy.com/view/ll2SRy
- 深读：[doc](../../../01-深读源文档/逐篇分析/ll2SRy-Transparent_Cube_Field.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。

**做法拆解**

### 当前代码阅读 这是单 image pass，无外部输入。hash33 根据格子坐标给每个立方体一点偏移，map 在重复空间里生成圆角立方体距离，注释明确说圆角/凸面比完全平面更能捕捉光。主循环沿 ray 前进 56 步，不是传统“命中就停”的 SDF 渲染，而是在接近表面阈值时累积颜色和距离。 这种做法模拟了透明体积：ray 会穿过多个近表面层，颜色按距离、表面接近度和雾化衰减不断叠加。单位 ray 还被 hash jitter 扰动，用来隐藏层状伪影，并让透明场更柔软。场景中的反射球主要作为视觉焦点，让透明 cube field 有尺度参照。 ### 教学拆解建议 - 标签建议：透明近似、近表面积累、重复圆角立方体、ray jitter、体积壳层、demoscene。 - 教学中应明确：这不是 physically correct transparency，不能直接替代折射玻璃。 - 可与真实透明排序、SDF fog、volume raymarch 放在同一章对比。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。 学习要点： - 这篇的透明感来自近表面壳层累积：ray 不在第一次命中时停止，而是在接近 SDF 表面的阈值范围内多次…

**独特亮点**

透明/体积感可以通过“近表面累积”近似，不必真正排序所有交点。；对 ray 加少量 jitter 能减少层状伪影，也会带来艺术化颗粒感。；重复立方体场要加 cell offset，否则画面会太机械。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#683 Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本、#715 Flying Centipede / 单 pass 程序生物 shader、#358 Goo / 半透明黏液材质 shader、#564 Alien cocoons / 外星生物茧 raymarch shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 作者注释提到多处灵感来源和相关 shader，整理分类时应保留“demoscene/透明体积近似”脉络。

### #67 Bubbles / 极简二维气泡动画

- 原站：https://www.shadertoy.com/view/4dl3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dl3zn-Bubbles.md)
- 学习位置：06 光照、材质与透明介质 / 厚度、背光与次表面散射近似
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_2d_bubble_particles_quality）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。

**做法拆解**

### 当前代码阅读 单 Image pass，核心只有一个循环。每个气泡由循环索引 i 通过多个正弦种子生成相位、大小和横向位置。气泡半径由 siz 的高次幂控制，因此大部分气泡较小，少数会变得很大。 位置的 y 值使用 mod(pha + time * speed, 1.0) 从底部向上滚动，速度随大小变化。绘制时计算像素到圆心的距离，sqrt(1.0 - f*f) 近似球面厚度/透明度，再从背景颜色里减去气泡颜色的反向通道，形成半透明叠色。最后加一个简单 vignette。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：半透明、次表面散射与有机材质。难度 1，定位：教程样本。 学习说明： 一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。 学习要点： - 这是“无状态 2D 程序粒子”的基础样本：每个泡泡都由循环索引直接生成身份，不需要粒子 buffer 或历史状态。 - 索引 seed 分别控制相位、横向位置、半径和颜色；同一个 i 每帧生成同一个泡泡，只是生命周期相位随时间推进。 - pow(seed, 4.0) 把均匀随机压成“大量小泡泡、少数大泡泡”的分布，比直接线性半径自然很多。 - sqrt(1-r^2) 是低成本球冠厚度近似，能让平面圆有中心厚、边缘薄的半透明体积感。 - 叠色方式不是严格 alpha blending，而是从背景中减去反向颜色通道；这解释了重叠处为什么会变暗、变脏。 练习方向： - 第一阶段写 10 …

**独特亮点**

只用索引正弦种子就能稳定生成一组可重复的 2D 粒子。；sqrt(1-r^2) 可快速给圆形增加球面厚度感。；大小影响速度和透明度，能让简单粒子显得更自然。

**学习动作**

- 在源码中定位“厚度、背光与次表面散射近似”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#338 Transparent Cube Field / 低成本透明立方体体积场、#927 Realistic Eye / 眼球材质 R&D shader、#113 Biomine / gyroid 驱动的有机矿洞 raymarch、#233 Sea Creature / 递归 SDF 海洋生物 shader

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 没有真实折射、高光或碰撞，气泡只是半透明圆。
- 所有粒子都在单 pass 内解析计算，数量固定为 40。
