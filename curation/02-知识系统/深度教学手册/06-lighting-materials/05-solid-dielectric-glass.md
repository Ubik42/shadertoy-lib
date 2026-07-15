# 6.5 实体玻璃、内部追踪、Beer 吸收与色散

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

处理介质内部路径、出射、路径长度吸收、晶体与多波长方向。

## 学习定位

### 要掌握的概念

- 实体玻璃、内部追踪、Beer 吸收与色散
- 处理介质内部路径、出射、路径长度吸收、晶体与多波长方向。

### 练习目标

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume） | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积… | [doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md) |
| #450 a study of glass / 多阶段玻璃折射研究 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。 | [doc](../../../01-深读源文档/逐篇分析/lttBzN-a_study_of_glass.md) |
| #217 Shuffle box / 透明盒体色散实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。 | [doc](../../../01-深读源文档/逐篇分析/7t3SW8-Shuffle_box.md) |
| #297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。 | [doc](../../../01-深读源文档/逐篇分析/ld3SDl-Fast_Thin-Film_Interference.md) |
| #94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。 | [doc](../../../01-深读源文档/逐篇分析/4ldGDB-Displacement_with_Dispersion.md) |
| #720 Fractured Orb / 碎裂透明球体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 | [doc](../../../01-深读源文档/逐篇分析/ttycWW-Fractured_Orb.md) |
| #274 Desire Crystal / 短代码透明晶体 raymarcher | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。 | [doc](../../../01-深读源文档/逐篇分析/flfyRS-Desire_Crystal.md) |
| #438 A lonely diamond... / raymarch 透明钻石 shader | 已深读，可直接学习（reviewed_visual_and_code_transparent_diamond_refraction_deep） | 一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最… | [doc](../../../01-深读源文档/逐篇分析/ltfXDM-A_lonely_diamond.md) |

### 横向比较顺序

- 反射、折射与透明介质：8 个。先读 #438 A lonely diamond... / raymarch 透明钻石 shader、#274 Desire Crystal / 短代码透明晶体 raymarcher、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader，比较 Fresnel 权重、反射源、折射路径、吸收/厚度、高光和环境贴图在不同复杂度下的取舍。
- 性能预算、短代码与 Demoscene：1 个。先读 #457 Aurora [399 chars] / 极短 volumetric godray 参考，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume） | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积… | [doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md) |

本章学习目标：处理介质内部路径、出射、路径长度吸收、晶体与多波长方向。

## 本章技术分布

- Shader 数量：9
- 难度范围：2-5
- 角色结构：进阶 5，案例 2，参考 1，核心 1
- 预览能力：完整可预览 8，视觉可预览 1
- 整理质量：初次深读 9，二次复查 7，二次审计候选 6

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 7 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 性能预算、压缩表达与 Demoscene | 1 |
| MIS、显式光源采样与光谱传输 | 1 |
| Value、Gradient、Perlin 与 Simplex Noise | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 反射、折射与透明介质（8）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线。 本章目标仍然是：处理介质内部路径、出射、路径长度吸收、晶体与多波长方向。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #438 A lonely diamond... / raymarch 透明钻石 shader | 3 | 核心 | 凸多面体可以用多个平面距离取 max 构造。；透明物体要区分射线在外部还是内部，折射率比例相反。；RGB 分通道 raycast 是实现简化色散的有效方法。；cubemap 环境… |
| #274 Desire Crystal / 短代码透明晶体 raymarcher | 4 | 案例 | abs(sd)-thickness 是把实体 SDF 变成薄壳玻璃的快捷方法。；简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。；多界面透明材质要把折射/全反射和… |
| #297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 5 | 进阶 | 彩虹泡泡不要只调 hue，应显式建模膜厚、波长、入射角和 Fresnel。；按不同波长算折射方向，再重采样 RGB，可以得到比简单色偏更可信的色散。；REFLECTANCE_ON… |
| #450 a study of glass / 多阶段玻璃折射研究 shader | 5 | 进阶 | 距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。；inside 状态配合 dmod=-1 是处理透明物体内部 marching 的关键。；B… |
| #94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 4 | 进阶 | 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。；用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。；… |
| #217 Shuffle box / 透明盒体色散实验 | 5 | 进阶 | 色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。；对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追… |

