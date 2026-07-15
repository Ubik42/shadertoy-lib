# 2.3 fBM、Ridged 与多频分形信号

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

掌握频率、振幅、octave、粗糙度和频谱控制。

## 学习定位

### 要掌握的概念

- fBM、Ridged 与多频分形信号
- 掌握频率、振幅、octave、粗糙度和频谱控制。

### 练习目标

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #239 grass field with blades / SDF 独立草叶草场 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_grass_taa） | 一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的… | [doc](../../../01-深读源文档/逐篇分析/dd2cWh-grass_field_with_blades.md) |
| #399 Volume raycasting / 基础体积 raycasting 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。 | [doc](../../../01-深读源文档/逐篇分析/lss3zr-Volume_raycasting.md) |
| #670 Base warp fBM / domain-warped fBM 基础纹理 | 已深读，已有二次复查记录（reviewed_visual_and_code_domain_warp_fbm_texture_foundation_quality） | 一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。 | [doc](../../../01-深读源文档/逐篇分析/tdG3Rd-Base_warp_fBM.md) |
| #988 Analytic Normals 3D / 3D value noise 解析法线教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 map 中心差分求法线。 | [doc](../../../01-深读源文档/逐篇分析/XttSz2-Analytic_Normals_3D.md) |
| #270 Night's Backbone / 纯程序化银河生成样本 | 已深读，建议二次审计（reviewed_visual_and_code_galactic_backbone_kaliset） | 一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。 | [doc](../../../01-深读源文档/逐篇分析/fdyfDm-Night_s_Backbone.md) |
| #395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。 | [doc](../../../01-深读源文档/逐篇分析/lslXRS-Noise_animation_-_Lava.md) |
| #427 Tiny Planet: Earth / 小型地球隐式表面渲染器 | 已深读，已有二次复查记录（reviewed_visual_and_code_tiny_planet_earth） | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 | [doc](../../../01-深读源文档/逐篇分析/lt3XDM-Tiny_Planet_Earth.md) |
| #493 attic / 阁楼体积光场景 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。 | [doc](../../../01-深读源文档/逐篇分析/Mdl3Rr-attic.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：20 个。先读 #382 Beautypi / 居中的程序化虹膜/眼睛 logo、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#378 Ball Of Fire / 紧凑的程序火球/日冕 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- SDF 表面查询与光线步进：3 个。先读 #328 Wet stone / 程序化湿石材质/形体 shader、#988 Analytic Normals 3D / 3D value noise 解析法线教学 shader、#774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 密度场采样与体积积分：2 个。先读 #399 Volume raycasting / 基础体积 raycasting 示例、#270 Night's Backbone / 纯程序化银河生成样本，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 显式图层、文字与 NPR 合成：2 个。先读 #542 [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader、#11 Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader，比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。
- 反馈纹理与状态生命周期：1 个。先读 #239 grass field with blades / SDF 独立草叶草场，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #239 grass field with blades / SDF 独立草叶草场 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_grass_taa） | 一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的… | [doc](../../../01-深读源文档/逐篇分析/dd2cWh-grass_field_with_blades.md) |
| #270 Night's Backbone / 纯程序化银河生成样本 | 已深读，建议二次审计（reviewed_visual_and_code_galactic_backbone_kaliset） | 一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。 | [doc](../../../01-深读源文档/逐篇分析/fdyfDm-Night_s_Backbone.md) |

本章学习目标：掌握频率、振幅、octave、粗糙度和频谱控制。

## 本章技术分布

- Shader 数量：28
- 难度范围：1-5
- 角色结构：核心 14，教程 6，案例 5，进阶 2，参考 1
- 预览能力：完整可预览 27，视觉可预览 1
- 整理质量：初次深读 28，二次复查 24，二次审计候选 22

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Value、Gradient、Perlin 与 Simplex Noise | 7 |
| 平铺、极坐标、对称与重复图案 | 6 |
| 扭曲、弯曲、位移与非严格距离场 | 5 |
| Domain Warp、湍流与嵌套噪声 | 5 |
| Hash、伪随机与采样序列 | 5 |
| Shaping、阈值、Mask 与图层混合 | 5 |
| 云、烟、雾的多尺度密度场 | 4 |
| 火焰、等离子与燃烧密度场 | 3 |
| Diffuse、Specular、Rim 与经验补光 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 光学深度、大气散射与行星天空 | 2 |
| 距离场重复、格元实例化与局部坐标 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（20）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 Value、Gradient、Perlin 与 Simplex Noise、平铺、极坐标、对称与重复图案、Domain Warp、湍流与嵌套噪声。 本章目标仍然是：掌握频率、振幅、octave、粗糙度和频谱控制。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #382 Beautypi / 居中的程序化虹膜/眼睛 logo | 1 | 案例 | 程序虹膜优先用极坐标，而不是在 xy 里硬画条纹。；自然纹理的真实感来自多层 mask 顺序：颜色、暗纹、高光、裁切各司其职。；角度扰动是消除放射纹机械感的低成本方法。；四次方范… |
| #594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader | 1 | 案例 | 先用一张低频噪声图改坐标，再采样另一层噪声，是液体/云雾/能量效果的通用套路。；ridged fbm 适合做光带、裂纹、云隙和液体高光，比普通 fbm 更有脊线结构。；atan … |
| #378 Ball Of Fire / 紧凑的程序火球/日冕 shader | 2 | 核心 | 对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到环绕火焰感。；用同一标量亮度的 1/2/3 次幂映射 RGB，是快速生成火焰色阶的老派技巧。；… |
| #678 Chill Smoke Orb / 短小的单 pass 体积烟雾球 | 2 | 案例 | 用球形距离/密度作为体积效果的主体边界。；在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。；对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 … |
| #996 Starship_reentry / 屏幕空间高速光轨 shader | 2 | 案例 | 很多高速 VFX 可以先在 2D 屏幕空间解决，不必立即建 3D 场景。；坐标矩阵能决定整张图的运动方向和视觉节奏。；“距离反比 + 高亮压缩”是制作发光线、流星、能量束的常用套… |
| #465 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader | 2 | 教程 | 水平坐标折叠是生成对称图案的最小技巧。；连续 fBM 经过 smoothstep 阈值后，可以从纹理变成明确形状遮罩。；加入 sqrt(uv.x) 和垂直中心距离偏置，可以控制墨… |

### SDF 表面查询与光线步进（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 SDF 基元与距离函数语义、Sphere Tracing、命中条件与法线估计、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：掌握频率、振幅、octave、粗糙度和频谱控制。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #328 Wet stone / 程序化湿石材质/形体 shader | 3 | 核心 | 随机大球减法是生成自然石块轮廓的有效办法。；粗 map 和细 map_detailed 分开，可兼顾速度和法线细节。；湿润材质主要靠高光、菲涅尔和暗部 AO，不只是颜色变深。 |
| #988 Analytic Normals 3D / 3D value noise 解析法线教学 shader | 4 | 进阶 | 噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。；Raymarch 命中时把距离和法线一起返回，可减少后续重复 map 调用。；iBox 包围体相交能显著减少空射… |
| #774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | 4 | 核心 | 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软… |

### 密度场采样与体积积分（2）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 光学深度、大气散射与行星天空、密度采样、吸收与前到后体积合成、星空、星云、行星与弯曲射线路径。 本章目标仍然是：掌握频率、振幅、octave、粗糙度和频谱控制。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #399 Volume raycasting / 基础体积 raycasting 示例 | 2 | 教程 | 体积教学可以从固定步长积分开始，先实现透射率 T 和二级 light march。；球形衰减加低频 fbm 足以构造可读的云团密度。；T <= threshold 的 early… |
| #270 Night's Backbone / 纯程序化银河生成样本 | 3 | 核心 | 用时间段量化随机种子，让画面周期性刷新但每段内部稳定。；Kaliset 折叠迭代可用变化量而不是最终距离来生成星点密度。；屏幕空间的 uvd 可以作为银河盘面控制变量，再由 fb… |

### 显式图层、文字与 NPR 合成（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 显式图层、插画构图与 NPR 合成、二维 SDF 基元、布尔组合与轮廓、距离场重复、格元实例化与局部坐标。 本章目标仍然是：掌握频率、振幅、octave、粗糙度和频谱控制。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #542 [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader | 3 | 核心 | 角色 SDF 可以用大量小 ellipsoid 平滑组合，而不是只靠一个复杂公式。；几何函数可以额外输出材质/墨色权重，服务后续 NPR。；头发、睫毛等细节适合用角度重复和噪声扰… |
| #11 Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader | 4 | 核心 | 等轴测立方体可由一个六边形和三块四边形面组成。；2D SDF 绘制时，遮挡顺序可以通过距离场裁切模拟。；固定面 normal 能给 2D 几何带来足够的 3D 感。；方格纸、gu… |

## 案例详解

### #239 grass field with blades / SDF 独立草叶草场

- 原站：https://www.shadertoy.com/view/dd2cWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/dd2cWh-grass_field_with_blades.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_grass_taa）
- 技术标签：运动模糊、重投影与时域屏幕效果、随机采样、跨帧累积与历史有效性、距离场重复、格元实例化与局部坐标、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

**做法拆解**

