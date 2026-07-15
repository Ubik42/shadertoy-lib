# 2.1 Hash、伪随机与采样序列

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

## 学习定位

### 要掌握的概念

- Hash、伪随机与采样序列
- 理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

### 练习目标

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 已深读，已有二次复查记录（reviewed_visual_and_code_2d_tutorial_collection_quality） | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和… | [doc](../../../01-深读源文档/逐篇分析/Md23DV-GLSL_2D_Tutorials.md) |
| #61 Hash without Sine / 跨平台 hash 函数工具 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_hash_reference_with_cc_sound_quality） | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和… | [doc](../../../01-深读源文档/逐篇分析/4djSRW-Hash_without_Sine.md) |
| #891 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。 | [doc](../../../01-深读源文档/逐篇分析/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| #158 noise distributions / 随机分布教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。 | [doc](../../../01-深读源文档/逐篇分析/4ssXRX-noise_distributions.md) |
| #169 A faster triangle noise / 随机分布可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_triangle_noise_distribution_deep） | 一个随机分布可视化 shader。它对比一次均匀随机、两次平均三角分布、一次采样近似三角分布、三次平均和四次平均五种方法，并在画面底部实时绘制直方图。核心价值是展示“随机噪声的分布”如何影响 dithering 和噪声观感，以及如何用非线… | [doc](../../../01-深读源文档/逐篇分析/4t2SDh-A_faster_triangle_noise.md) |
| #984 Skyline / 程序化 SDF 城市生成器 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0_procedural_city_skyline_quality） | 一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。 | [doc](../../../01-深读源文档/逐篇分析/XtsSWs-Skyline.md) |
| #120 Over the Moon / 纯 2D 月夜冬林 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。 | [doc](../../../01-深读源文档/逐篇分析/4s33zf-Over_the_Moon.md) |
| #523 Fractal Tiling / 六层随机 cell tiling | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。 | [doc](../../../01-深读源文档/逐篇分析/Ml2GWy-Fractal_Tiling.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：3 个。先读 #523 Fractal Tiling / 六层随机 cell tiling、#891 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader、#61 Hash without Sine / 跨平台 hash 函数工具 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 预计算缓存与昂贵查询加速：2 个。先读 #169 A faster triangle noise / 随机分布可视化 shader、#158 noise distributions / 随机分布教学 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- SDF 表面查询与光线步进：2 个。先读 #937 Worms / 程序化 SDF 蠕虫/软管场景、#984 Skyline / 程序化 SDF 城市生成器，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 2D SDF、曲线与覆盖率：2 个。先读 #508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 坐标、时间与直接着色：1 个。先读 #459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

本章学习目标：理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

## 本章技术分布

- Shader 数量：11
- 难度范围：1-4
- 角色结构：教程 4，案例 3，参考 2，核心 2
- 预览能力：完整可预览 11
- 整理质量：初次深读 11，二次复查 11，二次审计候选 7

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 距离场重复、格元实例化与局部坐标 | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| fBM、Ridged 与多频分形信号 | 2 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 鼠标、键盘与交互状态 | 1 |
| 显式图层、插画构图与 NPR 合成 | 1 |
| 字形寻址、位图数据与 Shader 排版 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（3）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 平铺、极坐标、对称与重复图案、fBM、Ridged 与多频分形信号。 本章目标仍然是：理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #523 Fractal Tiling / 六层随机 cell tiling | 1 | 教程 | sqrt(16*x*y*(1-x)*(1-y)) 是便宜的方形 cell 中心窗函数。；先累积颜色，再同步缩小坐标和颜色，可以快速得到多尺度 tiling。；用 iResolut… |
| #891 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 2 | 参考 | 随机函数评估不能只看数值范围，也要可视化低位 bitplane。；8x4 网格展示 32 位输出能快速暴露坏 hash 的结构性条纹。；PCG/xxhash/TEA 等可作为 G… |
| #61 Hash without Sine / 跨平台 hash 函数工具 shader | 2 | 参考 | 对工具 shader，要把函数签名和命名规则写清楚。；避免 sin(dot()) 类 hash 可以减少跨平台差异。；同一套 hash 可用于图像和音频生成。 |

