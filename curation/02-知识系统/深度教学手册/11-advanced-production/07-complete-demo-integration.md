# 11.7 完整 Demo 的模块、镜头与叙事组织

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

综合相机、几何、材质、体积、后期、时间轴和性能预算。

## 学习定位

### 要掌握的概念

- 完整 Demo 的模块、镜头与叙事组织
- 综合相机、几何、材质、体积、后期、时间轴和性能预算。

### 练习目标

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 复刻与 Demoscene 工程分层读法

复刻和 demoscene 案例的学习价值在“限制内重建系统”，不是只看它像不像原作：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 经典游戏空间 | #144 Quake Introduction、#375 E1M1 - Hangar、#52 Mario World 1-1 | 关卡结构、碰撞/相机、贴图替代、像素风约束和固定资产的程序化重建。 |
| 复古驾驶/飞行 | #280 Speed Drive 80、#471 Oblivion | 时间轴、道路/隧道重复、后处理、音乐节拍和镜头推进。 |
| Intro 复刻 | #534 Unreal Intro、#699 Brainfiller | 原作镜头语言、路径追踪/体积/音频合成和多段落结构。 |
| 模拟器/Loader | #593 SHTOY128、#526 Terminator | 字符屏、压缩图像、FM 音乐、低分辨率输出和平台风格重现。 |
| 电影场景 | #631 Fight Club End Scene | 场景识别度来自构图、调色、运动和关键元素，而不一定来自完整几何。 |

复刻案例适合做“拆解练习”：先列原作必须保留的视觉信号，再看 shader 用哪些低成本近似替代模型、贴图、动画和音频资产。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #631 [SH16B] Mach 1 / 超音速车音画短片 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mach1_shortfilm_sound） | 一个超音速车音画短片 shader。它用 cubemap、四个 buffer、image 后期和 Sound pass 组织 Thrust SSC 风格车辆、沙漠跑道、镜头时间轴、尾尘、景深、运动模糊、bloom 和程序合成音，展示 sh… | [doc](../../../01-深读源文档/逐篇分析/MttGz4-_SH16B_Mach_1.md) |
| #185 Planet Shadertoy / 程序化行星飞行 demo | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_large_planet_pipeline_quality） | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 | [doc](../../../01-深读源文档/逐篇分析/4tjGRh-Planet_Shadertoy.md) |
| #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。 | [doc](../../../01-深读源文档/逐篇分析/ls2SDD-Unreal_Intro.md) |
| #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。 | [doc](../../../01-深读源文档/逐篇分析/Ms2fWW-_SH17B_HellCarting.md) |
| #73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 已深读，已有二次复查记录（reviewed_visual_and_code_ocean_cloud_cube_taa_preview_gap） | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场… | [doc](../../../01-深读源文档/逐篇分析/4dSBDt-Enscape_Cube.md) |

### 横向比较顺序

- 混合场景查询与代理加速：2 个。先读 #185 Planet Shadertoy / 程序化行星飞行 demo、#631 [SH16B] Mach 1 / 超音速车音画短片 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 完整场景与异构模块组织：2 个。先读 #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 随机采样与跨帧时间积分：1 个。先读 #73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。

本章学习目标：综合相机、几何、材质、体积、后期、时间轴和性能预算。

## 本章技术分布

- Shader 数量：5
- 难度范围：4-5
- 角色结构：封顶 4，案例 1
- 预览能力：完整可预览 5
- 整理质量：初次深读 5，二次复查 5，二次审计候选 5

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 波面、海洋、水滴与水面光学 | 2 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| Sound Pass、振荡器与程序编曲 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 光学深度、大气散射与行星天空 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 随机采样、跨帧累积与历史有效性 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 混合场景查询与代理加速（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 Sound Pass、振荡器与程序编曲、包围代理、分层查询与混合加速、波面、海洋、水滴与水面光学。 本章目标仍然是：综合相机、几何、材质、体积、后期、时间轴和性能预算。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #185 Planet Shadertoy / 程序化行星飞行 demo | 5 | 封顶 | 大场景可以拆成独立求交模块，再由 maxd 控制遮挡顺序。；根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。；环带可以用 hash + 体素步进生成小行星群… |
| #631 [SH16B] Mach 1 / 超音速车音画短片 shader | 5 | 封顶 | 用一份 SceneState 同步车辆动力、相机剪辑、尾尘强度和音频参数，能避免音画各自漂移。；把相机状态写进 buffer 的前几个像素，可让后续 pass 做 reproje… |