### Pass 与数据流 这是 Common + Buffer A/B/C + Image 的多 pass 草地 renderer。Buffer A 做主 raymarch：sdGrassBlade2d() 用圆形相减构造一片 2D 草叶轮廓，sdGrassBlade() 把它扩成带厚度的 3D blade。map() 先用低迭代 approxTerrainHeight() 作为 terrain guard 加速，再在接近地表时计算精确 terrain FBM，并把 xz 平面按 0.25 周期 repeat。每个 cell 通过 hash42() 随机旋转、偏移和缩放草叶，同时检查邻近 cell，避免边界漏检。 主循环最多 512 步 raymarch，命中后按 terrain normal、草色 FBM、AO、fresnel 和 fog 着色。Buffer A 的 alpha 存深度，前几个 texel 存当前/上一帧相机位置和目标点，供 TAA 重投影。 Buffer B 是 TAA pass：根据当前深度和相机矩阵把当前像素重建到世界位置，再投影到上一帧 UV，从 Buffer C 历史图中 Catmull-Rom 采样；随后把历史颜色转换到 YCoCg，并用当前 3x3 邻域 min/max 做 neighborhood clipping，最后按 0.9 history weight 混合。Buffer C 复制 Buffer B 作为下一帧历史。Image pass 对 TAA 结果做轻微 sharpen。 Pass 结构如下： | Pass | Type | File | Inputs | Outp…

**独特亮点**

单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。；先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。；TAA 需要保存深度和上一帧相机矩阵/位置，不能只混合颜色。；YCoCg 空间 neighborhood clipping 能降低 TAA ghosting。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#427 Tiny Planet: Earth / 小型地球隐式表面渲染器、#542 [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader、#399 Volume raycasting / 基础体积 raycasting 示例、#678 Chill Smoke Orb / 短小的单 pass 体积烟雾球

**边界与注意**

- 512 步 raymarch 加 TAA 多 pass 成本较高。
- 草叶随机但没有真实风场摆动，动态主要来自相机前进。
- 依赖历史 buffer；首帧或分辨率变化时会有收敛过程。

### #399 Volume raycasting / 基础体积 raycasting 示例

- 原站：https://www.shadertoy.com/view/lss3zr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lss3zr-Volume_raycasting.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学深度、大气散射与行星天空、密度采样、吸收与前到后体积合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。

**做法拆解**

### 当前代码阅读 单 Image pass。前半部分是 IQ 风格的 3D value noise 和 3 octave fbm。 密度函数很短：scene(p) = .1 - length(p)*.05 + fbm(p*.3)。它把一个随距离衰减的球形体积和低频 fbm 相加，密度大于 0 的区域才参与散射。 相机使用 IQ 常见 look-at 构造，默认随时间绕场景转动：mo=vec2(iTime*.1, cos(iTime*.25)*3.)。相机原点在半径 25 的球面上，看向 (0,1,0)。 主循环固定 64 个 primary sample，步长 zMax/nbSample。每步计算 density，如果大于 0，就按 tmp=density/nbSample 更新透射率 T *= 1 - tmp*absorption。当 T <= .01 时提前退出。 光照是单方向太阳的二级采样。对每个密度点，沿 sun_direction 采样 6 步，得到光路透射 Tl。最终颜色叠加两部分：白色环境体积项 50*tmp*T 和暖色太阳散射 80*tmp*T*Tl。 ### 教学拆解建议 - 标签建议：volume raycasting、fixed step、transmittance、light march、fbm density、early exit。 - 手册中建议把 T 和 Tl 两条透射率分别画出来。 - 可作为体积云/烟雾复杂案例之前的基础章节入口。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法…

**独特亮点**

体积教学可以从固定步长积分开始，先实现透射率 T 和二级 light march。；球形衰减加低频 fbm 足以构造可读的云团密度。；T <= threshold 的 early exit 能明显减少厚云区域的无效采样。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#427 Tiny Planet: Earth / 小型地球隐式表面渲染器、#493 attic / 阁楼体积光场景 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 没有边界盒求交，所有 ray 都从相机开始固定步长扫到 zMax。
- 散射模型很简化，没有相位函数、多重散射或真实曝光控制。

### #670 Base warp fBM / domain-warped fBM 基础纹理

- 原站：https://www.shadertoy.com/view/tdG3Rd
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdG3Rd-Base_warp_fBM.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_domain_warp_fbm_texture_foundation_quality）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、扭曲、弯曲、位移与非严格距离场、Domain Warp、湍流与嵌套噪声、Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。

**做法拆解**

### 当前代码阅读 单 Image pass。前半段是 rose 风格 colormap，把 0..1 标量映射为粉紫色。noise 是普通 value noise，fbm 用旋转矩阵 mtx 叠加多层噪声，其中第一层和最后一层随时间变化。 核心 pattern(p) 是 IQ warp fBM 的基本形式：fbm(p + fbm(p + fbm(p)))，也就是用 fbm 的结果继续偏移下一层 fbm 的采样坐标。最终 shade 直接进 colormap。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：教程样本。 学习说明： 一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。 学习要点： - 这篇是 domain-warp fBM 基础积木，不是成品场景；它解释很多云、液体、能量纹理的前置结构。 - fbm(p + fbm(p + fbm(p))) 是经典嵌套采样：噪声结果继续扭曲下一层噪声坐标，产生拉丝和卷曲。 - 每层 octave 使用旋转矩阵能减少 value noise 的轴向网格感，让纹理更自然。 - 先输出标量 shade，再独立套 colormap，便于把同一结构改成云雾、液体、火焰或电场。 - 强粉紫配色只是展示层；技术主体是坐标域扭曲和标量场组织。 练习方向： - 第一阶段实现普通 value noise 和 4 层 fBM，输出黑…

**独特亮点**

fbm(p + fbm(p + fbm(p))) 是生成柔软有机纹理的经典结构。；噪声坐标每层旋转能减少轴向网格感。；先输出标量 shade，再独立套 colormap，便于复用到不同主题。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader、#183 2D Clouds / 轻量 2D 程序云 shader、#427 Tiny Planet: Earth / 小型地球隐式表面渲染器

**边界与注意**

- 只生成 2D 纹理，不含几何、光照或材质法线。
- 配色强烈，作为数据库样本应归到“warp noise texture”，不要误判为具体物体。
- 代码来自教学/基础模板，价值在技巧而非成品场景。

### #988 Analytic Normals 3D / 3D value noise 解析法线教学 shader

- 原站：https://www.shadertoy.com/view/XttSz2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XttSz2-Analytic_Normals_3D.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 map 中心差分求法线。

**做法拆解**

### 当前代码阅读 单 Image pass，源码标注 MIT License。noised 是核心：它返回 vec4(value, derivative.xyz)，在计算 3D value noise 时同时解析求出平滑插值函数的导数。fbmd 叠加 8 层 noise，并同步累加每层导数；map 把 noise distance 与 sdBox 裁切距离比较，返回距离以及可直接使用的法线/导数方向。 interesect 先用 iBox 做盒体包围相交，再在盒内最多 128 步 raymarch。命中后默认直接使用 marching 返回的 tnor.yzw 作为法线，不再调用中心差分 calcNormal。SHOW_NUMERICAL_NORMALS 宏可切换到数值法线作对比。calcAO 用 32 个 spherical Fibonacci 方向采样环境遮蔽，最后用 Fresnel、高光和 gamma 形成当前岩块效果。 ### 教学拆解建议 - 标签建议：analytic normals、noise derivatives、fbm derivative、raymarch optimization、spherical Fibonacci AO、MIT。 - 手册中应对比一次解析导数与多次中心差分的 map 调用成本。 - 可补充 min/max/box 裁切处法线不连续的问题，避免误解为全场景光滑。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching…

**独特亮点**

噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。；Raymarch 命中时把距离和法线一起返回，可减少后续重复 map 调用。；iBox 包围体相交能显著减少空射线 marching。；Spherical Fibonacci 方向适合做少量均匀 AO 采样。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader、#493 attic / 阁楼体积光场景 shader、#328 Wet stone / 程序化湿石材质/形体 shader、#239 grass field with blades / SDF 独立草叶草场

**边界与注意**

- 解析法线只覆盖可解析求导的噪声部分；复杂 boolean、min/max 和裁切边界仍可能有不连续。
- 数值法线更容易做过滤抗锯齿，源码注释也提醒 analytic normal 并非总是更好。
- 这是 noise distance 教学，不是完整岩石材质或通用几何建模方案。

### #270 Night's Backbone / 纯程序化银河生成样本

- 原站：https://www.shadertoy.com/view/fdyfDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdyfDm-Night_s_Backbone.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_galactic_backbone_kaliset）
- 技术标签：星空、星云、行星与弯曲射线路径、Shaping、阈值、Mask 与图层混合、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部纹理输入。随机性主要由 fxrand = floor(iTime / period) + iDate.z 驱动，随后派生 hash1 到 hash12，控制银河方向、旋转、色相和分形参数。 render(dir) 是核心。它沿视线做 15 层累积，每层把三维点做旋转、镜像折叠和模重复，然后执行 p = abs(p) / dot(p,p) - ... 的 Kaliset 迭代。迭代的变化量 a += abs(l - pa) 被当作星云亮度，按层数衰减后累加出细密星点和亮带。 尘埃带来自 fbm(dir.xy * 15.)，并叠加到全局 uvd.y 上，用 smoothstep 压出银河盘面。中心核光、横向亮带、灰度混合和粉紫色调都在 render() 尾部完成。mainImage() 负责屏幕坐标、宽高比和鼠标放大区域，放大时围绕鼠标点缩小 uv，相当于局部望远镜观察。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 和其它 space / nebula / Kaliset 条目建立交叉引用。 - 给前端主题补充 galaxy, kaliset, fbm-dust, mouse-zoom。 - 如果用于生成器参考，可抽出“周期随机种子”和“银河盘面遮罩”两段独立示例。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙…

**独特亮点**

用时间段量化随机种子，让画面周期性刷新但每段内部稳定。；Kaliset 折叠迭代可用变化量而不是最终距离来生成星点密度。；屏幕空间的 uvd 可以作为银河盘面控制变量，再由 fbm 扰动边缘。；鼠标局部缩放不需要移动相机，只需要围绕鼠标点重映射 uv。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画、#493 attic / 阁楼体积光场景 shader、#183 2D Clouds / 轻量 2D 程序云 shader

