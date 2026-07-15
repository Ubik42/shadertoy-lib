# 8.10 CRT、Glitch、像素化与显示设备模拟

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。

## 学习定位

### 要掌握的概念

- CRT、Glitch、像素化与显示设备模拟
- 用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。

### 练习目标

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。 | [doc](../../../01-深读源文档/逐篇分析/XsjSzR-FixingPixelArt.md) |
| #316 VCR distortion / 单 pass 老录像带劣化滤镜 | 已深读，建议二次审计（reviewed_visual_and_code_vcr_video_cc_by_nc_sa_4） | VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。 | [doc](../../../01-深读源文档/逐篇分析/ldjGzV-VCR_distortion.md) |
| #709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader | 已深读，建议二次审计（reviewed_visual_and_code_3d_to_pixel_art_crt_deep） | Pixel Art Aesthetics 是一个把 3D 解析几何转译成手绘像素艺术的多 pass shader。Buffer A 只负责求交并输出材质、亮度、抖动和高光数据；Buffer B 根据邻域和调色板规则生成像素描边、离散明暗和… | [doc](../../../01-深读源文档/逐篇分析/tt3yR2-Pixel_Art_Aesthetics.md) |
| #977 Video Glitch / 经典视频故障后处理 shader | 已深读，建议二次审计（reviewed_visual_and_code_video_glitch_rgb_shift_deep） | Video Glitch 是一个经典视频故障后处理 shader。它读取 video 输入，用按扫描线变化的 simplex noise 生成横向位移，再叠加随机行干扰、水平扫描线和红绿蓝通道错位。它的学习价值在于把 glitch 拆成可… | [doc](../../../01-深读源文档/逐篇分析/XtK3W3-Video_Glitch.md) |
| #999 Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Balatro 风格的程序化旋涡背景。它先像素化屏幕坐标，再用半径相关角度扭曲和多次正弦域变形制造流动感，最后按变形后半径混合红蓝黑三色。 | [doc](../../../01-深读源文档/逐篇分析/XXtBRr-Balatro_Background_Shaders.md) |
| #461 mpeg artifacts / 视频故障后处理 shader | 已深读，已有二次复查记录（reviewed_code_local_preview_issue） | 一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。 | [doc](../../../01-深读源文档/逐篇分析/Md2GDw-mpeg_artifacts.md) |
| #76 The Inversion Machine / 带程序化声音的空间反演机器 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个带程序化声音的空间反演机器 shader。它用 p/dot(p,p) 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。 | [doc](../../../01-深读源文档/逐篇分析/4dsGD7-The_Inversion_Machine.md) |
| #969 Generators / 抽象科幻发生器场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_fractal_machine_space_analytic_sphere_quality） | 一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。 | [doc](../../../01-深读源文档/逐篇分析/Xtf3Rn-Generators.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：5 个。先读 #461 mpeg artifacts / 视频故障后处理 shader、#977 Video Glitch / 经典视频故障后处理 shader、#316 VCR distortion / 单 pass 老录像带劣化滤镜，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 显式图层、文字与 NPR 合成：2 个。先读 #999 Balatro Background Shaders / Balatro 风格的程序化旋涡背景、#709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 空间折叠与分形距离估计：1 个。先读 #969 Generators / 抽象科幻发生器场景，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- SDF 表面查询与光线步进：1 个。先读 #76 The Inversion Machine / 带程序化声音的空间反演机器 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #316 VCR distortion / 单 pass 老录像带劣化滤镜 | 已深读，建议二次审计（reviewed_visual_and_code_vcr_video_cc_by_nc_sa_4） | VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。 | [doc](../../../01-深读源文档/逐篇分析/ldjGzV-VCR_distortion.md) |
| #709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader | 已深读，建议二次审计（reviewed_visual_and_code_3d_to_pixel_art_crt_deep） | Pixel Art Aesthetics 是一个把 3D 解析几何转译成手绘像素艺术的多 pass shader。Buffer A 只负责求交并输出材质、亮度、抖动和高光数据；Buffer B 根据邻域和调色板规则生成像素描边、离散明暗和… | [doc](../../../01-深读源文档/逐篇分析/tt3yR2-Pixel_Art_Aesthetics.md) |
| #977 Video Glitch / 经典视频故障后处理 shader | 已深读，建议二次审计（reviewed_visual_and_code_video_glitch_rgb_shift_deep） | Video Glitch 是一个经典视频故障后处理 shader。它读取 video 输入，用按扫描线变化的 simplex noise 生成横向位移，再叠加随机行干扰、水平扫描线和红绿蓝通道错位。它的学习价值在于把 glitch 拆成可… | [doc](../../../01-深读源文档/逐篇分析/XtK3W3-Video_Glitch.md) |

