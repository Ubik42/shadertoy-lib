# 11.5 预计算缓存、昂贵查询复用与加速层

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

识别可缓存的场、查找表、代理数据和空间/时间复用。

## 学习定位

### 要掌握的概念

- 预计算缓存、昂贵查询复用与加速层
- 识别可缓存的场、查找表、代理数据和空间/时间复用。

### 练习目标

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #658 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 已深读，已有二次复查记录（reviewed_code_local_preview_issue_production_sky） | Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Ray… | [doc](../../../01-深读源文档/逐篇分析/slSXRW-Production_Sky_Rendering.md) |
| #869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 Globals/Body/Joint/Contact 并把地址编码到 RGBA buffer；Buffer A 处理初始化、… | [doc](../../../01-深读源文档/逐篇分析/XfdyRX-The_Chaos_Factory.md) |
| #510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。 | [doc](../../../01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| #734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 已深读，已有二次复查记录（reviewed_visual_and_code_cubemap_precompute） | Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap … | [doc](../../../01-深读源文档/逐篇分析/WdGcDt-Desert_Passage_II.md) |
| #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0） | 一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。 | [doc](../../../01-深读源文档/逐篇分析/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| #676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。 | [doc](../../../01-深读源文档/逐篇分析/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| #69 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | 已深读，已有二次复查记录（reviewed_visual_and_code_crt_screen_pipeline_preview_issue） | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面… | [doc](../../../01-深读源文档/逐篇分析/4dlyWX-Meta_CRT.md) |
| #212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。 | [doc](../../../01-深读源文档/逐篇分析/7ljcRW-Terrain_Erosion_Noise.md) |

### 横向比较顺序

- 反馈纹理与状态生命周期：3 个。先读 #734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 密度场采样与体积积分：2 个。先读 #671 Volumetric lighting / 体积数据光照实验、#658 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 纹理投影、映射与过滤：1 个。先读 #676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 预计算缓存与昂贵查询加速：1 个。先读 #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 高度场求根与单值表面：1 个。先读 #212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。

本章学习目标：识别可缓存的场、查找表、代理数据和空间/时间复用。

## 本章技术分布

- Shader 数量：10
- 难度范围：4-5
- 角色结构：参考 7，封顶 1，核心 1，进阶 1
- 预览能力：完整可预览 7，视觉可预览 3
- 整理质量：初次深读 10，二次复查 10，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Cubemap、视频、体纹理与外部数据解码 | 3 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 2 |
| 镜面反射、环境贴图与二次射线 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |
| Buffer 管线、反馈初始化与状态生命周期 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 波面、海洋、水滴与水面光学 | 1 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 多层透明、Alpha 顺序与薄表面合成 | 1 |
| 光学深度、大气散射与行星天空 | 1 |
| 厚度、背光与次表面散射近似 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反馈纹理与状态生命周期（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、程序地形、LOD 与大尺度景观、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：识别可缓存的场、查找表、代理数据和空间/时间复用。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 5 | 参考 | Cubemap face 不只能做环境贴图，也可以当多张 2D 存储面，用来存体素函数、LUT 或预计算噪声。；把相邻函数值打包进 RGBA 通道，可以把平滑插值的采样次数从多次… |
| #869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例 | 5 | 参考 | 用 RGBA texel 地址编码 Body、Joint、Contact，可以在 Shadertoy 中模拟结构化内存。；Buffer A 做初始化、交互和预计算，Buffer … |
| #510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器 | 5 | 参考 | 复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。；相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 s… |

### 密度场采样与体积积分（2）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 多层透明、Alpha 顺序与薄表面合成、光学深度、大气散射与行星天空、火焰、等离子与燃烧密度场。 本章目标仍然是：识别可缓存的场、查找表、代理数据和空间/时间复用。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #671 Volumetric lighting / 体积数据光照实验 | 5 | 进阶 | Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。；把光照穿透预计算到体素里，能把最终相机 pass 简化。；三线性插值是体素数据可视化的关键，否… |
| #658 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 5 | 参考 | 生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。；altitude/azimuth 的非线性映射能给地平线更多 … |