**边界与注意**

- 银河结构主要是屏幕空间构图，没有真实三维星系尺度或物理散射。
- 星点和尘埃颜色是经验调色，不能直接作为天文或体渲染模型。
- iDate 参与随机种子，同一时间在不同日期会得到不同构图，做可复现实验时需要固定日期输入。

### #395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

- 原站：https://www.shadertoy.com/view/lslXRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslXRS-Noise_animation_-_Lava.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Hash、伪随机与采样序列
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。

**做法拆解**

### 当前代码阅读 这是 nimitz 的 flow noise 实验之一。gradn 通过纹理噪声的差分估计二维梯度，flow 在 6 个 octave 中分别推进坐标：主坐标 p 慢速流动，基础坐标 bp 以另一速度移动，再用旋转后的梯度场 gr 对 p 做位移。每个 octave 的噪声被 sin(noise(p)*7.) 变成 ridged/火焰状亮暗，再按 1/z 累加。 关键是注释里的 blend factor：p = mix(bp,p,.77) 把被位移的系统和基础系统混回去，等价于控制 advection 强度。最后 vec3(.2,.07,.01)/rz 和 pow 调色把高值/低值映射成暗红熔岩纹理。 ### 教学拆解建议 - 教学书中和 MdlXRS-Noise_animation_-_Flow 合并成 flow-noise 系列章节。 - 可补 mix(bp,p,advection) 的动图或参数说明，帮助理解“粘性/流向”。 - 前端标签建议补 flow-noise、lava-texture、gradient-advection、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、流体、粒子、反应扩散与元胞自动机。难度 3，定位：教程样本。 学习说明： 一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。 学习要点： - 用噪声梯度而不是随机向…

**独特亮点**

用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。；每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。；mix(bp,p,advection) 是控制 flow noise 粘性和方向感的关键旋钮。；倒数调色 base/rz 很适合把暗底噪声变成发光裂缝。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#493 attic / 阁楼体积光场景 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#270 Night's Backbone / 纯程序化银河生成样本、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 纹理动画，不是真实体积熔岩。
- 与 MdlXRS 是同一系列，应在后续分类中合并为 flow-noise animation 技法组。

### #427 Tiny Planet: Earth / 小型地球隐式表面渲染器

- 原站：https://www.shadertoy.com/view/lt3XDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt3XDM-Tiny_Planet_Earth.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tiny_planet_earth）
- 技术标签：星空、星云、行星与弯曲射线路径、卷积、模糊、Bloom 与邻域核、Domain Warp、湍流与嵌套噪声、光学深度、大气散射与行星天空、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，cubemap 1；预览 完整可预览

**为什么读它**

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

**做法拆解**

### 当前代码阅读 这是多 pass 行星。Buffer A 是主行星 implicit surface ray tracer，scene/distanceEstimator 把球面高度场当作隐式表面，材质区分水、雪、沙、森林等。intersectScene 负责 raymarch，renderPlanet 做直射光、云影、环境反射和大气混合。 Buffer B 在云壳上低分辨率 raymarch，云密度来自 Common 的 cloudDensity。Buffer C 合成主行星、云和 bloom 历史，Image pass 做 bloom 模糊。Common 还定义了类型别名、hash/noise、球相交和 fbm。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。 学习说明： 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 学习要点： - 程序行星的地表可以看成“球面基础半径 + fbm 高度扰动”；距离估计负责求交，材质规则负责把高度解释成海洋、陆地、雪和森林。 - Tiny planet 不追求真实比例，海陆边界、山脉、极冠和大气辉光都可以夸张，目标是让读者一眼读成 Earth-like 星球。 -…

**独特亮点**

球面高度场可以作为行星 SDF 的距离估计基础。；云层可以低分辨率单独 pass 渲染，再与主球体合成。；小行星/玩具星球适合夸张特征，不必追求真实比例。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#239 grass field with blades / SDF 独立草叶草场、#627 Dynamism / “噪声梯度的散度”可视化 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader

**边界与注意**

- 行星特征是程序噪声，不对应真实地理。
- 多 pass 合成需要稳定 buffer；单帧早期可能云层不足。
- 适合归入“程序行星/球面高度场/云壳合成”。

### #493 attic / 阁楼体积光场景 shader

- 原站：https://www.shadertoy.com/view/Mdl3Rr
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdl3Rr-attic.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：球、平面、盒与解析最近命中、Value、Gradient、Perlin 与 Simplex Noise、密度采样、吸收与前到后体积合成、Hash、伪随机与采样序列、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

**做法拆解**

### 当前代码阅读 作者说明很准确：触手是 raymarched distance field，其余房间物体是 raycast。sdTentacle 用 cone、sphere、plane 裁切和动画弯曲做出细长触手；tentacle 先与包围盒相交，再在局部盒内做 24 步距离场追踪。roof、monsterBox、ship 等函数则用解析几何/box intersection 处理房间和物件。 inscatter 是体积光核心：它沿视线在可见体积中分步采样，每步再向光源方向调用 intersect 做阴影判断，并乘 transmittance 与粒子项。surface 先求场景命中和直接光，再叠加 inscatter，所以截图中天窗光柱和遮挡阴影都成立。 ### 教学拆解建议 - 教学书中和 Storm 的密度积分对照：attic 是有界体积光，Storm 是云密度场。 - 可补“camera ray steps + shadow ray per step”的体积光流程图。 - 前端标签建议补 hybrid-raycast-sdf、volumetric-inscatter、cc-by-sa-reference。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步…

**独特亮点**

混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。；对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。；体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。；给体积采样起点加噪声可以减轻条带。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画、#670 Base warp fBM / domain-warped fBM 基础纹理、#183 2D Clouds / 轻量 2D 程序云 shader、#270 Night's Backbone / 纯程序化银河生成样本

**边界与注意**

- 源码标注 CC BY-SA 3.0，并说明包含 IQ、Simon Green 等片段。
- 画面为此镜头构图调参，换相机后很多硬编码位置需要重调。
- 触手部分在当前截图不显眼，后续可用交互相机单独复查。

### #923 Woods / 程序化森林 SDF 场景

- 原站：https://www.shadertoy.com/view/XsfGD4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGD4-Woods.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：5 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个程序化森林 SDF 场景。它用同一套地形和网格函数统一摆放树、草、蘑菇和萤火虫，再通过多纹理材质、雾、软阴影和移动点光做出低机位林地氛围。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0/1/2/3: 四张纹理，分别参与噪声遮罩、树皮/草地、地面石子和颜色变化 | 最终森林画面 | 这是单 pass SDF 森林，不靠 buffer 存状态。数据流可以按五层读：terrain() 和 treeBase() 先定义地形高度与树根网格；map() 在同一个距离函数里放地面、树干和蘑菇，并把材质 ID、局部高度、遮罩等参数打进 suvw；raycast() 最多推进 128 步找到命中点；shade() 按 suvw.x 分地面、树干、蘑菇三套材质；最后 moveLights() 与 doFirefly() 在几何外叠加移动点光和解析萤火虫 glow。 它和本簇锚点 Dry Rocky Gorge 的共同点是“复杂自然场景仍然从一个 map() 入口组织”；差异在于 Woods 不以路径通道为主，而是用规则 cell 放树、草和蘑菇，再用材质参数打包降低 shading 阶段的重复判断。学习时应把它看作“地形 + repeat placement + 材质路由”的森林架构样板。 ### 核心函数与带注释代码 treeBase() 是森林分布的最小骨架。它不是完全随机撒树，而是把平面缩放到低频网格，取 cell 内相对中心的距离；terrain() 再在树根位置抬高地表，让树的存在反过来影响地形。 map() 的教学重点是“距离 + 材质参数一起返回”。地面默认 matID=0，树干命中时…

**独特亮点**

map 返回距离的同时携带材质和局部参数，可以减少后续重复定位。；树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。；小发光物可以用 analytic glow 加深度判断，不必真的 raymarch 几何。；森林远景靠雾和逆光遮挡重复纹理，比堆更多几何更划算。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#427 Tiny Planet: Earth / 小型地球隐式表面渲染器、#493 attic / 阁楼体积光场景 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 依赖多张纹理和固定构图，资产缺失时观感会明显下降。
- 地形、树、蘑菇、萤火虫都挤在单 pass，性能和调参耦合较强。
- 原作者版权说明较严格，知识库中适合作学习拆解，不适合直接复用发布。

### #11 Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader

- 原站：https://www.shadertoy.com/view/3dtBWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dtBWX-Cube_Circle_Sketch.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_isometric_cube_circle_pencil_deep）
- 技术标签：显式图层、插画构图与 NPR 合成、二维 SDF 基元、布尔组合与轮廓、Hash、伪随机与采样序列
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 的等轴测立方体环素描 shader。它把 12 个六边形放在圆周上，每个六边形内用三块四边形 SDF 表示立方体面；通过手工遮挡、面 normal 伪光照、圆形辅助线、方格纸背景、fbm 线条扰动、铅笔 hatch 和纸张颗粒，复刻数学几何稿的纸面质感。 在学习地图里，它是“2D SDF 也能画出 3D 结构感”的案例。它说明等轴测图形的深度感可以来自面分割、颜色、遮挡和线条，而不一定需要真实相机。

**做法拆解**

