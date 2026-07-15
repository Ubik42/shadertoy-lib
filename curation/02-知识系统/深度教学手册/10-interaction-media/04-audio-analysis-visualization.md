# 10.4 音频纹理、频谱分析与音画映射

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

## 学习定位

### 要掌握的概念

- 音频纹理、频谱分析与音画映射
- 读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

### 练习目标

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

### 音频案例分层读法

本章不要把所有“有声音”的 shader 混成一类。先按声音来源和声音进入画面的层级分开读：

| 层级 | 代表案例 | 应该学什么 |
|---|---|---|
| 输入契约 | #305 Input - Sound | Shadertoy 音频纹理的 row 0/row 1、FFT 与 waveform 的区别，以及为什么离散频段更适合用 `texelFetch`。 |
| 频谱到图元 | #973 Audio Eclipse、#884 Gameboy、#569 Waves Remix | 把一维频谱映射成圆环、柱状、波形或发光线；这一层主要改变亮度、半径、颜色和线的位置。 |
| 音频进入几何 | #928 Cell、#806 Ribbons、#993 Fractal Audio 01 | 让 FFT 或 mic 值进入 SDF 半径、分形 seed、重复结构或局部坐标，使声音改变形体而不只是颜色。 |
| Sound pass 合成 | #949 My First Shader Sound、#602 Synthwave song、#129 sound - acid jam | 直接在 GLSL 里生成鼓、bass、lead、pad、编曲结构，再让画面共享 bpm、beat 或乐句状态。 |
| 外部 musicstream | #996 Inercia Royaliptic、#123 oilArt、#30 The Universe Within | 依赖外部音频流时，要同时记录资源可用性、FFT 语义和静态截图限制；缺资源时只能学习源码结构。 |

对初学者，顺序建议是 #305 -> #973 -> #993 -> #949 -> #996。这样能从“输入数据长什么样”逐步走到“声音如何改变数学系统”和“shader 自己合成声音”。#977 Submerge 和 #980 Pistons with Motion Blur 也应作为 Sound pass 辅助案例阅读：它们的声音服务氛围或机械节奏，不是完整音乐系统。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #853 Input - Sound / Shadertoy 声音输入教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_audio_contract） | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契… | [doc](../../../01-深读源文档/逐篇分析/Xds3Rr-Input_-_Sound.md) |
| #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 | [doc](../../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md) |
| #849 Cell / 受音乐频段驱动的有机细胞管线 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cell_restricted_music） | Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞… | [doc](../../../01-深读源文档/逐篇分析/Xdl3R4-Cell.md) |
| #844 pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 已深读，已有二次复查记录（reviewed_code_audio_led_screen_black_render_explained） | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone… | [doc](../../../01-深读源文档/逐篇分析/XdG3Wc-pixelScreen.md) |
| #862 Homecomputer / SoundCloud 音乐可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_audio_input_cc_by_nc_sa_3） | Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频… | [doc](../../../01-深读源文档/逐篇分析/XdVGWt-Homecomputer.md) |
| #258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。getLevel、logisticAmp、getPitch 和 getVol 从频谱中提取音量、频段和音高响应，再… | [doc](../../../01-深读源文档/逐篇分析/dtl3Dr-3D_Audio_Visualizer.md) |
| #324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 已深读，建议二次审计（reviewed_visual_and_code_music_ribbons） | 一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。 | [doc](../../../01-深读源文档/逐篇分析/lds3zr-Ribbons.md) |
| #460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 已深读，已有二次复查记录（reviewed_code_musicstream_missing_media） | Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳… | [doc](../../../01-深读源文档/逐篇分析/md2GDD-Inercia_Royaliptic.md) |

### 横向比较顺序

- 音频采样、合成与音画同步：22 个。先读 #853 Input - Sound / Shadertoy 声音输入教学 shader、#505 Audio Eclipse / 最小化的音频日食可视化、#103 Waves Remix / 音频响应版发光波形 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 2D SDF、曲线与覆盖率：3 个。先读 #78 Waves / 极简发光波形 shader、#84 smoke rings / 2D 程序烟环、#199 square wave / Fourier epicycle 方波/三角波构造示意 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 空间折叠与分形距离估计：2 个。先读 #858 String theory / 极短的 2D 迭代线网 shader、#586 Simplicity Galaxy / 音乐响应的分形星云 shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 法线、可见性与经验光照：1 个。先读 #857 Rainy London / 单 pass 雨夜伦敦街景 shader，比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。
- 网格模拟与固定子步求解：1 个。先读 #732 FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 已深读，建议二次审计（reviewed_visual_and_code_music_ribbons） | 一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。 | [doc](../../../01-深读源文档/逐篇分析/lds3zr-Ribbons.md) |
| #342 Fractal Audio 01 / 麦克风驱动的三次 Julia 分形 | 已深读，建议二次审计（reviewed_visual_and_code_mic_julia_audio_reactive_deep） | 一个麦克风驱动的三次 Julia 分形。它把实时音频采样值接入 Julia seed，让声音改变分形拓扑；又用半径采样音频纹理，把声音映射成环状强度调制。最终画面由原始坐标、翻转坐标和缩放坐标下的三层 Julia 结果叠加而成，因此既有逃… | [doc](../../../01-深读源文档/逐篇分析/llB3W1-Fractal_Audio_01.md) |

本章学习目标：读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

## 本章技术分布

- Shader 数量：31
- 难度范围：1-5
- 角色结构：核心 15，案例 7，参考 3，进阶 3，教程 2，封顶 1
- 预览能力：完整可预览 30，视觉可预览 1
- 整理质量：初次深读 31，二次复查 29，二次审计候选 30

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 平铺、极坐标、对称与重复图案 | 3 |
| 星空、星云、行星与弯曲射线路径 | 3 |
| CRT、Glitch、像素化与显示设备模拟 | 3 |
| 厚度、背光与次表面散射近似 | 2 |
| 镜像、极坐标折叠与万花筒对称 | 2 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 反向平流、反馈拖尾与自平流场 | 1 |
| 轨道陷阱、迭代统计与分形材质 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 粒子状态更新、邻域与屏幕贡献 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 音频采样、合成与音画同步（22）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 CRT、Glitch、像素化与显示设备模拟、卷积、模糊、Bloom 与邻域核、平铺、极坐标、对称与重复图案。 本章目标仍然是：读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #853 Input - Sound / Shadertoy 声音输入教学 shader | 1 | 教程 | 声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。；texelFetch 比普通 texture 更适合读取这种离散输入数据。；FFT 频谱适合做能量驱动，w… |
| #505 Audio Eclipse / 最小化的音频日食可视化 | 1 | 案例 | 频谱的一维采样可以直接映射到圆周、螺旋、柱状图等几何布局。；b / length(p-o) 是非常便宜的点光辉光写法。；HSV 色相轮适合频谱类可视化，能让不同频段自然分区。；遮… |
| #103 Waves Remix / 音频响应版发光波形 shader | 2 | 核心 | 音频频谱相邻采样做平均，可减少单频点跳变。；用 i^2*20 给多条线分配不同频段，能让每条 wave 有独立响应。；traveling pulse 可以只改亮线强度，不必改变几… |
| #342 Fractal Audio 01 / 麦克风驱动的三次 Julia 分形 | 2 | 案例 | 音频输入可以驱动分形 seed，而不只是驱动亮度。；用 length(position) 采样音频纹理，可以快速得到环状音频反应结构。；同一分形在翻转坐标、缩放坐标和原始坐标下叠… |
| #925 I/O / 音频响应的抽象 I/O 可视化 | 2 | 核心 | 音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。；floor(tickTime) 做随机种子、fract(tickTime) 做运动相位，是粒子循环复用的简洁写法。；用… |
| #851 Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader | 2 | 案例 | floor(uv*res)/res 是实现低分辨率屏幕的基础写法。；音频纹理的一行可做频谱柱，另一行可做波形线，二者能组成完整仪表。；浮点常数位图字体适合小字号标题和 logo，… |

### 2D SDF、曲线与覆盖率（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 厚度、背光与次表面散射近似、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #78 Waves / 极简发光波形 shader | 1 | 案例 | 1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需… |
| #84 smoke rings / 2D 程序烟环 | 2 | 案例 | 多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。；噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。；乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。；fall… |
| #199 square wave / Fourier epicycle 方波/三角波构造示意 shader | 2 | 教程 | Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费… |

### 空间折叠与分形距离估计（2）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 轨道陷阱、迭代统计与分形材质、镜像、极坐标折叠与万花筒对称、星空、星云、行星与弯曲射线路径。 本章目标仍然是：读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #858 String theory / 极短的 2D 迭代线网 shader | 1 | 案例 | 短代码图案可以先固定一个简单图元，再重复变换坐标。；abs 折叠是制造对称线网的高性价比方法。；max blending 适合保留发光线条边界。；每层给不同色相，比最终统一调色更… |
| #586 Simplicity Galaxy / 音乐响应的分形星云 shader | 3 | 核心 | 两个不同迭代数/尺度的 fractal field 可以快速形成深度层。；稀疏星点可由屏幕格点 hash 加高次幂筛选生成。；音频不必控制结构，调颜色和强度也能有响应感。；abs… |

## 案例详解

### #853 Input - Sound / Shadertoy 声音输入教学 shader

- 原站：https://www.shadertoy.com/view/Xds3Rr
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xds3Rr-Input_-_Sound.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_contract）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、texelFetch 离散采样和最小音频可视化结构。

