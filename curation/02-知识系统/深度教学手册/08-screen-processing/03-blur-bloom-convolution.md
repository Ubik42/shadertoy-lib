# 8.3 卷积、模糊、Bloom 与邻域核

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

掌握 separable blur、权重核、半径、降采样和高亮提取。

## 学习定位

### 要掌握的概念

- 卷积、模糊、Bloom 与邻域核
- 掌握 separable blur、权重核、半径、降采样和高亮提取。

### 练习目标

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #19 GLOW TUTORIAL / 极简 glow 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。 | [doc](../../../01-深读源文档/逐篇分析/3s3GDn-GLOW_TUTORIAL.md) |
| #854 Photoshop blends / GLSL 图层混合公式库 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0） | Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点… | [doc](../../../01-深读源文档/逐篇分析/XdS3RW-Photoshop_blends.md) |
| #968 SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。 | [doc](../../../01-深读源文档/逐篇分析/XtdSDn-SmoothLife_L_.md) |
| #373 Buffer pass bloom / buffer atlas 版 bloom pipeline | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。 | [doc](../../../01-深读源文档/逐篇分析/lsBfRc-Buffer_pass_bloom.md) |
| #260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | 已深读，已有二次复查记录（reviewed_visual_and_code_crt_multipass_tutorial） | 一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。 | [doc](../../../01-深读源文档/逐篇分析/DtscRf-GM_Shaders_CRT.md) |
| #448 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。 | [doc](../../../01-深读源文档/逐篇分析/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| #813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。 | [doc](../../../01-深读源文档/逐篇分析/WtXfDs-Face_Generator_.md) |
| #604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | 已深读，已有二次复查记录（reviewed_visual_and_code_mnist_cnn_shader_deep） | 一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，… | [doc](../../../01-深读源文档/逐篇分析/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |

### 横向比较顺序

- 屏幕空间过滤与后处理：12 个。先读 #19 GLOW TUTORIAL / 极简 glow 教学 shader、#479 edge glow / 视频后处理边缘发光 shader、#136 Radial Blur / 经典径向模糊 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 反馈纹理与状态生命周期：2 个。先读 #968 SmoothLife(L) / SmoothLife 连续细胞自动机实现、#813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 外部媒体与紧凑数据解码：1 个。先读 #604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 音频采样、合成与音画同步：1 个。先读 #20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 完整场景与异构模块组织：1 个。先读 #153 Alien corridor / 多 pass 异星有机走廊，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

本章学习目标：掌握 separable blur、权重核、半径、降采样和高亮提取。

## 本章技术分布

- Shader 数量：18
- 难度范围：1-5
- 角色结构：教程 7，参考 4，核心 3，进阶 3，封顶 1
- 预览能力：完整可预览 17，视觉可预览 1
- 整理质量：初次深读 18，二次复查 18，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 平铺、极坐标、对称与重复图案 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| 扭曲、弯曲、位移与非严格距离场 | 3 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 景深、CoC、Bokeh 与镜头采样 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| CRT、Glitch、像素化与显示设备模拟 | 2 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 固定反弹路径追踪与材质散射 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 无状态粒子场、视差层与程序星点 | 1 |
| 星空、星云、行星与弯曲射线路径 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 屏幕空间过滤与后处理（12）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 平铺、极坐标、对称与重复图案、曝光、Tone Mapping、Gamma 与调色、景深、CoC、Bokeh 与镜头采样。 本章目标仍然是：掌握 separable blur、权重核、半径、降采样和高亮提取。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #19 GLOW TUTORIAL / 极简 glow 教学 shader | 1 | 教程 | pow(radius / distance, intensity) 是快速做 UI 光点、法术光晕、metaball 预览的基础形状。；先按屏幕宽高比修正坐标，圆形 glow 才… |
| #479 edge glow / 视频后处理边缘发光 shader | 2 | 教程 | 对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。；Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。；视频后处理 … |
| #136 Radial Blur / 经典径向模糊 shader | 2 | 教程 | 径向模糊可以不需要复杂卷积，只要沿 center；uv 方向重复采样并累加。；在 blur 前先做 uv deformation，会让模糊条带更有流动感，而不是单纯线性拉伸。；每… |
| #842 Gaussian Blur / 单 pass 视频高斯模糊示例 | 2 | 教程 | 用 normpdf() 生成对称 kernel，比手写权重更容易调 sigma。；用 iMouse.x 做处理前后分屏，适合滤镜教学和调参。；单 pass 二维卷积便于理解，但应… |
| #448 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 3 | 教程 | 大半径 blur 可以在中间 mip level 做，采样数按 2^LOD 近似平方下降。；textureLod 明确指定 mip，避免自动 LOD 破坏核宽控制。；高斯权重仍按… |
| #260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | 3 | 教程 | CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。；子像素 mask 可以用 … |

### 反馈纹理与状态生命周期（2）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期。 本章目标仍然是：掌握 separable blur、权重核、半径、降采样和高亮提取。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #968 SmoothLife(L) / SmoothLife 连续细胞自动机实现 | 4 | 进阶 | 连续 cellular automaton 文档应先说明状态通道含义和卷积半径。；ring/disk 两类邻域可以在同一卷积循环里同时累积。；用 sigmoid 代替硬阈值能把 … |
| #813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 5 | 参考 | 小神经网络可以拆成多个 buffer pass，把每层特征图写进纹理再给下一层读取。；skip 式 tile 管理能在同一屏同时运行许多独立 latent sample。；用逆误… |