### 当前代码阅读 Common pass 提供了大部分 2D 工具：sdHexagon 画六边形，sdPoly4 画四边形，lBox 画无圆头线段，n2D/fbm 做纸张和手绘扰动，pencil 把颜色转成铅笔纹理。 主 pass 的坐标先经过两层扰动： 小尺度扰动模拟手绘线不直，大尺度扰动让纸面轻微起伏。 背景是两层方格纸。它用 mod 得到周期网格距离，再通过 smoothstep 混入蓝色线： 立方体环由 12 次循环生成。每个 cube 的中心在圆周上： 六边形是等轴测立方体的外轮廓。之后每个 cube 的三个可见面通过三组四边形构成。源码用 j=0,2,4 遍历六边形顶点，取相邻三点和中心组成一个 face quad： max(sdPoly4, d) 把 face 限制在六边形内部。prevD 用来裁掉前一个六边形，避免相邻 cube 重叠时边缘穿插错误。 伪光照也在 2D 中完成。每个面有固定的 3D normal： normal 的 xy 按 cube 角度旋转，再和光方向点乘得到 diffuse。虽然没有真实 3D 坐标，但足以让三个面有明暗差。 最终风格化来自 pencil(col, q*iResolution.y/450.)。它把当前颜色灰度和几层拉伸噪声比较，生成类似铅笔 hatch 的覆盖层。最后再乘纸张颗粒 hash，并做 sqrt gamma。 ### 教学拆解 建议按六步读： 1. 先读 sdHexagon 和 sdPoly4，理解 cube 外轮廓与三个面。 2. 再读 12 次圆周摆放，理解 cube ring 的构图。 3. 再读 prevD 裁切，理解重叠顺序如何处理。 4…

**独特亮点**

等轴测立方体可由一个六边形和三块四边形面组成。；2D SDF 绘制时，遮挡顺序可以通过距离场裁切模拟。；固定面 normal 能给 2D 几何带来足够的 3D 感。；方格纸、guide line、纸张颗粒和 hatch 是技术稿风格的关键层。；Common pass 适合放通用 2D SDF 与噪声工具，主 pass 保持构图逻辑。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#542 [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader、#493 attic / 阁楼体积光场景 shader、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 没有真实 3D 几何、透视或相机运动，旋转视角无法成立。
- 遮挡顺序是为固定圆环构图写的，不是通用 z-buffer。
- 铅笔算法是经验噪声覆盖，不是真实笔触模拟。

### #278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

- 原站：https://www.shadertoy.com/view/flt3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/flt3zl-Glowing_Offset_Triangles.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_glowing_offset_triangles）
- 技术标签：Hash、伪随机与采样序列、距离倒数、Glow 与二维发光轮廓、线段、Bezier、曲线距离与描边、Diffuse、Specular、Rim 与经验补光、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个程序化发光三角裂缝 shader。它把偏斜三角格拆成围绕内心的可开合 wedge，再用距离场边界、随机开合、噪声 glow 和伪 3D 光照做出暗色板块中的橙粉能量裂纹。

**做法拆解**

### 当前代码阅读 单 Image pass。源码里有一个纹理输入，但默认 TEXTURE 宏是注释掉的，因此当前主要效果不依赖外部图片；画面由程序三角网格生成。 代码先用 skewXY/unskewXY 把屏幕坐标映射到偏斜三角网格，再通过 sdTri、sdTriR、inCentRad 等函数得到每个三角单元及其内心结构。核心做法是把大三角拆成围绕内心的 3 个 wedge 小三角，用 hash 和 iTime 控制边是否打开，以及中心点向对边偏移的程度。 裂缝发光由 GLOW 分支和噪声扰动控制，板块表面用法线近似、diffuse/specular 和 face decoration 增加立体感。OFFSET_TRIS、OUTER_FACE_DECO、ANIMATE 等宏决定是否启用偏移三角、外圈装饰和动画。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture shared image texture, default code path not used | 0:4dfGRr | ### 教学拆解建议 - 运行时打开/关闭 TEXTURE 和 FACE_DECO，比较纹理分支对最终观感的影响。 - 把三角网格拆分逻辑单独整理成可复用算法卡。 - 记录哪些宏适合暴露给前端 shader 实验面板。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、…

**独特亮点**

先做 skew 坐标，再在规则三角网格里求局部单元，可稳定生成三角镶嵌。；三角内心和三条边的组合很适合构造“可开合花瓣/机械板块”。；裂缝 glow 可以放在板块背后，以距离场边界为遮罩，比直接给边上色更有深度。；用宏开关保留 texture、face decoration、动画分支，便于同一套结构快速变体。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#270 Night's Backbone / 纯程序化银河生成样本、#11 Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画、#493 attic / 阁楼体积光场景 shader

**边界与注意**

- 单 pass 代码很长，宏分支较多，阅读时需要先确定实际启用的定义。
- 默认没有用外部纹理，但 metadata 仍记录了 texture 输入，知识库里要标注“输入存在但默认不采样”。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #328 Wet stone / 程序化湿石材质/形体 shader

- 原站：https://www.shadertoy.com/view/ldSSzV
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldSSzV-Wet_stone.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_wet_stone_material_quality）
- 技术标签：Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。

**做法拆解**

### 当前代码阅读 单 Image pass。rock 从球体开始，用多个随机方向的大球做 smooth subtraction，把规则球削成不规则石块。map 再叠加 fbm 位移，并与地面平面 union。 map_detailed 用高频 fbm 计算更细法线，getOcclusion 同时估计 AO 和角落遮蔽。材质 getStoneColor 用噪声生成沙/深色基底混合，再叠加 diffuse、两层 specular 和接近白色的菲涅尔，让石头表面像覆盖薄水膜。 ### 教学拆解建议 - 与岩石、泥土、湿表面、PBR 材质章节建立交叉引用。 - 源码跳转重点为 rock()、map_detailed()、getOcclusion()、getStoneColor()。 - 可补一段“湿润感来自高光/Fresnel/AO，而不只是 base color”的教学说明。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。 学习要点： - 湿石案例要分成形体、微表面和材质三层读：先有不规则石块轮廓，再有高频法线，最后才是湿润反光。 - 随机大球 smooth subtraction 很适合生成自然切削轮廓，比直接用噪声…

**独特亮点**

随机大球减法是生成自然石块轮廓的有效办法。；粗 map 和细 map_detailed 分开，可兼顾速度和法线细节。；湿润材质主要靠高光、菲涅尔和暗部 AO，不只是颜色变深。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例、#988 Analytic Normals 3D / 3D value noise 解析法线教学 shader

**边界与注意**

- 场景固定，只有一块石头和地面。
- 材质是经验式近似，不是严格 PBR。
- 适合归类到“程序岩石/湿材质/SDF 单物体”。

### #403 Flaring / 用 ridged/domain-warped FBM 生成程序...

- 原站：https://www.shadertoy.com/view/lsSGzy
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsSGzy-Flaring.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮能量团。

**做法拆解**

### 当前代码阅读 单 Image pass。顶部 TYPE 宏切换五套参数，控制 brightness、ray brightness、gamma、spot brightness、ray density、curvature、RGB 权重和噪声类型。noise 默认从 iChannel0 纹理采样，也可以打开 PROCEDURAL_NOISE 使用 sin hash。fbm 有三种模式：ridged、sin(noise) 和普通 FBM。 mainImage 把屏幕坐标居中并按 curvature 缩放，计算半径 r 和沿两个固定方向的投影 x/y。启用 YO_DAWG 时，先用两次 fbm 互相扰动 x/y，相当于 domain warping。最终 val = fbm(vec2(r + y*ray_density, r + x*ray_density - y))，经过 smoothstep、sqrt、颜色反相、中心 spot 混合和 gamma 后得到 flare。 ### 教学拆解建议 - 标签建议：procedural flare、ridged noise、domain warp、screen-space energy、macro presets、NC-SA。 - 手册中应分开讲“噪声坐标生成”和“曝光/反相/spot 后处理”。 - 可与 bloom/镜头 flare 后处理对比，说明本条是从零生成图案。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化…

**独特亮点**

flare 不一定需要光线几何，径向坐标加 domain-warped FBM 就能形成射线感。；把几套视觉风格写成宏参数，是调 procedural effect 的有效方式。；ridged noise 更适合高对比裂纹/射线，sin-noise 更适合波纹状条带。；最后阶段的反相、clamp 和 pow 决定“发亮”观感，应该和噪声生成分开调。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#627 Dynamism / “噪声梯度的散度”可视化 shader、#194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader、#670 Base warp fBM / domain-warped fBM 基础纹理

**边界与注意**

- 默认依赖纹理噪声；缺失纹理时视觉会明显变化。
- 参数都是编译期宏，不能在运行时平滑切换风格。
- 它是屏幕空间 flare，不包含真实光源遮挡、镜头模型或 HDR bloom。

### #542 [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader

- 原站：https://www.shadertoy.com/view/MltcDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/MltcDB-_SH18_Ink_Drawing.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_portrait_ink_npr_deep）
- 技术标签：平铺、极坐标、对称与重复图案、显式图层、插画构图与 NPR 合成、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 肖像转墨水画的 NPR shader。它用平滑球体、椭球、切割和重复扇区构建女性半身像，把头发、眉眼、睫毛等墨色区域通过 colorVariation 从距离函数内部带出来；渲染阶段用纸张 fbm、march 轮廓记录、噪声扰动、简化高光和阴影，把 3D 雕塑压成蓝黑墨线插画。 在学习地图里，它是“角色 SDF 与非真实感渲染结合”的案例。它说明 NPR 不是只在最后加滤镜，几何阶段就可以为墨色、线条和风格做准备。

**做法拆解**