### 预计算缓存与昂贵查询加速（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 预计算缓存、昂贵查询复用与加速层、Dithering、量化与抗色带噪声、fBM、Ridged 与多频分形信号。 本章目标仍然是：理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #169 A faster triangle noise / 随机分布可视化 shader | 2 | 教程 | 多个均匀随机数平均会自然形成更集中分布。；一次随机数也可以通过非线性 remap 改变分布，但要注意 NaN 和范围。；给噪声算法配直方图，比只看纹理更能发现偏差。；Dither… |
| #158 noise distributions / 随机分布教学 shader | 2 | 教程 | 对噪声算法，画直方图比只看纹理更能说明分布差异。；多个独立均匀样本求平均是构造近似高斯噪声的直观方法。；这种条目应归为“随机数/分布/抖动基础”，不是普通灰度纹理。 |

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标、镜面反射、环境贴图与二次射线。 本章目标仍然是：理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #937 Worms / 程序化 SDF 蠕虫/软管场景 | 3 | 核心 | 对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。；返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹… |
| #984 Skyline / 程序化 SDF 城市生成器 | 4 | 案例 | 用整数街区 hash 控制楼体参数，是程序城市的核心。；建筑窗格可以用程序纹理和法线扰动完成，不必建模每扇窗。；同一 SDF 场景可以同时服务实时预览和分块离线高质量渲染。 |

### 2D SDF、曲线与覆盖率（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 预计算缓存、昂贵查询复用与加速层。 本章目标仍然是：理解整数/浮点 Hash、随机种子、维度扩展和分布质量。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader | 1 | 案例 | 无状态粒子可以由 cell hash 每帧重建，适合雪、星点、灰尘、火花等背景效果。；多个 cellSize 层叠能模拟视差和深度，不一定需要真实 3D。；用少量像素噪声叠在背景… |
| #80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader | 1 | 案例 | 视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。；每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。；多层 max 合成能保持高对比度，不会因 a… |

## 案例详解

### #459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集

- 原站：https://www.shadertoy.com/view/Md23DV
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md23DV-GLSL_2D_Tutorials.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：1 / 教程，优先级 99
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_tutorial_collection_quality）
- 技术标签：鼠标、键盘与交互状态、Shaping、阈值、Mask 与图层混合、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. TUTORIAL 是编译期开关；它不是在一帧里运行 29 个页面，而是让预处理器只留下当前章节的一份 mainImage。 2. 默认的第 0 页先把像素坐标换成以屏幕中心为原点、以屏幕高度为单位的坐标，因此宽屏上字母尺寸不会被横向拉伸。 3. 欢迎页同时构造周期圆点坐标、缓慢旋转的字母坐标和斜向条纹坐标；同一像素被放进不同局部坐标系后可生成不同遮罩。 4. character 把一个整数当作 20 位位图，逐位还原 4×5 小方格；三个整数分别编码 G、L、S。 5. 字母遮罩按照固定顺序混色，后写入的遮罩覆盖前面的颜色；圆点遮罩还决定两个 L 字母只在圆点内或圆点外显示。 6. 通道 0 纹理只给欢迎页字母增加颗粒污渍，径向 smoothstep 再压暗画面边缘；它们不参与教程 1 到 25 的基础公式。 7. 选择其他编号重新编译后，入口会换成对应的单概念程序，课程顺序从“像素怎样输出颜色”逐步推进到坐标变换、时间、纹理、输入与随机。 ### 关键算法 **1. 编译期章节选择。** 源码不是运行时 switch，而是 29 组互斥预处理分支： 这保证每次编译只有一个入口，不会为未选择章节付运行成本。代价是切页必须改宏并重新编译，页面之间也不能在同一帧动态切换。 **2. 重复圆点与独立坐标空间。** 伪代码中的 [2] 对应： r 是全局中心坐标，pL 用周期 2c 折回单个格子，再除以 c 得到统一局部尺度。length(pL) 小于约 0.75 时遮罩接近 1，0.75~0.8 是抗锯齿过渡。改变 c 会同时改变圆点间距和尺寸；只改阈值则改变圆点在格子中的…