本章学习目标：用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。

## 本章技术分布

- Shader 数量：9
- 难度范围：2-4
- 角色结构：核心 6，案例 1，参考 1，进阶 1
- 预览能力：完整可预览 9
- 整理质量：初次深读 9，二次复查 6，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 闪电、极光、霓虹与发光能量线 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 卷积、模糊、Bloom 与邻域核 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 梯度导向滤镜、轮廓扩散与图像 NPR | 1 |
| 线段、Bezier、曲线距离与描边 | 1 |
| Mandelbox、Mandelbulb 与分形距离估计 | 1 |
| Sound Pass、振荡器与程序编曲 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（5）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 Shaping、阈值、Mask 与图层混合、卷积、模糊、Bloom 与邻域核、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #461 mpeg artifacts / 视频故障后处理 shader | 2 | 核心 | 压缩伪影适合以编码块为单位做随机，而不是对每个像素独立随机。；RGB 通道采用不同 uv 偏移，可以低成本制造色散和画面撕裂。；多个时间阈值叠加能让故障“偶发”，比持续噪声更像真… |
| #977 Video Glitch / 经典视频故障后处理 shader | 3 | 核心 | 故障位移按 uv.y 组织，比全屏二维噪声更像视频信号问题。；对噪声平方可以让弱扰动保持稳定、强扰动更突出。；RGB shift 不一定要偏移所有通道，保留红通道能让人脸仍然可读… |
| #316 VCR distortion / 单 pass 老录像带劣化滤镜 | 3 | 核心 | 用低频时间 window 控制局部水平偏移，可以模拟磁带拉扯。；垂直坐标取 mod() 后整体跳动，能快速做 VCR 同步丢失感。；噪声条、雪花和扫描线分开叠加，调参时更直观。；… |
| #936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 3 | 参考 | 像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。；CRT 效果核心组件是 scanline 权重、horizontal filter、scr… |
| #995 Glitch transform / 物体驱动的 glitch 变形 shader | 3 | 核心 | glitch 不必全屏均匀应用，可以通过二次 raymarch 做对象遮罩。；多面体 SDF 之间的纵向 blend 能产生“从一端开始变形”的过渡。；位置交换、时间冻结和颜色条… |

### 显式图层、文字与 NPR 合成（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边。 本章目标仍然是：用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #999 Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 2 | 核心 | 像素化坐标应在所有扭曲之前做，这样后续流动也保留统一颗粒感。；UI/游戏背景可把主色、对比度、速度集中成宏，方便做主题变体。；用变形后长度做颜色分段，比直接噪声调色更容易保持品牌… |
| #709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader | 4 | 核心 | 风格化 pipeline 可以把“几何信息”和“美术映射”拆成两个 buffer。；像素艺术的关键是调色板、轮廓和明暗离散，不只是 low-res。；曲面和硬平面的着色规则应该不… |

## 案例详解

### #936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader

- 原站：https://www.shadertoy.com/view/XsjSzR
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsjSzR-FixingPixelArt.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：3 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。

**做法拆解**

### 当前代码阅读 源码直接声明为 public domain CRT styled scan-line shader。它把输入纹理视作较低的模拟分辨率 res，先在 sRGB/linear 之间转换，Fetch 按 emulated pixel grid 做采样。Horz3、Horz5 用高斯权重横向混合邻近 texel，Tri 再把上中下三条扫描线按 Scan 权重合成，实现像素内部平滑和扫描线亮度衰减。 Warp 做 CRT 屏幕弯曲，Mask 按屏幕位置生成 RGB shadow mask。mainImage 把画面分成三栏：左栏显示未处理采样，中栏关闭 shadow mask、调硬 scanline，右栏启用 warp 与 mask。两条竖向 Bar 画分隔线，方便直接比较。 ### 教学拆解建议 - 标签建议：public domain、CRT 后处理、像素艺术、scanline、shadow mask、sRGB/linear、横向高斯滤波。 - 教学中应展示三栏对比，说明每个阶段分别解决什么视觉问题。 - 可与 FXAA、nearest/linear scaling、LCD 子像素 mask、复古游戏滤镜放在同一章节。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体。难度 3，定位：参考样本。 学习说明： 一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模…