### 当前代码阅读 distScene(vec3 pos, out float colorVariation) 是整幅画的核心。它返回场景距离，同时通过 colorVariation 累积墨色区域。开头整体绕 y/xz 缓慢旋转，让头像有轻微动态： 脸部主形体从球开始，后脑和头发用另一个球 smoothmin 进去。头发先用球面角度生成噪声： 这一步不仅让头发变黑，还把距离轻微向内外扰动，产生毛发边缘。 发髻/卷发部分使用极角分段。div = 2*PI/18 把角度分成 18 份，c=floor(angle/div) 得到段号，再把坐标折回一个扇区并旋转，最后用小球/管状距离生成一束束卷发： 五官和身体是大量局部 SDF：鼻子用 distEllipsoid，眼眶用 smoothmax 从头部挖凹，眉骨和眉毛是旋转 ellipsoid，眼睛是小球和减法，嘴唇由几段 ellipsoid 和挖空组成，耳朵是 ellipsoid 加内部空洞，肩部和胸像是球/平滑体组合。 smoothmin/smoothmax/smoothabs 是造型关键：smoothmin 让不同部件融合成雕塑；smoothmax 用来挖洞或切割，例如眼窝、耳洞、胸像截面；smoothabs 做左右对称但保留平滑中线。 渲染阶段先生成纸色： raymarch 命中后，如果 colorVariation 高，就把纸色混向墨色。轮廓线不是几何边缘检测后处理，而是在 march 过程中记录“距离开始变大但仍靠近表面”的最小值： 随后 outline 经过 fbm 扰动和平滑，混入墨色，形成手绘边缘。白色高光是一个简化 specular，经 fbm 打碎后混…

**独特亮点**

角色 SDF 可以用大量小 ellipsoid 平滑组合，而不是只靠一个复杂公式。；几何函数可以额外输出材质/墨色权重，服务后续 NPR。；头发、睫毛等细节适合用角度重复和噪声扰动生成。；march 过程中的局部距离趋势可以用来做轮廓线。；纸张纹理、阴影和高光都应带一点噪声，才像手绘而不是硬 CG。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#11 Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader、#239 grass field with blades / SDF 独立草叶草场、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader

**边界与注意**

- 肖像由手工 SDF 参数堆叠，换脸或重用需要大量调参。
- 轮廓线依赖 raymarch 距离行为，不如几何边/曲率线稳定可控。
- 没有真实笔触方向场，墨线主要来自轮廓和材质块。

### #843 pyroclastic explosion / pyroclastic noise 爆炸表面 shader

- 原站：https://www.shadertoy.com/view/XdfGz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdfGz8-pyroclastic_explosion.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pyroclastic_noise_displaced_sphere_deep）
- 技术标签：火焰、等离子与燃烧密度场、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 pyroclastic noise 爆炸表面 shader。它从动画球体距离场出发，用 3D fbm 噪声扰动距离场表面，得到块状、翻滚的爆炸轮廓；sphere tracing 命中后，用同一个噪声位移值查白黄红灰的颜色梯度，并用距离场法线给外层烟尘做简单明暗。代码中保留了体积 raymarch 版本，但当前主输出是 opaque surface 爆炸。 在学习地图里，它是“从球体到爆炸火球”的基础案例。它说明 pyroclastic 效果的核心并不是复杂几何，而是噪声位移同时驱动轮廓和材质分层。

**做法拆解**

### 当前代码阅读 参数区定义了两套 march：表面 sphere trace 和体积 march。当前主函数实际调用： 所以缩略图主要是带噪声位移的表面爆炸，而不是完整体积积分。 噪声由 noise(vec3) 和 fbm(vec3) 构成。fbm 使用旋转矩阵 m 在不同 octave 间旋转坐标，减少轴向重复。最后一层使用 abs(noise(p))，让局部细节更尖锐。 距离场在 distanceFunc(vec3 p,out float displace)： 基础球半径随时间在 sin(iTime*0.25)+0.5 附近变化。displace 是当前位置的 fbm 值，乘 _NoiseAmp=-0.5 加到距离上。因为幅度为负，高噪声区域会把表面向外/向内推，形成凹凸团块。_NoiseAnim=vec3(0,-1,0) 让噪声随时间沿 y 方向滚动，像烟火在翻腾。 法线 dfNormal 用距离场差分估计。默认是 forward difference，比 central difference 快。颜色梯度由 gradient(float x) 给出四段： | 区间 | 颜色含义 | |---|---| | 低值 | 白热核心 | | 中低 | 黄色火焰 | | 中高 | 红色火焰 | | 高值 | 灰色烟尘 | shade(p,displace) 先把 displacement 重新映射： 也就是说噪声位移值不只是几何扰动，还直接决定材质颜色。较低噪声区域偏白黄，较高区域更红/灰。随后用法线 z 分量做简单 diffuse： 只有 displacement 较高的区域更受 diffuse 影响，这让灰…

**独特亮点**

Pyroclastic 爆炸可从“球体 SDF + 噪声位移”开始。；噪声位移值可以同时控制形状和颜色梯度。；外层烟尘适合比内部火焰更依赖法线明暗。；旋转 octave 的 fbm 能减少噪声方向性。；保留 surface 和 volume 两条路径，便于比较效果和成本。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#670 Base warp fBM / domain-warped fBM 基础纹理、#194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader、#50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader、#378 Ball Of Fire / 紧凑的程序火球/日冕 shader

**边界与注意**

- 当前主输出不是完整透明体积，只是噪声位移表面。
- sphere tracing 循环没有命中后提前退出，效率不够理想。
- 光照非常简化，没有真实自发光遮挡、阴影或散射。

### #931 textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物

- 原站：https://www.shadertoy.com/view/XsfXW8
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfXW8-textured_ellipsoids.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

**做法拆解**

### 当前代码阅读 代码明确引用 Gardner 1985 的 textured ellipsoids 思路：先用 intersect_ellipsoid 求射线与椭球的交点、法线和穿透厚度 l。draw_obj 再取表面点 P、中点 Pm、法线 N 和视线方向，分别计算 silhouette 项 As 和 interior 项 Ai。 关键是透明度不是固定体密度，而由两个因素控制：一是 nd = -dot(N,D)，即轮廓处视线与表面法线夹角造成的 silhouette fade；二是穿透厚度和内部噪声 ni 造成的 interior opacity。二者组合后用 alpha 混合到天空背景。空格键可切换把 interior 和 silhouette 分开展示。 ### 教学拆解建议 - 教学书中应归入“透明/半透明近似”而不是“真实体积渲染”。 - 可补一个对比小节：textured ellipsoid、shell rendering、raymarched volume 三者成本与可信度差异。 - 后续本地预览应验证空格键切换的 interior/silhouette 分离显示。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：半透明、次表面散射与有机材质、相机射线与解析几何求交。难度 3，定位：教程样本。 学习说明： 一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装…

**独特亮点**

椭球交点的厚度 l 可直接近似体积吸收深度。；透明度在 silhouette 处按 dot(N,Eye) 衰减，能避免椭球边缘硬轮廓。；表面点和内部中点分别采噪声，可把外轮廓和内部云纹分开控制。；把 interior/silhouette 分屏展示是理解算法的好教学方式。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#183 2D Clouds / 轻量 2D 程序云 shader、#678 Chill Smoke Orb / 短小的单 pass 体积烟雾球、#996 Starship_reentry / 屏幕空间高速光轨 shader、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 源码包含 IQ 噪声片段，标注 CC BY-NC-SA 3.0。
- 这是假体积，不会产生真实多重散射或复杂遮挡。
- 当前截图只展示默认合成模式，未验证键盘切换模式。

### #50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader

- 原站：https://www.shadertoy.com/view/4ddXW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ddXW4-Noise_3D_Fly_Through.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_3d_noise_flythrough_cc_by_nc_sa_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、光学界面、折射、Fresnel 与全反射、Value、Gradient、Perlin 与 Simplex Noise、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个三维噪声等值面飞行 raymarch shader。它用三层 fbm 构造 blob 状隐式表面，用正弦路径构造弯曲 tunnel，并通过 smooth max 把噪声表面与隧道空间平滑结合；相机沿路径飞行，命中后用差分法线、AO、软阴影、Fresnel、双层 specular 和距离雾渲染出湿润青绿色洞穴团块。 在学习地图里，它是“噪声作为几何而不是贴图”的重点案例。读完它以后，再看云、岩洞、体积地形和有机 SDF，会更容易理解 noise field 如何参与 map(p)。

**做法拆解**

### 当前代码阅读 源码标注 CC BY-NC-SA 3.0，并说明 raymarching/noise/lighting 参考 iq，camera path 参考 Shane，额外 specular trick 参考 TDM。整体是标准单 pass SDF/raymarch 管线。 基础噪声是 value noise：hash 给 lattice 点随机值，noise(vec3 x) 对 8 个角做三线性插值，f = f*f*(3-2*f) 平滑局部坐标。fbm 叠三层 noise，权重 0.5、0.25、0.125。 noiseDist(p) 把三维 fbm 转成隐式距离样信号： 当 fbm 接近 isoline 时形成等值面。它不一定是严格 signed distance，但可以作为 raymarch 近似场。 path(z) 定义弯曲隧道中心线： map(p) 同时计算噪声 blob 和隧道： 这里 d2 是到隧道圆柱边界的距离，-d2 代表隧道内部关系。smax 平滑合并噪声表面和隧道，使相交处不硬切。因为场不严格，castRay 用 t += res.x * MarchDumping 保守推进。 命中后 calcNormal 用中心差分估计法线，calcAO 沿法线多次采样估计遮蔽，softshadow 沿光线短步进估计阴影。render 中光照包括： - diffuse，光源方向取 -rd，像头灯。 - ambient，随法线 y 分量变化。 - Fresnel，pow(1+dot(nor,rd),2)。 - 高光，反射方向和光方向的 100 次幂。 - 额外高光 trick：把法线减去 norma…

**独特亮点**