**独特亮点**

用宏分支把系列教程放在同一文件中，便于对照概念演进。；形状函数返回 mask，再由外层决定颜色，是可组合 2D shader 的基础。；欢迎页的压缩字符编码可以作为 shader 内文字绘制的参考。；每节都用简单画面解释一个概念，非常适合做训练语料的教学标签。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#523 Fractal Tiling / 六层随机 cell tiling、#937 Worms / 程序化 SDF 蠕虫/软管场景、#169 A faster triangle noise / 随机分布可视化 shader、#984 Skyline / 程序化 SDF 城市生成器

**边界与注意**

- 需要改 TUTORIAL 宏重新编译才能切换章节，不是运行时 UI。
- 主要覆盖 2D 基础，不涉及 raymarch、PBR、复杂反馈模拟。
- 代码是教程集合，分类时应标为“教学/基础概念”，而不是按欢迎页视觉分类。

### #61 Hash without Sine / 跨平台 hash 函数工具 shader

- 原站：https://www.shadertoy.com/view/4djSRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/4djSRW-Hash_without_Sine.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：2 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_hash_reference_with_cc_sound_quality）
- 技术标签：本章核心技术
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。

**做法拆解**

### 当前代码阅读 有 Common、Image、Sound。Common 中定义了完整 hash 函数族： - hash11 到 hash44 - 命名规则是输出维度 + 输入维度，例如 hash12 表示 float from vec2。 Image pass 把新 hash 和旧 sine hash 并排可视化。Sound pass 也用 hash 生成音频噪声，说明这些函数不仅用于图像，也可用于程序音频。 作者动机是避免不同 GPU/驱动上 sin() hash 精度差异造成不一致。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试、纹理、Cubemap、视频与外部媒体。难度 2，定位：参考样本。 学习说明： 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。 学习要点： - Hash 是 noise/fBM/粒子抖动/采样 jitter 的底层随机基元，学习顺序应放在连续噪声之前。 - hash[Out][In] 的命名规则很重要：hash12 表示 vec2 到 float，hash33 表示 vec3 到 vec3；读工具库时先读签名。 - 无 sine hash 用 fract、乘法、加法、dot 和 swizzle 混合替代 fract(sin(dot…

**独特亮点**

对工具 shader，要把函数签名和命名规则写清楚。；避免 sin(dot()) 类 hash 可以减少跨平台差异。；同一套 hash 可用于图像和音频生成。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#891 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#937 Worms / 程序化 SDF 蠕虫/软管场景、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

**边界与注意**

- 视觉输出只是验证图，不适合作为艺术效果库条目。
- 需要后续单独评估统计质量和性能，而不只看截图。

### #891 Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader

- 原站：https://www.shadertoy.com/view/XlGcRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlGcRh-Hash_Functions_for_GPU_Rendering.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：2 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。

**做法拆解**

### 当前代码阅读 Common 文件实现和列出大量 GPU hash/RNG：hashwithoutsine*、pcg3d/pcg4d、TEA、xorshift、wang、xxhash 等。当前输出函数可以在这些候选 hash 之间切换；截图显示的是把 hash 的位或颜色直接铺到屏幕上。 Image pass 的 mainImage 把屏幕分成 8x4 区域，bit = uint(8.0*uv.x) + 8u*uint(4.0*uv.y) 用来选择要看的 bitplane。启用 BITPLANE 时输出某一位的 0/1，启用 COLOR 时把三通道 hash 映射成 RGB；GRID 则叠加黑色分隔线。它的价值在于比较 hash 的空间相关性和低位质量。 ### 教学拆解建议 - 教学书中建立“hash/RNG 选择指南”：维度、速度、低位质量、平台支持。 - 和 Hash without Sine、Blue Noise、stochastic sampling 条目交叉引用。 - 前端标签建议补 hash-reference、bitplane-visualization、gpu-rng-foundation。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 2，定位：参考样本。 学习说明： 一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。 …

