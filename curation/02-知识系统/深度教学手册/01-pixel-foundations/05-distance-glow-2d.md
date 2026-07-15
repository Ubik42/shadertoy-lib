# 1.5 距离倒数、Glow 与二维发光轮廓

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

把距离或曲线核映射为光晕、霓虹描边和可控高亮。

## 学习定位

### 要掌握的概念

- 距离倒数、Glow 与二维发光轮廓
- 把距离或曲线核映射为光晕、霓虹描边和可控高亮。

### 练习目标

- 在源码中定位“距离倒数、Glow 与二维发光轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #25 UI noise halo / UI 风格的噪声发光环 | 已深读，已有二次复查记录（reviewed_visual_and_code_ui_noise_glow_ring_alpha_quality） | 一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。 | [doc](../../../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md) |
| #429 Shiny Circle / 低复杂度的 2D 发光圆环 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。 | [doc](../../../01-深读源文档/逐篇分析/ltBXRc-Shiny_Circle.md) |
| #548 Light Circles / 19 行极简日食 halo shader | 已深读，已有二次复查记录（reviewed_visual_and_code_minimal_eclipse_halo_deep） | Light Circles 是一个 19 行极简日食 halo shader。它用 distance(normalize(uv), uv) 得到像素到单位圆边缘的距离，再用倒数函数把圆边变成强光环；圆盘内部通过第二个带鼠标偏移的倒数距离项… | [doc](../../../01-深读源文档/逐篇分析/MlyGzW-Light_Circles.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：3 个。先读 #548 Light Circles / 19 行极简日食 halo shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环、#25 UI noise halo / UI 风格的噪声发光环，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：把距离或曲线核映射为光晕、霓虹描边和可控高亮。

## 本章技术分布

- Shader 数量：3
- 难度范围：1-2
- 角色结构：案例 1，核心 1，教程 1
- 预览能力：完整可预览 3
- 整理质量：初次深读 3，二次复查 3，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 卷积、模糊、Bloom 与邻域核 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| Value、Gradient、Perlin 与 Simplex Noise | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、卷积、模糊、Bloom 与邻域核。 本章目标仍然是：把距离或曲线核映射为光晕、霓虹描边和可控高亮。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #548 Light Circles / 19 行极简日食 halo shader | 1 | 案例 | 极简 halo 可从 1 / distanceToEdge 开始，再逐步加 clamp 或 tone mapping。；distance(normalize(uv), uv) 是… |
| #429 Shiny Circle / 低复杂度的 2D 发光圆环 | 1 | 教程 | 用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图… |
| #25 UI noise halo / UI 风格的噪声发光环 | 2 | 核心 | 给圆环半径加低幅噪声，可以让 UI glow 不那么机械。；亮点可以看作沿圆周运动的小光源，再乘以环体距离衰减。；从 RGB 提取 alpha 适合把程序 glow 当作可叠加 … |

## 案例详解

### #25 UI noise halo / UI 风格的噪声发光环

- 原站：https://www.shadertoy.com/view/3tBGRm
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md)
- 学习位置：01 片元语言与二维构造 / 距离倒数、Glow 与二维发光轮廓
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_ui_noise_glow_ring_alpha_quality）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Value、Gradient、Perlin 与 Simplex Noise、Shaping、阈值、Mask 与图层混合、线段、Bezier、曲线距离与描边、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。

**做法拆解**

### 当前代码阅读 单 Image pass。draw 先计算极坐标角度和半径，再用 snoise3(vec3(uv * noiseScale, time * .5)) 给圆环半径增加细微噪声，得到不完全规则的边缘。light1 和 light2 是两个不同衰减曲线：一个用于整体环光，一个用于绕环运动的亮点。 颜色由 color1/color2/color3 混合：角度加时间控制蓝紫过渡，噪声环光决定从背景色向主色过渡，移动高光再叠加亮度。extractAlpha 把颜色最大通道转为 alpha，最后在 mainImage 里按 alpha 与背景混合。 ### 教学拆解建议 - 教学书中应和 Total Noob、Discoteq 2、Oblivion radar 组成“2D UI 光效基础组”。 - 可补一段“从 RGB 提取 alpha 的利弊”：方便叠加，但亮度和透明度耦合。 - 前端标签建议增加 ui-glow-ring、noise-radius、alpha-extraction。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、火焰、极光、闪电、等离子与能量线。难度 2，定位：核心样本。 学习说明： 一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。 学习要点： - 给圆环半径加低幅噪声，可…

**独特亮点**

给圆环半径加低幅噪声，可以让 UI glow 不那么机械。；亮点可以看作沿圆周运动的小光源，再乘以环体距离衰减。；从 RGB 提取 alpha 适合把程序 glow 当作可叠加 UI 元素。；innerRadius、noiseScale、颜色组可以直接变成 UI 控件参数。

**学习动作**

- 在源码中定位“距离倒数、Glow 与二维发光轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#548 Light Circles / 19 行极简日食 halo shader、#429 Shiny Circle / 低复杂度的 2D 发光圆环

**边界与注意**

- 只处理单个中心圆环，没有响应式布局或多实例管理。
- 噪声和颜色参数写死在 shader 内，作为组件复用时需要外部 uniform 化。
- 没有文字、图标或真实 UI 状态语义，只是视觉 halo 核心。