**独特亮点**

像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。；CRT 效果核心组件是 scanline 权重、horizontal filter、screen warp、shadow mask。；并排对比是后处理教学 shader 的好形式，能直接展示算法带来的视觉差异。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#461 mpeg artifacts / 视频故障后处理 shader、#977 Video Glitch / 经典视频故障后处理 shader、#999 Balatro Background Shaders / Balatro 风格的程序化旋涡背景、#316 VCR distortion / 单 pass 老录像带劣化滤镜

**边界与注意**

- 依赖一张输入像素图；不是生成图像本身。
- public domain 声明降低复用顾虑，但实际项目仍要确认输入图片的授权。

### #316 VCR distortion / 单 pass 老录像带劣化滤镜

- 原站：https://www.shadertoy.com/view/ldjGzV
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldjGzV-VCR_distortion.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_vcr_video_cc_by_nc_sa_4）
- 技术标签：梯度导向滤镜、轮廓扩散与图像 NPR
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。

**做法拆解**

### 当前代码阅读 noise(p) 从噪声纹理 iChannel1 采样，并用 iTime 滚动坐标制造时变雪花。onOff() 用多个正弦组合生成间歇开关，驱动偶发的水平漂移和垂直跳帧。ramp() 与 stripes() 生成横向亮条，用来模拟磁带噪声带。 getVideo(uv) 是核心失真函数。它先构造随时间移动的 window，让某些 y 区域产生更强的 x 偏移；再用 vShift 对 y 坐标做周期跳动，模拟磁带垂直同步不稳。screenDistort() 则对 uv 做桶形/屏幕曲率变形，让画面更像老显示器。 主函数按顺序执行屏幕曲率、视频采样、条纹叠加、噪声叠加、暗角和扫描线调制。扫描线来自 (12.+mod(uv.y*30.+iTime,1.))/13.，是很便宜的行亮度变化。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1: texture 0c7b...6f5.png<br>0: video 3405...153.ogv | 0: 4dfGRr | ### 教学拆解建议 - 可作为 video runtime 的稳定样本，验证视频帧更新、噪声纹理和屏幕空间滤镜。 - 二次深读优先拆 getVideo() 的 window/shift 逻辑。 - 适合和 GM Shaders CRT、80's raymarching 的 old screen pass 对照。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、P…

**独特亮点**

用低频时间 window 控制局部水平偏移，可以模拟磁带拉扯。；垂直坐标取 mod() 后整体跳动，能快速做 VCR 同步丢失感。；噪声条、雪花和扫描线分开叠加，调参时更直观。；桶形 uv 变形加暗角，是复古屏幕滤镜的基础组合。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#977 Video Glitch / 经典视频故障后处理 shader、#461 mpeg artifacts / 视频故障后处理 shader、#995 Glitch transform / 物体驱动的 glitch 变形 shader、#76 The Inversion Machine / 带程序化声音的空间反演机器 shader

**边界与注意**

- 复用受 CC BY-NC-SA 4.0 约束。
- 这是单帧后处理，不包含真实磁带拖尾的时间反馈。
- 风格强依赖输入视频亮度；过暗或过亮素材需要重新调噪声和暗角。

### #709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader

- 原站：https://www.shadertoy.com/view/tt3yR2
- 深读：[doc](../../../01-深读源文档/逐篇分析/tt3yR2-Pixel_Art_Aesthetics.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_3d_to_pixel_art_crt_deep）
- 技术标签：线段、Bezier、曲线距离与描边
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Pixel Art Aesthetics 是一个把 3D 解析几何转译成手绘像素艺术的多 pass shader。Buffer A 只负责求交并输出材质、亮度、抖动和高光数据；Buffer B 根据邻域和调色板规则生成像素描边、离散明暗和 Bayer 抖动；Image pass 再叠加扫描线和 RGB 荫罩。它是学习“风格化不是降分辨率，而是规则化美术判断”的好案例。

**做法拆解**

### 当前代码阅读 这是 common + Buffer A + Buffer B + Image 的多 pass 管线。它没有外部媒体依赖，所有几何和像素风格都由程序生成。 - GLSL 行数：428 - GLSL 字节数：14686 - 主要函数名：IntersectUnitCube, IntersectSphere, IntersectXUnitCylinder, IntersectCone, getrendersample, SlotMask_PixelPerfect, getScreenColour, getScanline, ACESFilm, curveScreen - 关键技术：解析几何求交、低分辨率 G-buffer、调色板量化、Bayer dithering、像素描边、CRT 扫描线/荫罩 ### Common：固定低分辨率画布 Common 里定义 IRES = vec2(16, 9) * 5.0，也就是一个很低的内部渲染分辨率；TILES = 2.0 让四个形体以 2x2 方式排布。这个分辨率选择是像素风格的根基：后续每一步都围绕“低分辨率像素格”工作。 ### Buffer A：不是输出颜色，而是输出几何信息 Buffer A 做真正的 3D 解析求交。它为四种形体分别写了交点函数： - 单位立方体。 - 球体。 - x 方向圆柱。 - 圆锥。 鼠标控制旋转，射线命中后不直接输出最终颜色，而是输出一个四通道数据包： - x：材质 ID，决定走橙色系还是蓝色系。 - y：漫反射亮度。 - z：曲面是否需要抖动的强度。 - w：高光强度。 这一步很重要：它把 3D 渲染结果变成低分辨率的“美…

**独特亮点**

风格化 pipeline 可以把“几何信息”和“美术映射”拆成两个 buffer。；像素艺术的关键是调色板、轮廓和明暗离散，不只是 low-res。；曲面和硬平面的着色规则应该不同。；邻域采样是做像素描边、内线和抗锯齿的核心工具。；CRT 后处理应放在最终 pass，便于独立开关和调参。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#977 Video Glitch / 经典视频故障后处理 shader、#936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#76 The Inversion Machine / 带程序化声音的空间反演机器 shader、#969 Generators / 抽象科幻发生器场景

**边界与注意**

- 只处理孤立简单几何体，重叠物体、深度排序和内部轮廓还很有限。
- 没有真实纹理或复杂材质，调色板规则较固定。
- Bayer 抖动适合干净 demo，复杂表面可能需要噪声图案或手绘 normal map。

### #977 Video Glitch / 经典视频故障后处理 shader

- 原站：https://www.shadertoy.com/view/XtK3W3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtK3W3-Video_Glitch.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_video_glitch_rgb_shift_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Video Glitch 是一个经典视频故障后处理 shader。它读取 video 输入，用按扫描线变化的 simplex noise 生成横向位移，再叠加随机行干扰、水平扫描线和红绿蓝通道错位。它的学习价值在于把 glitch 拆成可控的几层：线性撕裂、噪声干扰、暗线节奏和色彩通道偏移。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一个本地 video 输入。源码内含 Ashima/Ian McEwan 的 2D simplex noise 实现，用来驱动每条扫描线的错位强度。 - GLSL 行数：109 - GLSL 字节数：3443 - 主要函数名：snoise, rand, mainImage, mod289, permute - 关键技术：视频采样、scanline displacement、simplex noise、RGB channel shift、水平线干扰、随机亮度噪声 ### 噪声不是作用在每个像素，而是作用在每条横线 主函数先用 uv.y 和时间采样 simplex noise。大尺度噪声负责偶发的大横向错位，小尺度噪声叠加细碎抖动。由于输入坐标主要依赖 uv.y，同一水平线上的像素会获得接近的 x 偏移，所以画面会出现电视故障中常见的横向撕裂。 这个点很关键：glitch 通常不是二维均匀扰动，而是按扫描线、块、帧段组织。 ### 位移采样 代码计算 xpos = uv.x - noise * noise * 0.25，用噪声平方增强强故障区域，再从视频纹理采样。噪声小的地方几乎不动，噪声大的地方会横向错出明显距离。 随后再把随机干扰混进颜色。干扰值以 uv.y * time 为输入，因此也偏向按行变化，而不是每个像素完全独立闪烁。 ### 水平线和 RGB shift 水平线效果很直接：每隔一定像素行，把颜色乘暗，且暗化强度随 glitch noise 增强。 RGB shift 则对绿色和蓝色通道进行二次采样： - 绿色从略向右偏移的位置取样，并和…

**独特亮点**

故障位移按 uv.y 组织，比全屏二维噪声更像视频信号问题。；对噪声平方可以让弱扰动保持稳定、强扰动更突出。；RGB shift 不一定要偏移所有通道，保留红通道能让人脸仍然可读。；水平线暗化最好随故障强度变化，避免成为静态条纹贴图。；视频类 shader 要把媒体输入视为核心资产，而不是可忽略依赖。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#316 VCR distortion / 单 pass 老录像带劣化滤镜、#936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#76 The Inversion Machine / 带程序化声音的空间反演机器 shader、#709 Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader

**边界与注意**

- 效果依赖 video 输入；没有视频时只能看到无意义采样或预览缺口。
- 这是屏幕空间后处理，不理解视频内容，也不会跟踪物体边缘。
- 所有故障都是横向线性撕裂，缺少块压缩、掉帧、色带和时间反馈。

### #999 Balatro Background Shaders / Balatro 风格的程序化旋涡背景

- 原站：https://www.shadertoy.com/view/XXtBRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XXtBRr-Balatro_Background_Shaders.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Balatro 风格的程序化旋涡背景。它先像素化屏幕坐标，再用半径相关角度扭曲和多次正弦域变形制造流动感，最后按变形后半径混合红蓝黑三色。

**做法拆解**

### 当前代码阅读 单 Image pass。注释说明原始效果来自 localthunk 的 Balatro。代码把所有外观参数集中在宏里：旋转方向、速度、三组颜色、对比度、亮度、旋涡强度、像素滤波密度和是否整体旋转。 effect(screenSize, screen_coords) 先根据 PIXEL_FILTER 计算 pixel_size，用 floor 把屏幕坐标量化，所以背景会有轻微像素格感。坐标转到屏幕中心后，用半径 uv_len 和角度 atan 做一次全局旋转扭曲，SPIN_AMOUNT 控制越靠中心或边缘的角度偏移。 随后 uv *= 30. 放大局部空间，并进行 5 次迭代。每次让 uv2 累加 sin(max(uv.x,uv.y))+uv，再用 cos/sin 组合扰动 uv，形成类似流体搅拌的二维域变形。 颜色阶段只看变形后 length(uv)。paint_res 被映射到三段权重 c1p/c2p/c3p，分别混合红色、蓝色和深色，再按高权重区域加入 light。最终画面不是模拟流体，而是“像素化坐标扭曲 + 径向颜色分段”的高效背景 shader。 ### 教学拆解建议 - 标签建议：game background、Balatro style、pixel filter、domain warp、brand palette、radial color bands。 - 手册中建议画出 pixelize -> radial twist -> 5x warp -> length palette 的流程。 - 前端可标注“视觉复刻/非游戏逻辑”，避免和实际 Balatro 规则混淆。 ### 学…

**独特亮点**

像素化坐标应在所有扭曲之前做，这样后续流动也保留统一颗粒感。；UI/游戏背景可把主色、对比度、速度集中成宏，方便做主题变体。；用变形后长度做颜色分段，比直接噪声调色更容易保持品牌色块。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#977 Video Glitch / 经典视频故障后处理 shader、#995 Glitch transform / 物体驱动的 glitch 变形 shader、#76 The Inversion Machine / 带程序化声音的空间反演机器 shader

**边界与注意**

- IS_ROTATE 默认 false，全局旋转项只作为配置保留。
- 效果复刻的是背景视觉，不包含 Balatro 的游戏逻辑或交互。

### #461 mpeg artifacts / 视频故障后处理 shader

- 原站：https://www.shadertoy.com/view/Md2GDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md2GDw-mpeg_artifacts.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：Shaping、阈值、Mask 与图层混合、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。

**做法拆解**

### 当前代码阅读 单 Image pass。代码先按 16x16 像素划分 block，得到 block id，再用 block/64 加时间 seed 去噪声纹理中取随机值。多个 fract(iTime*...) 形成时间阈值，控制某些帧、某些块、某些扫描线是否触发故障。 触发 block 故障时，RGB 三个通道会分别从偏移后的 uv_r/uv_g/uv_b 采样，产生色差和错位。有些块会丢失色彩，只保留灰度或绿色；有些横线会被染绿；还有一段逻辑用 scanline mask 交替保留 R/G/B，模拟视频编码坏块和压缩条纹。 这种实现不是 MPEG 解码模拟，而是把最容易被人识别的压缩故障特征拆成块随机、通道偏移、亮度丢失和横向线条几类视觉规则。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM。难度 2，定位：核心样本。 学习说明： 一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。 学习要点： - MPEG/glitch 风格的关键是块级和时间级不稳定，而不是每个像素独立噪声。 - 16x16 block 随机更接近压缩坏块语义，能让故障看起来像编码/传输问题而非胶片颗粒。 - RGB 通道分别使用不同 UV 偏移，能低成本制造色散、撕裂和块状错位。 - 灰度丢失、绿色污染和 scanline mask 是美术化故障规则，不等于真实 DCT/运动…

**独特亮点**

压缩伪影适合以编码块为单位做随机，而不是对每个像素独立随机。；RGB 通道采用不同 uv 偏移，可以低成本制造色散和画面撕裂。；多个时间阈值叠加能让故障“偶发”，比持续噪声更像真实视频问题。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#316 VCR distortion / 单 pass 老录像带劣化滤镜、#977 Video Glitch / 经典视频故障后处理 shader、#995 Glitch transform / 物体驱动的 glitch 变形 shader

**边界与注意**

- 历史本地视频输入未正常出图，截图无法验证最终视觉；前端展示时应同时保留输入帧和处理后输出。
- 这是风格化故障，不模拟真实 MPEG 编码流程、运动补偿或量化误差。

### #76 The Inversion Machine / 带程序化声音的空间反演机器 shader

- 原站：https://www.shadertoy.com/view/4dsGD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsGD7-The_Inversion_Machine.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、Sound Pass、振荡器与程序编曲
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个带程序化声音的空间反演机器 shader。它用 p/dot(p,p) 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。

**做法拆解**

### 当前代码阅读 de 直接体现标题里的 inversion。它先计算 dotp=dot(p,p)，再做 p = p/dotp*scale，把空间按半径平方反演，然后对坐标加时间相位并取 sin。距离由 length(p.yz)-width、length(p.xz)-width、length(p.xy)-width 和 length(p*p*p)-width*.3 的 min 组成，形成三轴管状/环状结构。 raymarch 只 march 到较短距离，但会累积 st += max(0., .04-d) 作为靠近结构的发光/雾量。背景、随机闪烁、扫描线和开场淡入都在同一函数里完成。Sound pass 也用一个小型“fractal sound”循环生成噪声、脉冲和启动声，说明它是音画一体的机器片段。 ### 教学拆解建议 - 教学书中在“程序声音 shader”章节记录它的 image/sound 双 pass 结构。 - 可补空间反演公式 p / dot(p,p) 对形体尺度的直观解释。 - 前端标签建议补 inversion-fractal、industrial-tunnel、distance-glow-accumulation、shader-sound-pass。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个带程序化声音的空间反演机器 shader…

**独特亮点**

空间反演加三轴管距离能用很少代码制造深层机械隧道。；靠近距离场时累积一个 glow 标量，可以让非命中区域也有体积亮度。；随机扫描线和开场淡入适合强化复古机器感。；声音 pass 可复用同一分形/随机思想，让视觉主题和音色一致。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#969 Generators / 抽象科幻发生器场景、#977 Video Glitch / 经典视频故障后处理 shader、#995 Glitch transform / 物体驱动的 glitch 变形 shader、#316 VCR distortion / 单 pass 老录像带劣化滤镜

**边界与注意**

- 源码中未看到明确许可声明。
- 黑白扫描线是风格选择，不代表材质真实。
- 分类时应标为 inversion fractal / industrial tunnel / shader sound。

### #969 Generators / 抽象科幻发生器场景

- 原站：https://www.shadertoy.com/view/Xtf3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xtf3Rn-Generators.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：4 / 进阶，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_machine_space_analytic_sphere_quality）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、球、平面、盒与解析最近命中、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。

**做法拆解**

### 当前代码阅读 单 Image pass 的 raymarch 场景。path 定义相机和发光球沿时间移动的路径，de 是主距离估计函数：先把 xz 坐标周期折叠，再对 p 做多次 abs 折叠、反演缩放和旋转，得到重复的细长分形支架；同时用上下平面限制空间。hid 用来区分地板/结构/特殊表面，供光照阶段选择材质。 raymarch 还混入一个解析求交的微小球体。球体会 wobble，并在命中时反射射线；未命中但接近时贡献 glow。距离场命中后，normal 差分估算法线，calcAO 做环境遮蔽，shadow 可做硬阴影或用 AO 近似软阴影。light 将能量色、地板色、分形纹理和 specular 混合。最后 mainImage 加上畸变、雨噪声、扫描线和 vignette 后处理。 ### 教学拆解建议 - 在教学书中归入“分形折叠机器空间/抽象科幻结构”，并和 Ancient Temple、Rhodium liquid carbon 一类分形空间对照。 - 需要单独标注解析小球反射链路，避免学习者误以为它由 de 生成。 - 可补“抽象机器感不等于真实建模”的复用提示，帮助前端分类和搜索描述更准确。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。 学习说明： 一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、…

**独特亮点**

折叠分形距离场适合快速生成复杂机械/外星结构。；小型解析球体可以和距离场混合，用来做高亮反射焦点。；glow 可在 raymarch 循环里按“接近距离场但未命中”的程度积累。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#76 The Inversion Machine / 带程序化声音的空间反演机器 shader、#995 Glitch transform / 物体驱动的 glitch 变形 shader、#936 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#316 VCR distortion / 单 pass 老录像带劣化滤镜

**边界与注意**

- 场景语义是抽象的，代码没有独立的“发电机部件”建模。
- 后处理风格较强，截图中的扫描线和暗角会影响几何细节判断。
- 参数高度耦合，适合学习分形空间塑形，不适合直接改成真实机械模型。

### #995 Glitch transform / 物体驱动的 glitch 变形 shader

- 原站：https://www.shadertoy.com/view/XtyXzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtyXzW-Glitch_transform.md)
- 学习位置：08 纹理采样与屏幕空间处理 / CRT、Glitch、像素化与显示设备模拟
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_object_aware_glitch_sdf_morph_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个物体驱动的 glitch 变形 shader。它用 SDF 在十二面体和二十面体之间分层 morph，并把 glitch 概率绑定到模型命中结果，让块状位移、局部时间冻结和条纹高亮随模型一起运动。

**做法拆解**

### 当前代码阅读 单 Image pass。几何部分用 generalized distance field 写了 fDodecahedron 和 fIcosahedron，mainModel 根据 Progress 在十二面体和二十面体之间形变，并沿 y 方向做渐进的 ShapeBlend 与 SpinBlend，所以模型会像分层翻转/扭转一样变形。 glitch 部分不是简单后处理。glitchSeed 会对当前屏幕坐标重新调用 raymarchPixel，如果打到模型，就用模型材质亮度提高 glitch 概率。因此块状交换、冻结时间、静态噪声和条纹颜色更容易出现在模型区域，看起来像 glitch 附着在物体上。glitchSwap 做多尺度块交换，glitchTime 局部冻结时间，glitchColor 在小条带里放大/截断颜色。 ### 教学拆解建议 - 教学书中归入“后处理与对象遮罩”章节，并和纯全屏 glitch、CRT、datamosh 类效果区分。 - 可补“二次 raymarch 生成 glitch 概率”的性能提醒：效果准确但代价高，实时项目可用已有 mask 代替。 - 前端可增加标签：SDF morph、object-aware glitch、screen-space block swap。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。 学习说明： 一个物体驱动的 glitch 变形 shader。它用 SD…

**独特亮点**

glitch 不必全屏均匀应用，可以通过二次 raymarch 做对象遮罩。；多面体 SDF 之间的纵向 blend 能产生“从一端开始变形”的过渡。；位置交换、时间冻结和颜色条带是三种可以叠加的 glitch 维度。

**学习动作**

- 在源码中定位“CRT、Glitch、像素化与显示设备模拟”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#76 The Inversion Machine / 带程序化声音的空间反演机器 shader、#316 VCR distortion / 单 pass 老录像带劣化滤镜、#977 Video Glitch / 经典视频故障后处理 shader、#969 Generators / 抽象科幻发生器场景

**边界与注意**

- glitch 仍发生在屏幕坐标层，物体遮罩只是提高概率，不是真几何破碎。
- 模型是两个规则多面体之间的 morph，语义结构较简单。
- 代码长且后处理和几何耦合，复用时应拆成 SDF morph 与 glitch mask 两部分。
