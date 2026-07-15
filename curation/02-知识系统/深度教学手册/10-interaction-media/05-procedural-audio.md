# 10.5 Sound Pass、振荡器与程序编曲

[返回教学手册目录](../说明.md)

所属阶段：10 交互、音频与 Shader 应用

按采样时间合成振荡器、包络、节拍、小节和多声部。

## 学习定位

### 要掌握的概念

- Sound Pass、振荡器与程序编曲
- 按采样时间合成振荡器、包络、节拍、小节和多声部。

### 练习目标

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #624 My First Shader Sound / 完整的 shader sound 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_shader_sound） | 一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。 | [doc](../../../01-深读源文档/逐篇分析/MtGSWc-My_First_Shader_Sound.md) |
| #638 Synthwave song (sound) / 完整 GPU synthwave 音画 demo | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/ar… | [doc](../../../01-深读源文档/逐篇分析/NddSzl-Synthwave_song_sound_.md) |
| #254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 已深读，已有二次复查记录（reviewed_visual_and_code_rough_seas_sound） | 一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。 | [doc](../../../01-深读源文档/逐篇分析/DtBGWW-Rough_Seas_Porthole.md) |
| #668 Music - Always With Me / Music - Always With Me 的价值在两个方向 | 已深读，建议二次审计（reviewed_visual_and_code_sound_fanart_rights_sensitive） | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”… | [doc](../../../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md) |
| #730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sound_simulation） | Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感… | [doc](../../../01-深读源文档/逐篇分析/WdBGDm-Everything_s_A_Caustic.md) |
| #48 The Sanctuary / “氛围音乐驱动视觉”的代表样本 | 已深读，已有二次复查记录（reviewed_visual_and_code_sanctuary_sound_texture） | 一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。 | [doc](../../../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md) |
| #291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_pathtraced_intro_sound） | 一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound … | [doc](../../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md) |
| #404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 | [doc](../../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md) |

### 横向比较顺序

- 音频采样、合成与音画同步：16 个。先读 #311 sound - acid jam / 完整的 Shadertoy Sound pass acid t...、#332 Music - Pirates / 以程序音乐为核心的 shader、#624 My First Shader Sound / 完整的 shader sound 示例，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- Hash、噪声与多频程序信号：5 个。先读 #361 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡、#191 Xyptonjtroz / 外星尘雾地表场景、#896 Frozen wasteland / 寒冷荒原 raymarch 场景，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- SDF 表面查询与光线步进：4 个。先读 #750 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 网格模拟与固定子步求解：1 个。先读 #730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 2D SDF、曲线与覆盖率：1 个。先读 #216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #668 Music - Always With Me / Music - Always With Me 的价值在两个方向 | 已深读，建议二次审计（reviewed_visual_and_code_sound_fanart_rights_sensitive） | Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”… | [doc](../../../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md) |
| #702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 已深读，建议二次审计（reviewed_visual_and_code_sound_animation） | Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。 | [doc](../../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md) |

本章学习目标：按采样时间合成振荡器、包络、节拍、小节和多声部。

## 本章技术分布

- Shader 数量：29
- 难度范围：3-5
- 角色结构：参考 12，封顶 7，核心 6，案例 3，进阶 1
- 预览能力：完整可预览 29
- 整理质量：初次深读 29，二次复查 27，二次审计候选 29

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 音频纹理、频谱分析与音画映射 | 9 |
| 波面、海洋、水滴与水面光学 | 5 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 球、平面、盒与解析最近命中 | 2 |
| 显式图层、插画构图与 NPR 合成 | 2 |
| 线段、Bezier、曲线距离与描边 | 2 |
| 小游戏、规则系统与状态机 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| 字形寻址、位图数据与 Shader 排版 | 2 |
| CRT、Glitch、像素化与显示设备模拟 | 2 |
| fBM、Ridged 与多频分形信号 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 音频采样、合成与音画同步（16）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 音频纹理、频谱分析与音画映射、波面、海洋、水滴与水面光学、显式图层、插画构图与 NPR 合成。 本章目标仍然是：按采样时间合成振荡器、包络、节拍、小节和多声部。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #311 sound - acid jam / 完整的 Shadertoy Sound pass acid t... | 4 | 核心 | GLSL Sound pass 可以把合成器、鼓机、编曲和混音写在同一个纯函数里。；ntof 是从 MIDI note 到频率的通用桥梁，适合程序化音序。；叠加谐波、共振滤波、包… |
| #332 Music - Pirates / 以程序音乐为核心的 shader | 4 | 案例 | Sound pass 可以用 duration 累加宏压缩长乐谱。；图像不必复杂，简单月夜海面足够承载音乐主题。；多 channel 通过左右声道不同权重混合，可以营造空间感。；… |
| #624 My First Shader Sound / 完整的 shader sound 示例 | 4 | 进阶 | 声音与视觉可共享 bpm 和 phase，不需要外部音频输入就能同步节奏。；mainSound 可以按乐器函数拆分，再用小型宏系统编排段落和循环。；简单的噪声 + ADSR + … |
| #157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 4 | 封顶 | intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。；位图 logo 可以用少量整数/bit 操作直接嵌入 shader。；平面相交和时间相机足以做… |
| #668 Music - Always With Me / Music - Always With Me 的价值在两个方向 | 5 | 参考 | 静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。；每条 path 先做 bounding box 剔除，… |
| #876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 5 | 参考 | 字体和短文本可以压成浮点常量，再在 shader 中位解码，适合无纹理文本。；把 demo 明确拆成时间阶段，可以用一个 pass 复刻完整启动/装载流程。；低分辨率坐标系先渲染… |

### Hash、噪声与多频程序信号（5）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 波面、海洋、水滴与水面光学、光学界面、折射、Fresnel 与全反射、fBM、Ridged 与多频分形信号。 本章目标仍然是：按采样时间合成振荡器、包络、节拍、小节和多声部。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #361 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | 3 | 核心 | 多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。；最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。；泡泡膜的高光可以用噪声… |
| #191 Xyptonjtroz / 外星尘雾地表场景 | 4 | 案例 | 体积尘不必高采样，按几何命中距离渐入可减少穿帮。；triangle noise 适合做快速烟尘/雾层。；曲率和菲涅尔可以给 SDF 表面补发光边缘。 |
| #896 Frozen wasteland / 寒冷荒原 raymarch 场景 | 4 | 核心 | 地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。；高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。；Sound pass 可为环境 shader 添加… |
| #254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4 | 参考 | 只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。；用过去一秒的 cameraLocation() 判断是否刚入水，再控制… |
| #634 Submerge / 水下氛围 shader | 4 | 参考 | 简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感。；多级 fibonacci_blur() 适合做柔和水体 bloom 和光晕。；视觉 pass 与 Sound… |

### SDF 表面查询与光线步进（4）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 平铺、极坐标、对称与重复图案、运动模糊、重投影与时域屏幕效果。 本章目标仍然是：按采样时间合成振荡器、包络、节拍、小节和多声部。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #750 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 3 | 案例 | Gyroid 距离函数可以用很少代码生成丰富的洞穴/隧道截面。；沿深度旋转或扭曲采样坐标，可以让静态周期结构产生前进感。；将 y 方向镜像为“反射地面”，是低成本增强空间感的办法… |
| #919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader | 4 | 核心 | 单个雪花可由径向坐标、噪声和六角对称组合生成。；多层随机 seed、旋转和深度排序能把少量雪花函数扩展成丰富雪景。；透明叠加时保留远近 blur/亮度差异，能增强空间感。；sou… |
| #214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | 4 | 参考 | 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / i… |
| #702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 5 | 参考 | Common pass 可同时服务 Image 和 Sound，让音画共享 move 序列和节拍。；对 SDF 空间坐标逐步应用 puzzle move，比显式管理每个 cubi… |

## 案例详解

### #624 My First Shader Sound / 完整的 shader sound 示例

- 原站：https://www.shadertoy.com/view/MtGSWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtGSWc-My_First_Shader_Sound.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 进阶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shader_sound）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整的 shader sound 示例。Image pass 用 144 BPM 驱动重复 hex 几何的呼吸动画，Sound pass 用 GLSL 直接合成鼓、贝斯、lead、pad 和噪声效果，并通过宏编排成循环音乐。

**做法拆解**

### 当前代码阅读 这个 shader 有 Image 和 Sound 两个 pass，二者都没有外部输入。Image pass 是普通 SDF/raymarch 视觉：phase = iTime * bpm / 60 * 2pi，map(p) 用 repXZ 重复空间并用 fHex 生成两组错位 hex 柱/小块，尺寸 bs 随 sin(phase*.5-length(p)*.2) 呼吸变化。trace 做最多 60 步 raymarch，lighting 用环境光、方向光、soft shadow、GI 和 AO 着色，主函数还做简单三点镜头模糊。 Sound pass 里 mainSound(samp, t) 直接合成 stereo 音频，不是读取外部音乐。基础函数包括噪声、软削波 sine/saw、MIDI note 到频率 n2f、ADSR 和指数衰减。bd、hh、sn、rev、cym、bs、sq、pd 分别生成 kick、hi-hat、snare、reverse noise、cymbal、bass、square lead 和 pad/chord。宏 S、LOOP 负责 song arrangement：20 小节后进入 8 小节循环。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | 0:XsfGRr | ### 教学拆解建议 - 用本地 Web…

