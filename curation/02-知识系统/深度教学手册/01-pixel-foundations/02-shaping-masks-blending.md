# 1.2 Shaping、阈值、Mask 与图层混合

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

## 学习定位

### 要掌握的概念

- Shaping、阈值、Mask 与图层混合
- 用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

### 练习目标

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #377 Will it blend / 颜色插值方式对比 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。 | [doc](../../../01-深读源文档/逐篇分析/lsdGzN-Will_it_blend.md) |
| #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 | [doc](../../../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md) |
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep） | 一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲… | [doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md) |
| #481 ice and fire / 抖动三角晶格着色器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。 | [doc](../../../01-深读源文档/逐篇分析/MdfBzl-ice_and_fire.md) |
| #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep） | 一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 smoothstep 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而… | [doc](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md) |
| #549 Chain Spell / 魔法链环 raymarch 草图 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。 | [doc](../../../01-深读源文档/逐篇分析/Ms2BRz-Chain_Spell.md) |
| #180 Alien Core / 小而有效的异形核心 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。 | [doc](../../../01-深读源文档/逐篇分析/4tcXRr-Alien_Core.md) |
| #221 Supah frosted glass / 极简 frosted glass 遮罩实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。 | [doc](../../../01-深读源文档/逐篇分析/7tyyDy-Supah_frosted_glass.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：5 个。先读 #221 Supah frosted glass / 极简 frosted glass 遮罩实验、#805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 坐标、时间与直接着色：2 个。先读 #377 Will it blend / 颜色插值方式对比 shader、#481 ice and fire / 抖动三角晶格着色器，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 发光场、黑体色与能量线：2 个。先读 #180 Alien Core / 小而有效的异形核心 raymarch shader、#549 Chain Spell / 魔法链环 raymarch 草图，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- 显式图层、文字与 NPR 合成：1 个。先读 #948 Windows 95 / 纯 2D 程序图形 shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep） | 一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲… | [doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md) |
| #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep） | 一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 smoothstep 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而… | [doc](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md) |

本章学习目标：用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

## 本章技术分布

- Shader 数量：10
- 难度范围：1-4
- 角色结构：教程 5，案例 3，参考 1，核心 1
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 7，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 火焰、等离子与燃烧密度场 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| 音频纹理、频谱分析与音画映射 | 2 |
| 程序 Sprite、图标与像素资产生成 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 显式图层、插画构图与 NPR 合成 | 1 |
| 相机基底、视锥与射线生成 | 1 |
| 预计算缓存、昂贵查询复用与加速层 | 1 |
| 运动模糊、重投影与时域屏幕效果 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 平铺、极坐标、对称与重复图案、曝光、Tone Mapping、Gamma 与调色、纹理坐标、过滤、LOD 与重采样。 本章目标仍然是：用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #221 Supah frosted glass / 极简 frosted glass 遮罩实验 | 1 | 教程 | 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。… |
| #805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader | 1 | 案例 | 用 3D noise 的第三维承载时间，可以让 2D 曲线平滑动画。；用两个 smoothstep 相减画窄带线，比直接判断距离更容易抗锯齿。；用循环编号控制基础高度和色相，可以… |
| #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader | 1 | 教程 | smoothstep 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。；inverse smoothstep 适合做重参数化，把输出值反推回输入空间。；一阶导数… |
| #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2 | 教程 | 卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoot… |
| #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 3 | 教程 | 平滑进入匀速运动时，应对速度 easing 积分得到位置。；smoothstep 常常是速度门控，不一定能直接当位置曲线使用。；过渡期结束后的线性段需要带位移 offset，保证… |

### 坐标、时间与直接着色（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 本章目标仍然是：用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #377 Will it blend / 颜色插值方式对比 shader | 2 | 参考 | 色彩工具 shader 应同时提供可视化比较，而不只给函数。；Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。；在 RGB 空间做混合后再补偿饱和度，是比完整感知色… |
| #481 ice and fire / 抖动三角晶格着色器 | 3 | 教程 | 三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 insid… |