## 案例详解

### #655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例

- 原站：https://www.shadertoy.com/view/slccDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_refractive_crystal_volume）
- 技术标签：光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线、Value、Gradient、Perlin 与 Simplex Noise
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积分形成玻璃宝石效果。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Buffer B + Image 的折射晶体 shader。Buffer A 在前几个像素存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态，用于鼠标旋转观察。Buffer B 在第一帧或分辨率变化时生成噪声 atlas：R/G 通道存相邻 z layer 的 3D Perlin 噪声，B 通道存 2D 噪声 normal map。 Image pass 的外形是一个多面切割晶体。getSDF() 从大球开始，用 7 组旋转平面通过 opSmoothSub() 切出侧面、顶部和底部切面。distanceToScene() 先用正 SDF 找近表面，再在晶体内部用负 SDF 找远表面。getNormal() 算几何法线，getDetailNormal() 用 Buffer B 的 B 通道做 triplanar normal detail。 材质核心在 getEnvironment()：进入晶体时根据 IOR=2.0 折射 ray，在远表面再次折射到 cubemap；如果发生全反射则改用 reflect。同时 getInterior() 沿晶体内部做 20 步体积采样，getInternalDensity() 读取 3D Perlin atlas 并结合中心/顶部 mask 形成内部彩色密度，lightRay() 做短程光线衰减。最终 shading() 用 Fresnel 在内部透射颜色和表面反射 cubemap 之间混合，最后 ACES 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Input…

**独特亮点**

宝石外形可用球体减去多组旋转平面得到，参数比 mesh 更易程序化。；用正/负 SDF 两次 marching 可以找入射点和出射点，估算介质厚度。；3D 噪声 atlas + triplanar normal map 能同时服务内部体积和表面细节。；Fresnel 混合环境反射和内部透射，是透明材质的基本结构。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#720 Fractured Orb / 碎裂透明球体 shader、#217 Shuffle box / 透明盒体色散实验、#274 Desire Crystal / 短代码透明晶体 raymarcher、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader

**边界与注意**

- 依赖 cubemap 和外部噪声纹理，资源缺失时效果退化明显。
- 内部体积只有 20 步，复杂细节靠噪声和调色补足。
- IOR 和全反射处理是视觉近似，没有完整多次折射路径。

### #450 a study of glass / 多阶段玻璃折射研究 shader

- 原站：https://www.shadertoy.com/view/lttBzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/lttBzN-a_study_of_glass.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。

**做法拆解**

### Pass 与数据流 这篇也是单 Image pass，但它和 Reflect Refract TIR Fresnel RayT 的解析求交不同：这里用 SDF raymarching 处理透明物体。shader.json 声明了 SoundCloud musicstream 输入，但图像源码没有采样 iChannel0；视觉主体由程序 SDF、程序天空和 iTime 驱动。单帧接近白色时通常是 FADETIME=4 秒的阶段切换，不代表 shader 空白。 | 阶段 | 输入 | 输出 | 教学重点 | |---|---|---|---| | 时间阶段选择 | iTime、PERIODTIME=25、PERIOD mod 9 | 当前 impulse 形体 | 9 个玻璃实验轮播，前后 4 秒 fade-to-white。 | | SDF + 材质返回 | distanceField(p, out col, out ref, out trans, out absorb) | 距离、颜色、反射率、透射率、吸收 | 距离场不只给几何，还把透明材质参数随命中点一起传回。 | | 外部/内部 raymarch | inside、dmod = inside ? -1 : 1 | 命中距离和材质参数 | 从外部找入口用正距离，从内部找出射表面要反转距离语义。 | | 折反射循环 | MAX_BOUNCES=8、ragg、refraction | 多次反射/折射贡献 | 每次命中计算 Fresnel、reflect/refract、Beer 吸收并更新 inside 状态。 | | 后处理显示 | postProces…

