# 5.4 纹理、Cubemap、视频与外部媒体

[返回教学手册目录](../README.md)

所属阶段：状态系统：多 Pass、反馈、模拟、音频与交互

理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

## 学习定位

### 要掌握的概念

- texture sampling
- mipmap
- cubemap
- video input
- webcam
- volume texture

### 练习目标

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #226 Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 已深读，可直接学习（reviewed_visual_and_code） | 一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。 | [doc](../../../deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md) |
| #502 Texture Repetition V / iq 的纹理去重复示例 | 已深读，可直接学习（reviewed_visual_and_code） | 一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。 | [doc](../../../deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md) |
| #578 Fractal Texturing / 多尺度纹理采样教学 shader | 已深读，可直接学习（reviewed_visual_and_code_tutorial） | 一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。 | [doc](../../../deep-generated/shaders/mds3R4-Fractal_Texturing.md) |
| #363 Filtering procedurals / 程序纹理抗锯齿教学 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。 | [doc](../../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md) |
| #488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 已深读，可直接学习（reviewed_visual_and_code） | 一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。 | [doc](../../../deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| #296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 已深读，可直接学习（reviewed_visual_and_code） | 一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh … | [doc](../../../deep-generated/shaders/WljSWz-Copper_Flesh.md) |
| #528 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 已深读，可直接学习（reviewed_visual_and_code_mit） | 一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。 | [doc](../../../deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md) |
| #604 Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 已深读，可直接学习（reviewed_visual_and_code） | 一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。 | [doc](../../../deep-generated/shaders/M3sXDS-Fidget_Cube.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：6 个。先读 #296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：3 个。先读 #502 Texture Repetition V / iq 的纹理去重复示例、#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#363 Filtering procedurals / 程序纹理抗锯齿教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：3 个。先读 #528 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo、#592 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Bloom、景深、运动模糊、色调映射与风格化后期：2 个。先读 #226 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#578 Fractal Texturing / 多尺度纹理采样教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 相机射线与解析几何求交：2 个。先读 #374 Reprojection II / cubemap 重投影实验、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Texture Repetition I 是一个Texture Repetition I 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi… | [doc](../../../deep-generated/shaders/4tsGzf-Texture_Repetition_I.md) |
| #563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。 | [doc](../../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md) |
| #988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Raymarched Surface Displacement 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、li… | [doc](../../../deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md) |
| #504 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。 | [doc](../../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md) |

本章学习目标：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

## 本章技术分布

- Shader 数量：18
- 难度范围：2-5
- 角色结构：教程 6，参考 4，核心 4，案例 2，进阶 2
- 预览能力：完整可预览 17，视觉可预览 1
- 整理质量：已深读 14，结构化草稿 2，其他生成/未知 2

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 17 |
| 技术实现/音视频与输入/纹理采样 | 15 |
| 技术实现/运行能力/依赖外部媒体 | 14 |
| 技术实现/几何生成/SDF_Raymarching | 12 |
| 技术实现/渲染与材质/法线_阴影_AO | 9 |
| 技术实现/程序信号/Hash_随机 | 7 |
| 技术实现/音视频与输入/Cubemap | 5 |
| 技术实现/后处理/抗锯齿 | 4 |
| 技术实现/后处理/色调映射 | 4 |
| 技术实现/后处理/Blur_Gaussian_Bokeh | 4 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 3 |
| 技术实现/几何生成/高度场追踪 | 3 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（6）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/依赖外部媒体、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5 | 进阶 | cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。；体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。… |
| #604 Fidget Cube / 环境光驱动的 SDF 折叠玩具 | 5 | 参考 | 多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。；Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查… |
| #563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 4 | 核心 | 视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。；大格按局部高度差自适应细分，能在成本固定时增强边缘细节。；对 box extrusion 使用 SDF ray… |
| #988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader | 3 | 教程 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；纹理、Cubemap、视频与外部媒体：理解纯程序 shader… |
| #186 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5 | 进阶 | 动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。；简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。；把抽象技术对… |
| #274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo | 3 | 核心 | 简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。；命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV… |

### Hash、随机、噪声与 fBM（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/音视频与输入/纹理采样、技术实现/运行能力/可完整预览、技术实现/程序信号/Hash_随机。 本章目标仍然是：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #502 Texture Repetition V / iq 的纹理去重复示例 | 2 | 教程 | 去平铺可以不切 tile，而是用低频噪声决定采样 offset，cache 友好。；两个 offset 之间插值比硬切换更不容易出现块状边界。；textureGrad 保留原坐标… |
| #989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果 | 2 | 教程 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；纹理、Cubemap、视频与外部媒体：理解纯程序 shader 和… |
| #363 Filtering procedurals / 程序纹理抗锯齿教学 shader | 4 | 参考 | 对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。；程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。… |