**独特亮点**

声音与视觉可共享 bpm 和 phase，不需要外部音频输入就能同步节奏。；mainSound 可以按乐器函数拆分，再用小型宏系统编排段落和循环。；简单的噪声 + ADSR + note-to-frequency 已足够构建基本电子乐结构。；Image pass 的 gi 近似用法适合短代码 SDF 场景快速增加接触阴影和色彩回弹。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

**边界与注意**

- 声音是程序合成，听感需要本地播放器/浏览器权限实际验证；本轮只完成源码初析。
- Sound pass 没有和 Image pass 直接互采样，二者同步主要靠相同 BPM 和时间。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #638 Synthwave song (sound) / 完整 GPU synthwave 音画 demo

- 原站：https://www.shadertoy.com/view/NddSzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/NddSzl-Synthwave_song_sound_.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整 GPU synthwave 音画 demo。音频部分在 Common 中手写鼓、bass、pad、lead、riser 和编曲结构；画面部分按乐曲阶段切换 synthwave 网格太阳和跑车场景，并让 kick/snare/arp 控制视觉强度。

**做法拆解**

### 当前代码阅读 这个 shader 的重点在 Common/Sound。Sound pass 只提示逻辑在 Common，真正的 mainSound 也写在 Common 末尾。Common 先定义 MIDI 音高换算、节拍 bpm=100、噪声、colored noise、包络、portamento 相位积分和低通 saw。后面按乐器拆分：kick、snare、hihat、tomDrum、clap、bassStab、analogBrass、fmLead、shepardRiser、crashCymbal 等。 编曲层通过 pentatonicArp、bassLine、brassPad、fmLeadPhrase 等函数生成旋律和和声，再由 introSequence、chorusPattern、bootUp、fullSong 组织成完整结构。mainSound 先播放 4 秒 boot-up/glitch，再进入 intro，48 拍后叠加 chorus。 Image pass 是音乐可视化式的 synthwave 画面。sceneOne 画地面网格、太阳、halo 和随 kick/snare/arp 变化的点光；47 拍附近有白闪转场；48 拍后切到 sceneTwo，画落日、天空网格、远处 skyline、像素化跑车和随 bass 节奏移动的光杆。最后用指数 tonemap 和 gamma 输出。 ### 教学拆解建议 - 在教学手册音频章拆出“波形 -> 乐器 -> pattern -> song structure”的层级图。 - 前端索引应标出 mainSound 可能定义在 Common，而不是只看…

**独特亮点**

复杂 Sound pass 可按“基础波形 -> 乐器 -> pattern -> song structure”分层组织。；phasePortamento 用频率积分而不是直接插值相位，可避免滑音不连续。；图像可复用同一 beatdur 和 score time，让视觉事件准确卡音乐结构。；用 boot-up 段给音频和画面留出进入状态，适合 demo 开场。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#624 My First Shader Sound / 完整的 shader sound 示例、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader

**边界与注意**

- 音频函数较多，移植成本主要在维护 pattern 常量和时间结构。
- Image pass 是搭配这首歌写的，单独复用视觉时节拍依赖要拆出来。
- Sound pass 没有额外文件，工具链需要支持 Common 中定义 mainSound。

### #254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...

- 原站：https://www.shadertoy.com/view/DtBGWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/DtBGWW-Rough_Seas_Porthole.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_rough_seas_sound）
- 技术标签：波面、海洋、水滴与水面光学、规则网格 DDA、体素与单元内求交
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。

**做法拆解**

### 当前代码阅读 Image pass 是主体，包含海面、舷窗和船舱三部分。oceanFundamental() 用多层 hash/noise 和旋转矩阵构造波高；rayMarchSea() 沿视线寻找海面命中；waveDepth()、waterPattern()、surfFoam()、bubbles() 负责浪尖、泡沫、水下气泡和玻璃上的水痕。cameraLocation() 和 underWaterAtTime() 模拟船体随波浪上下起伏。 舷窗外部用 SDF 建模：roundedBox()、nut()、sdTorusFlat()、mapCab()、marchCabin() 负责金属舱壁、螺帽和圆形窗框。getMaterial() 使用唯一一张外部纹理给后墙做条纹/污渍，并叠加 bumpmap 和镜面项。 Sound pass 是独立 GPU audio。它用多组 noise2D() 叠加 320、600、1300、2200、4400、7500、10000 Hz 附近的噪声层，再通过 fader() 做开头淡入和时长淡出，生成类似海浪/风暴的立体噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture cabin/backwall texture | 0:4dfGRr | | Sound | sound | sound.glsl | - | - | ### 教学拆解建议 - 抽检 sound pass 实际听感，确认海浪噪声不是…

**独特亮点**

只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。；用过去一秒的 cameraLocation() 判断是否刚入水，再控制玻璃水痕扭曲，能增强镜头叙事感。；海面材质通过 wave depth、泡沫和 fog 混合，适合粗糙海浪而非平静水面。；GPU sound 可用多频段噪声合成风暴/海浪氛围，不依赖外部音频文件。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#634 Submerge / 水下氛围 shader、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#946 Abandoned base / 带程序化音频的废弃基地走廊、#157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...

**边界与注意**

- 源码注释含 CC BY-NC-SA 3.0，复用时要保留署名和非商业/相同方式共享限制。
- 单 Image 742 行且循环较多，移动端或高分辨率预览可能吃性能。
- 作者描述提到 sound 有时需要 rewind 才播放，本地 WebAudio 也可能受浏览器用户手势限制。

### #668 Music - Always With Me / Music - Always With Me 的价值在两个方向

- 原站：https://www.shadertoy.com/view/t3cfWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sound_fanart_rights_sensitive）
- 技术标签：线段、Bezier、曲线距离与描边、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。

**做法拆解**

### 当前代码阅读 代码结构为 Image + Sound，复杂度为 high。Image pass 渲染压缩在整型数组中的矢量图；Sound pass 解码乐谱并用物理近似钢琴模型合成双声道声音。 主要技术归类为：procedural vector image、Bezier SDF antialiasing、winding fill、encoded SVG-like paths、procedural piano synthesis、encoded MIDI score、sound pass、fan-art rights-sensitive。 - GLSL 行数：588 - GLSL 字节数：57420 - 主要函数名：bezier, evalBezier, fm, getNode, line, mainImage, mainSound, note2freq, piano, play, rgb, sig - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | - …

**独特亮点**

静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。；每条 path 先做 bounding box 剔除，可以避免对所有 Bezier 都计算距离。；SDF 距离 + winding fill 适合在 fragment shader 中做干净的线稿/扁平色块抗锯齿。；乐谱可用 delta/sustain/note 的紧凑整数格式存储，在 Sound pass 中按时间流式解码。；程序钢琴可从谐波、非谐性、阻尼、弦组 detune 和 hammer transient 近似，而不是只用单个 sine。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#624 My First Shader Sound / 完整的 shader sound 示例、#946 Abandoned base / 带程序化音频的废弃基地走廊、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 画面和音乐都来自明确的电影/歌曲 fan-art 语境；知识库中只作为本地学习材料和机制分析，不作为可复用素材或训练语料。
- Image pass 的 path data 是针对这张图手工生成的，换图需要重新矢量化和编码。
- Sound pass 虽然纯程序生成，但乐谱来源和旋律本身需要单独考虑版权。

### #730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader

- 原站：https://www.shadertoy.com/view/WdBGDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdBGDm-Everything_s_A_Caustic.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_simulation）
- 技术标签：平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边、反向平流、反馈拖尾与自平流场、波面、海洋、水滴与水面光学、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 4，image 1，sound 1；input buffer 12；预览 完整可预览

**为什么读它**

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

**做法拆解**

### 当前代码阅读 代码结构为四个 feedback buffer + Image + Sound，复杂度为 high。Buffer A/B 维护流体与折射坡度，Buffer C 把坡度转换成多波长焦散强度，Buffer D 记录鼠标拖动，Image 做中心辐射式合成，Sound 生成随机和弦/旋律。 主要技术归类为：fluid feedback、caustic approximation、slope-to-normal refraction、multi-buffer simulation、mouse force injection、temporal accumulation、radial blur composition、procedural sound synthesis。 - GLSL 行数：194 - GLSL 字节数：5383 - 主要函数名：A, B, C, I, S, T, X, dI, hash31, ln, mainImage, mainSound - bufferReads: 0 - textureSamples: 12 - loops: 6 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/pre…

**独特亮点**