**独特亮点**

随机函数评估不能只看数值范围，也要可视化低位 bitplane。；8x4 网格展示 32 位输出能快速暴露坏 hash 的结构性条纹。；PCG/xxhash/TEA 等可作为 GPU 端随机种子的候选库。；shader 教程类条目应记录论文/链接来源，方便后续追溯。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#61 Hash without Sine / 跨平台 hash 函数工具 shader、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集

**边界与注意**

- 它是比较/教学工具，不是直接生成某种视觉效果的艺术 shader。
- 具体显示哪个 hash 取决于源码里的返回语句和宏配置。
- 若用于生产，需要结合性能、维度需求和目标平台整型支持再选择函数。

### #158 noise distributions / 随机分布教学 shader

- 原站：https://www.shadertoy.com/view/4ssXRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ssXRX-noise_distributions.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Monte Carlo 方向采样与重要性分布、预计算缓存、昂贵查询复用与加速层、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。

**做法拆解**

### 当前代码阅读 代码先实现 PCG 风格的 pcg2d/pcg3d，再包装成 nrand 均匀随机。n1rand 直接返回一个均匀样本；n2rand 平均两个样本得到三角分布倾向；n4rand、n8rand 平均更多独立样本，按中心极限定理逐步接近高斯形。n4rand_ss 还给出 Box-Muller 风格的替代高斯写法。 histogram 通过多次采样统计每个区间的命中数量，下半区画柱状图。主函数按屏幕横向四栏选择 n1/n2/n4/n8，同一 shader 同时展示纹理观感和统计分布。描述里还提到它和 banding in games 的材料相关，说明用途偏 dithering/noise 设计。 ### 教学拆解建议 - 标签建议：随机分布、PCG hash、uniform noise、近似 Gaussian、直方图、dithering 基础。 - 教学中应强调：这是分布演示，不是 texture noise 或 fBm 云噪声。 - 可加入练习：把平均样本数改成 3/5/16，观察直方图和纹理颗粒变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。 学习要点： - 这篇讲的是随机值的概率分布，不是连续 texture noise…

**独特亮点**

对噪声算法，画直方图比只看纹理更能说明分布差异。；多个独立均匀样本求平均是构造近似高斯噪声的直观方法。；这种条目应归为“随机数/分布/抖动基础”，不是普通灰度纹理。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#523 Fractal Tiling / 六层随机 cell tiling、#80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader、#120 Over the Moon / 纯 2D 月夜冬林 shader、#937 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 统计直方图是有限采样估计，画面会随时间/seed 有轻微变化。

### #169 A faster triangle noise / 随机分布可视化 shader

- 原站：https://www.shadertoy.com/view/4t2SDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t2SDh-A_faster_triangle_noise.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_triangle_noise_distribution_deep）
- 技术标签：Dithering、量化与抗色带噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个随机分布可视化 shader。它对比一次均匀随机、两次平均三角分布、一次采样近似三角分布、三次平均和四次平均五种方法，并在画面底部实时绘制直方图。核心价值是展示“随机噪声的分布”如何影响 dithering 和噪声观感，以及如何用非线性重映射减少 RNG 调用。 在学习地图里，它应作为随机数章节的基础补充：hash 输出是否均匀只是第一步，很多视觉问题还取决于你需要均匀、三角、类高斯还是反向分布。

**做法拆解**

