# 8.8 曝光、Tone Mapping、Gamma 与调色

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

建立从 HDR 线性颜色到显示颜色的稳定链路。

## 学习定位

### 要掌握的概念

- 曝光、Tone Mapping、Gamma 与调色
- 建立从 HDR 线性颜色到显示颜色的稳定链路。

### 练习目标

- 在源码中定位“曝光、Tone Mapping、Gamma 与调色”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

### 后处理问题分层读法

后处理要按输入和采样方向分开，不要只按视觉名词分类：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 亮度扩散 | #590 GLOW TUTORIAL、#591 Buffer pass bloom | 高亮阈值、模糊尺度、曝光和 tonemap。 |
| Blur/DOF | #559 Three Pass DOF Example、#729 Blurry Spheres | 用深度或离焦半径控制采样核，理解多 pass 与单 pass 的质量/性能取舍。 |
| 运动模糊 | #427 Motion Blur Visualization、#147 Analytic Motionblur 2D、#980 Pistons with Motion Blur | 2D 解析 blur、屏幕拖影和真实几何时间采样是三种不同层级。#980 是最贵但最可信的一类。 |
| 抖动/色彩 | #449 dithering: Color Banding Removal、#941 oklab - optimized color mix | 色带消除、ordered/blue noise、感知空间混色和 palette/dither。 |
| 屏幕空间光束 | #995 Simpler dither godrays | 从光源到像素做径向采样，累积被遮挡后的 mask；Bayer dither 用来打散低采样条纹。 |
| 复古/屏幕材质 | #333 FixingPixelArt、#884 Gameboy、#666 The Typist | 低分辨率网格、scanline、shadow mask、LCD 子像素和字体散景。 |

### 46 个条目的人工子路线

后处理要按输入通道和采样结构读：source color、HDR、depth、velocity、occlusion mask、palette 或显示设备模型决定学习入口。

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 色彩量化、dither 与感知混色 | #449 dithering: Color Banding Removal、#941 oklab - optimized color mix | #302 Palette Dithering Test、#628 Photoshop blends | 重点是量化误差、色彩空间、调色板映射和图层混合，不改变几何。 |
| 解析 glow 与屏幕 bloom | #590 GLOW TUTORIAL、#591 Buffer pass bloom | #618 One Sample Blur、#581 Single-pass gaussian blur、#505 Escape | 区分距离公式直接发光、亮部提取、多尺度 blur、HDR/tonemap 合成。 |
| 通用 blur、mip 与方向场滤波 | #618 One Sample Blur、#710 Gaussian Blur | #581 Single-pass gaussian blur、#206 Noise blur、#267 Anisotropic Blur Image Warp、#862 liquid warp | 核心是采样核、权重、mip/LOD、向量场方向和边界处理。 |
| DOF、bokeh 与离焦半径 | #559 Three Pass DOF Example、#724 Unstable Universe | #729 Blurry Spheres、#933 bokeh blur、#211 Bokeh disc、#381 Bokeh blur、#638 Camera Obsession | 必须有 depth/defocus/focus/aperture 语义；不是整图普通 blur。 |
| 时间采样与解析运动模糊 | #427 Motion Blur Visualization、#147 Analytic Motionblur 2D | #679 Analytical Motionblur 3D、#980 Pistons with Motion Blur、#505 Escape | 学习 shutter interval、coverage、temporal samples 和解析运动体边界。 |
| CRT、像素艺术与显示设备模型 | #333 FixingPixelArt、#832 GM Shaders: CRT | #899 Pixel Art Aesthetics、#666 The Typist、#884 Gameboy | 先分清内容低分辨率、采样网格、scanline、RGB mask、曲面和 gamma。 |
| VCR、glitch 与压缩/信号破坏 | #820 VCR distortion、#860 Video Glitch | #580 Distorted TV、#44 Hex Glitch、#514 mpeg artifacts、#109 Glitch transform | 这是信号层问题：行偏移、同步丢失、色差、块压缩、对象遮罩或局部破坏。 |
| Radial blur、god rays 与屏幕光束 | #995 Simpler dither godrays、#462 Full Scene Radial Blur | #680 Radial Blur、#801 Light rays | 沿屏幕光源到像素方向采样 occlusion/source，不是真实体积散射。 |
| Lens flare、光斑与摄影 artifact | #218 Lens Flare Example、#782 Circle & Polygon Lens Flare | #638 Camera Obsession、#17 The Drive Home | 光斑来自镜头语言：ghost、halo、aperture、starburst、雨滴/散景前景。 |
| 边缘、NPR、视频图像化与局部后处理 | #599 Fast edge detection、#800 watercolor | #513 edge glow、#677 tripney spears、#561 when voxels wed pixels、#435 Playing around shader | 输入通常是 depth、normal、raymarch 步进历史、图像梯度或对象 mask。 |

