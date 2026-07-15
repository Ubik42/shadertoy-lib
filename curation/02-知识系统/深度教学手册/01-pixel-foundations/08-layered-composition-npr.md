# 1.8 显式图层、插画构图与 NPR 合成

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

按稳定层序组织背景、主体、描边、阴影和风格化笔触。

## 学习定位

### 要掌握的概念

- 显式图层、插画构图与 NPR 合成
- 按稳定层序组织背景、主体、描边、阴影和风格化笔触。

### 练习目标

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

### 风格化案例分层读法

风格化不是“画面好看”的笼统标签。先判断风格来自哪里：

| 来源 | 代表案例 | 学习重点 |
|---|---|---|
| 2D 分层插画 | #465 Painting with Code Demo、#48 up in the cloud sea、#72 Cyber Fuji 2020 | 有限形状、色块、前中后景、视差和调色板如何组成完整海报。 |
| 纸雕/手工媒介 | #961 Paper-cut Light Box、#974 Noise Holes | 用层级 mask、量化深度、偏移阴影和材质颗粒制造纸张/灯箱感。 |
| NPR 线稿/笔触 | #169 Hand-drawn Sketch、#926 [SH18] Ink Drawing、#45 notebook drawings | 从 3D 或图像中抽取线条、噪声、笔刷、纸面和描边。 |
| 风格化反射材质 | #990 [twitch] Ink & Silver | 不靠真实 BRDF，而用黑墨 sphere field、银色 cage 和多次反射衰减组织黑银对比。 |
| 屏幕/年代风格 | #957 80's raymarching、#333 FixingPixelArt、#884 Gameboy | CRT、扫描线、固定调色板、低分辨率网格和后处理如何统一视觉语言。 |

#990 Ink & Silver 应作为 livecoding 风格化材质读，而不是流体模拟。它的墨滴感来自周期 sphere field 和 `smin`，银色来自 cage 约束与反射循环；重点是风格取舍，不是物理准确。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_papercut_lightbox） | 多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通… | [doc](../../../01-深读源文档/逐篇分析/tsfGW4-Paper-cut_Light_Box.md) |
| #692 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自… | [doc](../../../01-深读源文档/逐篇分析/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| #262 Painting with Code Demo / 纯 2D 程序绘画 demo | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。 | [doc](../../../01-深读源文档/逐篇分析/dtSfzR-Painting_with_Code_Demo.md) |
| #306 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | 一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。 | [doc](../../../01-深读源文档/逐篇分析/ldd3DX-Surfer_Boy.md) |
| #592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。 | [doc](../../../01-深读源文档/逐篇分析/MsSGD1-Hand-drawn_Sketch.md) |
| #635 up in the cloud sea / 分层插画云海 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_layered_cloud_sea_illustration_quality） | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer c… | [doc](../../../01-深读源文档/逐篇分析/Ndc3zl-up_in_the_cloud_sea.md) |
| #281 Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_procedural_painterly_strokes_quality） | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 | [doc](../../../01-深读源文档/逐篇分析/fstyD4-Coastal_Landscape.md) |
| #167 Toon Cloud / 纯 2D 卡通云 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个纯 2D 卡通云 shader。它用正弦曲线和重复圆盘构造云边界，再叠加多层不同速度和颜色的云带，得到平面动画云海。 | [doc](../../../01-深读源文档/逐篇分析/4t23RR-Toon_Cloud.md) |

### 横向比较顺序

- 显式图层、文字与 NPR 合成：7 个。先读 #167 Toon Cloud / 纯 2D 卡通云 shader、#989 notebook drawings / 视频到手绘笔记本风格的后处理 shader、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 随机路径积分与多策略采样：1 个。先读 #692 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- SDF 表面查询与光线步进：1 个。先读 #306 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 2D SDF、曲线与覆盖率：1 个。先读 #802 Paper scroll / 纸片剪贴风 2D 视差插画 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：按稳定层序组织背景、主体、描边、阴影和风格化笔触。