### 当前代码阅读 nrand(n) 是基础 hash：fract(sin(dot(n,vec2(...)))*43758.5453)，输出 [0,1) 均匀随机数。后续函数都建立在它上面： - n1rand：一次随机采样，保持均匀分布。 - n2rand：两次采样平均，形成三角分布。 - n2rand_faster：一次采样通过非线性变换近似三角分布。 - n3rand、n4rand：三次/四次采样平均，进一步向中心集中。 - n4rand_inv：把四次平均后的集中分布再做反向混合，生成不同形态。 最值得看的函数是 n2rand_faster。它先把 nrnd0 映射到 [-1,1]： 这段不是再取一个随机数，而是把均匀随机变量通过非线性函数重映射，使输出更倾向中间值。代码注释提醒 0*rsqrt(0) 会产生 NaN，因此用 max(-1.0, nrnd0) 兜底。它返回的范围原本可到 [-0.5,1.5]，对 dithering 有用；为了直方图显示，又映射回 [0,1]。 histogram 是教学可视化核心。它把当前列的 x 坐标映射到 32 个 bucket，对每个 bucket 采样 1024 次随机数，统计落入区间的比例，并画在底部 1/4 高度区域。这样每种随机函数的概率分布直接被画出来。 mainImage 根据 uv.x 把画面分成五列，分别调用五种随机函数。上方显示随机灰度噪声，下方用 histogram 覆盖成统计图，竖线和横线用于分隔区域。 ### 教学拆解 建议按五步读： 1. 先读 nrand。它是所有分布变体的基础均匀随机。 2. 再读 n2rand。两个均匀随机数平均为什么会…

**独特亮点**

多个均匀随机数平均会自然形成更集中分布。；一次随机数也可以通过非线性 remap 改变分布，但要注意 NaN 和范围。；给噪声算法配直方图，比只看纹理更能发现偏差。；Dithering 有时需要超出 [0,1] 的扰动范围，显示时再映射回去。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#523 Fractal Tiling / 六层随机 cell tiling、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#937 Worms / 程序化 SDF 蠕虫/软管场景、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

**边界与注意**

- 源码未看到明确许可声明，复用时需要做授权过滤。
- histogram 为了可视化每像素循环 1024 次，不应照搬到实时材质路径。
- n2rand_faster 是否更快取决于目标平台的 RNG 和 inversesqrt 成本。

### #984 Skyline / 程序化 SDF 城市生成器

- 原站：https://www.shadertoy.com/view/XtsSWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtsSWs-Skyline.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_procedural_city_skyline_quality）
- 技术标签：镜面反射、环境贴图与二次射线、距离场重复、格元实例化与局部坐标、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。

**做法拆解**

### 当前代码阅读 单 Image pass，但结构很完整。CityBlock 以整数街区坐标 hash 出每栋楼的半径、高度、第二层体块和屋顶细节；DistanceToObject 通过 fract(p.xz) 让城市街区重复，并额外用镜像/重复生成车辆。CalcWindows 给建筑侧面生成窗格、色调、反射 mask 和假法线细节。 渲染是 SDF raymarch。RayTrace 设置相机和天空，命中后按材质索引处理建筑、道路、车辆和环境反射。代码还保留了 non-realtime block renderer，用于高质量截图时分块累积。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。 学习说明： 一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。 学习要点： - 程序城市的核心是把世界坐标拆成街区 ID 和街区局部坐标：ID 用 hash 决定楼体参数，局部坐标负责距离场和材质纹理。 - CityBlock 不只是随机高度，还包含楼体半径、二层体块、屋顶盒/圆柱/穹顶等参数，形成可重复但有差异的天际线。 - 建筑窗格应放在材质阶段处理：用局部 UV 生成窗宽、色调、反射 mask 和 fake normal，避免把每扇窗建成几何。 - 道路、车辆、窗格和远景雾分…

**独特亮点**

用整数街区 hash 控制楼体参数，是程序城市的核心。；建筑窗格可以用程序纹理和法线扰动完成，不必建模每扇窗。；同一 SDF 场景可以同时服务实时预览和分块离线高质量渲染。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#120 Over the Moon / 纯 2D 月夜冬林 shader、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

**边界与注意**

- 城市建筑风格主要是盒体变化，缺少语义化道路系统和街景细节。
- 代码体量大，适合拆成“街区生成/建筑材质/车辆/雾”子主题。
- 远景真实感来自雾化，近距离看会暴露重复模式。

