# 7.1 密度采样、吸收与前到后体积合成

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

掌握固定步长、alpha/transmittance、提前终止和步长依赖。

## 学习定位

### 要掌握的概念

- 密度采样、吸收与前到后体积合成
- 掌握固定步长、alpha/transmittance、提前终止和步长依赖。

### 练习目标

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #877 VolumetricIntegration / 参与介质体积积分教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_integration_formula_quality） | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmi… | [doc](../../../01-深读源文档/逐篇分析/XlBSRz-VolumetricIntegration.md) |
| #100 Cartoon Galaxy / 可调参数的体积卡通星系 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。 | [doc](../../../01-深读源文档/逐篇分析/4lGGRG-Cartoon_Galaxy.md) |
| #410 Lightsaber Duel / 程序动画光剑对决 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_lightsaber_sdf_volume_runtime_issue） | 一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。 | [doc](../../../01-深读源文档/逐篇分析/lsVXRh-Lightsaber_Duel.md) |
| #825 Storm / 基于体积 raymarch 的风暴云 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个基于体积 raymarch 的风暴云 shader。它用多层噪声构造厚云密度场，通过前向透明度累积、距离增长步长和颜色随高度/密度变化，得到压迫感很强的暴风云墙与局部透光。 | [doc](../../../01-深读源文档/逐篇分析/Xd23zh-Storm.md) |
| #531 Cloudy spikeball / 云状 spikeball 体积 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。 | [doc](../../../01-深读源文档/逐篇分析/MljXDw-Cloudy_spikeball.md) |
| #62 Topologica / CC0 的低频噪声密度场可视化 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。 | [doc](../../../01-深读源文档/逐篇分析/4djXzz-Topologica.md) |

### 横向比较顺序

- 密度场采样与体积积分：4 个。先读 #531 Cloudy spikeball / 云状 spikeball 体积 shader、#825 Storm / 基于体积 raymarch 的风暴云 shader、#877 VolumetricIntegration / 参与介质体积积分教学 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- Hash、噪声与多频程序信号：1 个。先读 #410 Lightsaber Duel / 程序动画光剑对决 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 发光场、黑体色与能量线：1 个。先读 #62 Topologica / CC0 的低频噪声密度场可视化，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。

本章学习目标：掌握固定步长、alpha/transmittance、提前终止和步长依赖。

## 本章技术分布

- Shader 数量：6
- 难度范围：2-5
- 角色结构：核心 3，案例 1，封顶 1，教程 1
- 预览能力：完整可预览 6
- 整理质量：初次深读 6，二次复查 6，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 火焰、等离子与燃烧密度场 | 4 |
| fBM、Ridged 与多频分形信号 | 4 |
| 厚度、背光与次表面散射近似 | 2 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| 显式图层、插画构图与 NPR 合成 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |
| Value、Gradient、Perlin 与 Simplex Noise | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（4）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 fBM、Ridged 与多频分形信号、火焰、等离子与燃烧密度场、厚度、背光与次表面散射近似。 本章目标仍然是：掌握固定步长、alpha/transmittance、提前终止和步长依赖。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #531 Cloudy spikeball / 云状 spikeball 体积 shader | 3 | 核心 | 体积物体可从简单球形密度出发，再加噪声扰动边界。；ld/td 分离便于控制局部密度和累计透明度。；对云团类效果，黑底灰白调色能先验证密度场，再替换复杂光照。；固定 64 步体积积… |
| #825 Storm / 基于体积 raymarch 的风暴云 shader | 4 | 核心 | 云体可以从“高度场 + 多层噪声密度”开始，而不是直接画 2D 云纹理。；体积步进中让步长随距离增大，能在远景节省采样。；对采样起点加随机抖动，可减少固定步长造成的条带。；密度和… |
| #877 VolumetricIntegration / 参与介质体积积分教学 shader | 3 | 教程 | 体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。；高散射介质中，用解析步长积分比简单欧拉累加更稳定。；sigmaS 和 sigmaE 分开建… |
| #100 Cartoon Galaxy / 可调参数的体积卡通星系 | 4 | 核心 | 简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。；螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。；先求 ray… |

## 案例详解

### #877 VolumetricIntegration / 参与介质体积积分教学 shader

- 原站：https://www.shadertoy.com/view/XlBSRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlBSRz-VolumetricIntegration.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_integration_formula_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。

**做法拆解**