## 案例详解

### #658 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader

- 原站：https://www.shadertoy.com/view/slSXRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/slSXRW-Production_Sky_Rendering.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_production_sky）
- 技术标签：光学深度、大气散射与行星天空
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Buffer B + Buffer C + Image 的生产级天空近似结构。 关键路径： - Common 定义地球/大气半径、view position、tLUTRes、msLUTRes、skyLUTRes、Rayleigh/Mie/ozone 系数、太阳高度动画和查表函数。 - getScatteringValues() 根据海拔高度计算 Rayleigh scattering、Mie scattering 和 extinction，臭氧吸收在 25km 附近加权。 - Buffer A 生成 Transmittance LUT：getSunTransmittance() 从任意高度/太阳天顶角向太阳方向积分 extinction。 - Buffer B 生成 multiple-scattering LUT：getMulScattValues() 对半球方向做 8x8 采样，并用论文 Eq. 10 风格的 psi = lum / (1 - f_ms) 得到多重散射近似。 - Buffer C 生成 sky-view LUT：raymarchScattering() 从 viewPos 沿 altitude/azimuth 映射的 ray 积分散射，并查 Buffer A/B。 - Image pass 用 getValFromSkyLUT() 根据当前相机 ray 查询 sky LUT，再叠加 sunWithBloom()、transmittance、Jodie Reinhard tonemap 和 gamma。 - 源码明确说明它不实现 a…

**独特亮点**

生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。；altitude/azimuth 的非线性映射能给地平线更多 LUT 分辨率。；Rayleigh、Mie、ozone 分开建模，能让物理参数和视觉调参更清楚。；sky-view LUT 与最终 sun bloom/tonemap 分离，便于替换后处理或接入地表渲染。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#69 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例

**边界与注意**

- 当前本地预览黑屏，截图不能代表 shader 预期效果；补图时应先排查多 buffer LUT 初始化、尺寸映射和 iChannelResolution。
- 本地源码没有明显许可声明，且实现参考 Hillaire 2020 和 Unreal SkyAtmosphere 代码，复用前需要确认许可链路。
- 不包含 aerial perspective froxels，不适合作为完整引擎大气系统直接搬用。

### #869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例

- 原站：https://www.shadertoy.com/view/XfdyRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XfdyRX-The_Chaos_Factory.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：状态纹理布局、寻址与紧凑数据结构
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，texture 1；预览 完整可预览

**为什么读它**

The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 Globals/Body/Joint/Contact 并把地址编码到 RGBA buffer；Buffer A 处理初始化、鼠标添加盒子、速度积分和 contact/joint 预计算；Buffer B/C/D 多轮调用 physicsIteration 做冲量迭代；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

**做法拆解**

### 当前代码阅读 代码结构初判为 multi-buffer renderer，复杂度为 high。 主要技术归类为：sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：1502 - GLSL 字节数：49739 - 主要函数名：addBody, address, address2D, applyContactImpulse, applyJointImpulse, bodyAddress, bodyMax, bodyStartAddress, bufferAddress, bufferAddress2D, clipSegmentToLine, collide, computeIncidentEdge, computeInvI, computeJointImpu…

**独特亮点**

用 RGBA texel 地址编码 Body、Joint、Contact，可以在 Shadertoy 中模拟结构化内存。；Buffer A 做初始化、交互和预计算，Buffer B/C/D 做多轮冲量迭代，适合受限 pass 数下的物理求解。；preStepContact / applyContactImpulse 和 joint impulse 分开，有助于理解 Box2D-lite 的求解顺序。；Image pass 只画最终盒体、关节和 UI，物理状态不应混进绘制逻辑。；并行 buffer 迭代次数有限，堆叠稳定性要按演示目标调，不要期望 CPU 物理引擎精度。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景