### 发光场、黑体色与能量线（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 火焰、等离子与燃烧密度场、闪电、极光、霓虹与发光能量线、平铺、极坐标、对称与重复图案。 本章目标仍然是：用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #180 Alien Core / 小而有效的异形核心 raymarch shader | 3 | 核心 | 有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。；Raymarch 循环中按距离累积颜色，能得到半体积发光感。；smin 适合把球体、管状连接和条带揉成软连接。；鼠标旋转对这… |
| #549 Chain Spell / 魔法链环 raymarch 草图 | 4 | 案例 | 链条可由 torus 沿圆周重复并交替旋转构造。；能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。；中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。；在文… |

## 案例详解

### #377 Will it blend / 颜色插值方式对比 shader

- 原站：https://www.shadertoy.com/view/lsdGzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsdGzN-Will_it_blend.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：2 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 单个 Image pass 先建立相机射线，步进一个由圆柱和挖空盒体组成的旋转三维物体，作为颜色空间切换的背景展示物。 2. 鼠标和时间共同生成两端 HSV 颜色；屏幕 y 坐标从下到上提供 0 到 1 的统一插值量。 3. HSV 路径先沿色相圆的短方向插值 H，再线性插值 S/V，最后转换成 RGB。 4. Lch 路径把两个 RGB 端点转成 XYZ、Lab、柱坐标 Lch，在 L/C 与 hue 角度上插值，再转回 RGB。 5. 普通 RGB 路径直接连接 RGB 立方体中的两个端点，成本最低，但路径可能靠近灰轴。 6. 作者的补偿路径从普通 RGB 结果出发，测量中间颜色损失了多少饱和度，再沿远离灰轴的方向推回一段。 7. 四种结果分别覆盖到四条竖向矩形中，两个小色块显示当前端点；同一插值量和端点保证差异只来自算法。 8. 最后应用很轻的暗角并做 sRGB 编码，输出对比画面；三维物体和渐变条都在同一 pass 内完成。 ### 关键算法 **1. 距离场背景与停止条件。** [1] 调用 marchAA。map 用圆柱与旋转盒体的差集，再减去第二个圆柱，构成被切开的旋转物体。步进最多 50 次，精度为 0.1*像素尺度，当累计距离 t > 8 或 d < 精度 时停止。函数还记录全程最小距离 dm/tm 和一个边缘候选 df/tf，以像素在深度处的覆盖范围混合物体色与背景，属于解析近似抗锯齿，不是多重采样。 **2. HSV 的 hue 必须沿圆周插值。** [2] 的色相更新为： 两次 mod 把差值折回 [-0.5,0.5)，即色相圆上的最短方向；S…

**独特亮点**

色彩工具 shader 应同时提供可视化比较，而不只给函数。；Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。；在 RGB 空间做混合后再补偿饱和度，是比完整感知色彩空间更便宜的折中。；用鼠标改变端点颜色，能快速暴露插值算法的弱点。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#221 Supah frosted glass / 极简 frosted glass 遮罩实验、#549 Chain Spell / 魔法链环 raymarch 草图、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

**边界与注意**

- 这是教学/比较型 shader，画面本身不是最终作品。
- CIE Lch 转换代码较长，移植到性能敏感 shader 时要考虑成本。
- 自定义混合是经验修正，不等同于严格感知一致的色彩模型。

### #414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

- 原站：https://www.shadertoy.com/view/lsXcWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。

**做法拆解**

### 当前代码阅读 代码按面部组件拆分：Head 画头部圆形、阴影和高光，Eye 画眼白/瞳孔/高光，Brow 画眉毛，Mouth 画嘴形，Smiley 负责把这些部件组合并镜像左右眼。辅助函数 remap、remap01、within 用来把局部坐标和数值范围转成方便调的 0 到 1 mask。 这不是基于距离场 primitive 的极简拼图，而是大量使用 smoothstep、局部坐标、渐变和条件 mask 来画卡通部件。鼠标位置可影响表情/视线，使教程从静态图标扩展到简单交互。 ### 教学拆解建议 - 教学书中和 2D SDF glyph、UI HUD、logo shader 放在同一大章。 - 可补“全局 uv -> 局部 rect -> 部件 alpha 合成”的流程图。 - 前端标签建议补 procedural-2d-illustration、smoothstep-mask、noncommercial-license。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 学习要点： - 这篇是 2D procedural illustration 的入门样本：不要先看颜色效果，先看全局 uv 如何被 within 映射到头、眼、眉、嘴等局部矩形。 - 每…