## 案例详解

### #19 GLOW TUTORIAL / 极简 glow 教学 shader

- 原站：https://www.shadertoy.com/view/3s3GDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/3s3GDn-GLOW_TUTORIAL.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：1 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、预计算缓存、昂贵查询复用与加速层、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。

**做法拆解**

### 当前代码阅读 这个 shader 是单点 2D glow 教程。Image pass 先把屏幕坐标归一化到中心，并按宽高比修正 y 方向，得到 pos。核心亮度来自 1.0 / length(pos)，也就是离发光源越近越亮、外侧逐渐衰减的双曲线。 后面两个参数实际就是半径和强度：半径通过把距离倒数乘 0.1 控制整体范围；强度通过 pow(dist, 0.8) 改变衰减曲线。代码注释里给出的通用函数等价于 pow(radius / dist, intensity)。最终把亮度乘以橙色，再用 1.0 - exp(-col) 做简单 tonemapping，避免中心无限曝白。 Common pass 只保留 MIT 许可文本，没有参与渲染逻辑。 ### 教学拆解建议 - 为手册补一个“analytic glow vs bloom”的对照小节。 - 提供带 epsilon 的安全版函数，并加入 radius/intensity 的可调练习。 - 后续和 lsBfRc 一起讲，让读者看到解析光晕和 buffer bloom 的工程差异。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 1，定位：教程样本。 学习说明： 一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。 学习要点： - 这是解析式单点 …

**独特亮点**

pow(radius / distance, intensity) 是快速做 UI 光点、法术光晕、metaball 预览的基础形状。；先按屏幕宽高比修正坐标，圆形 glow 才不会被拉伸。；指数 tonemap 能自然压住中心高亮，比直接 clamp 更柔和。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#854 Photoshop blends / GLSL 图层混合公式库、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#136 Radial Blur / 经典径向模糊 shader

**边界与注意**

- 这是解析单点 glow，不是基于亮部提取的屏幕后处理 bloom。
- 中心距离为 0 附近依赖浮点极值和 tonemap 压制，生产代码通常会加 epsilon。
- 只有一层颜色和一层衰减，复杂光效还需要噪声、遮挡或多源叠加。

### #854 Photoshop blends / GLSL 图层混合公式库

- 原站：https://www.shadertoy.com/view/XdS3RW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdS3RW-Photoshop_blends.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：3 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：景深、CoC、Bokeh 与镜头采样、Shaping、阈值、Mask 与图层混合、运动模糊、重投影与时域屏幕效果、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。

**做法拆解**

### 当前代码阅读 单 Image pass，采样 iChannel0 作为上层 source，采样 iChannel1 作为下层 destination。uv 被映射为 5x5 网格，id = floor(uv.x*5) + floor(uv.y*5)*5 决定当前像素使用哪一个 blending mode。 源码实现了 25 种混合模式：darken、multiply、colorBurn、linearBurn、darkerColor、lighten、screen、colorDodge、linearDodge、lighterColor、overlay、softLight、hardLight、vividLight、linearLight、pinLight、hardMix、difference、exclusion、subtract、divide、hue、color、saturation、luminosity。 暗/亮类公式大多是 RGB 分量级操作；overlay、softLight、hardLight 这类对比模式会根据 source 或 destination 的亮度分段；hue/color/saturation/luminosity 先用 rgb2hsv / hsv2rgb 或亮度估计拆分颜色属性，再把某一属性从 source 迁移到 destination。 ### 教学拆解建议 - 在 texture-media 章节增加 blend mode 家族表，并标出 source/destination。 - 补 alpha、premultiplied alpha、linear/gamma space 的注意事…

**独特亮点**

把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。；用网格 id 驱动 blend(s,d,id)，可以在一个 shader 中做公式对照和调试。；对颜色属性类混合，先转换到 HSV 或显式计算 luminance，再替换目标属性。；screen = s + d；s*d、multiply = s*d、difference = abs(d-s) 这类公式可直接作为后处理工具函数保存。；本地纹理镜像让它成为可离线复查的 texture-media 样本。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#19 GLOW TUTORIAL / 极简 glow 教学 shader、#136 Radial Blur / 经典径向模糊 shader、#93 [SH16B]Escape / 高速隧道逃离场景、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline

**边界与注意**

- 没有抗除零保护，colorBurn、colorDodge、divide 等公式在极端输入下可能溢出或产生过曝。
- 预览图没有标注每个格子的模式名称，学习时需要结合源码中的 id 顺序。
- 只展示 RGB 纹理合成，不处理 alpha、预乘 alpha 或线性/伽马空间差异。

### #968 SmoothLife(L) / SmoothLife 连续细胞自动机实现

- 原站：https://www.shadertoy.com/view/XtdSDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtdSDn-SmoothLife_L_.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：4 / 进阶，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 保存并迭代状态，Image pass 把状态映射成颜色。Buffer A 的状态通道含义很明确：x 是当前细胞值，y/z 存外环和内盘卷积结果。convolve 对半径 r.x=10、r.y=3 的邻域求积分，分别得到 ring 与 disk 的平均占用率。 SmoothLife 规则由四个阈值 b1/b2/d1/d2 和两个平滑宽度 alpha_n/alpha_m 定义。transition_function 用 sigmoid 组合 birth/survival 曲线，再以 dt=0.30 更新 color.x += dt * (2*transition - 1)。空格或前 10 帧会用 hash 加 texture 初始化；鼠标可画环形扰动；上下键用于清空或查看 transition function。Image pass 用 buffer.x/y/z 给细胞、外环、内盘上色，并用相邻采样增强边缘发光。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 4，定位：进阶样本。 学习说明： 一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。 学习要点： - 连续 cellular automaton 文档应先说明状态通道含义和卷积…

