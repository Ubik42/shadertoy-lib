# 8.9 Dithering、量化与抗色带噪声

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

比较 ordered、hash、blue-noise、误差扩散与不同 PDF 的量化误差分布。

## 学习定位

### 要掌握的概念

- Dithering、量化与抗色带噪声
- 比较 ordered、hash、blue-noise、误差扩散与不同 PDF 的量化误差分布。

### 练习目标

- 在源码中定位“Dithering、量化与抗色带噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略… | [doc](../../../01-深读源文档/逐篇分析/MslGR8-dithering_Color_Banding_Removal.md) |
| #449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例 | 已深读，建议二次审计（reviewed_visual_and_code_bufferless_dither_godrays_deep） | 一个单 pass、无 buffer 的屏幕空间 god rays 示例。它用 BA(uv) 程序生成光源和遮挡 mask，然后在 main pass 中沿当前像素到光源的位置做多次径向采样、衰减累加，并用 Bayer dither 打散采… | [doc](../../../01-深读源文档/逐篇分析/ltsyWl-Simpler_dither_godrays.md) |
| #625 Palette Dithering Test / C64 调色板抖动实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。 | [doc](../../../01-深读源文档/逐篇分析/MtjGRd-Palette_Dithering_Test.md) |
| #685 Endless living creature / 极简有机体 raymarch shader | 已深读，可直接学习（reviewed_visual_and_code_repeated_smoothmin_organic_creature_deep） | 一个极简有机体 raymarch shader。它在 x 方向重复空间，通过 abs folding、双平面旋转和逐层缩小的 smoothmin 球体融合，生成无限延展的软组织结构；raymarch 用少量步数和 dither 命中，直接… | [doc](../../../01-深读源文档/逐篇分析/tljXWy-Endless_living_creature.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：2 个。先读 #449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例、#584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 显式图层、文字与 NPR 合成：1 个。先读 #625 Palette Dithering Test / C64 调色板抖动实验，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- SDF 表面查询与光线步进：1 个。先读 #685 Endless living creature / 极简有机体 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例 | 已深读，建议二次审计（reviewed_visual_and_code_bufferless_dither_godrays_deep） | 一个单 pass、无 buffer 的屏幕空间 god rays 示例。它用 BA(uv) 程序生成光源和遮挡 mask，然后在 main pass 中沿当前像素到光源的位置做多次径向采样、衰减累加，并用 Bayer dither 打散采… | [doc](../../../01-深读源文档/逐篇分析/ltsyWl-Simpler_dither_godrays.md) |

本章学习目标：比较 ordered、hash、blue-noise、误差扩散与不同 PDF 的量化误差分布。

## 本章技术分布

- Shader 数量：4
- 难度范围：2-3
- 角色结构：教程 2，案例 1，核心 1
- 预览能力：完整可预览 4
- 整理质量：初次深读 4，二次复查 2，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Shaping、阈值、Mask 与图层混合 | 3 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 音频纹理、频谱分析与音画映射 | 1 |
| Monte Carlo 方向采样与重要性分布 | 1 |
| SDF 基元与距离函数语义 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（2）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 平铺、极坐标、对称与重复图案、闪电、极光、霓虹与发光能量线、音频纹理、频谱分析与音画映射。 本章目标仍然是：比较 ordered、hash、blue-noise、误差扩散与不同 PDF 的量化误差分布。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例 | 3 | 教程 | Screen-space god rays 可以看成从光源方向采样 occlusion mask 的径向 blur。；不用 buffer 也能演示算法，但会重复计算 mask。；… |
| #584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 3 | 教程 | 评估 dithering 时要先强制量化并放大结果，否则差异不明显。；三角分布噪声比均匀噪声更适合隐藏量化误差。；screen-space dither 应使用像素坐标，不要用归… |

## 案例详解

### #584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader

- 原站：https://www.shadertoy.com/view/MslGR8
- 深读：[doc](../../../01-深读源文档/逐篇分析/MslGR8-dithering_Color_Banding_Removal.md)
- 学习位置：08 纹理采样与屏幕空间处理 / Dithering、量化与抗色带噪声
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频纹理、频谱分析与音画映射、Monte Carlo 方向采样与重要性分布
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是按 pos.y 分成 12 条横带。its 是横向从 0 到 1/c0 的细微灰阶，再在每条带里加入不同的 1 LSB 级偏移，最后统一 floor(outcol * 255.0) / 255.0 模拟 8-bit 量化，并放大 c0 = 32.0 让 banding 可见。 对比方法包括：无处理、半 LSB rounding、隔行 scanline dithering、RGB 通道错位、2x2 ordered dithering、8x8 纹理 Bayer、Interleaved Gradient Noise、Valve/Portal 风格 screen-space RGB dither、显示器 bit-depth grid shift、blue noise 加 triangular PDF、双 hash triangular noise、uniform hash noise。CHROMATIC 和 ANIMATED 宏可切换彩色/动画噪声。 ### 教学拆解建议 - 标签建议：dithering、color banding、8-bit quantization、blue noise、triangular PDF、ordered dither、diagnostic panel。 - 手册中应说明为什么要先量化再放大，否则截图无法体现问题。 - 可补充实际项目注意：TAA、display bit depth、gamma space 会改变 dither 观感。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深…