### 2D 形状函数、mask 与抗锯齿（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/程序信号/Domain Warping。 本章目标仍然是：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #528 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 4 | 参考 | 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。；各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。；用时间控… |
| #592 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | 案例 | Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的… |
| #376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader | 2 | 案例 | 屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。；对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。；抗锯齿和 motion … |

### Bloom、景深、运动模糊、色调映射与风格化后期（2）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/音视频与输入/纹理采样、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #226 Texture - Better Filtering / 单次纹理采样的改进滤波演示 | 2 | 教程 | 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。；f*f*(3-2*f) 是非常便宜的平滑权重替代。… |
| #578 Fractal Texturing / 多尺度纹理采样教学 shader | 3 | 教程 | 自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。；多尺度采样配 textureGrad 更稳定，避免自动导数在缩放纹理上失真。；左右分屏是展示纹理算法差异的高效形式。… |

### 相机射线与解析几何求交（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/音视频与输入/纹理采样、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #374 Reprojection II / cubemap 重投影实验 | 4 | 核心 | 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。；解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。；一张清晰 cubemap 负责投… |
| #214 Tissue / 把二维纹理堆叠成组织隧道的 shader | 3 | 核心 | 2D 纹理高度场可以通过多层扫描伪装成体积隧道。；length + atan 的圆柱映射适合把平面纹理卷成管腔。；深度层 uv.z 可同时控制遮挡、颜色和雾化。；少量随机采样能减… |

## 案例详解

### #226 Texture - Better Filtering / 单次纹理采样的改进滤波演示