**独特亮点**

连续 cellular automaton 文档应先说明状态通道含义和卷积半径。；ring/disk 两类邻域可以在同一卷积循环里同时累积。；用 sigmoid 代替硬阈值能把 Life 规则推广到连续密度场。；交互调试键可以显示 transition function 或重置场，便于调参。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...、#93 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 朴素卷积双循环代价随半径平方增长，分辨率高时很贵。
- 初始纹理和随机场会显著影响短时间截图形态。
- 规则参数很敏感，稍微改动可能从活跃图案变成全灭或全满。

### #373 Buffer pass bloom / buffer atlas 版 bloom pipeline

- 原站：https://www.shadertoy.com/view/lsBfRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsBfRc-Buffer_pass_bloom.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

**做法拆解**

### 当前代码阅读 这是三 pass bloom 演示。Buffer A 先生成 HDR 源图：getSquare、getCircle、getTriangle 按屏幕比例画三个基础形状，并给它们远高于 1 的 RGB 强度。输出前用 pow(color, 1/2.2) / colorRange 把高动态范围折进 buffer。 Buffer B 负责模糊。makeBloom 接收 lod 和 tile offset，从 Buffer A 的指定 mip 层读取一个 10x10 核，权重是基于距离的高次衰减。它把不同 lod 的模糊结果分别写入一个贴图 atlas 的不同位置，等于手工构造多尺度 bloom 金字塔。 最终 Image pass 通过 bloomTile 从 Buffer B 的不同 atlas tile 取回 lod 2 到 lod 6 的模糊结果，远层权重更高。原始颜色和 bloom 都转回线性空间后相加，再 gamma 回来，并用 Jodie Reinhard tonemap 压缩亮度。 ### 教学拆解建议 - 和 3s3GDn 做一页并列案例，标出“解析辉光”和“后处理 bloom”的流程差异。 - 拆出 bloom atlas 布局示意，解释每个 lod tile 的位置和权重。 - 复查是否能在本地查看器里展示 Buffer A、Buffer B、Final 三个阶段截图。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cube…

**独特亮点**

把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。；源图用 colorRange 折叠 HDR，合成时再还原，是在 LDR buffer 中保留亮度范围的常见技巧。；远 lod 权重更高可扩大光晕半径，同时保留近处清晰边缘。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#19 GLOW TUTORIAL / 极简 glow 教学 shader、#754 Sparks from fire / 纯 2D 火星素材生成 shader

**边界与注意**

- Tile offset 和 lod 权重都是硬编码，换分辨率或换布局需要同步修改。
- 这个 demo 的源形状非常干净；真实场景还需要亮部阈值、曝光和抗闪烁策略。
- gamma/linear 转换分散在多个 pass 中，移植时容易重复或漏做。

### #260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程

- 原站：https://www.shadertoy.com/view/DtscRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtscRf-GM_Shaders_CRT.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_crt_multipass_tutorial）
- 技术标签：CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。

**做法拆解**

### 当前代码阅读 这是三段管线：Buffer A 生成原始发光图案，Buffer B 做 CRT 屏幕模拟，Image 做 bloom。Image pass 的 iChannel0 读取 Buffer B；它还声明了 Buffer A 输入在 channel 1，但当前 image.glsl 实际没有使用。 Buffer A 是 color pass，基于 Cosmic 一类极简循环写法：循环 10 次生成旋转弧线，按距离和角度衰减累加颜色，并 clamp 到 0..1。它只是教程中的源图像，不是 CRT 逻辑本身。 Buffer B 是 CRT pass。它先把 uv 从 -1 到 1 映射，按 SCREEN_CURVATURE 做桶形弯曲，再用 pow(edge.x * edge.y, SCREEN_VIGNETTE) 做边缘暗角。MASK_SIZE 控制像素 cell 尺寸，subcoord = coord * vec2(3,1) 把一个 cell 切成 RGB 三个子像素，用 mod(floor(subcoord.x), 3.0) 生成红/绿/蓝 mask。色差通过左右偏移采样，绿色通道反向偏移。最后叠加横向 pulsing。 Image pass 是 bloom：以 golden-angle 旋转采样 32 个点，半径 BLOOM_RADIUS，按 1-i/BLOOM_SAMPLES 衰减，再加回 base sample。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image…

**独特亮点**

CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。；子像素 mask 可以用 floor(subcoord.x) mod 3 生成，不需要贴图。；色差可只对 RGB 某些通道做偏移采样，成本低且观感明显。；Bloom 放在 CRT pass 后，可以让 mask 和色差后的亮部继续扩散。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#336 Hex Glitch / 复杂的六边形故障/干扰 shader、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#19 GLOW TUTORIAL / 极简 glow 教学 shader

**边界与注意**

- Buffer A 是演示图案，真实项目里应替换为游戏/视频源。
- Image pass 声明了 Buffer A 输入但不使用，后续可清理或在文档中标注为冗余输入。
- 当前本地源码未见明确开源许可证，知识库中按教程学习条目处理。

### #448 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader

- 原站：https://www.shadertoy.com/view/ltScRG
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltScRG-Single-pass_gaussian_blur_-_fast.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。

**做法拆解**

### 当前代码阅读 单 Image pass，是一个高斯模糊优化技巧。作者说明相对普通实现约 16 倍加速，原因是把高斯采样放在中间 mip level 做。常量 samples=35，LOD=2，所以 sLOD=1<<LOD=4。 gaussian(i) 是标准二维高斯权重，sigma=samples*.25。blur(sp,U,scale) 中并不遍历 35x35，而是令 s=samples/sLOD，实际循环 s*s 次。每个采样偏移 d=vec2(i%s,i/s)*sLOD - samples/2，即以 4 像素为步长覆盖原本 35 像素核；采样时使用 textureLod(..., LOD)，让 mip level 2 自动提供 4x4 区域的预过滤。 因为采样 mip 后 alpha/权重会一起累积，最后返回 O/O.a 做归一化。主函数只把屏幕坐标归一化后调用 blur(iChannel0, U/iResolution.xy, 1/iChannelResolution[0].xy)。 ### 教学拆解建议 - 标签建议：Gaussian blur、mipmap、textureLod、single pass、filter optimization、sampling tradeoff。 - 手册中建议写出采样数从 samples^2 到 (samples/2^LOD)^2 的变化。 - 可和 Three Pass DOF 对比：本条优化单张图模糊，DOF 条目用 alpha 控制空间可变模糊。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动…

**独特亮点**

大半径 blur 可以在中间 mip level 做，采样数按 2^LOD 近似平方下降。；textureLod 明确指定 mip，避免自动 LOD 破坏核宽控制。；高斯权重仍按原始像素偏移计算，保持核形状语义。；输出除以累计 alpha/权重，能修正采样权重总和。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#842 Gaussian Blur / 单 pass 视频高斯模糊示例、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程

**边界与注意**

- 依赖输入纹理有 mipmap；没有 mip 时效果不成立。
- mip 预过滤会牺牲精确高斯，适合视觉 blur，不适合严格图像处理。
- 单 pass 仍是二维核采样，极大半径时可考虑 separable 或 multi-pass。

### #813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader

- 原站：https://www.shadertoy.com/view/WtXfDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtXfDs-Face_Generator_.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。

**做法拆解**

### 当前代码阅读 多 pass，MIT。Image 注释直接说明这是训练在 FFHQ downsampled 到 32x32 上的 generator。网络结构是：32 维正态潜变量，dense 到 64，reshape 为 4x4x4，然后三次 2x upscale + 3x3 conv + leaky ReLU，最后 1x1 conv 输出 RGB。 Common 里放了通用卷积和所有权重。conv2d(in_coord,b,w,upscale) 对输入纹理做 3x3 采样，每次输出 4 个通道。skip 和 _skip 用当前层级 l 把屏幕切成许多小 tile：每个 tile 的有效区域是 2^l 大小，外加间隔；g_coord 是网格中第几张脸，l_coord 是该脸内部坐标。 Buffer B 是 dense 层。gaussian_rand 先用 hash 生成两个随机数，再按秒插值，并通过 inv_error_function 近似转为高斯分布。每个 tile 对应一个 32 维 z，随后归一化到固定长度。根据 l_coord.x + 4*l_coord.y 选择 16 组 dense 权重，把 z 映射到 4x4x4 特征图并做 leaky ReLU。 Buffer C 对 Buffer B 做第一层 2x 上采样卷积，层级从 4x4 到 8x8。Buffer D 对 Buffer C 做第二层，上到 16x16。Image pass 再对 Buffer D 做第三层，上到 32x32，并使用 to_rgb 和 to_rgb_bias 做最后的 1x1 RGB 输出。 最终 fragCoord.…

**独特亮点**

小神经网络可以拆成多个 buffer pass，把每层特征图写进纹理再给下一层读取。；skip 式 tile 管理能在同一屏同时运行许多独立 latent sample。；用逆误差函数把 hash 均匀随机数近似映射到正态分布，适合 shader 内生成 latent。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#968 SmoothLife(L) / SmoothLife 连续细胞自动机实现、#604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#93 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 输出只有 32x32，人脸细节主要靠训练权重先验，放大后会明显模糊。
- 权重大量内嵌在 GLSL 常量数组中，可读性和手工维护成本都很高。

### #604 Handwritten Digit Recognizer CNN / 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...

- 原站：https://www.shadertoy.com/view/msVXWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/msVXWD-Handwritten_Digit_Recognizer_CNN.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mnist_cnn_shader_deep）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 9，texture 1；预览 完整可预览

**为什么读它**

