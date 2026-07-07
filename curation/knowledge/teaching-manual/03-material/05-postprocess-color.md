# 3.5 Bloom、景深、运动模糊、色调映射与风格化后期

[返回教学手册目录](../README.md)

所属阶段：材质与画面可信度：光照、透明、PBR 与后处理

理解最终画面如何通过后处理获得摄影感、复古感或插画感。

## 学习定位

### 要掌握的概念

- bloom
- DOF
- motion blur
- tonemapping
- color grading
- CRT/glitch

### 练习目标

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略… | [doc](../../../deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| #590 GLOW TUTORIAL / 极简 glow 教学 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。 | [doc](../../../deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| #628 Photoshop blends / GLSL 图层混合公式库 | 已深读，可直接学习（reviewed_visual_and_code_cc0） | Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点… | [doc](../../../deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| #591 Buffer pass bloom / buffer atlas 版 bloom pipeline | 已深读，可直接学习（reviewed_visual_and_code） | 一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。 | [doc](../../../deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| #333 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。 | [doc](../../../deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| #559 Three Pass DOF Example / 多 pass 景深示例 | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa） | 一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。 | [doc](../../../deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| #581 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。 | [doc](../../../deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| #599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa） | 一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。 | [doc](../../../deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |

### 横向比较顺序

- 纹理、Cubemap、视频与外部媒体：13 个。先读 #628 Photoshop blends / GLSL 图层混合公式库、#333 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader、#581 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：7 个。先读 #618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#591 Buffer pass bloom / buffer atlas 版 bloom pipeline、#559 Three Pass DOF Example / 多 pass 景深示例，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：5 个。先读 #590 GLOW TUTORIAL / 极简 glow 教学 shader、#427 Motion Blur Visualization / 极简 motion blur 教学 shader、#147 Analytic Motionblur 2D / 解析 2D 运动模糊示例，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：5 个。先读 #599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo、#729 Blurry Spheres / 紧凑的单 pass 景深示例、#302 Palette Dithering Test / C64 调色板抖动实验，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 坐标系统、时间驱动与调色：3 个。先读 #449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader、#941 oklab - optimized color mix / 太空、星云或天体视觉效果、#218 Lens Flare Example / 可复用的程序化镜头光斑 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 生成记录，待确认深度（reviewed_code_local_preview_issue_cc_by_nc_sa_3） | One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffe… | [doc](../../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| #941 oklab - optimized color mix / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | oklab - optimized color mix 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess /… | [doc](../../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| #933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | post: bokeh blur, octagon 4pass 是一个图像后处理或屏幕滤镜效果。代码结构属于 multi-buffer renderer，主要技术线索包括 lighting / material shading、postp… | [doc](../../../deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| #899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Pixel Art Aesthetics 是一个Pixel Art Aesthetics 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、tempo… | [doc](../../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| #860 Video Glitch / Video Glitch 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Video Glitch 是一个Video Glitch 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material sha… | [doc](../../../deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| #995 Simpler dither godrays / 图像后处理或屏幕滤镜效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Simpler dither godrays 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、volumetric renderi… | [doc](../../../deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |

本章学习目标：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

## 本章技术分布

- Shader 数量：47
- 难度范围：1-5
- 角色结构：教程 22，核心 15，案例 4，参考 3，进阶 3
- 预览能力：完整可预览 44，媒体缺失 2，视觉可预览 1
- 整理质量：已深读 36，结构化草稿 7，其他生成/未知 4

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 44 |
| 技术实现/运行能力/依赖外部媒体 | 28 |
| 技术实现/后处理/Blur_Gaussian_Bokeh | 27 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 26 |
| 技术实现/音视频与输入/纹理采样 | 24 |
| 技术实现/几何生成/SDF_Raymarching | 23 |
| 技术实现/程序信号/Hash_随机 | 18 |
| 技术实现/音视频与输入/视频输入 | 15 |
| 技术实现/状态与模拟/多 Pass 管线 | 15 |
| 技术实现/后处理/色调映射 | 14 |
| 技术实现/后处理/Bloom_Glow | 14 |
| 技术实现/后处理/色散_RGB Shift | 12 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 纹理、Cubemap、视频与外部媒体（13）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/运行能力/依赖外部媒体、技术实现/音视频与输入/纹理采样。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #628 Photoshop blends / GLSL 图层混合公式库 | 3 | 参考 | 把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。；用网格 id 驱动 blend(s,d,id)，可以在一个 sha… |
| #333 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 3 | 参考 | 像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。；CRT 效果核心组件是 scanline 权重、horizontal filter、scr… |
| #581 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 3 | 教程 | 大半径 blur 可以在中间 mip level 做，采样数按 2^LOD 近似平方下降。；textureLod 明确指定 mip，避免自动 LOD 破坏核宽控制。；高斯权重仍按… |
| #710 Gaussian Blur / 单 pass 视频高斯模糊示例 | 2 | 教程 | 用 normpdf() 生成对称 kernel，比手写权重更容易调 sigma。；用 iMouse.x 做处理前后分屏，适合滤镜教学和调参。；单 pass 二维卷积便于理解，但应… |
| #800 watercolor / 视频水彩风格化 shader | 3 | 核心 | 轮廓和颜色 wash 可以使用不同的梯度版本分别推进。；沿梯度法线采样适合拉出水彩/素描边缘。；颜色层加入随机漂移和纸纹，比单纯模糊更像真实介质。；绿幕式预处理能把视频背景转成纸… |
| #820 VCR distortion / 单 pass 老录像带劣化滤镜 | 3 | 核心 | 用低频时间 window 控制局部水平偏移，可以模拟磁带拉扯。；垂直坐标取 mod() 后整体跳动，能快速做 VCR 同步丢失感。；噪声条、雪花和扫描线分开叠加，调参时更直观。；… |

### 多 Pass 管线、反馈 Buffer 与时间累积（7）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/状态与模拟/多 Pass 管线、技术实现/后处理/Blur_Gaussian_Bokeh。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2 | 教程 | 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。；用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 bl… |
| #591 Buffer pass bloom / buffer atlas 版 bloom pipeline | 3 | 教程 | 把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。；源图用 colorRange 折叠 HDR，合成时再还原… |
| #559 Three Pass DOF Example / 多 pass 景深示例 | 4 | 教程 | 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。；三个不同方向的一维 blur 可以近似圆形/多边形散焦核。；blur 时比较邻居 … |
| #832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | 3 | 教程 | CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。；子像素 mask 可以用 … |
| #462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader | 4 | 教程 | 径向 blur 最好拆成独立 Image pass，输入可以是任意场景 buffer。；每个像素沿 uv；focus 方向多次回采样即可得到 god rays 基础形态。；少样本… |
| #724 Unstable Universe / 多 pass 后处理链条示例 | 4 | 核心 | 主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。；golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向… |

### 2D 形状函数、mask 与抗锯齿（5）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #590 GLOW TUTORIAL / 极简 glow 教学 shader | 1 | 教程 | pow(radius / distance, intensity) 是快速做 UI 光点、法术光晕、metaball 预览的基础形状。；先按屏幕宽高比修正坐标，圆形 glow 才… |
| #427 Motion Blur Visualization / 极简 motion blur 教学 shader | 2 | 教程 | 教学 shader 可以把多个条件并排画在同一屏，减少文字解释。；时间量化能模拟低帧率抖动，不需要真的降低渲染帧率。；运动模糊的本质是曝光窗口积分；用多次 scene(uv, t… |
| #147 Analytic Motionblur 2D / 解析 2D 运动模糊示例 | 3 | 教程 | 运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。；若位置函数可微，最好显式写 getVelocity，… |
| #44 Hex Glitch / 复杂的六边形故障/干扰 shader | 4 | 进阶 | 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。；RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。；bloom 可以在 shade… |
| #410 Bokeh Paralax / 程序化 2D bokeh 背景 | 2 | 核心 | Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔… |

### SDF 基元、布尔组合与 Raymarching（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 3 | 教程 | 在 raymarch 循环里记录最小距离，可低成本捕捉轮廓/折线边缘。；描边距离与雾混合，可以避免远处黑线过密。；材质 id 可以直接来自 cell hash，配合周期场景快速形… |
| #729 Blurry Spheres / 紧凑的单 pass 景深示例 | 3 | 教程 | 对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。；cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。；smoothstep(r, -… |
| #302 Palette Dithering Test / C64 调色板抖动实验 | 3 | 核心 | 抖动应该接在照明之后，把连续 shade 值压到有限调色板。；Bayer texture 可以替代随机噪声，得到稳定、复古、可控的点阵。；左侧色条用于自检调色板映射，是很好的教学… |
| #505 [SH16B]Escape / 高速隧道逃离场景 | 4 | 核心 | 多 pass 后处理可以把 raymarch 命中距离写进 alpha，后续按深度控制 blur、fog 或曝光。；隧道类场景适合先用 path(z) 定义中心线，再把采样点减去… |
| #109 Glitch transform / 物体驱动的 glitch 变形 shader | 3 | 核心 | glitch 不必全屏均匀应用，可以通过二次 raymarch 做对象遮罩。；多面体 SDF 之间的纵向 blend 能产生“从一端开始变形”的过渡。；位置交换、时间冻结和颜色条… |

### 坐标系统、时间驱动与调色（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览、技术实现/后处理/色调映射。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 3 | 教程 | 评估 dithering 时要先强制量化并放大结果，否则差异不明显。；三角分布噪声比均匀噪声更适合隐藏量化误差。；screen-space dither 应使用像素坐标，不要用归… |
| #941 oklab - optimized color mix / 太空、星云或天体视觉效果 | 1 | 教程 | 把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实… |
| #218 Lens Flare Example / 可复用的程序化镜头光斑 shader | 2 | 参考 | 镜头 ghost 可以沿 uv；lightPos 的反方向多次取点并设置不同衰减。；角度函数、径向距离和噪声相乘，可以生成不规则星芒。；彩色通道用略不同的强度和位置叠加，可得到自… |

### Hash、随机、噪声与 fBM（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #206 Noise blur / 沿噪声方向场做积分模糊的 2D shader | 3 | 核心 | 把标量噪声映射到角度即可得到连续方向场。；line integral blur 能制造流线、毛发、油画和风场痕迹。；每步更新采样坐标，而不是只沿固定方向采样，会得到弯曲轨迹。；偏… |
| #862 liquid warp / liquid warp 相关的程序视觉效果 | 2 | 核心 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。 |
| #842 The Eye / 图像后处理或屏幕滤镜效果 | 2 | 案例 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期… |

### 相机射线与解析几何求交（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #679 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | 3 | 教程 | 对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。；用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。；保留 brute forc… |
| #381 Bokeh blur / 解析式 bokeh blur 实验 | 4 | 进阶 | 景深不一定只能从深度 buffer 做，可以对几何元素直接积分。；面、边、角拆开处理能减少多边形 bokeh 的边界问题。；鼠标控制焦平面适合验证散焦算法是否连续。；简单立方体场… |

### 火焰、极光、闪电、等离子与能量线（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/后处理/色散_RGB Shift、技术实现/后处理/Bloom_Glow。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #638 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader | 3 | 教程 | 直接在屏幕空间绘制点光源散景时，用 confradius 控制圆斑大小，比整屏 blur 更便宜。；把星芒写成可旋转的 1D line kernel，再叠加多个方向形成镜头衍射感… |
| #782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个... | 2 | 案例 | 把外部纹理/音频/视频等输入当作可替换资源层。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SD… |

### 云、雾、烟与体积积分（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖 Volume 资源。 本章目标仍然是：理解最终画面如何通过后处理获得摄影感、复古感或插画感。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #995 Simpler dither godrays / 图像后处理或屏幕滤镜效果 | 3 | 教程 | 用密度场积分塑造云、雾、烟或体积光。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处… |
| #801 Light rays / 非常干净的 2D light rays 函数样本 | 2 | 教程 | 用方向夹角的正弦/余弦调制可以快速生成光束条纹。；两组不同 seed 的光束叠加，比单组更自然。；只按屏幕 y 做蓝绿色衰减，就能获得水下或雾中深度感。 |

## 案例详解

### #449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader

- 原站：https://www.shadertoy.com/view/MslGR8
- 深读：[doc](../../../deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM、音乐 FFT、纹理采样、抗锯齿、色散_RGB Shift、CRT_Glitch_扫描线、色调映射
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。

**做法拆解**

单 Image pass，主体是按 pos.y 分成 12 条横带。its 是横向从 0 到 1/c0 的细微灰阶，再在每条带里加入不同的 1 LSB 级偏移，最后统一 floor(outcol * 255.0) / 255.0 模拟 8-bit 量化，并放大 c0 = 32.0 让 banding 可见。 对比方法包括：无处理、半 LSB rounding、隔行 scanline dithering、RGB 通道错位、2x2 ordered dithering、8x8 纹理 Bayer、Interleaved Gradient Noise、Valve/Portal 风格 screen-space RGB dither、显示器 bit-depth grid shift、blue noise 加 triangular PDF、双 hash triangular noise、uniform hash noise。CHROMATIC 和 ANIMATED 宏可切换彩色/动画噪声。

**独特亮点**

评估 dithering 时要先强制量化并放大结果，否则差异不明显。；三角分布噪声比均匀噪声更适合隐藏量化误差。；screen-space dither 应使用像素坐标，不要用归一化 UV，否则分辨率变化会改变频谱。；RGB channel offset 能改善灰阶 banding，但会引入细微 chromatic 变化。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#820 VCR distortion / 单 pass 老录像带劣化滤镜、#862 liquid warp / liquid warp 相关的程序视觉效果、#842 The Eye / 图像后处理或屏幕滤镜效果

**边界与注意**

- 这是实验板，不是直接可用的后处理管线。
- 不同显示器 bit-depth、gamma 和 TAA 会改变实际观感。
- 某些 pattern 在静态截图里可接受，动画或 VR 中可能产生闪烁/结构纹。

### #590 GLOW TUTORIAL / 极简 glow 教学 shader

- 原站：https://www.shadertoy.com/view/3s3GDn
- 深读：[doc](../../../deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：1 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、曲线_线段距离、Bloom_Glow、色调映射、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。

**做法拆解**

这个 shader 是单点 2D glow 教程。Image pass 先把屏幕坐标归一化到中心，并按宽高比修正 y 方向，得到 pos。核心亮度来自 1.0 / length(pos)，也就是离发光源越近越亮、外侧逐渐衰减的双曲线。 后面两个参数实际就是半径和强度：半径通过把距离倒数乘 0.1 控制整体范围；强度通过 pow(dist, 0.8) 改变衰减曲线。代码注释里给出的通用函数等价于 pow(radius / dist, intensity)。最终把亮度乘以橙色，再用 1.0 - exp(-col) 做简单 tonemapping，避免中心无限曝白。 Common pass 只保留 MIT 许可文本，没有参与渲染逻辑。

**独特亮点**

pow(radius / distance, intensity) 是快速做 UI 光点、法术光晕、metaball 预览的基础形状。；先按屏幕宽高比修正坐标，圆形 glow 才不会被拉伸。；指数 tonemap 能自然压住中心高亮，比直接 clamp 更柔和。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#638 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader、#513 edge glow / 视频后处理边缘发光 shader、#427 Motion Blur Visualization / 极简 motion blur 教学 shader、#782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个...

**边界与注意**

- 这是解析单点 glow，不是基于亮部提取的屏幕后处理 bloom。
- 中心距离为 0 附近依赖浮点极值和 tonemap 压制，生产代码通常会加 epsilon。
- 只有一层颜色和一层衰减，复杂光效还需要噪声、遮挡或多源叠加。

### #618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader

- 原站：https://www.shadertoy.com/view/MsdGD2
- 深读：[doc](../../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 95
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue_cc_by_nc_sa_3）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、分形_空间折叠、可完整预览、本地预览异常待排查
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

包含 Buffer A 和 Image 两个 pass。Buffer A 的核心技巧是只做一次 textureLod 采样，但采样位置放在 texel 角点附近，让 GPU 的 bilinear filtering 自动平均相邻 2x2 texel。vec2 s = vec2(float(iFrame&1))-0.5 在 -0.5 和 +0.5 之间交替，让每帧采样角点发生变化，从而不断扩散 blur。 Buffer A 在 iFrame == 0 时用 createTexture 生成初始图像。createTexture 本身是 Mandelbrot/Julia 风格的迭代图案生成器，用 80 次复平面迭代和多个距离最小值构造有细节的源图。后续帧则从自己的上一帧 buffer 采样，形成重复 box blur。 Image pass 很薄，只用 texelFetch(iChannel0, ivec2(fragCoord), 0) 把 Buffer A 复制到屏幕。真正的技术点全部在 Buffer A 和 buffer feedback。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。；用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。；初始化图像和反馈更新放在同一个 Buffer pass 里，iFrame==0 负责 seed。；Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。；做本地 renderer 验证时，feedback shader 要专门检查 iFrame、buffer 尺寸和 sampler filter。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#591 Buffer pass bloom / buffer atlas 版 bloom pipeline、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程

**边界与注意**

- 当前本地截图是白屏状结果，说明本地渲染链路对这个反馈案例仍需排查。
- 这个技巧依赖线性过滤和准确的 texel 坐标，移植到不同纹理尺寸或 WebGL 设置时要复核。
- 它演示的是 box blur 思路，不是高质量可控半径的 Gaussian blur。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #628 Photoshop blends / GLSL 图层混合公式库

- 原站：https://www.shadertoy.com/view/XdS3RW
- 深读：[doc](../../../deep-generated/shaders/XdS3RW-Photoshop_blends.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0）
- 技术标签：纹理、Cubemap、视频与外部媒体、Shader 内应用、小游戏、GUI 与文字系统、纹理采样、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。

**做法拆解**

单 Image pass，采样 iChannel0 作为上层 source，采样 iChannel1 作为下层 destination。uv 被映射为 5x5 网格，id = floor(uv.x*5) + floor(uv.y*5)*5 决定当前像素使用哪一个 blending mode。 源码实现了 25 种混合模式：darken、multiply、colorBurn、linearBurn、darkerColor、lighten、screen、colorDodge、linearDodge、lighterColor、overlay、softLight、hardLight、vividLight、linearLight、pinLight、hardMix、difference、exclusion、subtract、divide、hue、color、saturation、luminosity。 暗/亮类公式大多是 RGB 分量级操作；overlay、softLight、hardLight 这类对比模式会根据 source 或 destination 的亮度分段；hue/color/saturation/luminosity 先用 rgb2hsv / hsv2rgb 或亮度估计拆分颜色属性，再把某一属性从 source 迁移到 destination。

**独特亮点**

把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。；用网格 id 驱动 blend(s,d,id)，可以在一个 shader 中做公式对照和调试。；对颜色属性类混合，先转换到 HSV 或显式计算 luminance，再替换目标属性。；screen = s + d；s*d、multiply = s*d、difference = abs(d-s) 这类公式可直接作为后处理工具函数保存。；本地纹理镜像让它成为可离线复查的 texture-media 样本。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#333 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader

**边界与注意**

- 没有抗除零保护，colorBurn、colorDodge、divide 等公式在极端输入下可能溢出或产生过曝。
- 预览图没有标注每个格子的模式名称，学习时需要结合源码中的 id 顺序。
- 只展示 RGB 纹理合成，不处理 alpha、预乘 alpha 或线性/伽马空间差异。

### #591 Buffer pass bloom / buffer atlas 版 bloom pipeline

- 原站：https://www.shadertoy.com/view/lsBfRc
- 深读：[doc](../../../deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、麦克风_摄像头、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、分形_空间折叠
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

**做法拆解**

这是三 pass bloom 演示。Buffer A 先生成 HDR 源图：getSquare、getCircle、getTriangle 按屏幕比例画三个基础形状，并给它们远高于 1 的 RGB 强度。输出前用 pow(color, 1/2.2) / colorRange 把高动态范围折进 buffer。 Buffer B 负责模糊。makeBloom 接收 lod 和 tile offset，从 Buffer A 的指定 mip 层读取一个 10x10 核，权重是基于距离的高次衰减。它把不同 lod 的模糊结果分别写入一个贴图 atlas 的不同位置，等于手工构造多尺度 bloom 金字塔。 最终 Image pass 通过 bloomTile 从 Buffer B 的不同 atlas tile 取回 lod 2 到 lod 6 的模糊结果，远层权重更高。原始颜色和 bloom 都转回线性空间后相加，再 gamma 回来，并用 Jodie Reinhard tonemap 压缩亮度。

**独特亮点**

把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。；源图用 colorRange 折叠 HDR，合成时再还原，是在 LDR buffer 中保留亮度范围的常见技巧。；远 lod 权重更高可扩大光晕半径，同时保留近处清晰边缘。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果

**边界与注意**

- Tile offset 和 lod 权重都是硬编码，换分辨率或换布局需要同步修改。
- 这个 demo 的源形状非常干净；真实场景还需要亮部阈值、曝光和抗闪烁策略。
- gamma/linear 转换分散在多个 pass 中，移植时容易重复或漏做。

### #941 oklab - optimized color mix / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/ttcyRS
- 深读：[doc](../../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：1 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：坐标系统、时间驱动与调色、SDF_Raymarching、Bloom_Glow、色调映射、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

oklab - optimized color mix 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、oklab_mix 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：84 - GLSL 字节数：3643 - 主要函数名：mainImage, oklab_mix - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、oklab_mix 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching；技术实现/后处理/Bloom_Glow

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader、#995 Simpler dither godrays / 图像后处理或屏幕滤镜效果、#782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个...、#505 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000118-ttcyRS-oklab_-_optimized_color_mix/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、oklab_mix 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #333 FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader

- 原站：https://www.shadertoy.com/view/XsjSzR
- 深读：[doc](../../../deep-generated/shaders/XsjSzR-FixingPixelArt.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、纹理采样、Blur_Gaussian_Bokeh、CRT_Glitch_扫描线、Domain Warping、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。

**做法拆解**

源码直接声明为 public domain CRT styled scan-line shader。它把输入纹理视作较低的模拟分辨率 res，先在 sRGB/linear 之间转换，Fetch 按 emulated pixel grid 做采样。Horz3、Horz5 用高斯权重横向混合邻近 texel，Tri 再把上中下三条扫描线按 Scan 权重合成，实现像素内部平滑和扫描线亮度衰减。 Warp 做 CRT 屏幕弯曲，Mask 按屏幕位置生成 RGB shadow mask。mainImage 把画面分成三栏：左栏显示未处理采样，中栏关闭 shadow mask、调硬 scanline，右栏启用 warp 与 mask。两条竖向 Bar 画分隔线，方便直接比较。

**独特亮点**

像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。；CRT 效果核心组件是 scanline 权重、horizontal filter、screen warp、shadow mask。；并排对比是后处理教学 shader 的好形式，能直接展示算法带来的视觉差异。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#862 liquid warp / liquid warp 相关的程序视觉效果

**边界与注意**

- 依赖一张输入像素图；不是生成图像本身。
- public domain 声明降低复用顾虑，但实际项目仍要确认输入图片的授权。

### #559 Three Pass DOF Example / 多 pass 景深示例

- 原站：https://www.shadertoy.com/view/MsG3Dz
- 深读：[doc](../../../deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射
- Pass/Input：pass buffer 4，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

**做法拆解**

这是四级渲染链：Buffer A 先渲染场景并把 defocus 半径写入 alpha，Buffer B/C/D 连续做三次方向不同的景深模糊，Image pass 做色差和后处理。 Buffer A 的场景是重复排列的球或盒子，默认使用 SPHERE。它用 SDF raymarch 命中物体和地板，并做多次反射：第一次主追踪最多 80 步，后续反射逐步减少到 20、10、5 步。每次命中都计算 Fresnel 和局部着色，再把反射颜色累积回来。焦距信息由 abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT 得到，并钳制到 BLUR_LIMIT 后写入 alpha。 Buffer B/C/D 是同一类 blur kernel，只是方向分别为 (0.02,0.02)、(0.02,-0.02)、(0,0.04)。每 pass 采样 21 个 tap，偏移量与当前像素 alpha 表示的散焦距离相关，权重使用 1-x^4。为了避免前景颜色被背景大半径 blur 拉走，采样时会比较邻近像素的 alpha，当前景更清晰时降低权重。 Image pass 从最终 blur buffer 读取三次略微缩放的 UV，形成简单 chromatic aberration。之后做 color/(1+color) 风格 tone mapping，并用 DISPLAY_GAMMA=1.8 做显示伽马校正。

**独特亮点**

把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。；三个不同方向的一维 blur 可以近似圆形/多边形散焦核。；blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。；反射步数逐级降低，是实时多反射 raymarch 的常见折中。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#505 [SH16B]Escape / 高速隧道逃离场景、#899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果

**边界与注意**

- 景深是后处理近似，不是真实透镜积分。
- 多 pass blur 成本较高，分辨率越高越明显。
- alpha 同时承担 blur 半径，若后续需要透明度要另存通道。

### #581 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader

- 原站：https://www.shadertoy.com/view/ltScRG
- 深读：[doc](../../../deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、性能、压缩表达、Code Golf 与 Demoscene 技巧、纹理采样、Blur_Gaussian_Bokeh、可完整预览、依赖外部媒体、多 Pass 管线
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。

**做法拆解**

单 Image pass，是一个高斯模糊优化技巧。作者说明相对普通实现约 16 倍加速，原因是把高斯采样放在中间 mip level 做。常量 samples=35，LOD=2，所以 sLOD=1<<LOD=4。 gaussian(i) 是标准二维高斯权重，sigma=samples*.25。blur(sp,U,scale) 中并不遍历 35x35，而是令 s=samples/sLOD，实际循环 s*s 次。每个采样偏移 d=vec2(i%s,i/s)*sLOD - samples/2，即以 4 像素为步长覆盖原本 35 像素核；采样时使用 textureLod(..., LOD)，让 mip level 2 自动提供 4x4 区域的预过滤。 因为采样 mip 后 alpha/权重会一起累积，最后返回 O/O.a 做归一化。主函数只把屏幕坐标归一化后调用 blur(iChannel0, U/iResolution.xy, 1/iChannelResolution[0].xy)。

**独特亮点**

大半径 blur 可以在中间 mip level 做，采样数按 2^LOD 近似平方下降。；textureLod 明确指定 mip，避免自动 LOD 破坏核宽控制。；高斯权重仍按原始像素偏移计算，保持核形状语义。；输出除以累计 alpha/权重，能修正采样权重总和。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#710 Gaussian Blur / 单 pass 视频高斯模糊示例、#599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程

**边界与注意**

- 依赖输入纹理有 mipmap；没有 mip 时效果不成立。
- mip 预过滤会牺牲精确高斯，适合视觉 blur，不适合严格图像处理。
- 单 pass 仍是二维核采样，极大半径时可考虑 separable 或 multi-pass。

### #599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo

- 原站：https://www.shadertoy.com/view/4s2XRd
- 深读：[doc](../../../deep-generated/shaders/4s2XRd-Fast_edge_detection.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、抗锯齿、Hash_随机、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。

**做法拆解**

单 Image pass。场景由周期网格中的随机物体组成：map 先把空间按 6 单位重复，hash cell id 后旋转局部坐标，再在 box SDF 和 shell sphere SDF 之间按随机值混合，返回距离和材质 id。 关键在 march 的边缘检测。普通 raymarch 记录当前步长 h 和总距离 d.x，同时维护最小距离 md。当 h < EDGE_SIZE 且当前真实距离开始变大时，说明 ray 刚越过一个距离场“折返/近切”的区域，代码把这一段标记为 edge distance d.y。最后如果触发了 edge，就用 smoothstep 把 md 转为描边强度；否则 edge 强度为 1。 着色部分仍然是常规 raymarch：命中后算四面体差分法线、漫反射、specular、fresnel、雾和暗角。最终 col *= mix(rz.z,1.,smoothstep(30.,40.,rz.y)) 把边缘强度乘到颜色上，且远处描边逐渐随雾消失。

**独特亮点**

在 raymarch 循环里记录最小距离，可低成本捕捉轮廓/折线边缘。；描边距离与雾混合，可以避免远处黑线过密。；材质 id 可以直接来自 cell hash，配合周期场景快速形成大量随机物体。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#505 [SH16B]Escape / 高速隧道逃离场景、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#559 Three Pass DOF Example / 多 pass 景深示例、#109 Glitch transform / 物体驱动的 glitch 变形 shader

**边界与注意**

- 作者提醒该方法对退化或不连续 SDF 敏感，可能出现 false positive。
- EDGE_SIZE 和 SMOOTH 与场景尺度绑定，换场景需要调参。
- 对严格真实几何边缘和接触阴影没有区分，本质是风格化检测。

### #679 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...

- 原站：https://www.shadertoy.com/view/MdB3Dw
- 深读：[doc](../../../deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：相机射线与解析几何求交、解析几何求交、曲线_线段距离、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。

**做法拆解**

代码结构是单 image pass 的解析运动模糊，复杂度为 medium，许可证为 MIT。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter。 - GLSL 行数：156 - GLSL 字节数：5274 - 主要函数名：getPosition, getVelocity, iSphere, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - getPosition(time) 和 getVelocity(time) 定义球中心的线性近似运动；主路径里把速度缩放到一帧时间 ve/24.0。 - 移动球求交函数 iSphere(ro, rd, sp, ve, out nor) 把距离 t…

**独特亮点**

对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。；用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。；保留 brute force 分支做视觉对照，是写教学 shader 时很有价值的结构。；单次着色取时间区间中点，能把成本压低到近似普通 raytrace。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果、#505 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 示例只覆盖线性移动球体；旋转物体、形变物体、遮挡排序复杂场景不能直接套用。
- 只在区间中点着色，和 32 次 brute force 的外观会有差异，尤其是光照和 normal 在快门内变化较大时。
- 这不是屏幕空间通用 motion blur，不能拿来直接模糊任意已有帧。

### #832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程

- 原站：https://www.shadertoy.com/view/DtscRf
- 深读：[doc](../../../deep-generated/shaders/DtscRf-GM_Shaders_CRT.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_crt_multipass_tutorial）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、麦克风_摄像头、纹理采样、视频输入、Bloom_Glow、色散_RGB Shift、CRT_Glitch_扫描线
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。

**做法拆解**

这是三段管线：Buffer A 生成原始发光图案，Buffer B 做 CRT 屏幕模拟，Image 做 bloom。Image pass 的 iChannel0 读取 Buffer B；它还声明了 Buffer A 输入在 channel 1，但当前 image.glsl 实际没有使用。 Buffer A 是 color pass，基于 Cosmic 一类极简循环写法：循环 10 次生成旋转弧线，按距离和角度衰减累加颜色，并 clamp 到 0..1。它只是教程中的源图像，不是 CRT 逻辑本身。 Buffer B 是 CRT pass。它先把 uv 从 -1 到 1 映射，按 SCREEN_CURVATURE 做桶形弯曲，再用 pow(edge.x * edge.y, SCREEN_VIGNETTE) 做边缘暗角。MASK_SIZE 控制像素 cell 尺寸，subcoord = coord * vec2(3,1) 把一个 cell 切成 RGB 三个子像素，用 mod(floor(subcoord.x), 3.0) 生成红/绿/蓝 mask。色差通过左右偏移采样，绿色通道反向偏移。最后叠加横向 pulsing。 Image pass 是 bloom：以 golden-angle 旋转采样 32 个点，半径 BLOOM_RADIUS，按 1-i/BLOOM_SAMPLES 衰减，再加回 base sample。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.gl…

**独特亮点**

CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。；子像素 mask 可以用 floor(subcoord.x) mod 3 生成，不需要贴图。；色差可只对 RGB 某些通道做偏移采样，成本低且观感明显。；Bloom 放在 CRT pass 后，可以让 mask 和色差后的亮部继续扩散。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#591 Buffer pass bloom / buffer atlas 版 bloom pipeline、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果

**边界与注意**

- Buffer A 是演示图案，真实项目里应替换为游戏/视频源。
- Image pass 声明了 Buffer A 输入但不使用，后续可清理或在文档中标注为冗余输入。
- 当前本地源码未见明确开源许可证，知识库中按教程学习条目处理。

### #427 Motion Blur Visualization / 极简 motion blur 教学 shader

- 原站：https://www.shadertoy.com/view/XdXXz4
- 深读：[doc](../../../deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、鼠标、Blur_Gaussian_Bokeh、可完整预览、依赖键盘_鼠标交互、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。

**做法拆解**

单 Image pass。画面被 iResolution.xy / vec2(6,1) 切成六个横向 view，每个 view 对应 60、30、15 FPS 的 sharp / blur 对比。scene 只画一个按时间在 y 方向振荡的圆，circle 用 smoothstep 生成带 alpha 的红色圆盘。 mainImage 先把时间量化到当前 view 的模拟帧率，再画 sharp mainCol。Blur 版本在一个 1/15 秒窗口内最多采样 32 次历史 scene，不同 view 通过条件限制采样数，再归一化叠加。鼠标点击可隐藏某类列，方便对比。

**独特亮点**

教学 shader 可以把多个条件并排画在同一屏，减少文字解释。；时间量化能模拟低帧率抖动，不需要真的降低渲染帧率。；运动模糊的本质是曝光窗口积分；用多次 scene(uv, t；dt) 叠加最直观。；鼠标隐藏对比列是很轻量的交互检查方式。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#638 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader、#628 Photoshop blends / GLSL 图层混合公式库、#590 GLOW TUTORIAL / 极简 glow 教学 shader、#147 Analytic Motionblur 2D / 解析 2D 运动模糊示例

**边界与注意**

- 这里只处理 2D 形状的时间采样，不涉及深度、遮挡或 velocity buffer。
- 32 次采样是教学近似，真实实时渲染通常会用更便宜的屏幕空间速度模糊。
- Shadertoy 必须接近 60 FPS，低性能环境会影响原描述中的帧率比较。

### #462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

- 原站：https://www.shadertoy.com/view/XsKGRW
- 深读：[doc](../../../deep-generated/shaders/XsKGRW-Full_Scene_Radial_Blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、Hash_随机、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个展示全场景径向模糊/god rays 后处理的 shader。Buffer A 只负责提供高对比 raymarched lattice，Image pass 沿屏幕焦点方向重复采样并衰减累积，让整个场景像被强光从焦点向外拉伸。

**做法拆解**

两 pass。Buffer A 生成底图场景：map 是正弦 lattice 表面，带小 bump 和三平面纹理；logBisectTrace 用 Nimitz 风格 log-bisection 追踪难命中的超越函数表面；命中后使用四面体法线、tri-planar bump、AO、soft shadow、fresnel 和暖色背景。相机沿 camPath(iTime) 前进，并把 ray 随时间旋转。 Image pass 才是作品重点。它从当前像素 uv 出发，计算指向伪光源焦点的 dTuv，先取原图 0.25，再用 SAMPLES = 24 沿径向方向逐步采样 iChannel0，每次乘以衰减中的 weight。采样前用 hash jitter 打散 banding，最后乘一个以焦点为中心的 spotlight，再 smoothstep 和 sqrt。

**独特亮点**

径向 blur 最好拆成独立 Image pass，输入可以是任意场景 buffer。；每个像素沿 uv；focus 方向多次回采样即可得到 god rays 基础形态。；少样本 radial blur 必须加 jitter，否则会出现明显条带。；blur 场景底图应保持简单高对比，复杂材质会被拖影吞掉。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#559 Three Pass DOF Example / 多 pass 景深示例、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#505 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 焦点跟随的是伪光源屏幕偏移，不是真实投影出来的灯位。
- 后处理不会考虑遮挡体积，只是屏幕空间拖影。
- 24 次采样对全屏后处理仍有成本，移动端需要降样本或分辨率。

### #561 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader

- 原站：https://www.shadertoy.com/view/MsKfRw
- 深读：[doc](../../../deep-generated/shaders/MsKfRw-when_voxels_wed_pixels.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：5 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：体素、网格遍历与离散空间、SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、体素_网格遍历、纹理采样、视频输入、Hash_随机
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1；预览 完整可预览

**为什么读它**

一个把 SDF、体素 DDA 和图像排线结合的 shader。第一 pass 同时追踪光滑 torus SDF 与体素化版本，第二 pass 根据亮度和图像梯度叠加轮廓、纸张噪声和多方向 crosshatch。

**做法拆解**

两 pass 结构。Buffer A 渲染 3D 物体和基础灰度明暗，Image pass 把它变成手绘排线风格。 Buffer A 的几何来自一组扭转/旋转的 torus SDF。distTor 使用 quaternion 辅助构造两个噪声扰动的环面，随机纹理在多个尺度上扰动距离场。场景同时提供连续 SDF march 和体素 DDA：gridStep 以 GRID=.05 穿过体素格，checkSolid 在体素中心采样 SDF 判断占用；march 则做传统连续 raymarch。 stepAny 是标题里 voxels wed pixels 的关键。它分别跑体素版本和连续版本，并通过 distGradX 让两者的半径略有差异，返回背景、平滑 SDF 或体素命中中更近的结果。这样同一个物体既有连续曲面，又有局部块状截面。阴影也调用 stepAny，AO 可以用真实随机半球采样或简化的 fake voxel AO。 Image pass 读取 Buffer A，并用随机纹理扰动采样位置。getGrad 从图像亮度估计边缘梯度，三层 outline 根据梯度强度逐步压暗。排线部分准备 5 个方向的 hatch pattern，根据亮度阈值逐层启用，再叠加纸张噪声和 vignette，得到铅笔素描感。

**独特亮点**

同一距离场可同时用于连续 raymarch 和体素占用测试，形成混合材质。；stepAny 这类统一命中接口可以让阴影/AO 同时兼容两种几何表达。；后处理排线不必知道 3D 几何，只需要亮度、梯度和随机纹理。；多层不同尺度 outline 能模拟手绘描边的不均匀感。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#505 [SH16B]Escape / 高速隧道逃离场景

**边界与注意**

- 真实 AO 采样较贵，复杂场景需要控制采样数。
- 排线来自屏幕空间，物体移动时可能出现贴屏感。
- 体素和连续 SDF 的边界关系依赖参数微调。

### #710 Gaussian Blur / 单 pass 视频高斯模糊示例

- 原站：https://www.shadertoy.com/view/XdfGDH
- 深读：[doc](../../../deep-generated/shaders/XdfGDH-Gaussian_Blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_video_gaussian_blur）
- 技术标签：纹理、Cubemap、视频与外部媒体、鼠标、视频输入、Bloom_Glow、Blur_Gaussian_Bokeh、可完整预览、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。

**做法拆解**

代码只有 Image pass，输入是一个本地已镜像的 .ogv 视频。normpdf(x, sigma) 计算一维高斯权重，mainImage() 中设置 mSize=11、kSize=5、sigma=7.0，先生成对称一维 kernel，再对 kernel 求归一化系数 Z。 真正模糊时，它用两层循环遍历 [-5,5] 的邻域，用 kernel[kSize+j] * kernel[kSize+i] 作为二维权重采样 iChannel0。最后除以 Z*Z 得到归一化颜色。因为 kernel 是一维乘积，数学上可分离；这里一次性做 121 次 texture sample，写法清楚但性能不优。 鼠标逻辑很简单：fragCoord.x < iMouse.x 时直接输出原视频，否则输出模糊结果。默认没有鼠标时可能全屏显示模糊区域，因此缩略图如果刚好取到暗帧，会显得像黑屏。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: video c3a0...34c.ogv | - |

**独特亮点**

用 normpdf() 生成对称 kernel，比手写权重更容易调 sigma。；用 iMouse.x 做处理前后分屏，适合滤镜教学和调参。；单 pass 二维卷积便于理解，但应在性能版本里拆成横向/纵向两 pass。；对视频输入做滤镜时，先确认 sampler 的 vflip、wrap 和 frame timing。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#581 Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#513 edge glow / 视频后处理边缘发光 shader

**边界与注意**

- 当前实现每像素 121 次采样，实时性能不如 separable blur。
- 没有边缘保护、深度保护或亮度阈值，因此只是普通图像模糊，不是 bloom。
- 缩略图黑场来自视频帧和交互状态，不能代表算法本身坏掉。

### #724 Unstable Universe / 多 pass 后处理链条示例

- 原站：https://www.shadertoy.com/view/wtlfz8
- 深读：[doc](../../../deep-generated/shaders/wtlfz8-Unstable_Universe.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_unstable_universe_multipass_dof）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、色散_RGB Shift、分形_空间折叠
- Pass/Input：pass buffer 3，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个多 pass 后处理链条示例。它把 SDF 场景渲染、深度写出、景深采样、径向模糊和色差分成独立 pass，适合学习“把空间场景结果变成电影感画面”的基本管线。

**做法拆解**

这是四 pass 管线：Buffer A 生成主场景和深度，Buffer B 做 depth of field，Buffer D 做径向模糊/色差，Image 负责显示 Buffer D。 Buffer A 是 SDF/raymarch 主场景。GetDist() 组合地面、旋转 octahedron、box、sphere、capsule/噪声位移等距离体，并用全局累积量 g2/g3/g4/g8 记录近场辉光。RayMarch() 最多 64 步，traceRef() 额外做反射方向上的短步进，并把 marchCount 用作反射/高光强度参考。命中后计算 tetrahedral normal、随机半球 AO、shadow 和从发光球位置来的光照，最后把颜色和距离 t 一起写到 fragColor，alpha/w 通道被后续当作 depth。 Buffer B 读取 Buffer A，按 GPU Gems 23 的 Circle of Confusion 公式 getCoC() 计算景深模糊半径，使用 32 个 golden-angle taps 采样周围像素，并按被采样像素的 CoC 加权。焦平面随 sin(iTime)+4.4 缓慢变化。 Buffer D 读取 Buffer B，做 20 步径向 blur，并对 RGB 使用轻微偏移制造 chromatic aberration。末尾有增亮、smoothstep、pow 和 vignette。Image pass 只输出 Buffer D。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|--…

**独特亮点**

主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。；golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向纹。；径向 blur 和 chromatic aberration 放在景深后面，会强化中心发光主体和边缘速度感。；兼容性不稳定的 shader 应记录 pass 依赖和深度通道假设，方便以后排查黑屏。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#505 [SH16B]Escape / 高速隧道逃离场景、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#559 Three Pass DOF Example / 多 pass 景深示例、#561 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader

**边界与注意**

- Buffer A 中全局累积变量和反射步进较手调，跨 GPU/浏览器可能更容易触发未初始化或精度问题。
- 景深使用单层深度近似，遮挡边缘会有常见 halo/bleeding。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #729 Blurry Spheres / 紧凑的单 pass 景深示例

- 原站：https://www.shadertoy.com/view/4scBW8
- 深读：[doc](../../../deep-generated/shaders/4scBW8-Blurry_Spheres.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_blurry_spheres_cone_dof）
- 技术标签：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、可完整预览、依赖键盘_鼠标交互、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。

**做法拆解**

这是单 Image pass，没有外部输入。场景由 hexCenter() 和 getSphereCenter() 生成：片元空间 xy 被映射到六边形网格，每个格子中心有一个半径约 0.3 的球，z/高度随 sin(c.x - c.y*4.3 + iTime) 轻微起伏。 de(p, dir, r, out color) 同时承担距离估计和局部颜色估计。它只检查当前 hex cell 附近的 7 个候选球，选择最近距离，并把静态方向光、移动蓝色点光、高光和局部 alpha 累到颜色中。LIGHT_FREQ 控制蓝色发光球在网格中跳动。 mainImage() 用固定相机生成 ray，然后做最多 100 步 cone tracing。每一步根据当前距离 totdist 和焦平面 focal 计算 cone 半径 r = max(totdist*sinPix, abs((totdist-focal)*0.1))，再用 smoothstep(r, -r, dist) 把表面命中变成半透明覆盖。这样离焦处的表面会以更大的 cone 半径累积，形成景深模糊。鼠标按下时 iMouse.y 会把焦距从 1 到 5 之间调节。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

对规则重复物体，只检查邻近 cell 可以把距离估计控制在小常数成本。；cone tracing 的核心是让步进半径跟像素角尺寸和离焦量同时增长。；smoothstep(r, -r, dist) 可以把硬表面命中转为失焦覆盖。；鼠标调焦适合做景深教学 demo，能直观看到焦平面移动。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#559 Three Pass DOF Example / 多 pass 景深示例、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#147 Analytic Motionblur 2D / 解析 2D 运动模糊示例

**边界与注意**

- 这是近似景深，不处理复杂遮挡关系和真实散景形状。
- 颜色在 de() 内随候选球一起混合，清晰度和 shading 耦合较强。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #800 watercolor / 视频水彩风格化 shader

- 原站：https://www.shadertoy.com/view/ltyGRV
- 深读：[doc](../../../deep-generated/shaders/ltyGRV-watercolor.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_watercolor_video_cc_by_nc_sa）
- 技术标签：纹理、Cubemap、视频与外部媒体、风格化插画、海报、笔触与非真实感渲染、纹理采样、视频输入、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2，video 1；预览 完整可预览

**为什么读它**

watercolor 是一个视频水彩风格化 shader。它先从视频估算亮度梯度，再让轮廓采样沿梯度法线扩散、颜色采样沿梯度方向扩散，最后叠加纸张纹理、颗粒和暗角。适合作为“水彩后处理”“梯度导向滤镜”“视频风格迁移近似”的学习样本。

**做法拆解**

Image pass 输入三类资源：iChannel0 是视频，iChannel1 是随机/噪声纹理，iChannel2 是纸张或底纹纹理。getCol() 和 getCol2() 会对视频做绿幕式颜色替换：一个把绿色区域推向灰色，一个推向亮白，用于轮廓和 wash 的不同阶段。 getGrad()/getGrad2() 用中心差分估算局部亮度梯度。主循环 SampNum=24 分两组位置推进：pos/pos2 沿梯度法线方向移动，生成边缘轮廓；pos3/pos4 沿梯度方向和反方向加噪声漂移，生成颜色 wash。注释里明确了原则：轮廓笔触垂直于梯度，颜色扩散平行于梯度。 最后，代码把轮廓层 col 和颜色层 col2 相乘，再乘纸张色 vec3(.93,.93,.85)、混合纸纹理，并加随机颗粒和 vignette。整体是“边缘抽取 + 方向性采样 + 纸纹合成”的完整风格化 pipeline。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2: texture 95b9...258.jpg<br>1: texture f735...cfb.png<br>0: video 35c8...f17.webm | 0: 4dfGRr |

**独特亮点**

轮廓和颜色 wash 可以使用不同的梯度版本分别推进。；沿梯度法线采样适合拉出水彩/素描边缘。；颜色层加入随机漂移和纸纹，比单纯模糊更像真实介质。；绿幕式预处理能把视频背景转成纸面或留白。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#820 VCR distortion / 单 pass 老录像带劣化滤镜、#514 mpeg artifacts / 视频故障后处理 shader

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束。
- 效果依赖输入视频内容；人物/绿幕视频表现好，不代表所有视频都稳定。
- 24 次循环包含多次视频和噪声采样，低端设备上成本不低。

### #820 VCR distortion / 单 pass 老录像带劣化滤镜

- 原站：https://www.shadertoy.com/view/ldjGzV
- 深读：[doc](../../../deep-generated/shaders/ldjGzV-VCR_distortion.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_vcr_video_cc_by_nc_sa_4）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、纹理采样、视频输入、色散_RGB Shift、CRT_Glitch_扫描线、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。

**做法拆解**

noise(p) 从噪声纹理 iChannel1 采样，并用 iTime 滚动坐标制造时变雪花。onOff() 用多个正弦组合生成间歇开关，驱动偶发的水平漂移和垂直跳帧。ramp() 与 stripes() 生成横向亮条，用来模拟磁带噪声带。 getVideo(uv) 是核心失真函数。它先构造随时间移动的 window，让某些 y 区域产生更强的 x 偏移；再用 vShift 对 y 坐标做周期跳动，模拟磁带垂直同步不稳。screenDistort() 则对 uv 做桶形/屏幕曲率变形，让画面更像老显示器。 主函数按顺序执行屏幕曲率、视频采样、条纹叠加、噪声叠加、暗角和扫描线调制。扫描线来自 (12.+mod(uv.y*30.+iTime,1.))/13.，是很便宜的行亮度变化。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1: texture 0c7b...6f5.png<br>0: video 3405...153.ogv | 0: 4dfGRr |

**独特亮点**

用低频时间 window 控制局部水平偏移，可以模拟磁带拉扯。；垂直坐标取 mod() 后整体跳动，能快速做 VCR 同步丢失感。；噪声条、雪花和扫描线分开叠加，调参时更直观。；桶形 uv 变形加暗角，是复古屏幕滤镜的基础组合。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#580 Distorted TV / 电视故障后处理 shader、#514 mpeg artifacts / 视频故障后处理 shader、#862 liquid warp / liquid warp 相关的程序视觉效果

**边界与注意**

- 复用受 CC BY-NC-SA 4.0 约束。
- 这是单帧后处理，不包含真实磁带拖尾的时间反馈。
- 风格强依赖输入视频亮度；过暗或过亮素材需要重新调噪声和暗角。

### #933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果

- 原站：https://www.shadertoy.com/view/lst3Df
- 深读：[doc](../../../deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 92
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、抗锯齿、Bloom_Glow
- Pass/Input：pass buffer 4，image 1；input buffer 6，texture 6；预览 完整可预览

**为什么读它**

post: bokeh blur, octagon 4pass 是一个图像后处理或屏幕滤镜效果。代码结构属于 multi-buffer renderer，主要技术线索包括 lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash12n、lin2srgb、mainImage、pattern、sampletex 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 multi-buffer renderer，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：274 - GLSL 字节数：8208 - 主要函数名：hash12n, lin2srgb, mainImage, pattern, sampletex, srgb2lin - bufferReads: 0 - textureSamples: 12 - loops: 4 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac…

**独特亮点**

把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#267 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash12n、lin2srgb、mainImage、pattern、sampletex、srgb2lin 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #147 Analytic Motionblur 2D / 解析 2D 运动模糊示例

- 原站：https://www.shadertoy.com/view/MdSGDm
- 深读：[doc](../../../deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、Value_Perlin_Simplex 噪声、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析 2D 运动模糊示例。它不靠多次时间采样，而是把线性移动圆盘对像素的扫掠覆盖写成二次方程，直接求出一帧快门内该像素被圆盘覆盖的时间比例，并用这个比例混合出平滑的运动拖影。

**做法拆解**

单 Image pass，MIT license。diskWithMotionBlur 是核心：把像素点 puv 和一个线性移动圆盘的位置/半径 dpr、速度 dv 代入 swept disk 判断。圆盘在一帧快门时间内经过像素的覆盖条件会变成二次方程，h=b*b-a*c 是判别式；若有交点，就算出进入/离开时间 ta/tb，以 tb-ta 作为覆盖率混合颜色。 getPosition 和 getVelocity 用同一组正弦轨道公式生成圆盘当前位置与解析速度，避免数值差分。主循环生成 16 个不同半径/颜色的 disk，每个用 diskWithMotionBlur 叠到背景上。最后做 gamma 和少量噪声。

**独特亮点**

运动模糊可转化为“像素与 swept shape 的时间覆盖率”，不一定需要 temporal supersampling。；若位置函数可微，最好显式写 getVelocity，避免帧间差分误差。；对圆盘/胶囊类 2D 物体，解析 blur 非常便宜且干净。；MIT license 让它适合作为算法教学/复用样本。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#427 Motion Blur Visualization / 极简 motion blur 教学 shader、#729 Blurry Spheres / 紧凑的单 pass 景深示例、#638 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader

**边界与注意**

- 当前只覆盖线性移动 disk，复杂形状或旋转物体需要重新推导。
- 多个物体的遮挡关系只是顺序混色，不是严格透明/深度合成。
- 这是 2D 技法，不适用于一般 3D raymarch 场景的全局运动模糊。

### #211 Bokeh disc / 圆盘 bokeh 后处理 shader

- 原站：https://www.shadertoy.com/view/4d2Xzw
- 深读：[doc](../../../deep-generated/shaders/4d2Xzw-Bokeh_disc.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、鼠标、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift、可完整预览、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个圆盘 bokeh 后处理 shader。它用黄金角螺旋在圆盘内分布 150 个采样点，并按高亮颜色加权累积，使输入纹理产生类似镜头散景的柔化和亮斑扩散。

**做法拆解**

核心函数 Bokeh 使用黄金角采样。GOLDEN_ANGLE 构成旋转矩阵，每次循环让采样方向旋转固定角度，同时 r += 1./r 让样本逐渐向外扩展，形成均匀圆盘采样。它不在循环中调用三角函数，性能比每步重新算 sin/cos 更好。 每个样本取输入纹理后先增强对比，再用 pow(col, vec3(4)) 得到偏向高亮的权重；累积时使用 acc += col * bokeh、div += bokeh，让亮点在散景里更突出。mainImage 用时间或鼠标控制 radius。

**独特亮点**

黄金角旋转能用很少状态生成均匀圆盘采样。；高亮加权累积会让 bokeh 更像真实镜头中的亮斑扩散。；在循环外预计算旋转矩阵，可避免每步三角函数。；鼠标控制 radius 是调试景深/模糊强度的简单方式。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#680 Radial Blur / 经典径向模糊 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 它只处理颜色散景，没有真实深度图或焦平面逻辑。
- 150 次采样成本较高，实际产品可能需要降采样或分离模糊。

### #267 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader

- 原站：https://www.shadertoy.com/view/ldcSDB
- 深读：[doc](../../../deep-generated/shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、键盘、鼠标、纹理采样、Blur_Gaussian_Bokeh、Domain Warping
- Pass/Input：pass buffer 2，image 1；input buffer 4，keyboard 2，texture 2；预览 视觉可预览

**为什么读它**

一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。

**做法拆解**

Buffer A 维护一个二维向量场，注释里可以看到 reverse advection、divergence、laplacian 和 curl。它会读取 3x3 邻域，对向量场做反向平流、扩散、旋度增强和鼠标扰动，按空格或初始化 reset。这个 buffer 不是图像本身，而是后续决定“往哪个方向糊”的控制场。 Buffer B 才处理图像。它读取原始图片、向量场和上一帧结果，在 3x3 邻域上构造一个由局部向量控制的高斯权重，注释明确写着 normalize the blur kernel。这样模糊不是各方向等价，而是沿向量方向更强。Image pass 只做最终对比度/显示。结果像“图像被流体化的定向笔刷反复重绘”。

**独特亮点**

把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。；3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。；curl 项能让普通 blur warp 产生更自然的旋转笔触。；reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢复。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 效果依赖输入图片，本地截图只代表当前 texture 样本。
- 更适合归入 image processing / anisotropic blur / vector-field warp，而不是纯生成图像。

### #302 Palette Dithering Test / C64 调色板抖动实验

- 原站：https://www.shadertoy.com/view/MtjGRd
- 深读：[doc](../../../deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 C64 调色板抖动实验。shader 先 raymarch 一个重复 SDF 几何场，再把光照强度通过 Bayer 阈值映射到 8 色子调色板，在低分辨率感和离散色阶里保留三维明暗。

**做法拆解**

这是单 image pass。InitPalette 定义 16 色 Commodore 64 调色板，又挑出 8 色金属子调色板。Scene 用 sdSphere、sdBox、sdCylinder 和 opU/opS/opI/opRep 构造重复几何：外层盒体、重复球和圆柱网格组合成被切割的结构。RayMarch 命中 SDF 后，Normal 估算法线，Shade 用漫反射、高光和视角项算出一个灰度强度。 关键不是 SDF 本身，而是 GetDitheredPalette。它把连续强度映射到子调色板索引，并采样 Bayer matrix 纹理作为阈值，在相邻两色之间做空间抖动。最终颜色不是 RGB 连续值，而是“局部像素密度调出来的色阶”。

**独特亮点**

抖动应该接在照明之后，把连续 shade 值压到有限调色板。；Bayer texture 可以替代随机噪声，得到稳定、复古、可控的点阵。；左侧色条用于自检调色板映射，是很好的教学可视化设计。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#505 [SH16B]Escape / 高速隧道逃离场景、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#862 liquid warp / liquid warp 相关的程序视觉效果

**边界与注意**

- 依赖一张 Bayer matrix 纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #638 Camera Obsession 1 / 相机景深与衍射星芒粒子 shader

- 原站：https://www.shadertoy.com/view/MssXDn
- 深读：[doc](../../../deep-generated/shaders/MssXDn-Camera_Obsession_1.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、曲线_线段距离、Bloom_Glow、Blur_Gaussian_Bokeh、色散_RGB Shift、可完整预览、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

相机景深与衍射星芒粒子 shader。它用薄透镜近似计算粒子在胶片平面的 circle of confusion，再把点光源绘制成彩色散景圆和六向星芒，适合作为 bokeh、焦距、film size、点光源镜头伪影的短代码教学样本。

**做法拆解**

这是 single image pass，没有外部输入。代码很短，但主题明确：不做真实 3D 渲染，而是直接模拟相机成像几何。 关键路径： - palette() 用三相正弦生成沿粒子序号变化的彩虹色。 - starline() 根据相对 film 坐标、circle of confusion 半径和 film size 生成一条长衍射线。 - star() 把 starline() 旋转成三组方向，叠出六角星芒。 - mainImage() 对 NumberOfParticles = 64 个点做循环，粒子位置由三角函数曲线给出，然后通过薄透镜公式计算 filmdistance。 - 每个粒子根据 focaldistance、focallength、lensradius 计算 confradius，也就是散景圆半径；片元落在圆内时叠加漫散景，另外叠加星芒贡献。 它适合归为 camera effect / bokeh 教学样本：大部分效果来自“点光源投到胶片平面后的 blur kernel”，不是后处理模糊。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

直接在屏幕空间绘制点光源散景时，用 confradius 控制圆斑大小，比整屏 blur 更便宜。；把星芒写成可旋转的 1D line kernel，再叠加多个方向形成镜头衍射感。；用物理量命名变量，例如 focallength、filmsize、focaldistance，能让短 shader 更容易解释。；彩虹色粒子可以用相位错开的 sin palette，不需要纹理。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#590 GLOW TUTORIAL / 极简 glow 教学 shader、#782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个...、#427 Motion Blur Visualization / 极简 motion blur 教学 shader、#513 edge glow / 视频后处理边缘发光 shader

**边界与注意**

- 粒子数固定为 64，属于视觉演示而不是通用粒子系统。
- 相机模型是简化版，没有真实光圈形状、遮挡、HDR bloom 或真实衍射。
- 背景光线来自星芒函数累积，不适合直接作为真实摄影模拟结论。

### #860 Video Glitch / Video Glitch 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/XtK3W3
- 深读：[doc](../../../deep-generated/shaders/XtK3W3-Video_Glitch.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、SDF_Raymarching、音乐 FFT、视频输入、色散_RGB Shift、CRT_Glitch_扫描线、fBM_多层噪声
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Video Glitch 是一个Video Glitch 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 video 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、mod289、permute、rand、snoise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：109 - GLSL 字节数：3443 - 主要函数名：mainImage, mod289, permute, rand, snoise - bufferReads: 0 - textureSamples: 3 - loops: 0 - noiseMentions: 17 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:video /media/a/e81e818ac76a8983d746784b423178ee9f6cdcdf7f8e8d719341a6fe2d2ab303.webm | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、mod289、permute、rand、snoise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#862 liquid warp / liquid warp 相关的程序视觉效果、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#820 VCR distortion / 单 pass 老录像带劣化滤镜

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-XtK3W3-Video_Glitch/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、mod289、permute、rand、snoise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/tt3yR2
- 深读：[doc](../../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 核心，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、Bloom_Glow
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Pixel Art Aesthetics 是一个Pixel Art Aesthetics 相关的程序视觉效果。代码结构属于 buffer + image，主要技术线索包括 lighting / material shading、temporal feedback / accumulation、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 ACESFilm、IntersectCone、IntersectSphere、IntersectUnitCube、IntersectXUnitCylinder 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：428 - GLSL 字节数：14686 - 主要函数名：ACESFilm, IntersectCone, IntersectSphere, IntersectUnitCube, IntersectXUnitCylinder, SlotMask_PixelPerfect, curveScreen, discardCorners, getSample, getScanline, getScreenColour, getrendersample, mainImage, rotate - bufferReads: 11 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 1 - lightingMentions: 5 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer01.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 | | Common | common | co…

**独特亮点**

用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/解析几何求交

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#561 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#559 Three Pass DOF Example / 多 pass 景深示例、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 ACESFilm、IntersectCone、IntersectSphere、IntersectUnitCube、IntersectXUnitCylinder、SlotMask_PixelPerfect 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #995 Simpler dither godrays / 图像后处理或屏幕滤镜效果

- 原站：https://www.shadertoy.com/view/ltsyWl
- 深读：[doc](../../../deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 教程，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Bloom_Glow、色调映射、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Simpler dither godrays 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、volumetric rendering、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 B16、BA、GetBayerFromCoordLevel、bayer128、bayer16 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：211 - GLSL 字节数：8779 - 主要函数名：B16, BA, GetBayerFromCoordLevel, bayer128, bayer16, bayer2, bayer32, bayer4, bayer64, bayer8, circle, iib, mainImage, populatePatternTable, sun - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 B16、BA、GetBayerFromCoordLevel、bayer128、bayer16、bayer2 的职责；确认 技术实现/几何…

**独特亮点**

用密度场积分塑造云、雾、烟或体积光。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#801 Light rays / 非常干净的 2D light rays 函数样本、#842 The Eye / 图像后处理或屏幕滤镜效果、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-ltsyWl-Simpler_dither_godrays/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 B16、BA、GetBayerFromCoordLevel、bayer128、bayer16、bayer2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #218 Lens Flare Example / 可复用的程序化镜头光斑 shader

- 原站：https://www.shadertoy.com/view/4sX3Rs
- 深读：[doc](../../../deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 参考，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：坐标系统、时间驱动与调色、鼠标、纹理采样、色散_RGB Shift、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。

**做法拆解**

核心函数 lensflare(uv, pos) 以像素相对光源的位置为输入，先计算距离、角度和噪声，再生成多个沿光源轴线分布的 flare 分量。不同分量有不同半径、衰减、偏移和颜色通道权重，因此会出现大圆斑、小 ghost、星芒和横向拖尾。 mainImage 中光源位置可以由鼠标控制，也可以按时间自动移动。最终颜色经过暖色调乘法、噪声压暗和 cc 色彩校正，使 flare 不只是白色叠加，而有胶片感的亮部偏色。

**独特亮点**

镜头 ghost 可以沿 uv；lightPos 的反方向多次取点并设置不同衰减。；角度函数、径向距离和噪声相乘，可以生成不规则星芒。；彩色通道用略不同的强度和位置叠加，可得到自然的色散感。；鼠标控制光源位置很适合做调参预览。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#449 dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader、#941 oklab - optimized color mix / 太空、星云或天体视觉效果、#628 Photoshop blends / GLSL 图层混合公式库、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader

**边界与注意**

- 作者注释给出 Unlicense/public domain 取向，但复用时仍建议保留来源说明。
- 这是屏幕空间后期效果，不包含真实镜头光学模拟。
- 需要和场景亮部配合使用，孤立观看时只是 flare 样例。

### #505 [SH16B]Escape / 高速隧道逃离场景

- 原站：https://www.shadertoy.com/view/4lcGWr
- 深读：[doc](../../../deep-generated/shaders/4lcGWr-_SH16B_Escape.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 核心，优先级 90
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧、解析几何求交、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个高速隧道逃离场景。核心是先用 raymarch 生成带深度的 SDF 通道，再在后处理里根据深度做径向拖影，模拟飞速前进的压迫感。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Buffer A 是完整的 SDF 隧道场景。path(z) 用正弦横向摆动定义轨道中心线，map 在局部路径坐标里组合圆形隧道壁、两侧轨道/电缆、小圆柱、箱体和灯带，并用全局 matid 区分材质。intersect 做 128 步 raymarch，命中距离同时写入 alpha，供后处理使用。 着色阶段用三平面纹理 texcube 给隧道和道具贴噪声纹理，再叠加法线、AO、漫反射、镜面和灯光。相机沿路径以 iTime*8 前进，视线也沿路径前方取样，因此原作应该是高速逃离通道。 Image pass 不重新渲染几何，而是读取 iChannel2 的 Buffer A。它借鉴 mu6k 的 motion blur：先读当前像素的颜色和深度 fb.w，用 1/fb.w*.1 控制模糊幅度，再用噪声扰动后的 5 个径向缩放坐标采样，最后做 gamma 和混合。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

多 pass 后处理可以把 raymarch 命中距离写进 alpha，后续按深度控制 blur、fog 或曝光。；隧道类场景适合先用 path(z) 定义中心线，再把采样点减去路径偏移，几何就能自然沿轨道弯曲。；小型 demoscene 场景可用全局 matid 在 distance function 中传递材质编号，减少结构体开销。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#559 Three Pass DOF Example / 多 pass 景深示例、#724 Unstable Universe / 多 pass 后处理链条示例、#599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo

**边界与注意**

- 当前本地预览是异常白屏，知识库保留源码判断，但视觉归纳不能按截图展开。
- 作品对 Buffer A 的 alpha 深度和 Image pass 输入顺序敏感，本地渲染器后续需要重点复查该类后处理链路。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...

- 原站：https://www.shadertoy.com/view/4ssBWS
- 深读：[doc](../../../deep-generated/shaders/4ssBWS-tripney_spears.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3_media）
- 技术标签：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、体素_网格遍历、Cubemap、纹理采样、视频输入
- Pass/Input：pass buffer 2，image 1；input buffer 3，cubemap 1，texture 1，video 1；预览 完整可预览

**为什么读它**

tripney spears 是“视频亮度高度图 + 程序版画纹理”的样本。它的算法价值在于把动态视频帧先平滑、再量化、再用 Truchet/halftone 距离场和伪 AO 重绘；具体人像素材和作品名则应作为权利敏感内容处理。

**做法拆解**

代码结构为 Video -> Buffer A 横向模糊 -> Buffer B 纵向模糊 -> Image 风格化重绘，复杂度为 medium。Image 同时使用随机纹理、cubemap reflection、两个 buffer 结果，把视频亮度量化成层级，再叠加三角 Truchet 线、伪 AO、轮廓线和反射。 主要技术归类为：video-driven stylization、separable blur、brightness quantization、Truchet/halftone pattern、screen-space AO approximation、normal-from-quantized-gradient、cubemap reflection、outline enhancement。 - GLSL 行数：342 - GLSL 字节数：10015 - 主要函数名：TC, dist, gauss, getCol, getRand, getRandN, getReflection, getTri, getVal, htPattern, mainImage, quantize, sFloor, squantize, tr, tr_i - bufferReads: 0 - textureSamples: 7 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 6 - derivativeMentions: 3 Pass 结构如下： | Pass | Type | File | I…

**独特亮点**

对视频输入先做 separable blur，可显著降低边缘噪声，让后续量化和法线估计更稳定。；亮度量化不仅能做 posterize，还能当作高度层，继续派生 AO、轮廓和法线。；fwidth 参与的平滑 floor/quantize 能保留层级感，同时避免法线断裂。；用程序 Truchet/halftone 填充量化层，可把照片/视频转换成可控的线稿版画风格。；cubemap 反射可以低成本制造金属/浮雕观感，但不必改变核心图案算法。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果、#561 when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader、#899 Pixel Art Aesthetics / Pixel Art Aesthetics 相关的程序视觉效果

**边界与注意**

- 依赖本地 video、随机纹理和 cubemap；缺任一项都会让画面与原作差异明显。
- 权利上不宜复用具体视频肖像素材；推荐只复用“视频亮度 -> 量化层 -> 程序图案重绘”的流程。
- CC BY-NC-SA 3.0 要求署名、非商用和相同方式共享。

### #680 Radial Blur / 经典径向模糊 shader

- 原站：https://www.shadertoy.com/view/4sfGRn
- 深读：[doc](../../../deep-generated/shaders/4sfGRn-Radial_Blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_radial_blur_iq_restricted）
- 技术标签：纹理、Cubemap、视频与外部媒体、纹理采样、Blur_Gaussian_Bokeh、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个经典径向模糊 shader。它先用时间正弦扰动变形纹理采样坐标，再从当前像素沿中心方向做 64 次累积采样，得到向中心坍缩/向外拉伸的高速模糊效果。

**做法拆解**

单 Image pass，输入一张 repeat+mipmap 纹理。deform(p) 用 sin(time+p) 生成二维扰动，再按 sqrt(1+r*r) 拉伸 uv，最后采样 iChannel0 并交换通道为 yxx，形成偏红白的基础纹理。 mainImage 把像素坐标归一化到 [-1,1]，计算从当前点指向中心的步进 d=(0-p)/64。循环 64 次从当前 uv 向中心推进，每次调用 deform(s) 并用逐步衰减的权重 w*=.99 累加。最后整体乘 3.5/64 做亮度归一。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg | 0:4dfGRr |

**独特亮点**

径向模糊可以不需要复杂卷积，只要沿 center；uv 方向重复采样并累加。；在 blur 前先做 uv deformation，会让模糊条带更有流动感，而不是单纯线性拉伸。；每次采样权重略微衰减，可以让中心附近更亮、外侧更柔和。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#628 Photoshop blends / GLSL 图层混合公式库、#800 watercolor / 视频水彩风格化 shader

**边界与注意**

- 效果依赖输入纹理，本地资源缺失时只剩算法框架。
- 没有边界保护和色彩管理，强亮区容易过曝。
- 源码注释写明只作教育展示，不能直接用于商业或非商业产品/项目；知识库中仅作为学习参考。

### #801 Light rays / 非常干净的 2D light rays 函数样本

- 原站：https://www.shadertoy.com/view/lljGDt
- 深读：[doc](../../../deep-generated/shaders/lljGDt-Light_rays.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_light_rays_2d）
- 技术标签：云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿、体积渲染、可完整预览、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个非常干净的 2D light rays 函数样本。它适合用作后处理层或背景层：给定光源位置、主方向、seed 和速度，就能产生可动画的斜向光束。

**做法拆解**

这是单 Image pass，无外部输入。核心函数 rayStrength(raySource, rayRefDirection, coord, seedA, seedB, speed) 只基于屏幕坐标计算光束强度。 函数先计算片元相对光源的方向 sourceToCoord，再取该方向与参考方向的夹角余弦 cosAngle。两组 sin() 和 cos() 使用不同 seed 与时间速度，生成沿角度变化的亮暗条纹。最后乘以距离衰减，让离光源较远处光束变弱。 mainImage() 设置两组屏幕外光源：一个在右下方偏外，另一个更低更远。两组光束分别乘以 0.5 和 0.4 合成，再根据 coord.y 做自上而下的亮度衰减，并将 RGB 调成蓝绿色，模拟水深或雾气吸收。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

用方向夹角的正弦/余弦调制可以快速生成光束条纹。；两组不同 seed 的光束叠加，比单组更自然。；只按屏幕 y 做蓝绿色衰减，就能获得水下或雾中深度感。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#995 Simpler dither godrays / 图像后处理或屏幕滤镜效果、#842 The Eye / 图像后处理或屏幕滤镜效果、#590 GLOW TUTORIAL / 极简 glow 教学 shader、#427 Motion Blur Visualization / 极简 motion blur 教学 shader

**边界与注意**

- 没有遮挡采样，因此光束不会被物体切断。
- 只适合背景或后处理，不能替代真实 volumetric lighting。
- 光源和方向都是硬编码，需要外部场景时应参数化。

### #17 The Drive Home / 雨夜驾驶镜头 shader

- 原站：https://www.shadertoy.com/view/MdfBRX
- 深读：[doc](../../../deep-generated/shaders/MdfBRX-The_Drive_Home.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、音频、鼠标、键盘与交互控制、曲线_线段距离、鼠标、音乐 FFT、视频输入、Blur_Gaussian_Bokeh、依赖音频
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。

**做法拆解**

单 Image pass，输入 musicstream。代码注释说作者想用 point-line distance function 做 3D 感。核心函数： - StreetLights、HeadLights、TailLights 生成不同道路灯光。 - BokehMask 控制散景形状。 - GetDrops 生成雨滴场。 - DistLine / ClosestPoint 用线段距离组织道路/灯光。 雨滴不是 buffer 模拟，而是屏幕空间函数直接生成；背景交通是程序化光斑而不是实际城市模型。

**独特亮点**

交通夜景可以用 bokeh 光斑表达，不必建模车辆和道路。；雨滴前景层能显著增强镜头感。；音乐输入适合控制镜头抖动、节奏和亮度，而不是必须可视化频谱。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个...、#559 Three Pass DOF Example / 多 pass 景深示例、#842 The Eye / 图像后处理或屏幕滤镜效果、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader

**边界与注意**

- 完整体验依赖 musicstream。
- 背景是程序化抽象光场，不适合当真实城市渲染参考。

### #44 Hex Glitch / 复杂的六边形故障/干扰 shader

- 原站：https://www.shadertoy.com/view/lfscD7
- 深读：[doc](../../../deep-generated/shaders/lfscD7-Hex_Glitch.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、纹理采样、视频输入、Bloom_Glow、Blur_Gaussian_Bokeh、CRT_Glitch_扫描线、Hash_随机
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3，texture 1；预览 完整可预览

**为什么读它**

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

**做法拆解**

结构是 Common + Buffer A + Buffer B + Image。Common 很大，包含坐标变换、六边形 tiling、反立体投影、随机/PCG、颜色空间、blend mode、光谱采样和 separable blur。 Buffer A 的 Render 是主效果：把屏幕坐标转到 view 空间，执行 Cartesian2DToHexagonalTiling，再用 morph、phase、ripple、zoom 和 stereographic-like 变形产生六边形故障体。Interfere 叠加静电噪声、水平/垂直位移和色彩 tint，形成信号干扰。Buffer B 对 Buffer A 做 bloom downsample；Image 再把 bloom upsample 回来、加 vignette。

**独特亮点**

把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。；RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。；bloom 可以在 shader 多 buffer 中手写 down/up 采样。；phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader、#832 GM Shaders: CRT / 结构清楚的 CRT 后处理教程、#933 post: bokeh blur, octagon 4pass / 屏幕空间后处理效果

**边界与注意**

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。

### #381 Bokeh blur / 解析式 bokeh blur 实验

- 原站：https://www.shadertoy.com/view/ldf3RN
- 深读：[doc](../../../deep-generated/shaders/ldf3RN-Bokeh_blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、鼠标、Blur_Gaussian_Bokeh、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。

**做法拆解**

作者描述点明方法：每个 cube face 分别模糊，边和角单独处理。代码中的 bokehsquare、bokehtria、cap、handleCorner、project 说明它把立方体投影成屏幕空间面片、边和角，再对这些几何元素做解析 bokeh，而不是先渲染深度图再后处理。 这种方法适合教学“几何感知的景深”：对多边形整体模糊会产生很多 corner case，所以把 face/edge/corner 拆开更可控。

**独特亮点**

景深不一定只能从深度 buffer 做，可以对几何元素直接积分。；面、边、角拆开处理能减少多边形 bokeh 的边界问题。；鼠标控制焦平面适合验证散焦算法是否连续。；简单立方体场景是测试景深和 bokeh 的好基准。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#679 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...、#267 Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader、#628 Photoshop blends / GLSL 图层混合公式库、#559 Three Pass DOF Example / 多 pass 景深示例

**边界与注意**

- 当前案例几何简单，推广到复杂网格会增加大量元素处理。
- 背景是纯色，不能完全验证真实场景里的遮挡和透明混合问题。
- 文档截图只记录一个焦距状态，交互焦平面变化还需要动图验证。

### #513 edge glow / 视频后处理边缘发光 shader

- 原站：https://www.shadertoy.com/view/Mdf3zr
- 深读：[doc](../../../deep-generated/shaders/Mdf3zr-edge_glow.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 教程，优先级 89
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、视频输入、Bloom_Glow、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体、本地预览异常待排查
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

单 Image pass，目标是对视频画面做 Sobel 边缘检测并叠加发光。全局 d = sin(iTime*5)*.5 + 1.5 控制采样核偏移，让边缘光随时间轻微呼吸。 lookup 用当前 uv 加上 dx/dy*d 偏移采样视频，把 RGB 转成 luma。gx 和 gy 是标准 3x3 Sobel 卷积，分别检测水平和垂直梯度。最终 g = gx*gx + gy*gy，g2 = g*(sin(iTime)/2+.5) 作为第二层动态强度，然后把 vec4(0,g,g2,1) 加到原视频颜色上，形成绿/青色边缘辉光。 注释提到使用平方后的梯度是为了掩盖视频噪声，避免弱纹理全部发光。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/视频输入、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。；Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。；视频后处理 shader 的文档要记录输入类型，否则本地黑屏容易被误判为代码问题。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#44 Hex Glitch / 复杂的六边形故障/干扰 shader、#580 Distorted TV / 电视故障后处理 shader、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader

**边界与注意**

- 历史截图缺少有效视频内容，视觉效果仍需用当前 video 支持能力重跑。
- 只基于 luma 梯度，没有做阈值、方向色彩或时间滤波，适合轻量 demo。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/视频输入、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #580 Distorted TV / 电视故障后处理 shader

- 原站：https://www.shadertoy.com/view/ldXGW4
- 深读：[doc](../../../deep-generated/shaders/ldXGW4-Distorted_TV.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、视频输入、色散_RGB Shift、CRT_Glitch_扫描线、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个电视故障后处理 shader。它用 2D simplex noise 驱动竖向滚动、突发跳帧、横向行抖动和静电噪声，再对 RGB 通道使用不同 x 偏移，并叠加高频 scanlines。

**做法拆解**

单 Image pass，描述也明确是 horizontal wiggle distortion、static、vertical movement、scanlines 和 RGB offset 的组合。开头一组 vertJerkOpt、bottomStaticOpt、scalinesOpt 等开关可以分别关闭效果。 噪声基础来自 Ashima 2D simplex noise。staticV(uv) 用多组 snoise 控制静电高度、强度和阈值，再对 x/y 和时间构造高频 noise，返回一条条随机静电亮度。主函数会在 uv.y 附近三个采样行累积 static，形成底部/局部横向雪花。 垂直失真由多个时间噪声触发：vertMovementOn 控制连续向上/向下滚动，vertJerk 与 vertJerk2 叠加突发跳帧，最终 y=mod(uv.y+yOffset,1)。水平失真由 fuzzOffset 和 largeFuzzOffset 组成，分别是细密水平抖动和大尺度行偏移。 最终分别采样红、绿、蓝三个通道：red 使用 uv.x+xOffset-0.01，green 居中，blue 使用 uv.x+xOffset+0.01，再加 static。最后用 sin(uv.y*800)*0.04 减掉扫描线亮度。

**独特亮点**

TV glitch 可拆成可开关的 vertical jerk、movement、static、scanline、RGB offset 和 horizontal fuzz。；RGB 分通道采样偏移是最直接的色散/老电视错位效果。；行级噪声适合用 snoise(time, uv.y*freq) 构造。；静电可对邻近几行加权采样，避免单行太薄。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#820 VCR distortion / 单 pass 老录像带劣化滤镜、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#860 Video Glitch / Video Glitch 相关的程序视觉效果、#514 mpeg artifacts / 视频故障后处理 shader

**边界与注意**

- 依赖 iChannel0 输入；输入本身暗时输出也会偏暗。
- 没有模拟 CRT 曲面、磷光衰减或真实模拟信号链。
- 参数全是硬编码 float，缺少运行时 UI。

### #206 Noise blur / 沿噪声方向场做积分模糊的 2D shader

- 原站：https://www.shadertoy.com/view/4dlGDN
- 深读：[doc](../../../deep-generated/shaders/4dlGDN-Noise_blur.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿噪声方向场做积分模糊的 2D shader。它把 value noise 转成局部方向，在每个像素上沿该方向反复移动并采样纹理，最终把普通纹理拖成像油画纤维或流体笔触一样的曲线模糊。

**做法拆解**

noise 是简单 value noise。map(vec2 p, float offset) 先用正弦扰动坐标，再把噪声值转成角度 a，返回单位方向 vec2(cos(a), sin(a))。这个方向场随时间与屏幕位置偏移变化。 mainImage 对每个像素做 32 次积分：每步根据当前 uv 取方向 dir，沿方向移动采样点，并累积源纹理颜色。结果等价于沿噪声流线做 line integral / directional blur，因此纹理被拉成顺着流场弯曲的长笔触。

**独特亮点**

把标量噪声映射到角度即可得到连续方向场。；line integral blur 能制造流线、毛发、油画和风场痕迹。；每步更新采样坐标，而不是只沿固定方向采样，会得到弯曲轨迹。；偏移量加入时间和屏幕 x，可形成缓慢漂移的动态纹理。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#820 VCR distortion / 单 pass 老录像带劣化滤镜、#862 liquid warp / liquid warp 相关的程序视觉效果、#860 Video Glitch / Video Glitch 相关的程序视觉效果、#580 Distorted TV / 电视故障后处理 shader

**边界与注意**

- 源码头部明确禁止 AI 训练和再分发，后续数据集用途必须排除。
- 它依赖输入纹理，换源图会显著改变观感。
- 32 步积分对纯后处理来说仍有一定成本。

### #514 mpeg artifacts / 视频故障后处理 shader

- 原站：https://www.shadertoy.com/view/Md2GDw
- 深读：[doc](../../../deep-generated/shaders/Md2GDw-mpeg_artifacts.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 核心，优先级 88
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、纹理采样、视频输入、色散_RGB Shift、CRT_Glitch_扫描线、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

单 Image pass。代码先按 16x16 像素划分 block，得到 block id，再用 block/64 加时间 seed 去噪声纹理中取随机值。多个 fract(iTime*...) 形成时间阈值，控制某些帧、某些块、某些扫描线是否触发故障。 触发 block 故障时，RGB 三个通道会分别从偏移后的 uv_r/uv_g/uv_b 采样，产生色差和错位。有些块会丢失色彩，只保留灰度或绿色；有些横线会被染绿；还有一段逻辑用 scanline mask 交替保留 R/G/B，模拟视频编码坏块和压缩条纹。 这种实现不是 MPEG 解码模拟，而是把最容易被人识别的压缩故障特征拆成块随机、通道偏移、亮度丢失和横向线条几类视觉规则。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

压缩伪影适合以编码块为单位做随机，而不是对每个像素独立随机。；RGB 通道采用不同 uv 偏移，可以低成本制造色散和画面撕裂。；多个时间阈值叠加能让故障“偶发”，比持续噪声更像真实视频问题。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#820 VCR distortion / 单 pass 老录像带劣化滤镜、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#580 Distorted TV / 电视故障后处理 shader、#862 liquid warp / liquid warp 相关的程序视觉效果

**边界与注意**

- 历史本地视频输入未正常出图，截图无法验证最终视觉；当前需要重渲染确认 video frame 上传。
- 这是风格化故障，不模拟真实 MPEG 编码流程、运动补偿或量化误差。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入、技术实现/后处理/色散_RGB Shift 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #782 Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个...

- 原站：https://www.shadertoy.com/view/Xlc3D2
- 深读：[doc](../../../deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、视频输入、Value_Perlin_Simplex 噪声、体积渲染、依赖音频
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Circle & Polygon Lens Flare 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：110 - GLSL 字节数：3678 - 主要函数名：circle, mainImage, regShape, rnd, sun - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/zongo-1/09-hitori-bocchi-1b?in=zongo-1/sets/serial-experiments-lain-bootleg | 0:4dfGRr |

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/音乐 FFT

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#17 The Drive Home / 雨夜驾驶镜头 shader、#638 Camera Obsession #1 / 相机景深与衍射星芒粒子 shader、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#724 Unstable Universe / 多 pass 后处理链条示例

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-Xlc3D2-Circle_Polygon_Lens_Flare_/thumbnail.jpg

### #862 liquid warp / liquid warp 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/wtXXD2
- 深读：[doc](../../../deep-generated/shaders/wtXXD2-liquid_warp.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Bloom_Glow、色调映射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

liquid warp 是一个liquid warp 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、postprocess / screen filter、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、hash2、mainImage、noise、pattern 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：82 - GLSL 字节数：2689 - 主要函数名：fbm, hash2, mainImage, noise, pattern - bufferReads: 0 - textureSamples: 4 - loops: 0 - noiseMentions: 25 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、hash2、mainImage、noise、pattern 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#860 Video Glitch / Video Glitch 相关的程序视觉效果、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#820 VCR distortion / 单 pass 老录像带劣化滤镜、#677 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-wtXXD2-liquid_warp/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、hash2、mainImage、noise、pattern 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #435 Playing around shader / 实验性 buffer 光斑/分形后处理 shader

- 原站：https://www.shadertoy.com/view/NdscDf
- 深读：[doc](../../../deep-generated/shaders/NdscDf-Playing_around_shader.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：4 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧、纹理采样、Blur_Gaussian_Bokeh、色散_RGB Shift、色调映射、分形_空间折叠
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

**做法拆解**

两 pass：Buffer A 生成原始图案，Image pass 对 Buffer A 做强后处理。Buffer A 里包含大量分形距离估计函数和折叠函数，如 jb、DEmine、sphere_fold、de22、DEeerr、fractal、fractal_de46，但主路径主要通过 lens 函数把 ring、box、jb3 分形项和 Voronoi 点亮叠加。mainImage 对 15 个随机 offset 做旋转和 lens 叠加，形成放射状粒子/光斑。 Image pass 先用 blur2 做 150 点黄金角散布的能量加权模糊，再沿屏幕中心方向做 20 次 RGB 分离采样，制造径向色散。最后经过指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma，把 Buffer A 的亮斑压成高对比图像。

**独特亮点**

复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。；黄金角螺旋采样适合做高质量散布 blur/bokeh。；径向 RGB 偏移采样能快速做强烈 chromatic aberration。；保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#505 [SH16B]Escape / 高速隧道逃离场景、#618 One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader、#591 Buffer pass bloom / buffer atlas 版 bloom pipeline、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

**边界与注意**

- 原始描述和标签几乎无信息，语义分类只能依赖源码和截图。
- Buffer A 里大量函数是实验残留，可读性和可复用性较弱。
- 后处理非常重，150 次 blur 加 20 次径向采样成本高。

### #842 The Eye / 图像后处理或屏幕滤镜效果

- 原站：https://www.shadertoy.com/view/Xd2XDm
- 深读：[doc](../../../deep-generated/shaders/Xd2XDm-The_Eye.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 案例，优先级 87
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

The Eye 是一个图像后处理或屏幕滤镜效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 blur、hash、hash2、mainImage、pix 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；postprocess: postprocess / screen filter。 - GLSL 行数：73 - GLSL 字节数：2054 - 主要函数名：blur, hash, hash2, mainImage, pix, pix2, tri - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 blur、hash、hash2、mainImage、pix、pix2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；Bloom、景深、运动模糊、色调映射与风格化后期：理解最终画面如何通过后处理获得摄影感、复古感或插画感。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#410 Bokeh Paralax / 程序化 2D bokeh 背景、#995 Simpler dither godrays / 图像后处理或屏幕滤镜效果、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#862 liquid warp / liquid warp 相关的程序视觉效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000127-Xd2XDm-The_Eye/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 blur、hash、hash2、mainImage、pix、pix2 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #109 Glitch transform / 物体驱动的 glitch 变形 shader

- 原站：https://www.shadertoy.com/view/XtyXzW
- 深读：[doc](../../../deep-generated/shaders/XtyXzW-Glitch_transform.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、CRT_Glitch_扫描线、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个物体驱动的 glitch 变形 shader。它用 SDF 在十二面体和二十面体之间分层 morph，并把 glitch 概率绑定到模型命中结果，让块状位移、局部时间冻结和条纹高亮随模型一起运动。

**做法拆解**

单 Image pass。几何部分用 generalized distance field 写了 fDodecahedron 和 fIcosahedron，mainModel 根据 Progress 在十二面体和二十面体之间形变，并沿 y 方向做渐进的 ShapeBlend 与 SpinBlend，所以模型会像分层翻转/扭转一样变形。 glitch 部分不是简单后处理。glitchSeed 会对当前屏幕坐标重新调用 raymarchPixel，如果打到模型，就用模型材质亮度提高 glitch 概率。因此块状交换、冻结时间、静态噪声和条纹颜色更容易出现在模型区域，看起来像 glitch 附着在物体上。glitchSwap 做多尺度块交换，glitchTime 局部冻结时间，glitchColor 在小条带里放大/截断颜色。

**独特亮点**

glitch 不必全屏均匀应用，可以通过二次 raymarch 做对象遮罩。；多面体 SDF 之间的纵向 blend 能产生“从一端开始变形”的过渡。；位置交换、时间冻结和颜色条带是三种可以叠加的 glitch 维度。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#505 [SH16B]Escape / 高速隧道逃离场景、#559 Three Pass DOF Example / 多 pass 景深示例、#599 Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo、#462 Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader

**边界与注意**

- glitch 仍发生在屏幕坐标层，物体遮罩只是提高概率，不是真几何破碎。
- 模型是两个规则多面体之间的 morph，语义结构较简单。
- 代码长且后处理和几何耦合，复用时应拆成 SDF morph 与 glitch mask 两部分。

### #410 Bokeh Paralax / 程序化 2D bokeh 背景

- 原站：https://www.shadertoy.com/view/4s2yW1
- 深读：[doc](../../../deep-generated/shaders/4s2yW1-Bokeh_Paralax.md)
- 学习位置：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期
- 难度与角色：2 / 核心，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、Blur_Gaussian_Bokeh、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

**做法拆解**

单 Image pass，无外部资源。Circle 是圆形 SDF，Rand 为 cell 生成稳定随机，BokehLayer 在网格 cell 内决定圆斑位置、半径、亮度和颜色。mainImage 先给背景调渐变，再对同一个坐标连续 Rotate 并调用多次 BokehLayer。 每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。

**独特亮点**

Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。；多层速度差比单层随机点更容易产生空间感。；Circle 输出可直接作为 alpha/亮度曲线，适合调节柔边。；可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

**学习动作**

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

**对照阅读**

#842 The Eye / 图像后处理或屏幕滤镜效果、#580 Distorted TV / 电视故障后处理 shader、#206 Noise blur / 沿噪声方向场做积分模糊的 2D shader、#513 edge glow / 视频后处理边缘发光 shader

**边界与注意**

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 Paralax，检索时要注意和 Parallax 的拼写差异。