**独特亮点**

距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。；inside 状态配合 dmod=-1 是处理透明物体内部 marching 的关键。；Beer 吸收 exp(-absorb*t) 能让玻璃厚度和颜色相关联。；用周期切换多个 impulse，是整理材质实验合集的简单框架。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#274 Desire Crystal / 短代码透明晶体 raymarcher、#217 Shuffle box / 透明盒体色散实验、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader

**边界与注意**

- 当前本地截图接近白色，单帧不易观察所有玻璃阶段。
- 折射边界处作者也标注仍有 artifact，mint/minstep 需要谨慎调。
- 代码是学习型 glass study，物理正确性和视觉稳定性仍有折中。

### #217 Shuffle box / 透明盒体色散实验

- 原站：https://www.shadertoy.com/view/7t3SW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/7t3SW8-Shuffle_box.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张噪声/蓝噪纹理用于抖动波长。map 构造一个被正弦扰动的 box SDF，并附带不同 material id：主壳体、内外壁/线结构、背景辅助元素。march 最多 800 步，支持 invertg 在内外折射时反转距离符号，法线用四面体采样。 主渲染先做一次 firstHit，然后外层 MAX_DISPERSE 遍历波长，内层 MAX_BOUNCE 处理多次反射/折射。每个 wavelength 用 ior = mix(1.2, 1.8, wavelength)，并用纹理随机扰动，产生 RGB 分离。命中表面后加 light、fresnel、env；遇到全反射则用 reflect，否则 refract，并在内外之间切换 invert。最后按 spectrum 给不同波长上色。 ### 教学拆解建议 - 标签建议：玻璃折射、光谱色散、多 bounce、内部界面追踪、SDF 符号反转、全反射。 - 手册中应画出 first hit -> wavelength loop -> bounce loop -> invert sign -> spectrum accumulate。 - 需要注明它是视觉近似，不适合作为物理准确的玻璃路径追踪模板。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 5，定位：进阶样本。 学习说明： 一个透明盒体色散实验。…

**独特亮点**

色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。；对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追踪内部界面。；用噪声纹理抖动 wavelength 能缓和色散采样带状纹。；背景线框/hex pattern 对折射材质很重要，能提供可见的扭曲参照。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#720 Fractured Orb / 碎裂透明球体 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader、#274 Desire Crystal / 短代码透明晶体 raymarcher

**边界与注意**

- 800 步 marching 加多波长多 bounce 成本高。
- invert *= -1 是作者也承认不完全物理正确的视觉取舍。
- SDF 几何和材质 id 交织在一起，扩展成通用玻璃 renderer 需要重构。

### #297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader

- 原站：https://www.shadertoy.com/view/ld3SDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3SDl-Fast_Thin-Film_Interference.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。

**做法拆解**

### 当前代码阅读 shader 用 sdf raymarch 一个被噪声扰动的泡状体，calcNormal 求法线。光学部分把可见光分成两组 wavelength sample，iorCurve 用波长变化模拟 chromatic dispersion，attenuation 用膜厚和入射角的 cosine 计算薄膜干涉强弱。膜厚来自 fancyCube(iChannel1, normal, THICKNESS_CUBEMAP_SCALE, 0.0)，所以表面色彩随法线和纹理变化。 命中后先计算 fresnel 反射，sampleCubeMap 对反射方向采样；再分别对 RGB 的折射方向 refract(rd, normal, ior) 采样背景，resampleColor 把不同波长/方向重采样回 RGB。最后用 contrast 增强颜色。注释里还保留 REFLECTANCE_ONLY 用于只看反射分量。 ### 教学拆解建议 - 标签建议：薄膜干涉、色散、Fresnel、cubemap 反射折射、多波长采样、膜厚纹理。 - 教学中应注明这是 fast approximation，适合实时 shader，不是完整光学模拟。 - 可与普通玻璃、彩虹油膜、soap bubble、chromatic aberration 案例互相索引。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。 学习说明： 一个快速薄膜干涉和色散…