## 本章技术分布

- Shader 数量：10
- 难度范围：2-5
- 角色结构：核心 3，案例 2，封顶 2，教程 2，参考 1
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 10，二次审计候选 8

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| 线段、Bezier、曲线距离与描边 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 波面、海洋、水滴与水面光学 | 1 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 厚度、背光与次表面散射近似 | 1 |
| 环境遮蔽、接触探针与步进派生轮廓 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 显式图层、文字与 NPR 合成（7）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 Shaping、阈值、Mask 与图层混合、波面、海洋、水滴与水面光学、程序地形、LOD 与大尺度景观。 本章目标仍然是：按稳定层序组织背景、主体、描边、阴影和风格化笔触。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #167 Toon Cloud / 纯 2D 卡通云 shader | 2 | 教程 | 圆盘只检查当前/相邻 cell，就能保证平铺云边连续。；多层云按速度和颜色分级，是简单有效的视差动画。；距离场加 smoothstep blur 可以直接控制卡通边缘软硬。；不需… |
| #989 notebook drawings / 视频到手绘笔记本风格的后处理 shader | 3 | 案例 | 多方向梯度采样可以把照片/视频边缘转成笔触。；随机纹理半调能让线条更像纸面墨迹。；单独考虑输入视频宽高比，避免 webcam 被拉伸。；纸张网格可作为最终乘色层，成本很低。 |
| #592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 3 | 核心 | 手绘排线可以从屏幕空间正弦条纹开始，再用光照亮度控制阈值。；raymarch 中检测“接近后远离”的距离变化，可以得到廉价轮廓线。；时间量化加微小坐标抖动，能让静态图形带手绘动画… |
| #281 Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 3 | 核心 | 风格化画面可以直接生成笔触，而不是先渲染再做滤镜。；每个图层独立局部坐标，便于控制笔触方向和密度。；hash 决定笔触偏移/长度/色差，可以避免机械重复。；palette 宏适合… |
| #635 up in the cloud sea / 分层插画云海 shader | 2 | 核心 | 同一 fbm 高度轮廓用多个阈值填色，可以快速得到插画块面。；背景、前景分开时间偏移，能制造云海视差。；简单矩形组合足够画远景桥梁和列车剪影。；多次采样前景层平均，可以得到柔和雾… |
| #262 Painting with Code Demo / 纯 2D 程序绘画 demo | 3 | 教程 | 程序绘画适合按画面层级组织函数，而不是按物理对象组织。；花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。；远近花田用多组 tiling/offset/scale 叠加，比单层… |

## 案例详解

### #698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例

- 原站：https://www.shadertoy.com/view/tsfGW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsfGW4-Paper-cut_Light_Box.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_papercut_lightbox）
- 技术标签：Shaping、阈值、Mask 与图层混合、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass buffer 4，image 1；input buffer 10，texture 2；预览 完整可预览

**为什么读它**

多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通过 ray-parallelogram intersection、alpha 混合和暖色光照得到有视差的纸雕森林。

**做法拆解**

### 当前代码阅读 这是一个多 buffer 的纸雕场景工程。作者说明把原本可放在单 shader 的所有 layer 拆到三个 Buffer B/C/D，是为了在 ANGLE 上更快编译。Buffer A 又单独缓存树形图案，因为树生成函数很慢。 Pass 结构可以这样读： - Buffer A：生成五棵可复用的程序树 mask。它使用非递归 stack 模拟分支生长，Tree、AddBranch、DrawSegment、LineTaper 负责把 trunk/branch 画成灰度图。最后一个像素作为分辨率/重绘哨兵，避免每帧重新生成昂贵树图。 - Buffer B：生成 layer 1-4。每层都是边框、草、地平线和树 mask 的组合，main_c 把多个 layer mask 按 uvec3 打包进 RGBA。 - Buffer C：生成 layer 5-8，继续用树图、草和边框构成更深的剪纸层。 - Buffer D：生成 layer 9-12，包含更远处的草、树、弯月和 blue-noise 细节。它也处理 blue-noise 缺失时的哨兵值。 - Image：搭建 3D 灯箱。ParallelogramIntersect 对盒体侧壁、上下壁、后板和 12 个纸片平面求交；calcColortx 根据 layer index 从 B/C/D 解包对应 mask，把 alpha 和暖色光照混合；calcFinalColor 用一个点光/方向项给相交结果做简单明暗。 数据打包是这个 shader 的工程重点。因为 12 个 layer mask 太多，B/C/D 各把多个 mask 乘以 98 后用 …