一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，Buffer D 把 80 个特征接入 10 类全连接输出，Image pass 计算 softmax、argmax，并把输入层、卷积层、池化层、全连接层、输出概率和预测结果画成一个可交互的网络可视化界面。 在学习地图里，它不是用来学习漂亮材质，而是用来理解“纹理作为张量存储”“fragment shader 作为并行计算 kernel”“多 pass 作为计算图阶段”的案例。它和流体反馈 shader 属于同一类底层能力：都在用 buffer 保存状态，只是一个保存物理场，一个保存神经网络特征图。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B/C/D + Image 的交互 CNN。Common 定义了网络常量：输入是 28x28，第一层 8 个 feature map，第二层 5 个 feature map，类别数 10，并保存 MNIST 归一化用的 mean/std。源码注释写明这是一个预训练 MNIST CNN，共 2023 个可训练参数，训练准确率约 98%。这些信息决定了它是一个小而完整的分类器。 Buffer A 是输入绘图缓冲。鼠标按下时，它在画布区域附近用平滑圆形笔刷累积白色笔迹；新一次点击会清掉旧输入。这个 pass 把“交互绘制”转成后续网络可以读取的 28x28 灰度图。 Buffer B 负责第一层卷积和第一层最大池化。源码把 5x5 卷积核权重硬编码在 shader 里，并按屏幕坐标把不同 feature map 放在不同区域。卷积输出经过 ReLU。由于同一个 pass 还要基于上一帧结果做 max pooling，作者采用两帧处理：先写卷积图，下一帧再从 iChannel1 读取卷积图，取 2x2 最大值得到 8x12x12 的池化特征。Buffer B 还会在右侧把 28x28 input layer 像素化显示出来。 Buffer C 做第二层卷积和第二层最大池化。它从 Buffer B 读取 8 个 12x12 的 pooled feature map，再用硬编码权重生成 5 个 8x8 卷积特征，随后用同样的反馈方式池化为 5x4x4。这里能看到 shader 与深度学习框架的最大差异：没有动态张量、没有矩阵库、没有循环抽象，网络拓扑直接被写成坐标…

**独特亮点**

多 pass 可以把屏幕纹理当成小型张量存储，用像素区域划分网络层。；简单 CNN 的权重可以直接硬编码在 shader 中，适合教学和可视化。；用 Buffer A 累积鼠标输入，可以做手写板、涂鸦、粒子编辑器等交互状态。；显示中间特征图比只显示最终预测更适合讲解模型如何工作。；反馈 buffer 可以把同一 pass 分成“先写卷积、后读池化”的两帧计算流程。；Shadertoy 的 UI 绘制能力可以把计算结果包装成教学仪表盘，而不只是输出最终颜色。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#813 Face Generator / 把小型 FFHQ 生成器完整写进 GLSL 的 shader、#968 SmoothLife(L) / SmoothLife 连续细胞自动机实现、#93 [SH16B]Escape / 高速隧道逃离场景、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

**边界与注意**

- 网络规模很小，权重固定，不适合扩展成通用深度学习运行时。
- 输入区域和特征图布局强依赖屏幕坐标。
- 它适合教学演示，不适合作为可靠的生产级数字识别器。

### #842 Gaussian Blur / 单 pass 视频高斯模糊示例

- 原站：https://www.shadertoy.com/view/XdfGDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdfGDH-Gaussian_Blur.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_video_gaussian_blur）
- 技术标签：Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。

**做法拆解**

### 当前代码阅读 代码只有 Image pass，输入是一个本地已镜像的 .ogv 视频。normpdf(x, sigma) 计算一维高斯权重，mainImage() 中设置 mSize=11、kSize=5、sigma=7.0，先生成对称一维 kernel，再对 kernel 求归一化系数 Z。 真正模糊时，它用两层循环遍历 [-5,5] 的邻域，用 kernel[kSize+j] * kernel[kSize+i] 作为二维权重采样 iChannel0。最后除以 Z*Z 得到归一化颜色。因为 kernel 是一维乘积，数学上可分离；这里一次性做 121 次 texture sample，写法清楚但性能不优。 鼠标逻辑很简单：fragCoord.x < iMouse.x 时直接输出原视频，否则输出模糊结果。默认没有鼠标时可能全屏显示模糊区域，因此缩略图如果刚好取到暗帧，会显得像黑屏。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: video c3a0...34c.ogv | - | ### 教学拆解建议 - 可作为模糊滤镜教学样本，不需要二次深读。 - 如果后续开发 preview 滤镜对照功能，可用它验证 video 纹理采样和鼠标分屏。 - 优化版本建议单独生成 two-pass Gaussian blur 条目，和此条对照。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊…

**独特亮点**

用 normpdf() 生成对称 kernel，比手写权重更容易调 sigma。；用 iMouse.x 做处理前后分屏，适合滤镜教学和调参。；单 pass 二维卷积便于理解，但应在性能版本里拆成横向/纵向两 pass。；对视频输入做滤镜时，先确认 sampler 的 vflip、wrap 和 frame timing。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#448 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#136 Radial Blur / 经典径向模糊 shader

**边界与注意**

- 当前实现每像素 121 次采样，实时性能不如 separable blur。
- 没有边缘保护、深度保护或亮度阈值，因此只是普通图像模糊，不是 bloom。
- 缩略图黑场来自视频帧和交互状态，不能代表算法本身坏掉。

### #939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

- 原站：https://www.shadertoy.com/view/XsKGRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsKGRW-Full_Scene_Radial_Blur.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个展示全场景径向模糊/god rays 后处理的 shader。Buffer A 只负责提供高对比 raymarched lattice，Image pass 沿屏幕焦点方向重复采样并衰减累积，让整个场景像被强光从焦点向外拉伸。

**做法拆解**