**做法拆解**

### 当前代码阅读 这是极小的单 Image pass。Shadertoy 把声音上传成 512x2 纹理，代码把屏幕横坐标映射为 tx = int(uv.x * 512.0)，然后用 texelFetch 精确读取离散 texel。 - texelFetch(iChannel0, ivec2(tx, 0), 0).x 读取第一行 FFT 频谱。源码注释说明 48kHz/4 被压进 512 个 texel，约每个 texel 23Hz。 - texelFetch(iChannel0, ivec2(tx, 1), 0).x 读取第二行 waveform，单个 texel 是一个 mono sample。 - 频谱值转成 vec3(fft, 4.0*fft*(1.0-fft), 1.0-fft) * fft，形成随能量增强的红绿蓝柱带。 - waveform 用 1.0 - smoothstep(0.0, 0.15, abs(wave - uv.y)) 叠加到颜色上，因此白色曲线就是“当前 x 对应的时域采样值”。 这段代码的关键不是视觉复杂度，而是说明音频输入不是普通贴图。row 0 和 row 1 语义不同，坐标应按离散索引读；如果用平滑采样读取，会把相邻频段/采样混在一起，教学意义会变差。 ### 教学拆解 学习这个 shader 时应按三步读： 1. 先把 iChannel0 当作数据表，不要当普通图片；横向是 512 个样本，纵向只有两行。 2. 再区分频域和时域：FFT 更适合驱动颜色、柱状图、粒子强度；waveform 更适合画波形线、示波器和相位类效果。 3. 最后再把这个最小例子扩展到真实音乐可视化…

**独特亮点**

声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。；texelFetch 比普通 texture 更适合读取这种离散输入数据。；FFT 频谱适合做能量驱动，waveform 适合做示波器式曲线，两者不要混成一个含义。；本地 viewer 如果没有接入 music texture，可以先用合成正弦/扫频填充 512x2 纹理来验证 shader 逻辑。；这种样本应归到 input/API tutorial，而不是归为普通音乐视觉作品。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#851 Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader、#844 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 本地渲染缺少真实 music texture 时只能验证代码结构，无法验证真实频段响应。
- 它没有做频段聚合、峰值保持、时间平滑或 beat detection，不能代表完整音频可视化设计。
- 原始样本是 API 教学，视觉构图非常直接；复用到作品时需要另外设计节奏、调色和空间层次。

### #96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader

- 原站：https://www.shadertoy.com/view/4ldGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、平铺、极坐标、对称与重复图案、闪电、极光、霓虹与发光能量线、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass buffer 2，image 1；input buffer 2，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。

**做法拆解**

### 当前代码阅读 Buffer A 是超过千行的主场景 tracing。它定义了大量 SDF 基元和布尔操作，然后用 StreetLamps、Pyramids、Buildings、Obelisks、Car、Curb、Tunnel、Dashboard 等函数根据时间组织不同道路段。Scene 把地面、路沿、隧道、建筑、车体/车内和灯具合并成距离场，CastRay 求交，SceneNormal、SceneReflection 和 CastReflectionRay 处理法线与反射。 画面动感来自多个层次：车的位置有 gCarOffset，全局时间决定从金字塔、楼群到方尖碑等段落变化；VolumetricFog 和 SceneBloom 沿射线累加雾和高亮；Image pass 只做 chromatic aberration，Buffer B 做 radial blur 和 vignette。它更像一个短 demo 的实时场景，而不是单张 retro 纹理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。 学习说明： 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 学习要点： - 长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。 - …

**独特亮点**

长 demo 场景可以用全局时间在同一 Scene 中切换不同建筑/道路段。；车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。；速度感不只靠几何移动，径向 blur、雾、bloom 和 CRT 色散同样关键。；素材库分类时应保留“场景系统”标签，而不是只标 synthwave。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#201 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#857 Rainy London / 单 pass 雨夜伦敦街景 shader、#844 pixelScreen / LED 屏幕音频可视化与 bloom 管线

**边界与注意**

- 源码中未看到明确许可声明。
- 这是比赛/挑战风格 demo，代码体量大且强依赖时间轴。
- 本地截图只代表某一段默认相机，没有覆盖完整驾驶流程。

### #849 Cell / 受音乐频段驱动的有机细胞管线 shader

- 原站：https://www.shadertoy.com/view/Xdl3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xdl3R4-Cell.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cell_restricted_music）
- 技术标签：厚度、背光与次表面散射近似、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 2，cubemap 1，music 1；预览 完整可预览

**为什么读它**

Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。

**做法拆解**

### 当前代码阅读 这是单 Image pass，输入包括 mp3 music、cubemap、噪声纹理和材质纹理。freqs[16] 在 mainImage() 中从 iChannel0 的 FFT/waveform 纹理采样，每个频段经过 pow(...,3.0) 压缩后写入全局数组，随后驱动细胞管半径。 map(pos) 是几何核心。空间先被重复到局部 cell：qpos = mod(1000.0 + pos + 1.0, 2.0) - 1.0，再用 snoise3() 生成 16 段伪随机折线。每一段通过 sdSegment(op, p, qpos) 计算到线段的距离，线段半径由相邻频段 freqs[i] 混合得到。最终距离还叠加高频 sin(50*x)*sin(50*y)*sin(50*z) displacement 和沿线段参数 mint 的动画波纹。 raycast() 最多 128 步 sphere tracing。命中后，calcNormal() 求法线，doBumpMap() 用纹理 fbm 沿法线加细小 bump，calcAO() 做随机方向 AO，calcSSS() 从内部沿视线推进估算厚度。render() 把棕橙色材质、SSS、AO、cubemap 反射和雾化合成，最终用非线性 pow(col, vec3(0.6,0.9,1.0)) 调色。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3: texture e6e5...46…

**独特亮点**

把音频 FFT 映射到多段 SDF 半径，可以让有机结构随频段呼吸。；重复空间 + 噪声折线段适合构建细胞、血管、根须等有机网络。；sdSegment() 返回线段距离和参数，可同时服务几何半径和沿线调色。；bump、AO、SSS 和 cubemap 反射叠加后，简单管线也能有厚度和湿润感。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#168 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader

**边界与注意**

- 版权声明严格，只适合做学习索引和链接式参考，不适合直接复制、再分发或训练用途。
- 强依赖 music FFT；没有音频纹理时，管径反应会失去主要动态。
- 代码为单 pass，几何、音频、材质和相机耦合在一起，拆复用需要谨慎。

### #844 pixelScreen / LED 屏幕音频可视化与 bloom 管线

- 原站：https://www.shadertoy.com/view/XdG3Wc
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdG3Wc-pixelScreen.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_code_audio_led_screen_black_render_explained）
- 技术标签：卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 4，image 1；input buffer 8，music 1，texture 1；预览 完整可预览

**为什么读它**

一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。

**做法拆解**

### 当前代码阅读 这是多 buffer 音频可视化。Buffer A 负责音频 filtering/shaping、帧率计算和 LED 屏 mask。它读取 music texture，把音频能量映射到 Hilbert curve 上，再扭曲 UV 做假 3D 屏幕、侧屏反射、单像素 vignette 和边缘遮罩，并把结果写入反馈 buffer。Buffer B/C/D 是三级 4x reduction，用来做 bloom 和横向 anamorphic flare。 Image pass 做最终合成：读取 Buffer A 的 base/offset 颜色做色差和 fringing，叠加 base noise、三级 bloom、横向 flare、色彩和 tone mapping，并绘制 AND'16 bitmap logo。它应该归为“音频驱动 LED 屏/后处理管线”，不是普通静态图案。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 5，定位：进阶样本。 学习说明： 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 学习要点： - Hilbert curve 可把一维音频频谱铺到二维 …

**独特亮点**

Hilbert curve 可把一维音频频谱铺到二维 LED 屏，保留局部连续性。；多级 4x reduction 是在 Shadertoy 里做 bloom/flare 的经典做法。；音频可视化条目必须记录输入限制，不能用黑屏截图否定源码价值。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 本地渲染缺少有效 music 输入或反馈初始化，当前本地样张接近黑屏。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

### #862 Homecomputer / SoundCloud 音乐可视化 shader

- 原站：https://www.shadertoy.com/view/XdVGWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdVGWt-Homecomputer.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_input_cc_by_nc_sa_3）
- 技术标签：反向平流、反馈拖尾与自平流场、粒子状态更新、邻域与屏幕贡献
- Pass/Input：pass buffer 3，image 1；input buffer 7，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

**做法拆解**

### 当前代码阅读 共有三个 buffer 和一个 Image pass。Buffer C 是音频预处理层，从 musicstream 纹理读取 FFT 和 waveform，输出 x=fft、y=waveform、z=filtered waveform、w=filtered fft sum，用上一帧数据做低通滤波，让后续粒子运动不会过于抖动。 Buffer A 管理粒子状态。前 30 行像素存 velocity，其余行存 position，update 根据粒子 id 生成 hypotrochoid 式轨迹，再把音频滤波值和 hash 扰动混入速度。初始化阶段写入固定初始状态，之后每 300 帧重置位置，避免反馈无限飘远。 Buffer B 负责渲染粒子和拖尾。它读取 Buffer A 的 100 个粒子位置/速度，每帧对每个粒子做 9 个子步采样，让高速运动也能留下连续轨迹。然后把新粒子亮度和上一帧 Buffer B 以 0.91 的比例混合，并用音频值偏移采样坐标，形成晃动、拖影和周期性反色。 Image pass 很薄，只读取 Buffer B，叠加横纵 scanline 和暗角，输出复古屏幕观感。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。 学习说明： Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制…

