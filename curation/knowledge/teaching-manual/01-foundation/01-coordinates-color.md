# 1.1 坐标系统、时间驱动与调色

[返回教学手册目录](../README.md)

所属阶段：基础语言：坐标、形状、随机与读代码

掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

## 学习定位

### 要掌握的概念

- fragCoord
- iResolution
- UV 归一化
- 时间动画
- palette
- gamma

### 练习目标

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 坐标与调色分层读法

基础章节的目标不是背公式，而是建立“片元坐标 -> 形状/时间 -> 颜色”的最短闭环：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 第一张 shader | #9 Shader Art Coding Introduction、#34 GLSL 2D Tutorials | 归一化坐标、中心化坐标、aspect 修正、时间驱动和颜色输出的最小路径。 |
| 调色函数 | #43 Palettes、#369 Smooth HSV | 余弦调色、HSV/RGB 转换、色相连续性和为什么色板是 shader 风格的骨架。 |
| 颜色混合 | #223 Will it blend | 线性空间、感知空间、普通 mix 和不同插值曲线对画面质感的影响。 |
| 坐标投影 | #951 Sphere mappings、#165 Total Noob | 极坐标、球面映射、屏幕到局部域的变换，以及坐标畸变如何变成图案语言。 |
| 发光渐变 | #233 glow shader test 2、#938 Glossy Gradients | 径向距离、迭代余弦、指数衰减和颜色累积如何形成最小 VFX。 |

建议先让 #9 跑出可控的 uv/time/color，再用 #43 单独练调色板。#951 不应当只当“贴图技巧”，它是理解从屏幕空间进入物体参数空间的早期桥梁。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #9 Shader Art Coding Introduction / shader art 入门型发光图案 | 已深读，已有二次复查记录（reviewed_visual_and_code_shader_art_intro_quality） | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 | [doc](../../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| #34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 已深读，已有二次复查记录（reviewed_visual_and_code_2d_tutorial_collection_quality） | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和… | [doc](../../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| #43 Palettes / 余弦调色板公式演示 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_cosine_palette_reference_quality） | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 | [doc](../../../deep-generated/shaders/ll2GD3-Palettes.md) |
| #223 Will it blend / 颜色插值方式对比 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。 | [doc](../../../deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| #165 [SIG2014] - Total Noob / 极坐标入门 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_beginner_polar_hue_ring_quality） | 一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。 | [doc](../../../deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| #369 Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。 | [doc](../../../deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| #951 Sphere mappings / 球面 UV/投影方案对比 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sphere_uv_projection_study_deep） | 一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球… | [doc](../../../deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| #233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。 | [doc](../../../deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |

### 横向比较顺序

- 2D 形状函数、mask 与抗锯齿：3 个。先读 #9 Shader Art Coding Introduction / shader art 入门型发光图案、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#165 [SIG2014] - Total Noob / 极坐标入门 shader，比较局部坐标、距离函数、填充/描边、`fwidth` 或解析过滤，以及图案如何扩展成动画或材质。
- Shader 内应用、小游戏、GUI 与文字系统：3 个。先读 #223 Will it blend / 颜色插值方式对比 shader、#369 Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示、#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 性能、压缩表达、Code Golf 与 Demoscene 技巧：1 个。先读 #43 Palettes / 余弦调色板公式演示 shader，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。
- 相机射线与解析几何求交：1 个。先读 #951 Sphere mappings / 球面 UV/投影方案对比 shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- Bloom、景深、运动模糊、色调映射与风格化后期：1 个。先读 #938 Glossy Gradients / 极简迭代余弦渐变 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

本章学习目标：掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

## 本章技术分布

- Shader 数量：9
- 难度范围：1-2
- 角色结构：教程 7，案例 1，参考 1
- 预览能力：完整可预览 9
- 整理质量：初次深读 9，二次复查 9，二次审计候选 3

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 9 |
| 技术实现/几何生成/SDF_Raymarching | 6 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 5 |
| 技术实现/音视频与输入/鼠标 | 4 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 4 |
| 技术实现/后处理/Bloom_Glow | 3 |
| 技术实现/几何生成/曲线_线段距离 | 3 |
| 技术实现/状态与模拟/反馈 Buffer | 3 |
| 技术实现/程序信号/分形_空间折叠 | 2 |
| 技术实现/后处理/抗锯齿 | 2 |
| 技术实现/渲染与材质/法线_阴影_AO | 2 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D 形状函数、mask 与抗锯齿（3）