- 原站：https://www.shadertoy.com/view/XsfGDn
- 深读：[doc](../../../deep-generated/shaders/XsfGDn-Texture_-_Better_Filtering.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、纹理采样、Blur_Gaussian_Bokeh、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

**做法拆解**

textureNice 是核心：它先根据纹理尺寸把 uv 转到 texel 空间，拆出整数 texel 坐标和小数偏移，然后用三次 smoothstep 曲线重映射小数部分，最后仍然只做一次硬件双线性 texture 采样。 普通 bilinear 的小数权重是线性的，放大或低分辨率纹理时容易显得块状、过渡生硬。这里把插值权重改成平滑曲线，使 texel 间过渡更柔和。mainImage 用一个移动分界线把普通采样和 textureNice 并排比较。

**独特亮点**

在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。；f*f*(3-2*f) 是非常便宜的平滑权重替代。；对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。；只做一次 texture fetch 的滤波技巧适合性能敏感场景。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#578 Fractal Texturing / 多尺度纹理采样教学 shader、#504 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo、#502 Texture Repetition V / iq 的纹理去重复示例

**边界与注意**

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。

### #502 Texture Repetition V / iq 的纹理去重复示例

- 原站：https://www.shadertoy.com/view/Xtl3zf
- 深读：[doc](../../../deep-generated/shaders/Xtl3zf-Texture_Repetition_V.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理采样、色散_RGB Shift、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。

**做法拆解**

单 Image pass，iChannel0 是被重复的主纹理，iChannel1 是低频随机纹理。核心函数 textureNoTile(x,v) 先用 texture(iChannel1,0.005*x).x 得到低频随机值 k，把它映射到 8 个 offset 档位：l=k*8，ia=floor(l)，ib=ia+1，f=fract(l)。 两个 offset 由 sin(vec2(3,7)*ia/ib) 生成。函数用 dFdx/dFdy 保存原始纹理坐标梯度，然后对 iChannel0 做两次 textureGrad(x+v*off, duvdx, duvdy)，最后用 smoothstep(0.2,0.8,f-0.1*sum(cola-colb)) 在两个 offset 采样之间混合。主函数随时间改变缩放 (4+6*s) 和 offset 强度 f，用于展示方法在不同重复尺度下的效果。

**独特亮点**

去平铺可以不切 tile，而是用低频噪声决定采样 offset，cache 友好。；两个 offset 之间插值比硬切换更不容易出现块状边界。；textureGrad 保留原坐标导数，避免 offset 采样破坏 mipmap 选择。；混合权重略受颜色差影响，可以减少高反差纹理的明显 crossfade。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#363 Filtering procedurals / 程序纹理抗锯齿教学 shader、#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader

**边界与注意**

- 仍会有轻微 ghost/crossfade，作者也说明 mipmap 结果只是折中。
- 需要额外低频随机纹理通道。
- 对带方向性或结构语义强的贴图，offset 混合可能产生不合理局部结构。

### #578 Fractal Texturing / 多尺度纹理采样教学 shader

- 原站：https://www.shadertoy.com/view/mds3R4
- 深读：[doc](../../../deep-generated/shaders/mds3R4-Fractal_Texturing.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_tutorial）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、读 ShaderToy 工程、拆函数与调试、纹理采样、分形_空间折叠、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个多尺度纹理采样教学 shader。它根据像素深度在三个指数尺度上采样同一纹理，并用 LOD 小数部分平滑混合，从而让自然纹理在远近尺度上保持相对一致的细节密度。

**做法拆解**

单 Image pass，是一个纹理 LOD 技巧教学。fractal_texture 根据传入的 depth 计算 LOD=log(depth)，取 floor(LOD) 和小数部分，构造三个不同尺度的 uv：exp(LOD_floor-1)、exp(LOD_floor)、exp(LOD_floor+1)。然后采样三次纹理，将中间尺度与前后尺度的插值平均，得到连续尺度过渡。 fractal_texture_mip 是实际展示使用的版本。它在相同三尺度采样基础上，用 dFdx(uv)/depth*exp(1) 和 dFdy(uv)/depth*exp(1) 构造连续导数，再通过 textureGrad 显式传入梯度，避免自动 mip 在多尺度 uv 上跳变。 主函数构造一个伪透视地面：perspective=1/abs(5-uv.y*8)，coords=uv*perspective*scale，其中 scale=exp(cos(iTime*.5)*2.5) 做缩放动画。depth=length(vec3(uv,1))*scale*perspective 再按分辨率校正。左半屏采样普通 texture(iChannel0, coords*4)，右半屏调用 fractal texture，并加顶部亮度和中线。

**独特亮点**

自然纹理可按深度在多个尺度间混合，减少近看糊、远看碎的问题。；多尺度采样配 textureGrad 更稳定，避免自动导数在缩放纹理上失真。；左右分屏是展示纹理算法差异的高效形式。；log(depth) 给出连续尺度索引，比手动阈值切换平滑。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#226 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#504 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具

**边界与注意**

- 作者说明砖块等结构性纹理不一定适合，会破坏固定尺度语义。
- 需要额外 3 次纹理采样，成本高于普通 mip。
- 这只是平面伪透视示例，实际 3D 材质还要接入真实深度或 footprint。

### #989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/4tsGzf
- 深读：[doc](../../../deep-generated/shaders/4tsGzf-Texture_Repetition_I.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：2 / 教程，优先级 94
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Texture Repetition I 是一个Texture Repetition I 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、Voronoi / cellular、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hash4、mainImage、textureNoTile 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：70 - GLSL 字节数：3097 - 主要函数名：hash4, mainImage, textureNoTile - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/ad56fba948dfba9ae698198c109e71f118a54d209c0ea50d77ea546abad89c57.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 hash4、mainImage、textureNoTile 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；纹理、Cubemap、视频与外部媒体：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#363 Filtering procedurals / 程序纹理抗锯齿教学 shader、#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#502 Texture Repetition V / iq 的纹理去重复示例、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-4tsGzf-Texture_Repetition_I/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hash4、mainImage、textureNoTile 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #363 Filtering procedurals / 程序纹理抗锯齿教学 shader

- 原站：https://www.shadertoy.com/view/MdjGR1
- 深读：[doc](../../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：Hash、随机、噪声与 fBM、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、纹理采样、抗锯齿、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。

**做法拆解**

这个 shader 使用 MIT License。它不是为了展示复杂场景，而是演示如何把材质纹理采样和光照/可见性解耦。场景本身只有平面和几个球体，交点通过解析 sphere/plane 相交得到，光照包含软阴影、遮蔽和简单 specular。 关键在 sampleTextureWithFilter。主射线命中后，代码同时计算当前像素、右邻像素、上邻像素的相机射线，并把邻居射线与命中点切平面相交，得到 ddx_pos/ddy_pos。这些位置再转为程序纹理空间，形成该像素的纹理 footprint。程序纹理会根据 footprint 大小自适应做最多 10x10 次采样平均。分割线左边调用未过滤 sampleTexture，右边调用过滤版本。

**独特亮点**

对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。；程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。；对比演示用屏幕分割线非常直观，适合技术说明类 shader。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#374 Reprojection II / cubemap 重投影实验、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader

**边界与注意**

- 当前示例只处理 primary ray 的纹理 footprint，反射、折射和复杂间接路径需要额外推导。
- MIT 允许复用，但需要保留版权与许可声明。

### #488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景

- 原站：https://www.shadertoy.com/view/tdtyDs
- 深读：[doc](../../../deep-generated/shaders/tdtyDs-Asymmetric_Hexagon_Landscape.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪、SDF_Raymarching、Cubemap、纹理采样、Hash_随机
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

**做法拆解**

三 pass：Common 定义 offset hexagon、hash、height map、polygon SDF 和 extrusion 工具；Cube A 预计算 wrapped distance fields 和 height map；Image 用 cubemap 数据 raymarch 挤出的六边形块。Common 中 OFFSET_VERTICES、QUANTIZE_HEIGHT、QUANTIZE_WATER、LEVELS=19、WLEV=7.22 控制地形形态。 Cube A 的 df 每个 repeat cell 内处理 4 个 block center，并用 6 个 offset vertices 构造非对称六边形。它把 face distance 写入 cubemap face 0，把高度图写入 face 5。Image 的 hmBlock 从 face 5 取高度，并沿 path(z) 挖出相机通行谷地；blocks 从 face 0 取四个距离场，对每个六边形块做 extruded pylon 距离比较。map 把地面和 blocks 取 min，trace 96 步 marching，命中后根据 gID/gV/gP/d2D 还原 block ID、顶面/侧面、窗户和水面/建筑/草地材质。

**独特亮点**

复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。；非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。；返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。；地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#186 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader、#563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具

**边界与注意**

- Cubemap 预计算和 Image pass 强耦合，换 renderer 或采样过滤要仔细验证。
- 距离场并非处处严格 Lipschitz，trace 和 shadow 中有不少经验性缩短/放宽。
- 源码体量大，tiling、height、material 和 camera 逻辑交织，维护成本高。

### #296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

- 原站：https://www.shadertoy.com/view/WljSWz
- 深读：[doc](../../../deep-generated/shaders/WljSWz-Copper_Flesh.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 1，common 1，cubemap 1，image 1；input cubemap 3，keyboard 2，buffer 1，texture 1；预览 视觉可预览

**为什么读它**

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

**做法拆解**

这是一个“把 polymesh/SDF 烘成体数据再做体位移”的复杂实验。Cube A 用 mHead 在 cubemap 各面写入头部 SDF 体数据，Common 提供 cubemap face 与 3D 空间之间的 texToSpace、spaceToTex 和 mapTex。Image pass 再通过 mHead 从 cubemap 读取头部距离场。 calcDisplacement 用 fBm/纹理在模型可见区域制造细节位移，map 会在靠近头部表面时把位移叠回距离。calcNormal 多步采样位移后的距离场，softshadow 和 calcAO 增加光照层次。按描述可用 f 切换 flesh 版本，l 关闭 texture loop，鼠标点击 closeup。这个 shader 的重点是体数据 SDF 与表面位移材质，而不是截图中的抽象色块。

**独特亮点**

cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。；体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。；mapTex 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。；按键切换材质/纹理 loop 对材质研究很有价值。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#186 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader、#488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具

**边界与注意**

- 源码中未看到明确许可声明。
- 本地截图没有清晰显示完整头部，应补充其他相机/按键状态截图。
- 这个样本应归为 volume-SDF material experiment，而不是普通抽象纹理。

### #528 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo

- 原站：https://www.shadertoy.com/view/dtSfDD
- 深读：[doc](../../../deep-generated/shaders/dtSfDD-Gaussian_Splatting_3.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧、Blur_Gaussian_Bokeh、色散_RGB Shift、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

**做法拆解**

单 Image pass。开头的大型 uint data[] 保存 500 个 splat，每个 splat 用 2 个 uint、共 8 字节编码。第一个 uint 保存 width、height、angle、green；第二个保存 x、y、red-green、blue-green。clamp8 负责处理颜色差值的 under/overflow。 gaussian(p,c,r,a,anim) 先把像素坐标减去 splat 中心，动画阶段还会按中心坐标给一点余弦扰动；随后按 8 bit angle 旋转坐标，再除以宽高半径，返回 exp(-4*dot(p,p)) 的各向异性 gaussian 权重。 主函数把屏幕映射到 512x512 图像坐标。时间 t 控制 splat 出现顺序：base=max(0,500-125*t)，前几秒从少量 splat 逐渐补齐到 500 个；anim 在 t 接近 8 时触发扰动。循环从 base 到 499 解包每个 splat，把背景白色按 gaussian 权重 mix 到 splat 颜色。最后在图像外侧加黑边。

**独特亮点**

图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。；各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。；用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#592 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具

**边界与注意**

- 这是 2D image fitting，不包含 3D 相机、深度排序或现代 3DGS 的协方差投影。
- 500 splat 全量循环对 fragment shader 来说仍有固定成本，适合 demo 和压缩研究。

### #604 Fidget Cube / 环境光驱动的 SDF 折叠玩具

- 原站：https://www.shadertoy.com/view/M3sXDS
- 深读：[doc](../../../deep-generated/shaders/M3sXDS-Fidget_Cube.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、大型场景组织、材质 ID、模块化与镜头、曲线_线段距离、SDF_Raymarching、2D SDF 图形、Cubemap、纹理采样
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。

**做法拆解**

三 pass 结构。Common 放 ACES tonemap、Fresnel、天空大面积灯、随机半球采样、矩阵变换和基础 SDF。Cubemap pass 预计算环境光：对每个 cubemap 方向采样 512 个半球方向得到 diffuse，并把 sky(rayDir) 的强度写进 alpha 作为 specular 近似。它还在前几帧后复用旧 cubemap，避免预览黑屏。 Image pass 把玩具拆成 8 个小 cube。cubeTransforms 根据 beat() 生成一组折叠矩阵：先绕 x/z 分几步展开，再折回，最后每四拍旋转。每个 cube 的局部形状在 sdTriBox 和 sdCircleBox 之间按 shapeFactor morph。sceneSDF 遍历 8 个 transform，取最近距离并把 cube index 当材质 id。 渲染先用 AABB 做早退，再 raymarch。命中后根据 cube id 取局部坐标做 box mapping，外侧面和内侧面用不同颜色，并在接近边缘处加浅色 outline。照明完全依赖 cubemap：法线方向取 diffuse，反射方向取 alpha 做 specular，再乘 8 次半球 AO。未命中时显示 procedural sky。

**独特亮点**

多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。；Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查询。；对 SDF 命中返回部件 id，后续材质可回到该部件局部坐标做贴图。；snapping 曲线让折叠动画有机械卡点感。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#186 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader、#488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

**边界与注意**

- 变换数组和 cube 数量是编译期固定，扩展更多部件需要改 shader 结构。
- 环境光预计算依赖 cubemap pass 支持，本地/平台预览质量可能不同。
- 当前 SDF 只是玩具外形抽象，不包含真实 fidget cube 的按钮/开关细节。

### #563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader

- 原站：https://www.shadertoy.com/view/tsdXDB
- 深读：[doc](../../../deep-generated/shaders/tsdXDB-Extruded_Video_Image.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：4 / 核心，优先级 91
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：SDF 基元、布尔组合与 Raymarching、高度场追踪：海面、地形与单值表面、高度场追踪、SDF_Raymarching、体素_网格遍历、视频输入、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

单 Image pass，但逻辑并不简单。注释说明它受 flockaroo 的 voxel video 启发，用 raymarched extrusion 做单 pass 版视频图像浮雕。源码默认开启 SUBDIVIDE、SPARKLES 和 GRAYSCALE，目标是把视频亮度变成立体方块高度。 getTex(p) 从 iChannel0 采样视频纹理，并做宽高适配和颜色平方；hm(p) 把采样色转成灰度高度。blocks(q3) 是核心建模函数：屏幕平面按 1/16 尺度分块，每个格子的高度来自对应视频像素。高度先量化到 15 级左右，再通过 IQ 风格 box SDF 和 opExtrusion 生成从地板向上的方形柱。 如果开启 SUBDIVIDE，函数还会采样当前大格四个角的高度。当高度差超过阈值时，把大格拆成四个小块，各自用对应高度挤出。这样平坦区域保持大像素块，高对比边缘自动细分，减少视频轮廓过糊。 map(p) 把地面和 blocks 合并，并记录 gID/objID。trace 用最多 64 步 raymarch，步长乘 0.7 稳定前进。命中后计算法线、软阴影、AO、灯光和相机光；物体颜色来自视频采样或灰度，高度块上还可用 hash 加闪烁 sparkles。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。；大格按局部高度差自适应细分，能在成本固定时增强边缘细节。；对 box extrusion 使用 SDF raymarch，可把 2D 像素图变成立体建筑/浮雕。；用原图颜色回填物体表面，能保留视频内容识别度。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo

**边界与注意**

- 历史本地自动预览未拿到有效视频输入，当前记录以源码阅读为主；需要重跑 video frame 上传路径。
- 单 pass raymarch 大量柱体，复杂输入下性能压力较高。
- 高度来自亮度，暗色但重要的图像区域会被压低。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/4dj3Dw
- 深读：[doc](../../../deep-generated/shaders/4dj3Dw-Raymarched_Surface_Displacement.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 教程，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、相机射线与解析几何求交、SDF_Raymarching、鼠标、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Raymarched Surface Displacement 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcLighting、calcOcclusion、calcShadow、camPolar、distBox 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：256 - GLSL 字节数：7442 - 主要函数名：calcLighting, calcOcclusion, calcShadow, camPolar, distBox, distSphere, getDist, getNormal, mainImage, marchThroughField, shade, tex3D - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 24 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcLighting、calcOcclusion、calcShadow、camPolar、distBox、distSphere 的职责；确认 技术实现/几何生成/SDF_Ra…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；纹理、Cubemap、视频与外部媒体：理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#504 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo、#296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-4dj3Dw-Raymarched_Surface_Displacement/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcLighting、calcOcclusion、calcShadow、camPolar、distBox、distSphere 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #186 [SH18] Human Document / 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader

- 原站：https://www.shadertoy.com/view/XtcyW4
- 深读：[doc](../../../deep-generated/shaders/XtcyW4-_SH18_Human_Document.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：5 / 进阶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Cubemap、鼠标、纹理采样、法线_阴影_AO
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。

**做法拆解**

这个作品的重点是把人体动作数据压缩进 shader。Common 注释说明：它取 CMU motion capture 中 14 根骨骼、760 帧的位置，对每根骨骼的坐标做 Fourier 变换，只保留一部分系数；Buffer A 保存这些系数并在运行时反变换重建骨骼位置。 Buffer B 生成 BRDF LUT 或环境光相关数据，Buffer C 做开头/结尾的自定义动画辅助。Image pass 的 getSpherePosition 取回重建后的骨骼点，mapBody 用球和 capsule 在骨骼之间 smooth min 成人体。map 再把人体、桌面、纸张、头部和铅笔统一到同一个 SDF 场景里，最后用 IBL/PBR 方式渲染。

**独特亮点**

动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。；简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。；把抽象技术对象放到真实桌面场景中，能让概念更容易被理解。；IBL/BRDF LUT 可以提升 SDF 静物的材质可信度。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验、#604 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#488 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader

**边界与注意**

- 源码标注 CC BY-NC-SA 4.0，并引用 CMU mocap 数据；整理和后续使用需要保留来源与许可。
- 人体是胶囊化近似，不追求解剖细节。
- 核心价值在 mocap 压缩和重建，若脱离动画数据，场景本身并不复杂。

### #374 Reprojection II / cubemap 重投影实验

- 原站：https://www.shadertoy.com/view/Msf3z4
- 深读：[doc](../../../deep-generated/shaders/Msf3z4-Reprojection_II.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、SDF_Raymarching、Cubemap、纹理采样、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass image 1；input cubemap 2；预览 完整可预览

**为什么读它**

一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。

**做法拆解**

核心是把 cubemap 当作场景材质与反射来源。TraceFloor、TraceColumn、TracePillar、TraceBuildingSide、TraceScene 用解析几何追踪地面、柱体、楼板和建筑面；Project 与 SceneColor 把 cubemap 图像投射到命中的 3D 表面，再用另一张模糊 cubemap 做反射或近似环境光。 这类作品的重点不是生成新几何，而是“把已有全景图变成可移动相机下的近似 3D 场景”。点击显示网格的功能也说明作者关心投影误差和几何对齐。

**独特亮点**

对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。；解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。；一张清晰 cubemap 负责投影材质，另一张模糊 cubemap 负责反射/环境。；调试网格对重投影类 shader 很重要，可以暴露投影拉伸和接缝。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader、#363 Filtering procedurals / 程序纹理抗锯齿教学 shader

**边界与注意**

- 真实几何只是近似代理，视角变化太大时会露出错位。
- 依赖 cubemap 资源，不是完全程序生成。
- 本地截图中部分柱廊较暗，细节仍受输入贴图质量限制。

### #504 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo

- 原站：https://www.shadertoy.com/view/lsGGDd
- 深读：[doc](../../../deep-generated/shaders/lsGGDd-Load_Custom_Textures.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 教程，优先级 90
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：星空、星云、行星与宇宙尺度、相机射线与解析几何求交、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、Bloom_Glow、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

单 Image pass，理论上需要 3 个自定义纹理：地表、云层和夜间灯光。注释给了 2048 和 1024 两套 Dropbox 图片的 SetTexture 命令，并说明 CORS 要求。Render 先计算旋转太阳方向 LightDir 和屏幕空间太阳 halo；若当前 uv 没有命中球体，则只返回太阳光晕。 命中球体后，Normal=vec3(uv,sqrt(z))，球面 UV 由 atan(Normal.z,Normal.x) 和 atan(length(Normal.xz),Normal.y) 得到。Ground 采地表贴图，Cloud/Cloud2 采云层贴图，Night 采夜光贴图，KsMap 从云贴图某一行取一个简化 specular mask。着色包括 diffuse、云阴影 Shadow=1-pow(Cloud2.x,.2)、海洋 mask、云层混白、specular、夜侧灯光、大气散射 Scatter 和太阳 halo。最后 pow(Render(1.05*uv), vec3(0.45)) 做 gamma。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

球面地球可以用解析屏幕圆盘和 sqrt(1-dot(uv,uv)) 得到法线，避免 raymarch。；云层双采样可作为简化阴影，让地表受云遮挡。；夜光贴图只在背光侧按 dot(Normal,-LightDir) 增强，能快速做昼夜交界。；自定义贴图实验要把加载方式和 CORS 条件写进文档，否则复现成本很高。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#374 Reprojection II / cubemap 重投影实验、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader、#296 Copper / Flesh / 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验

**边界与注意**

- 当前本地数据没有记录三张自定义贴图输入，预览缺失地球表面细节。
- 原注释中的 Dropbox 链接可能随时间失效，长期归档应把贴图落到本地 assets。
- 代码里的 d2r(a) 名称实际是角度/弧度换算方向混乱，但当前常量用法已经手调可用。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/后处理/Bloom_Glow 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #592 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader

- 原站：https://www.shadertoy.com/view/4ljSRR
- 深读：[doc](../../../deep-generated/shaders/4ljSRR-Gabor_2.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 案例，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。

**做法拆解**

单 Image pass。核心函数 gabor(p, q) 把一个 vec4 常量解码成 8 个参数：中心坐标、方向、相位、波长、两轴宽度和振幅。解码方式是把 q 通过 floor(q * 1/512) 和 mod(q, 512) 分成两组，再乘 scl 恢复到实际范围。 每个 Gabor 基函数先旋转/平移坐标，再计算椭圆高斯包络乘余弦波。主函数把 128 个离线拟合出来的 vec4 常量逐个累加，得到灰度值 k。全局 cnt 用来让每个基函数按时间顺序出现，smoothstep(cnt, cnt+0.5, iTime*32.0) 会形成逐步绘制人像的动画。 高分辨率下还叠加 Dave Hoskins 风格 hash speckles，模拟照片颗粒。最终输出 0.5*k + 0.5，把正负叠加值映射到灰度。

**独特亮点**

Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的场景。；用全局计数配合时间门控，可以把静态基函数集合变成逐步显影动画。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader、#528 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo、#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader

**边界与注意**

- 关键内容来自离线优化出的 128 组常量，不是通用照片转换器。
- 参数拟合成本在 shader 外部，代码本身只负责重放结果。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需保留非商业和相同方式共享限制。

### #274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo

- 原站：https://www.shadertoy.com/view/XdlGzH
- 深读：[doc](../../../deep-generated/shaders/XdlGzH-Reprojection.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、SDF_Raymarching、纹理采样、可完整预览、依赖外部媒体、时间累积
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 图像到 3D proxy 场景的重投影 demo。它用 raymarch 命中简单建筑/路面距离场，再根据命中点和对象参数从原始街景纹理取样，让平面照片呈现出可转视角的三维断裂和投影关系。

**做法拆解**

GetDistanceScene 定义了若干 box/墙面/路面组成的简单距离场，并返回对象 id 以及可能的局部参数。Raymarch 从相机射线求交，GetCameraRayLookat 构造看向兴趣点的相机。GetColor 命中场景后，根据命中位置、物体 id 和投影坐标从输入 texture 中采样。 描述里说“Click in window to see grid over 3d scene”，说明它还支持点击显示网格，帮助检查投影在几何上的落点。截图中的街景来自外部纹理，shader 的价值在于 reprojection 过程：把 2D 图像重新映射到 raymarched 3D proxy geometry 上。

**独特亮点**

简单 box proxy geometry 就能解释一部分照片透视，用于图像空间重建演示。；命中函数除了距离，还可以返回 object id 和局部参数，方便不同面使用不同 UV。；网格 overlay 是调试 reprojection 是否稳定的好办法。；这类 shader 适合做图像到粗 3D 的教学样例。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader、#563 Extruded Video Image / 把视频亮度转成 3D 挤出像素柱的 raymarch shader、#374 Reprojection II / cubemap 重投影实验、#214 Tissue / 把二维纹理堆叠成组织隧道的 shader

**边界与注意**

- 源码中未看到明确许可声明，且输入街景纹理来源需要单独追踪。
- 场景几何只是近似 proxy，不是完整城市模型。
- 分类时应标为 image reprojection / proxy geometry / raymarch mapping。

### #214 Tissue / 把二维纹理堆叠成组织隧道的 shader

- 原站：https://www.shadertoy.com/view/XdBSzd
- 深读：[doc](../../../deep-generated/shaders/XdBSzd-Tissue.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、云、雾、烟与体积积分、高度场追踪、纹理采样、Hash_随机、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把二维纹理堆叠成组织隧道的 shader。它将屏幕坐标卷成圆柱，再沿深度扫描 128 层纹理高度场，结合时间/空间采样、纹理差分光照和粉色调色，形成穿行在柔软 tissue 管道中的画面。

**做法拆解**

这是 2D 平面变形和层叠纹理实验。主函数先做 per-pixel 随机和 8 次时间/空间 supersampling，再把屏幕坐标 q 转成圆柱坐标 r = vec2(length(q), angle)，相当于把平面图案卷进一个管道。 每个样本内部有 HSAMPLES=128 层深度扫描：uv.z 表示层深，uv.xy 根据半径和深度变换后去采样纹理；当纹理高度小于当前层深时停止，相当于在纹理高度场里找表面。后面用相邻纹理差分估计 diffuse，并混合多次纹理颜色、深度衰减和中心雾化，得到柔软组织隧道。

**独特亮点**

2D 纹理高度场可以通过多层扫描伪装成体积隧道。；length + atan 的圆柱映射适合把平面纹理卷成管腔。；深度层 uv.z 可同时控制遮挡、颜色和雾化。；少量随机采样能减少层叠纹理的规则 banding。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#374 Reprojection II / cubemap 重投影实验、#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo、#363 Filtering procedurals / 程序纹理抗锯齿教学 shader、#988 Raymarched Surface Displacement / 以程序几何为核心的三维 shader

**边界与注意**

- 源码头部明确禁止再分发和 AI 训练；这里只能作为本地理解资料。
- 它是艺术化组织质感，不是解剖或医学模拟。
- 层扫描成本高，且依赖输入纹理质量。

### #376 Twisted Columns / 2D 纹理扭曲/柱阵旋涡 shader

- 原站：https://www.shadertoy.com/view/Xl2GRc
- 深读：[doc](../../../deep-generated/shaders/Xl2GRc-Twisted_Columns.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、Domain Warping
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

**做法拆解**

代码只有一个 image pass，核心函数 segment 把屏幕空间拆成多段柱状/环状区域，然后对采样坐标做旋转、扭曲、抗锯齿和 motion blur。原描述提到基于 Ring Twister，且可以取消注释看 columns，说明它本质是 2D texture coordinate warp。 这个 shader 的价值在于“低成本复古扭曲”：用少量几何分段和纹理采样就能得到厚重的旋涡柱面，不需要 raymarch 或真实圆柱建模。

**独特亮点**

屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。；对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。；抗锯齿和 motion blur 能让简单 2D trick 看起来更高级。；纹理图案的方向性会显著增强扭转感。

**学习动作**

- 用纹理做法线扰动
- 用 cubemap 做环境反射
- 把纹理当状态表读取

**对照阅读**

#592 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#226 Texture - Better Filtering / 单次纹理采样的改进滤波演示、#989 Texture Repetition I / Texture Repetition I 相关的程序视觉效果、#274 Reprojection / 2D 图像到 3D proxy 场景的重投影 demo

**边界与注意**

- 效果强依赖输入纹理，换图后风格会明显变化。
- 不是物理柱体，无法提供真实遮挡或空间导航。
- 视觉目标很单一，更适合作为 postprocess/retro trick 模块。