### #120 Over the Moon / 纯 2D 月夜冬林 shader

- 原站：https://www.shadertoy.com/view/4s33zf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s33zf-Over_the_Moon.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：显式图层、插画构图与 NPR 合成、二维 SDF 基元、布尔组合与轮廓、程序地形、LOD 与大尺度景观
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。

**做法拆解**

### 当前代码阅读 单 Image pass，外部有 SoundCloud musicstream 输入但图像逻辑不依赖采样。画面完全由 2D SDF/shape composition 构成。skewbox 用四条 smoothstep 组成倾斜矩形，pine 叠多个 skewbox 画松树树冠和树干，并额外画几段 shadow。 landscape 是层级森林生成器。它用 getheight 的多频 sin 得到地平线高度，再按 x 分段 hash 生成树的位置和高度，在每一层中把地形 silhouette 与松树 alpha 合成。主函数循环 10 层，从远到近逐步改变 dist 和 height，每层颜色按月光和深度混合，形成雪林纵深。 背景由 gradient、moon、moonglow 和 stars 组成。月亮用两个圆相减做缺口，星星用高次 hash 亮点和 twinkle。最后加前景大 silhouettes，把月夜场景压出景深。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 2，定位：核心样本。 学习说明： 一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。 学习要点： - 2D 树可由几层 skewed box 构成，比贴图更轻，也方便按树高、阴影和距离统一调色。 - 多层 landscape 从远到近 alpha 合成，是快速做森林纵深的有效方式；每层只需地形线、h…

**独特亮点**

2D 树可由几层 skewed box 构成，比贴图更轻。；多层 landscape 从远到近 alpha 合成，是快速做森林纵深的有效方式。；月亮缺口可以通过两个圆形 mask 相减完成。；星星用高幂 hash 值能得到稀疏亮点。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#984 Skyline / 程序化 SDF 城市生成器、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集、#158 noise distributions / 随机分布教学 shader

**边界与注意**

- 树和山都是平面剪影，没有真实透视或体积。
- 音乐输入只作为作品附带素材，图像没有音频响应。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用外部音乐，复用需核对两类授权。

### #523 Fractal Tiling / 六层随机 cell tiling

- 原站：https://www.shadertoy.com/view/Ml2GWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ml2GWy-Fractal_Tiling.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，代码很短。pos = 256.0*fragCoord.xy/iResolution.x + iTime 把屏幕映射到像素无关的平铺坐标。循环 6 层，每层取 a=floor(pos) 和 b=fract(pos)，再用 sin(a.x*7 + 31*a.y + 0.01*iTime) 生成 w 作为 cell 颜色和开关。 颜色累积项由三部分相乘：w.xyz 提供随机色，smoothstep(0.45,0.55,w.w) 决定 cell 是否亮，sqrt(16*b.x*b.y*(1-b.x)*(1-b.y)) 生成单元中心高、边缘低的窗函数。每层之后 pos /= 2.0 降低频率、col /= 2.0 衰减高频，最后用非均匀 pow 调整色彩对比。 ### 教学拆解建议 - 标签建议：2D hash、cell tiling、窗函数、多尺度累积、palette shaping、短代码纹理。 - 手册中应把方形窗函数单独画出来，解释为什么边缘自然变暗。 - 权利说明要保留在素材条目中，手册以算法学习和链接引用为主。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。 学习说明： 一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。 学习要点： - sqrt(16*x*…

**独特亮点**

sqrt(16*x*y*(1-x)*(1-y)) 是便宜的方形 cell 中心窗函数。；先累积颜色，再同步缩小坐标和颜色，可以快速得到多尺度 tiling。；用 iResolution.x 而不是 iResolution.y 做尺度，能让横向纹理密度更稳定。；极短 2D shader 适合作为“hash + 多 octave + palette shaping”的教学条目。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#158 noise distributions / 随机分布教学 shader、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#459 GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集

**边界与注意**