**边界与注意**

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 mainImage 线性阅读。

### #510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器

- 原站：https://www.shadertoy.com/view/MdV3Wz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，keyboard 1，musicstream 1，texture 1；预览 视觉可预览

**为什么读它**

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

**做法拆解**

### 当前代码阅读 四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。Map 先做 Mandelbox box fold，再用 DBFoldParallel 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 orbitTrap 写成颜色依据。 Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 Map(camPos)<0.002 做碰撞回退。鼠标拖拽更新旋转。 Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，SphereRadius(t) 随分辨率调整命中半径。Image pass 读取 iChannel1 的低分辨率距离 recDis，把它作为精细 Scene 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。 Image pass 负责最终光照：用 noise texture 生成雾状 sky，Shadow 做少步软阴影，GetNormal 用距离估计法线，DoLighting 混合太阳光、背光、specular 和 ambient。材质颜色由 orbitTrap 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。 ##…

**独特亮点**

复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。；相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。；Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例、#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例

**边界与注意**

- 本地渲染只验证默认视角，键鼠浏览没有在截图里体现；musicstream 元数据未被源码采样。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 _。

### #734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...

- 原站：https://www.shadertoy.com/view/WdGcDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdGcDt-Desert_Passage_II.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cubemap_precompute）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、程序地形、LOD 与大尺度景观、Cubemap、视频、体纹理与外部数据解码、Voronoi、Worley 与最近特征点搜索、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2；预览 完整可预览

**为什么读它**

Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。

**做法拆解**

### Pass 与数据流 代码结构为 Common + Cube A 预计算 + Image raymarch，复杂度为 high。Cube A 负责把昂贵函数值打包到 cubemap，Image 负责沿通道 raymarch、取样 cubemap、做沙纹 bump、岩壁 grunge、天空和雾。它和 Desert Passage 共享路径通道的场景骨架，但把现场计算的 cellular/Voronoi 表面函数升级成 cubemap 函数缓存，是“用显存换 Image pass 算力”的高阶变体。 主要技术归类为：cubemap precompute、packed voxel/function texture、raymarching、height/SDF hybrid tunnel、Voronoi/cellular surface、procedural sand pattern、manual interpolation、soft shadow/AO、sky/cloud/fog、texture memory tradeoff。 - GLSL 行数：1741 - GLSL 字节数：63199 - 主要函数名：CubeFaceCoords, GrungeTex, Voronoi, bumpSurf3D, calcAO, convert2DTo3D, dist, distMetric, doBumpMap, fBm, funcFace0, funcFace1, getSky, grad, gradN2D, hash, hash21, hash22, hash33, hash33G, hash41, hash41T, m…

**独特亮点**

Cubemap face 不只能做环境贴图，也可以当多张 2D 存储面，用来存体素函数、LUT 或预计算噪声。；把相邻函数值打包进 RGBA 通道，可以把平滑插值的采样次数从多次 texture lookup 降下来。；path(z) 同时驱动相机和距离场中心线，是隧道/峡谷 flythrough 保持运动一致性的关键。；沙纹可先作为高度/bump 层处理，再混进材质颜色；远处用距离衰减压低高频，避免 Moire。；岩壁主形体、沙层、天空云和雾都分层写，比把所有噪声堆在一个 map 里更容易改写。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

**边界与注意**

- 代码体量大，预计算、打包、解包和渲染耦合较重；学习时应先拆出 cubemap precompute -> surfFunc -> map -> trace。
- 依赖 cubemap feedback/precompute；本地渲染器必须正确支持 cubemap pass 和 cubemap 作为输入。
- 对纹理内存和采样稳定性敏感；降低 cubemap 分辨率会直接影响岩壁细节和插值质量。

### #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