**独特亮点**

彩虹泡泡不要只调 hue，应显式建模膜厚、波长、入射角和 Fresnel。；按不同波长算折射方向，再重采样 RGB，可以得到比简单色偏更可信的色散。；REFLECTANCE_ONLY 这种调试开关适合复杂光学 shader。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#720 Fractured Orb / 碎裂透明球体 shader、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#274 Desire Crystal / 短代码透明晶体 raymarcher

**边界与注意**

- 依赖 cubemap 和膜厚纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #94 Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader

- 原站：https://www.shadertoy.com/view/4ldGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ldGDB-Displacement_with_Dispersion.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：MIS、显式光源采样与光谱传输
- Pass/Input：pass buffer 2，image 1；input buffer 3，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。

**做法拆解**

### 当前代码阅读 Buffer A 和 Buffer B 都在生成随时间演化的向量/状态场。Buffer A 中有非线性函数、Gaussian 邻域、对角方向采样和 advection，像一个会断裂、聚合的动力系统；Buffer B 再做类似流体的反馈推进。鼠标可以向系统注入扰动。 Image pass 读取这些 buffer 得到位移方向和局部导数，再做色散采样。sampleWeights(wl) 给不同波长分配 RGB 权重，sampleDisp 沿位移方向做 64 次带波长偏移的采样并加权合成，于是红绿蓝分量不会落在同一点，产生玻璃折射/色散感。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。 学习说明： 一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。 学习要点： - 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。 - 用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。 - 鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。 - 局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。 练习方向： - 第一阶段只看反馈状态，不看最终图片。把 …

**独特亮点**

把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。；用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。；鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。；局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#274 Desire Crystal / 短代码透明晶体 raymarcher、#720 Fractured Orb / 碎裂透明球体 shader、#217 Shuffle box / 透明盒体色散实验

**边界与注意**

- 多 buffer 反馈和 64 次色散采样成本都不低。
- 效果依赖历史帧，截图只能代表某一时刻的系统状态。
- 这种算法更像动态滤镜/介质，不直接生成具名物体。

### #720 Fractured Orb / 碎裂透明球体 shader

- 原站：https://www.shadertoy.com/view/ttycWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttycWW-Fractured_Orb.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、景深、CoC、Bokeh 与镜头采样
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

**做法拆解**

### 当前代码阅读 Buffer A 负责主渲染。map 先把空间缩放和旋转，再用 icosahedronVertex 与 dodecahedronVertex 找到最近的多面体顶点/面片关系，构造类似 buckyball 的碎片壳。循环中会对最近的几个 fragment 做偏移和动画，使球面看起来裂开、错位或爆散。 渲染部分先 march 命中外层，再对不同波长做 MAX_DISPERSE 次采样；每个波长在多次 bounce 中交替反射和折射，IOR 随 wavelength 变化，产生色散边缘。Image pass 再执行 golden-angle depth of field、曝光和 filmic tonemap，让玻璃碎片看起来更像摄影作品。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。 学习说明： 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 学习要点： - 这条结合了多面体碎片壳、透明 bounce、波长色散和后期景深，不是通用破碎仿真。 - icosahedronVertex 与 dodecahedronVertex 的最近顶点/面关系生成 buckyball 式碎片壳，避免手写碎片列表。…

**独特亮点**

多面体碎片可从“最近顶点/最近面”的几何关系推导，而不是手写碎片列表。；色散可以用多次不同 IOR 的波长采样近似。；折射体适合把主 raymarch 和 DOF 后期拆成两个 pass。；golden-angle blur 是实现单 pass 景深的好办法。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#217 Shuffle box / 透明盒体色散实验、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#297 Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader、#274 Desire Crystal / 短代码透明晶体 raymarcher