- 只有色块纹理，没有几何、光照或交互结构。
- 随机来自简单 sin hash，长时间或大范围下可能出现周期痕迹。
- 原作者版权限制严格，适合作学习分析和链接引用，不适合直接复制到项目中发布。

### #937 Worms / 程序化 SDF 蠕虫/软管场景

- 原站：https://www.shadertoy.com/view/XsjXR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsjXR1-Worms.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标、扭曲、弯曲、位移与非严格距离场、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF raymarch。map 把 xz 平面每 2 个单位重复成 cell，用 hash 为每个 cell 生成相位和速度。每个 cell 内放三根沿 y 方向延伸的 cylinder，它们的 xz 坐标随 y 和时间做 cos/sincos 摆动，半径还叠加高频 sin(200*h.y) 形成环纹。返回值同时带距离、颜色 seed 和纵向参数。 intersect 做 sphere tracing，render 命中后计算 normal、ambient occlusion 和基于 seed 的余弦调色。管子颜色随法线、视线角和纵向条纹变化，另有一条沿管身移动的亮带，让画面像有脉冲沿着 worm 流动。相机固定在近距离俯视，AA 根据硬件性能开关，源码还包含 VR 入口。 ### 教学拆解建议 - 标签建议：受限源码、程序软管、重复 cell、圆柱轴线摆动、纵向参数材质、VR 入口。 - 授权处理：保留文字分析和链接，不纳入可训练语料或模板库。 - 教学中应强调它是 SDF 管线动画，不是真实虫群模拟。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个程序化 SDF 蠕虫/软管场景。shader 在重复 cell 中生成三根随时间扭动的细圆柱，用 hash 控制每格相位与配色，再用 raymarch、AO、法线高光和沿管身移动的亮带形成密集有机管线。 学…

**独特亮点**

对长条有机物，沿 y 方向的 cylinder 加 xz 随 y/time 摆动，比建复杂曲线更便宜。；返回距离的同时返回 seed 和纵向坐标，可把几何命中信息直接用于颜色条纹。；细管密集场景的读图性依赖 AO、法线朝向增亮和雾化衰减。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#984 Skyline / 程序化 SDF 城市生成器、#120 Over the Moon / 纯 2D 月夜冬林 shader、#523 Fractal Tiling / 六层随机 cell tiling、#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

**边界与注意**

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### #80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader

- 原站：https://www.shadertoy.com/view/4dsXzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsXzM-Fovea_detector.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：1 / 案例，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。

**做法拆解**

### 当前代码阅读 单 Image pass，代码很短。field1 把坐标分到格子里，每个格子用 hash 决定一个小偏移和旋转角。局部坐标 r 经过时间旋转后，用两条细矩形条交叉画出一个小十字：一条控制 abs(r.x) 和 abs(r.y)，另一条互换方向，最后取 max。 mainImage 把多个 layer 叠在一起，每层有不同的随机偏移 ds 和颜色 sin(ds.x*5100 + vec3(...))。所有层取 max，而不是 alpha 累加，所以画面像大量彩色旋转十字同时铺满。 ### 教学拆解建议 - 教学书中可开一个“视觉感知与屏幕实验”小节，把它和 anti-aliasing、moire、flicker 类样本联系起来。 - 前端预览页应提示动态观看与 scale/PPI 调整，否则学习者容易误解为装饰图案。 - 标签建议增加 perception-test、fovea、rotating-cross-field。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：案例样本。 学习说明： 一个用于观察中央凹视觉范围的感知实验 shader。它在随机网格里绘制大量随时间旋转的小十字，并叠加多个彩色层；当人眼盯住某一点时，只有视野中心的小范围能清楚分辨旋转，外围会失去方向感。 学习要点： - 视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。 - 每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。 - 多层 max 合成能保持高对比度，不会因 alph…

**独特亮点**