- 原站：https://www.shadertoy.com/view/lX2GzD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：星空、星云、行星与弯曲射线路径、音频纹理、频谱分析与音画映射、闪电、极光、霓虹与发光能量线、包围代理、分层查询与混合加速、厚度、背光与次表面散射近似
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。

**做法拆解**

### 当前代码阅读 这是多 pass 4KiB intro 移植。Common 提供旋转、hash、value noise 和 fbm。Buffer A 输出高分辨率 fbm，用于山体高度和法线；Buffer B 输出低分辨率 fbm，用于雪线、内侧发光山体和较粗尺度的折射/透明效果。Image pass 读取两张 fbm 缓存，完成场景时间线和最终合成。 Image 中有明确音乐/part 时间结构：ibpm、per、g_part、g_beat 控制 intro 段落。cam_path(z) 给相机沿 z 方向的路径，导数用于朝向和倾斜。hf(sampler,p) 是高度函数，会根据相机偏移和当前 part 从 fbm 纹理取样，并通过翻转/平铺让有限缓存表现为连续山脉。 地形渲染用 rayMarch 对高度场前进，并在命中附近回退/缩步。skyRender 生成条纹太阳、城市地平线、巨大行星和后段出现的火箭；groundRender 生成霓虹网格、道路、高光和 bike flash。sceneRender 把天空反射、地面、山体、雪线和内侧发光混合到一起。 山体最有意思的部分是透明/内发光处理：外层高分辨率山体给结构和法线，低分辨率 fbm 负责内部山脉的 glow 和吸收色，通过 exp(absorbCol) 近似带颜色的透射/吸收。最后用 tanh/sqrt、fade 和可选 flash 做 demo-scene 风格的强对比输出。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：地形、山谷、沙漠与自…

**独特亮点**

把昂贵 fbm 预渲染到 buffer，可为主 pass 留出更多预算做场景合成。；高/低分辨率噪声缓存可以分别承担细节法线和大尺度内部结构。；4k intro 的时间线可直接用 part/beat 变量驱动画面段落。；高度场 raymarch 加天空/地面反射，是 synthwave 山地飞行的高效架构。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#69 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例

**边界与注意**

- 画面强依赖作者调好的时间线和配色，拆出来单独复用需要重调。
- 高度场渲染适合山脉，不适合任意封闭几何。
- 本地预览没有音乐同步，只验证了视觉帧和源码结构。

### #676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景

- 原站：https://www.shadertoy.com/view/tdtyDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdtyDs-Asymmetric_Hexagon_Landscape.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、波面、海洋、水滴与水面光学、Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个预计算 cubemap 距离场驱动的非对称六边形地景。它先把 offset hex cell 的 2D 距离和高度烘到 cubemap，再在 Image pass 中挤出成可 raymarch 的块状城市/地形，并沿路径让相机穿行。

**做法拆解**

### 当前代码阅读 三 pass：Common 定义 offset hexagon、hash、height map、polygon SDF 和 extrusion 工具；Cube A 预计算 wrapped distance fields 和 height map；Image 用 cubemap 数据 raymarch 挤出的六边形块。Common 中 OFFSET_VERTICES、QUANTIZE_HEIGHT、QUANTIZE_WATER、LEVELS=19、WLEV=7.22 控制地形形态。 Cube A 的 df 每个 repeat cell 内处理 4 个 block center，并用 6 个 offset vertices 构造非对称六边形。它把 face distance 写入 cubemap face 0，把高度图写入 face 5。Image 的 hmBlock 从 face 5 取高度，并沿 path(z) 挖出相机通行谷地；blocks 从 face 0 取四个距离场，对每个六边形块做 extruded pylon 距离比较。map 把地面和 blocks 取 min，trace 96 步 marching，命中后根据 gID/gV/gP/d2D 还原 block ID、顶面/侧面、窗户和水面/建筑/草地材质。 ### 教学拆解建议 - 标签建议：cubemap precompute、offset hexagon、extrusion、height quantization、城市地景、path valley。 - 手册中应画出 Cube A face0/face5 -> blocks ex…