**边界与注意**

- 折射/色散采样成本高，且画面噪点明显。
- 几何围绕球形多面体设计，不是通用破碎系统。
- 透明效果依赖启发式 bounce 和色散权重，不是严格物理玻璃。

### #274 Desire Crystal / 短代码透明晶体 raymarcher

- 原站：https://www.shadertoy.com/view/flfyRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/flfyRS-Desire_Crystal.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：4 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

**做法拆解**

### 当前代码阅读 单 Image pass，但变量压缩得很强。lattice 反复旋转、取绝对值和偏移，把空间折成重复晶格；mp 里把 lattice 后的点组合成 cylinder、box 和 shatter plane，sd = abs(sd)-0.001 变成薄壳。命中薄壳时设置 object color oc、折射率 io=1.1、opacity oa 和雾/体积参数 vb。 render 从相机 ro=(0,0,-15) 发 ray，最多 20 次界面交互。每次 tr 做最多 512 步 tracing，nm 求法线，随后在折射和反射之间切换：refract(rd, cn, i%2==0 ? 1/io : io)，全反射时改用 reflect。px 根据法线、ray、fresnel、AO 近似和背景 glow 算颜色，最后用前向 alpha compositing 累积。 ### 教学拆解建议 - 标签建议：晶体薄壳、空间折叠、透明前向合成、多界面折射、全反射、短代码 shader。 - 手册中可将 abs(sd)-thickness 作为独立技巧讲，并对比实体 SDF。 - 需要保留“可读性差但结构清晰”的说明，避免把压缩变量当作学习范式。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、半透明、次表面散射与有机材质。难度 4，定位：案例样本。 学习说明： 一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射…

**独特亮点**

abs(sd)-thickness 是把实体 SDF 变成薄壳玻璃的快捷方法。；简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。；多界面透明材质要把折射/全反射和前向 alpha 合成写成循环。；用长度/位置混合颜色可让透明对象内部出现渐变层次。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#217 Shuffle box / 透明盒体色散实验、#720 Fractured Orb / 碎裂透明球体 shader、#438 A lonely diamond... / raymarch 透明钻石 shader

**边界与注意**

- 变量名高度压缩，可读性较差。
- 折射率、opacity 和形体都硬编码，物理准确性有限。
- 没有真实环境贴图，背景 glow 和颜色主要是程序近似。

### #438 A lonely diamond... / raymarch 透明钻石 shader

- 原站：https://www.shadertoy.com/view/ltfXDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfXDM-A_lonely_diamond.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_transparent_diamond_refraction_deep）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 raymarch 透明钻石 shader。几何上，它用多组平面半空间交集构造可变切面数的钻石形体；材质上，它在命中表面后对 R/G/B 通道分别进行多次折射和反射，使用不同折射率模拟色散，并在射线逃出时采样 cubemap 环境。最终形成中心多面宝石、内部反射碎片和轻微彩色折射边。 在学习地图里，它是“折射材质从玻璃球走向宝石”的案例。它说明透明效果不只是调 alpha，而是要处理界面法线、折射率、内部/外部状态、全反射、多次 bounce 和环境采样。

**做法拆解**