边界判断：没有邻域扩散的 glow 不是 bloom；没有 depth/defocus 的 blur 不是景深；screen-space god rays 不是体积散射；CRT 不是 scanline 贴层；glitch/VCR 是信号破坏，不等于显示设备模拟。

#995 应作为 god rays 的最小屏幕空间近似学习：它不是真实体积散射，而是“光源减遮挡 mask 的径向 blur”。读懂这一点后，再把 `BA()` 换成真实场景 buffer，就能理解 demo 与工程后处理的差别。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #713 oklab - optimized color mix / OKLab 感知混色优化演示 | 已深读，建议二次审计（reviewed_visual_and_code_optimized_oklab_color_mix_deep） | 一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab … | [doc](../../../01-深读源文档/逐篇分析/ttcyRS-oklab_-_optimized_color_mix.md) |
| #848 Interstellar / 高效的星场穿越效果 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0_grid_starfield_depth_sampling_quality） | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 | [doc](../../../01-深读源文档/逐篇分析/Xdl3D2-Interstellar.md) |
| #656 in space / 极坐标线场与行星地平线合成的太空图形 shader | 已深读，建议二次审计（reviewed_visual_and_code_polar_space_lines_planet_horizon_deep） | 一个极坐标线场与行星地平线合成的太空图形 shader。它在屏幕空间把坐标转成极坐标，用分区编号、fbm、fwidth 抗锯齿和多频 palette 生成弧形轨道线；再用视线方向构造行星地平线 glow，最后通过 ACES 风格调色把线场… | [doc](../../../01-深读源文档/逐篇分析/sldGDf-in_space.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：1 个。先读 #713 oklab - optimized color mix / OKLab 感知混色优化演示，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- DDA、体素与离散网格遍历：1 个。先读 #848 Interstellar / 高效的星场穿越效果，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- Hash、噪声与多频程序信号：1 个。先读 #656 in space / 极坐标线场与行星地平线合成的太空图形 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #713 oklab - optimized color mix / OKLab 感知混色优化演示 | 已深读，建议二次审计（reviewed_visual_and_code_optimized_oklab_color_mix_deep） | 一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab … | [doc](../../../01-深读源文档/逐篇分析/ttcyRS-oklab_-_optimized_color_mix.md) |
| #656 in space / 极坐标线场与行星地平线合成的太空图形 shader | 已深读，建议二次审计（reviewed_visual_and_code_polar_space_lines_planet_horizon_deep） | 一个极坐标线场与行星地平线合成的太空图形 shader。它在屏幕空间把坐标转成极坐标，用分区编号、fbm、fwidth 抗锯齿和多频 palette 生成弧形轨道线；再用视线方向构造行星地平线 glow，最后通过 ACES 风格调色把线场… | [doc](../../../01-深读源文档/逐篇分析/sldGDf-in_space.md) |

本章学习目标：建立从 HDR 线性颜色到显示颜色的稳定链路。

## 本章技术分布

- Shader 数量：3
- 难度范围：1-2
- 角色结构：核心 2，教程 1
- 预览能力：完整可预览 3
- 整理质量：初次深读 3，二次复查 1，二次审计候选 3

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 平铺、极坐标、对称与重复图案 | 2 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 屏幕导数、像素覆盖率与抗锯齿 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |
| 预计算缓存、昂贵查询复用与加速层 | 1 |
| 运动模糊、重投影与时域屏幕效果 | 1 |
| 字形寻址、位图数据与 Shader 排版 | 1 |
| fBM、Ridged 与多频分形信号 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（1）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 火焰、等离子与燃烧密度场、字形寻址、位图数据与 Shader 排版。 本章目标仍然是：建立从 HDR 线性颜色到显示颜色的稳定链路。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #713 oklab - optimized color mix / OKLab 感知混色优化演示 | 1 | 教程 | 做颜色渐变时，先转线性空间，再做混色。；OKLab/感知空间插值能减少 RGB 插值常见的脏灰中间色。；对线性插值来说，OKLab 中某些线性矩阵可省略，直接在 cube-roo… |

### DDA、体素与离散网格遍历（1）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 规则网格 DDA、体素与单元内求交、平铺、极坐标、对称与重复图案、预计算缓存、昂贵查询复用与加速层。 本章目标仍然是：建立从 HDR 线性颜色到显示颜色的稳定链路。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #848 Interstellar / 高效的星场穿越效果 | 2 | 核心 | 用“2D 网格 + 每格随机深度”替代全量星体循环，能快速生成大量星点。；星点权重可由格子内局部坐标控制，避免为每颗星保存半径。；RGB 在深度上错相可以制造廉价的速度拖影。 |