### 完整场景与异构模块组织（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 高度场步进、割线与单值表面求根、火焰、等离子与燃烧密度场、扭曲、弯曲、位移与非严格距离场。 本章目标仍然是：综合相机、几何、材质、体积、后期、时间轴和性能预算。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 4 | 案例 | 路径函数可以从噪声纹理采样，快速得到比纯三角函数更不规则的轨道。；对隧道飞行效果，重复单元加沿 ray 累计颜色比完整建模更省代码。；music stream 即使只做轻量调制，… |
| #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 5 | 封顶 | 复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。；固定镜头动画适合用手写时间段和 smoothstep 拼接，稳定复刻原片节奏。；复古材… |

## 案例详解

### #631 [SH16B] Mach 1 / 超音速车音画短片 shader

- 原站：https://www.shadertoy.com/view/MttGz4
- 深读：[doc](../../../01-深读源文档/逐篇分析/MttGz4-_SH16B_Mach_1.md)
- 学习位置：11 随机积分、优化与完整作品 / 完整 Demo 的模块、镜头与叙事组织
- 难度与角色：5 / 封顶，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mach1_shortfilm_sound）
- 技术标签：景深、CoC、Bokeh 与镜头采样、Sound Pass、振荡器与程序编曲、卷积、模糊、Bloom 与邻域核、运动模糊、重投影与时域屏幕效果、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass buffer 4，cubemap 1，image 1，sound 1；input texture 9，buffer 8，cubemap 1，music 1；预览 完整可预览

**为什么读它**

一个超音速车音画短片 shader。它用 cubemap、四个 buffer、image 后期和 Sound pass 组织 Thrust SSC 风格车辆、沙漠跑道、镜头时间轴、尾尘、景深、运动模糊、bloom 和程序合成音，展示 shader 内完成短片级音画工程的做法。

**做法拆解**

### 当前代码阅读 这是一个 cubemap + 四个 buffer + image + sound 的大型 shader 工程，GLSL 总量约 4k 行。Cube A 先生成环境贴图；Buffer B 是主场景，Scene_GetDistance、Scene_Trace、Scene_GetSurfaceInfo 和 Scene_GetColorAndDepth 负责车辆、沙漠、天空、反射和尾尘；Buffer C 根据当前/上一帧相机状态做 reprojection、motion blur 和 CoC 景深；Buffer D 做低分辨率 bloom 并带历史衰减；Image pass 合成主画面、bloom、蓝图过场、tone map、暗角和轻微 RGB 偏移。 GetSceneState 是全片核心调度器。它用 Sequence_Next 把时间切成多个镜头段，CarInt_Update、CarInt_GetDisplacement 和 CarInt_GetVelocity 维护车辆位置与速度，再同步设置 fThruster、fDustTrail、相机位置、FOV、光圈和抖动。也就是说，车辆运动、镜头剪辑、尾尘和声音不是彼此独立的特效，而是由同一份时间轴状态驱动。 Sound pass 是程序音频。GetMixerValues 根据摄像机、声源和耳朵位置计算距离衰减、左右声道 pan 和每耳 Doppler offset；GetSource0Sample 用车速调制发动机噪声与锯齿波，GetSource1Sample 用推进器强度调制喷射噪声，FBoom(time - 61.85) 生成音爆。metadata…

**独特亮点**