3D fbm 可以作为隐式几何场，而不只是颜色贴图。；非严格距离场 march 时使用 damping 能减少穿透风险。；smooth max/min 适合融合噪声表面和基础几何。；头灯式光照适合隧道飞行，因为光源和视线方向一致。；额外 specular 法线扰动能给湿润有机表面增加亮点。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#670 Base warp fBM / domain-warped fBM 基础纹理、#328 Wet stone / 程序化湿石材质/形体 shader、#278 Glowing Offset Triangles / 程序化发光三角裂缝 shader、#493 attic / 阁楼体积光场景 shader

**边界与注意**

- 许可为 CC BY-NC-SA 3.0，并包含多处社区参考来源，复用要保留约束和 attribution。
- noiseDist 不是严格 SDF，raymarch 参数需要经验调节。
- 没有真实体积散射，雾化主要是距离 fade。

### #465 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader

- 原站：https://www.shadertoy.com/view/Md33zB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md33zB-Rorschach_test.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Rorschach test 是一个镜像阈值噪声生成墨迹图案的 shader。它用 3D simplex fBM 生成动态噪声，把 x 坐标折叠成左右对称采样，再通过中心偏置和 smoothstep 阈值形成深色 inkblot。适合学习如何把基础噪声约束成具有明确构图语义的 2D 图案。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。源码先定义 inkColor 和 paperColor，再使用 3D simplex noise 和 5 octave fbm。第三维使用 iTime * speed，让墨迹随时间缓慢变化。 mainImage 的关键是水平镜像：uv.x = 1.0 - abs(1.0 - uv.x * 2.0) 把左右两侧折叠到同一个采样空间，所以噪声自然变成对称图案。blot = fbm(p*3.0+8.0) 生成墨迹主体，shade = fbm(p*2.0+16.0) 生成纸面/墨色内部变化。 阈值部分把 sqrt(uv.x) 和 abs(0.5-uv.y) 加到 noise 上，让墨迹更容易集中在画面中心并沿竖轴展开。smoothstep(0.65, 0.71, blot) 把连续噪声变成墨迹遮罩，再用 shadeContrast 调暗局部。最终在纸色和墨色之间 mix，并按屏幕中心距离加暗角。 ### 教学拆解建议 - 与 kaleidoscope、bilateral symmetry、polar symmetry 图案放在同一小节。 - 补一个分阶段示意：raw fBM、mirror fBM、threshold mask、paper/ink composite。 - 保留 simplex noise attribution，避免把噪声函数当作无来源公共模板。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 2，定…

**独特亮点**

水平坐标折叠是生成对称图案的最小技巧。；连续 fBM 经过 smoothstep 阈值后，可以从纹理变成明确形状遮罩。；加入 sqrt(uv.x) 和垂直中心距离偏置，可以控制墨迹集中区域。；第二层低频噪声可作为墨色浓淡变化，避免纯色剪影。；纸色、墨色和暗角让抽象噪声更像具体媒介。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#183 2D Clouds / 轻量 2D 程序云 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#382 Beautypi / 居中的程序化虹膜/眼睛 logo、#270 Night's Backbone / 纯程序化银河生成样本

**边界与注意**

- 形状完全由噪声和阈值控制，不支持人工指定轮廓。
- 视觉是 2D 图案，没有真实墨水扩散或纸张纤维模拟。
- 源码未明确整体许可证；其中 simplex noise 来源需要继续保留原始 attribution。

### #627 Dynamism / “噪声梯度的散度”可视化 shader

- 原站：https://www.shadertoy.com/view/MtKSWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtKSWW-Dynamism.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：流体压力、散度、旋度与固定子步、平铺、极坐标、对称与重复图案、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 3，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个“噪声梯度的散度”可视化 shader。它把 fbm 先变成梯度场，再对梯度求散度，得到类似 DLA 的尖锐分叉纹理，最后通过多相位着色和径向模糊做成红蓝电流爆发画面。

**做法拆解**

### 当前代码阅读 作者说明已经点明核心：先生成高衰减 fbm，再计算噪声梯度，最后对梯度求散度，得到这种 DLA 感图案。Buffer A 和 Buffer B 分别生成四组不同时间/相位的梯度场；grdf 用有限差分取 fbm 梯度并归一化。 Buffer C 的 div 对梯度纹理做邻域差分，得到正负散度，并按时间相位给不同通道着色。Image pass 对 Buffer C 做径向采样模糊，权重由 wcurve 控制，同时用时间导数调整位移强度，形成向中心/外侧拉伸的爆发感。 ### 教学拆解建议 - 教学书中单列“gradient/divergence procedural pattern”，和 curl noise、flow field 对照。 - 可补四 pass 数据流图：fbm -> gradient -> divergence -> radial blur。 - 前端标签建议补 divergence-noise、gradient-field、multipass-procedural-pattern、noncommercial-license。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。 学习说明： 一个“噪声梯度的散度”可视化 shader。它把 fbm 先变成梯度场，再对梯度求散度，得到类似 DLA 的尖锐分叉纹理，最后通过多相位着色和径向模糊做成红蓝电流爆…

**独特亮点**

对 fbm 求梯度再求散度，是从普通噪声得到分叉/裂纹图案的强技巧。；多个相位的梯度场放在 RGBA 中，可在后续 pass 混合出复杂颜色层。；径向 blur 不只是后期，它能把散度图案变成速度/爆发感。；作者认为方法可扩展到 3D，适合后续做体积裂纹或能量云实验。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#427 Tiny Planet: Earth / 小型地球隐式表面渲染器、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#403 Flaring / 用 ridged/domain-warped FBM 生成程序...、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 多 buffer 结构对单 pass 迁移不友好。
- 画面抽象，不能直接给出具体物体语义。

### #774 Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例

- 原站：https://www.shadertoy.com/view/Ws3XWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ws3XWl-Sphere_FBM.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。sdBox 定义基础盒体，sdBase 在单元格内放置随机半径球，sdFbm 迭代 7 个 octave，把更高频、更小尺寸的球场通过 smax 平滑组合到距离场中。map 返回最终距离和材质信息。 raycast 先用 iBox 求射线与包围盒交段，只在盒内 march，节约大量空域采样。命中后 calcNormal 用四面体差分估计法线，calcSoftShadow 再沿灯光方向二次 march，最后输出有阴影和暖色 rim 的多孔体。 ### 教学拆解建议 - 标签建议：合法 SDF 细节、sphere field、subtractive fBM、平滑布尔、包围盒裁剪、软阴影、MIT 示例。 - 教学中应重点对比“噪声位移表面”和“多尺度距离场雕刻”的 raymarch 稳定性。 - 可补一张 octave 示意图：基础盒体、第一层大孔、后续小孔、最终 shading。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计。难度 4，定位：核心样本。 学习说明： 一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。 学习要点： - 用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。 - 多尺度球场可作为“真正有…

**独特亮点**

用包围盒求交限制 march 区间，是封闭 SDF 物体的重要优化。；多尺度球场可作为“真正有体积孔洞”的替代方案，比贴图 bump 更真实。；smax/平滑布尔决定孔洞边缘硬软，是材质风格的核心参数。；先保留距离场 bound，再加细节，能降低 raymarch 穿透风险。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#328 Wet stone / 程序化湿石材质/形体 shader、#50 Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader、#843 pyroclastic explosion / pyroclastic noise 爆炸表面 shader、#670 Base warp fBM / domain-warped fBM 基础纹理

**边界与注意**

- 高 octave 的孔洞细节很贵，远景需要 LOD 或减少步数。
- 孔洞分布基于 hash，艺术指导能力弱于手工建模。
- 截图展示单块体，若扩展到大场景需要空间重复和实例裁剪。

### #378 Ball Of Fire / 紧凑的程序火球/日冕 shader

- 原站：https://www.shadertoy.com/view/lsf3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsf3RH-Ball_Of_Fire.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。

**做法拆解**

### 当前代码阅读 这是单 pass 纯公式火球。snoise(vec3 uv, float res) 并不是完整 Perlin，而是把三维坐标量化到网格，通过 fract(sin(...)) 生成格点随机值，再对 xyz 做三线性平滑插值，返回 -1 到 1 的值噪声。主函数把屏幕坐标转为以中心为原点的平面坐标，用半径生成基础亮度 3.0 - 3.0*length(2*p)，再把二维平面映射成 (angle, radius, constant) 的 3D 噪声坐标。 循环叠加 7 个 octave，频率每层翻倍、幅度递减，噪声沿半径/时间方向缓慢流动。最终颜色不是调色板，而是把同一个 color 分别取一次、平方、立方放进 RGB，因此中心会爆白，边缘呈现红橙衰减。 ### 教学拆解建议 - 标签建议：2D plasma、径向噪声、angle-radius 坐标、火球、octave value noise、低成本特效。 - 教学中应把它和体积火焰、流体火焰、粒子火焰分开。 - 可作为移动端/远景 sprite 火焰的基础例子。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、坐标系统、时间驱动与调色。难度 2，定位：核心样本。 学习说明： 一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。 学习要点： - 对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到…

**独特亮点**

对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到环绕火焰感。；用同一标量亮度的 1/2/3 次幂映射 RGB，是快速生成火焰色阶的老派技巧。；这种火球没有体积 raymarch，成本极低，适合做远景、sprite 或教学样例。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader、#627 Dynamism / “噪声梯度的散度”可视化 shader、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#493 attic / 阁楼体积光场景 shader

**边界与注意**

- 没有真实体积吸收、散射或表面几何，近看会暴露为 2D 径向噪声。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #183 2D Clouds / 轻量 2D 程序云 shader

