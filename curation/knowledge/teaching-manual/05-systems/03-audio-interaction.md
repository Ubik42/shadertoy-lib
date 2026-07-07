# 5.3 音频、鼠标、键盘与交互控制

[返回教学手册目录](../README.md)

所属阶段：状态系统：多 Pass、反馈、模拟、音频与交互

学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

## 学习定位

### 要掌握的概念

- music FFT
- Sound pass
- iMouse
- keyboard texture
- interactive state
- timeline

### 练习目标

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #305 Input - Sound / Shadertoy 声音输入教学 shader | 已深读，可直接学习（reviewed_visual_and_code_audio_contract） | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契… | [doc](../../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md) |
| #602 Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 已深读，可直接学习（reviewed_visual_and_code） | 一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/ar… | [doc](../../../deep-generated/shaders/NddSzl-Synthwave_song_sound_.md) |
| #949 My First Shader Sound / 完整的 shader sound 示例 | 已深读，可直接学习（reviewed_visual_and_code_shader_sound） | 一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。 | [doc](../../../deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md) |
| #760 Music - Always With Me / Music - Always With Me 的价值在两个方向 | 已深读，可直接学习（reviewed_visual_and_code_sound_fanart_rights_sensitive） | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”… | [doc](../../../deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md) |
| #417 Techno Song (sound) / GPU techno song + 可视化界面 | 已深读，可直接学习（reviewed_visual_and_code_sound_limited） | 一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；… | [doc](../../../deep-generated/shaders/sls3WM-Techno_Song_sound_.md) |
| #766 The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 已深读，可直接学习（reviewed_visual_and_code_sanctuary_sound_texture） | 一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。 | [doc](../../../deep-generated/shaders/4ddfWX-The_Sanctuary.md) |
| #928 Cell / 受音乐频段驱动的有机细胞管线 shader | 已深读，可直接学习（reviewed_visual_and_code_cell_restricted_music） | Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞… | [doc](../../../deep-generated/shaders/Xdl3R4-Cell.md) |
| #129 sound - acid jam / Shadertoy Sound pass 的 acid tec... | 已深读，可直接学习（reviewed_visual_and_code） | 一个 Shadertoy Sound pass 的 acid techno 小合成器。Sound 端生成 303 风格低音线、909 倾向底鼓和帽声，并经过滤波、削波和重复混音；Image 端把它包装成带旋钮、发光 pad 和示波器的合成… | [doc](../../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) |

### 横向比较顺序

- 2D 形状函数、mask 与抗锯齿：6 个。先读 #760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#388 Hexagone / 音频反应的六角线网 shader、#501 I/O / 音频响应的抽象 I/O 可视化，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：5 个。先读 #949 My First Shader Sound / 完整的 shader sound 示例、#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 空间重复、镜像、折叠与分形距离估计：4 个。先读 #996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#405 4D Beats / 音频同步的 4D 网格发光 shader、#584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Shader 内应用、小游戏、GUI 与文字系统：3 个。先读 #417 Techno Song (sound) / GPU techno song + 可视化界面、#129 sound - acid jam / Shadertoy Sound pass 的 acid tec...、#884 Gameboy / 文字、UI 或交互游戏类 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 纹理、Cubemap、视频与外部媒体：2 个。先读 #305 Input - Sound / Shadertoy 声音输入教学 shader、#123 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #319 pixelScreen / LED 屏幕音频可视化与 bloom 管线 | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone… | [doc](../../../deep-generated/shaders/XdG3Wc-pixelScreen.md) |
| #996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 生成记录，待确认深度（reviewed_code_musicstream_missing_media） | Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳… | [doc](../../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md) |
| #884 Gameboy / 文字、UI 或交互游戏类 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Gameboy 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 audio / sound reactive、texture / media sampling。它还会采样 … | [doc](../../../deep-generated/shaders/XdlGzr-Gameboy_.md) |
| #993 Fractal Audio 01 / 分形结构或迭代形体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Fractal Audio 01 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、audio / sound reactive、te… | [doc](../../../deep-generated/shaders/llB3W1-Fractal_Audio_01.md) |
| #973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Audio Eclipse 是一个Audio Eclipse 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 texture / media sampling。它还会采样 music 等外部输入资源… | [doc](../../../deep-generated/shaders/MdsXWM-Audio_Eclipse.md) |

本章学习目标：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

## 本章技术分布

- Shader 数量：28
- 难度范围：1-5
- 角色结构：核心 12，参考 6，案例 5，进阶 3，教程 2
- 预览能力：完整可预览 20，媒体缺失 8
- 整理质量：已深读 23，结构化草稿 3，其他生成/未知 2

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/音视频与输入/音乐 FFT | 28 |
| 技术实现/运行能力/依赖音频 | 26 |
| 技术实现/运行能力/依赖外部媒体 | 22 |
| 技术实现/运行能力/可完整预览 | 20 |
| 技术实现/几何生成/SDF_Raymarching | 17 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 13 |
| 技术实现/音视频与输入/纹理采样 | 13 |
| 技术实现/后处理/Bloom_Glow | 10 |
| 技术实现/程序信号/Hash_随机 | 9 |
| 技术实现/渲染与材质/体积渲染 | 9 |
| 技术实现/几何生成/曲线_线段距离 | 8 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 8 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D 形状函数、mask 与抗锯齿（6）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/音视频与输入/音乐 FFT、技术实现/运行能力/依赖音频、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #760 Music - Always With Me / Music - Always With Me 的价值在两个方向 | 5 | 参考 | 静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。；每条 path 先做 bounding box 剔除，… |
| #388 Hexagone / 音频反应的六角线网 shader | 3 | 核心 | HexCoords 是六角图案的核心，可复用于蜂窝 UI、地板网格和节奏视觉。；XOR/差集式距离组合能让简单 primitive 产生复杂线框。；音频输入不要直接绑定全部结构，… |
| #501 I/O / 音频响应的抽象 I/O 可视化 | 2 | 核心 | 音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。；floor(tickTime) 做随机种子、fract(tickTime) 做运动相位，是粒子循环复用的简洁写法。；用… |
| #569 Waves Remix / 音频响应版发光波形 shader | 2 | 核心 | 音频频谱相邻采样做平均，可减少单频点跳变。；用 i^2*20 给多条线分配不同频段，能让每条 wave 有独立响应。；traveling pulse 可以只改亮线强度，不必改变几… |
| #30 The Universe Within / 音乐响应的抽象网络飞行 shader | 3 | 核心 | cell hash 生成稳定点位，比真实粒子系统更便宜。；只连接 3x3 邻域就能产生复杂网络感。；多层 scale/fade 可以模拟深度飞行，不需要 3D raymarch。… |
| #973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果 | 1 | 案例 | 把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现… |

### SDF 基元、布尔组合与 Raymarching（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/音视频与输入/音乐 FFT、技术实现/运行能力/依赖音频、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #949 My First Shader Sound / 完整的 shader sound 示例 | 4 | 教程 | 声音与视觉可共享 bpm 和 phase，不需要外部音频输入就能同步节奏。；mainSound 可以按乐器函数拆分，再用小型宏系统编排段落和循环。；简单的噪声 + ADSR + … |
| #928 Cell / 受音乐频段驱动的有机细胞管线 shader | 4 | 核心 | 把音频 FFT 映射到多段 SDF 半径，可以让有机结构随频段呼吸。；重复空间 + 噪声折线段适合构建细胞、血管、根须等有机网络。；sdSegment() 返回线段距离和参数，可… |
| #806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化 | 4 | 核心 | 音乐纹理可以按 x=freq/256, y=0.25 读取频谱 bin，用不同频段驱动不同物体。；用窄 box SDF 叠加沿 z 的三角函数偏移，可以快速生成发光曲线/ribb… |
| #212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader | 4 | 核心 | 隧道中心线可用 TunnelCenter(z) 单独控制，再在局部坐标里求管壁距离。；FFT 能直接调制半径、粗糙度或发光强度，形成音乐响应。；背景和隧道材质共享反射方向，可增强… |
| #440 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader | 4 | 核心 | 隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。；双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。；Over-rel… |