**独特亮点**

卡通 UI/表情 shader 很适合按语义部件拆函数。；remap 和 within 这类小工具能让局部形状参数更好调。；左右对称部件可以通过坐标镜像复用同一函数。；smoothstep mask 加渐变，比硬圆形更接近插画质感。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#481 ice and fire / 抖动三角晶格着色器、#549 Chain Spell / 魔法链环 raymarch 草图、#180 Alien Core / 小而有效的异形核心 raymarch shader、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 这是教学示例，功能集中在一个表情，不是完整表情库。
- 适合 2D 图标/教程，不提供 3D 光照或真实材质。

### #665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

- 原站：https://www.shadertoy.com/view/st2BRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：1 / 教程，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_smoothstep_family_mit_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲率变化，让学习者能比较 polynomial、rational、piecewise 和 trigonometric 过渡在端点平滑度、中心斜率和连续性上的差异。 在学习地图里，它应作为“塑形函数与边缘控制”的基础参考。很多高级 shader 的材质边缘、体积淡出、动画曲线和 SDF 软边，最后都会落到这类 0..1 过渡函数的选择。

**做法拆解**

### 当前代码阅读 核心函数是： 返回值 .x 是 smoothstep 函数值，.y 是 inverse smoothstep，.z 是一阶导数。九个 id 对应九类曲线： 1. Cubic Polynomial：经典 x*x*(3-2*x)。 2. Quartic Polynomial：非对称四次式。 3. Quintic Polynomial：常见 smootherstep，端点更平滑。 4. Quadratic Rational。 5. Cubic Rational。 6. General Rational，带参数 k。 7. Piecewise Polynomial。 8. Piecewise Quadratic。 9. Trigonometric：0.5-0.5*cos(pi*x)。 这个函数的教学重点是：smoothstep 不是单一公式，而是一类“从 0 到 1、端点可控、导数形状不同”的过渡函数。不同公式在端点速度、中心斜率、对称性、是否有闭式 inverse、二阶导数连续性上都不同。 mainImage 先把屏幕分成 3x3： 每个格子再分成左右两块。左块 pa 画 identity 灰线、smoothstep 蓝线和 inverse 绿线。曲线到像素的距离不是简单 abs(y-f)，而是除以 sqrt(1+df*df)，等价于按曲线斜率修正的近似法向距离，让不同斜率下线宽更稳定。 右块 pb 画导数。dy1 = f.z 是一阶导数，缩放后用黄色曲线显示；dy2 通过对一阶导数做有限差分得到，用红色曲线显示；代码还算了 dy3 来给二阶导数曲线做斜率修正。piecewise 变体在中点有二阶导…

**独特亮点**

smoothstep 家族可用于遮罩边缘、动画 easing、材质混合和 SDF 软边。；inverse smoothstep 适合做重参数化，把输出值反推回输入空间。；一阶导数描述速度，二阶导数描述曲率，调动画时比只看函数值更可靠。；画函数曲线时使用斜率修正距离，可以避免斜率大处线条变粗。；MIT 许可让这篇成为可复用基础公式库的好来源。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#221 Supah frosted glass / 极简 frosted glass 遮罩实验、#549 Chain Spell / 魔法链环 raymarch 草图、#377 Will it blend / 颜色插值方式对比 shader

**边界与注意**

- 这是函数图谱，不是最终视觉效果案例，需要结合其它 shader 才能看到实际美术影响。
- 部分 inverse 没有闭式解，源码用 -1 占位，不能直接用于所有变体。
- Piecewise 变体在中点可能有导数连续性问题，使用时要根据视觉需求选择。

### #481 ice and fire / 抖动三角晶格着色器