- 原站：https://www.shadertoy.com/view/4tdSWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tdSWr-2D_Clouds.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 教程，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_noise_cloud_mask_quality）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、云、烟、雾的多尺度密度场、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。核心由 hash、simplex 风格 noise 和 7 层 fbm 组成。mainImage 中先算一个低频 q 作为大尺度位移，再分三组噪声： - ridged noise r 用 abs(noise) 生成云边卷曲和硬一点的云体轮廓。 - 普通 noise f 生成云团覆盖形状，并和 r 相乘增强云内部层次。 - c / c1 是更高频的颜色噪声，用来让云体不是纯白。 最后用 cloudcover + cloudalpha*f*r 作为遮罩，在蓝天渐变和带暖色的云色之间混合。时间只是在 uv 上做缓慢平移，因此运动感来自噪声场漂移，而不是真实流体。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：云、雾、烟与体积积分、坐标系统、时间驱动与调色。难度 2，定位：教程样本。 学习说明： 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 学习要点： - 这篇是 2D 屏幕空间云遮罩，不是体积云；所有层次都来自 uv 上的噪声、遮罩和颜色映射。 - q = fbm(...) 先做低频坐标扰动，让云团大形不只是直接采样一张 noise。 - r 使用 abs(noise) 的 ridged 累加，负责云边卷曲和较硬的絮状骨架。 - f 是主体覆盖率，和 r 组合后变成 …

**独特亮点**

用低频 fbm 扰动 uv，可以让云的整体形状更自然。；abs(noise) 的 ridged 结果很适合做云边、山脊、烟雾卷曲。；云色可以用二次噪声调制，避免白色遮罩直接盖在天空上。；少量常量参数就能控制云量、亮度、覆盖率和漂移速度。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#465 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#670 Base warp fBM / domain-warped fBM 基础纹理、#493 attic / 阁楼体积光场景 shader、#931 textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物

**边界与注意**

- 本质是 2D 贴片，没有视差和体积深度。
- 没有光源方向、阴影投射或天气系统。
- 云层样式高度依赖固定调参，换比例时需要重新平衡噪声尺度。

### #194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader

- 原站：https://www.shadertoy.com/view/4ttGWM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ttGWM-301_s_Fire_Shader_-_Remix_3.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 核心，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、屏幕空间扭曲、折射与法线偏移、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短小的 plasma-fire remix shader。它用纹理采样和 fbm 噪声生成从底部升起的火焰密度，再用白黄到暗红的颜色梯度叠到城市背景上，适合作为快速火焰/热浪效果的基础模板。

**做法拆解**

### 当前代码阅读 单 pass 代码很短，核心函数是 rand、noise、fbm。它采样一张纹理作为背景或扰动来源，再用多层噪声沿垂直方向叠出火焰密度，最后按高度和密度映射到白黄橙红的火焰色带。 作为 remix，它的价值在于传统 plasma-fire 技法：少量 noise/fbm 加颜色曲线就能得到可用火焰，背景贴图让火焰更有场景感。 ### 教学拆解建议 - 标签建议：2D 火焰、fbm、domain warping、温度色带、屏幕空间特效、remix 链路。 - 可与体积火焰案例对比，说明二维火焰便宜但缺少真实遮挡和相机视差。 - 后续可提取一个“高度衰减加噪声扰动”的教学伪代码，帮助前端读者复现。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：核心样本。 学习说明： 一个短小的 plasma-fire remix shader。它用纹理采样和 fbm 噪声生成从底部升起的火焰密度，再用白黄到暗红的颜色梯度叠到城市背景上，适合作为快速火焰/热浪效果的基础模板。 学习要点： - 这是 2D plasma fire remix，不是体积火或物理燃烧；核心是屏幕坐标、fbm domain warp 和温度色带。 - 垂直高度项、时间平移和多层噪声速度差共同制造火焰上升感。 - q/qb/q2/q3/q4 等多组 fbm 可理解为低频热流和二次扰动，先扭曲密度再调色。 - 白黄底部、橙红中段和暗烟顶部能建立温度层次，哪怕没有真实光照也能读成火焰…

**独特亮点**

垂直坐标加 fbm 扰动是火焰上升感的核心。；白色高亮底部和暗红烟雾顶部能建立温度层次。；背景图即使很暗，也能让程序火焰有空间归属。；短 shader 更适合当素材效果模块，而不是完整场景。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#427 Tiny Planet: Earth / 小型地球隐式表面渲染器、#670 Base warp fBM / domain-warped fBM 基础纹理、#403 Flaring / 用 ridged/domain-warped FBM 生成程序...

**边界与注意**

- 火焰是二维屏幕效果，不包含真实体积遮挡。
- 依赖一张背景/噪声纹理，纯程序复用时要替换输入。
- 作为 remix 作品，后续公开或训练用途要额外追踪原始作者链路。

### #678 Chill Smoke Orb / 短小的单 pass 体积烟雾球

- 原站：https://www.shadertoy.com/view/tflBDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/tflBDM-Chill_Smoke_Orb.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、体积受光、阴影密度与发光载荷、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的单 pass 体积烟雾球。它用球状密度场约束主体，再在 raymarch 步内叠加多倍频旋转噪声，最终靠灰度累积和距离衰减形成柔软发光的烟雾 orb。

**做法拆解**

### 当前代码阅读 单 Image pass，代码只有 56 行。核心函数 orb(vec3 p) 给出一个球状基底，mainImage 中用 128 步前向 march 积累亮度。每一步把 p = vec3(u*d, d+t) 视作沿视线推进的位置，然后在内部噪声循环里反复旋转 p.xy 并按倍频累加扰动。 代码没有外部纹理，也没有真正的 buffer feedback。自动报告把它归到 temporal feedback，实际更像“时间作为 z 偏移和旋转相位”的单帧动画：iTime 推动采样坐标和旋转角，烟的连续性来自程序噪声场随时间平移。 ### 教学拆解建议 - 与其它“短代码体积”条目统一 density field 和 not feedback 标注。 - 可做一页“短代码中的 for 逗号表达式如何读”的源码阅读提示。 - 前端源码重点跳到 orb() 和主循环的密度累积行。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。 学习说明： 一个短小的单 pass 体积烟雾球。它用球状密度场约束主体，再在 raymarch 步内叠加多倍频旋转噪声，最终靠灰度累积和距离衰减形成柔软发光的烟雾 orb。 学习要点： - 用球形距离/密度作为体积效果的主体边界。 - 在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。 - 对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 orb + ma…

**独特亮点**

用球形距离/密度作为体积效果的主体边界。；在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。；对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 orb + march + noise warp 三段结构。；灰度烟雾适合作为调色模板：先把密度结构做稳，再单独替换色阶和背景。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#996 Starship_reentry / 屏幕空间高速光轨 shader、#931 textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物、#493 attic / 阁楼体积光场景 shader、#239 grass field with blades / SDF 独立草叶草场

**边界与注意**

- 没有物理流体状态，无法表达守恒、涡量或碰撞。
- 128 步 march 对移动端偏贵，短代码牺牲了可调参数和提前退出控制。
- 视觉主要靠屏幕中心构图，换镜头时需要重新平衡密度和曝光。

### #996 Starship_reentry / 屏幕空间高速光轨 shader

- 原站：https://www.shadertoy.com/view/XX3fDH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XX3fDH-Starship_reentry.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_screen_space_reentry_streaks_deep）
- 技术标签：云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Starship_reentry 是一个屏幕空间高速光轨 shader。它没有真实飞船和大气，而是把屏幕坐标拉成斜向运动空间，再用 50 次循环叠加受 fbm 扰动的亮度奇异点，最后通过 tanh 压缩得到再入火光的白芯、橙色尾焰和烟雾拖影。它适合作为“少量代码做强烈 VFX 运动感”的案例。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。核心不是 raymarch 或 SDF，而是屏幕空间坐标变换、fbm 扰动和多条奇异亮度函数叠加。 - GLSL 行数：62 - GLSL 字节数：1820 - 主要函数名：rand, noise, fbm, mainImage - 关键技术：屏幕空间构图、fbm、循环生成多条光轨、相机 shake、指数亮度、tanh tone mapping ### 坐标先被拉成斜向运动空间 主函数一开始生成 shake，用 sin/cos 给屏幕坐标加上很小的时间抖动。随后把归一化屏幕坐标乘以一个 2x2 矩阵，把画面拉伸并旋转成斜向空间。缩略图里所有光轨统一向右下/左上方向延伸，就是这个坐标空间决定的。 这种做法很适合速度线：不需要每条线真的有位置和速度，只要把坐标系变成“沿运动方向拉长”，后面的距离函数自然会形成斜向拖尾。 ### fbm 控制烟雾和拖尾密度 rand 和 noise 是普通 2D value noise，fbm 叠加 5 个 octave，并用旋转矩阵减少轴向重复。主函数里 f = 3.0 + fbm(p + vec2(iTime * 7.0, 0.0)) 会随时间快速横向漂移，参与后面的分母形变。 另一个 tailNoise 会对每条光轨的贡献做扰动，并且随着循环编号增大逐渐变弱。这样光迹不是完全干净的几何线，而带有热烟、湍流和不稳定曝光感。 ### 50 条光轨如何叠加 循环从 1 到 50，每次用循环编号 i 和时间构造一个局部坐标 v。cos(i*i + ...) 让每条光轨的位置和相位都不同，sin/cos 的微小时…

**独特亮点**

很多高速 VFX 可以先在 2D 屏幕空间解决，不必立即建 3D 场景。；坐标矩阵能决定整张图的运动方向和视觉节奏。；“距离反比 + 高亮压缩”是制作发光线、流星、能量束的常用套路。；fbm 不一定只做纹理，也可以调制亮度分布和尾迹稳定性。；相机 shake 很小也有效，过大反而会破坏可读性。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#678 Chill Smoke Orb / 短小的单 pass 体积烟雾球、#931 textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物、#183 2D Clouds / 轻量 2D 程序云 shader、#395 Noise animation - Lava / 基于 flow noise 的二维熔岩动画