视觉心理实验可以用非常简单的图元，只要运动和密度设计准确。；每个网格 cell 用 hash 控制偏移和相位，可避免重复图案太机械。；多层 max 合成能保持高对比度，不会因 alpha 混合变灰。；十字图元由两个细矩形场组合，适合做方向/旋转辨识测试。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader、#158 noise distributions / 随机分布教学 shader、#523 Fractal Tiling / 六层随机 cell tiling、#937 Worms / 程序化 SDF 蠕虫/软管场景

**边界与注意**

- 截图本身不能展示核心效果，必须动态观看并盯住一点。
- 作品依赖观看距离、屏幕尺寸和全屏模式。
- 它是感知检测工具，不是通用视觉特效。

### #508 Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader

- 原站：https://www.shadertoy.com/view/Mdt3Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdt3Df-Snow_as_shown_in_sweden_.md)
- 学习位置：02 随机信号与程序纹理 / Hash、伪随机与采样序列
- 难度与角色：1 / 案例，优先级 83
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_parallax_snow_particles_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无状态的 2D 多层降雪 shader。它用多组 cell grid 和 hash 在不同尺度上生成雪点，每个 cell 随时间整体下落并带有横向摆动；只有少量随机 cell 被激活成雪粒，雪粒亮度由到随机中心的距离衰减得到。多层不同 cellSize 和速度叠加后，形成近大远小、密度丰富的雪景。 在学习地图里，它适合作为“最小雪粒系统”的案例：不用 buffer，不存粒子，只靠坐标量化、hash 和时间偏移就能生成持续运动的自然小效果。

**做法拆解**

### 当前代码阅读 源码只有一个 mainImage。背景先由两个量构成： - gradient = (1.0 - fragCoord.y / iResolution.x) * 0.4 给画面加入从上到下的蓝色渐变。 - random = fract(sin(dot(fragCoord.xy,...))*43758.5453) 给每个像素一点噪声颗粒。 雪粒来自双层循环： 可以把 k 理解成随机种子层，把 i 理解成尺度层。cellSize = 2.0 + float(i)*3.0 让不同层使用不同网格密度：小 cellSize 的格子大，雪粒更稀更大；大 cellSize 的格子小，雪粒更密更细。 每层的 uv 会随时间向下移动，并带有水平摆动： 这里的 1.0/float(i) 让不同尺度层下落速度不同，形成近远层差异。代码里 i=0 时会出现除以 0 的风险，但在很多 GLSL 实现中实际视觉仍能跑；移植时应从 1 开始或单独处理。 uvStep = ceil(uv*cellSize - vec2(0.5))/cellSize 把连续坐标量化到网格中心。随后用两组 sin-dot hash 为每个 cell 生成随机 x/y 偏移，让雪点不在网格中心。randomMagnitude1/2 又随时间轻微变化，让雪点形状或位置产生抖动。 距离项： 决定当前像素离该雪点中心有多远。omiVal < 0.08 表示只有少量 cell 真正生成雪粒，否则画面会被填满。雪粒亮度 newd 使用 clamp(1.9 - d * ... , 0, 1) 形成从中心向外衰减的 blob，并受随机 x 和 cellSize 影…

**独特亮点**

无状态粒子可以由 cell hash 每帧重建，适合雪、星点、灰尘、火花等背景效果。；多个 cellSize 层叠能模拟视差和深度，不一定需要真实 3D。；用少量像素噪声叠在背景上，可以让空白天空不显得过于干净。；激活概率和距离衰减分开控制，便于独立调节雪量和雪粒大小。

**学习动作**

- 在源码中定位“Hash、伪随机与采样序列”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#937 Worms / 程序化 SDF 蠕虫/软管场景、#523 Fractal Tiling / 六层随机 cell tiling、#80 Fovea detector / 用于观察中央凹视觉范围的感知实验 shader、#984 Skyline / 程序化 SDF 城市生成器

**边界与注意**

- 源码里 1.0/float(i) 在 i=0 时有除零风险，移植时需要修正。
- 作者自己也提到运动和形状还不够真实，雪点偏对称 blob。
- 没有风场、景深、地面遮挡或真实粒子生命周期。