**独特亮点**

复杂 tiling 的 2D 距离场可预计算到 cubemap/texture，再用于主 pass extrusion。；非规则六边形要保持边界拼接，offset vertices 的精度比随机性更重要。；返回全局 block ID、局部顶点和 2D 距离，能在着色阶段画窗户、边线和不同高度材质。；地景相机路径和 height map 挖谷结合，可以让穿行镜头始终有可读通道。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例、#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

**边界与注意**

- Cubemap 预计算和 Image pass 强耦合，换 renderer 或采样过滤要仔细验证。
- 距离场并非处处严格 Lipschitz，trace 和 shadow 中有不少经验性缩短/放宽。
- 源码体量大，tiling、height、material 和 camera 逻辑交织，维护成本高。

### #69 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...

- 原站：https://www.shadertoy.com/view/4dlyWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dlyWX-Meta_CRT.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_crt_screen_pipeline_preview_issue）
- 技术标签：景深、CoC、Bokeh 与镜头采样、CRT、Glitch、像素化与显示设备模拟、镜面反射、环境贴图与二次射线、运动模糊、重投影与时域屏幕效果、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 4，common 1，cubemap 1，image 1；input buffer 6，cubemap 2，keyboard 2，texture 2；预览 视觉可预览

**为什么读它**

一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB 子像素和环境反射，Buffer D 做带历史重投影和颜色夹取的 TAA，Image pass 再叠加景深、运动模糊、暗角和 tonemap。适合学习复杂 shader 如何拆成“内容、物体、时域、镜头”四层。

**做法拆解**

### 当前代码阅读 这是一个完整的“屏幕内容模拟 + 三维 CRT 渲染 + 摄影后处理”系统。它没有外部模型；电视外壳、屏幕曲率、玻璃边框、环境、显示像素结构和后处理都在 GLSL 中组合。外部资源主要是纹理、cubemap 和键盘输入。 Common 提供基础设施：Hash、固定 texel 数据存取、相机状态结构、相机加载/存储、世界到屏幕投影、深度编码/解码。这里的相机状态不是临时变量，而是被写进 buffer 的固定像素里，给 TAA 和 motion blur 使用。 Buffer A 是 C64/BASIC 风格的文本屏幕和命令行状态机。它把字符、前景色、背景色和 cursor 写进 RGBA texel，init_screen 生成开机文字，screen_pos 把 40 列文本坐标映射到线性位置，print、list、parse、run、goto 等函数模拟极简 BASIC 命令。键盘输入通过 keyboard texture 读取，回车触发解析，光标用高位字符值闪烁。学习上它展示了“shader buffer 可以像低端电脑内存一样工作”。 Buffer B 生成低分辨率屏幕内容。源码里能看到 Spectrum/C64 风格的多套实现和切换宏。当前主线包含 loading 阶段、像素地址 PixelAddress、属性地址 AttributeAddress、字符字节 GetCharByte、GetCharPixel、loading/program text 和最终运行时的 plasma/crosshatch 图案。也就是说屏幕上显示的不是一张贴图，而是由低分辨率像素坐标、字符 ROM、加载相位…

**独特亮点**

CRT 效果要分成内容纹理、屏幕曲面、子像素/扫描线、玻璃/外壳、环境反射和摄影后处理，而不是只加一层 scanline。；反馈 buffer 可以作为字符显存、命令行状态和相机历史，多种“内存”可以共存在不同 pass。；屏幕材质适合用 emissive 驱动，但仍要保留黑电平、环境亮度和干扰噪声。；TAA 中使用当前邻域的颜色 min/max clamp，可以减少历史重投影鬼影。；DOF 和 motion blur 可以在同一个 golden angle tap loop 中统一采样，节省结构复杂度。；Cubemap 预处理成 HDR-like 环境能显著提升玻璃、chrome 和屏幕外壳的反射可信度。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器