- 原站：https://www.shadertoy.com/view/MdfBzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdfBzl-ice_and_fire.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿，形成冰火渐变的动态三角剖分。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码先定义三角晶格和笛卡尔坐标互转矩阵 tri2cart/cart2tri，再用 randCircleSpline 为每个整数格点生成随时间平滑移动的扰动点。这个 spline 基于 Catmull-Rom，在整数时间取 hash 出来的圆内随机点，保证格点位置不会突跳。 主函数把像素转换到三角晶格坐标，预计算周围 3x3 共 9 个扰动点，然后遍历 2x2 个 quad，每个 quad 拆成上下两个三角。tri_color 对每个三角计算 barycentric 坐标、到三条边的距离和有符号内外距离，只在距离边界半个像素范围内参与加权。颜色由三角顶点 hash 混合出 palette index，再用 barycentric 插值得到平滑色彩。 ### 教学拆解建议 - 标签建议：三角晶格、Catmull-Rom 随机动画、barycentric、程序 AA、palette interpolation。 - 手册中应画出 cart2tri 定位 -> 邻域顶点 -> quad 拆三角 -> barycentric 上色。 - 可与 Delaunay/Voronoi 区分：本条是扰动规则三角格，不是拓扑会翻边的剖分。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。 学习说明： 一个抖动三角晶格着色器。它让规则三角网格的顶点沿 Catmull-Rom 随机轨迹运动，对邻近三角做重心坐标插值和边界抗锯齿…

**独特亮点**

三角网格可先在 lattice 坐标中定位，再映射到笛卡尔空间，邻域查找更简单。；随机顶点位置用 spline 过渡，比逐帧 hash 更适合动画。；重心坐标既能判断 inside/outside，也能插值每个顶点的颜色属性。；以距离三角边界的 smoothstep 做权重，可以给程序化三角剖分提供稳定 AA。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#549 Chain Spell / 魔法链环 raymarch 草图、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#180 Alien Core / 小而有效的异形核心 raymarch shader、#651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader

**边界与注意**

- 这是 2D triangulation 演示，没有真实 Delaunay 翻边优化。
- 颜色完全由 hash 和 palette 决定，语义层次较少。
- 三角邻域范围固定，极端扰动或尺度变化时需要重新验证覆盖范围。

### #651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader

- 原站：https://www.shadertoy.com/view/sdBSWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_smoothstep_integral_motion_deep）
- 技术标签：平铺、极坐标、对称与重复图案、运动模糊、重投影与时域屏幕效果、预计算缓存、昂贵查询复用与加速层、纹理坐标、过滤、LOD 与重采样、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。左侧把 smoothstep 直接乘以时间作为位置，右侧先把 smoothstep 视为速度曲线并积分成位置曲线。对比说明：想从静止平滑进入匀速运动，必须积分速度，而不是把 easing 函数直接套到位置上。 在学习地图里，它是“shader 动画要分清位置、速度和加速度”的案例。蝴蝶只是载体，真正可复用的是 position_good 这种时间函数。

**做法拆解**

### 当前代码阅读 核心对比只有两个函数。错误写法： 这看起来合理：smoothstep 从 0 到 1，乘上 t 后好像从静止过渡到 position=t。问题是 smoothstep 在这里相当于速度系数，但代码却把它直接乘到位置上。过渡结束时位置已经走到 T，而正确的“速度从 0 积分到 1”的位移只应该是 0.5*T 左右。它会导致运动相位不连续或提前。 正确写法是 smoothstep 的积分： 如果速度是 smoothstep(0,T,t) = 3f^2 - 2f^3，对时间积分得到 T*(f^3 - 0.5*f^4)，也就是源码里的 f*f*f*(T - 0.5*t)。当 t>=T 后，速度已经恒定为 1，位置应继续线性增加，但要减去过渡期少走的 0.5*T。 butterfly 函数负责画蝴蝶。它用左右对称、极坐标角度、半径阈值、若干点距离场和 fwidth 抗锯齿生成翅膀、黑边、白点和橙色纹路。它本身也值得学习 2D 形状绘制，但在本条目里是承载运动对比的视觉对象。 主函数把屏幕分成左右两边： 然后用 wing 计算翅膀角度： 这意味着左右蝴蝶使用同样的绘制代码，只是驱动翅膀运动的 position function 不同。shader 还做了 AA 次子采样，并给时间加入一点随机抖动，减少快速翅膀运动的锯齿和 strobing。 ### 教学拆解 建议按五步读： 1. 先读 position_bad。指出它把速度门控误当成位置门控。 2. 再手推 position_good。把 3f^2-2f^3 对时间积分到 f^3*(T-0.5t)。 3. 再读 t>=T 分支。过渡结束后位置应继续匀速，…

**独特亮点**