用一份 SceneState 同步车辆动力、相机剪辑、尾尘强度和音频参数，能避免音画各自漂移。；把相机状态写进 buffer 的前几个像素，可让后续 pass 做 reprojection、motion blur 和景深。；高速感不只靠模型移动，还要叠加低 FOV 长焦、相机抖动、深度景深、尾尘和径向/时间模糊。；Sound pass 可以直接复用视觉里的时间轴和物理量，生成与画面一致的发动机声、喷射声和音爆。；蓝图过场、主渲染、bloom 和最终调色分 pass 组织，适合大型 shader 短片维护。

**学习动作**

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#185 Planet Shadertoy / 程序化行星飞行 demo、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

**边界与注意**

- 工程体量很大，适合作为 capstone 读法，不适合初学者逐行照抄。
- 视觉预览即使可跑，也只能验证图像部分；Sound pass 需要单独导出或监听才能完整评估。
- metadata 中存在 music 输入槽，但当前代码没有把它作为视觉 FFT 采样，不能按音乐可视化案例来学。

### #185 Planet Shadertoy / 程序化行星飞行 demo

- 原站：https://www.shadertoy.com/view/4tjGRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tjGRh-Planet_Shadertoy.md)
- 学习位置：11 随机积分、优化与完整作品 / 完整 Demo 的模块、镜头与叙事组织
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_large_planet_pipeline_quality）
- 技术标签：星空、星云、行星与弯曲射线路径、波面、海洋、水滴与水面光学、光学深度、大气散射与行星天空、包围代理、分层查询与混合加速、Sound Pass、振荡器与程序编曲
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。

**做法拆解**

### 当前代码阅读 Image pass 超过 1400 行，Sound pass 生成风声。场景由多个成熟模块拼合：星空、行星球体、环带小行星、海面、地形、大气散射、镜头光斑和相机路径。 cameraPath 按时间段插值相机位置、目标和 up 向量。mainImage 先生成星空，再调用 renderPlanet，然后用 renderAtmospheric 叠大气。renderPlanet 根据相机是否接近表面切换细节：远处看球体和云/海/地形整体，近处调用 renderTerrain 或 renderSea。环带部分用 DDA 式体素遍历和 hash 分布小天体，不是贴一张环纹理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：星空、星云、行星与宇宙尺度、水体与海面、地形、山谷、沙漠与自然场景。难度 5，定位：综合案例。 学习说明： 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 学习要点： - 先读质量宏，再读视觉模块：海面步数、地形步数、环带体素步数、fbm 层数和大气采样数共同决定它能不能在本地跑出完整效果。 - maxd 是全场景遮挡管理器，星空、行星球面、近景海面/地形、大气和环带都通过当前最近距离决定是否继续覆盖画面。 - 行星尺度不能只靠一个 marcher 硬撑，远景球体/云层/陆海色与近景 renderSea、renderTerrain …

**独特亮点**

大场景可以拆成独立求交模块，再由 maxd 控制遮挡顺序。；根据相机高度切换远景球体和近景地形，是行星 shader 的关键技巧。；环带可以用 hash + 体素步进生成小行星群，避免依赖模型资产。；Sound pass 可用噪声生成风声，给飞行场景补足沉浸感。

**学习动作**

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#631 [SH16B] Mach 1 / 超音速车音画短片 shader、#73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

**边界与注意**

- 本地截图有接缝/黑带瑕疵，需要后续用更高质量宏或原站环境复核。
- 代码体量大且混合了多个作者技术，后续重用必须保留来源和许可证约束。
- 这类综合场景不适合直接作为“单一技巧”训练样本，应拆成行星、大气、海面、环带等子主题理解。

### #371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻

- 原站：https://www.shadertoy.com/view/ls2SDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/ls2SDD-Unreal_Intro.md)
- 学习位置：11 随机积分、优化与完整作品 / 完整 Demo 的模块、镜头与叙事组织
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：小游戏、规则系统与状态机、火焰、等离子与燃烧密度场、CSG、Smooth Blend 与距离布尔、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。

**做法拆解**