**边界与注意**

- 这是风格化光轨，不是再入物理模拟；没有热流、气动、遮挡或真实深度。
- 所有光迹都在屏幕空间叠加，缺少三维遮挡和透视层次。
- 轨迹数量固定为 50，复杂度和视觉密度绑定，缺少可控粒子系统结构。

### #382 Beautypi / 居中的程序化虹膜/眼睛 logo

- 原站：https://www.shadertoy.com/view/lsfGRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsfGRr-Beautypi.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_procedural_iris_layered_masks_deep）
- 技术标签：平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合、Value、Gradient、Perlin 与 Simplex Noise
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Beautypi 是一个 2D procedural iris shader。它用极坐标组织虹膜半径和角度，用 fbm 生成蓝绿纤维、中心黄环、暗纹和角膜白纹，再用 superellipse 高光、瞳孔 mask、外圈裁切和暗角完成 logo。它的学习价值在于展示“可识别自然纹理”往往来自清晰的层次顺序，而不是复杂几何。

**做法拆解**

### 当前代码阅读 这是 single image pass，无纹理输入。作者先实现一个经典 value noise，再做五层 fbm；真正的图像由多个 radial/polar mask 叠加出来。 - GLSL 行数：98 - GLSL 字节数：2262 - 主要函数名：fbm, hash, length2, mainImage, noise - 关键技术：2D value noise、fbm、polar coordinates、radial mask、angular noise、superellipse highlight、procedural iris layering ### 噪声基础 hash 用 fract(sin(n)*43758.5453) 生成伪随机值，noise(x) 做二维网格插值，并用 f*f*(3-2*f) 平滑。fbm(p) 叠加 5 层 noise，每层乘以旋转缩放矩阵 m，避免纹理沿 x/y 轴太明显。 这套 noise 不复杂，但对虹膜足够，因为虹膜需要的是有方向的纤维变化，而不是真实三维结构。 ### 极坐标组织虹膜 mainImage 先得到屏幕中心坐标 p，再计算： - r = length(p) - a = atan(p.y, p.x) 虹膜几乎所有结构都围绕 r 和 a 展开。沿半径控制瞳孔、中心黄环、外圈裁切；沿角度控制放射状纹路。代码还让 r 随时间轻微脉动，使眼睛有呼吸感。 ### 层次叠加顺序 生成顺序很重要： 1. 蓝绿色底色。 2. fbm(5.0*p) 混合出第一层虹膜色差。 3. 1.0 - smoothstep(0.2,0.6,r) 把中心混成黄色。…

**独特亮点**

程序虹膜优先用极坐标，而不是在 xy 里硬画条纹。；自然纹理的真实感来自多层 mask 顺序：颜色、暗纹、高光、裁切各司其职。；角度扰动是消除放射纹机械感的低成本方法。；四次方范数适合做更柔和、设计感更强的高光形状。；即使没有 3D 光照，合理的高光和暗角也能显著提升体积感。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#183 2D Clouds / 轻量 2D 程序云 shader、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#465 Rorschach test / 镜像阈值噪声生成墨迹图案的 shader、#670 Base warp fBM / domain-warped fBM 基础纹理

**边界与注意**

- 它是 2D logo 纹理，不包含眼球几何、眼睑、湿润泪膜或真实折射。
- 噪声和颜色参数为固定艺术设定，直接生成不同眼睛类型需要重新调色。
- 中心瞳孔和外圈裁切都是圆形 mask，近距离看会偏图标化。

### #594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader

- 原站：https://www.shadertoy.com/view/MssSRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/MssSRS-Noise_animation_-_Watery.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_domain_rotated_ridged_fbm_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Domain Warp、湍流与嵌套噪声、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个域旋转 ridged fbm 动画 shader。它用噪声纹理作为基础随机源，先通过 ridged fbm 计算局部旋转强度，再结合极角把坐标空间扭成旋涡状；随后在扭曲坐标中再次采样 ridged fbm，并用径向权重、正弦波带和 reciprocal 调色生成明亮的蓝色液态光纹。 在学习地图里，它是“坐标域比颜色更重要”的代表案例。画面看起来像复杂流体，其实关键不是粒子或流体模拟，而是两阶段噪声：第一次改坐标，第二次取颜色。

**做法拆解**

### 当前代码阅读 noise 函数非常短： 这里没有 hash，也没有插值噪声实现，所有基础随机性来自噪声纹理。x*.01 让纹理采样尺度很大，因此单次 noise 变化比较缓慢。 fbm 使用的是 turbulent / ridged 风格： abs((noise-0.5)*2.) 会把噪声围绕 0.5 折叠成脊状结构，暗谷和亮峰的关系被翻转，纹理更像火焰、云隙、液体高光，而不是普通柔和噪声。每一层后坐标乘 2 增加频率，再乘固定旋转矩阵 m2，减少各 octave 方向完全重合造成的格状感。 主函数先得到居中坐标 p，并保存原始坐标 bp 用于后面的径向权重。默认情况下： 这会把采样区域移到噪声纹理的另一个位置，避免图案中心刚好落在对称点。然后先计算一次低频 fbm： rb 不是最终颜色，而是域旋转的控制量。接下来： 这里的旋转角由两部分组成：rb*.2 是局部噪声扰动，atan(p.y,p.x) 是基于极角的全局旋转。后者会让不同方向的坐标天然带有旋涡感，前者则破坏过于规则的圆形结构。坐标旋转以后，再做第二次 fbm： 这次 rz 才用于着色。它继续被两个因子调制：dot(bp*5.,bp)+.5 让原始屏幕空间的半径参与亮度变化，sin(p.x*.5+time*4.)*1.5 加入一条随时间推进的波带。最后： 这是画面出现强烈白蓝光带的原因。分母 .1-rz 接近 0 时颜色会被急剧放大，形成高亮细丝；sqrt(abs(col)) 把暗部提亮，同时避免负值导致直接崩坏。这个调色方式很激进，但很适合能量流、液态光、云雾裂缝。 ### 教学拆解 建议按六步读： 1. 先读 noise。确认它来自外部噪声纹理…

**独特亮点**

先用一张低频噪声图改坐标，再采样另一层噪声，是液体/云雾/能量效果的通用套路。；ridged fbm 适合做光带、裂纹、云隙和液体高光，比普通 fbm 更有脊线结构。；atan 极角可以用极少代码给抽象纹理添加旋涡方向性。；reciprocal 调色能快速产生发光丝，但要配合 tone map、clamp 或后处理控制爆亮。；保留原始坐标 bp 作为权重，可以在域扭曲后仍然按屏幕位置调节亮度。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#670 Base warp fBM / domain-warped fBM 基础纹理、#403 Flaring / 用 ridged/domain-warped FBM 生成程序...、#194 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader、#627 Dynamism / “噪声梯度的散度”可视化 shader

**边界与注意**

- 依赖噪声纹理，本地数据库和前端预览要保证 iChannel0 正确绑定。
- 它是抽象 watery/noise animation，不是具体水体、海面或流体求解。
- reciprocal 调色数值很激进，在不同色彩管线或 HDR 输出里需要重新校准。

### #360 [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader

- 原站：https://www.shadertoy.com/view/llsGW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/llsGW7-_2TC_15_Mystery_Mountains.md)
- 学习位置：02 随机信号与程序纹理 / fBM、Ridged 与多频分形信号
- 难度与角色：4 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tiny_texture_heightfield_mountain_quality）
- 技术标签：性能预算、压缩表达与 Demoscene、音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。

**做法拆解**

### 当前代码阅读 这是 259 字符挑战风格的极短 shader。核心宏 F 对同一张纹理做不同频率/幅度采样，循环里不断推进 p += d，把纹理高度层当作山体高度。t = F F F F F F 把 6 层频率叠起来，if(t.x > p.y*.007+1.3) break 相当于沿视线撞到高度场。 颜色也被压缩在循环中：c = 1. + d.x - t*i; c.z -= .1，随着步进深度 i 变化得到远近层次和蓝色通道差异。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：地形、山谷、沙漠与自然场景。难度 4，定位：案例样本。 学习说明： 一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。 学习要点： - 这类极短 shader 的第一步不是照抄压缩写法，而是把宏展开成“采样高度、沿射线推进、判断命中、根据深度调色”四个清晰动作。 - 多频纹理高度能快速给出山脊起伏，视觉上像高度场；它不需要真实岩石材质，也能靠剪影和层叠关系成立。 - 固定步进里的循环索引天然提供远近信息，颜色可以直接随步数变浅、变蓝或变雾，从而形成山水式空间层次。 - 这种作品证明“山脉效果”的最低结构是轮廓、深度雾和色彩梯度，不是完整地形法线、材质和光照。 - 纹理输入是视觉必需资源；缺它时应把案例归为纹理高度场压缩技巧，而不是纯数学地形生成。 练习方向： - 第一阶段展开压缩宏。把原始宏改写成 sampleHeight、march…

**独特亮点**

多频纹理高度可以快速伪造连绵山脊。；步进深度天然可转成雾化和远近明暗。；极短 shader 适合学习“最小可行视觉结构”，不适合直接扩展维护。

**学习动作**

- 在源码中定位“fBM、Ridged 与多频分形信号”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#670 Base warp fBM / domain-warped fBM 基础纹理、#183 2D Clouds / 轻量 2D 程序云 shader、#594 Noise animation - Watery / 域旋转 ridged fbm 动画 shader、#239 grass field with blades / SDF 独立草叶草场

**边界与注意**

- 几乎没有可读命名，真正理解要把宏展开看。
- 依赖纹理输入，不是纯数学山体。
- 没有地表材质、相机控制或真实光照。