平滑进入匀速运动时，应对速度 easing 积分得到位置。；smoothstep 常常是速度门控，不一定能直接当位置曲线使用。；过渡期结束后的线性段需要带位移 offset，保证位置连续。；左右并排比较错误/正确版本，是讲清时间函数的好方式。；快速周期动画可以用子采样和时间抖动降低闪烁。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#549 Chain Spell / 魔法链环 raymarch 草图、#481 ice and fire / 抖动三角晶格着色器、#377 Will it blend / 颜色插值方式对比 shader、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

**边界与注意**

- 蝴蝶绘制代码较长，容易掩盖真正教学重点；阅读时应先抓两个 position 函数。
- 该积分只对应 smoothstep 速度，换成其他 easing 需要重新积分。
- 它讲运动曲线，不是生物学翅膀模拟或物理动力学。

### #549 Chain Spell / 魔法链环 raymarch 草图

- 原站：https://www.shadertoy.com/view/Ms2BRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2BRz-Chain_Spell.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、音频纹理、频谱分析与音画映射、鼠标、键盘与交互状态、火焰、等离子与燃烧密度场、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

**做法拆解**

### 当前代码阅读 mapSpell 负责三组旋转 spell/能量带，mapChain 通过 posChain 把 torus 链环沿圆周重复并错开，形成断裂链条。mapCore 生成中心球内的重复 torus/扰动结构，注释也说它是 storm trapped in a sphere。getLocalWave 与 getWorldWave 给环和链条添加波动动画。 主 march 循环每步同时查询 mapSpell、mapCore 和 mapChain，使用 volume collision 阈值让能量带和链条都可半透明累积。鼠标可控制相机。源码注释说明使用了 IQ、Mercury、LJ、Koltes、Duke 的代码片段。 ### 教学拆解建议 - 教学书中与魔法阵/能量环/链条 SDF 归并，拆出 chain repetition 和 volume threshold 两个技巧。 - 可补 moda 极坐标重复如何把一个 torus 变成一圈链条。 - 前端标签建议补 magic-circle-sdf、polar-chain-repetition、volumetric-gray-accumulation、borrowed-code-caveat。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计。难度 4，定位：案例样本。 学习说明： 一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spe…

**独特亮点**

链条可由 torus 沿圆周重复并交替旋转构造。；能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。；中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。；在文档中记录借用代码来源，比只看最终图更重要。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#180 Alien Core / 小而有效的异形核心 raymarch shader、#805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader、#651 Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 源码中未看到明确许可声明。
- 作者说明使用了多位 shader 作者代码片段，后续复用需追踪来源。
- 当前截图是灰度版本，可能没有覆盖动态相机和粒子变化。

### #180 Alien Core / 小而有效的异形核心 raymarch shader

- 原站：https://www.shadertoy.com/view/4tcXRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tcXRr-Alien_Core.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、闪电、极光、霓虹与发光能量线、相机基底、视锥与射线生成
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。

**做法拆解**

### 当前代码阅读 map(p) 先用噪声扰动两个球壳距离，再用多条 max(abs(...)-s, abs(...)-thin) 的条带结构通过 smin 平滑并入主体，形成连接/触须状 ribs。鼠标可以控制整体旋转；即使不点击，物体也会按时间旋转和摆动。 主循环从屏幕 uv 发射射线，最多步进 99 次。它不是只在命中时着色，而是在接近表面时不断累计蓝青色光，密度由 noise(p)、距离和 mask 控制；真正接近表面后再加颜色函数和高光。因此画面有“内部发光的云状实体”而不是单纯硬壳。 ### 教学拆解建议 - 教学书中和 Flux Core、Just another cube、NEON LOVE 比较 emissive/glow 的三种来源。 - 可补“噪声球壳 + soft min ribs”的结构示意。 - 前端标签建议补 organic-sdf-core、biplanar-noise、emissive-shell。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。 学习要点： - 有机核心由内外噪声球壳夹出中空结构，再用多条细 rib 通过 smin 软并入主体。 - noise 采用近似 bi-p…

**独特亮点**

有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。；Raymarch 循环中按距离累积颜色，能得到半体积发光感。；smin 适合把球体、管状连接和条带揉成软连接。；鼠标旋转对这类中心对称物体很有展示价值。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#549 Chain Spell / 魔法链环 raymarch 草图、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#481 ice and fire / 抖动三角晶格着色器、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader

**边界与注意**

- 只有单 pass，小巧但可控性有限。
- 形体参数写死，想得到不同生物结构需要重新设计条带组合。
- 未在源码中看到明确许可声明，公开复用前需要确认原页面。

### #221 Supah frosted glass / 极简 frosted glass 遮罩实验

- 原站：https://www.shadertoy.com/view/7tyyDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tyyDy-Supah_frosted_glass.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

**做法拆解**

### 当前代码阅读 源码非常短。Cir 根据圆心距离返回圆形 mask，当 blur=true 时扩大 smoothstep 的过渡范围，形成模糊边缘。主函数用正弦时间偏移让两个圆相对运动，定义背景灰、蓝色圆和灰白玻璃色三组颜色。合成顺序是先用模糊圆 mask 把蓝色区域混到玻璃色，再用另一个圆覆盖背景，最后用两个圆 mask 的差值恢复被遮挡的蓝色部分。 它并没有采样背后图像做真实 blur/refraction，而是用 analytic mask 和颜色混合模拟“磨砂玻璃在纯色图形上滑过”的视觉要点。这个条目适合归到 2D masking/compositing 教学。 ### 教学拆解建议 - 标签建议：2D UI、frosted glass 近似、圆形 SDF mask、smoothstep 合成、无真实折射。 - 教学中应明确它是合成技巧，不是 cubemap/refraction/blur pipeline。 - 可与真实屏幕空间模糊、液态玻璃、薄膜干涉案例区分。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。 学习说明： 一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。 学习要点： - 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似…

**独特亮点**

透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。；同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。；这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#377 Will it blend / 颜色插值方式对比 shader、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader、#665 Smoothsteps / smoothstep 家族函数的可视化教材 shader、#481 ice and fire / 抖动三角晶格着色器

**边界与注意**

- 没有真实背景采样、折射或多次模糊；只适合作为视觉近似。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader

- 原站：https://www.shadertoy.com/view/Wts3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wts3DB-Synth_waves.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_simplex_noise_wave_contours_deep）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个由 simplex noise 驱动的彩色波形线场 shader。它在单 Image pass 中取 3D simplex noise 的横向切片，把每个切片转成一条随时间滑动的曲线，再用两个 smoothstep 的差值画出抗锯齿窄带线条。20 条曲线按高度偏移排列，并用 mask 裁切制造层叠遮挡，最后按曲线编号映射彩虹色。 在学习地图里，它适合作为“短小抽象 shader”样本：没有资源依赖，没有复杂 pass，几乎所有画面都能从三件事解释清楚：噪声、窄带距离、颜色相位。

**做法拆解**

### 当前代码阅读 源码只有 65 行，是一个很适合作为“短 shader 如何组织图案”的案例。开头定义了 COUNT 20.，表示要画 20 条左右的波线；COL_BLACK 定义背景色；SF 是按较短屏幕边计算的像素级抗锯齿尺度；SS(l,s) 用反向 smoothstep 生成细线边缘；hue(h) 把 0..1 的相位映射成彩虹色。 hash33 和 simplex_noise 是 3D simplex noise 实现。这里使用 3D 噪声不是为了三维空间，而是为了把时间作为噪声坐标的一部分。mainImage 中的 t = iTime * .5 会推进噪声场，让波形随时间缓慢滑动。 主循环从 COUNT 向 0 递减。每一层的曲线高度来自： 这行可以拆成三部分理解：uv.x 负责横向位置，t + i*.15 让不同曲线取噪声场里的不同切片，(.5/COUNT)*i + .25 给每条曲线一个基础高度偏移。因为 uv * vec2(2., 0.) 把 uv.y 归零，曲线形状只随 x 和时间变化，不会产生真正的二维纹理面。 细线由两个平滑阶跃相减得到： 可以把 edge 理解成曲线中心线的高度，edge + .005 是线的另一侧边界。两个 mask 相减后只留下很窄的一条带。随后： 这一段给多条线制造遮挡感。新的线加入前，已有 mask 会被当前曲线附近裁掉一点，于是线条之间不是完全透明叠加，而像层层覆盖的波形带。if(mi > 0.) col = hue(i/COUNT).rgb; 则让当前像素采用对应曲线的彩虹色。 最终 mix(COL_BLACK, col, m) 把 mask 外区域保持为深…