### 当前代码阅读 单 Image pass，输入噪声纹理。文件顶部说明它展示一种 improved scattering integration，来自作者 SIGGRAPH 2015 分享：在高 scattering 参与介质中，每一步不是简单 S * transmittance * dd，而是解析积分当前步长内的散射： Sint = (S - S * exp(-sigmaE * dd)) / sigmaE 并用 transmittance 累积。 getClosestDistance 定义场景 SDF：球体、地面/墙面和可选噪声细节；getParticipatingMedia 根据高度和噪声给出 sigmaS、sigmaE；volumetricShadow 从采样点到光源做 shadow march；traceScene 同时推进表面距离和体积散射。mainImage 通过 fragCoord.x > iResolution.x/2.0 控制是否展示 improved scattering。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。 学习说明： 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和…

**独特亮点**

体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。；高散射介质中，用解析步长积分比简单欧拉累加更稳定。；sigmaS 和 sigmaE 分开建模，方便控制散射与消光。；体积阴影可通过从采样点到光源的短 march 估计。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#531 Cloudy spikeball / 云状 spikeball 体积 shader、#410 Lightsaber Duel / 程序动画光剑对决 shader、#825 Storm / 基于体积 raymarch 的风暴云 shader、#100 Cartoon Galaxy / 可调参数的体积卡通星系

**边界与注意**

- 场景故意简单，重点是积分公式而非美术效果。
- 只做单次散射近似，没有多重散射。
- 左右对比模式在静态截图里不如源码说明清晰。

### #100 Cartoon Galaxy / 可调参数的体积卡通星系

- 原站：https://www.shadertoy.com/view/4lGGRG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lGGRG-Cartoon_Galaxy.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、fBM、Ridged 与多频分形信号、显式图层、插画构图与 NPR 合成、球、平面、盒与解析最近命中、星空、星云、行星与弯曲射线路径
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。

**做法拆解**

### 当前代码阅读 两 pass。Buffer A 只做 slider 管理：sliderVal 默认存四个参数，SLIDER_init 从 self-feedback 的 (0,0) 像素恢复旧值，并在鼠标落入右上控件区域时更新对应 slider。SLIDER_drawAll 负责绘制四条竖向 slider，并把 slider 值写回首像素。 Image pass 读取 Buffer A 到 sliderVal，如果当前像素在 slider 区域则叠加 UI。星系主体基于 Duke 的 Dusty nebula 思路。spiralArm 在 xz 平面计算角度、半径、对数半径，用 fract(.5*(a-lr*loop)/pi) 形成螺旋臂距离，再用 fbmdust 从噪声纹理中扰动径向 blur。dfGalaxy 取两组互相旋转的 spiral arm 的最小距离。 主函数构造相机，先求 ray 与球体和薄盒的交区，只在星系体积内 march。循环最多 100 步，map 返回距离和 id；距离小于阈值时根据 h-d 计算局部密度，computeColor 按密度、半径和 id 给星核、边缘和尘埃上色，并用 alpha 累积。中心点光按距离平方衰减叠加，最后加背景 vignette 和 slider overlay。 ### 教学拆解建议 - 标签建议：feedback slider、interactive shader、spiral galaxy、volume march、dust noise、alpha compositing。 - 手册中建议画出 Buffer A 状态回读与 Image pass 参数…

**独特亮点**

简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。；螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。；先求 ray 与包围球/薄盒交区，再在体积内 march，能减少空域采样。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#410 Lightsaber Duel / 程序动画光剑对决 shader、#825 Storm / 基于体积 raymarch 的风暴云 shader、#531 Cloudy spikeball / 云状 spikeball 体积 shader、#62 Topologica / CC0 的低频噪声密度场可视化

**边界与注意**

- slider 交互在本地截图中只显示默认值，没有系统验证鼠标拖动。
- 体积密度是视觉模型，不模拟真实星系动力学或物理散射。

### #410 Lightsaber Duel / 程序动画光剑对决 shader

- 原站：https://www.shadertoy.com/view/lsVXRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsVXRh-Lightsaber_Duel.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_lightsaber_sdf_volume_runtime_issue）
- 技术标签：fBM、Ridged 与多频分形信号、厚度、背光与次表面散射近似、显式图层、插画构图与 NPR 合成、闪电、极光、霓虹与发光能量线、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。

**做法拆解**