### 空间重复、镜像、折叠与分形距离估计（4）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch | 4 | 核心 | 音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度。；时间分段随机插值能让每个节拍段有不同旋转性格。；gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边… |
| #405 4D Beats / 音频同步的 4D 网格发光 shader | 4 | 进阶 | 音频 shader 文档要记录 BPM、音频初始化和静态截图限制。；反演折叠 p *= c/dot(p,p) 能快速制造高维/万花筒式网格。；beat 时间可用整数拍加小数拍缓动… |
| #584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader | 4 | 案例 | VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。；命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。；在 march 中累积… |
| #993 Fractal Audio 01 / 分形结构或迭代形体效果 | 2 | 案例 | 把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现… |

### Shader 内应用、小游戏、GUI 与文字系统（3）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/音视频与输入/音乐 FFT、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖音频。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #417 Techno Song (sound) / GPU techno song + 可视化界面 | 5 | 参考 | 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。；mainSound -> fullSong -> sectio… |
| #129 sound - acid jam / Shadertoy Sound pass 的 acid tec... | 4 | 核心 | Sound pass 可以把音乐结构、节拍器、合成器和鼓机全部写在 GLSL 里。；量化音高、硬削波和简化滤波足以做出酸性 bassline 的辨识度。；Image pass 可… |
| #884 Gameboy / 文字、UI 或交互游戏类 shader | 2 | 案例 | 把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现… |

### 纹理、Cubemap、视频与外部媒体（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/音乐 FFT、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #305 Input - Sound / Shadertoy 声音输入教学 shader | 1 | 教程 | 声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。；texelFetch 比普通 texture 更适合读取这种离散输入数据。；FFT 频谱适合做能量驱动，w… |
| #123 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成... | 5 | 进阶 | 音频/FFT 纹理可以作为低带宽数据通道，不只用于音乐可视化。；对压缩音频中的数据，phase 有时比 amplitude 更适合承载离散编码。；真实平台链路不稳定时，pilot… |

### 大型场景组织、材质 ID、模块化与镜头（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #766 The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 5 | 参考 | scene() 返回 material id，可在单次 SDF 命中后区分建筑和悬浮物。；Triplanar 纹理加微分法线扰动，能让简单 SDF 墙面获得石材细节。；Sound… |
| #480 Abandoned base / 带程序化音频的废弃基地走廊 | 5 | 参考 | 走廊类场景适合用 mod(z, sectorLength) 做局部重复，再用 sector hash 控制差异。；主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。… |

## 案例详解

### #305 Input - Sound / Shadertoy 声音输入教学 shader