### 当前代码阅读 两 pass。Buffer A 生成底图场景：map 是正弦 lattice 表面，带小 bump 和三平面纹理；logBisectTrace 用 Nimitz 风格 log-bisection 追踪难命中的超越函数表面；命中后使用四面体法线、tri-planar bump、AO、soft shadow、fresnel 和暖色背景。相机沿 camPath(iTime) 前进，并把 ray 随时间旋转。 Image pass 才是作品重点。它从当前像素 uv 出发，计算指向伪光源焦点的 dTuv，先取原图 0.25，再用 SAMPLES = 24 沿径向方向逐步采样 iChannel0，每次乘以衰减中的 weight。采样前用 hash jitter 打散 banding，最后乘一个以焦点为中心的 spotlight，再 smoothstep 和 sqrt。 ### 教学拆解建议 - 标签建议：radial blur、god rays 近似、屏幕空间后处理、sample jitter、log bisection、lattice 底图。 - 手册中应用一张采样路径图解释 uv -> dTuv -> weighted accumulation。 - 可与真实体积光区分：本条没有深度遮挡和散射积分。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 4，定位：进…

**独特亮点**

径向 blur 最好拆成独立 Image pass，输入可以是任意场景 buffer。；每个像素沿 uv；focus 方向多次回采样即可得到 god rays 基础形态。；少样本 radial blur 必须加 jitter，否则会出现明显条带。；blur 场景底图应保持简单高对比，复杂材质会被拖影吞掉。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#93 [SH16B]Escape / 高速隧道逃离场景、#336 Hex Glitch / 复杂的六边形故障/干扰 shader、#754 Sparks from fire / 纯 2D 火星素材生成 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline

**边界与注意**

- 焦点跟随的是伪光源屏幕偏移，不是真实投影出来的灯位。
- 后处理不会考虑遮挡体积，只是屏幕空间拖影。
- 24 次采样对全屏后处理仍有成本，移动端需要降样本或分辨率。

### #20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例

- 原站：https://www.shadertoy.com/view/3sBBRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：球、平面、盒与解析最近命中、性能预算、压缩表达与 Demoscene、音频纹理、频谱分析与音画映射、固定反弹路径追踪与材质散射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 box、frontocta、octaedge、insidedist 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：426 - GLSL 字节数：12764 - 主要函数名：box, frontocta, insidedist, mainImage, octaedge, rnd, rnd23, rnd31, rnd33, rot, sat - bufferReads: 0 - textureSamples: 2 - loops: 4 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer…

**独特亮点**

用极少的解析 primitive 组合出可反复重构的空间，适合 4k intro 和短代码演出。；Buffer A 负责高成本 path tracing，Image pass 只做 bloom、调色和淡入淡出，pass 分工清晰。；多次 bounce 不一定要完整通用材质系统，固定几何和固定演出镜头可以大幅压缩代码。；SoundCloud 在在线版本里主要承担配乐/同步，学习时应把几何与时间轴先拆出来。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#93 [SH16B]Escape / 高速隧道逃离场景、#19 GLOW TUTORIAL / 极简 glow 教学 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #406 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader

- 原站：https://www.shadertoy.com/view/lstSRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/lstSRS-Gargantua_With_HDR_Bloom.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_gargantua_lensing_hdr_bloom_quality）
- 技术标签：星空、星云、行星与弯曲射线路径、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 4，image 1；input buffer 8，texture 2；预览 完整可预览

**为什么读它**

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

**做法拆解**

### 当前代码阅读 多 pass 结构。Buffer A 是主黑洞渲染，定义 ITERATIONS 200 和 TEMPORAL_AA。WarpSpace 在每一步把 ray direction 拉向奇点，近似引力透镜；GasDisc 用 torus/噪声定义吸积盘密度与颜色；Haze 给盘周围加发光雾。主循环逐步 WarpSpace、前进、采样 GasDisc/Haze，形成弯曲盘面。 Buffer B 做多 octave bloom 抓取；Buffer C/D 做横向和纵向高斯模糊；Image 用 bicubic 读取 bloom，GetBloom 分多尺度叠加，再加回主色。作者描述也强调高质量 bloom 是正确观感的关键。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。 学习要点： - 黑洞视觉可用每步向奇点偏折 ray direction 近似实现；它不是严格广义相对论模拟，但足以产生强烈的引力透镜观感。 - 吸积盘由 torus 距离、噪声密度和径向颜色共同塑形，Haze 负责补足黑…

**独特亮点**

黑洞视觉可用每步向奇点偏折 ray direction 近似实现。；吸积盘用 torus 距离和噪声密度组合即可建立基础形态。；高亮天体效果需要多尺度 bloom，不只是提高曝光。；temporal AA 能降低高迭代采样的颗粒感。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#153 Alien corridor / 多 pass 异星有机走廊、#93 [SH16B]Escape / 高速隧道逃离场景、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline

**边界与注意**

- 引力透镜是视觉近似，不是严格相对论光线追踪。
- 没有背景星场，作者也在描述中提到未来可加。
- 多 pass bloom 对本地渲染顺序和精度较敏感。

### #93 [SH16B]Escape / 高速隧道逃离场景

- 原站：https://www.shadertoy.com/view/4lcGWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lcGWr-_SH16B_Escape.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_depth_blur）
- 技术标签：平铺、极坐标、对称与重复图案、运动模糊、重投影与时域屏幕效果、Buffer 管线、反馈初始化与状态生命周期、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。

**做法拆解**