### 当前代码阅读 这是单 Image pass，但源码规模很大。前半部分定义质量档位、体积雾、光剑颜色、SDF primitive、旋转/对齐矩阵和 StickmanData。角色由 egg/sphere/capsule/hex prism 等 SDF 组成，手脚、眼睛、嘴和光剑都有独立 deform/rotation。animateJedi、animateSith 用一系列 pose/hit/parry/whirling/forward 动作片段构成 9.5 秒循环，并通过简化 inverse kinematics 把手、身体和光剑方向对齐。 后半部分 colorDistanceField 把角色、地面和重复 hex 柱体放到场景里；rmAtmosphere 同时 sphere trace 表面和积分体积雾。每一步都会计算两把光剑到当前采样点的距离，距离越近发光越强；两把光剑接近时还有 contact light 增强。体积部分参考 Seb Hillaire 风格的 volumetric light integration，表面部分用光剑方向做局部照明。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。 学习说明： 一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射…

**独特亮点**

复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。；光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体积散射。；预览失败时要区分本地 WebGL/volume 支持问题和源码本身的技术价值。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#100 Cartoon Galaxy / 可调参数的体积卡通星系、#531 Cloudy spikeball / 云状 spikeball 体积 shader、#825 Storm / 基于体积 raymarch 的风暴云 shader、#62 Topologica / CC0 的低频噪声密度场可视化

**边界与注意**

- 本地样张仍是失败样本；需要继续排查 volume 纹理与 textureLod 路径。
- 作品包含 Star Wars/lightsaber 语境和外部 IP 指涉；适合作个人学习理解，不应进入训练素材池。

### #825 Storm / 基于体积 raymarch 的风暴云 shader

- 原站：https://www.shadertoy.com/view/Xd23zh
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd23zh-Storm.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于体积 raymarch 的风暴云 shader。它用多层噪声构造厚云密度场，通过前向透明度累积、距离增长步长和颜色随高度/密度变化，得到压迫感很强的暴风云墙与局部透光。

**做法拆解**

### 当前代码阅读 这个 shader 用单个 Image pass 做体积 raymarch。map(p, ani) 根据 3D 位置生成云密度：先用纹理噪声改变高度，再叠加多层 fbm，并把 z 方向拉伸，让云体有横向卷动的层状结构。密度越高、越靠近风暴内部，颜色越偏暗灰绿；边缘和某些动画项会带来闪电/透光感。 raymarch 采用前向 alpha 累积，步长会随距离增长，并加入少量抖动减轻层纹。每步从 map 得到密度和颜色后做 front-to-back 合成，因此远处云层会被近处云层遮挡，形成厚重的体积感。 ### 教学拆解建议 - 教学书中和 Clouds、Protean clouds、Apollonian/nebula 体积条目对比。 - 可补“density map -> alpha accumulation -> fog/background mix”的体渲染流程图。 - 前端标签建议补 volumetric-storm、front-to-back-alpha、restricted-iq-reference。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM。难度 4，定位：核心样本。 学习说明： 一个基于体积 raymarch 的风暴云 shader。它用多层噪声构造厚云密度场，通过前向透明度累积、距离增长步长和颜色随高度/密度变化，得到压迫感很强的暴风云墙与局部透光。 学习要点： - 云体可以从“高度边界 + 多层噪声密度”开始，而不是直接画 2D 云纹理；风暴压迫感来自三维厚度。 - map …

**独特亮点**

云体可以从“高度场 + 多层噪声密度”开始，而不是直接画 2D 云纹理。；体积步进中让步长随距离增大，能在远景节省采样。；对采样起点加随机抖动，可减少固定步长造成的条带。；密度和颜色一起返回，便于把云的明暗、厚薄、透光揉在同一套场函数里。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#531 Cloudy spikeball / 云状 spikeball 体积 shader、#410 Lightsaber Duel / 程序动画光剑对决 shader、#100 Cartoon Galaxy / 可调参数的体积卡通星系、#62 Topologica / CC0 的低频噪声密度场可视化

**边界与注意**

- 源码作者有严格的非 AI/非再分发说明；本记录只用于本地理解和技法分析。
- 150 步体积采样成本较高，不适合直接塞进复杂实时场景。
- 风暴形态依赖作者调好的噪声参数，迁移到其他构图需要重新调色和密度范围。

### #531 Cloudy spikeball / 云状 spikeball 体积 shader