**边界与注意**

- 本地黑屏说明当前 viewer 还需要单独调试初始化、cubemap 链路和多 pass 历史；单帧截图不能评价作品质量。
- 代码体量很大，教学时应拆成屏幕内存、屏幕内容、CRT 材质、TAA 和后处理五个小课题。
- Buffer B 中包含多套屏幕/demo 逻辑和条件编译分支，阅读时要先确定当前启用路径。

### #212 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例

- 原站：https://www.shadertoy.com/view/7ljcRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/7ljcRW-Terrain_Erosion_Noise.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。

**做法拆解**

### 当前代码阅读 这是 Buffer A、Buffer B、Common、Image 四段结构。Common 定义 noised、相机、天空、BRDF、Rayleigh/Mie 相函数和 ACES tonemap。Buffer B 生成基础多 octave 噪声；Buffer A 的 Erosion 在邻域采样中沿方向累积分支侵蚀，Heightmap 同时返回高度和梯度/派生量。 Image pass 用 GetChannel0/1 读取预计算纹理，march 对高度场做 32 步求交，命中后根据高度、坡度和 breakup texture 区分水、岩石、草地、雪/沉积层。最终通过 Shade、GetReflection、大气散射和 Tonemap_ACES 完成自然光照。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。 学习要点： - 把昂贵的地形噪声和侵蚀放到 buffer，主图像 pass 只负责采样和着色。 - Heightmap 同时输出高度与导数，可直接服务法线、坡度材质和侵蚀方向。 - 地形展示用切块侧面能解释高度场层理，比单纯飞行视角更适合知识库。 - 程…

**独特亮点**

把昂贵的地形噪声和侵蚀放到 buffer，主图像 pass 只负责采样和着色。；Heightmap 同时输出高度与导数，可直接服务法线、坡度材质和侵蚀方向。；地形展示用切块侧面能解释高度场层理，比单纯飞行视角更适合知识库。；程序地形要把 sky/tonemap 纳入整理，否则颜色判断会误导高度算法理解。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#458 Fidget Cube / 环境光驱动的 SDF 折叠玩具、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...

**边界与注意**

- 多 buffer 依赖 previz 输入和纹理通道，本地自动截图只能覆盖默认状态。
- 侵蚀是噪声式近似，不是水力/热力侵蚀模拟。
- 代码量大且参数耦合强，重用时应先抽出 heightmap pipeline。

### #458 Fidget Cube / 环境光驱动的 SDF 折叠玩具

- 原站：https://www.shadertoy.com/view/M3sXDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/M3sXDS-Fidget_Cube.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线、Sphere Tracing、命中条件与法线估计、Cubemap、视频、体纹理与外部数据解码、曝光、Tone Mapping、Gamma 与调色、SDF 基元与距离函数语义
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 1；预览 完整可预览

**为什么读它**

一个环境光驱动的 SDF 折叠玩具。它用 8 个局部 cube transform 表达 fidget cube 的展开动画，用 cubemap pass 预计算柔和光照，再用局部 box mapping 给每个小块着色。

**做法拆解**

### 当前代码阅读 三 pass 结构。Common 放 ACES tonemap、Fresnel、天空大面积灯、随机半球采样、矩阵变换和基础 SDF。Cubemap pass 预计算环境光：对每个 cubemap 方向采样 512 个半球方向得到 diffuse，并把 sky(rayDir) 的强度写进 alpha 作为 specular 近似。它还在前几帧后复用旧 cubemap，避免预览黑屏。 Image pass 把玩具拆成 8 个小 cube。cubeTransforms 根据 beat() 生成一组折叠矩阵：先绕 x/z 分几步展开，再折回，最后每四拍旋转。每个 cube 的局部形状在 sdTriBox 和 sdCircleBox 之间按 shapeFactor morph。sceneSDF 遍历 8 个 transform，取最近距离并把 cube index 当材质 id。 渲染先用 AABB 做早退，再 raymarch。命中后根据 cube id 取局部坐标做 box mapping，外侧面和内侧面用不同颜色，并在接近边缘处加浅色 outline。照明完全依赖 cubemap：法线方向取 diffuse，反射方向取 alpha 做 specular，再乘 8 次半球 AO。未命中时显示 procedural sky。 ### 教学拆解建议 - 给手册补“世界点 -> 部件局部空间 -> 最近距离/id -> 局部材质”的流程图。 - 在前端 pass 视图里明确 cubemap pass 对最终光照的作用。 - 后续和机械折叠、SDF 角色、rig-like transform shader …