### 当前代码阅读 单 Image pass，外加一张噪声纹理输入。作者注释说明它复刻 Unreal 1998 intro，几何来自 Unreal level brush 的转换，大部分是 cuboid、CSG 和平面裁剪。 材质侧先定义一组程序化纹理：smoothNoise2 从 iChannel0 取噪声，flagTexture 生成飘动红旗，brickt/brickt2/brickt3 生成不同砖块图案，tex_Roof/tex_wrck/tex_wmbrrw/tex_nfloor6/tex_wmcs 分别处理屋顶、岩石、墙面和地面等材质。 几何侧以 cuboid(p,a,b) 为基础。smallerTower0/smallerTower、tower0/tower 把多个 cuboid 和裁剪平面组合成塔楼。scene 是大段自动生成的 CSG 结构，混合了墙体、楼板、塔、洞口和远处限制平面；sceneMaterial 根据位置和距离判断材质 id。 cameraPoint(t,pos,rot) 手工定义约 29 秒循环路径，用多段 smoothstep 控制位置和角度变化，模拟原 intro 的飞行镜头。主函数根据时间取得相机姿态，构造 ray 后从 t=70 开始 march，最多 130 步。 命中后通过邻近距离差估计表面方向和材质坡度，再按材质采样对应程序化纹理。光照包含 AO、硬编码主光、阴影、雾、天空云层 fallback、旗帜平面、火把 flame 和反射亮斑。最终画面不是单纯 SDF demo，而是把大量关卡 brush、纹理函数和镜头脚本合成成完整怀旧场景。 ### 教学拆解建议 - 标签…

**独特亮点**

复杂硬表面场景可以由外部关卡/brush 数据转换成 shader 里的 CSG 表达式。；固定镜头动画适合用手写时间段和 smoothstep 拼接，稳定复刻原片节奏。；复古材质不必高精贴图，砖块函数、噪声和坡度判断就能生成足够风格化的表面。

**学习动作**

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#631 [SH16B] Mach 1 / 超音速车音画短片 shader、#73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#185 Planet Shadertoy / 程序化行星飞行 demo、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

**边界与注意**

- scene 中大量自动生成代码可维护性较低，适合复刻作品，不适合手工长期迭代。
- 几何和材质强绑定，换一个场景需要重新生成大段 CSG。

### #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

- 原站：https://www.shadertoy.com/view/Ms2fWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2fWW-_SH17B_HellCarting.md)
- 学习位置：11 随机积分、优化与完整作品 / 完整 Demo 的模块、镜头与叙事组织
- 难度与角色：4 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：运动模糊、重投影与时域屏幕效果、扭曲、弯曲、位移与非严格距离场、曝光、Tone Mapping、Gamma 与调色、高度场步进、割线与单值表面求根、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input cubemap 1，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。

**做法拆解**

### 当前代码阅读 单 Image pass，输入包括 cubemap、噪声纹理和 music stream。Path(x) 从纹理里采样得到路径偏移，宏 S(x) 把 z 位置映射成隧道中心的横向摆动。主函数里 p.z += iTime*8，相当于相机不断向前推进。 核心循环从 i=1.5 递减，每次根据当前点的 z 和纹理噪声调整木梁间隔，再用 abs(mod(c=p+S(p.z),8)-4) 得到重复隧道单元。r 标记梁柱区域，s 从 cubemap/纹理采样出粗糙明暗，距离项 x=min(t.x+f,t.y)-s.x*(1-r)-r*.8 同时描述洞壁和横梁。随后沿视线 p -= d*x*.5 推进并累计红橙色。 它不是严格的长距离 SDF 物理渲染，更像压缩体积步进：用重复结构和颜色权重在循环中堆出高速穿行的隧道。 ### 教学拆解建议 - 可补“压缩隧道 shader 变量解包”短页。 - 本地预览应优先录制动图或短视频，静帧不足以体现速度感。 - 前端源码重点跳转 Path()、S 宏、主循环距离项 x 和输出公式。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 4，定位：案例样本。 学习说明： 一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。 学习要点： - 这类压缩 shader 要先解包坐标系：P…