**独特亮点**

评估 dithering 时要先强制量化并放大结果，否则差异不明显。；三角分布噪声比均匀噪声更适合隐藏量化误差。；screen-space dither 应使用像素坐标，不要用归一化 UV，否则分辨率变化会改变频谱。；RGB channel offset 能改善灰阶 banding，但会引入细微 chromatic 变化。

**学习动作**

- 在源码中定位“Dithering、量化与抗色带噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#625 Palette Dithering Test / C64 调色板抖动实验、#449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例、#685 Endless living creature / 极简有机体 raymarch shader

**边界与注意**

- 这是实验板，不是直接可用的后处理管线。
- 不同显示器 bit-depth、gamma 和 TAA 会改变实际观感。
- 某些 pattern 在静态截图里可接受，动画或 VR 中可能产生闪烁/结构纹。

### #449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例

- 原站：https://www.shadertoy.com/view/ltsyWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltsyWl-Simpler_dither_godrays.md)
- 学习位置：08 纹理采样与屏幕空间处理 / Dithering、量化与抗色带噪声
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_bufferless_dither_godrays_deep）
- 技术标签：闪电、极光、霓虹与发光能量线、平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass、无 buffer 的屏幕空间 god rays 示例。它用 BA(uv) 程序生成光源和遮挡 mask，然后在 main pass 中沿当前像素到光源的位置做多次径向采样、衰减累加，并用 Bayer dither 打散采样条纹。画面中的光束本质是 radial blur 后的可见光 mask。 在学习地图里，它是“体积光的廉价屏幕空间近似”的案例。它不做真实体积散射，但非常适合理解遮挡 mask、径向采样、衰减和 dithering 的组合。

**做法拆解**

### 当前代码阅读 sun(uv) 返回三个信息：x 是光源亮度，yz 是归一化后的光源屏幕位置。没有鼠标输入时，光源随时间在屏幕上移动；有鼠标输入时，光源位置跟随鼠标。亮度使用圆形距离和平方根做软边。 circle(p,r) 用 smoothstep 做抗锯齿圆形 mask。BA(uv) 相当于被内联的 buffer pass：它把 uv 转到 -1..1 空间，生成固定圆形遮挡、鼠标十字遮挡、半透明圆形遮挡，再计算： 返回值的 x 是被遮挡后的光，y 是遮挡物可视化，zw 塞入光源位置。这个“把光源位置塞进颜色通道”的做法很 hack，但在单 pass 里很方便。 main pass 先取当前像素的 BA(uv)，拿到初始光强、遮挡物和光源位置。随后计算从当前像素指向光源的步进： 循环 SAMPLES 次，每次把坐标往光源方向挪一点，重新调用 BA 取光照 mask，并乘上逐步衰减的 illumdecay： 这就是 screen-space god rays 的核心。DECAY 控制越靠近光源的采样衰减，WEIGHT 控制每次采样贡献，EXPOSURE 控制最终亮度，DENSITY 控制采样跨度。 抖动来自 Bayer matrix。代码提供了 bitwise iterative Bayer 和 analytic Bayer 两类写法，实际 iib 里使用 dither128。这个 dither 值不是最终显示的半色调，而是用于偏移采样位置 coord + dtc*dither，减少固定步进带来的条带感。 最终颜色把遮挡物染成暗绿色，再加上光束累积： ### 教学拆解 建议按五步读： 1. 先读 BA。确认它…

**独特亮点**

Screen-space god rays 可以看成从光源方向采样 occlusion mask 的径向 blur。；不用 buffer 也能演示算法，但会重复计算 mask。；Bayer dither 适合打散低采样数 radial blur 的条纹。；把光源位置塞进临时通道是 demo 里常见的单 pass hack。；参数化 SAMPLES/DECAY/DENSITY/WEIGHT 能快速调出不同光束质感。

**学习动作**

- 在源码中定位“Dithering、量化与抗色带噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#685 Endless living creature / 极简有机体 raymarch shader、#625 Palette Dithering Test / C64 调色板抖动实验、#584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader

**边界与注意**

- 单 pass bufferless 写法重复调用 BA，性能不如预先缓存遮挡 mask。
- 光束完全是屏幕空间效果，不具备真实体积深度、阴影体或相机空间遮挡。
- Bayer 抖动会引入有序纹理，低分辨率或静帧中可能可见。

### #625 Palette Dithering Test / C64 调色板抖动实验

- 原站：https://www.shadertoy.com/view/MtjGRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtjGRd-Palette_Dithering_Test.md)
- 学习位置：08 纹理采样与屏幕空间处理 / Dithering、量化与抗色带噪声
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。