### 当前代码阅读 几何由 getDistance(vec3 p) 定义。它先随时间旋转点 p，再通过一组平面裁剪构造钻石： max 组合多个平面距离，相当于求多个半空间的交集，得到一个凸多面体。切面围绕 y 轴重复。angleStep 控制每圈有多少切面，鼠标 x 轴可以改变这个值；没有鼠标输入时默认是 8 等分。代码通过 atan(p.x,p.z) 找到当前点的角度，再旋转到相应扇区内，用同一组法线反复生成环绕切面。 法线使用四点 tetrahedral 采样： 初始 raymarch 从相机出发，最多 40 步。如果没有命中钻石，就直接采样 cubemap 背景；如果命中，则先计算一次基础漫反射和高光，然后对 R/G/B 三个通道分别调用 raycast。 raycast 是透明材质的核心。每个颜色通道有不同折射率： 这接近真实钻石的红绿蓝折射率差异。红、绿、蓝分别走自己的折射路径，最后合成时就会出现色散边缘。 每次 bounce 先尝试折射： distanceFactor 用来标记射线在物体外部还是内部。进入材质时使用 1/n，离开材质时使用 n。如果 refract 返回接近零向量，说明发生全反射，于是改用 reflect。然后继续沿新方向 raymarch，命中下一个界面后更新法线和亮度。 透明叠加由 ALPHA、intensity 和 color 控制。每次穿过界面，当前颜色只贡献一部分，剩余能量继续向后传播。最后如果射线逃出钻石，就用当前方向采样 cubemap： 这就是为什么背景图会被钻石内部切面扭曲、重复和染色。 ### 教学拆解 建议按七步读： 1. 先读 getDistance。理解钻石是…

**独特亮点**

凸多面体可以用多个平面距离取 max 构造。；透明物体要区分射线在外部还是内部，折射率比例相反。；RGB 分通道 raycast 是实现简化色散的有效方法。；cubemap 环境贴图能快速提供折射/反射所需的丰富细节。；全反射可以用 refract 失败后回退到 reflect 处理。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#274 Desire Crystal / 短代码透明晶体 raymarcher、#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#217 Shuffle box / 透明盒体色散实验、#720 Fractured Orb / 碎裂透明球体 shader

**边界与注意**

- 没有真实焦散、体积吸收或能量严格守恒。
- 每个像素最多 10 次 bounce、每次最多 40 步，成本不低。
- 几何是程序化钻石近似，不是根据真实宝石切割标准建模。

### #457 Aurora [399 chars] / 极短 volumetric godray 参考

- 原站：https://www.shadertoy.com/view/M3dSzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/M3dSzs-Aurora_399_chars_.md)
- 学习位置：06 光照、材质与透明介质 / 实体玻璃、内部追踪、Beer 吸收与色散
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_aurora_blue_noise_cc_by_nc_sa）
- 技术标签：性能预算、压缩表达与 Demoscene、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel3 是 blue noise 纹理：_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png。源码刻意压缩成 399 字符风格，所有逻辑都在 mainImage() 中。 主循环执行 44 次。每步用当前距离 R 生成射线点 p = R * normalize(vec3(F+F-A.xy, A.y))，将 p.z 前移并按距离归一化，再对 p.xz 做随时间旋转。步进量 o 取 min(r - .3, texture(iChannel3, F/1024.).r*.1) + .1，blue noise 给步进和光束边缘提供抖动。 颜色累积来自三部分：1/(.4+o) 控制近亮远暗，三角函数组合的 smoothstep() 形成条带状体积结构，1. + cos(R*3. + vec4(0,1,2,0)) 生成彩虹相位。smoothstep(5., 0., r) 把远处渐隐，最终得到中心爆发式光束。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:texture _media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr | ### 教学拆解建议 - 前…

**独特亮点**

Blue noise 可直接参与步进扰动，减少短循环体积光的条带感。；彩色光束可用距离相位 cos(R*freq + channelPhase) 生成，不一定需要调色板纹理。；代码 golf 风格适合展示紧凑思路，但改写时建议先拆出 ray setup、step、density 和 color。

**学习动作**

- 在源码中定位“实体玻璃、内部追踪、Beer 吸收与色散”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#655 CURIOUS CRYSTAL / 透明晶体里的体积散射案例、#720 Fractured Orb / 碎裂透明球体 shader、#217 Shuffle box / 透明盒体色散实验、#274 Desire Crystal / 短代码透明晶体 raymarcher

**边界与注意**

- 源码高度压缩，变量语义不明显，不适合作为教学模板直接复制。
- 体积光是视觉近似，没有真实散射、遮挡体或能量守恒。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。