### #429 Shiny Circle / 低复杂度的 2D 发光圆环

- 原站：https://www.shadertoy.com/view/ltBXRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltBXRc-Shiny_Circle.md)
- 学习位置：01 片元语言与二维构造 / 距离倒数、Glow 与二维发光轮廓
- 难度与角色：1 / 教程，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

**做法拆解**

### 当前代码阅读 单 Image pass，没有外部资源。代码里 paintCircle 负责根据半径距离生成圆形边缘强度，variation 提供随时间变化的扰动，rotate2d 用来给采样坐标做旋转。mainImage 把归一化屏幕坐标送入这些函数，再把结果映射到蓝紫色 glow。 这里的关键不是 lighting，而是距离函数到颜色的映射：先得到“离圆边多近”的标量，再用非线性增强、渐变色和时间扰动把这个标量做亮。 ### 教学拆解建议 - 标签建议：2D SDF、环形 mask、smoothstep 带宽、动态边缘扰动、渐变着色、HUD 特效。 - 可补充对 smoothstep(a,b,x)-smoothstep(b,c,x) 的图解，说明圆环厚度如何形成。 - 若用于练习，可要求读者添加鼠标控制半径、音频控制宽度或调色板切换。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。 学习说明： 一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。 学习要点： - 这篇是 2D SDF/UI glow 入门：先得到“离圆环边缘多近”的单通道强度，再做颜色、扰动和高亮。 - paintCircle 用两个 smoothstep 相减形成有宽度的 ring mask，比硬圆边更适合 glow。 - variation 用方向点积和时…

**独特亮点**

用 abs(length(uv)-r) 表达圆环，比直接画圆更容易加 glow。；先做单通道强度，再统一调色，便于快速替换视觉风格。；小幅坐标旋转和时间扰动足以避免静态 UI 图标感。；适合作为 HUD、传送门、音频响应圆环等效果的最小模板。

**学习动作**

- 在源码中定位“距离倒数、Glow 与二维发光轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#25 UI noise halo / UI 风格的噪声发光环、#548 Light Circles / 19 行极简日食 halo shader

**边界与注意**

- 结构只有一个圆，耐看度主要依赖调色和动画。
- 没有抗锯齿策略时，高分辨率缩放外的边缘品质可能不稳定。
- 缺少外部输入，若要做交互需要把半径、扰动或色相绑定到鼠标/音频。

### #548 Light Circles / 19 行极简日食 halo shader

- 原站：https://www.shadertoy.com/view/MlyGzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlyGzW-Light_Circles.md)
- 学习位置：01 片元语言与二维构造 / 距离倒数、Glow 与二维发光轮廓
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_minimal_eclipse_halo_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Light Circles 是一个 19 行极简日食 halo shader。它用 distance(normalize(uv), uv) 得到像素到单位圆边缘的距离，再用倒数函数把圆边变成强光环；圆盘内部通过第二个带鼠标偏移的倒数距离项调制，形成 Sun/Moon 式遮挡感。它的学习价值在于展示“发光”可以先从距离函数的奇异值开始理解。

**做法拆解**

### 当前代码阅读 这是 single image pass，无纹理输入。所有效果都来自 mainImage 里的坐标归一化、圆边距离和颜色缩放。 - GLSL 行数：19 - GLSL 字节数：580 - 主要函数名：mainImage - 关键技术：2D radial coordinates、inverse-distance halo、mouse offset、eclipse disk、beginner glow ### 圆边光环 核心表达式是： - light = 0.1 / distance(normalize(uv), uv) normalize(uv) 永远落在单位圆上。distance(normalize(uv), uv) 等价于当前点到单位圆边界的径向距离。越靠近半径 1 的圆，分母越接近 0，亮度越高，于是自然形成一圈强光。 这是一种非常短的 halo 写法：不用 smoothstep 画边，也不用 blur，直接用倒数距离制造发光峰。 ### 黑色圆盘和第二光环 代码只在 length(uv) < 1.0 时乘第二个倒数距离： - light *= 0.1 / distance(normalize(uv-offset), uv-offset) offset 由鼠标和时间的 cos/sin 产生。如果鼠标不动或接近中心，这个第二项会让圆盘内部更暗、边缘更集中；移动鼠标时，它可以制造内部偏移的次级亮环或遮挡变化。 由于最终直接输出 light * light_color，圆盘内部不是显式填黑，而是因为离光环远、亮度低而变暗。 ### 颜色 light_color = vec3(0.9, 0.65,…

**独特亮点**

极简 halo 可从 1 / distanceToEdge 开始，再逐步加 clamp 或 tone mapping。；distance(normalize(uv), uv) 是快速求单位圆边距离的短写法。；鼠标 offset 可以把静态圆盘扩展成可交互遮挡/双圆关系。；这种写法适合教学概念，不需要一开始引入 bloom。

**学习动作**

- 在源码中定位“距离倒数、Glow 与二维发光轮廓”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#25 UI noise halo / UI 风格的噪声发光环、#429 Shiny Circle / 低复杂度的 2D 发光圆环

**边界与注意**

- 亮度没有 clamp，接近边界时可能过曝和 aliasing。
- 没有真实大气散射、色散、镜头 bloom 或曝光控制。
- 圆盘边界完全数学化，缺少太阳表面、月面或云层细节。