**独特亮点**

昂贵但静态的程序图案可以单独放进缓存 buffer，并用哨兵像素控制是否重绘。；多个二值/灰度 layer 可以量化后打包进 RGBA，减少 pass 输入数量。；纸雕、皮影、舞台布景这类效果可以用多张 alpha plane 做真实视差，比单张后处理图更有空间感。；将 layer index 映射到不同 buffer/通道时，最好保留清晰的数据布局注释，否则后期很难维护。；风格化场景不一定需要真实物理光照，暖色渐变、层级 alpha 和少量点光就能表达灯箱质感。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#802 Paper scroll / 纸片剪贴风 2D 视差插画 shader、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#692 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...、#989 notebook drawings / 视频到手绘笔记本风格的后处理 shader

**边界与注意**

- 授权注释包含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；作为学习资料可索引，商业复用需谨慎。
- 几何本质是平面层，不是可绕行的真实树林；侧面视角过大时会暴露 2.5D 结构。
- B/C/D 中有大量近似复制的 layer 函数，适合演示但不适合作为长期维护的工程写法。

### #692 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...

- 原站：https://www.shadertoy.com/view/ts2cWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/ts2cWD-Waterfall_-_Procedural_GFX.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：距离场重复、格元实例化与局部坐标、线段、Bezier、曲线距离与描边、镜面反射、环境贴图与二次射线
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 做渐进采样并自反馈，Image pass 只读取 buffer 并做 value.xyz / value.w 的平均输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，保存累积颜色和 sample count；鼠标点击或分辨率变化会清空累积。 几何是大型 SDF 组合。pathpart、path、waterpath、pathtop 组成反复旋转的水渠；hou1 造近处/远处房屋，wheel 造水车，water 造瀑布和水流，stair、back、fore 补背景和前景结构。map 把这些模块组合成 Escher 式不可能建筑。trace 做 sphere tracing，normal 用 6 次采样近似法线，shadow 做硬阴影。主循环最多 4 次反射 bounce，并用随机扰动、rough reflection、edge mask 和 samp 的噪声笔触函数把结果转成版画线稿。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。 学习说明： 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 s…

**独特亮点**

复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。；不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。；手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。；Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#306 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景、#698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#167 Toon Cloud / 纯 2D 卡通云 shader

**边界与注意**

- 构图与固定相机强绑定，移动相机后不可能几何会露馅。
- SDF 参数大量手调，模块复用成本高。
- 渐进 tile 渲染意味着短时间预览会有噪声和未收敛区域。

### #262 Painting with Code Demo / 纯 2D 程序绘画 demo