**做法拆解**

### 当前代码阅读 这是单 image pass。InitPalette 定义 16 色 Commodore 64 调色板，又挑出 8 色金属子调色板。Scene 用 sdSphere、sdBox、sdCylinder 和 opU/opS/opI/opRep 构造重复几何：外层盒体、重复球和圆柱网格组合成被切割的结构。RayMarch 命中 SDF 后，Normal 估算法线，Shade 用漫反射、高光和视角项算出一个灰度强度。 关键不是 SDF 本身，而是 GetDitheredPalette。它把连续强度映射到子调色板索引，并采样 Bayer matrix 纹理作为阈值，在相邻两色之间做空间抖动。最终颜色不是 RGB 连续值，而是“局部像素密度调出来的色阶”。 ### 教学拆解建议 - 教学书中放入“后处理/复古色彩量化”章节，和普通 noise dithering 区分。 - 可补 Bayer matrix threshold 与随机噪声 dithering 的差异。 - 前端标签建议补 c64-palette、ordered-dithering、bayer-threshold-texture、palette-preview。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 …

**独特亮点**

抖动应该接在照明之后，把连续 shade 值压到有限调色板。；Bayer texture 可以替代随机噪声，得到稳定、复古、可控的点阵。；左侧色条用于自检调色板映射，是很好的教学可视化设计。

**学习动作**

- 在源码中定位“Dithering、量化与抗色带噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#685 Endless living creature / 极简有机体 raymarch shader、#584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader、#449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例

**边界与注意**

- 依赖一张 Bayer matrix 纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #685 Endless living creature / 极简有机体 raymarch shader

- 原站：https://www.shadertoy.com/view/tljXWy
- 深读：[doc](../../../01-深读源文档/逐篇分析/tljXWy-Endless_living_creature.md)
- 学习位置：08 纹理采样与屏幕空间处理 / Dithering、量化与抗色带噪声
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_repeated_smoothmin_organic_creature_deep）
- 技术标签：Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义、Shaping、阈值、Mask 与图层混合、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简有机体 raymarch shader。它在 x 方向重复空间，通过 abs folding、双平面旋转和逐层缩小的 smoothmin 球体融合，生成无限延展的软组织结构；raymarch 用少量步数和 dither 命中，直接用剩余步数与总距离着色，形成颗粒化的白灰生物表面。 在学习地图里，它是“smoothmin 如何制造活体感”的案例。重点不是完整生物解剖，而是理解重复、折叠、旋转、融合和时间缓动如何让简单球体变成有机形体。

**做法拆解**

### 当前代码阅读 参数区定义了生物体的风格： count 是折叠/球体层数，range 控制每次 abs fold 后的偏移，radius 是初始球半径，blend 是 smoothmin 融合宽度，falloff 控制后续球体逐层缩小。 geometry(vec3 pos, float time) 是核心。它先把时间和 x 坐标混合： repeat 让 x 方向无限重复，pos.x+iTime 让结构沿横向流动。t 被 floor + smoothstep(fract) 处理后，运动不是完全线性，而是有分段停顿/缓动，像活体收缩。 循环从大到小折叠坐标并融合球体： abs(pos.x)-range*a 是一维镜像折叠，制造左右对称的连续器官节；xy 和 zy 两个平面旋转让球体链条扭曲成复杂有机轮廓；smoothmin 把每个球融合成软组织，而不是硬球串；a 逐层缩小，让结构从大块到细节自然递减。 raymarch 只有 20 步。它对每步距离加一点 dither： 命中条件是 dist < 0.001 * total，随总距离放宽，适合这种远近尺度变化的形体。返回值不是材质光照，而是 float(index)/float(count)，也就是“还剩多少步命中”。越快命中越亮，边缘和复杂区域因为步数变化产生颗粒/层次。 主函数可做时间多采样 motion blur： 当前默认 motion_frames=1，但结构已经预留。最后颜色按 raymarch 强度乘蓝灰，再根据 total 加暖色距离辉光： ### 教学拆解 建议按五步读： 1. 先读 repeat(pos.x+iTime,5)，理解无限横向延展。…

**独特亮点**

有机体可以从重复球体和 smoothmin 开始，不必先设计完整骨架。；abs folding 加尺度递减能快速生成节肢、触手、珊瑚、肉质褶皱。；时间先分段再 smoothstep，可以制造有生命感的缓动。；用 raymarch 步数直接着色适合抽象体积/颗粒有机效果。；少量 dither 能打破光滑表面，让有机体更像颗粒组织。

**学习动作**

- 在源码中定位“Dithering、量化与抗色带噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#449 Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例、#625 Palette Dithering Test / C64 调色板抖动实验、#584 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader

**边界与注意**

- 没有真实法线、光照、阴影或材质，形体读数主要靠步数亮度。
- 生物语义是抽象的，不能直接当成具体角色模型。
- 默认 motion blur 只有 1 帧，动态拖影需要提高 motion_frames 并承担性能成本。