用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。；焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。；多个折射率参数分别映射到 RGB，可以低成本产生色散感。；鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。；Sound pass 可作为“纯时间函数生成音乐”的参考，不依赖外部音频资源。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#946 Abandoned base / 带程序化音频的废弃基地走廊、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#634 Submerge / 水下氛围 shader

**边界与注意**

- 焦散是视觉近似，不是能量守恒的物理 caustics。
- 依赖多 pass feedback；本地预览器必须正确处理 Buffer A/B/C/D 的上一帧读取。
- Sound pass 需要 WebAudio/离线音频支持；静态截图只能验证视觉，不能验证合成音乐。

### #48 The Sanctuary / “氛围音乐驱动视觉”的代表样本

- 原站：https://www.shadertoy.com/view/4ddfWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sanctuary_sound_texture）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个“氛围音乐驱动视觉”的代表样本。视觉侧是中等复杂度 SDF 室内空间和 triplanar 纹理，音频侧则有清晰的乐器、音阶、合唱、鼓和 echo 结构，适合作为 sound pass 支持能力的重点参考。

**做法拆解**

### 当前代码阅读 这是 Image + Sound 双 pass。Image pass 的 iChannel0 是石材/噪声纹理：_media/media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg。scene(p, details) 返回 vec2(distance, material)，用墙面、地板、横梁、圆形洞口和随时间轻微摆动的球体组合出圣所空间。 normal() 用差分求法线，trip() 是 triplanar 纹理投影，按法线方向混合 pos.yz、pos.xz、pos.xy 三个投影。命中后根据 material 区分建筑和球体，二者都用纹理差分扰动法线。最终用两盏灯叠加漫反射、specular、环境遮蔽和中心强光，再加 20 个小光点做空间尘埃/粒子。 Sound pass 是完整的 shader music。inst0() 是 FM bell，inst2() 是由多个 voc() 组成的 vowel choir，inst4() 是带噪声扰动的 squarewave-ish 乐器。penta() 把随机音符映射到五声音阶，choir() 叠加两个八度和泛音，snare() 做带假混响尾巴的鼓，echo() 用 tempo-synced 多 tap delay 生成空间感。mainSound() 将 echo、choir、snare 和立体声矩阵混合成最终声音。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|--…

**独特亮点**

scene() 返回 material id，可在单次 SDF 命中后区分建筑和悬浮物。；Triplanar 纹理加微分法线扰动，能让简单 SDF 墙面获得石材细节。；Sound shader 可以先写乐器函数，再用音阶映射和 delay 组织完整氛围曲。；视觉里的漂浮粒子和中心强光能把小型室内 SDF 做出空间深度。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#634 Submerge / 水下氛围 shader、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

**边界与注意**

- Image pass 的 raymarch 是固定 60 步，没有明显的远裁剪和 miss 分支保护，复杂视角下成本和稳定性一般。
- 纹理只提供表面细节，不包含真实法线贴图或 PBR 材质。
- 音乐结构较完整，但本地实际听感仍依赖浏览器 WebAudio 启动、buffer 生成时间和用户播放授权。

### #291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

- 原站：https://www.shadertoy.com/view/lctGRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pathtraced_intro_sound）
- 技术标签：固定反弹路径追踪与材质散射、性能预算、压缩表达与 Demoscene、球、平面、盒与解析最近命中、Quadtree、Octree 与层次格网查询、音频纹理、频谱分析与音画映射
- Pass/Input：pass buffer 1，image 1，sound 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 mainSound 编曲结构。

**做法拆解**

### 当前代码阅读 这是 Image + Buffer A + Sound 的结构。Image pass 只是把 Buffer A 贴到屏幕；Buffer A 是真正的路径追踪和场景生成；Sound pass 是完整程序化配乐。 - Buffer A 每帧做 SAMPLES_PER_FRAME = 15 条随机相机样本，每条最多 TRAVERSAL_STEPS = 30 次反弹/遍历。最后把当前帧结果和上一帧 buffer 以 0.5 混合，形成低采样路径追踪的渐进收敛观感。 - 相机不是复杂轨道，而是由 colRem 方向基 orthBas(colRem) 和屏幕坐标生成一束正交感很强的射线；beat = time * 135.0 / 60.0 控制色彩、场景生成和淡入淡出。 - 场景核心是 quadtree subdivision。射线所在空间被反复切成不同尺寸的 cell，cellDice = hash3f(cell + clamp(gen, 31.0, 288.0)) 决定当前 cell 是普通盒、球、holo 面板还是 grafix 发光块。 - traversal 不靠全局 SDF，而是先算当前 cell 边界距离 distToNextCell。如果下一个 cell 边界比当前几何交点更近，就推进到 cell 边界继续，这能在稀疏程序城市中高效跳格。 - 几何求交主要是解析 isectBox 和 isectSphere。普通黑色/灰色体块提供遮挡和反弹，holo/grafix 面板提供高亮符号和照明。 - 材质用 mat3 打包：第一行 baseColor，第二行 emissive，第三行 rough…

**独特亮点**

对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。；单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。；发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。；材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。；程序音频适合按乐器层拆解：鼓负责节奏，噪声打击负责高频，riff 负责音高运动，drone 负责空间底色。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#624 My First Shader Sound / 完整的 shader sound 示例、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader

**边界与注意**

- 路径追踪结果需要时间积累，单帧会有明显噪声；评估画面必须看多帧或累计 buffer。
- mainSound 可以从源码分析结构，但完整体验仍需要本地 viewer 正确播放 Sound pass。
- 代码是 4k intro 移植风格，变量压缩、分支密集，复用前应拆成 traversal、geometry、BRDF、audio arrangement 四个模块。

### #404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader

- 原站：https://www.shadertoy.com/view/lsSXzD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：小游戏、规则系统与状态机
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

**做法拆解**

### 当前代码阅读 这是一个大型单图像 pass 加 sound pass 的复刻作品。Sector*、BeginSector、EndSector、DrawScene 等函数把 Doom 地图拆成 sector/墙面/地板/物件逻辑；BarrelSprite、CorpseSprite、Mask* 说明部分物件以 sprite 或 mask 方式进入场景。它不是读取 Doom 资源，而是在 shader 内部用程序化几何和采样函数重建关卡。 Sound pass 包含 GetTrack*Note、PlayMidi、Instrument、NoteToHz 等函数，用 shader 合成音乐。Web 查看器可生成 sound pass 音频，但这份深读仍主要验证视觉关卡，完整音频体验需要单独试听。代码行数超过 2000，属于复杂的“shader 作为微型游戏引擎”案例。 ### 教学拆解建议 - 标签建议：Doom 复刻、sector renderer、billboard sprite、程序纹理、sound pass、MIDI-like 合成、IP 风险。 - 教学中应拆成 sector 命中、sprite mask、材质函数、程序音乐四层。 - 前端预览应保留 sound pass 链接/播放能力；静态截图不能代表完整作品。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、相机射线与解析几何求交。难度 5，定位：综合案例。 学习说明： 一个用 GLSL 复刻 D…

**独特亮点**

老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。；sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。；程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。；保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#634 Submerge / 水下氛围 shader、#896 Frozen wasteland / 寒冷荒原 raymarch 场景、#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader

**边界与注意**

- 代码规模很大，复用前需要先拆成地图、材质、sprite、音频四层。
- 本地截图只验证了视觉房间；sound pass 可在 Web 查看器生成播放，但静态文档没有完整试听记录。
- 这种复刻依赖原游戏视觉记忆，作为通用 shader 技巧时需要处理版权和素材相似性。

### #447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader

- 原站：https://www.shadertoy.com/view/ltlXzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cinematic_timeline_sound_pass）
- 技术标签：火焰、等离子与燃烧密度场、音频纹理、频谱分析与音画映射、材质载荷、对象装配与复杂 Map 查询、字形寻址、位图数据与 Shader 排版、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1，sound 1；input texture 5；预览 完整可预览

**为什么读它**

Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。

**做法拆解**

### 当前代码阅读 Image pass 开头用宏开关组织模块：ROOM、CITY、EXPLOSIONS、PARTICLES、FLASH_AND_SHAKE、SILHOUETTES、TEXT、BACK、POST。室内部分是 SDF raymarch，scene 用 box SDF 组合地板、柱子、窗框、墙体、天花和室内家具，normal 做差分法线，colorize 用混凝土/窗框/室内材质和纹理噪声上色。 窗外不是 3D 城市，而是大量 2D band/shape 函数组合：city 画建筑和闪烁窗户，explosions 根据时间轴分段触发不同建筑区域的爆炸，explosion 用多张噪声纹理叠加火球、烟尘、粒子和核心亮度。silhouettes 用一组 rounded-rect、椭圆和噪声边界构造 Jack 和 Marla 的黑色剪影，并随时间做轻微姿态变化。 mainImage 先 raymarch 室内；如果没有命中房间几何，就进入窗外背景、城市、爆炸和粒子层。然后叠加人物剪影、闪光/抖动、文字字幕和最终调色 gamma。时间变量 eStart、wtcStart 控制台词、音乐、爆炸和画面震动节奏。 Sound pass 由 srtuss 编写，mainSound 合成爆炸序列、吉他式 riff、低频 sub 和 echo channel。爆炸声由噪声采样、ADSR 包络、pitch、pan、重复延迟和随机 variation 组成；音乐部分用音高到频率、谐波叠加、echo 和 sub bass 生成。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 de…