### 当前代码阅读 Buffer A 是完整的 SDF 隧道场景。path(z) 用正弦横向摆动定义轨道中心线，map 在局部路径坐标里组合圆形隧道壁、两侧轨道/电缆、小圆柱、箱体和灯带，并用全局 matid 区分材质。intersect 做 128 步 raymarch，命中距离同时写入 alpha，供后处理使用。 着色阶段用三平面纹理 texcube 给隧道和道具贴噪声纹理，再叠加法线、AO、漫反射、镜面和灯光。相机沿路径以 iTime*8 前进，视线也沿路径前方取样，因此原作应该是高速逃离通道。 Image pass 不重新渲染几何，而是读取 iChannel2 的 Buffer A。它借鉴 mu6k 的 motion blur：先读当前像素的颜色和深度 fb.w，用 1/fb.w*.1 控制模糊幅度，再用噪声扰动后的 5 个径向缩放坐标采样，最后做 gamma 和混合。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。 学习说明： 一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。 学习要点： - 这条是 SDF 通道场景 + alpha 深度径向 motion blur 的多 pass 案例，本地白屏主要服务于后处理链路诊断。 - …

**独特亮点**

多 pass 后处理可以把 raymarch 命中距离写进 alpha，后续按深度控制 blur、fog 或曝光。；隧道类场景适合先用 path(z) 定义中心线，再把采样点减去路径偏移，几何就能自然沿轨道弯曲。；小型 demoscene 场景可用全局 matid 在 distance function 中传递材质编号，减少结构体开销。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#153 Alien corridor / 多 pass 异星有机走廊、#336 Hex Glitch / 复杂的六边形故障/干扰 shader、#854 Photoshop blends / GLSL 图层混合公式库

**边界与注意**

- 当前本地预览是异常白屏，知识库保留源码判断，但视觉归纳不能按截图展开。
- 作品对 Buffer A 的 alpha 深度和 Image pass 输入顺序敏感，本地渲染器后续需要重点复查该类后处理链路。

### #136 Radial Blur / 经典径向模糊 shader

- 原站：https://www.shadertoy.com/view/4sfGRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGRn-Radial_Blur.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_radial_blur_iq_restricted）
- 技术标签：平铺、极坐标、对称与重复图案、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个经典径向模糊 shader。它先用时间正弦扰动变形纹理采样坐标，再从当前像素沿中心方向做 64 次累积采样，得到向中心坍缩/向外拉伸的高速模糊效果。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张 repeat+mipmap 纹理。deform(p) 用 sin(time+p) 生成二维扰动，再按 sqrt(1+r*r) 拉伸 uv，最后采样 iChannel0 并交换通道为 yxx，形成偏红白的基础纹理。 mainImage 把像素坐标归一化到 [-1,1]，计算从当前点指向中心的步进 d=(0-p)/64。循环 64 次从当前 uv 向中心推进，每次调用 deform(s) 并用逐步衰减的权重 w*=.99 累加。最后整体乘 3.5/64 做亮度归一。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg | 0:4dfGRr | ### 教学拆解建议 - 在查看器里替换不同输入纹理，观察径向 streak 的可控范围。 - 抽出通用 radial blur 模板，和 postprocess 类 shader 建立交叉链接。 - 如果用于生成改写，需要改成自有纹理和自有实现。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。 学习说明： 一个经典径向模糊 sh…

**独特亮点**

径向模糊可以不需要复杂卷积，只要沿 center；uv 方向重复采样并累加。；在 blur 前先做 uv deformation，会让模糊条带更有流动感，而不是单纯线性拉伸。；每次采样权重略微衰减，可以让中心附近更亮、外侧更柔和。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#854 Photoshop blends / GLSL 图层混合公式库、#19 GLOW TUTORIAL / 极简 glow 教学 shader、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#93 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 效果依赖输入纹理，本地资源缺失时只剩算法框架。
- 没有边界保护和色彩管理，强亮区容易过曝。
- 源码注释写明只作教育展示，不能直接用于商业或非商业产品/项目；知识库中仅作为学习参考。

### #153 Alien corridor / 多 pass 异星有机走廊

- 原站：https://www.shadertoy.com/view/4slyRs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slyRs-Alien_corridor.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

**做法拆解**

### 当前代码阅读 Buffer A 负责真正的 raymarch。distfunc 先按 z 轴扭曲坐标，把平面走廊和重复柱体混合。走廊主体由 planesDistance - abs(pos.y) 控制上下边界，叠加高度贴图造成不平；柱体通过重复空间 mod 放置小球/椭球，尺寸随时间和 z 变化。smin 把走廊与柱体平滑融合，得到有机连接。 命中后，代码用噪声贴图做 heightmap/bumpmap，按高度和 mask 在绿蓝地面色与红色柱体之间混合。光照包含 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是三个半径递增的 5x5 blur pass，Image 再把原图和模糊结果按暗角混合，形成 bloom 和 vignette。 ### 教学拆解建议 - 标签建议：多 pass、异星走廊、有机 SDF、噪声 bump、rim light、bloom blur chain、vignette。 - 教学中应把 Buffer A 的几何/材质和 B/C/D/Image 的后期流程分开。 - 可与 Biomine、Cloudy Shapes、后处理 bloom 章节互相索引。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。 学习说明： 一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平…

**独特亮点**

有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。；将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。；三段模糊链再平方叠加，是简单但有效的 bloom 做法。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#93 [SH16B]Escape / 高速隧道逃离场景、#406 Gargantua With HDR Bloom / 四 pass 的 Gargantua 黑洞复刻 shader、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline

**边界与注意**

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #336 Hex Glitch / 复杂的六边形故障/干扰 shader

- 原站：https://www.shadertoy.com/view/lfscD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/lfscD7-Hex_Glitch.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_glitch_bloom_pipeline_quality）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