**独特亮点**

用 3D noise 的第三维承载时间，可以让 2D 曲线平滑动画。；用两个 smoothstep 相减画窄带线，比直接判断距离更容易抗锯齿。；用循环编号控制基础高度和色相，可以快速生成规则但不呆板的多线图案。；对已有 mask 做裁切再叠加新线，可以制造线条互相覆盖的空间感。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#549 Chain Spell / 魔法链环 raymarch 草图、#948 Windows 95 / 纯 2D 程序图形 shader、#481 ice and fire / 抖动三角晶格着色器、#377 Will it blend / 颜色插值方式对比 shader

**边界与注意**

- 源码未看到明确许可声明，复用时需要按项目规则做授权过滤。
- 画面是抽象波形，不包含真实音频输入；不要误归为音频可视化或水体模拟。
- col 只在当前像素命中某条线时被赋值，当前写法依赖 mask 区域使用，移植时最好显式初始化颜色。

### #948 Windows 95 / 纯 2D 程序图形 shader

- 原站：https://www.shadertoy.com/view/XstXR2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XstXR2-Windows_95.md)
- 学习位置：01 片元语言与二维构造 / Shaping、阈值、Mask 与图层混合
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_procedural_win95_logo_wave_deep）
- 技术标签：程序 Sprite、图标与像素资产生成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Windows 95 是一个纯 2D 程序图形 shader，用矩形 mask 组合出复古窗格 logo，再通过正弦波和分块拖尾表现飘动。它的学习价值在于说明：对于 logo、UI、图标和 motion graphic，最有效的技术往往不是复杂渲染，而是清楚的局部坐标、mask 组合和节奏化变形。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。核心是几个 2D mask 函数：矩形、窗格、拖尾单元和波浪偏移。 - GLSL 行数：113 - GLSL 字节数：3620 - 主要函数名：square, frame, trail_piece, trail, logo, wave_phase, mainImage - 关键技术：2D rectangle mask、分块着色、周期波浪变形、程序拖尾、图形坐标变换 ### 基础矩形 mask square(st) 用 step 判断坐标是否落在 0 到 1 的单位方形内，返回 0 或 1。后续所有图形都是在不同缩放、平移后的坐标里复用这个 mask。 这类写法很适合 logo/图标类 shader：不需要距离场抗锯齿，也不需要复杂几何，只要保证每个形状的局部坐标清楚。 ### frame：四块窗格和黑色主体 frame(st) 先生成整体黑色外框 alpha，再用四个缩放后的方形 mask 生成彩色窗格： - 红色。 - 蓝色。 - 绿色。 - 黄色。 窗格坐标通过固定偏移摆放，最后把四块颜色加在一起。由于 shader 只用硬边 mask，视觉上保留了 90s 像素/矢量图标的硬朗感。 ### trail：左侧像素拖尾 拖尾不是简单复制 logo。代码把 x 坐标做一个三次多项式变形，让小方块间距沿水平方向非线性变化；再按固定网格切成 cell。每个 cell 通过 trail_piece 选择颜色和尺寸，形成左侧逐渐散开的像素阵列。 trail 还给每个 x cell 计算波浪 offset：方块行随时间上下摆动，局部斜率也会跟着改…

**独特亮点**

图标类 shader 可以优先用硬 mask 和局部坐标，不必一开始就 SDF 化。；拖尾、残影和速度线常常可以用网格 cell 生成。；先构造局部图形，再在外层统一做旋转缩放，代码更清晰。；正弦波变形放在局部坐标里，能让扁平图形产生简单动势。；对复古 UI/logo，硬边和有限色块本身就是风格。

**学习动作**

- 在源码中定位“Shaping、阈值、Mask 与图层混合”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#805 Synth waves / 由 simplex noise 驱动的彩色波形线场 shader、#481 ice and fire / 抖动三角晶格着色器、#549 Chain Spell / 魔法链环 raymarch 草图、#414 Smiley Tutorial / 2D 卡通笑脸绘制教程 shader

**边界与注意**

- 这是风格化复刻图形，不是通用 logo 渲染系统。
- 边缘没有抗锯齿，低分辨率或缩放时会出现硬锯齿。
- 所有参数都是手写常量，换 logo 需要重新布局。