- 原站：https://www.shadertoy.com/view/MljXDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/MljXDw-Cloudy_spikeball.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、fBM、Ridged 与多频分形信号、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理。pn 实现噪声，fpn 把多个尺度的噪声叠加；spikeball 给出带尖刺/扰动的球形基底，f 把 spikeball 与高频噪声合成最终密度函数。 mainImage 沿射线做 64 步左右的体积积分。每步计算局部密度 ld 和权重，累积颜色与总密度 td，再根据最小步长前进。它更接近 “volume marching of density field” 而不是 sphere tracing。 ### 教学拆解建议 - 标签建议：体积积分、density field、spike envelope、texture noise、透明度累积、云球。 - 可补充 ld=(h-l)*step(l,h) 的解释，说明距离如何转成局部密度。 - 若后续补动态图，应检查尖刺随时间呼吸的可见性，静帧里 spike 偏弱。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。 学习说明： 一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。 学习要点： - spikeball 先用若干方向向量的点积和高次方构造放射状 envelope，再把它变成球形密度边界。 - f 将 spike envelope 与多尺度纹理噪声混合，硬尖刺因此软化成絮状云边，而不是普通 SDF 表面。 - 主循环是体积 march…

**独特亮点**

体积物体可从简单球形密度出发，再加噪声扰动边界。；ld/td 分离便于控制局部密度和累计透明度。；对云团类效果，黑底灰白调色能先验证密度场，再替换复杂光照。；固定 64 步体积积分是质量和性能之间的直观折中。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#825 Storm / 基于体积 raymarch 的风暴云 shader、#410 Lightsaber Duel / 程序动画光剑对决 shader、#100 Cartoon Galaxy / 可调参数的体积卡通星系、#62 Topologica / CC0 的低频噪声密度场可视化

**边界与注意**

- 光照很简化，缺少真实多重散射和自阴影层次。
- 依赖纹理/噪声参数，边缘形状可控性有限。
- 当前截图更像 cloudy ball，spike 特征不算强，需要动态或参数复查。

### #62 Topologica / CC0 的低频噪声密度场可视化

- 原站：https://www.shadertoy.com/view/4djXzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/4djXzz-Topologica.md)
- 学习位置：07 体积场与自然现象 / 密度采样、吸收与前到后体积合成
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、火焰、等离子与燃烧密度场、闪电、极光、霓虹与发光能量线、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。

**做法拆解**

### 当前代码阅读 单 Image pass，源码标注 CC0。Hash3d、mixP 和 noise 实现了一个简单 3D value noise。Density 采两次低频噪声：主值和偏移后的 other 都先中心化，再用 0.1 / abs(final*final*other) 形成尖锐的 1/x 式脉冲，最后缩小到很低密度。 mainImage 用鼠标和时间控制相机绕原点远距离旋转，然后沿视线固定步进 37 次。每步调用 Density，并用 inc = 1.9 + temp*0.05 让高密度区域略微改变步长，累积后只用蓝色通道系的 emissive color 输出。没有真实散射、法线或表面命中，画面来自密度场投影。 ### 教学拆解建议 - 标签建议：CC0、emissive volume、noise zero-crossing、奇异密度函数、固定步进、抽象拓扑线。 - 可与真实体积云对比：本条只做发光累积，不做透明度和散射。 - 手册中应提醒 1/abs(field) 需要防止除零、过曝和闪烁。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 2，定位：案例样本。 学习说明： 一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。 学习要点： - 视觉结构来自噪声零交叉放大：两次低频 value noise 中心化后，1/abs(final*final*other) 会把接近零的区域推成发光脊…

**独特亮点**

1 / abs(noise^2 * noise2) 能把平滑噪声变成尖锐发光脊线。；不需要完整 volume renderer 时，固定步数密度累积足以生成抽象能量场。；用变量 ZERO_TRICK 阻止编译器展开循环，可改善某些老 shader 的编译时间。；CC0 条目适合后续作为可复用代码片段候选单独标注。

**学习动作**

- 在源码中定位“密度采样、吸收与前到后体积合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#410 Lightsaber Duel / 程序动画光剑对决 shader、#531 Cloudy spikeball / 云状 spikeball 体积 shader、#825 Storm / 基于体积 raymarch 的风暴云 shader、#100 Cartoon Galaxy / 可调参数的体积卡通星系

**边界与注意**

- 密度公式包含奇异点，亮度高度依赖 clamp 和步长。
- 没有物理透射或遮挡，不能当作通用体积光模型。
- 视觉复杂度来自参数巧合，作者也说明后续 tweak 不完全可解释。