### Hash、噪声与多频程序信号（1）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 平铺、极坐标、对称与重复图案、屏幕导数、像素覆盖率与抗锯齿、星空、星云、行星与弯曲射线路径。 本章目标仍然是：建立从 HDR 线性颜色到显示颜色的稳定链路。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #656 in space / 极坐标线场与行星地平线合成的太空图形 shader | 2 | 核心 | 极坐标是构造轨道、雷达、星环和科幻 UI 线条的核心工具。；对高频 sine 线条使用 fwidth 可以显著减少闪烁。；多层 pow(hori,n) 能构造锐边 + 宽光晕的地… |

## 案例详解

### #713 oklab - optimized color mix / OKLab 感知混色优化演示

- 原站：https://www.shadertoy.com/view/ttcyRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttcyRS-oklab_-_optimized_color_mix.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 曝光、Tone Mapping、Gamma 与调色
- 难度与角色：1 / 教程，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_optimized_oklab_color_mix_deep）
- 技术标签：火焰、等离子与燃烧密度场、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab 插值和普通 RGB 插值的中间色差异。 在学习地图里，它是“颜色 mix 不是只有 RGB mix”的案例。它特别适合作为调色、渐变、palette blending、天空/火焰/能量色带的基础参考。

**做法拆解**

### 当前代码阅读 oklab_mix 接受线性 RGB 颜色 colA、colB 和插值参数 h。第一步把 RGB 转到 cone/LMS 近似空间： OKLab 标准流程通常是 linear RGB -> LMS -> cube root -> Lab。这里的关键优化是：Lab 变换和反变换是线性的，如果只是对两个颜色做线性插值，那么线性矩阵可以和 mix 交换并抵消。也就是说，不必真的把 cube-rooted LMS 乘到 Lab，再从 Lab 乘回来；直接在 cube-rooted LMS 中插值可以得到等价的线性插值结果。 源码注释里说 skipping 3 unnecessary 3x3 matrix transformations，指的就是省掉 cone-to-Lab、Lab-to-cone 等中间线性矩阵。最终： 把插值后的 cube-rooted LMS 立方回去，再转回线性 RGB。 主函数里 kCols 定义三组颜色对，每组用两个竖条对比。id = floor(p.x*6.0) 把屏幕分成 6 列，ba = id & 6 是一个小技巧：0/1 列使用 kCols[0..1]，2/3 列使用 kCols[2..3]，4/5 列使用 kCols[4..5]。偶数列用 OKLab 插值，奇数列用 RGB 插值： 插值前后还做了近似 gamma 转换： 这提醒学习者：颜色插值应先在线性空间进行，显示前再转回近似 sRGB/gamma 空间。最后用 smoothstep 画黑色分隔线。 ### 教学拆解 建议按五步读： 1. 先确认输入颜色先做 pow(2.2)，插值发生在线性空间。 2. 再读 k…

**独特亮点**

做颜色渐变时，先转线性空间，再做混色。；OKLab/感知空间插值能减少 RGB 插值常见的脏灰中间色。；对线性插值来说，OKLab 中某些线性矩阵可省略，直接在 cube-rooted LMS 中插值。；并排显示 OKLab 与 RGB，是调试 palette 的直观方法。；黑色分隔线和固定色对能让颜色空间差异更容易观察。

**学习动作**

- 在源码中定位“曝光、Tone Mapping、Gamma 与调色”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#848 Interstellar / 高效的星场穿越效果、#656 in space / 极坐标线场与行星地平线合成的太空图形 shader

**边界与注意**

- 该优化只针对线性插值；如果在 Lab 空间做非线性操作，不能简单省略矩阵。
- pow(2.2) 只是近似 sRGB 转换，不是严格色彩管理。
- 插值结果可能超出 RGB 可显示范围，实际工程需要 clamp 或 gamut mapping。

### #848 Interstellar / 高效的星场穿越效果

- 原站：https://www.shadertoy.com/view/Xdl3D2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xdl3D2-Interstellar.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 曝光、Tone Mapping、Gamma 与调色
- 难度与角色：2 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_grid_starfield_depth_sampling_quality）
- 技术标签：平铺、极坐标、对称与重复图案、预计算缓存、昂贵查询复用与加速层、运动模糊、重投影与时域屏幕效果、规则网格 DDA、体素与单元内求交
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。

**做法拆解**

### 当前代码阅读 单 Image pass，思路很短。代码先把每个像素变成一条朝前的 ray，然后根据 ray 的最大横向分量得到 stp，等价于沿穿过二维网格的方向步进。循环 20 次，每一步取当前 pos.xy 所在格子的噪声值作为该格子里星点的 z 偏移。 星点不是逐个对象遍历，而是“每个网格单元有一个随机 z”，时间 offset 让这些 z 值向前滚动。w 根据像素离格子中心的距离做星点形状，c 把同一颗星在 z 方向前后错出 RGB 亮度，形成轻微彩色拖影。最后只做 gamma 输出。 ### 教学拆解建议 - 教学书中适合和 Star Nest、The Universe Within、warp speed 类 shader 对照，说明“点星场、分形体积星场、音乐通道飞行”的差异。 - 可补一张结构图：screen ray -> grid cell -> random z -> local star weight -> RGB offset trail。 - 前端标签应强调“星场采样/网格步进/廉价速度感”，避免误归到物理黑洞。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 学习要点： - 这篇是廉价星场穿越，不是黑洞或星云；空间感来自射线穿过二维网格时…