**独特亮点**

音频不要直接驱动画面，先在 buffer 中做低通或频段求和，视觉会稳定很多。；可以把 buffer 的不同行当作结构化状态表，例如前几行存速度，其余行存位置。；对高速粒子每帧做多个子步绘制，比单点绘制更容易得到连续拖尾。；用上一帧颜色高比例混合可以快速得到持续残影。；最终屏幕感可以用 scanline、暗角和周期性反色集中在 Image pass 处理。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#844 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

**边界与注意**

- 原始 SoundCloud 音频没有本地镜像时只能使用 synthetic FFT fallback，不能还原 Dubmood remix 的真实频谱响应。
- 粒子状态使用低分辨率 buffer 坐标编码，可扩展性有限。
- 画面依赖反馈积累，刚启动或重置后需要一小段时间进入稳定状态。

### #258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...

- 原站：https://www.shadertoy.com/view/dtl3Dr
- 深读：[doc](../../../01-深读源文档/逐篇分析/dtl3Dr-3D_Audio_Visualizer.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。getLevel、logisticAmp、getPitch 和 getVol 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音频支持和 FFT 到空间布局映射的回归样本。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：81 - GLSL 字节数：2674 - 主要函数名：getPitch, getVol, hash13, logisticAmp, mainImage, sdBox - bufferReads: 1 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/blazerjacke…

**独特亮点**

用 texelFetch 或稳定坐标读取 FFT bin，避免频段采样在分辨率变化时漂移。；logisticAmp() 这类压缩函数适合把大动态范围音量映射到灯光亮度，避免低频爆亮。；将频率、octave、深度和格子 id 绑定，可以让 3D 灯阵有明确的空间频谱结构。；用 hasSound 检测音频通道可用性，有助于本地查看器在缺 musicstream 时走 fallback。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#857 Rainy London / 单 pass 雨夜伦敦街景 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

- 原站：https://www.shadertoy.com/view/lds3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lds3zr-Ribbons.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_music_ribbons）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 1，image 1；input buffer 1，music 1；预览 完整可预览

**为什么读它**

一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两段式 shader。Buffer A 是主体渲染 pass，输入为本地 mp3 的 music 纹理。ribbon1..4() 用 box SDF 描述四条沿 z 方向延伸、中心随 sin/cos 摆动的细长 ribbon；scene() 取地面和四条 ribbon 的最小距离。 mainImage() 在 Buffer A 中采样音乐频谱：低频 20/256 和 50/256 混成 bass，中频还读取 32.4/256、64.8/256、80/256。这些值分别控制相机高度和四条 ribbon 的发光强度。Raymarche() 做 64 步 SDF 前进，getN() 算法线，AO() 做简易环境遮蔽。 Image pass 不改变内容，只对 Buffer A 做 FXAA。它来自 reinder/FXAA 示例，读取周围像素亮度后选择抗锯齿后的颜色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:music mirrored mp3 | 0:4dXGR8 | ### 教学拆解建议 - 用本地查看器播放该 shader，确认 mp3 解码、FFT texture 和 FXAA 链路都生效。 - 与其他 music / musicstream …

**独特亮点**

音乐纹理可以按 x=freq/256, y=0.25 读取频谱 bin，用不同频段驱动不同物体。；用窄 box SDF 叠加沿 z 的三角函数偏移，可以快速生成发光曲线/ribbon。；发光强度使用 1/(distance*k+bias) 形式，能让细线产生类似 bloom 的亮边。；把昂贵的主体渲染放在 Buffer A，再由 Image pass 做 FXAA，是可复用的后处理结构。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#857 Rainy London / 单 pass 雨夜伦敦街景 shader

**边界与注意**

- 视觉效果依赖本地 mp3 和 WebAudio analyser；如果音乐纹理回退为 synthetic FFT，节奏会和原作不同。
- Raymarche() 的 step 参数没有实际使用，循环步数固定为 64。
- 只有频谱驱动，没有节拍检测或长期音频状态记忆。

### #460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

- 原站：https://www.shadertoy.com/view/md2GDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/md2GDD-Inercia_Royaliptic.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_code_musicstream_missing_media）
- 技术标签：CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 FFT 近似预览。

**做法拆解**

### 当前代码阅读 这是单 Image pass，输入 iChannel0 是 musicstream。源码直接把 texture(iChannel0, vec2(0.)).r 当作低频 FFT，经过 pow(fft,.8) 后影响形体参数和圆环显示。它还按 abs(atan(uv.y, uv.x)) 采样不同频段得到 fft2，用于画面中央的音频圆线。 map(p) 是几何核心。它用 gyroid() 和三层 fbm() 产生表面微细节，再在 12 次循环里对 p.xz、p.yz 做旋转和 abs 折叠。每轮把 p.x = abs(p.x)-r*a，再取 length(p)-.1*a 作为形体距离，并用 material 记录命中的折叠层级。rnd 由时间分段随机插值，给每段动画不同旋转偏移。 主函数包含 jitter、边缘 blur 和 glitch blur。raymarch 最多 100 步，行进时还会根据随机数和距离轻微扰动 ray，形成颗粒化/拖影。命中后用法线、反射和 material 的奇偶调色，背景则有中心 glow 和音频圆环。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: musicstream https://soundcloud.com/diffty/... | 0: 4dfGRr | ### 教学拆解建议 - 作为 musicstream 缺媒体样本加入媒体缺口追踪。 - 后续如果补到可解码音源，应重新抽检 FFT 圆环…

**独特亮点**

音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度。；时间分段随机插值能让每个节拍段有不同旋转性格。；gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边缘。；raymarch 中轻微 jitter 可以制造运动模糊/颗粒现场感。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#285 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 依赖 SoundCloud musicstream，当前本地没有镜像音频文件，预览能力标为 资源缺口。
- 如果使用 synthetic FFT fallback，只能验证大致音频反应结构，不能还原原曲节奏。
- 单 pass 抽象效果强，难以拆成可独立复用的物体或材质。

### #409 80's raymarching / 经典 synthwave 网格日落 raymarch shader

- 原站：https://www.shadertoy.com/view/lsVSRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsVSRt-80_s_raymarching.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_synthwave_raymarch_crt_music）
- 技术标签：CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1，music 1；预览 完整可预览

**为什么读它**

一个经典 synthwave 网格日落 raymarch shader。它用单个 displaced plane、skydome 太阳、世界坐标网格线和距离雾生成主场景，再用 RGB shift、扫描线和噪声塑造旧 CRT 屏幕质感；music 输入存在但影响很弱。适合学习复古未来主义配色、网格地面、低成本 raymarch 场景和后处理风格化。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 两 pass。Buffer A 生成主场景，Image pass 负责旧屏幕风格。 - Buffer A 顶部把风格拆成宏参数：SKY_COLOR、SUN_COLOR、GRID_COLOR、FOG_COLOR、GRID_SIZE、GRID_LINE_SIZE、SPEED 等。这个 shader 非常适合学习“风格从参数表开始”。 - Scene 实际只保留一个 sdPlane 地面和一个随相机移动的 skydome；盒子、八面体等对象在源码里是注释状态。画面复杂度主要来自地面 displacement、网格线、雾和后处理。 - displace 用纹理采样加正弦函数改变地面/山脊高度，sdPlane 把 max(p.z + displace(...), p.z) 混进平面距离，制造远处山体边界。 - MR 是典型 sphere tracing：最多 96 步，步长乘 STEP_MULT = 0.9，命中阈值随距离放大为 MIN_DIST * dist。这保证远处网格/山体不会过度消耗。 - Shade 对 SKYDOME 生成天空渐变和粉色太阳，太阳由 dot(direction, SUN_DIRECTION) 的 smoothstep 得到。音乐输入只作为极弱颜色补偿。 - FLOOR 分支用 abs(mod(hit.position.xy + GRID_SIZE/2.0, GRID_SIZE) - GRID_SIZE/2.0) 得到单元内到网格线的距离，再除以 fwidth(hit.position.xy) 做抗锯齿。网格不是贴图，而是世界坐标程序线…

**独特亮点**

世界坐标 mod + fwidth 是生成透视网格地面的核心方法。；Synthwave 视觉可以先固定三件事：低机位网格、粉色太阳、蓝紫雾。；后处理独立成 Image pass，方便在同一主场景上替换 CRT、VHS、像素化或干净输出。；有 music pass/input 时必须读源码确认采样方式；pass 类型不等于强音频反应。；用方向空间粒子补速度感，成本低于真实 3D 粒子场。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#857 Rainy London / 单 pass 雨夜伦敦街景 shader

**边界与注意**

- 几何非常简化，山体和地面来自同一个 displaced plane，不适合学习复杂地形。
- 音乐输入影响很弱，不能作为音频可视化代表。
- CRT 风格强依赖后处理；如果只拿 Buffer A，画面会显得普通。

### #168 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader

- 原站：https://www.shadertoy.com/view/4t2cR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、性能预算、压缩表达与 Demoscene
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 musicstream。noise_3 和 fbm 构成体积噪声，yC 用三角函数加噪声定义沿 y 轴的弯曲中心线。map 把坐标按 yC 偏移后，用两个反向无限圆柱 fCylinderInf 形成隧道壳，并叠加噪声半径扰动。 trace 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。mainImage 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 texelFetch(iChannel0, ivec2(...)) 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。 学习说明： 一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。 学习要点： - yC() 同时定义隧道轴线和相机/目标点路径，高速 tunnel 场景必须让镜头路径与几何路径绑定。 - map() 用两个反向无限圆柱形成 tunnel shell，再叠 fBm 半径扰动，得到云状彩色壁面。 - t…

**独特亮点**

隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。；双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。；Over-relaxation marching 可减少步数，但需要 candidate error 兜底。；音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#84 smoke rings / 2D 程序烟环、#849 Cell / 受音乐频段驱动的有机细胞管线 shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...

**边界与注意**

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。

### #201 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch

- 原站：https://www.shadertoy.com/view/4tySDW
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tySDW-Blueprint_of_the_Architekt.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：IFS、KIFS 与固定轮数仿射折叠、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

**做法拆解**

### 当前代码阅读 Buffer A 的任务很窄，只是把外部 musicstream 音频 FFT 做时间平滑。新的频谱值上升时混合较快，下降时混合较慢，所以视觉不会因为音频瞬态突然跳动。 Image pass 才是主渲染。map 先根据时间打开/关闭 house、boat、spaceship、atmosphere 几个 SDF 小物体，然后再叠加一个 4 层 KIFS box 分形。KIFS 的旋转角和 offset 从平滑后的音频纹理读取，因此音频会改变分形构造。渲染时 trace 不只返回距离，也记录步数和最近距离，用来做线稿式 outline。最终颜色不是写实光照，而是蓝色网格背景、几何边缘、march 步数、AO、高光和斜向 hatch strokes 混合出的 blueprint 风格。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：音频、鼠标、键盘与交互控制、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。 学习要点： - 这条是 musicstream 驱动的蓝图风 raymarch，静态截图只能说明线稿风格，不能覆盖核心节奏变化。 - Buffer A 把 FFT 做非对称平滑：新值上升时快速跟随，下降时慢速衰减，适合驱动几…

**独特亮点**

音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。；raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗。；SDF 小物体和 KIFS 分形混合，能做出“可识别物体被抽象结构吞并”的视觉。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#857 Rainy London / 单 pass 雨夜伦敦街景 shader

**边界与注意**

- 它是音乐可视化，静态截图只能看到某个时间点，无法完整体现音频驱动节奏。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #475 deadly_halftones / “SDF 主体 -> halftone 后处理 -> audi...

- 原站：https://www.shadertoy.com/view/MddcRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MddcRr-deadly_halftones.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线。它适合放在风格化后处理与音频交互的交叉章节中学习。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：500 - GLSL 字节数：15129 - 主要函数名：calcNormal, castRay, get_tex, hash, hash2, mainImage, make_dot, map, noise, rem, render, sdBox, sdSkull, sdSphere, setCamera, smax, smin - bufferReads: 2 - textureSamples: 4 - loops: 1 - noiseMentions: 15 - raymarchMentions: 3 - sdfMentions: 61 - lightingMentions: 0 - derivativeM…

**独特亮点**

把主体渲染、网点化和 glitch 分成三个 pass，能清楚控制每层风格强度。；Halftone pass 应读取亮度并控制点半径，而不是直接对 RGB 做普通阈值。；音频 FFT 适合驱动 glitch 强度、RGB 偏移和颗粒，而不是强行改变 SDF 主体。；保留可切换的原始主体 buffer，便于比较“无网点”和“网点后处理”的差异。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#201 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #677 4D Beats / 音频同步的 4D 网格发光 shader

- 原站：https://www.shadertoy.com/view/tfK3Dy
- 深读：[doc](../../../01-深读源文档/逐篇分析/tfK3Dy-4D_Beats.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sound Pass、振荡器与程序编曲
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 mp3。源码注释说明 BPM 为 114，并且动画依赖 audio timestamp。mainImage 内用 beat 同步时间 floor(T)+sqrt(F) 调制旋转和速度，随后在一个 77 步循环中做类似 raymarch/体积累积。 核心距离结构把 3D 坐标反复做反演缩放 p*=k=9./dot(p,p)，再取 length(p.xz/yz/xy) 和 length(p)-.2 一类项，形成多维网格、球点和发光线框。颜色亮度随反演尺度和 beat fade 累积。 ### 教学拆解建议 - 标签建议：音乐可视化、BPM 同步、4D 旋转、反演折叠、晶格 glow、CC0。 - 前端条目应明确显示 music 输入，否则用户会误以为静态截图就是完整效果。 - 手册中可用两层图解释：beat 时间函数，以及 4D 点折回单位晶格的过程。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。 学习要点： - 这条是真正使用 music 时间输入的节拍视觉，不是只有背景音乐槽的普通动画。 - BPM 114 被换算成 iChannelTime[0] * 1.9，再用 floor(T)+sqrt(fract(T)) 做每拍内的…

**独特亮点**

音频 shader 文档要记录 BPM、音频初始化和静态截图限制。；反演折叠 p *= c/dot(p,p) 能快速制造高维/万花筒式网格。；beat 时间可用整数拍加小数拍缓动，让运动既同步又有加速感。；多个距离项取 min 后累积 glow，适合构造抽象仪表和音乐可视化。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader

**边界与注意**

- 完整效果依赖音乐播放状态，静态自动截图只能代表某个时刻。
- 单文件短代码语义压缩强，后续拆解需要先重命名时间和距离变量。
- 权利标记为 CC0/creative commons，仍应保留来源。

### #732 FFT Fluid / 在 Shadertoy 多 buffer 中实现的频域流体模拟

- 原站：https://www.shadertoy.com/view/wdBGWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdBGWG-FFT_Fluid.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fft_spectral_fluid）
- 技术标签：鼠标、键盘与交互状态、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 6，keyboard 2；预览 视觉可预览

**为什么读它**

FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。

**做法拆解**

### 当前代码阅读 这是多 buffer 的 spectral fluid / FFT 流体实验。Common 提供复数运算和 FFT 分解控制：FFT_DIR 在 FORWARD/BACKWARD 间按帧切换，setRadix() 设置 x/y 方向分块尺寸，cprod()、cis()、cexp() 负责复数乘法和旋转因子。它不是 raymarch/SDF，也不是材质 shading 作品。 四个 buffer 共同执行分解 FFT 管线：Buffer A 做 x 方向第一段变换，Buffer B 做 x 方向合并，Buffer C 做 y 方向第一段变换，Buffer D 做 y 方向合并和流体步骤。由于作者复用了所有 buffer 的 forward/backward 两套流程，运行速度标注为 30fps。 流体逻辑集中在 Buffer D。FORWARD 阶段拿到频域速度后执行扩散衰减、去散度/不可压投影和可选长度保持；BACKWARD 阶段回到空间域并允许鼠标/键盘注入扰动。Image pass 在正常空间视图和 FFT 频谱视图之间切换显示。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:keyboard /presets/tex00.jpg<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr | | Common | common | common.glsl | - | - | | B…

**独特亮点**

复杂频域算法可以拆成多个 buffer pass，每个 pass 负责一个方向或一个 radix 阶段。；GLSL 中用 vec2 表示复数，再用 cprod/cexp 实现 FFT twiddle factor。；对流体扩散和不可压投影，频域处理可以比空间域 Jacobi 迭代更直接。；给前端同时展示空间视图和 FFT 视图，有助于理解“频域处理、空间域平流”的分工。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

**边界与注意**

- 当前没有本地样张，只能以缩略图和源码为准；后续应补正常流场视图和 FFT view。
- 代码是算法实验，视觉调色很克制，不适合作为“漂亮烟雾材质”直接参考。
- FFT 拆 pass 对 buffer 顺序、帧奇偶和分辨率约束敏感，改动前必须先理解 FFT_DIR 与 setRadix()。

### #809 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader

- 原站：https://www.shadertoy.com/view/WtscW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtscW4-_Party_Concert_Visuals_2020.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。

**做法拆解**

### 当前代码阅读 单 Image pass，源码标注 CC0，并说明是 @party online 2020 concert visuals，约 1 小时写成。时间以 bpm=125 转成 beat time：bpt=iTime/60*bpm，随后 bp 用当前 beat 的 sin pulse 与线性 bpt 混合，形成音乐节奏驱动的时间变量 t。 scene(p) 是 SDF/反射场的核心。comp(p) 先对 p 做 asin(sin(p)*.9) 周期折叠，再 length(p)-1 得到重复球状结构。d1/d2/d3 是三个不同旋转偏移的 comp，经过 smin 组合。wrot(vec4) 做四维旋转/混合，doodad 是对 p4 绝对值、wrot 和 box 距离组合出的中心结构；lazors 是另一个周期折叠后 yz 平面中的激光管距离。 主循环最多 80 步 raymarch。命中后并不总是停下：若满足条纹/结构条件，会计算 normal 并把 ray 反射，atten 按入射角衰减，继续前进。这让场景有镜面隧道和多次反射的感觉。循环中还根据 lazors 和 doodad 距离累积 glo、dlglo，形成激光和中心物体 glow。 最终材质色按 d1/d2 的 sin 变化混合红蓝紫，laser 命中直接给高亮白色；再混入 fog、glow、反射颜色扰动和 sqrt/smoothstep 后处理。 ### 教学拆解建议 - 标签建议：VJ visuals、BPM time、reflective raymarch、laser glow、4D rotation、CC0。 - 手册中建议写出 …

**独特亮点**

VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。；命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。；在 march 中累积基于距离的 glow，可强化 laser/舞台灯效果。；asin(sin()) 周期折叠能快速产生重复光滑空间结构。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#201 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch、#285 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 代码为演出快速写作，变量语义压缩，维护成本较高。
- 没有真实音频输入，只是按固定 BPM 自走。
- 高度依赖后处理压缩，局部容易过曝。

### #857 Rainy London / 单 pass 雨夜伦敦街景 shader

- 原站：https://www.shadertoy.com/view/XdSGDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdSGDc-Rainy_London.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、Diffuse、Specular、Rim 与经验补光、材质载荷、对象装配与复杂 Map 查询、SDF 基元与距离函数语义、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input texture 2，musicstream 1；预览 完整可预览

**为什么读它**

Rainy London 是一个单 pass 雨夜伦敦街景 shader。MapToScene 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，Render 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：356 - GLSL 字节数：11102 - 主要函数名：GetCameraRay, GetCameraRayLookat, GetDistanceBox, Hash, MapToScene, Noise, Normal, Raymarch, Render, RotateY, RoundBox, mainImage, sMin - bufferReads: 0 - textureSamples: 6 - loops: 6 - noiseMentions: 10 - raymarchMentions: 3 - sdfMentions: 0 - lightingMentions: 11 - derivativeMentions: 0 Pass 结构如下： | Pass | Typ…

**独特亮点**

MapToScene() 将 pavement、bollard、fence、cab、bus shelter 等对象拆成手写 SDF 模块，适合学习街景组织。；地面朝上时发二次 raymarch 反射，再用噪声扰动方向，可低成本模拟湿路面。；12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和标志色光。；视角投影 3x3 纹理模糊能给墙面/地面补细节，同时避免近处纹理过硬。；musicstream 更像雨声背景，不是视觉驱动；场景价值在反射、雨幕和局部灯光。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #967 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader

- 原站：https://www.shadertoy.com/view/XtdGR7
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtdGR7-_SH16B_WIP_Warp_Tunnel.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input texture 3，musicstream 1；预览 完整可预览

**为什么读它**

一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。

**做法拆解**

### 当前代码阅读 TunnelCenter(z) 用正弦函数让隧道中心随 z 摆动，GetAngle 把角度、z、时间和 arm 数组合成旋转纹理坐标。Map 先减去 z_offset，再把坐标移动到隧道中心，读取音频 FFT，并用 Map5、sin(angle*ARMS) 和音频强度调制隧道半径，返回到管壁的距离。 渲染还包含行星/背景：IntersectPlanets、EarthHeight、BackgroundInner 和 Background 生成宇宙背景、星云、太阳和反射环境。LensFlare 加太阳辉光。主函数用 SPEED 推进 z offset，intro fade 逐步增加 shake 和缩放，因此画面像从静止进入高速隧道。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。 学习要点： - 隧道中心线可用 TunnelCenter(z) 单独控制，再在中心线局部坐标里求管壁距离，避免把路径摆动混进材质逻辑。 - z_offset 负责沿隧道推进，GetAngle 把角度、z 和时间变成三臂角向纹理坐标。 - FFT 能直接调制半径、粗糙度或发光强度，形成音乐响应；无…

**独特亮点**

隧道中心线可用 TunnelCenter(z) 单独控制，再在局部坐标里求管壁距离。；FFT 能直接调制半径、粗糙度或发光强度，形成音乐响应。；背景和隧道材质共享反射方向，可增强太空玻璃感。；intro fade 能让强烈运动效果更自然进入。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#285 Starleidoscope / 音乐驱动的星空万花筒、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 作品强依赖音频通道，本地静态截图无法表现节奏响应。
- 代码是 SH16B WIP，部分结构偏实验性。
- 隧道形态是固定公式，不是可编辑关卡或路径。

### #285 Starleidoscope / 音乐驱动的星空万花筒

- 原站：https://www.shadertoy.com/view/ftt3R7
- 深读：[doc](../../../01-深读源文档/逐篇分析/ftt3R7-Starleidoscope.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与弯曲射线路径、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 music。Star 画带十字 flare 的星点，Hash21 给 cell 随机，StarLayer 在当前格子和邻域格子中放置随机星，按 size、flare 和音频采样调整色相。 mainImage 对 UV 做 kaleidoscope/镜像折叠、多次旋转，并叠加 5 个 star layer。texture(iChannel0, vec2(0.25,0.)) 读取音乐通道影响 hue shift，使星空随音频闪烁/变色。 ### 教学拆解建议 - 标签建议：starfield、kaleidoscope、mirror folding、cell random、flare、music hue modulation。 - 前端索引要保留 music 输入，但说明无音乐时主体结构仍可见。 - 可与纯星空 shader 对比，强调折叠坐标先于星层采样会得到万花筒对称。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计。难度 3，定位：核心样本。 学习说明： 一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。 学习要点： - Star + StarLayer + Hash21 是构建程序星空的基础三件套：星核、十字 flare、cell 随机和邻域补点缺一不可。 - 万花筒效果通常先做坐标折叠，再叠多层星点；折叠坐标会把普通星…

**独特亮点**

Star + StarLayer + Hash21 是构建程序星空的基础三件套。；万花筒效果通常先做坐标折叠，再叠多层星点。；音频输入可只控制 hue/亮度，保持无音频时结构仍然可见。；多层 scale + fade 能让平面星点产生深度感。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#967 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...

**边界与注意**

- 截图只能验证视觉结构，不能验证音乐驱动的时间响应。
- 画面依赖高密度点状细节，压缩后容易损失星点层次。
- 作为教程派生条目，知识库应保留原始学习来源提示。

### #84 smoke rings / 2D 程序烟环

- 原站：https://www.shadertoy.com/view/4dVXDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dVXDt-smoke_rings.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_smoke_ring_texture_noise）
- 技术标签：扭曲、弯曲、位移与非严格距离场、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

**做法拆解**

### 当前代码阅读 这是单 Image pass，但依赖一张噪声纹理。waves() 用两组 dot/sin/cos 生成周期扰动。ringMultiplier() 从 iChannel0 取两处噪声样本，把噪声通道映射到波形频率、相位和扭曲方向，再把当前坐标沿归一化扰动方向偏移，最后用 smoothstep() 和 pow(abs(length(...) - radius), falloffPower) 得到一个软环。 mainImage() 从屏幕中心构造等比 uv，白色作为初始背景。循环 RING_COUNT=30 次，每一层用不同 ringsFraction 调整扭曲强度、噪声相位和 tint，在乘法累积中把白底逐渐压出绿色、深色的烟环纹理。baseXOffset 随时间轻微摆动，使烟环缓慢呼吸。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | ### 教学拆解建议 - 增加多环位置参数，验证它能否作为程序墨迹/烟雾笔刷。 - 与真实流体/feedback smoke 条目区分：本条是 layered 2D mask。 - 在索引里标明外部资源为噪声 texture，不是模型或照片主体。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、…

**独特亮点**

多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。；噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。；乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。；falloffPower < 1 可以让环边缘更宽、更像扩散介质。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#168 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#849 Cell / 受音乐频段驱动的有机细胞管线 shader、#285 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 没有 feedback 或速度场，烟圈不会真实扩散。
- 依赖外部噪声纹理；换纹理会明显改变边缘形态。
- 颜色和构图固定，默认只能生成单个居中的烟环。

### #103 Waves Remix / 音频响应版发光波形 shader

- 原站：https://www.shadertoy.com/view/4ljGD1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljGD1-Waves_Remix.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_input）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频响应版发光波形 shader。它保留 1/abs(Y) 亮线核心，用音频频谱和波形纹理扰动每条线的位置，再叠加沿 x 方向移动的脉冲和缓慢色彩循环。

**做法拆解**

### 当前代码阅读 单 Image pass，代码非常短，是对 bonniem 的 Waves 思路做音频改造。getAmp(frequency) 从 iChannel0 的音频频谱纹理读取指定频段，getWeight(f) 对相邻五个频点求平均，让每条 wave 对一段频率更稳定响应。 主循环 i=0..4 绘制五条波线。每次先用 uv.y += 0.2*sin(uv.x+i/7-iTime*0.6) 叠加相位不同的正弦扰动，再把音频项加到 Y：getWeight(i^2*20.0) * (texture(iChannel0, vec2(uvTrue.x,1)).x - 0.5)。这让不同 wave 对不同频段和波形行有不同位移。 亮线仍然使用 abs(lineIntensity/(150.0*Y)) 生成，Y 越接近 0 越亮。lineIntensity 由横向 mod(uvTrue.x+i/1.3+iTime,2) 得到，形成沿线移动的脉冲亮度。颜色三通道分别用不同时间频率的 sin/cos 调制，所以整条光带会缓慢变色。 ### 教学拆解建议 - 标签建议：audio reactive、frequency spectrum、waveform texture、inverse-distance glow、traveling pulse、Waves remix。 - 手册中建议与 4dsGzH Waves 配对讲：一个是纯数学波线，一个是音频驱动变体。 - 前端可标注“需要 music/musicstream 输入”，方便音频支持功能排查。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟…

**独特亮点**

音频频谱相邻采样做平均，可减少单频点跳变。；用 i^2*20 给多条线分配不同频段，能让每条 wave 有独立响应。；traveling pulse 可以只改亮线强度，不必改变几何位置。；极短 shader 也可通过音频输入形成明显动态层次。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

**边界与注意**

- 依赖 Shadertoy 音频通道；本地静态样本没有真实音乐语义。
- 高亮无 tonemapping，容易过曝。
- 与原版 Waves 一样，它是 2D 发光曲线，不模拟真实水波。

### #199 square wave / Fourier epicycle 方波/三角波构造示意 shader

- 原站：https://www.shadertoy.com/view/4tXSzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tXSzM-square_wave.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fourier_epicycle_square_wave_visualization_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 1/i 半径形成方波、1/i^2 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

**做法拆解**

### 当前代码阅读 单 Image pass，短代码。circle 负责画一个半径为 rr、旋转由 cc/ss 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。ima 是主图形构造：循环奇次谐波 i=1,3,5...，对每个谐波根据 1/i 得到方波 epicycle 半径，或根据 1/i^2 得到三角波半径，再用 lerpy 在二者之间过渡。 每个谐波都会把局部 uv 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。mainImage 做 4 次轻量 motion blur 时间采样，让线条更柔。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 1/i 半径形成方波、1/i^2 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。 学习要点： - Fourier series 可以用一串 epicycle 圆直观可视化。 - 奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。 - 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。 - 少量 temporal sample 就能让线条演示更顺滑。 练习方向： - 第一阶段用奇次谐波 1/i 半径串联 epicycle，逐个画出圆、连杆和当前端点轨迹。先只画 1、3、5 阶，…

**独特亮点**

Fourier series 可以用一串 epicycle 圆直观可视化。；奇次谐波半径 1/i 对应方波，1/i^2 对应三角波。；画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。；少量 temporal sample 就能让线条演示更顺滑。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#285 Starleidoscope / 音乐驱动的星空万花筒、#844 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

### #851 Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader

- 原站：https://www.shadertoy.com/view/XdlGzr
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdlGzr-Gameboy_.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_gameboy_fft_screen_deep）
- 技术标签：字形寻址、位图数据与 Shader 排版、CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个复古 Game Boy 屏幕风格的音频可视化 shader。它先把屏幕量化成约 60 列的低分辨率网格，再从音乐纹理读取频谱和波形：频谱画成底部柱状像素块，波形画成中部横向亮线；顶部文字通过浮点常数编码的位图字体绘制，左右边框用程序网格模拟砖块。有限色板和硬边像素共同完成掌机 LCD 质感。 在学习地图里，它是“风格化仪表界面”的好案例：音频可视化不一定要炫光，完全可以被包进一种明确的媒介风格里。

**做法拆解**

### 当前代码阅读 第一步是把屏幕压成低分辨率网格： res.x 固定约 60 格，res.y 根据画幅比例变化。iuv 是量化后的坐标，后面所有音频图形都基于它绘制，因此会自动呈现大块像素。 画面左右两侧保留边框区域；中间屏幕区域把 uv.x 从 0.03..0.97 重新映射到 0..1。频谱柱读取音乐纹理的一行： fft*fft 压低弱频段、突出强频段，让柱子更有跳动感。如果当前像素低于对应频谱高度，就用深绿或中绿填色。f、g 是每个像素格内部的位置，用来在格子中央画更亮的小方块，模拟 LCD 像素内部的间隙。 波形线读取另一行： 它把音频波形直接当作 y 坐标，只在接近该高度的一行网格上画亮色。这条亮线横跨屏幕，和底部频谱柱形成“波形 + 频谱”的双读数。 text(vec2 p) 是一个很典型的 shader 字体技巧：不用纹理，而是把每行字形编码进浮点常数。函数将屏幕坐标转成字符网格，通过 pow(2.0, ...) 和 mod 取出某一位是否点亮。顶部看到的 SHADERTOY 就来自这些编码常数。p.x 还会随时间做小幅偏移，让文字有一点滚动或抖动感。 屏幕外侧的边框同样是程序化像素图案。它用 fract 生成横竖网格，并让 x 方向带上 y 行的偏移，形成砖墙式交错纹理。最终所有颜色都来自几组固定 RGB 值，除以 255 输出，完整保留 Game Boy 调色板感觉。 ### 教学拆解 建议按六步读： 1. 先读 res 和 iuv。这是所有低分辨率像素感的来源。 2. 再读中间屏幕区域的 x 重映射。它把边框和屏幕分开。 3. 再读 FFT 柱状图。频段强度决定每一列像素高度。 4. 再读 …

**独特亮点**

floor(uv*res)/res 是实现低分辨率屏幕的基础写法。；音频纹理的一行可做频谱柱，另一行可做波形线，二者能组成完整仪表。；浮点常数位图字体适合小字号标题和 logo，避免额外纹理依赖。；固定调色板比渐变更容易建立复古硬件风格。；格子内部再画小格，可以模拟 LCD 像素间隙和子像素质感。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#505 Audio Eclipse / 最小化的音频日食可视化、#844 pixelScreen / LED 屏幕音频可视化与 bloom 管线

**边界与注意**

- 音频分析完全依赖 Shadertoy 提供的音乐纹理，shader 内没有自定义滤波或平滑。
- text 的字形硬编码，扩展新文字需要重新编码。
- 屏幕分辨率固定在约 60 列，窗口比例变化会改变垂直格数。

### #925 I/O / 音频响应的抽象 I/O 可视化

- 原站：https://www.shadertoy.com/view/XsfGDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGDS-I_O.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频响应的抽象 I/O 可视化。它用音乐频谱控制左右通道方块雨的亮度，用随机深度和时间 tick 生成不断下落的矩形块。

**做法拆解**

### 当前代码阅读 单 Image pass，iChannel0 是音乐输入。sampleMusic 取频谱纹理中 x=0.15 和 x=0.30 两个频段平均，得到 pulse。屏幕以 uv.x 分成左右两侧，左边基色偏红紫，右边偏蓝青；基础背景强度由 pulse*baseColor*(0.9-cos(uv.x*8)) 控制。 主循环生成 numBlocks=70 个下落块。每个块的深度 z=1-0.7*rand(i*1.4333) 同时控制速度、尺寸和亮度；tickTime=iTime*z*speed+i*1.23753 决定当前块所在生命周期，floor(tickTime) 用作随机种子，fract(tickTime) 控制 y 方向位置。box 是圆角矩形 SDF，外层 dust 做软光晕，SHOW_BLOCKS 下还叠加块体和边缘 shine。 ### 教学拆解建议 - 标签建议：audio reactive、frequency texture、rect SDF、falling blocks、UI visualization、pulse。 - 手册中应写清楚 iChannel0 是音乐输入，前端预览要有音频纹理或 fallback。 - 可与 Sound pass 区分：本条读取音乐输入，不自己合成声音。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：核心样本。 学习说明： 一个音频响应的抽象 I/O 可视化。它用音乐频谱控…

**独特亮点**

音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。；floor(tickTime) 做随机种子、fract(tickTime) 做运动相位，是粒子循环复用的简洁写法。；用深度因子同时控制速度、大小和亮度，可以在 2D 中制造层次。；矩形 SDF 的 dust/block/shine 三层适合做简洁 UI 风可视化。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader

**边界与注意**

- 没有音乐或频谱输入时画面会暗很多。
- 方块轨迹不保存历史，视觉复杂度完全来自同一帧的 70 个实例。
- 左右分区依赖 sign(uv.x)，中心附近有手写避零修正。

### #86 Main Sequence Star / 音乐响应的程序化恒星

- 原站：https://www.shadertoy.com/view/4dXGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dXGR4-Main_Sequence_Star.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_music_screen_space_star_corona_quality）
- 技术标签：平铺、极坐标、对称与重复图案、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input music 1，texture 1；预览 完整可预览

**为什么读它**

一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。

**做法拆解**

### 当前代码阅读 代码只有一个 Image pass。snoise 是一个简化 3D value noise，主函数从音乐通道读取几个频段，得到 brightness，再让半径、噪声速度和星体亮度随音乐变化。 核心坐标是 angle + dist + time：把屏幕点转成极坐标，然后沿角度和半径采样噪声，生成两层 fVal。这两层噪声被平方、乘以径向衰减，变成日冕。圆盘内部再用 iChannel0 纹理采样，结合球面近似映射，让中心有表面纹理的错觉。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：星空、星云、行星与宇宙尺度、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。 学习说明： 一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。 学习要点： - 这是屏幕空间发光星体，不是三维恒星体积；核心是把正面圆盘、极坐标日冕和径向 glow 组合成恒星读感。 - angle/dist/time 组成的极坐标噪声能有效打破圆形轮廓，适合太阳、火球、能量盾和魔法球等圆形发光体。 - 两层不同尺度噪声分别控制日冕的大形和细节，再通过径向衰减和平方增强集中到外缘。 - 圆盘内部用纹理扰动和近似球面映射暗示流动表面，比纯色圆盘更容易被读成有厚度的星体。 - 音频频段只驱动亮度、半径和噪声速度一类低维参数；没有音频时仍可用时间函数保持呼吸感。 练习方向： - 第一阶段只画径向圆盘和基础…

**独特亮点**

用极坐标噪声制作火球、星云、能量盾等圆形发光体。；用音频频段驱动半径和噪声强度，可以很低成本获得“活着”的感觉。；圆盘内部的纹理加径向遮罩，比直接画纯色圆更容易读成球面。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#168 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader

**边界与注意**

- 结构主要是 2D 合成，不能自由移动相机观察恒星侧面。
- 需要纹理和音乐输入；没有音乐时仍可渲染，但动态表现会弱一些。
- 恒星物理不精确，适合视觉素材，不适合天体物理模拟。

### #78 Waves / 极简发光波形 shader

- 原站：https://www.shadertoy.com/view/4dsGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dsGzH-Waves.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简发光波形 shader。它先生成红蓝网格背景，再反复用正弦扰动 y 坐标，并用 1/abs(y) 亮度函数叠加出粉紫色光带。

**做法拆解**

### 当前代码阅读 单 Image pass，是本批最短的 2D 效果之一。 背景先使用归一化 uv。BLOCK_WIDTH=.01，mod(uv.x, 2*BLOCK_WIDTH) 和 mod(uv.y, 2*BLOCK_WIDTH) 经过 step 形成棋盘/网格开关。bg_color = mix(uv.x*COLOR1, uv.y*COLOR2, c1*c2)，所以不同格区会在深蓝和暗红渐变之间切换。 波形阶段把 uv 映射到 [-1,1]，并略微上移。循环 10 次，每次用 uv.y += 0.07*sin(uv.x+i/7.+iTime) 叠加相位不同的正弦扰动。随后 wave_width = abs(1.0/(150.0*uv.y))，当扰动后的 uv.y 接近 0 时会产生很高亮度，形成一条发光曲线。 每次循环把 vec3(wave_width*1.9, wave_width, wave_width*1.5) 加到波形颜色里，最终与背景相加输出。整体就是用多个正弦偏移把一条 1/y 亮线拉宽成带状光波。 ### 教学拆解建议 - 标签建议：2D waves、mod grid、sine displacement、inverse-distance glow、minimal shader、no AA。 - 手册中建议展示 uv.y 被多次正弦偏移前后的曲线。 - 可和 Plasma Waves 对比：本条极简直接，Plasma Waves 有更完整的 fade/线束层次。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、…

**独特亮点**

1/abs(distanceToLine) 是生成强发光线条的最短路径之一。；多次相位不同的正弦扰动能把单线变成有厚度的波带。；背景网格可用 mod + step 快速生成，不需要纹理。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#858 String theory / 极短的 2D 迭代线网 shader、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#324 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 没有抗锯齿和 tonemapping，高亮区域可能随分辨率产生过曝或锯齿。
- 效果是纯 2D 数学图案，没有真实波动或透视。

### #150 Demo - Volumetric Lines / 音乐同步的体积线 demo

- 原站：https://www.shadertoy.com/view/4slGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGz4-Demo_-_Volumetric_Lines.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_volumetric_lines_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“用解析几何制造体积感”和“把音频时间线组织成 demo switchboard”。

**做法拆解**

### 当前代码阅读 这是单 Image pass，但结构很集中。hash3 和 snoise3 根据一维参数生成空间点，连续点之间构成一条由 128 段组成的折线。usqdLineSegment(ro, rd, v0, v1) 计算相机 ray 到某一段 3D 线段的最小平方距离，以及最近点在线段上的位置参数 h。这就是体积线渲染的核心：不需要 mesh，也不需要真正沿 ray 做密集体积步进，只要知道 ray 距离每段发光线有多近。 castRay 遍历 128 段折线。每一段根据段内位置生成颜色 lcol，从 music texture 读取局部能量 m，再用两层指数衰减 exp(-k * width * distance) 累积光线亮度。宽度不是常量，它会根据线段中部/端部位置、频谱和时间线变化；因此线条看起来有亮点、粗细变化和爆发感。 mainImage 先读取 16 个频段到 freqs[16]，然后用 iChannelTime[0] 的多个阈值切换速度、beat、相机速度、线条速度、画面曲率和淡入淡出。比如某些时间段 isFast 打开，相机速度从 1 变到 40，beat 又会让时间跳变；linesSpeed 控制折线噪声随音乐段落快速流动；curve 在特定段落扰动 ray 方向，造成屏幕弯曲感。 源码头部带有非常严格的作者使用限制。知识库可以把它作为 educational reference 来分析原理和链接原作，但不应把源码或改版效果当作可复用素材。 ### 教学拆解 ### 1. 体积线不一定要真实体积 marching 如果目标是发光线束，最直接的问题是：这条 camera ray 离某…

**独特亮点**

视线到线段的解析距离是体积线渲染的核心。；多段折线可以当作发光体积，不必建 mesh。；发光线可分成窄 core 和宽 glow 两层指数衰减，画面会更有厚度。；音乐同步可以不只驱动颜色，还能驱动相机速度、线宽、半径和画面曲率。；音频 demo 应记录关键时间点，否则知识库预览无法表达作品真正节奏。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#857 Rainy London / 单 pass 雨夜伦敦街景 shader、#96 [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...

**边界与注意**

- 源码包含非常严格的作者使用限制；知识库只做教学分析和原作链接，不把它当作可复用素材。
- 当前本地截图失败，需要带真实 music timeline 复核。
- 这类 demo 强依赖音乐段落，静态截图很难完整表达。

### #342 Fractal Audio 01 / 麦克风驱动的三次 Julia 分形

- 原站：https://www.shadertoy.com/view/llB3W1
- 深读：[doc](../../../01-深读源文档/逐篇分析/llB3W1-Fractal_Audio_01.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_mic_julia_audio_reactive_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input mic 1；预览 完整可预览

**为什么读它**

一个麦克风驱动的三次 Julia 分形。它把实时音频采样值接入 Julia seed，让声音改变分形拓扑；又用半径采样音频纹理，把声音映射成环状强度调制。最终画面由原始坐标、翻转坐标和缩放坐标下的三层 Julia 结果叠加而成，因此既有逃逸分形边缘，又有声波图谱式的圆环。 在学习地图里，它可以作为“音频不是只能控制颜色，也能控制数学参数”的入门案例。它的代码短，但能说明音频纹理、分形迭代、坐标镜像和高对比混合四件事如何组合。

**做法拆解**

### 当前代码阅读 核心函数 fractal(vec2 p, vec2 point) 做逃逸时间迭代。point 先被映射到一个小偏移 so，再加到固定 seed 上： 迭代体不是最常见的二次 Julia，而是先计算 p^2，再和原始 r 相乘，相当于复数形式里接近 p = p^3 + seed 的三次 Julia 迭代： 如果 length(p)>2.0，函数返回逃逸所需迭代次数；如果 150 次都没有逃逸，则返回 0。这个整数再进入 color(int i)，用多个不同频率的 sin 映射成蓝、绿、紫等颜色。 音频路径有两层。第一层是 sampleMusicA()，它固定采样麦克风纹理的两个位置，平均后得到 pulse： pulse 被塞进三个 Julia seed 的 y 分量，所以声音会改变分形常数，进而改变逃逸边界。第二层是径向采样： 这里用屏幕点到中心的距离作为音频纹理 x 坐标，把一维音频数据映射成同心半径上的调制值。最后的混合很激进： 同一个分形颜色既除以音频纹理又乘以音频纹理，形成暗部被拉开、亮部被强化的高对比外观。invFract 使用翻转坐标，fract4 使用缩放坐标，它们和主分形叠加，制造出中心附近的多瓣结构。 ### 教学拆解 建议按五步读： 1. 先读 fractal。确认它是逃逸时间法，返回的是迭代次数。 2. 再读三次 Julia 的复数乘法。理解为什么 seed 变化会改变整体形态。 3. 再读 sampleMusicA 和 pulse。这是麦克风输入进入形体参数的入口。 4. 再读 t3 的径向音频采样。它把一维声音数据转成同心圆调制。 5. 最后读 salida 混合。除法…

**独特亮点**

音频输入可以驱动分形 seed，而不只是驱动亮度。；用 length(position) 采样音频纹理，可以快速得到环状音频反应结构。；同一分形在翻转坐标、缩放坐标和原始坐标下叠加，能形成更复杂的主体。；逃逸迭代次数配合正弦调色，是低成本生成电光边缘的常见方法。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#285 Starleidoscope / 音乐驱动的星空万花筒、#84 smoke rings / 2D 程序烟环、#851 Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader、#505 Audio Eclipse / 最小化的音频日食可视化

**边界与注意**

- 麦克风输入缺失时，本地画面不能代表真实互动状态。
- 150 次迭代在高分辨率下有一定成本，且没有自适应提前优化。
- fract01 / t3 对接近 0 的音频值很敏感，容易造成过曝或不稳定亮度。

### #376 The Universe Within / 音乐响应的抽象网络飞行 shader

- 原站：https://www.shadertoy.com/view/lscczl
- 深读：[doc](../../../01-深读源文档/逐篇分析/lscczl-The_Universe_Within.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_fft_cc_by_nc_sa）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。

**做法拆解**

### 当前代码阅读 单 Image pass，输入是 musicstream。代码的基本单位是网格 cell：N21 给 cell 生成稳定随机数，GetPos 让每个 cell 内的点围绕偏移位置缓慢摆动。NetLayer 会取当前 cell 和周围 8 个邻居点，画中心点到邻点的线，再额外画几条对角连接，并为节点叠加随时间脉冲的 sparkle。 mainImage 把屏幕坐标旋转后分成 4 个深度层。每层的 z 控制大小和 fade：近层变大、远层变小，形成飞入网络内部的感觉。音频 FFT 只作为竖向 glow 的强度调制，不改变网络拓扑。颜色由时间驱动，在黄绿、蓝绿之间慢慢变化。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 3，定位：核心样本。 学习说明： 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 学习要点： - cell hash 生成稳定点位，比真实粒子系统更便宜，也更适合在纯片元 shader 中重复查询。 - 只连接 3x3 邻域就能产生复杂网络感，线段数量受控，不需要维护显式图结构。 - 多层 scale/fade/parallax 可以模拟深度飞行，不需要 3D raymarch；每一层仍是 2D 网络，但组合后有穿越星图的空间感。 - 节点 sp…

**独特亮点**

cell hash 生成稳定点位，比真实粒子系统更便宜。；只连接 3x3 邻域就能产生复杂网络感。；多层 scale/fade 可以模拟深度飞行，不需要 3D raymarch。；节点 sparkle 用高次幂脉冲，能制造偶发亮点。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#857 Rainy London / 单 pass 雨夜伦敦街景 shader

**边界与注意**

- 网络是屏幕空间程序图，不是真实图数据或物理粒子。
- 音频影响较浅，主要是亮度氛围而不是结构同步。
- 视觉语义抽象，适合作背景/音乐视觉化，不适合表达具体物体。

### #505 Audio Eclipse / 最小化的音频日食可视化

- 原站：https://www.shadertoy.com/view/MdsXWM
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdsXWM-Audio_Eclipse.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_eclipse_hsl_ring_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个最小化的音频日食可视化。它把音乐频谱分成 40 个采样点，沿圆周放置 40 个彩色点光源；每个点的亮度由对应频段音量控制，颜色沿 HSV 色环分布并随时间旋转；最后用黑色圆盘遮住灯珠本体，只保留向外扩散的彩色辉光。 在学习地图里，它是“音频频谱到空间布局”的清晰入门案例。它不靠复杂算法，而靠一个强视觉隐喻：频谱灯环加圆形遮挡等于日食光环。

**做法拆解**

### 当前代码阅读 坐标先归一到以屏幕中心为原点的正方形空间： 常量决定灯的数量、半径和基础亮度： 主循环遍历 40 个灯。第 i 个灯从音频纹理横向位置 i/dots 读取音量： 然后把灯放到圆周上： 颜色来自 hsv2rgb。色相使用 (i + iTime*10.)/dots，因此颜色沿圆周分布，并随时间整体转动。亮度不是画一个固定半径的小圆，而是使用反距离衰减： 这会天然产生向外扩散的柔光。最后的“日食”来自黑圆遮罩： 当像素在半径 0.26 内，颜色被压成 0；半径 0.28 外恢复原色。灯本身位于 radius=.25 附近，正好被遮住，只留下外侧溢出的辉光。这个小设计让非常普通的点光频谱瞬间有了“被遮挡的发光天体”质感。 ### 教学拆解 建议按四步读： 1. 先读音频采样。texture(iChannel0, vec2(i/dots, 0.0)).x 是频段到灯珠的映射。 2. 再读圆周布局。cos/sin 把一维频谱索引排成环。 3. 再读 hsv2rgb。色相随索引和时间变化，提供旋转彩虹。 4. 最后读黑圆遮罩。遮掉灯本体后，普通点光变成日冕。 练习时可以把 dots 改成 12、80 或 160，观察频谱分辨率和性能；把 radius 与遮罩半径错开，观察从灯珠环到日食环的视觉转变；也可以把圆周布局替换为螺旋或直线，理解音频数据和空间映射的关系。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体…

**独特亮点**

频谱的一维采样可以直接映射到圆周、螺旋、柱状图等几何布局。；b / length(p-o) 是非常便宜的点光辉光写法。；HSV 色相轮适合频谱类可视化，能让不同频段自然分区。；遮罩可以把简单图元转换成更有主题感的视觉符号。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#103 Waves Remix / 音频响应版发光波形 shader、#851 Gameboy / 复古 Game Boy 屏幕风格的音频可视化 shader、#258 3D Audio Visualizer / 真正依赖 musicstream FFT 的 3D 音频可视化...

**边界与注意**

- 使用固定 40 个采样点，没有平滑频谱、节拍检测或动态范围压缩。
- 反距离亮度没有最小距离保护，局部可能过亮。
- 它只读取音乐纹理，不生成声音；视觉完全依赖外部音频资源。

### #586 Simplicity Galaxy / 音乐响应的分形星云 shader

- 原站：https://www.shadertoy.com/view/MslGWN
- 深读：[doc](../../../01-深读源文档/逐篇分析/MslGWN-Simplicity_Galaxy.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：3 / 核心，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_audio_galaxy_quality）
- 技术标签：星空、星云、行星与弯曲射线路径、轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。

**做法拆解**

### 当前代码阅读 单 Image pass，输入是 music。field 和 field2 是核心：它们在 3D 点上反复执行 p = abs(p)/dot(p,p) + offset，用 fractal inversion 迭代产生云状密度。第一层 26 次迭代，第二层 18 次迭代，形成前后两层 parallax galaxy。 音频采样 freqs[0..3] 调制颜色通道和密度强度。星点不是粒子 buffer，而是对屏幕 seed 做 nrand3，再用 pow(rnd.y,40.0) 选出稀疏亮点。v 是边缘衰减，让画面中心更暗、更像向星云内部看。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。 学习说明： 一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。 学习要点： - 两个不同迭代数/尺度的 fractal field 可以快速形成深度层，不需要真实三维星系模型。 - 稀疏星点可由屏幕格点 hash 加高次幂筛选生成，高次幂越高，亮星越少、越尖锐。 - 音频不必控制结构，调颜色、密度和强度也能有响应感；无音频时仍能保持主体分形星云。 - abs(p)/dot(p,p) 是生成宇宙/星云纹理的高性价比公式，适合快速构造抽象云状密度。 练习方向： - 先实现一个 field(p)，反复…

**独特亮点**

两个不同迭代数/尺度的 fractal field 可以快速形成深度层。；稀疏星点可由屏幕格点 hash 加高次幂筛选生成。；音频不必控制结构，调颜色和强度也能有响应感。；abs(p)/dot(p,p) 是生成宇宙/星云纹理的高性价比公式。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#285 Starleidoscope / 音乐驱动的星空万花筒、#967 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#409 80's raymarching / 经典 synthwave 网格日落 raymarch shader

**边界与注意**

- 没有真实天体数据、星系旋臂动力学或体积遮挡。
- 颜色主题偏单一，当前截图主要是绿色星云。
- 结构可控性弱，适合作背景而非具体星系设计。

### #858 String theory / 极短的 2D 迭代线网 shader

- 原站：https://www.shadertoy.com/view/XdSSz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdSSz1-String_theory.md)
- 学习位置：10 交互、音频与 Shader 应用 / 音频纹理、频谱分析与音画映射
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_iterative_string_lattice_deep）
- 技术标签：镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

String theory 是一个极短的 2D 迭代线网 shader。它用一个波形线距离函数作为基本图元，在 26 次循环中不断平移、旋转、镜像折叠坐标，并用 max 方式累积不同颜色层。它说明复杂几何感不一定需要 SDF 或 raymarch，精心组织的 2D 坐标变换也能生成强烈的空间图案。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。 - GLSL 行数：49 - GLSL 字节数：1348 - 主要函数名：f, mm2, mainImage - 关键技术：2D line distance、iterative coordinate transform、mirror folding、color max accumulation、time-driven symmetry ### 基础线函数 f(p, featureSize) 把 p.x 先用正弦随时间扭动，再返回 smoothstep 形式的线距离。它本质上是“当前点离一条波形线有多近”。1 - f 越大，线越亮。 这比直接画 sin 曲线更灵活，因为后续可以不断变换坐标，让同一个线函数在不同空间中重复出现。 ### 迭代变换 主循环 26 次，每次先根据当前 p 计算一层颜色，再更新 p： - x 方向平移 XOFF。 - y 方向按时间偏移。 - 乘以一个随循环编号增长的旋转矩阵。 - 对 x/y 做 abs 镜像折叠。 - 在两种折叠方式之间用 smoothstep 随时间混合。 这些操作会把同一条线复制、旋转、折叠成左右对称和中心密集的织网。 ### 颜色累积方式 每层颜色 col2 由循环编号影响的 sin 调色决定，再乘线 mask。最终颜色用 max(col, col2)，不是相加。这样高亮线条不会无限过曝，而是保留清晰交叠边界。 蓝橙色分布来自不同迭代层的相位差，视觉上像多组弦…

**独特亮点**

短代码图案可以先固定一个简单图元，再重复变换坐标。；abs 折叠是制造对称线网的高性价比方法。；max blending 适合保留发光线条边界。；每层给不同色相，比最终统一调色更容易产生深度。；这类 shader 很适合做背景、音画视觉和抽象 UI 动效。

**学习动作**

- 在源码中定位“音频纹理、频谱分析与音画映射”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#285 Starleidoscope / 音乐驱动的星空万花筒、#460 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#677 4D Beats / 音频同步的 4D 网格发光 shader、#809 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader

**边界与注意**

- 它是 2D 图案，不包含真实几何、相机或深度。
- 参数高度敏感，稍微改动角度/偏移就会换成完全不同图案。
- 没有抗锯齿之外的真实线宽控制，细线在低分辨率下容易闪烁。