- 原站：https://www.shadertoy.com/view/Xds3Rr
- 深读：[doc](../../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：1 / 教程，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_contract）
- 技术标签：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、曲线_线段距离、音乐 FFT、纹理采样、依赖音频、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、texelFetch 离散采样和最小音频可视化结构。

**做法拆解**

这是极小的单 Image pass。Shadertoy 把声音上传成 512x2 纹理，代码把屏幕横坐标映射为 tx = int(uv.x * 512.0)，然后用 texelFetch 精确读取离散 texel。 - texelFetch(iChannel0, ivec2(tx, 0), 0).x 读取第一行 FFT 频谱。源码注释说明 48kHz/4 被压进 512 个 texel，约每个 texel 23Hz。 - texelFetch(iChannel0, ivec2(tx, 1), 0).x 读取第二行 waveform，单个 texel 是一个 mono sample。 - 频谱值转成 vec3(fft, 4.0*fft*(1.0-fft), 1.0-fft) * fft，形成随能量增强的红绿蓝柱带。 - waveform 用 1.0 - smoothstep(0.0, 0.15, abs(wave - uv.y)) 叠加到颜色上，因此白色曲线就是“当前 x 对应的时域采样值”。 这段代码的关键不是视觉复杂度，而是说明音频输入不是普通贴图。row 0 和 row 1 语义不同，坐标应按离散索引读；如果用平滑采样读取，会把相邻频段/采样混在一起，教学意义会变差。

**独特亮点**

声音输入要按固定纹理布局理解：row 0 是频谱，row 1 是波形。；texelFetch 比普通 texture 更适合读取这种离散输入数据。；FFT 频谱适合做能量驱动，waveform 适合做示波器式曲线，两者不要混成一个含义。；本地 viewer 如果没有接入 music texture，可以先用合成正弦/扫频填充 512x2 纹理来验证 shader 逻辑。；这种样本应归到 input/API tutorial，而不是归为普通音乐视觉作品。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果、#884 Gameboy / 文字、UI 或交互游戏类 shader、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#388 Hexagone / 音频反应的六角线网 shader

**边界与注意**

- 本地渲染缺少真实 music texture 时只能验证代码结构，无法验证真实频段响应。
- 它没有做频段聚合、峰值保持、时间平滑或 beat detection，不能代表完整音频可视化设计。
- 原始样本是 API 教学，视觉构图非常直接；复用到作品时需要另外设计节奏、调色和空间层次。

### #602 Synthwave song (sound) / 完整 GPU synthwave 音画 demo

- 原站：https://www.shadertoy.com/view/NddSzl
- 深读：[doc](../../../deep-generated/shaders/NddSzl-Synthwave_song_sound_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：复刻、致敬、完整 demo 与工程案例、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期、音乐 FFT、Sound Pass 合成声音、CRT_Glitch_扫描线、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

**做法拆解**

这个 shader 的重点在 Common/Sound。Sound pass 只提示逻辑在 Common，真正的 mainSound 也写在 Common 末尾。Common 先定义 MIDI 音高换算、节拍 bpm=100、噪声、colored noise、包络、portamento 相位积分和低通 saw。后面按乐器拆分：kick、snare、hihat、tomDrum、clap、bassStab、analogBrass、fmLead、shepardRiser、crashCymbal 等。 编曲层通过 pentatonicArp、bassLine、brassPad、fmLeadPhrase 等函数生成旋律和和声，再由 introSequence、chorusPattern、bootUp、fullSong 组织成完整结构。mainSound 先播放 4 秒 boot-up/glitch，再进入 intro，48 拍后叠加 chorus。 Image pass 是音乐可视化式的 synthwave 画面。sceneOne 画地面网格、太阳、halo 和随 kick/snare/arp 变化的点光；47 拍附近有白闪转场；48 拍后切到 sceneTwo，画落日、天空网格、远处 skyline、像素化跑车和随 bass 节奏移动的光杆。最后用指数 tonemap 和 gamma 输出。

**独特亮点**

复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。；phasePortamento 用频率积分而不是直接插值相位，可避免滑音不连续。；图像可复用同一 beatdur 和 score time，让视觉事件准确卡音乐结构。；用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#863 3D Audio Visualizer / 火焰、能量或发光体效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#616 Homecomputer / SoundCloud 音乐可视化 shader

**边界与注意**

- 音频函数较多，移植成本主要在维护 pattern 常量和时间结构。
- Image pass 是搭配这首歌写的，单独复用视觉时节拍依赖要拆出来。
- Sound pass 没有额外文件，工具链需要支持 Common 中定义 mainSound。

### #949 My First Shader Sound / 完整的 shader sound 示例

- 原站：https://www.shadertoy.com/view/MtGSWc
- 深读：[doc](../../../deep-generated/shaders/MtGSWc-My_First_Shader_Sound.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_shader_sound）
- 技术标签：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。

**做法拆解**

这个 shader 有 Image 和 Sound 两个 pass，二者都没有外部输入。Image pass 是普通 SDF/raymarch 视觉：phase = iTime * bpm / 60 * 2pi，map(p) 用 repXZ 重复空间并用 fHex 生成两组错位 hex 柱/小块，尺寸 bs 随 sin(phase*.5-length(p)*.2) 呼吸变化。trace 做最多 60 步 raymarch，lighting 用环境光、方向光、soft shadow、GI 和 AO 着色，主函数还做简单三点镜头模糊。 Sound pass 里 mainSound(samp, t) 直接合成 stereo 音频，不是读取外部音乐。基础函数包括噪声、软削波 sine/saw、MIDI note 到频率 n2f、ADSR 和指数衰减。bd、hh、sn、rev、cym、bs、sq、pd 分别生成 kick、hi-hat、snare、reverse noise、cymbal、bass、square lead 和 pad/chord。宏 S、LOOP 负责 song arrangement：20 小节后进入 8 小节循环。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | 0:XsfGRr |

**独特亮点**

声音与视觉可共享 bpm 和 phase，不需要外部音频输入就能同步节奏。；mainSound 可以按乐器函数拆分，再用小型宏系统编排段落和循环。；简单的噪声 + ADSR + note-to-frequency 已足够构建基本电子乐结构。；Image pass 的 gi 近似用法适合短代码 SDF 场景快速增加接触阴影和色彩回弹。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#766 The Sanctuary / “氛围音乐驱动视觉”的代表样本、#480 Abandoned base / 带程序化音频的废弃基地走廊、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#928 Cell / 受音乐频段驱动的有机细胞管线 shader

**边界与注意**

- 声音是程序合成，听感需要本地播放器/浏览器权限实际验证；本轮只完成源码初析。
- Sound pass 没有和 Image pass 直接互采样，二者同步主要靠相同 BPM 和时间。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #760 Music - Always With Me / Music - Always With Me 的价值在两个方向

- 原站：https://www.shadertoy.com/view/t3cfWf
- 深读：[doc](../../../deep-generated/shaders/t3cfWf-Music_-_Always_With_Me.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sound_fanart_rights_sensitive）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、抗锯齿
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。

**做法拆解**

代码结构为 Image + Sound，复杂度为 high。Image pass 渲染压缩在整型数组中的矢量图；Sound pass 解码乐谱并用物理近似钢琴模型合成双声道声音。 主要技术归类为：procedural vector image、Bezier SDF antialiasing、winding fill、encoded SVG-like paths、procedural piano synthesis、encoded MIDI score、sound pass、fan-art rights-sensitive。 - GLSL 行数：588 - GLSL 字节数：57420 - 主要函数名：bezier, evalBezier, fm, getNode, line, mainImage, mainSound, note2freq, piano, play, rgb, sig - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | - | 核心链路： - I…

**独特亮点**

静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。；每条 path 先做 bounding box 剔除，可以避免对所有 Bezier 都计算距离。；SDF 距离 + winding fill 适合在 fragment shader 中做干净的线稿/扁平色块抗锯齿。；乐谱可用 delta/sustain/note 的紧凑整数格式存储，在 Sound pass 中按时间流式解码。；程序钢琴可从谐波、非谐性、阻尼、弦组 detune 和 hammer transient 近似，而不是只用单个 sine。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#501 I/O / 音频响应的抽象 I/O 可视化、#884 Gameboy / 文字、UI 或交互游戏类 shader、#129 sound - acid jam / Shadertoy Sound pass 的 acid tec...、#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线

**边界与注意**

- 画面和音乐都来自明确的电影/歌曲 fan-art 语境；知识库中只作为本地学习材料和机制分析，不作为可复用素材或训练语料。
- Image pass 的 path data 是针对这张图手工生成的，换图需要重新矢量化和编码。
- Sound pass 虽然纯程序生成，但乐谱来源和旋律本身需要单独考虑版权。

### #417 Techno Song (sound) / GPU techno song + 可视化界面

- 原站：https://www.shadertoy.com/view/sls3WM
- 深读：[doc](../../../deep-generated/shaders/sls3WM-Techno_Song_sound_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sound_limited）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、复刻、致敬、完整 demo 与工程案例、音乐 FFT、Sound Pass 合成声音、视频输入、依赖音频、可完整预览
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。

**做法拆解**

Common 是主体，约 735 行，定义了完整电子乐结构：kick1、snare1/2、hat1/2、bass1、arp1、leadchorus、fullVerse、fullChorus、fullDrop1、fullSong 等。mainSound 直接返回 fullSong(time)，sound.glsl 只是薄包装。 Image pass 负责可视化：turningDisk、turntableArm、waveform、onBox、onRing、borromeanRings 画出唱盘、唱臂、pad 和波形；kickin 等时间变量让界面随节奏改变颜色和亮度。

**独特亮点**

声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。；mainSound -> fullSong -> section 是比直接堆波形更可维护的组织方式。；可视化界面可以共享 song timing，让画面和声音保持语义同步。；文档中要区分 visual verification 与 audio verification。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#602 Synthwave song (sound) / 完整 GPU synthwave 音画 demo、#129 sound - acid jam / Shadertoy Sound pass 的 acid tec...、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#501 I/O / 音频响应的抽象 I/O 可视化

**边界与注意**

- 这份深读没有做完整听感评估，sound 质量主要基于代码结构判断。
- 936 行音频/视觉混合代码，单篇文档无法覆盖所有乐器细节。
- 转场和编曲参数需要实际播放才能评估。

### #766 The Sanctuary / “氛围音乐驱动视觉”的代表样本

- 原站：https://www.shadertoy.com/view/4ddfWX
- 深读：[doc](../../../deep-generated/shaders/4ddfWX-The_Sanctuary.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sanctuary_sound_texture）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样、Hash_随机
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。

**做法拆解**

这是 Image + Sound 双 pass。Image pass 的 iChannel0 是石材/噪声纹理：_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg。scene(p, details) 返回 vec2(distance, material)，用墙面、地板、横梁、圆形洞口和随时间轻微摆动的球体组合出圣所空间。 normal() 用差分求法线，trip() 是 triplanar 纹理投影，按法线方向混合 pos.yz、pos.xz、pos.xy 三个投影。命中后根据 material 区分建筑和球体，二者都用纹理差分扰动法线。最终用两盏灯叠加漫反射、specular、环境遮蔽和中心强光，再加 20 个小光点做空间尘埃/粒子。 Sound pass 是完整的 shader music。inst0() 是 FM bell，inst2() 是由多个 voc() 组成的 vowel choir，inst4() 是带噪声扰动的 squarewave-ish 乐器。penta() 把随机音符映射到五声音阶，choir() 叠加两个八度和泛音，snare() 做带假混响尾巴的鼓，echo() 用 tempo-synced 多 tap delay 生成空间感。mainSound() 将 echo、choir、snare 和立体声矩阵混合成最终声音。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Im…

**独特亮点**

scene() 返回 material id，可在单次 SDF 命中后区分建筑和悬浮物。；Triplanar 纹理加微分法线扰动，能让简单 SDF 墙面获得石材细节。；Sound shader 可以先写乐器函数，再用音阶映射和 delay 组织完整氛围曲。；视觉里的漂浮粒子和中心强光能把小型室内 SDF 做出空间深度。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#480 Abandoned base / 带程序化音频的废弃基地走廊、#949 My First Shader Sound / 完整的 shader sound 示例、#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- Image pass 的 raymarch 是固定 60 步，没有明显的远裁剪和 miss 分支保护，复杂视角下成本和稳定性一般。
- 纹理只提供表面细节，不包含真实法线贴图或 PBR 材质。
- 音乐结构较完整，但本地实际听感仍依赖浏览器 WebAudio 启动、buffer 生成时间和用户播放授权。

### #928 Cell / 受音乐频段驱动的有机细胞管线 shader

- 原站：https://www.shadertoy.com/view/Xdl3R4
- 深读：[doc](../../../deep-generated/shaders/Xdl3R4-Cell.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cell_restricted_music）
- 技术标签：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、曲线_线段距离、SDF_Raymarching、Cubemap、音乐 FFT
- Pass/Input：pass image 1；input texture 2，cubemap 1，music 1；预览 完整可预览

**为什么读它**

Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。

**做法拆解**

这是单 Image pass，输入包括 mp3 music、cubemap、噪声纹理和材质纹理。freqs[16] 在 mainImage() 中从 iChannel0 的 FFT/waveform 纹理采样，每个频段经过 pow(...,3.0) 压缩后写入全局数组，随后驱动细胞管半径。 map(pos) 是几何核心。空间先被重复到局部 cell：qpos = mod(1000.0 + pos + 1.0, 2.0) - 1.0，再用 snoise3() 生成 16 段伪随机折线。每一段通过 sdSegment(op, p, qpos) 计算到线段的距离，线段半径由相邻频段 freqs[i] 混合得到。最终距离还叠加高频 sin(50*x)*sin(50*y)*sin(50*z) displacement 和沿线段参数 mint 的动画波纹。 raycast() 最多 128 步 sphere tracing。命中后，calcNormal() 求法线，doBumpMap() 用纹理 fbm 沿法线加细小 bump，calcAO() 做随机方向 AO，calcSSS() 从内部沿视线推进估算厚度。render() 把棕橙色材质、SSS、AO、cubemap 反射和雾化合成，最终用非线性 pow(col, vec3(0.6,0.9,1.0)) 调色。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3: texture e6e5...46c.jpg<br>0:…

**独特亮点**

把音频 FFT 映射到多段 SDF 半径，可以让有机结构随频段呼吸。；重复空间 + 噪声折线段适合构建细胞、血管、根须等有机网络。；sdSegment() 返回线段距离和参数，可同时服务几何半径和沿线调色。；bump、AO、SSS 和 cubemap 反射叠加后，简单管线也能有厚度和湿润感。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#480 Abandoned base / 带程序化音频的废弃基地走廊、#766 The Sanctuary / “氛围音乐驱动视觉”的代表样本、#863 3D Audio Visualizer / 火焰、能量或发光体效果

**边界与注意**

- 版权声明严格，只适合做学习索引和链接式参考，不适合直接复制、再分发或训练用途。
- 强依赖 music FFT；没有音频纹理时，管径反应会失去主要动态。
- 代码为单 pass，几何、音频、材质和相机耦合在一起，拆复用需要谨慎。

### #129 sound - acid jam / Shadertoy Sound pass 的 acid tec...

- 原站：https://www.shadertoy.com/view/ldfSW2
- 深读：[doc](../../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿、曲线_线段距离、音乐 FFT、Sound Pass 合成声音、依赖音频、可完整预览
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Shadertoy Sound pass 的 acid techno 小合成器。Sound 端生成 303 风格低音线、909 倾向底鼓和帽声，并经过滤波、削波和重复混音；Image 端把它包装成带旋钮、发光 pad 和示波器的合成器面板。

**做法拆解**

这个 shader 有 Image pass 和 Sound pass。Image pass 用 button、knob、circuit、pixel 等函数绘制合成器控制面板，按节拍点亮按钮，并把当前声音波形/状态画成小屏幕上的点阵曲线。 Sound pass 是主体。它实现了 TB-303/acid bassline 风格的合成：ntof 做音高到频率，synth 产生带滑音/量化/滤波/包络的酸性低音；kick 做 909 风格底鼓，hat 做高频帽声；dist、quan、_filter 等函数负责硬削波、量化和滤波质感。mainSound 按时间步进把 bass、kick、hat 和 delay/echo 式重复混合成完整 loop。

**独特亮点**

Sound pass 可以把音乐结构、节拍器、合成器和鼓机全部写在 GLSL 里。；量化音高、硬削波和简化滤波足以做出酸性 bassline 的辨识度。；Image pass 可视化声音状态，不需要真正读取音频纹理也能和节拍同步。；用 UI 面板承载音频 shader，能让纯声音 demo 更容易被浏览者理解。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#501 I/O / 音频响应的抽象 I/O 可视化、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#884 Gameboy / 文字、UI 或交互游戏类 shader、#388 Hexagone / 音频反应的六角线网 shader

**边界与注意**

- 本地截图只能验证视觉面板，无法在静态报告里证明声音混音质量。
- 音序、音色和 UI 都写死在代码里，不是通用 DAW 或可编辑合成器。
- 如果后续用于技能库，应单独把 Sound pass 分到“GLSL 音频合成/节拍器/鼓机”类别。

### #319 pixelScreen / LED 屏幕音频可视化与 bloom 管线

- 原站：https://www.shadertoy.com/view/XdG3Wc
- 深读：[doc](../../../deep-generated/shaders/XdG3Wc-pixelScreen.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、曲线_线段距离、音乐 FFT、纹理采样、Bloom_Glow、色散_RGB Shift
- Pass/Input：pass buffer 4，image 1；input buffer 8，music 1，texture 1；预览 完整可预览

**为什么读它**

一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是多 buffer 音频可视化。Buffer A 负责音频 filtering/shaping、帧率计算和 LED 屏 mask。它读取 music texture，把音频能量映射到 Hilbert curve 上，再扭曲 UV 做假 3D 屏幕、侧屏反射、单像素 vignette 和边缘遮罩，并把结果写入反馈 buffer。Buffer B/C/D 是三级 4x reduction，用来做 bloom 和横向 anamorphic flare。 Image pass 做最终合成：读取 Buffer A 的 base/offset 颜色做色差和 fringing，叠加 base noise、三级 bloom、横向 flare、色彩和 tone mapping，并绘制 AND'16 bitmap logo。它应该归为“音频驱动 LED 屏/后处理管线”，不是普通静态图案。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

Hilbert curve 可把一维音频频谱铺到二维 LED 屏，保留局部连续性。；多级 4x reduction 是在 Shadertoy 里做 bloom/flare 的经典做法。；音频可视化条目必须记录输入限制，不能用黑屏截图否定源码价值。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#616 Homecomputer / SoundCloud 音乐可视化 shader、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#123 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...

**边界与注意**

- 本地渲染缺少有效 music 输入或反馈初始化，截图受限。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/曲线_线段距离、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #616 Homecomputer / SoundCloud 音乐可视化 shader

- 原站：https://www.shadertoy.com/view/XdVGWt
- 深读：[doc](../../../deep-generated/shaders/XdVGWt-Homecomputer.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_input_cc_by_nc_sa_3）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、Bloom、景深、运动模糊、色调映射与风格化后期、音乐 FFT、纹理采样、CRT_Glitch_扫描线、Hash_随机、体积渲染
- Pass/Input：pass buffer 3，image 1；input buffer 7，musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

**做法拆解**

共有三个 buffer 和一个 Image pass。Buffer C 是音频预处理层，从 musicstream 纹理读取 FFT 和 waveform，输出 x=fft、y=waveform、z=filtered waveform、w=filtered fft sum，用上一帧数据做低通滤波，让后续粒子运动不会过于抖动。 Buffer A 管理粒子状态。前 30 行像素存 velocity，其余行存 position，update 根据粒子 id 生成 hypotrochoid 式轨迹，再把音频滤波值和 hash 扰动混入速度。初始化阶段写入固定初始状态，之后每 300 帧重置位置，避免反馈无限飘远。 Buffer B 负责渲染粒子和拖尾。它读取 Buffer A 的 100 个粒子位置/速度，每帧对每个粒子做 9 个子步采样，让高速运动也能留下连续轨迹。然后把新粒子亮度和上一帧 Buffer B 以 0.91 的比例混合，并用音频值偏移采样坐标，形成晃动、拖影和周期性反色。 Image pass 很薄，只读取 Buffer B，叠加横纵 scanline 和暗角，输出复古屏幕观感。

**独特亮点**

音频不要直接驱动画面，先在 buffer 中做低通或频段求和，视觉会稳定很多。；可以把 buffer 的不同行当作结构化状态表，例如前几行存速度，其余行存位置。；对高速粒子每帧做多个子步绘制，比单点绘制更容易得到连续拖尾。；用上一帧颜色高比例混合可以快速得到持续残影。；最终屏幕感可以用 scanline、暗角和周期性反色集中在 Image pass 处理。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#123 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

**边界与注意**

- 原始 SoundCloud 音频没有本地镜像时只能使用 synthetic FFT fallback，不能还原 Dubmood remix 的真实频谱响应。
- 粒子状态使用低分辨率 buffer 坐标编码，可扩展性有限。
- 画面依赖反馈积累，刚启动或重置后需要一小段时间进入稳定状态。

### #480 Abandoned base / 带程序化音频的废弃基地走廊

- 原站：https://www.shadertoy.com/view/XsSSRW
- 深读：[doc](../../../deep-generated/shaders/XsSSRW-Abandoned_base.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、鼠标、音乐 FFT、Sound Pass 合成声音
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。

**做法拆解**

Image pass 加 Sound pass。Image 中 xoffset(z) 让走廊中心随 z 缓慢左右摆动，getSectorId 每 12 个单位划分一个随机 sector。map 把空间折回当前 sector，组合倾斜盒壳、内盒差集、平行管道、水面、滴水波纹、可选天花圆柱缺口和旋转十字结构。mapMaterial 用同一几何返回材质 id。 intersect 先做 128 步主 raymarch，命中后计算法线并发射一次反射光线，最多 64 步。shade 根据 sector hash 选择灯位置和颜色，用三向纹理、bump、AO、soft shadow、距离雾和水面反射系数组织材质。Sound pass 复用 sector 概念，合成 lamp buzz、ceiling wind 和 step/drop 类脉冲，并按 z 位置混合前后几个 sector 的声音。

**独特亮点**

走廊类场景适合用 mod(z, sectorLength) 做局部重复，再用 sector hash 控制差异。；主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。；视觉 sector 和声音 sector 共用 id，可以让程序化音频跟空间结构同步。；黑边构图、固定前进相机和雾能强化“短片镜头”感。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#766 The Sanctuary / “氛围音乐驱动视觉”的代表样本、#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#949 My First Shader Sound / 完整的 shader sound 示例、#863 3D Audio Visualizer / 火焰、能量或发光体效果

**边界与注意**

- 反射只追一次，水面多次反射和折射被简化。
- 固定镜头和黑边构图很强，交互自由视角下可能暴露重复结构。
- Sound pass 与画面参数耦合，单独复用画面时需要清理音频逻辑。

### #806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

- 原站：https://www.shadertoy.com/view/lds3zr
- 深读：[doc](../../../deep-generated/shaders/lds3zr-Ribbons.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_music_ribbons）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、SDF_Raymarching、音乐 FFT、抗锯齿、Bloom_Glow、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1，music 1；预览 完整可预览

**为什么读它**

一个音乐 FFT 驱动的 SDF ribbon 可视化。核心在 Buffer A：音乐频段决定 ribbon 发光和相机微动；最终 Image pass 只负责 FXAA 后处理。

**做法拆解**

这是 Buffer A + Image 的两段式 shader。Buffer A 是主体渲染 pass，输入为本地 mp3 的 music 纹理。ribbon1..4() 用 box SDF 描述四条沿 z 方向延伸、中心随 sin/cos 摆动的细长 ribbon；scene() 取地面和四条 ribbon 的最小距离。 mainImage() 在 Buffer A 中采样音乐频谱：低频 20/256 和 50/256 混成 bass，中频还读取 32.4/256、64.8/256、80/256。这些值分别控制相机高度和四条 ribbon 的发光强度。Raymarche() 做 64 步 SDF 前进，getN() 算法线，AO() 做简易环境遮蔽。 Image pass 不改变内容，只对 Buffer A 做 FXAA。它来自 reinder/FXAA 示例，读取周围像素亮度后选择抗锯齿后的颜色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | 0:music mirrored mp3 | 0:4dXGR8 |

**独特亮点**

音乐纹理可以按 x=freq/256, y=0.25 读取频谱 bin，用不同频段驱动不同物体。；用窄 box SDF 叠加沿 z 的三角函数偏移，可以快速生成发光曲线/ribbon。；发光强度使用 1/(distance*k+bias) 形式，能让细线产生类似 bloom 的亮边。；把昂贵的主体渲染放在 Buffer A，再由 Image pass 做 FXAA，是可复用的后处理结构。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#863 3D Audio Visualizer / 火焰、能量或发光体效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader

**边界与注意**

- 视觉效果依赖本地 mp3 和 WebAudio analyser；如果音乐纹理回退为 synthetic FFT，节奏会和原作不同。
- Raymarche() 的 step 参数没有实际使用，循环步数固定为 64。
- 只有频谱驱动，没有节拍检测或长期音频状态记忆。

### #863 3D Audio Visualizer / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/dtl3Dr
- 深读：[doc](../../../deep-generated/shaders/dtl3Dr-3D_Audio_Visualizer.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、音乐 FFT、视频输入、Bloom_Glow
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

3D Audio Visualizer 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、temporal feedback / accumulation。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：81 - GLSL 字节数：2674 - 主要函数名：getPitch, getVol, hash13, logisticAmp, mainImage, sdBox - bufferReads: 1 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/blazerjacket/blazerjac…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化、#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#480 Abandoned base / 带程序化音频的废弃基地走廊

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg

### #996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch

- 原站：https://www.shadertoy.com/view/md2GDD
- 深读：[doc](../../../deep-generated/shaders/md2GDD-Inercia_Royaliptic.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 92
- 整理质量：生成记录，待确认深度（reviewed_code_musicstream_missing_media）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、音乐 FFT、纹理采样、Bloom_Glow
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Inercia Royaliptic 是一个依赖外部 musicstream 的抽象音频反应 raymarch。它采样 FFT 控制折叠几何和圆环，map() 通过 12 次 kaleido/abs 折叠与 gyroid fbm 生成弹跳结构，并用 jitter、glitch blur 和随机时间段制造现场感。本地缺少可直接解码音源时，只能按缺媒体或合成 FFT 近似预览。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是单 Image pass，输入 iChannel0 是 musicstream。源码直接把 texture(iChannel0, vec2(0.)).r 当作低频 FFT，经过 pow(fft,.8) 后影响形体参数和圆环显示。它还按 abs(atan(uv.y, uv.x)) 采样不同频段得到 fft2，用于画面中央的音频圆线。 map(p) 是几何核心。它用 gyroid() 和三层 fbm() 产生表面微细节，再在 12 次循环里对 p.xz、p.yz 做旋转和 abs 折叠。每轮把 p.x = abs(p.x)-r*a，再取 length(p)-.1*a 作为形体距离，并用 material 记录命中的折叠层级。rnd 由时间分段随机插值，给每段动画不同旋转偏移。 主函数包含 jitter、边缘 blur 和 glitch blur。raymarch 最多 100 步，行进时还会根据随机数和距离轻微扰动 ray，形成颗粒化/拖影。命中后用法线、反射和 material 的奇偶调色，背景则有中心 glow 和音频圆环。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: musicstream https://soundcloud.com/diffty/... | 0: 4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“媒体缺失”补截图判断。

**独特亮点**

音频 FFT 可同时驱动几何尺度、屏幕圆环和 glitch 强度。；时间分段随机插值能让每个节拍段有不同旋转性格。；gyroid fbm 适合给抽象 SDF 表面增加碎粒和噪声边缘。；raymarch 中轻微 jitter 可以制造运动模糊/颗粒现场感。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#863 3D Audio Visualizer / 火焰、能量或发光体效果、#584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader、#418 Starleidoscope / 音乐驱动的星空万花筒、#405 4D Beats / 音频同步的 4D 网格发光 shader

**边界与注意**

- 依赖 SoundCloud musicstream，当前本地没有镜像音频文件，预览能力标为 missing-media。
- 如果使用 synthetic FFT fallback，只能验证大致音频反应结构，不能还原原曲节奏。
- 单 pass 抽象效果强，难以拆成可独立复用的物体或材质。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“媒体缺失”补截图判断。

### #50 Music - Pirates / 以程序音乐为核心的 shader

- 原站：https://www.shadertoy.com/view/ldXXDj
- 深读：[doc](../../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、音乐 FFT、Sound Pass 合成声音、纹理采样、fBM_多层噪声、反射_折射_Fresnel、依赖音频、可完整预览
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。

**做法拆解**

Image pass 只有 73 行，用 fbm 生成海面反射/天空/月亮，作为音乐可视背景。Sound pass 278 行，作者说明这是比 Mario shader 更紧凑的音乐编排策略，支持同一 channel 内 polyphony。 instrument(freq,time) 合成主音色；doChannel1、doChannel2 用宏 D(a) 累加时间片，把大量 note duration 压缩成紧凑序列。每个音符触发时把对应频率传给 instrument，再由 mainSound 以左右声道不同权重混合两个 channel。

**独特亮点**

Sound pass 可以用 duration 累加宏压缩长乐谱。；图像不必复杂，简单月夜海面足够承载音乐主题。；多 channel 通过左右声道不同权重混合，可以营造空间感。；用 fbm 月面/海面反射能快速做出“海盗/航海”氛围。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#480 Abandoned base / 带程序化音频的废弃基地走廊、#949 My First Shader Sound / 完整的 shader sound 示例、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#766 The Sanctuary / “氛围音乐驱动视觉”的代表样本

**边界与注意**

- 音符序列硬编码，可编辑性弱。
- 图像和音乐耦合较浅，视觉不随音符结构明显变化。
- 主要价值在音乐编码，不应只按“海面 shader”分类。

### #212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader

- 原站：https://www.shadertoy.com/view/XtdGR7
- 深读：[doc](../../../deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、星空、星云、行星与宇宙尺度、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、音乐 FFT、纹理采样、Bloom_Glow、Domain Warping
- Pass/Input：pass image 1；input texture 3，musicstream 1；预览 媒体缺失

**为什么读它**

一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。

**做法拆解**

TunnelCenter(z) 用正弦函数让隧道中心随 z 摆动，GetAngle 把角度、z、时间和 arm 数组合成旋转纹理坐标。Map 先减去 z_offset，再把坐标移动到隧道中心，读取音频 FFT，并用 Map5、sin(angle*ARMS) 和音频强度调制隧道半径，返回到管壁的距离。 渲染还包含行星/背景：IntersectPlanets、EarthHeight、BackgroundInner 和 Background 生成宇宙背景、星云、太阳和反射环境。LensFlare 加太阳辉光。主函数用 SPEED 推进 z offset，intro fade 逐步增加 shake 和缩放，因此画面像从静止进入高速隧道。

**独特亮点**

隧道中心线可用 TunnelCenter(z) 单独控制，再在局部坐标里求管壁距离。；FFT 能直接调制半径、粗糙度或发光强度，形成音乐响应。；背景和隧道材质共享反射方向，可增强太空玻璃感。；intro fade 能让强烈运动效果更自然进入。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#440 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader、#418 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 作品强依赖音频通道，本地静态截图无法表现节奏响应。
- 代码是 SH16B WIP，部分结构偏实验性。
- 隧道形态是固定公式，不是可编辑关卡或路径。

### #405 4D Beats / 音频同步的 4D 网格发光 shader

- 原站：https://www.shadertoy.com/view/tfK3Dy
- 深读：[doc](../../../deep-generated/shaders/tfK3Dy-4D_Beats.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、音乐 FFT、Bloom_Glow、分形_空间折叠、体积渲染、依赖音频
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。

**做法拆解**

单 Image pass，输入 mp3。源码注释说明 BPM 为 114，并且动画依赖 audio timestamp。mainImage 内用 beat 同步时间 floor(T)+sqrt(F) 调制旋转和速度，随后在一个 77 步循环中做类似 raymarch/体积累积。 核心距离结构把 3D 坐标反复做反演缩放 p*=k=9./dot(p,p)，再取 length(p.xz/yz/xy) 和 length(p)-.2 一类项，形成多维网格、球点和发光线框。颜色亮度随反演尺度和 beat fade 累积。

**独特亮点**

音频 shader 文档要记录 BPM、音频初始化和静态截图限制。；反演折叠 p *= c/dot(p,p) 能快速制造高维/万花筒式网格。；beat 时间可用整数拍加小数拍缓动，让运动既同步又有加速感。；多个距离项取 min 后累积 glow，适合构造抽象仪表和音乐可视化。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader、#418 Starleidoscope / 音乐驱动的星空万花筒、#863 3D Audio Visualizer / 火焰、能量或发光体效果

**边界与注意**

- 完整效果依赖音乐播放状态，静态自动截图只能代表某个时刻。
- 单文件短代码语义压缩强，后续拆解需要先重命名时间和距离变量。
- 权利标记为 CC0/creative commons，仍应保留来源。

### #440 ♫ Sailing Beyond - Hyper Tunnel / demoscene 风格的音乐隧道 shader

- 原站：https://www.shadertoy.com/view/4t2cR1
- 深读：[doc](../../../deep-generated/shaders/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、音乐 FFT、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

**做法拆解**

单 Image pass，输入 musicstream。noise_3 和 fbm 构成体积噪声，yC 用三角函数加噪声定义沿 y 轴的弯曲中心线。map 把坐标按 yC 偏移后，用两个反向无限圆柱 fCylinderInf 形成隧道壳，并叠加噪声半径扰动。 trace 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。mainImage 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 texelFetch(iChannel0, ivec2(...)) 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。

**独特亮点**

隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。；双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。；Over-relaxation marching 可减少步数，但需要 candidate error 兜底。；音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#928 Cell / 受音乐频段驱动的有机细胞管线 shader、#212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#480 Abandoned base / 带程序化音频的废弃基地走廊

**边界与注意**

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。

### #584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader

- 原站：https://www.shadertoy.com/view/WtscW4
- 深读：[doc](../../../deep-generated/shaders/WtscW4-_Party_Concert_Visuals_2020.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、音乐 FFT、Bloom_Glow、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。

**做法拆解**

单 Image pass，源码标注 CC0，并说明是 @party online 2020 concert visuals，约 1 小时写成。时间以 bpm=125 转成 beat time：bpt=iTime/60*bpm，随后 bp 用当前 beat 的 sin pulse 与线性 bpt 混合，形成音乐节奏驱动的时间变量 t。 scene(p) 是 SDF/反射场的核心。comp(p) 先对 p 做 asin(sin(p)*.9) 周期折叠，再 length(p)-1 得到重复球状结构。d1/d2/d3 是三个不同旋转偏移的 comp，经过 smin 组合。wrot(vec4) 做四维旋转/混合，doodad 是对 p4 绝对值、wrot 和 box 距离组合出的中心结构；lazors 是另一个周期折叠后 yz 平面中的激光管距离。 主循环最多 80 步 raymarch。命中后并不总是停下：若满足条纹/结构条件，会计算 normal 并把 ray 反射，atten 按入射角衰减，继续前进。这让场景有镜面隧道和多次反射的感觉。循环中还根据 lazors 和 doodad 距离累积 glo、dlglo，形成激光和中心物体 glow。 最终材质色按 d1/d2 的 sin 变化混合红蓝紫，laser 命中直接给高亮白色；再混入 fog、glow、反射颜色扰动和 sqrt/smoothstep 后处理。

**独特亮点**

VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。；命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。；在 march 中累积基于距离的 glow，可强化 laser/舞台灯效果。；asin(sin()) 周期折叠能快速产生重复光滑空间结构。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#405 4D Beats / 音频同步的 4D 网格发光 shader、#863 3D Audio Visualizer / 火焰、能量或发光体效果、#418 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 代码为演出快速写作，变量语义压缩，维护成本较高。
- 没有真实音频输入，只是按固定 BPM 自走。
- 高度依赖后处理压缩，局部容易过曝。

### #388 Hexagone / 音频反应的六角线网 shader

- 原站：https://www.shadertoy.com/view/wsl3WB
- 深读：[doc](../../../deep-generated/shaders/wsl3WB-Hexagone.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、鼠标、音乐 FFT、纹理采样、Bloom_Glow、体积渲染
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个音频反应的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过 XOR 组合多组邻近六角，再把音频和时间映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。

**做法拆解**

单 Image pass，输入 SoundCloud musicstream。HexCoords 把平面坐标转换到六角网格局部坐标和 cell id，GetSize 为每个 cell 生成随 seed 变化的尺寸，Hexagon 画六角距离，Xor 用形状组合得到线条交叠，Layer 生成一层六角结构。 mainImage 中对 uv 和鼠标矩阵做旋转、缩放和多层累加，texture(iChannel0, ...) 读取音频频谱/波形来改变节奏和亮度。截图中重复线网清晰，说明即使 musicstream 支持受限，默认采样也足以表现空间结构。

**独特亮点**

HexCoords 是六角图案的核心，可复用于蜂窝 UI、地板网格和节奏视觉。；XOR/差集式距离组合能让简单 primitive 产生复杂线框。；音频输入不要直接绑定全部结构，保留时间 fallback 可提升离线预览可用性。；多层缩放叠加比单层 tile 更容易形成纵深。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#418 Starleidoscope / 音乐驱动的星空万花筒、#501 I/O / 音频响应的抽象 I/O 可视化、#30 The Universe Within / 音乐响应的抽象网络飞行 shader

**边界与注意**

- 真实效果依赖 musicstream，本地截图不能代表完整音频节奏。
- 高频线条密集，压缩或缩放后容易摩尔纹。
- 部分标签风格偏迷幻，复用到产品 UI 时需要大幅降低亮度和闪烁。

### #418 Starleidoscope / 音乐驱动的星空万花筒

- 原站：https://www.shadertoy.com/view/ftt3R7
- 深读：[doc](../../../deep-generated/shaders/ftt3R7-Starleidoscope.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计、音乐 FFT、纹理采样、分形_空间折叠、Hash_随机、依赖音频、可完整预览
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。

**做法拆解**

单 Image pass，输入 music。Star 画带十字 flare 的星点，Hash21 给 cell 随机，StarLayer 在当前格子和邻域格子中放置随机星，按 size、flare 和音频采样调整色相。 mainImage 对 UV 做 kaleidoscope/镜像折叠、多次旋转，并叠加 5 个 star layer。texture(iChannel0, vec2(0.25,0.)) 读取音乐通道影响 hue shift，使星空随音频闪烁/变色。

**独特亮点**

Star + StarLayer + Hash21 是构建程序星空的基础三件套。；万花筒效果通常先做坐标折叠，再叠多层星点。；音频输入可只控制 hue/亮度，保持无音频时结构仍然可见。；多层 scale + fade 能让平面星点产生深度感。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#388 Hexagone / 音频反应的六角线网 shader、#30 The Universe Within / 音乐响应的抽象网络飞行 shader

**边界与注意**

- 截图只能验证视觉结构，不能验证音乐驱动的时间响应。
- 画面依赖高密度点状细节，压缩后容易损失星点层次。
- 作为教程派生条目，知识库应保留原始学习来源提示。

### #501 I/O / 音频响应的抽象 I/O 可视化

- 原站：https://www.shadertoy.com/view/XsfGDS
- 深读：[doc](../../../deep-generated/shaders/XsfGDS-I_O.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、音乐 FFT、Bloom_Glow、Hash_随机、依赖音频、可完整预览
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频响应的抽象 I/O 可视化。它用音乐频谱控制左右通道方块雨的亮度，用随机深度和时间 tick 生成不断下落的矩形块。

**做法拆解**

单 Image pass，iChannel0 是音乐输入。sampleMusic 取频谱纹理中 x=0.15 和 x=0.30 两个频段平均，得到 pulse。屏幕以 uv.x 分成左右两侧，左边基色偏红紫，右边偏蓝青；基础背景强度由 pulse*baseColor*(0.9-cos(uv.x*8)) 控制。 主循环生成 numBlocks=70 个下落块。每个块的深度 z=1-0.7*rand(i*1.4333) 同时控制速度、尺寸和亮度；tickTime=iTime*z*speed+i*1.23753 决定当前块所在生命周期，floor(tickTime) 用作随机种子，fract(tickTime) 控制 y 方向位置。box 是圆角矩形 SDF，外层 dust 做软光晕，SHOW_BLOCKS 下还叠加块体和边缘 shine。

**独特亮点**

音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。；floor(tickTime) 做随机种子、fract(tickTime) 做运动相位，是粒子循环复用的简洁写法。；用深度因子同时控制速度、大小和亮度，可以在 2D 中制造层次。；矩形 SDF 的 dust/block/shine 三层适合做简洁 UI 风可视化。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#30 The Universe Within / 音乐响应的抽象网络飞行 shader、#884 Gameboy / 文字、UI 或交互游戏类 shader、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#129 sound - acid jam / Shadertoy Sound pass 的 acid tec...

**边界与注意**

- 没有音乐或频谱输入时画面会暗很多。
- 方块轨迹不保存历史，视觉复杂度完全来自同一帧的 70 个实例。
- 左右分区依赖 sign(uv.x)，中心附近有手写避零修正。

### #569 Waves Remix / 音频响应版发光波形 shader

- 原站：https://www.shadertoy.com/view/4ljGD1
- 深读：[doc](../../../deep-generated/shaders/4ljGD1-Waves_Remix.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_input）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、音乐 FFT、纹理采样、色调映射、依赖音频、可完整预览
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音频响应版发光波形 shader。它保留 1/abs(Y) 亮线核心，用音频频谱和波形纹理扰动每条线的位置，再叠加沿 x 方向移动的脉冲和缓慢色彩循环。

**做法拆解**

单 Image pass，代码非常短，是对 bonniem 的 Waves 思路做音频改造。getAmp(frequency) 从 iChannel0 的音频频谱纹理读取指定频段，getWeight(f) 对相邻五个频点求平均，让每条 wave 对一段频率更稳定响应。 主循环 i=0..4 绘制五条波线。每次先用 uv.y += 0.2*sin(uv.x+i/7-iTime*0.6) 叠加相位不同的正弦扰动，再把音频项加到 Y：getWeight(i^2*20.0) * (texture(iChannel0, vec2(uvTrue.x,1)).x - 0.5)。这让不同 wave 对不同频段和波形行有不同位移。 亮线仍然使用 abs(lineIntensity/(150.0*Y)) 生成，Y 越接近 0 越亮。lineIntensity 由横向 mod(uvTrue.x+i/1.3+iTime,2) 得到，形成沿线移动的脉冲亮度。颜色三通道分别用不同时间频率的 sin/cos 调制，所以整条光带会缓慢变色。

**独特亮点**

音频频谱相邻采样做平均，可减少单频点跳变。；用 i^2*20 给多条线分配不同频段，能让每条 wave 有独立响应。；traveling pulse 可以只改亮线强度，不必改变几何位置。；极短 shader 也可通过音频输入形成明显动态层次。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#388 Hexagone / 音频反应的六角线网 shader

**边界与注意**

- 依赖 Shadertoy 音频通道；本地静态样本没有真实音乐语义。
- 高亮无 tonemapping，容易过曝。
- 与原版 Waves 一样，它是 2D 发光曲线，不模拟真实水波。

### #884 Gameboy / 文字、UI 或交互游戏类 shader

- 原站：https://www.shadertoy.com/view/XdlGzr
- 深读：[doc](../../../deep-generated/shaders/XdlGzr-Gameboy_.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：2 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、视频输入、Value_Perlin_Simplex 噪声、依赖音频
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

Gameboy 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 audio / sound reactive、texture / media sampling。它还会采样 music 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage、text 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：92 - GLSL 字节数：2703 - 主要函数名：mainImage, text - bufferReads: 0 - textureSamples: 2 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:music /media/a/a6a1cf7a09adfed8c362492c88c30d74fb3d2f4f7ba180ba34b98556660fada1.mp3 | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、text 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/音乐 FFT

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果、#501 I/O / 音频响应的抽象 I/O 可视化、#760 Music - Always With Me / Music - Always With Me 的价值在两个方向、#129 sound - acid jam / Shadertoy Sound pass 的 acid tec...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-XdlGzr-Gameboy_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage、text 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #30 The Universe Within / 音乐响应的抽象网络飞行 shader

- 原站：https://www.shadertoy.com/view/lscczl
- 深读：[doc](../../../deep-generated/shaders/lscczl-The_Universe_Within.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度、曲线_线段距离、SDF_Raymarching、鼠标、音乐 FFT、Bloom_Glow、Hash_随机
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。

**做法拆解**

单 Image pass，输入是 musicstream。代码的基本单位是网格 cell：N21 给 cell 生成稳定随机数，GetPos 让每个 cell 内的点围绕偏移位置缓慢摆动。NetLayer 会取当前 cell 和周围 8 个邻居点，画中心点到邻点的线，再额外画几条对角连接，并为节点叠加随时间脉冲的 sparkle。 mainImage 把屏幕坐标旋转后分成 4 个深度层。每层的 z 控制大小和 fade：近层变大、远层变小，形成飞入网络内部的感觉。音频 FFT 只作为竖向 glow 的强度调制，不改变网络拓扑。颜色由时间驱动，在黄绿、蓝绿之间慢慢变化。

**独特亮点**

cell hash 生成稳定点位，比真实粒子系统更便宜。；只连接 3x3 邻域就能产生复杂网络感。；多层 scale/fade 可以模拟深度飞行，不需要 3D raymarch。；节点 sparkle 用高次幂脉冲，能制造偶发亮点。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#501 I/O / 音频响应的抽象 I/O 可视化、#212 [SH16B] WIP: Warp Tunnel / 音乐驱动的太空 warp tunnel shader、#388 Hexagone / 音频反应的六角线网 shader、#418 Starleidoscope / 音乐驱动的星空万花筒

**边界与注意**

- 网络是屏幕空间程序图，不是真实图数据或物理粒子。
- 音频影响较浅，主要是亮度氛围而不是结构同步。
- 视觉语义抽象，适合作背景/音乐视觉化，不适合表达具体物体。

### #123 oilArt / 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...

- 原站：https://www.shadertoy.com/view/lsKGDW
- 深读：[doc](../../../deep-generated/shaders/lsKGDW-oilArt.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_image_codec）
- 技术标签：纹理、Cubemap、视频与外部媒体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、音乐 FFT、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、依赖音频
- Pass/Input：pass buffer 3，image 1；input buffer 7，musicstream 2，texture 2；预览 媒体缺失

**为什么读它**

一个把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成油画画面的工程实验。Buffer A/B 从两路音频流中做 pilot 采样率检测、windowed-sinc 重采样、频带相位解码和 DCT packet 定位；Buffer C 选择更可靠的解码结果并做 JPEG-like 8 x 8 IDCT 与缺块补全；Image pass 最后做 sharpen、oilify 分桶和画笔式显影。适合学习“音频不只是反应源，也可以是数据载体”。

**做法拆解**

这是 Image + Buffer A + Buffer B + Buffer C 的四 pass 系统。它没有模型资源；关键外部资产也不是普通背景音乐，而是两路 musicstream，图像内容被编码在音频频谱/相位里。两个解码 pass 之后，Buffer C 才把恢复出的块重建成图像，Image pass 再做最终显示和油画化。 Buffer A 和 Buffer B 是同一套音频解码器。作者在注释里说明：音频流由 160 samples 的 packet 组成，每 6 个 packet 做冗余，以抵抗 mp3 压缩、浏览器 WebAudio analyzer 的 512 buffer 限制和帧率波动。编码中可用 61 个频带：一个低频 carrier 做 packet 同步，4 个频带用量化相位编码图像 block 位置，48 个频带交错存亮度 DCT 系数，8 个频带存色度系数。 解码器首先用开头 pilot tone 推断采样率。因为 Shadertoy 不能稳定拿到真实 WebAudio sample rate，代码在 iChannelTime[0] 的 1.1 到 1.5 秒之间检测 pilot，再在 44.1、48、88.2、96 kHz 中选择。随后用 windowedSinc 对输入波形重采样到 44.1 kHz，保证 packet 解析和 FFT 频带位置一致。 频带分析由 FFTBand_create / FFTBand_update 完成。每个 band 维护一个复数累积器，FFTBand_angle 给相位，FFTBand_amplitude 给幅度。位置编码不用幅度，而用 decod…

**独特亮点**

音频/FFT 纹理可以作为低带宽数据通道，不只用于音乐可视化。；对压缩音频中的数据，phase 有时比 amplitude 更适合承载离散编码。；真实平台链路不稳定时，pilot tone、冗余 packet、双路解码和 error minimization 比单次解码更可靠。；JPEG-like 的 DCT/IDCT 思路可以用在 shader 里做块状图像重建或渐进式加载。；缺块补全不一定追求真实，可用周围扩散、噪声和笔刷 alpha 把技术缺陷转化为风格。；Oilify 的核心是局部亮度直方图主桶，不需要复杂笔刷纹理也能产生块面感。

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#616 Homecomputer / SoundCloud 音乐可视化 shader、#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果、#806 Ribbons / 音乐 FFT 驱动的 SDF ribbon 可视化

**边界与注意**

- 本地没有拿到两路 SoundCloud 音频数据时，预览会停在纸色、噪声或黑屏，不能代表完整作品。
- 它强依赖 WebAudio analyzer、iChannelTime、多帧反馈和足够长的播放时间，离线截图要专门做长帧 warm-up。
- 作品描述标注原始绘画来源，源码注释为 CC BY-NC-SA 3.0；再利用时要单独处理图像和代码许可。

### #993 Fractal Audio 01 / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/llB3W1
- 深读：[doc](../../../deep-generated/shaders/llB3W1-Fractal_Audio_01.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、麦克风_摄像头、音乐 FFT、视频输入、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input mic 1；预览 完整可预览

**为什么读它**

Fractal Audio 01 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 fractal iteration / folding、audio / sound reactive、texture / media sampling。它还会采样 mic 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 color、fractal、mainImage、sampleMusicA 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：fractal-iteration: fractal iteration / folding；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：62 - GLSL 字节数：1797 - 主要函数名：color, fractal, mainImage, sampleMusicA - bufferReads: 0 - textureSamples: 3 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | 0:mic /presets/mic.png | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 color、fractal、mainImage、sampleMusicA 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/麦克风_摄像头

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#884 Gameboy / 文字、UI 或交互游戏类 shader、#973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果、#996 Inercia Royaliptic / 依赖外部 musicstream 的抽象音频反应 raymarch、#584 @Party Concert Visuals 2020 / CC0 的演出 VJ raymarch shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-llB3W1-Fractal_Audio_01/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 color、fractal、mainImage、sampleMusicA 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #973 Audio Eclipse / Audio Eclipse 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/MdsXWM
- 深读：[doc](../../../deep-generated/shaders/MdsXWM-Audio_Eclipse.md)
- 学习位置：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、视频输入、抗锯齿、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

Audio Eclipse 是一个Audio Eclipse 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 texture / media sampling。它还会采样 music 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 hsv2rgb、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：texture-sampling: texture / media sampling。 - GLSL 行数：47 - GLSL 字节数：1378 - 主要函数名：hsv2rgb, mainImage - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | 0:music /media/a/3c33c415862bb7964d256f4749408247da6596f2167dca2c86cc38f83c244aa6.mp3 | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 hsv2rgb、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；音频、鼠标、键盘与交互控制：学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/音乐 FFT

**学习动作**

- 用音量控制颜色
- 用鼠标注入流体
- 用键盘切换调试视图

**对照阅读**

#884 Gameboy / 文字、UI 或交互游戏类 shader、#319 pixelScreen / LED 屏幕音频可视化与 bloom 管线、#305 Input - Sound / Shadertoy 声音输入教学 shader、#569 Waves Remix / 音频响应版发光波形 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-MdsXWM-Audio_Eclipse/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 hsv2rgb、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