**独特亮点**

电影式 shader 可以把 3D 室内和 2D 背景分层，近景用 raymarch，远景用屏幕空间图形。；时间轴常量能统一控制对白、爆炸、闪光、相机抖动和字幕。；人物剪影不一定要模型，SDF 2D 形状叠加噪声边界也能成立。；爆炸可用多层噪声、半径扩张、核心亮度和粒子环组合。；Sound pass 可以用同一时间轴合成环境爆炸和音乐节奏，和视觉事件同步。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器

**边界与注意**

- 本批完成了视觉截图和 Sound pass 源码复核，但没有单独试听/波形抽检本地生成音频。
- 画面高度绑定特定电影镜头，不适合直接参数化为通用城市爆炸系统。
- 城市和爆炸大量使用屏幕空间 2D trick，移动相机或换构图时需要重写。

### #634 Submerge / 水下氛围 shader

- 原站：https://www.shadertoy.com/view/NdBBzm
- 深读：[doc](../../../01-深读源文档/逐篇分析/NdBBzm-Submerge.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_submerge_sound_feedback）
- 技术标签：光学界面、折射、Fresnel 与全反射、卷积、模糊、Bloom 与邻域核、波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 3，common 1，image 1，sound 1；input buffer 6，texture 1；预览 完整可预览

**为什么读它**

Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 fibonacci_blur() 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。

**做法拆解**

### 当前代码阅读 结构是 Buffer A、Buffer B、Buffer C、Common、Image、Sound。Buffer A 负责主水体渲染，Common 提供跨 pass 的 fibonacci_blur() 和 TINT，Buffer B/C/Image 逐级做模糊和 bloom，Sound 生成音频。 Buffer A 用 value() 和 hash 系列函数生成噪声，dist(p) 给出近似水体/水面距离，normal() 对距离场采样求法线。主 ray 从屏幕空间生成，经过 y/z 旋转后让相机随 iTime*.2 前进。循环约 50 步找到水面附近后，用折射率 1.333 近似水介质，叠加 spec、fog 和灰度水体颜色，输出给后处理链。 Common 的 fibonacci_blur() 是这个作品视觉气氛的关键。Buffer B 对 Buffer A 做半径约 6 的 blur，Buffer C 再对 Buffer B 做更大尺度 blur，Image pass 继续使用约 216 的 blur 半径，把原图、小半径模糊和大半径辉光合成。最终效果不是靠复杂几何，而是靠折射水面 + 大尺度屏幕空间扩散。 Sound pass 标注为 Rumble。mainSound() 使用 280Hz 正弦和从蓝噪声纹理采样出的噪声值混合，产生较低沉的持续音。它不是外部音乐流，也不是跟画面 FFT 联动，而是 shader 自己合成的简单声音层。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | I…

**独特亮点**

简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感。；多级 fibonacci_blur() 适合做柔和水体 bloom 和光晕。；视觉 pass 与 Sound pass 解耦，声音可以作为氛围层单独生成。；大半径 blur 放到后处理链，比在主 raymarch 中模拟体积散射更便宜。；TINT 统一控制水体色调，方便快速试不同水下颜色。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#946 Abandoned base / 带程序化音频的废弃基地走廊、#896 Frozen wasteland / 寒冷荒原 raymarch 场景

**边界与注意**

- 声音只是低频合成 rumble，不代表完整配乐或复杂音频分析。
- 画面主要靠后处理扩散，几何水面细节不多。
- 如果查看器没有启用 sound pass 或浏览器音频未授权，只能看到视觉部分。

### #657 Techno Song (sound) / GPU techno song + 可视化界面

- 原站：https://www.shadertoy.com/view/sls3WM
- 深读：[doc](../../../01-深读源文档/逐篇分析/sls3WM-Techno_Song_sound_.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_limited）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。

**做法拆解**

### 当前代码阅读 Common 是主体，约 735 行，定义了完整电子乐结构：kick1、snare1/2、hat1/2、bass1、arp1、leadchorus、fullVerse、fullChorus、fullDrop1、fullSong 等。mainSound 直接返回 fullSong(time)，sound.glsl 只是薄包装。 Image pass 负责可视化：turningDisk、turntableArm、waveform、onBox、onRing、borromeanRings 画出唱盘、唱臂、pad 和波形；kickin 等时间变量让界面随节奏改变颜色和亮度。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、复刻、致敬、完整 demo 与工程案例。难度 5，定位：参考样本。 学习说明： 一个 GPU techno song + 可视化界面。Common 中实现鼓、贝斯、琶音、lead、verse/drop/chorus 编排，Sound pass 输出整首歌，Image pass 绘制唱盘、pad 和波形作为音乐 UI；当前已完成视觉和代码审阅，音频部分仍需要实际播放或导出样本做听感验证。 学习要点： - 声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。 - mainSound -> fullSong -> section 是比直接堆波形更可维护的组织方式。 - 可视化界面可以共享 song tim…

**独特亮点**

声音 shader 应把 instrument、phrase、song structure 分层，便于读谱式整理。；mainSound -> fullSong -> section 是比直接堆波形更可维护的组织方式。；可视化界面可以共享 song timing，让画面和声音保持语义同步。；文档中要区分 visual verification 与 audio verification。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#638 Synthwave song (sound) / 完整 GPU synthwave 音画 demo、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#624 My First Shader Sound / 完整的 shader sound 示例、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 这份深读没有做完整听感评估，sound 质量主要基于代码结构判断。
- 936 行音频/视觉混合代码，单篇文档无法覆盖所有乐器细节。
- 转场和编曲参数需要实际播放才能评估。

### #702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

- 原站：https://www.shadertoy.com/view/tslfWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sound_animation）
- 技术标签：本章核心技术
- Pass/Input：pass common 1，image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Rubik's Ball 是一个“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。它把 Rubik's cube 的层旋转逻辑压缩成位置判断和四元数变换，再把每个块做成球面圆角壳体，视觉上比普通 cube 更柔和。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Image + Sound，复杂度为 high。Common 定义移动序列和四元数工具；Image 用 SDF raymarch 渲染球化魔方，并按 move 序列逐层旋转；Sound 根据当前 move 的 turns 强度生成点击/摩擦音。 主要技术归类为：SDF raymarching、quaternion rotation、piecewise puzzle animation、momentum/follow-through motion、rounded shell modeling、soft shadow、procedural sound synthesis。 - GLSL 行数：528 - GLSL 字节数：13119 - 主要函数名：applyMomentum, applyMove, mapBox, map, momentumLoop, qmul, q_slerp, rotate_vector, render, softshadow, mainSound - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.gl…

**独特亮点**

Common pass 可同时服务 Image 和 Sound，让音画共享 move 序列和节拍。；对 SDF 空间坐标逐步应用 puzzle move，比显式管理每个 cubie 的状态更适合 shader。；q_slerp 做循环补偿，可以让复杂旋转动画无缝 loop。；用包围球先裁剪 raymarch 区间，可以避免在空背景浪费大量步数。；动作声不需要音频素材，短噪声加指数包络就能表达机械点击。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#624 My First Shader Sound / 完整的 shader sound 示例、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向

**边界与注意**

- 这是视觉化 Rubik's 运动，不是完整可交互魔方求解器；move 序列固定。
- 颜色和块排列被打乱用于视觉效果，不适合作为标准魔方状态教学。
- Sound pass 只与转动节拍同步，没有真实碰撞/摩擦物理。

### #876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器

- 原站：https://www.shadertoy.com/view/XlBGz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：字形寻址、位图数据与 Shader 排版、CRT、Glitch、像素化与显示设备模拟、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。

**做法拆解**

### 当前代码阅读 Image pass 是完整的 256x192 ZX Spectrum 屏幕模拟。顶部大量 fnt* 常量存系统字体位图，ch* 常量压缩滚动文字。fetchChrBitmap、fetchRunningChar 和 fetchBit 负责从浮点常量里解码字符，再按 8x8 像素格画到 Spectrum 坐标系。 主函数按时间切阶段：开头做 memory check，1 到 59 秒显示 loader，59.3 秒后切到 editor。loader 阶段分别画 ANDSOFT、PRESENTS、SHADERTOY、128K、地区/loader 文本和滚动消息；中间还用噪声生成蓝色装载波形。editor 阶段切成类似 BASIC 编辑器的界面和彩虹条。 颜色使用 Spectrum 的 16 色属性模型：getColor 根据 ink/paper index 返回暗/亮颜色。后处理部分再加 CRT 子像素 mask、轻微波动、暗角和 gamma，使像素文字不像裸色块。 Sound pass 是 AY-3-8910/AY-3-8912/YM2149 芯片模拟。三个通道分别用 pattern/subpattern 宏写音符序列，ornament 做琶音/装饰音，synthAY 做带 bandlimit 的方波/噪声混合，最后按左右声道权重混出 chiptune。 ### 教学拆解建议 - 在手册里补“低分辨率逻辑屏幕 -> CRT 后处理”的流程图。 - 为前端增加声音通道提示，让 sound.glsl 不被当成附属文件隐藏。 - 后续和其他 music/sound shader 一起总结 Shader…

**独特亮点**

字体和短文本可以压成浮点常量，再在 shader 中位解码，适合无纹理文本。；把 demo 明确拆成时间阶段，可以用一个 pass 复刻完整启动/装载流程。；低分辨率坐标系先渲染，再做 CRT mask 和暗角，比直接高清绘制更像旧设备。；Sound pass 里的 pattern 宏适合表达 tracker 风格的短音乐结构。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#624 My First Shader Sound / 完整的 shader sound 示例、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader

**边界与注意**

- 大量画面内容由常量表驱动，修改文字或字体需要重新编码。
- 静态截图只能看到某个时间点，无法体现完整 loader/editor 流程和音频。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

### #972 [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader

- 原站：https://www.shadertoy.com/view/XtfXDN
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频纹理、频谱分析与音画映射、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1，sound 1；input texture 5，cubemap 1；预览 完整可预览

**为什么读它**

一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。

**做法拆解**

### 当前代码阅读 Image pass 加 Sound pass。Image 代码用 cueINCLOUDS、cueFLYIN、cueFRONTOF、cueTHREAT、cueFLYOFF 等时间点组织一段约 57 秒的镜头动画。dronePath、droneRotations、droneGunAni、cameraAni 共同控制无人机和相机；heatHaze、clouds、ground、overlay 则负责环境和镜头后效。 无人机本体由 mapDE 的 SDF 组合完成，包含球体、rounded box、prism、眼睛、枪臂和切割结构。rayMarch 不是只找一次最近命中，而是在无人机包围球附近收集多个 dStack/eStack 近似表面样本，再在主循环里按 alpha 累积渲染前后几层。mapCE 根据局部位置和法线返回金属、黑色枪体、红色眼睛、扫描发光等材质，并通过 emitionType 控制发光分支。 ### 教学拆解建议 - 标签建议：cinematic shader、cue sheet、SDF drone、stack raymarch、emission material、sound pass。 - 手册中应画出 cue -> path/rotation/camera/sound/effects 的统一时间轴。 - 可与单帧 SDF 角色区分：本条重点是镜头编排和多媒体同步。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、SDF 基元、布尔组合…

**独特亮点**

短片类 shader 可以先定义 cue 常量，再让路径、旋转、相机、特效都对齐这些时间点。；对复杂 SDF 角色，收集多个近似命中层再 alpha 合成，比单一命中更适合表现薄壳和局部透明效果。；材质函数可顺便设置 emission 类型，避免在主渲染里重新判断几何区域。；音频 pass 与画面共用节奏时，要把播放速度和 cue 长度一起维护。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#894 Homeward / 多 pass 峡谷飞行短片 shader、#624 My First Shader Sound / 完整的 shader sound 示例

**边界与注意**

- 镜头和模型高度绑定，单独抽出无人机模型并不容易。
- SDF 分支很多，局部修改容易影响材质识别和动画时间点。
- 画面依赖声音和完整时序，单张截图只能代表短片中的一个阶段。

### #214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...

- 原站：https://www.shadertoy.com/view/7lsGRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_audio_motion_blur）
- 技术标签：运动模糊、重投影与时域屏幕效果
- Pass/Input：pass common 1，image 1，sound 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 temporalSample() 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

**做法拆解**

### 当前代码阅读 这是 Common + Image + Sound 的 shader。Image pass 负责机械 SDF 和时间采样运动模糊，Sound pass 负责同步机械冲击/噪声。 关键路径： - Common pass 提供 getCamAngle()、旋转 erot()、smooth CSG、box/cylinder/round cone/segment 距离函数、cubemap tone mapping 等基础工具。 - partDistance(point, initialAngle, worldTime) 构造单个 piston/cam assembly：凸轮、外壳、支柱、关节、连杆、活塞头和切割孔洞都用 SDF/CSG 写出。 - sceneDistance(point, worldTime) 沿 z 方向重复 piston 部件，并把它限制在一个容器盒里。 - intersect() 先用 boxIntersect() 做包围盒裁剪，再 sphere trace 机械距离场；sceneNormal() 用 tetrahedral 采样求法线。 - sceneColor(uv, worldTime) 根据鼠标旋转相机，做最多 maximumBounces = 2 次反射/命中着色，背景取 cubemap，材质用 occlusion、法线和反射组合。 - temporalSample(coord, worldTime) 是运动模糊核心：temporalSamples = 16，每个像素在 iTimeDelta 快门区间内多次调用 sceneColor()，并结合 MSAA offsets…

**独特亮点**

真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。；机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。；视觉动画与声音可以共用一个时间函数，如这里的 getCamAngle()，保证节奏一致。；把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本、#624 My First Shader Sound / 完整的 shader sound 示例、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#634 Submerge / 水下氛围 shader

**边界与注意**

- 16 次 temporal samples 成本较高，低端设备或高分辨率下压力明显。
- Sound pass 只生成简单冲击/噪声，不是完整机械声学模拟。
- 本地视觉预览如果不启用 sound pass，只能验证图像和运动模糊，不能验证声音输出。

### #311 sound - acid jam / 完整的 Shadertoy Sound pass acid t...

- 原站：https://www.shadertoy.com/view/ldfSW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfSW2-sound_-_acid_jam.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_pass_acid_synth_deep_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Shadertoy 里“声音就是 shader 输出”的另一条路线：不是采样外部音乐，而是在 mainSound 中直接写合成器、节拍器和混音。 在学习地图里，它是音频章节的核心案例之一。读懂它以后，学习者会明白 GLSL 产声的几个基本部件：时间到节拍、音高到频率、谐波合成、包络、滤波、失真、鼓声瞬态、手工 echo 和视觉同步。

**做法拆解**

### 当前代码阅读 工程结构有两个 pass： | Pass | File | 作用 | |---|---|---| | Image | image.glsl | 绘制合成器面板、按钮、旋钮、电路纹理和示波器点阵 | | Sound | sound.glsl | 生成 acid bass、kick、hat、噪声特效、旋律音和 echo 混音 | ### Image pass 视觉端大量使用 2D SDF。box 画按钮和屏幕外框，f0/f1/f2 描述旋钮的圆形外壳、齿状边缘和指针槽。n0/n1/n2 用有限差分近似法线，再和固定 sun 做点乘，给旋钮一点伪 3D 高光。 button(out vec4 bcol, inout vec3 acol, vec2 uv, float i1) 是发光按键。它先用 box 得到方形圆角按钮的距离，再根据 i1 向 acol 加绿色指数辉光。pixel 函数里通过四个节拍量 i1..i4 控制四个按钮依次亮起： circuit(vec3 p) 是一个递归切分式电路纹理。它反复用伪随机平面切割空间，记录离切割线最近的距离，最后用很窄的 smoothstep 画出面板上的细线。右上角示波器不是读取 Sound pass 输出，而是用点阵网格和正弦曲线直接画出“正在发声”的仪表感。 ### Sound pass 声音端的入口是： 返回值是左右声道。全曲时间被折成 16 步序列： synth(float tseq, float t) 是 303 风格 bassline 核心。它先把当前步的小数部分当作音符包络时间 tnote，再用 nse(floor(tseq)) 为每一步生成伪…

**独特亮点**

GLSL Sound pass 可以把合成器、鼓机、编曲和混音写在同一个纯函数里。；ntof 是从 MIDI note 到频率的通用桥梁，适合程序化音序。；叠加谐波、共振滤波、包络和硬削波，是构造 acid bass 的关键组合。；鼓声可以用低频正弦、噪声瞬态和指数衰减快速搭建。；没有延迟缓冲时，可以重算 time；delay 的声音来模拟 echo。；Image pass 不一定读取音频，只要共享时间和节拍，也能画出可信的同步界面。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#624 My First Shader Sound / 完整的 shader sound 示例、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向

**边界与注意**

- NSPC=256 的谐波循环成本高，音质和性能需要取舍。
- 滤波器是频率响应近似，不是物理或电路级 303 模拟。
- 音序、段落和 UI 参数都写死在 shader 里，交互编辑能力有限。

### #506 Terminator / 图像压缩和 FM 音乐合成组合 shader

- 原站：https://www.shadertoy.com/view/MdSXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSXzG-Terminator.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_limited）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

**做法拆解**

### 当前代码阅读 Image pass 的重点是样本块图像压缩/合成。decodeBlock(bits) 从一个浮点数中解析 27 bit 数据：指数和尾数组合出 block 的 x/y 坐标以及亮度系数。decodeImage(uv) 把目标图像划成 20x20 block，宏 IMAGE_BEGIN/X/N 展开一大段压缩浮点常量，marchBlock 和 marchBlock4 在当前像素附近维护最多 4 个相邻 block 的 queue。 开启 DO_DEBLOCKING 时，代码会检测当前像素是否靠近 block 边缘，并用相邻 block 的采样坐标做平滑混合，减少块状断裂。每个 block 从 iChannel0 原图/纹理中取一小块 10x10 样本，再乘以解码出的 luma 系数，最终合成灰度肖像。 主函数再用 noise texture 做磁带横向扭曲、非对称偏移、左右冷暖色调、阴影细节、红眼发光、眼部高光、蓝色 tape distortion 和 CRT flicker。rhythm_pat 与 BPM/STEP 同步，让亮度随节奏变化。 Sound pass 则是完整 FM 合成。它定义 rhythm/lead/pad pattern，note2Freq、env_ad、unison 宏和多种 waveform；乐器包括 pad、bass、lead、drum、snare、bell。synthWave 按 pattern 混音，mainSound 叠加 delay、fade in/out、master volume，复现 Terminator 主题动机。 ### 学习拆解与改写 主学习章节…

**独特亮点**

小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。；去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。；Sound pass 与 image pass 共享节奏 pattern，能把画面亮度和音乐节拍绑定。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#447 [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader、#624 My First Shader Sound / 完整的 shader sound 示例、#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#638 Synthwave song (sound) / 完整 GPU synthwave 音画 demo

**边界与注意**

- Web 查看器可生成并播放 Sound pass；当前深读仍主要记录源码结构，没有做完整听感校验。
- 压缩数据与原图纹理强绑定，更适合作为 sizecoding 技巧而不是通用图像管线。

### #216 UI Test 4 / 纯 GLSL 的科幻 HUD 组件库式 shader

- 原站：https://www.shadertoy.com/view/7t3fzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/7t3fzs-UI_Test_4.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sci_fi_ui_sound）
- 技术标签：Shader GUI、编辑器与可视化工具
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 GLSL 的科幻 HUD 组件库式 shader。它通过解析几何和 SDF 组合出多块 UI 面板，同时附带一个很轻的 sound pass 测试音频输出。

**做法拆解**

### 当前代码阅读 Image pass 是一个 836 行的程序化 2D UI 绘制器。开头用 B()、Tri()、DF()、S() 等宏定义基础 SDF/抗锯齿工具；随后实现七段数码管字符 seg0..seg9() 和 drawFont()。中后段再组合出 barCode()、circleUI()、mainWave()、graph()、scifiUI()、triAnimatin()、randomDotLine()、slider()、bg() 等 UI 模块。 mainImage() 的逻辑是标准的 SDF 合成：先画背景网格，再分别计算 wave、中心圆环、小圆、图表、条码、滑杆和右侧面板的距离场，用 min() 合并形状，用 mix() 和 smoothstep() 把距离转换成白色线条。 Sound pass 只有 9 行：mainSound() 根据 time 和 samp 生成极低音量正弦信号，volume = 0.01。它更像 sound pass 管线测试，不参与 HUD 画面驱动。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Sound | sound | sound.glsl | - | - | ### 教学拆解建议 - 在前端详情页给该类 UI shader 增加源码函数快速跳转。 - 对 sound pass 做一次听感抽检，确认本地 WebAudio 输出不是静音。 - 可把 drawFo…

**独特亮点**

用 SDF 宏统一矩形、三角形、圆环和扇形，方便保持线宽一致。；七段数码管可以拆成可复用字符函数，适合 HUD、仪表盘和假数据界面。；UI 组件先各自返回距离，再在主函数中用 min() 合并，是维护大 HUD 的常见写法。；独立 sound pass 可以作为本地 sound 支持的轻量 smoke 样本。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#896 Frozen wasteland / 寒冷荒原 raymarch 场景、#624 My First Shader Sound / 完整的 shader sound 示例、#668 Music - Always With Me / Music - Always With Me 的价值在两个方向、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader

**边界与注意**

- 画面没有真实数据模型，所有图表和读数都是时间/hash 驱动的装饰。
- Sound pass 音量极低且不驱动画面，不能当作音乐可视化样本。
- 代码行数大，组件没有模块文件拆分；学习时应按函数块拆开看。

### #827 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本

- 原站：https://www.shadertoy.com/view/Xd2GW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2GW3-Industry_II_sound_.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound）
- 技术标签：球、平面、盒与解析最近命中、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。

**做法拆解**

### 当前代码阅读 代码结构为 Image + Sound，复杂度为 medium/high。Image 用多个 2D SDF/距离函数组成不同深度的平面剪影层，再用简单相机投影把这些层叠在一起；Sound 用噪声振荡器、相位包络和多 tap echo 生成机械节奏。 主要技术归类为：2D SDF silhouettes、parallax layer composition、inverse kinematics walk cycle、procedural pipes/gears/mech、Voronoi masking、procedural sound synthesis、noise percussion、echo delay。 - GLSL 行数：654 - GLSL 字节数：15237 - 主要函数名：circuit, echo, engine1, f1, gear, guy, hash, invk, layerA, layerB, layerC, layerD, mainImage, mainSound, mech, nse, phase, pip1, pip2, pip3, pipeset, plane, rand11, rand22, res, rotate, s, sig, tri, voronoi, walkw, wf2, wlk - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - deriva…

**独特亮点**

多个固定深度平面加 2D SDF mask，可以低成本做出类 3D 的 parallax 场景。；人物/机械步态可由旋转矩形和简单 IK 拼出，不需要骨骼系统或模型资源。；灰度层级比真实光照更适合剪影漫画风格：近景黑、远景浅灰即可建立空间。；程序音频中可用噪声、指数包络和周期 thump 快速塑造机械/工业质感。；echo 通过左右声道交替和多 tap delay 能显著增强空间感。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#291 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader、#624 My First Shader Sound / 完整的 shader sound 示例、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...

**边界与注意**

- Image 和 Sound 没有共享状态；画面节奏和声音只是风格一致，不是严格音画同步。
- 所有物体都是 2D mask 叠层，无法自由改变视角或做真实遮挡排序。
- Sound pass 需要本地 viewer 的 WebAudio/离线音频生成支持；静态截图只能验证视觉。

### #894 Homeward / 多 pass 峡谷飞行短片 shader

- 原站：https://www.shadertoy.com/view/Xllfzl
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xllfzl-Homeward.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：完整 Demo 的模块、镜头与叙事组织、Diffuse、Specular、Rim 与经验补光、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass buffer 2，common 1，image 1，sound 1；input buffer 4，texture 4，musicstream 1；预览 完整可预览

**为什么读它**

一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。

**做法拆解**

### 当前代码阅读 Buffer A 专门做每帧只需算一次的动画状态，把太阳方向、相机位置/目标、鸟的位置、朝向、拍翼、头部倾斜和转向等写到少量像素里。Common 提供 cameraPath 和相机矩阵。Buffer B 渲染峡谷地形、天空、云、阴影和鸟在地面上的投影。Image pass 读取 Buffer A 的状态后，用 featherBox、featherTailBox、map 和 marchScene 把鸟的身体、翅膀和羽毛作为 SDF 进行 raymarch，并叠加镜头光晕。 Sound pass 还用声道合成风声和鸟叫，Tract/crow 一类函数让声音与画面主题绑定。这个 shader 的结构很清楚：昂贵但全屏共享的动画参数先缓存，地形和鸟分开渲染，最后合成成穿越峡谷的一镜到底。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。 学习要点： - 对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。 - 主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。 - 地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境…

**独特亮点**

对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。；主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。；地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境。；声音 pass 能补足画面语义，特别适合飞行、天气和生物动作。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#634 Submerge / 水下氛围 shader、#896 Frozen wasteland / 寒冷荒原 raymarch 场景、#750 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地只采集静帧，没有评估完整镜头路径和声音同步。
- 由于画面主体是剪影，自动视觉分类容易漏掉 SDF 建模与动画状态设计。

### #946 Abandoned base / 带程序化音频的废弃基地走廊

- 原站：https://www.shadertoy.com/view/XsSSRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsSSRW-Abandoned_base.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。

**做法拆解**

### 当前代码阅读 Image pass 加 Sound pass。Image 中 xoffset(z) 让走廊中心随 z 缓慢左右摆动，getSectorId 每 12 个单位划分一个随机 sector。map 把空间折回当前 sector，组合倾斜盒壳、内盒差集、平行管道、水面、滴水波纹、可选天花圆柱缺口和旋转十字结构。mapMaterial 用同一几何返回材质 id。 intersect 先做 128 步主 raymarch，命中后计算法线并发射一次反射光线，最多 64 步。shade 根据 sector hash 选择灯位置和颜色，用三向纹理、bump、AO、soft shadow、距离雾和水面反射系数组织材质。Sound pass 复用 sector 概念，合成 lamp buzz、ceiling wind 和 step/drop 类脉冲，并按 z 位置混合前后几个 sector 的声音。 ### 教学拆解建议 - 标签建议：sector corridor、SDF 走廊、水面反射、程序化声音、空间音频同步、黑边短片。 - 手册中应画出视觉 sector 与 sound sector 共享 getSectorId 的关系。 - 可与纯视觉 tunnel 区分：本条重点是场景重复、反射和 sound pass 联动。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。 学习说明： …

**独特亮点**

走廊类场景适合用 mod(z, sectorLength) 做局部重复，再用 sector hash 控制差异。；主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。；视觉 sector 和声音 sector 共用 id，可以让程序化音频跟空间结构同步。；黑边构图、固定前进相机和雾能强化“短片镜头”感。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#634 Submerge / 水下氛围 shader、#332 Music - Pirates / 以程序音乐为核心的 shader

**边界与注意**

- 反射只追一次，水面多次反射和折射被简化。
- 固定镜头和黑边构图很强，交互自由视角下可能暴露重复结构。
- Sound pass 与画面参数耦合，单独复用画面时需要清理音频逻辑。

### #979 [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻

- 原站：https://www.shadertoy.com/view/XtlSD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtlSD7-_SIG15_Mario_World_1-1.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_sprite_crt_mario_remake_quality）
- 技术标签：CRT、Glitch、像素化与显示设备模拟、小游戏、规则系统与状态机
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。

**做法拆解**

### 当前代码阅读 Image pass 超过 1400 行，Sound pass 431 行。视觉部分用 SPRITE_DEC 宏从压缩数字中解码 sprite 像素，分别实现砖块、山、管道、云、蘑菇、敌人、Mario、城堡等。DrawGame 根据 time 计算世界滚动、Mario 跳跃/落地/旗杆等剧情位置，再按世界坐标绘制关卡元素。最后 CRTCurveUV、DrawVignette、DrawScanline 添加老电视显示效果。 声音部分用方波、正弦、锯齿和噪声合成 NES APU 风格音色；OverworldMelody/Harmony/Bass/Drums 编排主旋律、和声、低音、鼓点，GameSounds 加金币、跳跃等音效。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。 学习说明： 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 学习要点： - 这条是 shader 内复古媒体管线案例，包含 sprite 解码、关卡时间轴、Sound pass 和 CRT 后期。 - SPRITE_DEC/SPRITE_DEC2…

**独特亮点**

小 sprite 可压缩进数字常量，用宏按像素解码。；关卡复刻可以用 world coordinate 加时间脚本，不必保存游戏状态。；CRT 曲面、扫描线和暗角能快速统一复古显示风格。；Sound pass 可以独立复刻 chiptune 多声部结构。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#876 SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器、#404 E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader、#894 Homeward / 多 pass 峡谷飞行短片 shader

**边界与注意**

- 这是具体商业游戏场景复刻，分类时应标为“复刻/致敬/教学”。
- 逻辑是时间轴动画，不是完整可玩游戏引擎。
- 代码体量大，单独复用需要拆出 sprite、timeline、sound 三部分。

### #157 starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...

- 原站：https://www.shadertoy.com/view/4sSSWz
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSSWz-starDust.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

**做法拆解**

### 当前代码阅读 Image pass 分成 drawEffect 和 drawLogo。drawEffect 使用 plane intersection、时间驱动相机、视场和弯曲变换，在多个平面/几何片上画出高速穿梭的暗色线性结构。drawLogo 把 AND'14 bitmap 以像素方式绘制在右下。主函数把二者混合。 Sound pass 是完整 chiptune/acid 风格合成器：有 drum/snare/bass/lead pattern，saw、square、noise 波形，sequencer、包络、IIR filter、compress 和 mainSound。描述说这是一次在 Shadertoy 里做 demoscene production 的尝试，音画必须一起理解。 ### 教学拆解建议 - 教学书中单列 demoscene intro 音画结构：视觉时间轴、logo、sequencer、合成器。 - 可补 64 秒时间轴节点，解释为什么静帧不足以评价该 shader。 - 前端标签建议补 demoscene-intro、procedural-soundtrack、bitmap-logo、timeline-visuals、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：综合案例。 学习说明： 一个 Shadertoy demoscene intro。它用时间驱动的平面相交和…

**独特亮点**

intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。；位图 logo 可以用少量整数/bit 操作直接嵌入 shader。；平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。；程序化音乐可按 pattern、waveform、filter、compress 分层整理。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#506 Terminator / 图像压缩和 FM 音乐合成组合 shader、#896 Frozen wasteland / 寒冷荒原 raymarch 场景

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。

### #332 Music - Pirates / 以程序音乐为核心的 shader

- 原站：https://www.shadertoy.com/view/ldXXDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldXXDj-Music_-_Pirates.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sound_pass_program_music_pirates_quality）
- 技术标签：波面、海洋、水滴与水面光学
- Pass/Input：pass image 1，sound 1；input texture 2；预览 完整可预览

**为什么读它**

一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。

**做法拆解**

### 当前代码阅读 Image pass 只有 73 行，用 fbm 生成海面反射/天空/月亮，作为音乐可视背景。Sound pass 278 行，作者说明这是比 Mario shader 更紧凑的音乐编排策略，支持同一 channel 内 polyphony。 instrument(freq,time) 合成主音色；doChannel1、doChannel2 用宏 D(a) 累加时间片，把大量 note duration 压缩成紧凑序列。每个音符触发时把对应频率传给 instrument，再由 mainSound 以左右声道不同权重混合两个 channel。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：水体与海面。难度 4，定位：案例样本。 学习说明： 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 学习要点： - Sound pass 可以用 duration 累加宏压缩长乐谱，把大量音符触发点写成紧凑的时间片扫描。 - 同一个 channel 内也能做 polyphony：为不同频率分别判断当前时间是否落在音符段，再把结果叠加给 instrument。 - 图像不必复杂，短小的月夜海面足够承载音乐主题；本例的主学习对象是程序音乐而不是海面渲染。 - 多 channel 通过左右声道不同权重混合，可以营造简单空间感，也让旋律与…

**独特亮点**

Sound pass 可以用 duration 累加宏压缩长乐谱。；图像不必复杂，简单月夜海面足够承载音乐主题。；多 channel 通过左右声道不同权重混合，可以营造空间感。；用 fbm 月面/海面反射能快速做出“海盗/航海”氛围。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#946 Abandoned base / 带程序化音频的废弃基地走廊、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#634 Submerge / 水下氛围 shader

**边界与注意**

- 音符序列硬编码，可编辑性弱。
- 图像和音乐耦合较浅，视觉不随音符结构明显变化。
- 主要价值在音乐编码，不应只按“海面 shader”分类。

### #361 Soap bubbles 2D / 绿色背景上的多层透明肥皂泡

- 原站：https://www.shadertoy.com/view/llsSDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/llsSDf-Soap_bubbles_2D.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_soap_bubbles_sound）
- 技术标签：Voronoi、Worley 与最近特征点搜索、Value、Gradient、Perlin 与 Simplex Noise
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个“2D cellular bubbles + shader music”的组合样本。视觉侧适合学习用 Voronoi/Cell 查找生成泡泡群，音频侧适合学习 Shadertoy mainSound() 里用宏编排旋律和低音。

**做法拆解**

### 当前代码阅读 Image pass 的核心是 Cells(p, move, numCells, count, blur)。它在当前网格和邻近 3x3 单元中寻找最近的随机泡泡中心，hash2a(rr, iTime * 0.1) 让每个单元中心随时间平滑漂移；count 控制保留概率，blur 控制多次偏移采样形成柔化边缘。 booble(te, pos, numCells) 根据点到泡泡中心的距离生成泡泡膜、边缘和内部噪声颜色。它混合 noise2 和 noise3，用高次 pow() 压出亮点和细线，并在边缘处叠加白色高光。mainImage() 叠加 6 组不同密度、偏移和模糊半径的 Cells()，由粗到细构成多尺度泡泡层；局部命中泡泡时还会轻微扰动全局 uv，制造折射感。 Sound pass 是纯 GLSL 合成。Instr1 和 Instr3 是衰减钢琴类音色，Instr2 是低频 bass。PathPiano1()、PathPiano2() 用宏 PI1、PI2、PI3 编排 64 步循环乐句，mainSound() 叠加延迟声道和低音行，输出 stereo。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | | Sound | sound | sound.glsl | - | - | ### 教学拆解建议 - 前端主题补充 sound-pass, cellular-bubbles, procedural-music,…

**独特亮点**

多组 cell 层以不同速度、密度和 blur 叠加，可以快速获得丰富泡泡层次。；最近 cell 中心查找不只可做距离场，也可返回局部坐标给泡泡材质函数。；泡泡膜的高光可以用噪声高次幂和边缘距离共同控制。；Sound pass 可用小型乐器函数和宏，把固定小节序列写成可维护的循环乐句。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#624 My First Shader Sound / 完整的 shader sound 示例、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader、#702 Rubik's Ball / “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本

**边界与注意**

- 泡泡是 2D 屏幕空间纹理，没有真实厚度、碰撞或上升流体。
- 颜色和高光主要依赖经验噪声，真实肥皂膜干涉效果有限。
- Sound pass 能生成音乐，但本地听感还需要在浏览器播放链路中单独抽检。

### #896 Frozen wasteland / 寒冷荒原 raymarch 场景

- 原站：https://www.shadertoy.com/view/Xls3D2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xls3D2-Frozen_wasteland.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_frozen_wasteland_soundscape）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。

**做法拆解**

### 当前代码阅读 这是 Image pass 加 Sound pass 的场景。Image pass 中 height/camHeight 生成大尺度地形起伏，vine 实际上给场景添加长条状起伏/冰脊结构；map 把地形高度、两组 vine 和三维噪声组合成距离场。这里的地表不是 mesh，而是高度场/SDF 混合。 march 在前进时不仅找地表，还在每个步进位置调用 fogmap 累积漂移雾量，所以雾会在靠近物体、步长较小的区域更厚。命中后用 normal、bump、shadow、Occ、Sky 和远雾合成冷色光照。Sound pass 生成噪声、风声/脚步感的合成音频，使这个 shader 不是纯视觉条目。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。 学习说明： 一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。 学习要点： - height/camHeight 提供大尺度雪地地形，vine 叠出长条冰脊/峡谷结构，map 再把高度场、SDF 条带和 3D 噪声合成可 march 的荒原。 - march 在找地表的同时调用 fogmap 累积漂移雾量，因此雾与步进路径、地形细节和距离自然绑定。 - 命中后的 normal、bump、shadow、Occ 和冷色 Sky 共同压出冰雪荒地的低对比、低温感。 …

**独特亮点**

地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。；高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。；Sound pass 可为环境 shader 添加可学习的“氛围声音”维度。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#634 Submerge / 水下氛围 shader、#191 Xyptonjtroz / 外星尘雾地表场景、#946 Abandoned base / 带程序化音频的废弃基地走廊

**边界与注意**

- 雾与雪不是物理散射模拟，主要是视觉经验公式。
- 地形材质较统一，缺少岩石、冰面、积雪层的明确分层。
- 代码保留了作者改造说明，后续整理时需要把原始思路、当前实现和可复用结构分开标注。

### #919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader

- 原站：https://www.shadertoy.com/view/Xsd3zf
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xsd3zf-Miracle_Snowflakes.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个带静音 sound 草稿遗留的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中；sound pass 保留了歌曲改编和合成器结构，但当前版本实际未输出音乐。

**做法拆解**

### 当前代码阅读 Image pass 用噪声和 raymarch/raycast 混合生成多层雪花。map(vec2 rad) 负责生成单个雪花的二维径向/六角纹理，distObj 根据位置、射线和随机 seed 找到雪花距离/交点，filterFlake 对当前雪花做法线、光照和透明叠加。主函数在多个空间层中旋转、平移、缩放雪花，让近大远小的冰晶填满画面。 Sound pass 非常长，注释开头写了 Katy Perry - Firework，后面保留音符常量、FM/operator 合成器、filter、pattern 和多个 instrument 函数。不过当前归档源码里 mainSound 的主要 pattern 调用都被注释，最后返回初始化的 r=vec2(0)，所以它更像“保留了歌曲改编草稿的静音 sound pass”，不能当作当前可播放音乐。 ### 教学拆解建议 - 教学书中把视觉放进“雪花/冰晶程序图案”，把 sound pass 放进“禁用/版权引用音乐草稿”警示。 - 可补六角对称折叠如何生成雪花枝晶的示意。 - 前端标签建议补 procedural-snowflakes、hexagonal-ice-crystal、disabled-sound-pass、referenced-song-risk。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。 学习说明： 一个带静音 sound 草稿…

**独特亮点**

单个雪花可由径向坐标、噪声和六角对称组合生成。；多层随机 seed、旋转和深度排序能把少量雪花函数扩展成丰富雪景。；透明叠加时保留远近 blur/亮度差异，能增强空间感。；sound pass 的乐器/pattern 结构可以作为程序化音乐架构样例。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#634 Submerge / 水下氛围 shader、#214 Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p...、#750 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader

**边界与注意**

- 源码中未看到明确许可声明。
- Sound pass 明确引用 Katy Perry
- Firework，即使当前近似静音，也存在歌曲/旋律版权语境，不能当作无约束音乐素材。

### #191 Xyptonjtroz / 外星尘雾地表场景

- 原站：https://www.shadertoy.com/view/4ts3z2
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ts3z2-Xyptonjtroz.md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：4 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_low_sample_dust_fog_alien_landscape_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场、fBM、Ridged 与多频分形信号、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

**做法拆解**

### 当前代码阅读 Image pass 是 raymarch 几何 + 7 层体积雾。map 把基础地面高度、随机球体和两组 vine 管状结构用 smooth min 组合起来。march 做普通距离场推进。 更有特色的是 fog：它只采样 7 次 fogmap，使用 triangle noise 生成贴地尘雾，并根据当前射线距离和几何命中距离 mt 平滑混合，避免雾层穿过实体时出现硬接缝。表面还用 bnoise 做程序 bump，用 curv * fresnel 生成边缘 glow。Sound pass 由 Dave Hoskins 的噪声合成音组成。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：大型场景组织、材质 ID、模块化与镜头、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。 学习说明： 一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。 学习要点： - 这篇的主角是空气，不是几何；SDF 地面、球体和藤蔓只提供遮挡轮廓，低采样尘雾负责空间厚度和异星氛围。 - 7 层体积尘雾成立的关键是采样分布和命中距离融合：靠近实体时用几何深度收住雾，避免雾层穿过物体。 - triangle noise 比普通平滑噪声更适合快速烟尘，因为它容易形成颗粒、条纹和不稳定的贴地流动感。 - 曲率、fresnel 和青绿色 glow 是低成本 SDF 表面的补光手段，可以让抽象几何获得湿润、外星或生物质感。 - …

**独特亮点**

体积尘不必高采样，按几何命中距离渐入可减少穿帮。；triangle noise 适合做快速烟尘/雾层。；曲率和菲涅尔可以给 SDF 表面补发光边缘。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#634 Submerge / 水下氛围 shader、#896 Frozen wasteland / 寒冷荒原 raymarch 场景、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader

**边界与注意**

- 颜色和构图很依赖固定相机路径。
- 物体语义抽象，不适合当“明确生物/植物”样本。
- 源码为 CC BY-NC-SA，本地分析可以，后续公开复用要过滤。

### #750 Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader

- 原站：https://www.shadertoy.com/view/WfcGWj
- 深读：[doc](../../../01-深读源文档/逐篇分析/WfcGWj-Trailing_the_Twinkling_Tunnel_...md)
- 学习位置：10 交互、音频与 Shader 应用 / Sound Pass、振荡器与程序编曲
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_gyroid_tunnel_audiovis_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。

**做法拆解**

### 当前代码阅读 Image + Sound。描述里标明 CC0。Image pass 很短，是一种代码高尔夫式 raymarch：核心 g/gyroid 距离函数用三角函数组合出周期性孔洞曲面，主循环沿视线前进，把坐标随深度扭转、重复、缩放，并在 y 方向做镜像来得到地面/反射感。 画面色彩来自距离场、步进累积、深度雾和几组暖色/冷色混合，亮点和高光主要由接近曲面时的距离响应产生。Sound pass 同样很短，用紧凑的 harmonic/节拍表达式生成伴随音轨，因此这个作品本质上是一个完整的 audiovis shader。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线。难度 3，定位：案例样本。 学习说明： 一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。 学习要点： - g(p,s) 用 gyroid 三角函数组合生成周期性洞穴/隧道截面，是极短代码里的主要几何来源。 - 沿 z 推进相机、随深度旋转/扭曲采样坐标，可以把静态周期结构变成穿行隧道。 - q.y = abs(q.y + .1) 将下半空间镜像成类似水面/地面反射，是低成本增强空间感的办法。 - 两个尺度 gyroid 的差值能生成薄壳和细…

**独特亮点**

Gyroid 距离函数可以用很少代码生成丰富的洞穴/隧道截面。；沿深度旋转或扭曲采样坐标，可以让静态周期结构产生前进感。；将 y 方向镜像为“反射地面”，是低成本增强空间感的办法。；CC0 描述让它更适合作为可公开复用的技法样本。

**学习动作**

- 在源码中定位“Sound Pass、振荡器与程序编曲”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#634 Submerge / 水下氛围 shader、#919 Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader、#730 Everything's A Caustic / “流体场驱动焦散”的多 pass shader、#254 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...

**边界与注意**

- 代码极度压缩，可读性弱，适合学习效果构造，不适合直接当工程模块。
- 几何是抽象 gyroid 曲面，不对应真实洞穴模型。
- Sound pass 在当前报告中只做代码级理解，没有导出音频文件或做完整听感验证。