**独特亮点**

多个刚体部件可用全局矩阵数组控制，再在 SDF 中把世界点变回各自局部空间。；Cubemap pass 预积分 diffuse/specular，可让主 pass 只做一次纹理查询。；对 SDF 命中返回部件 id，后续材质可回到该部件局部坐标做贴图。；snapping 曲线让折叠动画有机械卡点感。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#676 Asymmetric Hexagon Landscape / 预计算 cubemap 距离场驱动的非对称六边形地景、#69 Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...、#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例

**边界与注意**

- 变换数组和 cube 数量是编译期固定，扩展更多部件需要改 shader 结构。
- 环境光预计算依赖 cubemap pass 支持，本地/平台预览质量可能不同。
- 当前 SDF 只是玩具外形抽象，不包含真实 fidget cube 的按钮/开关细节。

### #671 Volumetric lighting / 体积数据光照实验

- 原站：https://www.shadertoy.com/view/tdjBR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdjBR1-Volumetric_lighting.md)
- 学习位置：11 随机积分、优化与完整作品 / 预计算缓存、昂贵查询复用与加速层
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cubemap_volume_lighting_quality）
- 技术标签：云、烟、雾的多尺度密度场、多层透明、Alpha 顺序与薄表面合成、火焰、等离子与燃烧密度场
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume 纹理、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

**做法拆解**

### Pass 与数据流 这个 shader 的重点是把体积数据和光照预计算到 cubemap。它和 Isosurface with SSS 共享“128^3 density/light-penetration page”的骨架，但最后一步不同：本例不先找等值面，而是沿相机 ray 穿过整个体积盒，把每个 sample 的密度和透射光前向合成。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:cubemap Cube A<br>1:texture random/noise<br>2:keyboard /presets/tex00.jpg | 0:4dfGRr | | Common | common | common.glsl | - | - | | Cube A | cubemap | cubemap.glsl | 0:cubemap self-feedback/previz cubemap<br>1:texture random/noise | 0:4dX3Rr | 数据流可以按四段读： 1. Common 定义 128^3 体数据地址。体积盒是 [-1,1]^3，BOX_N=128；lmnFromWorldPos() / worldPosFromLMN() 在世界坐标和 voxel 坐标之间转换；vcubeFromLMN(page,lmn) / lmnFromVCube() 把一个 volume page 铺到 cubemap 的两个 face 上。 2. Cube…

**独特亮点**

Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。；把光照穿透预计算到体素里，能把最终相机 pass 简化。；三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。；boxClip 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。；键盘切换 debug 通道对理解体积管线很有用，适合前端做教学按钮。

**学习动作**

- 在源码中定位“预计算缓存、昂贵查询复用与加速层”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#869 The Chaos Factory / GPU 多 buffer 2D 刚体物理引擎案例、#510 Fractal Explorer Multi-res. / 可交互的 Mandalay 分形浏览器、#734 Desert Passage II / 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

**边界与注意**

- 本地默认截图过暗，需要后续针对初始化帧数和调试键位复核。
- 这更像技术实验，不是完整美术场景；它展示体积光照管线，而不是最终云景美术。
- 依赖 cubemap 状态，批量渲染时容易受 settle time 影响。