**独特亮点**

路径函数可以从噪声纹理采样，快速得到比纯三角函数更不规则的轨道。；对隧道飞行效果，重复单元加沿 ray 累计颜色比完整建模更省代码。；music stream 即使只做轻量调制，也能给比赛 shader 增加现场反馈入口。

**学习动作**

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#631 [SH16B] Mach 1 / 超音速车音画短片 shader、#73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#185 Planet Shadertoy / 程序化行星飞行 demo

**边界与注意**

- 代码高度压缩，变量语义弱，不适合作为清晰工程模板直接复用。
- 场景主要靠颜色和重复节奏成立，几何细节在静态截图里不如运动中明显。

### #73 Enscape Cube / 海面体积云与漂浮立方体的综合渲染器

- 原站：https://www.shadertoy.com/view/4dSBDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dSBDt-Enscape_Cube.md)
- 学习位置：11 随机积分、优化与完整作品 / 完整 Demo 的模块、镜头与叙事组织
- 难度与角色：5 / 封顶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_ocean_cloud_cube_taa_preview_gap）
- 技术标签：波面、海洋、水滴与水面光学、卷积、模糊、Bloom 与邻域核、云、烟、雾的多尺度密度场、随机采样、跨帧累积与历史有效性、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 3，image 1；input buffer 4，texture 3，volume 1；预览 完整可预览

**为什么读它**

一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外渲染画面”，而不是某个孤立公式。

**做法拆解**

### 当前代码阅读 这是多 pass 工程型 shader。Buffer A 是主场景，包含云、海水、天空、立方体、反射和水面相互作用。clouds 使用 weather/noise 纹理建云密度：先用大尺度 weather map 决定云团覆盖，再用 3D fbm 切出云边；skyRay 沿大气层 raymarch 云并用 lightRay 从采样点朝太阳方向估计透射光，phase function 使用作者拟合的云散射曲线。 水面来自 TDM Seascape 风格的 sea_octave 和 mapWater。heightMapTracing 用海面高度函数做迭代交点查找，getNormalWater 用高度差分求法线。getSeaColor 是海面可信度的核心：它先算菲涅尔，再决定反射天空还是反射立方体；如果 ray 命中水下/水面附近的 cube，还会走折射路径，把黄色立方体颜色按水体吸收混入海水。泡沫由法线和 cube 入口附近的距离场共同控制。 立方体不是模型资源，而是 map 中多个 round box SDF 拼出的 2x2x2 logo。setupCubeForm 采样三个局部水面高度，估算 X/Z 方向的波面倾斜，再更新 cubeForm 和 Yelevation，让 cube 像被海浪托起来一样轻微倾斜。这个做法不是严格刚体浮力，但视觉上足够让物体和海面绑定。 后处理也很工程化。Buffer B 做随机圆盘 bloom、ACES tonemap 和轻微自动曝光。Buffer C 做 Marco Salvi 风格的 TAA：把当前帧和历史帧转到 YCoCg，用邻域均值/方差 clamp 历史…

**独特亮点**

水面反射可以在 skyRay 和 SDF 场景之间切换，得到环境与物体共同反射。；浮体姿态可由局部水面高度采样估算，不必模拟刚体。；体积云、海面、物体、后处理按 pass/函数分层，能让大型 shader 保持可调试。；YCoCg + 邻域方差 clamp 是 TAA 中常见的历史限制方法。；前端复查大型 shader 时应允许查看中间 buffer，而不是只看最终 Image。

**学习动作**

- 在源码中定位“完整 Demo 的模块、镜头与叙事组织”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#631 [SH16B] Mach 1 / 超音速车音画短片 shader、#185 Planet Shadertoy / 程序化行星飞行 demo、#371 Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

**边界与注意**

- 当前本地 WebGL 编译失败，需要兼容 textureLod / volume 纹理 后再复核截图。
- 代码量大且混用多来源技术，适合拆分成云、水、反射、TAA 子文档。
- 作者注释也提到某些 Chrome 环境有编译问题。