合并读法：这一组从局部坐标和距离函数开始读，再看填充、描边、导数抗锯齿和图案重复如何让二维形状成为稳定工具。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #9 Shader Art Coding Introduction / shader art 入门型发光图案 | 1 | 教程 | 入门教学应优先选择可解释的 2D 坐标变换。；palette 是生成丰富颜色变化的关键小工具。；先做距离线条，再用倒数/指数增强亮度，可快速得到 glow。 |
| #34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 1 | 教程 | 用宏分支把系列教程放在同一文件中，便于对照概念演进。；形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。；欢迎页的压缩字符编码可以作为 shader… |
| #165 [SIG2014] - Total Noob / 极坐标入门 shader | 1 | 教程 | atan + length 是做环形 UI、雷达、色相环的基本模板。；角度归一化后再 mod，可以做沿圆周循环的颜色带。；简单的 1/r 型衰减就能得到可用的光束感。；入门 sh… |

### Shader 内应用、小游戏、GUI 与文字系统（3）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/音视频与输入/鼠标、技术实现/运行能力/依赖键盘_鼠标交互。 本章目标仍然是：掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #223 Will it blend / 颜色插值方式对比 shader | 2 | 参考 | 色彩工具 shader 应同时提供可视化比较，而不只给函数。；Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。；在 RGB 空间做混合后再补偿饱和度，是比完整感知色… |
| #369 Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 1 | 教程 | 对 HSV 彩虹渐变，标准转换可能出现导数不连续；对 RGB 分量做 cubic smoothing 能改善视觉过渡。；颜色函数演示可以直接把屏幕坐标映射为色彩参数，最清楚。；这… |
| #233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 2 | 教程 | 极坐标映射可以快速把 2D 噪声变成环形边缘效果。；两套不同相位的噪声图案混合，能避免 glow 看起来太静态。；颜色 ramp 比直接乘单色更容易做出电浆感。；鼠标调节参数适合… |

## 案例详解

### #9 Shader Art Coding Introduction / shader art 入门型发光图案