**独特亮点**

用“2D 网格 + 每格随机深度”替代全量星体循环，能快速生成大量星点。；星点权重可由格子内局部坐标控制，避免为每颗星保存半径。；RGB 在深度上错相可以制造廉价的速度拖影。

**学习动作**

- 在源码中定位“曝光、Tone Mapping、Gamma 与调色”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#656 in space / 极坐标线场与行星地平线合成的太空图形 shader、#713 oklab - optimized color mix / OKLab 感知混色优化演示

**边界与注意**

- 作者也说明这种做法会有网格/采样伪影。
- 不是物理星空或黑洞渲染，标题更多是氛围命名。
- 依赖噪声纹理输入，纯函数复现时需要替换随机源。

### #656 in space / 极坐标线场与行星地平线合成的太空图形 shader

- 原站：https://www.shadertoy.com/view/sldGDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/sldGDf-in_space.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 曝光、Tone Mapping、Gamma 与调色
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_polar_space_lines_planet_horizon_deep）
- 技术标签：平铺、极坐标、对称与重复图案、fBM、Ridged 与多频分形信号、屏幕导数、像素覆盖率与抗锯齿、星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标线场与行星地平线合成的太空图形 shader。它在屏幕空间把坐标转成极坐标，用分区编号、fbm、fwidth 抗锯齿和多频 palette 生成弧形轨道线；再用视线方向构造行星地平线 glow，最后通过 ACES 风格调色把线场和行星光晕合成成科幻空间画面。 在学习地图里，它是“二维图案如何伪装成太空场景”的案例。它的空间感主要来自极坐标弧线、地平线高光和调色，而不是真实三维物理。

**做法拆解**

### 当前代码阅读 公共函数部分提供旋转矩阵、hash/noise/fbm、极坐标转换和颜色函数。fcos 是一个带导数抑制的 cosine： 当参数变化太快时，fwidth 变大，cosine 被压低，减少高频色带 aliasing。这对后面的线场和调色很重要。 get_noise 在屏幕 uv 上生成三通道噪声调制。它先把坐标偏移，再转成极坐标： idx 相当于径向/角向分区编号。后面用 fbm 生成不同层的噪声，让每条轨道带有不同亮度和粗细。 get_lines_color 是线场核心。它同样使用极坐标，把画面组织成围绕某个偏移中心的弧线。细线来自： 这相当于用 sine 画周期线，再用 fwidth 做屏幕空间抗锯齿。后续 ld、ld2 通过 fract 和 smoothstep 制造沿弧线断续变化的亮段。噪声 n 决定哪些线段更亮、哪些更暗。 颜色通过 getColor 的多频 cosine palette 生成，再和蓝色高光 col2 混合。由于 getColor 里叠了多组频率 1、3.1、5.1、17.1 等，线条会有非常丰富的彩色相位。 planet 函数负责行星边缘。它没有求真实球体交点，而是用视线方向和远距离点计算一个地平线标量 dtp，再构造多层 glow： 高指数层形成锐利白亮边缘，低指数层形成宽彩色辉光。cineshader_alpha 则根据地平线形状输出 alpha。 主函数组合线场和行星： 最后使用 ACES fitted 调色和额外平方混合，让高光更亮、更像电影感太空图形。 ### 教学拆解 建议按六步读： 1. 先读 ToPolar 和 divx。空间线条其实来自极坐标分区。…

**独特亮点**

极坐标是构造轨道、雷达、星环和科幻 UI 线条的核心工具。；对高频 sine 线条使用 fwidth 可以显著减少闪烁。；多层 pow(hori,n) 能构造锐边 + 宽光晕的地平线效果。；多频 cosine palette 适合做丰富但统一的科幻色彩。；ACES/tone map 放在末端能把过曝高光压得更像电影画面。

**学习动作**

- 在源码中定位“曝光、Tone Mapping、Gamma 与调色”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#848 Interstellar / 高效的星场穿越效果、#713 oklab - optimized color mix / OKLab 感知混色优化演示

**边界与注意**

- 场景主要是屏幕空间构图，不是真实轨道、星球体积或大气散射。
- 代码较长且参数经验化，定向美术调整需要拆出模块。
- 注释提到 AMD/Linux fwidth 相关 bug，跨平台预览要关注导数路径。