**做法拆解**

### 当前代码阅读 结构是 Common + Buffer A + Buffer B + Image。Common 很大，包含坐标变换、六边形 tiling、反立体投影、随机/PCG、颜色空间、blend mode、光谱采样和 separable blur。 Buffer A 的 Render 是主效果：把屏幕坐标转到 view 空间，执行 Cartesian2DToHexagonalTiling，再用 morph、phase、ripple、zoom 和 stereographic-like 变形产生六边形故障体。Interfere 叠加静电噪声、水平/垂直位移和色彩 tint，形成信号干扰。Buffer B 对 Buffer A 做 bloom downsample；Image 再把 bloom upsample 回来、加 vignette。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。 学习要点： - 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。…

**独特亮点**

把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。；RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。；bloom 可以在 shader 多 buffer 中手写 down/up 采样。；phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#93 [SH16B]Escape / 高速隧道逃离场景、#136 Radial Blur / 经典径向模糊 shader

**边界与注意**

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。

### #479 edge glow / 视频后处理边缘发光 shader

- 原站：https://www.shadertoy.com/view/Mdf3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdf3zr-edge_glow.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。

**做法拆解**

### 当前代码阅读 单 Image pass，目标是对视频画面做 Sobel 边缘检测并叠加发光。全局 d = sin(iTime*5)*.5 + 1.5 控制采样核偏移，让边缘光随时间轻微呼吸。 lookup 用当前 uv 加上 dx/dy*d 偏移采样视频，把 RGB 转成 luma。gx 和 gy 是标准 3x3 Sobel 卷积，分别检测水平和垂直梯度。最终 g = gx*gx + gy*gy，g2 = g*(sin(iTime)/2+.5) 作为第二层动态强度，然后把 vec4(0,g,g2,1) 加到原视频颜色上，形成绿/青色边缘辉光。 注释提到使用平方后的梯度是为了掩盖视频噪声，避免弱纹理全部发光。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。 学习要点： - 这篇是单 pass 视频后处理，唯一核心输入是 iChannel0 video；黑屏样张通常表示缺有效视频帧。 - lookup 对视频做偏移采样并转 luma，后续 Sobel 只处理亮度梯度，不处理颜色边缘。 - gx/gy 是标准 3x3 Sobel 卷积，g = gx*gx + gy*gy 用平方梯度压低弱噪声、突出强边缘。 - d = sin(iTime*5)*.5…

**独特亮点**

对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。；Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。；视频后处理 shader 的文档要记录输入类型，否则本地黑屏容易被误判为代码问题。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#260 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#854 Photoshop blends / GLSL 图层混合公式库

**边界与注意**

- 历史截图缺少有效视频内容，前端展示时应配输入帧与输出帧对照。
- 只基于 luma 梯度，没有做阈值、方向色彩或时间滤波，适合轻量 demo。

### #754 Sparks from fire / 纯 2D 火星素材生成 shader

- 原站：https://www.shadertoy.com/view/wl2Gzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/wl2Gzc-Sparks_from_fire.md)
- 学习位置：08 纹理采样与屏幕空间处理 / 卷积、模糊、Bloom 与邻域核
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索、无状态粒子场、视差层与程序星点、云、烟、雾的多尺度密度场、Hash、伪随机与采样序列
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火星，用分层噪声生成烟雾和遮挡，再通过暖色 bloom 与 vignette 得到接近视频素材的火堆火星画面。

**做法拆解**

### 当前代码阅读 Image + Common。Common 提供 hash1_2、hash2_2、noise1_2、noise2_2，都是 2D hash/noise 基础函数。Image pass 定义了粒子尺寸、颜色、运动方向和层数。 fireParticles 在当前 Voronoi cell 中取一个旋转随机点作为火星中心，用两个椭圆 SDF 分别生成核心 spark 和 bloom，并用上下两条随机 smoothstep 曲线控制出现/消失。layeredParticles 叠加 15 层不同 scale/alpha/offset 的粒子，模拟景深和空间厚度。烟雾由 layeredNoise1_2 叠多层噪声，并再用一层噪声挖洞，最后与火星和 vignette 合成。 ### 教学拆解建议 - 标签建议：2D particles、stateless particles、Voronoi cell sparks、smoke noise、bloom ellipse、CC BY。 - 手册中可解释无 buffer 粒子如何靠 cell hash 和时间伪装生命周期。 - 可与真实 particle simulation 对比，说明成本、可控性和 3D 交互的差异。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火…

**独特亮点**

真实火星可以按 Voronoi cell 放置，避免每帧维护粒子状态 buffer。；核心 spark 与 bloom 分开算两个椭圆 SDF，形状更可控。；多层 scale/alpha/offset 叠加能模拟 2D 粒子的空间深度。；烟雾噪声再乘一层噪声挖洞，会比单层雾更自然。

**学习动作**

- 在源码中定位“卷积、模糊、Bloom 与邻域核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#939 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#373 Buffer pass bloom / buffer atlas 版 bloom pipeline、#19 GLOW TUTORIAL / 极简 glow 教学 shader、#854 Photoshop blends / GLSL 图层混合公式库

**边界与注意**

- 没有粒子状态反馈，火星轨迹是程序场近似，不是物理粒子模拟。
- 视角固定为素材式 2D 平面，不能直接放进 3D 场景。
- 原作声明 CC BY 3.0，公开复用需要署名。