- 原站：https://www.shadertoy.com/view/mtyGWy
- 深读：[doc](../../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 教程，优先级 99
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_art_intro_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Bloom_Glow、分形_空间折叠、法线_阴影_AO、可完整预览、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。

**做法拆解**

单 Image pass，无外部输入。代码非常短，重点是教学： - 把屏幕坐标归一化。 - 用循环制造多层重复结构。 - 用 sin/length/fract 类操作形成线条距离。 - palette 函数产生随时间或距离变化的颜色。 - 最终用亮度叠加形成发光线稿。 它不是复杂分形，而是用简单数学重复构成漂亮图案。

**独特亮点**

入门教学应优先选择可解释的 2D 坐标变换。；palette 是生成丰富颜色变化的关键小工具。；先做距离线条，再用倒数/指数增强亮度，可快速得到 glow。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#165 [SIG2014] - Total Noob / 极坐标入门 shader、#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#951 Sphere mappings / 球面 UV/投影方案对比 shader

**边界与注意**

- 技术范围集中在 2D shader art，不涉及场景、材质或多 pass。
- 视觉很依赖参数调味，换比例后构图会明显变化。

### #34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集

- 原站：https://www.shadertoy.com/view/Md23DV
- 深读：[doc](../../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 教程，优先级 99
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_tutorial_collection_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、纹理采样、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

**做法拆解**

单 Image pass，三张 texture 输入只在后面的纹理教程中使用。文件顶部用 #define TUTORIAL 0 控制编译哪一节，随后用大量 #if TUTORIAL == n 分支定义 1 到 28 节。教程内容覆盖： - 空屏、纯色、vec4/RGB、fragCoord 和 iResolution。 - 坐标归一化、居中坐标、宽高比修正、网格和线。 - disk、rectangle、函数封装、step、clamp、smoothstep、mix。 - 抗锯齿、函数绘制、颜色加减、旋转/缩放/连续变换。 - 时间动画、plasma、texture、mouse input、hash/randomness。 欢迎页本身也值得看：它用 character 函数把压缩数字编码成像素字体，再叠加纹理噪声和轻微扰动，说明“教程页”也在示范 shader 里如何画文字/图形。

**独特亮点**

用宏分支把系列教程放在同一文件中，便于对照概念演进。；形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。；欢迎页的压缩字符编码可以作为 shader 内文字绘制的参考。；每节都用简单画面解释一个概念，非常适合做训练语料的教学标签。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#165 [SIG2014] - Total Noob / 极坐标入门 shader、#951 Sphere mappings / 球面 UV/投影方案对比 shader、#9 Shader Art Coding Introduction / shader art 入门型发光图案

**边界与注意**

- 需要改 TUTORIAL 宏重新编译才能切换章节，不是运行时 UI。
- 主要覆盖 2D 基础，不涉及 raymarch、PBR、复杂反馈模拟。
- 代码是教程集合，分类时应标为“教学/基础概念”，而不是按欢迎页视觉分类。

### #43 Palettes / 余弦调色板公式演示 shader

- 原站：https://www.shadertoy.com/view/ll2GD3
- 深读：[doc](../../../deep-generated/shaders/ll2GD3-Palettes.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_cosine_palette_reference_quality）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、曲线_线段距离、SDF_Raymarching、分形_空间折叠、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。

**做法拆解**

单 Image pass，无输入，MIT 许可注释。核心只有一个 pal(t,a,b,c,d)： a + b*cos(6.28318*(c*t+d)) 其中 a 是中心色，b 是振幅，c 是频率，d 是相位。mainImage 根据 p.y 落在哪个七分之一高度，选择不同参数组；p.x 加上 0.01*iTime 产生横向动画。最后用 fract(p.y*7.0) 做每条带的暗边和中部鼓起感。

**独特亮点**

余弦 palette 比手工插值多段颜色更短、更连续。；相位 d 控制 RGB 之间错位，是产生丰富色相的关键。；频率 c 不必相同，可以让某些通道更快循环。；适合驱动分形、距离场、粒子和任何标量到颜色的映射。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#9 Shader Art Coding Introduction / shader art 入门型发光图案、#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#165 [SIG2014] - Total Noob / 极坐标入门 shader

**边界与注意**

- 它是工具/公式展示，不提供几何或场景。
- 参数需要审美调试，不是自动配色算法。
- 只能表达周期性渐变，不能直接表示离散品牌色或语义颜色。

### #223 Will it blend / 颜色插值方式对比 shader

- 原站：https://www.shadertoy.com/view/lsdGzN
- 深读：[doc](../../../deep-generated/shaders/lsdGzN-Will_it_blend.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：2 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、鼠标、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。

**做法拆解**

作者实现了多套颜色空间转换和混合：sRGB 处理、RGB 到 XYZ/Lab/Lch、Lch 回 RGB、HSV 互转、HSV hue 环绕插值，以及一个自定义 iLerp。说明中明确比较 RGB lerp、HSV blending、CIE Lch 和 custom blending。 关键在 iLerp：它先做普通 RGB 混合，再估计理想饱和度与当前混合饱和度的差异，沿远离 RGB 立方体灰轴的方向修正颜色，避免普通 RGB 插值在中点变脏、变灰。场景中的圆柱和渐变条就是把这些插值结果并排展示出来。

**独特亮点**

色彩工具 shader 应同时提供可视化比较，而不只给函数。；Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。；在 RGB 空间做混合后再补偿饱和度，是比完整感知色彩空间更便宜的折中。；用鼠标改变端点颜色，能快速暴露插值算法的弱点。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#369 Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示、#938 Glossy Gradients / 极简迭代余弦渐变 shader、#9 Shader Art Coding Introduction / shader art 入门型发光图案

**边界与注意**

- 这是教学/比较型 shader，画面本身不是最终作品。
- CIE Lch 转换代码较长，移植到性能敏感 shader 时要考虑成本。
- 自定义混合是经验修正，不等同于严格感知一致的色彩模型。

### #165 [SIG2014] - Total Noob / 极坐标入门 shader

- 原站：https://www.shadertoy.com/view/XdlSDs
- 深读：[doc](../../../deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_beginner_polar_hue_ring_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、抗锯齿、Bloom_Glow、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。

**做法拆解**

单 Image pass，只有几十行。像素坐标先转成中心化坐标 p，再用 atan 和 length 转成极坐标。uv.x 表示角度，uv.y 表示半径；颜色通过 xCol = mod((uv.x - iTime/3.0)*3.0, 3.0) 在 RGB 三段之间循环插值。 光环不是 SDF 圆环，而是一个按半径反比衰减的 beam：beamWidth 里有 1 / (30 * uv.y)，因此靠近目标环附近更亮；再乘以角向变化的颜色，得到彩色环形光束。

**独特亮点**

atan + length 是做环形 UI、雷达、色相环的基本模板。；角度归一化后再 mod，可以做沿圆周循环的颜色带。；简单的 1/r 型衰减就能得到可用的光束感。；入门 shader 可以保留清晰变量名，便于教学和二次修改。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#9 Shader Art Coding Introduction / shader art 入门型发光图案、#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#951 Sphere mappings / 球面 UV/投影方案对比 shader

**边界与注意**

- 没有抗锯齿、物理光照或复杂形体。
- 视觉深度有限，更适合作为教程/入门案例。
- beamWidth 对半径接近零较敏感，中心区域主要靠画面构图规避。

### #369 Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示

- 原站：https://www.shadertoy.com/view/MsS3Wc
- 深读：[doc](../../../deep-generated/shaders/MsS3Wc-Smooth_HSV.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。

**做法拆解**

这个 shader 使用 MIT License。它对比两种 HSV 到 RGB 的转换：hsv2rgb 是标准的分段线性形式，RGB 分量在 hue 线性插值时存在 C1 不连续；hsv2rgb_smooth 在 clamp 后对 rgb 做 rgb*rgb*(3.0-2.0*rgb) cubic smoothing，让 RGB 曲线在分段连接处变得更平滑。 主函数把屏幕 x 当 hue，y 当 value，saturation 固定为 1。sin(2.0*iTime) 通过 smoothstep 控制标准转换与平滑转换之间来回混合，所以动画中可以观察两种转换在彩虹带上的差异。

**独特亮点**

对 HSV 彩虹渐变，标准转换可能出现导数不连续；对 RGB 分量做 cubic smoothing 能改善视觉过渡。；颜色函数演示可以直接把屏幕坐标映射为色彩参数，最清楚。；这种小函数很适合进入工具库，给 palette 和 UI 色带复用。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#165 [SIG2014] - Total Noob / 极坐标入门 shader、#223 Will it blend / 颜色插值方式对比 shader、#938 Glossy Gradients / 极简迭代余弦渐变 shader

**边界与注意**

- 平滑版会偏离标准 HSV/HSL 定义，适合视觉用途，不适合作严格颜色学转换。
- MIT 允许复用，但需要保留版权与许可声明。

### #951 Sphere mappings / 球面 UV/投影方案对比 shader

- 原站：https://www.shadertoy.com/view/4sjXW1
- 深读：[doc](../../../deep-generated/shaders/4sjXW1-Sphere_mappings.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sphere_uv_projection_study_deep）
- 技术标签：相机射线与解析几何求交、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Cubemap、鼠标、反射_折射_Fresnel、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球面与背景方向上。不同颜色和网格变形直接展示了各投影的 seam、极区压缩和面切换问题。 在学习地图里，它是“坐标映射本身就是技术点”的案例。它不靠材质和光照取胜，而是帮助学习者比较不同投影坐标如何改变同一张二维纹理。

**做法拆解**

tex(vec2 p) 是所有映射方式共用的程序网格： 它在二维坐标里生成高频网格线。把同一个 tex 套到不同投影坐标上，就能清楚看到该投影在球面上的拉伸和接缝。 cubeproj 是 cubemap 风格投影。它分别计算 x、y、z 三个方向的面投影： 然后根据 abs(p) 最大的轴选择一个面。它计算便宜、局部变形相对可控，但面与面之间会有明显接缝。代码还用轴向颜色给不同 face 上色，帮助观察 cubemap 分区。 tpl 是 triplanar projection。它采样 p.yz、p.zx、p.xy 三个平面，然后按坐标方向权重混合。这里的权重使用： 这不是严格球面 UV，而是三平面投影混合。它可以减轻单一面投影的硬切换，但混合区域会出现纹理叠加和方向模糊。 healpix 是更专门的球面分区投影。代码根据 atan(p.z,p.x) 得到环向角度，用 abs(p.y) 判断纬度区域，并在赤道和极区使用不同映射公式。它的目标是减少某些球面采样问题，适合研究等面积或天文图像分区，但实现和理解成本高于 cubemap。 sphproj 是最直观的经纬球面坐标： 它非常容易写，也很适合很多简单球体贴图；但极点附近会严重压缩，经线 seam 也不可避免。缩略图里网格在球面某些区域的挤压正是这种问题。 主函数用 iSphere 做单位球求交。如果射线没打到球，就用 rd 作为方向显示背景投影；如果打到球，就用命中点 pos 显示球面投影。sel = mod(floor(time*0.3),4.) 让四种模式随时间轮换。

**独特亮点**

用程序网格可视化 UV，是检查投影变形和 seam 的最快方法。；Cubemap 投影便宜且局部变形可控，适合环境方向查找。；Triplanar 混合适合无 UV 表面，但不是严格球面贴图。；经纬映射最简单，但极点和 seam 需要单独处理。；同一 shader 内循环切换多种映射，非常适合做技术教学和视觉调试。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#9 Shader Art Coding Introduction / shader art 入门型发光图案、#165 [SIG2014] - Total Noob / 极坐标入门 shader、#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

**边界与注意**

- 这是投影学习 demo，不是完整贴图系统；没有过滤、mip seam 修正或边界 padding。
- HEALPix 实现用于展示思路，实际工程要根据数据格式和采样需求重写。
- Triplanar 权重写法偏演示，生产材质通常需要更平滑和可控的 blend power。

### #233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader

- 原站：https://www.shadertoy.com/view/4dSfDK
- 深读：[doc](../../../deep-generated/shaders/4dSfDK-glow_shader_test_2.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：2 / 教程，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、Bloom_Glow、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。

**做法拆解**

polarMap 把屏幕 uv 转成以中心为轴的极坐标，并用鼠标控制内径/强度。fire 和 shade 用多层噪声扰动产生火焰状梯度，ramp/color 将标量梯度映射成紫、蓝、白的高亮色。 mainImage 生成两套不同 shift 的极坐标图案，再按 ff 混合，得到环形 glow 的流动纹理。它没有真实 SDF 物体，只是把极坐标噪声当成边缘发光测试。

**独特亮点**

极坐标映射可以快速把 2D 噪声变成环形边缘效果。；两套不同相位的噪声图案混合，能避免 glow 看起来太静态。；颜色 ramp 比直接乘单色更容易做出电浆感。；鼠标调节参数适合这类视觉实验。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#9 Shader Art Coding Introduction / shader art 入门型发光图案、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#165 [SIG2014] - Total Noob / 极坐标入门 shader、#938 Glossy Gradients / 极简迭代余弦渐变 shader

**边界与注意**

- 这是测试 shader，不包含真实几何或对象选择逻辑。
- 中心结构很简单，复用时通常要叠到具体物体轮廓上。
- 未在源码中看到明确许可声明。

### #938 Glossy Gradients / 极简迭代余弦渐变 shader

- 原站：https://www.shadertoy.com/view/lX2GDR
- 深读：[doc](../../../deep-generated/shaders/lX2GDR-Glossy_Gradients.md)
- 学习位置：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_iterative_cosine_glossy_gradient_deep）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO、PBR_BRDF、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简迭代余弦渐变 shader。它用两个标量 a 和 d 在 8 次循环中互相反馈，把屏幕坐标转成弯曲的参数场；随后用两层 cosine 把参数场映射为柔和、高亮、带虹彩边缘的 glossy gradient。视觉像液态玻璃或珍珠膜，但完全由数学渐变生成。 在学习地图里，它是“少量公式如何做高级背景质感”的案例。它不教物理材质，而教如何用反馈坐标和余弦调色制造光泽错觉。

**做法拆解**

坐标归一化使用较短屏幕边： 这样图案在不同宽高比下保持相对一致的尺度。接着定义两个会互相影响的标量： 主循环 8 次： a 依赖前一轮的 d、自身和 uv.x；d 又依赖 uv.y、循环编号和新的 a。这不是普通分层噪声，而是一个很轻的反馈系统。不同像素因为 uv 不同，会在 8 次迭代后得到不同的 a/d，从而形成弯曲大区域和细长边界。 循环后 d += iTime * 0.5 把前面初始化的时间偏移抵消一部分，让图案随时间缓慢变化而不只是整体平移。 颜色第一步构造三通道： GLSL 的 vec3(vec2,float) 会把前两个通道来自 cos(uv*vec2(d,a))，第三通道来自 cos(a+d)。因此 R/G 与屏幕坐标相关，B 与迭代状态总和相关。 第二步再套一层 cosine： 这个嵌套余弦让颜色从线性渐变变成亮暗起伏的波带。因为 cos 输出天然平滑，过渡区域会有柔和高光；多个通道相位不同，就形成青粉紫的虹彩效果。最终没有 gamma、tone map 或 clamp 手动处理，直接输出。

**独特亮点**

两个标量互相反馈，比单纯 sin(uv.x) 更容易产生有机曲线。；嵌套 cosine 可以快速制造柔和高光和色带。；用 vec3(vec2,float) 组织颜色时，可以让不同通道来自不同空间参数。；极简渐变适合 UI 背景、过场、液态玻璃质感和抽象动效。；这种 shader 可作为调色实验起点，再叠加噪声、mask 或后处理。

**学习动作**

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

**对照阅读**

#233 glow shader test 2 / 极坐标噪声驱动的发光环测试 shader、#9 Shader Art Coding Introduction / shader art 入门型发光图案、#34 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#165 [SIG2014] - Total Noob / 极坐标入门 shader

**边界与注意**

- 参数语义不直观，属于经验式公式，精确美术控制较弱。
- 没有真实法线、反射或 Fresnel，不能当作物理 glossy 材质。
- 未做显式色彩管理和动态范围控制，接入复杂渲染管线时要重新校准。