- 原站：https://www.shadertoy.com/view/dtSfzR
- 深读：[doc](../../../01-深读源文档/逐篇分析/dtSfzR-Painting_with_Code_Demo.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理用于给天空、山、花和田地添加纸面/噪声质感。代码像演示课件，前半部分定义绘画 primitive：线段、半向量 stroke、茎叶、花瓣、向日葵、云层、山脉和花田。 DrawSunFlower 先画茎和两片叶，再把局部坐标转成极坐标，用 DrawPetals 画两层花瓣，最后用几个半径 smoothstep 混出花盘颜色。DrawSunFlowerField 对横向 UV 做 fract/floor repetition，用 seed 随机偏移和缩放每朵花。mainImage 从 sky gradient 开始，叠加多层云、多层三角波山脉、field base color，再以不同 tiling 和 offset 调用多次 DrawSunFlowerField，形成从远到近的花田密度。 ### 教学拆解建议 - 标签建议：2D 程序绘画、分层插画、极坐标花瓣、重复花田、三角波山脉、噪声纸感。 - 手册中应把它放在 raymarch 之外，作为 shader 绘画路径的完整样本。 - 可与 SDF 2D 图形区分：本条更像 painterly compositing pipeline。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。 学习说明： 一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波…

**独特亮点**

程序绘画适合按画面层级组织函数，而不是按物理对象组织。；花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。；远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。；外部噪声纹理少量混入每一层，可以统一画面质感。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#167 Toon Cloud / 纯 2D 卡通云 shader、#698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#635 up in the cloud sea / 分层插画云海 shader

**边界与注意**

- 构图固定，主要服务演示和插画，不适合自由相机。
- 函数名清晰但参数很多，艺术调参仍然是手工过程。
- 依赖纹理输入提供颗粒感；缺失纹理时画面会更平。

### #306 Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景

- 原站：https://www.shadertoy.com/view/ldd3DX
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldd3DX-Surfer_Boy.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Soft Shadow 与方向可见度步进、线段、Bezier、曲线距离与描边
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 3，texture 3；预览 完整可预览

**为什么读它**

一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。

**做法拆解**

### 当前代码阅读 源码明确说明该作品只能用于教育链接和未改动截图等非常有限用途，且不能用于训练 AI 模型。这里的整理只作为本地个人理解，不进入训练语料。 技术上它是被拆开的多 pass 大型 SDF 插画。Common 放 camera 和基础函数；Buffer A 画背景；Buffer B 对背景做模糊；Buffer C 画男孩主体但不含手和板；Image 画手、指甲、冲浪板并叠到模糊背景上。作者也说明这是“painted to camera”，也就是形体和透视是为当前相机定制的，换视角不成立。 Image pass 中的 map 只处理手、指甲和冲浪板：手由多段 capsule 平滑连接，指甲是 ellipsoid，板是拉长 ellipsoid 并加条纹。shade 根据材质 ID 切换皮肤、板、指甲的漫反射、粗糙度和高光，组合 key/fill/bounce/fresnel/soft shadow/AO。最终从 blurred background 采样底图，再把手板 raymarch 结果覆盖上去。 ### 教学拆解建议 - 保留版权限制说明，前端可给此类条目加“仅学习结构”提示。 - 可单独整理一页“painted to camera 的利弊”。 - 源码跳转重点为 pass 注释、Buffer C map/shade、Image map/shade 和背景 blur。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈…

**独特亮点**

超复杂 SDF 人物可以按遮挡层拆 pass，降低单 pass 编译压力。；“painted to camera” 是写实/角色 shader 的可行捷径：不追求任意视角，只为目标镜头塑形。；角色材质可用少量材质 ID 加专门纹理噪声和多方向光照获得很强完成度。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#692 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...、#698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader

**边界与注意**

- 版权限制极强，不能作为训练数据或可复用素材；这里只记录个人学习理解。
- 结构严重绑定当前镜头，不适合当通用 3D 人物模型使用。

### #592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader

- 原站：https://www.shadertoy.com/view/MsSGD1
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsSGD1-Hand-drawn_Sketch.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Diffuse、Specular、Rim 与经验补光、环境遮蔽、接触探针与步进派生轮廓
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。

**做法拆解**

### 当前代码阅读 单 Image pass。distf 用球、圆角盒、torus、capsule 等 primitive 组合出一个小静物场景。raymarch 除了返回距离和是否命中，还记录了一个 edge 值：当距离场曾经很近又开始变远时，就认为走过了轮廓边缘，后面用来加深线稿。 真正的手绘风格在 getPixel。它先根据法线和光线算一个简化 diffuse，再把 diffuse 转成排线阈值：两组不同方向、不同频率的 sin(p.x * ... + p.y * ...) 被 clamp 后叠加，亮部线条稀疏，暗部线条密集。mainImage 还把时间量化到 16fps，并给屏幕坐标加入三角波和随机偏移，模拟手绘线条的抖动。 ### 教学拆解建议 - 教学书中和 Brush Experiment 3、watercolor、notebook drawings 组成手绘/NPR 章节。 - 可补“raymarch edge signal vs Sobel edge detection”的对照。 - 前端标签建议增加 hatching、NPR-sketch、SDF-edge-detection。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。 学习说明： 一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜…

**独特亮点**

手绘排线可以从屏幕空间正弦条纹开始，再用光照亮度控制阈值。；raymarch 中检测“接近后远离”的距离变化，可以得到廉价轮廓线。；时间量化加微小坐标抖动，能让静态图形带手绘动画质感。；SDF 场景和风格化后处理解耦，换几何也能保留素描风格。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#635 up in the cloud sea / 分层插画云海 shader、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#167 Toon Cloud / 纯 2D 卡通云 shader、#802 Paper scroll / 纸片剪贴风 2D 视差插画 shader

**边界与注意**

- 物体是示范用静物组合，不是自动把任意场景变成素描。
- 阴影逻辑在源码里被关闭，画面主要靠 diffuse 和排线表现明暗。
- 排线是屏幕空间效果，极端视角或缩放下不一定像真实铅笔纹理。

### #635 up in the cloud sea / 分层插画云海 shader

- 原站：https://www.shadertoy.com/view/Ndc3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ndc3zl-up_in_the_cloud_sea.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_layered_cloud_sea_illustration_quality）
- 技术标签：云、烟、雾的多尺度密度场、Buffer 管线、反馈初始化与状态生命周期、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。

**做法拆解**

### 当前代码阅读 Buffer A 负责完整绘制，Image 只是输出。noise、fbm 和 fbm2 生成云层边界；layer(dh,v) 宏把同一条云轮廓按不同高度阈值填成多层颜色，形成插画块面。background 画多组远景云层，颜色从深红到浅橙；foreground 画近景雾云。 主函数先取背景，再用多次时间偏移平均前景，实现一种廉价 motion blur/柔化。随后用 box 画桥、车厢、烟囱和列车元素，最后再叠前景雾。标题里的 parallax 来自背景/前景使用不同 uv、时间和层级偏移，而不是相机穿行。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 2，定位：核心样本。 学习说明： 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 学习要点： - layer(dh,v) 的核心不是体积积分，而是把一条 fbm 高度轮廓按多个阈值切成色块；这非常适合学习“程序插画云”如何用有限色阶替代真实散射。 - background() 里多组云层使用不同 dist、disp、midlevel 和时间偏移，空间感来自层级速度差、遮挡顺序和颜色深浅，而不是相机穿过 3D 云体。 - foreground() 只负责近景雾带，并用多次时间偏移平均做廉价柔化；它展…

**独特亮点**

同一 fbm 高度轮廓用多个阈值填色，可以快速得到插画块面。；背景、前景分开时间偏移，能制造云海视差。；简单矩形组合足够画远景桥梁和列车剪影。；多次采样前景层平均，可以得到柔和雾/运动模糊。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#167 Toon Cloud / 纯 2D 卡通云 shader、#802 Paper scroll / 纸片剪贴风 2D 视差插画 shader

**边界与注意**

- 不是体积云，云层只有 2D 轮廓和分层颜色。
- 列车/桥梁是硬编码图形，不能自由换模型。
- 画面依赖固定横向构图和橙红配色。

### #281 Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader

- 原站：https://www.shadertoy.com/view/fstyD4
- 深读：[doc](../../../01-深读源文档/逐篇分析/fstyD4-Coastal_Landscape.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_painterly_strokes_quality）
- 技术标签：波面、海洋、水滴与水面光学、程序地形、LOD 与大尺度景观
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。它不是后处理滤镜，而是直接用程序笔触绘制整个场景。代码用 IQ 的 cosine palette 宏生成天空和 hue；hash12/hash22/noise 为笔触数量、偏移、方向和颜色提供随机变化；rotate2D 控制太阳周围的环形笔触。 场景按图层写死：先画天空和云，再画水面反光条，接着画草地、树干、树冠。每个区域都把 uv 映射成局部网格，随机决定一排笔触的横向偏移、长度、颜色和抗锯齿 mask。树冠和草叶还有随时间的风摆动。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 学习要点： - 这篇不是油画后处理滤镜，而是从一开始就用短线段、条带和色块直接绘制海岸插画。 - 每个区域都有自己的局部坐标语法：太阳用环形笔触，水面用水平反光条，草地用竖向 blade，树冠用分层横向叶片。 - hash12/hash22/noise 负责笔触偏移、长度、色差和轻微摆动，让规则网格不会显得机械。 - IQ cosine palette 统一天空、海面、草地和树冠的色彩关系，保证大量随机笔触仍然属于同一张画。 - 动画只是让笔触轻微活起来，不是物理风场；学习重点是…

**独特亮点**

风格化画面可以直接生成笔触，而不是先渲染再做滤镜。；每个图层独立局部坐标，便于控制笔触方向和密度。；hash 决定笔触偏移/长度/色差，可以避免机械重复。；palette 宏适合统一整张画的色彩关系。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#167 Toon Cloud / 纯 2D 卡通云 shader、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#635 up in the cloud sea / 分层插画云海 shader

**边界与注意**

- 场景布局高度手工固定，不是通用风格迁移。
- 只有 2D 图层，没有深度和真实光照。
- 换构图需要重新设计各层笔触规则。

### #167 Toon Cloud / 纯 2D 卡通云 shader

- 原站：https://www.shadertoy.com/view/4t23RR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t23RR-Toon_Cloud.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 卡通云 shader。它用正弦曲线和重复圆盘构造云边界，再叠加多层不同速度和颜色的云带，得到平面动画云海。

**做法拆解**

### 当前代码阅读 单 Image pass。Func(pX) 用三组不同频率的 sin 生成每层云的中心曲线；FuncR(pX) 用 sin(mod(40*pX,TAU)) 给每个圆盘一个变化半径。Layer(pQ,pT) 把坐标放大并随时间平移，先用 step(Qt.y,Func(Qt.x)) 得到基础云带，再检查当前、前一个、后一个 cell 的圆盘距离，取最小距离作为这一层云的形状。 主函数循环 J=0..1，步长 0.2，共 6 层。每层根据 J 计算不同速度、垂直偏移和 blur 宽度，用 smoothstep 把距离场转成 alpha，再把 CloudColor 混到白色的层色覆盖到当前颜色上。近处层更白、形状更大，远处层更蓝。 ### 教学拆解建议 - 标签建议：2D toon cloud、正弦云带、重复圆盘、parallax layers、smoothstep 边缘。 - 手册中应画出 Func baseline + neighbor disks -> Layer alpha -> multi-layer color。 - 可与体积云区分：本条是平面图形合成，适合 UI/插画背景。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、云、雾、烟与体积积分。难度 2，定位：教程样本。 学习说明： 一个纯 2D 卡通云 shader。它用正弦曲线和重复圆盘构造云边界，再叠加多层不同速度和颜色的云带，得到平面动画云海。 学习要点： - Func(x) 生成云带基线，FuncR(x) 给重复圆盘…

**独特亮点**

圆盘只检查当前/相邻 cell，就能保证平铺云边连续。；多层云按速度和颜色分级，是简单有效的视差动画。；距离场加 smoothstep blur 可以直接控制卡通边缘软硬。；不需要 noise 也能做稳定、风格化的云。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#635 up in the cloud sea / 分层插画云海 shader、#802 Paper scroll / 纸片剪贴风 2D 视差插画 shader

**边界与注意**

- 这是 2D 图案，没有透视、体积厚度或真实光照。
- 云形由几组正弦控制，长时间观看会暴露周期性。
- 层数和 blur 都是固定调参，适配不同画幅时需重看构图。

### #802 Paper scroll / 纸片剪贴风 2D 视差插画 shader

- 原站：https://www.shadertoy.com/view/WtjGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtjGRc-Paper_scroll.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

Paper scroll 是一个纸片剪贴风 2D 视差插画 shader。ground 用圆/椭圆距离组合草地和山丘，多层 GRND 以不同速度平移形成视差；cloud 和 sdLine 生成云朵、悬挂线、线影和云影；txc 把纸张纹理混入基础颜色。metadata 中的 SoundCloud 只是页面配乐，不驱动画面。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：147 - GLSL 字节数：5878 - 主要函数名：cloud, ground, mainImage, sdLine - bufferReads: 0 - textureSamples: 2 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:musicstream https://soundc…

**独特亮点**

多层 GRND 以不同速度平移即可形成轻量 2D 视差，不必搭 3D 场景。；cloud() 用几个圆和线段就能做出剪纸云、悬挂线、线影和云影。；txc() 将纸张纹理混进基础颜色，是建立 paper cutout 质感的关键。；风格化插画可先分前景/中景/背景图层，再用阴影和颗粒统一材质。；SoundCloud 只是页面配乐；要做音频响应版本需要另行把音量接到图层位移或颜色。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#635 up in the cloud sea / 分层插画云海 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #989 notebook drawings / 视频到手绘笔记本风格的后处理 shader

- 原站：https://www.shadertoy.com/view/XtVGD1
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtVGD1-notebook_drawings.md)
- 学习位置：01 片元语言与二维构造 / 显式图层、插画构图与 NPR 合成
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_video_sketch_filter）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Shaping、阈值、Mask 与图层混合、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认纸张和算法结构。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一个 video 和一个随机纹理。目标是把视频/摄像头画面转成手绘铅笔效果。getCol 按宽高比从视频采样颜色，并把高亮区域压向灰色；getVal 取灰度，getGrad 计算亮度梯度。 主循环有 3 个方向 AngleNum，每个方向采 16 个样本 SampNum。它沿方向及其垂直方向偏移，比较梯度在笔触方向上的投影，把边缘梯度转成线条强度 col；同时用随机纹理 getColHT 做半调/纸面颗粒。最后乘上 karo 网格纸纹和 vignette，形成“视频轮廓被铅笔线扫出来”的效果。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体。难度 3，定位：案例样本。 学习说明： 一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认纸张和算法结构。 学习要点： - 这是 video/webcam 后处理，不是从零生成手绘人物；输入帧的对比度、分辨率和内容决定最终线稿质量。 - getCol 需要先处理输入视频宽高比，否则人物或画面主体会被拉伸，后续梯度方向也会被破坏。 - 多方向梯度采样把亮度边缘投影到几个笔触方向上，能把照片边界转成铅笔/炭笔线条。 - 随机半调和纸张颗粒负责把干净边缘弄脏，让线稿更像落在纸面上的墨迹…

**独特亮点**

多方向梯度采样可以把照片/视频边缘转成笔触。；随机纹理半调能让线条更像纸面墨迹。；单独考虑输入视频宽高比，避免 webcam 被拉伸。；纸张网格可作为最终乘色层，成本很低。

**学习动作**

- 在源码中定位“显式图层、插画构图与 NPR 合成”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#698 Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例、#262 Painting with Code Demo / 纯 2D 程序绘画 demo、#802 Paper scroll / 纸片剪贴风 2D 视差插画 shader、#592 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader

**边界与注意**

- 没有有效视频/摄像头画面时，自动截图几乎没有主体内容；当前工程已有 video texture 支持，需重跑代表帧。
- 效果质量强依赖输入对比度和分辨率。
- 这是后处理风格化，不会理解画面语义。
