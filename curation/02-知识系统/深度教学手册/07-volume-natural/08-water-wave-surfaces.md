# 7.8 波面、海洋、水滴与水面光学

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

## 学习定位

### 要掌握的概念

- 波面、海洋、水滴与水面光学
- 学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

### 练习目标

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

### 水体案例分层读法

水体 shader 要先分清“看到的是水面、水体内部，还是水主题场景”：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 无限海面高度场 | #1 Seascape、#898 Even faster procedural ocean | 多层波形、heightfield 追踪、法线差分、Fresnel 天空反射和太阳高光。 |
| 海岸/河流场景 | #911 Where the River Goes、#624 Castaway、#589 Malmousque | 地形、水面、泡沫、岸线、反射折射和景深后处理如何组合成可游走自然场景。 |
| 透明/体积水 | #623 Moana Water Shader、#277 OCEAN ELEMENTAL | 折射路径、Beer-Lambert 吸收、体散射、湿沙/泡沫和半透明水体外形。 |
| 水下氛围 | #977 Submerge、#775 Underwater Sun Rays | 重点不是海面几何，而是折射水面、雾化、强光扩散、多级 blur 和水下包裹感。 |
| 微缩水体叙事 | #981 Storm in a teacup、#895 Rough Seas Porthole | 水体只是叙事系统的一部分，要看容器、天气、道具、Sound pass 和镜头如何组织。 |

#977 Submerge 适合放在水下氛围与后处理交叉处：主水面形体很简化，但多级 `fibonacci_blur()` 和 Sound pass 共同建立沉浸感。#981 Storm in a teacup 则不应当只按“水”学习，它更像微缩场景组织案例。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #249 3D Water Box / 3D SPH 水箱流体模拟 | 已深读，已有二次复查记录（reviewed_visual_and_code_sph_water_box_refraction） | 3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收… | [doc](../../../01-深读源文档/逐篇分析/dscfRf-3D_Water_Box.md) |
| #485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程 | 已深读，已有二次复查记录（reviewed_visual_and_code） | Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer … | [doc](../../../01-深读源文档/逐篇分析/MdGfDG-Space_Glider_2020_VR.md) |
| #21 Even faster procedural ocean / 追求速度的单 pass 程序海面 | 已深读，已有二次复查记录（reviewed_visual_and_code_fast_procedural_ocean） | 一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。 | [doc](../../../01-深读源文档/逐篇分析/3scfD7-Even_faster_procedural_ocean.md) |
| #272 Malmousque / 多 pass 海岸 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。 | [doc](../../../01-深读源文档/逐篇分析/fldSRB-Malmousque.md) |
| #600 Drippy Room / 早期 multipass 水面房间示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_feedback_water_room） | 一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。 | [doc](../../../01-深读源文档/逐篇分析/MstGWX-Drippy_Room.md) |
| #691 International Shipping / CC0 折纸船水面 heightmap shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0_water_heightmap） | CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，… | [doc](../../../01-深读源文档/逐篇分析/tlXyzr-International_Shipping.md) |
| #756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_lake） | Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass … | [doc](../../../01-深读源文档/逐篇分析/wl3czN-Day_at_the_Lake.md) |
| #815 Advanced Terrain Erosion Filter / 程序地形侵蚀滤镜 | 已深读，已有二次复查记录（reviewed_visual_and_code_terrain_erosion_filter） | Advanced Terrain Erosion Filter 是一个程序地形侵蚀滤镜。它先用基础 FBM 高度场生成山体，再用 ErosionFilter() 叠加多层沿坡向组织的 faded gullies，输出高度偏移、坡度变化、侵… | [doc](../../../01-深读源文档/逐篇分析/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：11 个。先读 #345 Foamy water / 低成本 2D 水面泡沫纹理、#21 Even faster procedural ocean / 追求速度的单 pass 程序海面、#545 Xor - Cool Lake / 短小的水面折射/反射参考，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 高度场求根与单值表面：10 个。先读 #593 A river / 短小的 3D 高度场河流 shader、#674 Underwater Sun Rays / 水下仰视场景 shader、#551 Seascape / 完全程序生成的海面 shader，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- 反馈纹理与状态生命周期：4 个。先读 #600 Drippy Room / 早期 multipass 水面房间示例、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#272 Malmousque / 多 pass 海岸 raymarch shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- SDF 表面查询与光线步进：2 个。先读 #314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#154 Dolphin / 无模型的程序化海豚 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 粒子状态、邻域与屏幕贡献：1 个。先读 #249 3D Water Box / 3D SPH 水箱流体模拟，比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #436 Wind Waker Ocean / Wind Waker 风格的程序海面 shader | 已深读，建议二次审计（reviewed_visual_and_code_wind_waker_ocean_foam_pattern_deep） | 一个 Wind Waker 风格的程序海面 shader。它用射线和平面求交得到海面坐标，用硬编码圆形 tile 生成不规则泡沫图案，再通过正弦视差、横向扭曲、双色水面、白色泡沫和距离雾构成卡通海面。所有视觉都来自程序常量和颜色，没有外部… | [doc](../../../01-深读源文档/逐篇分析/ltfGD7-Wind_Waker_Ocean.md) |
| #674 Underwater Sun Rays / 水下仰视场景 shader | 已深读，建议二次审计（reviewed_visual_and_code_underwater_surface_shafts_deep） | 一个水下仰视场景 shader。它用程序波形高度场表示水面，通过二分式 raymarch 找到水面交点，再用近似法线、折射项和高光模拟水波聚光；屏幕空间 fbm 负责柔软光束，气泡函数负责局部折射扰动，最终用青蓝色调和暗角组织成完整的 u… | [doc](../../../01-深读源文档/逐篇分析/tdlXDM-Underwater_Sun_Rays.md) |

本章学习目标：学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

## 本章技术分布

- Shader 数量：33
- 难度范围：2-5
- 角色结构：核心 21，参考 6，教程 3，封顶 2，进阶 1
- 预览能力：完整可预览 30，视觉可预览 3
- 整理质量：初次深读 32，二次复查 31，二次审计候选 30

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 8 |
| fBM、Ridged 与多频分形信号 | 7 |
| 高度场步进、割线与单值表面求根 | 4 |
| 光学界面、折射、Fresnel 与全反射 | 4 |
| 扭曲、弯曲、位移与非严格距离场 | 4 |
| 云、烟、雾的多尺度密度场 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| 程序地形、LOD 与大尺度景观 | 3 |
| 平铺、极坐标、对称与重复图案 | 3 |
| 球、平面、盒与解析最近命中 | 3 |
| Diffuse、Specular、Rim 与经验补光 | 3 |
| Shaping、阈值、Mask 与图层混合 | 3 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（11）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、球、平面、盒与解析最近命中、云、烟、雾的多尺度密度场。 本章目标仍然是：学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #345 Foamy water / 低成本 2D 水面泡沫纹理 | 2 | 教程 | 三角坐标反馈可以快速生成泡沫、烟雾、能量丝等有机纹理。；用径向或 SDF mask 控制 foaminess，能把同一纹理约束到岸线、物体边缘或水池边。；MAX_ITER 是质量… |
| #21 Even faster procedural ocean / 追求速度的单 pass 程序海面 | 3 | 教程 | 海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。；交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。；exp(sin(x)-1) 类型波形比普通 sin … |
| #545 Xor - Cool Lake / 短小的水面折射/反射参考 | 3 | 核心 | doBackground() 同时服务天空、地面和水材质，可减少环境逻辑重复。；对水面高度场做 raymarch，再用差分 normal 控制反射/折射，是低成本水体方案。；反射… |
| #518 Very fast procedural ocean / 追求速度的程序海面 shader | 3 | 核心 | 正弦波也能产生复杂海面，关键在方向、频率、权重的逐层变化。；求交迭代数和法线迭代数可以分开，视觉质量集中花在法线上。；距离越远越平滑法线，可以抑制 aliasing。；简化大气加… |
| #643 Lonely Waters / 轻量程序海洋 shader | 3 | 核心 | 快速海面可从高度场开始，不必一上来做复杂体积或 FFT。；exp(sin(x)-1) 叠加方向波能产生比普通 sine 更尖锐的波峰。；反射天空和折射太阳高光一起用，能让低成本水… |
| #89 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 3 | 核心 | map() 返回 min 距离时额外保留两个场的差值，可在 shading 阶段判断过渡边界。；带导数的噪声能在 fbm 累积时抑制过密坡面，减少地形破碎感。；海面不一定要单独求… |

### 高度场求根与单值表面（10）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 差分凹凸、Triplanar 与无 UV 纹理投影、高度场步进、割线与单值表面求根、程序地形、LOD 与大尺度景观。 本章目标仍然是：学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #593 A river / 短小的 3D 高度场河流 shader | 2 | 核心 | 动态水面可以先用纹理高度场实现，不必从解析波或 FFT 开始。；对高度场做 raymarch 能得到真实屏幕透视和视角变化。；有限差分法线是高度场水面的核心，可同时服务反射和折射… |
| #674 Underwater Sun Rays / 水下仰视场景 shader | 3 | 核心 | 水面可以先作为高度场求交，不一定写成完整三维 SDF。；对高度场求交时，二分查找比 sphere tracing 更容易稳定。；用两组相反方向的波叠加，可以避免水面运动显得单向和… |
| #551 Seascape / 完全程序生成的海面 shader | 3 | 核心 | 用高度场求交处理单值水面、地形和沙丘。；大浪和小浪分开叠加：低频负责轮廓，高频负责表面细节。；水色不是单一蓝色，而是由反射、折射、视角和光照共同混合。；远处波纹可以靠透视压缩自然… |
| #107 Beneath the Sea / 海底高度场场景 shader | 3 | 核心 | 海床可以先用高度场 march，不必做完整三维 SDF。；程序焦散适合用周期三角递推加高次幂压线。；水下光束可以用一维扰动条纹近似，不一定要做真实体积光。；漂浮颗粒能显著增强水体… |
| #46 Stockholms Ström / 水流高度场 shader | 4 | 核心 | 水面高度场可以先用 intersect_box 限定体积，方便做截块展示。；多组旋转噪声能减少水波方向单一的问题。；Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。… |
| #165 Oceanic / 早期 Shadertoy 程序海洋场景 | 4 | 核心 | 海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。；高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。；寻水… |

### 反馈纹理与状态生命周期（4）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、随机采样、跨帧累积与历史有效性、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #600 Drippy Room / 早期 multipass 水面房间示例 | 4 | 进阶 | 双通道 ping-pong 状态可在单个 buffer 中近似波动传播。；高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。；用 buffer 高度差估计法线，可直… |
| #6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 5 | 封顶 | 复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。；map 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态… |
| #272 Malmousque / 多 pass 海岸 raymarch shader | 5 | 参考 | 天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。；近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。；水面可用同一命中点拆成反射、折射、Beer… |
| #691 International Shipping / CC0 折纸船水面 heightmap shader | 5 | 参考 | 昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。；水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船… |

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Sphere Tracing、命中条件与法线估计、材质载荷、对象装配与复杂 Map 查询。 本章目标仍然是：学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader | 4 | 核心 | 生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box… |
| #154 Dolphin / 无模型的程序化海豚 shader | 4 | 核心 | 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、… |

## 案例详解

### #551 Seascape / 完全程序生成的海面 shader

- 原站：https://www.shadertoy.com/view/Ms2SD1
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2SD1-Seascape.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 98
- 整理质量：生成记录，待确认深度（reader_facing_pseudocode_template）
- 技术标签：高度场步进、割线与单值表面求根
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序生成的海面 shader。它把多层波函数看作单值高度场，沿相机射线寻找海面交点，再用法线、天空反射和窄太阳高光塑造低机位海面。它是“无限水面”的最小完整实现，不包含岸线、船体交互、泡沫状态或水下体积。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 把当前像素转换成以屏幕中心为原点的坐标，再建立一个贴近海面的低机位相机射线。 2. 用低频版本 map 表示海面高度，沿射线夹逼高度差为 0 的位置，得到视线与海面的交点。 3. 在交点处改用更高频的 map_detailed 求法线，让海面轮廓保持稳定，同时让高光拥有细碎波纹。 4. 根据视线方向生成天空颜色，再用法线计算天空反射、经验水体底色、Fresnel 和太阳高光。 5. 根据射线是否朝向海面，在地平线附近平滑混合天空与水面，最后做一次 gamma 风格的亮度调整。 这是单 Image pass，没有外部纹理和跨帧状态；海浪、求交、法线和着色都在当前像素内即时完成。 ### 关键算法 **1. 分频波浪高度场。** 伪代码中的 [1] 复用多频信号叠加，本例用 sea_octave 作为单层信号，用 octave_m 旋转并拉伸层间坐标；源码入口是 sea_octave、map 和 map_detailed。海面不是任意三维体，而是每个水平位置只有一个高度的函数： h(x,z) 是波高，g(t) 是射线上当前点与海面的竖直高度差；g(t)=0 就是交点。这个表示适合海面、沙丘和地形，但不能表达洞穴、悬挑岩石或翻卷浪。 每层 sea_octave 先扰动坐标，再把 sin 和 cos 的绝对值混合成尖锐波峰；下一层频率乘 1.9、振幅乘 0.22： map 只叠加 ITER_GEOMETRY = 3 层，提供求交需要的大形；map_detailed 叠加 ITER_FRAGMENT = 5 层，提供法线需要的碎波。前者控制轮廓和求交稳定性，后者只改变反射与高光细节。 **2. 带符号区间的割线求交。** 伪代码中的 [2] 复用高度场割线求交，本例对应 heightMapTracing。传入的 f海面高度差 就是 g(t)=ray(t).y-h(ray(t…

**独特亮点**

用高度场求交处理单值水面、地形和沙丘。；大浪和小浪分开叠加：低频负责轮廓，高频负责表面细节。；水色不是单一蓝色，而是由反射、折射、视角和光照共同混合。；远处波纹可以靠透视压缩自然形成，不必显式画“远景纹理”。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#46 Stockholms Ström / 水流高度场 shader、#834 Postcard / 动态云层明信片风景、#674 Underwater Sun Rays / 水下仰视场景 shader、#345 Foamy water / 低成本 2D 水面泡沫纹理

**边界与注意**

- 没有外部物体、泡沫、岸线或水体体积。
- 摄像机和构图强绑定，换视角后需要重新调海浪尺度和高光。
- 法线来自高度场差分，不是物理水模拟。

**补写重点**

补写初次深读时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 高度场步进、割线与单值表面求根 与主章节的关系；结合本地预览能力“完整可预览”补截图判断。

### #249 3D Water Box / 3D SPH 水箱流体模拟

- 原站：https://www.shadertoy.com/view/dscfRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/dscfRf-3D_Water_Box.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sph_water_box_refraction）
- 技术标签：状态纹理布局、寻址与紧凑数据结构、Buffer 管线、反馈初始化与状态生命周期、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6，cubemap 1，keyboard 1；预览 视觉可预览

**为什么读它**

3D Water Box 是一个 3D SPH 水箱流体模拟。它最有价值的地方不是单纯画出蓝色水面，而是展示了如何在二维贴图里编码三维网格、每格压缩多个粒子、分阶段计算密度和受力，再在最终 pass 中用密度追踪、法线估计、反射折射和吸收衰减把模拟结果渲染成透明水体。 这类 shader 适合放在教学手册的“GPU 状态模拟”和“透明液体材质”交叉章节里：前半部分学习 SPH 数据结构与状态迭代，后半部分学习体密度如何变成可见的折射表面。

**做法拆解**

### 当前代码阅读 代码结构是高复杂度 multi-buffer 3D 粒子流体：Common 定义粒子数据结构和 SPH 核函数，三个 buffer 负责粒子迁移、密度计算、受力积分，Image pass 再把粒子密度追踪成透明水体。 - GLSL 行数：955 - GLSL 字节数：24260 - 主要函数名：AddDensity, ApplyForce, Background, BlendParticle, ClosestCluster, Clusterize, DE, Density, Gaussian, GaussianGrad, GaussianGrad2, InitGrid, IntegrateParticle, KernelPoly6, KernelPoly6Grad, ParticleDensity, ParticleGradient, Pressure, Shadow, SplitParticle, TraceCell, TraceCells, TraceDensity, TraceIsoSurface, border_grad, calcNormal, cub, dim2from3, dim3from2, distance2border, getCamera, getRay, hash21, hash23, hsv2rgb, iBox, iSphere, isKeyPressed, mainImage, maxv, minv, packParticles, pixel, sdBox, sqr, trilinear, udir, unpackMassPos - bufferReads: 1 -…

**独特亮点**

用 dim3from2 / dim2from3 把 3D 体素网格铺到 2D buffer，适合 Shadertoy 里没有 3D storage texture 时保存体数据。；用 packParticles / unpackParticles 在一个 texel 里编码两个粒子的局部位置、速度和质量，减少粒子状态贴图数量。；用 Buffer A 做粒子搬运和聚类，Buffer B 做密度，Buffer C 做压力、黏性、表面张力、边界力和积分，把 SPH 拆成可维护的阶段。；渲染时先用 iBox 限定水箱体积，再用 TraceCells / TraceDensity 查找液体密度，用 ParticleGradient 与 calcNormal 得到折射法线。；透明水体不是只调 alpha，而是要组合 cubemap 反射、折射路径、液体密度和 Beer-like 衰减。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#600 Drippy Room / 早期 multipass 水面房间示例、#856 Buoy / 浮标与程序海面的交互渲染器、#272 Malmousque / 多 pass 海岸 raymarch shader、#691 International Shipping / CC0 折纸船水面 heightmap shader

**边界与注意**

- 这是水箱内的 SPH 粒子液体，不是开放海面、河流或真实工程级流体解算器。
- 多 buffer 状态对帧顺序、分辨率和初始化敏感；只看单帧截图不能证明模拟稳定。
- 每个 texel 压缩多个粒子会限制粒子数量和局部细节，适合作教学拆解，不适合直接扩成大规模液体。

### #485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程

- 原站：https://www.shadertoy.com/view/MdGfDG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdGfDG-Space_Glider_2020_VR.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与弯曲射线路径、预计算缓存、昂贵查询复用与加速层、包围代理、分层查询与混合加速、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 14，keyboard 2，texture 2，volume 2；预览 视觉可预览

**为什么读它**

Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer 缓存地形、大气和云层采样；Image pass 合成地形、海面、天体、座舱、夜视和 VR 视角。它适合作为“复杂 shader 工程组织 / 行星飞行模拟 / 多 buffer 状态系统”的高阶案例。

**做法拆解**

### 当前代码阅读 代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling；interaction-state: keyboard / VR / shader state machine。 - GLSL 行数：11456 - GLSL 字节数：408937 - 主要函数名：B2bearing, Linfinity, NDF, NDFdisk, NDFintegral, NDFphase, aaa_box, aaa_cov, aaa_disk, aaa_hline, aaa_interval, aaa_interval2, aaa_line, aaa_rect,…

**独特亮点**

用结构体拆 VehicleState、PlanetState、轨道、大气和地形状态，比全局变量堆叠更适合大型 shader。；Buffer A 维护飞行与输入逻辑，地形/大气/云层缓存拆到后续 buffer，能降低最终 pass 复杂度。；Kepler 轨道和行星状态共用同一尺度，有助于镜头、天体、地形和大气对齐。；VR / 座舱 / 夜视是最终渲染层，不应污染底层模拟和地形数据结构。；教学拆解应先画 pass 图和状态结构，再读具体的地形或云层函数。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#272 Malmousque / 多 pass 海岸 raymarch shader、#756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

**边界与注意**

- 本地预览需要正确绑定体积纹理；缺失时行星、云层或空间尺度参照会明显退化。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 mainImage 线性阅读。

### #21 Even faster procedural ocean / 追求速度的单 pass 程序海面

- 原站：https://www.shadertoy.com/view/3scfD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/3scfD7-Even_faster_procedural_ocean.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fast_procedural_ocean）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。

**做法拆解**

### 当前代码阅读 这是单 Image pass，没有外部输入。源码没有明显 license 声明。 海面高度由 getwaves(position, iterations) 生成。它循环若干次调用 wavedx()，每次用不同方向、frequency、speed 和 weight 叠加 exp(sin(x)-1.0) 形式的波；同时用波导数 dx 推动 position，形成类似 choppy wave 的拖拽效果。ITERATIONS_RAYMARCH=13 用于交点查找，ITERATIONS_NORMAL=48 用于法线质量。 raymarchwater(camera, start, end, depth) 在水面上界和水底平面之间沿射线推进。每步在当前位置计算海浪高度 h = getwaves(pos.xz*0.1)*depth - depth，如果高度加随距离增大的 epsilon 超过当前 y，就返回交点距离；否则沿射线按 pos.y - h 继续推进。这个方法不是普通 SDF，而是水面高度场的快速交点搜索。 normal() 用相邻高度差生成法线。天空由 extra_cheap_atmosphere() 和 sun() 给出，海面颜色只计算 Fresnel 后的天空/太阳反射，并使用 ACES tonemap。getRay() 支持鼠标旋转相机，小分辨率下会跳过旋转。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGR…

**独特亮点**

海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。；交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。；exp(sin(x)-1) 类型波形比普通 sin 更尖锐，适合做 choppy wave。；Fresnel 反射天空加 ACES tonemap，是低成本海面观感的核心。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#834 Postcard / 动态云层明信片风景、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#691 International Shipping / CC0 折纸船水面 heightmap shader、#518 Very fast procedural ocean / 追求速度的程序海面 shader

**边界与注意**

- 只渲染反射，没有水下散射、泡沫、岸线、折射或物体交互。
- 远距离精度会主动下降，适合背景海面，不适合近景浪花。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #272 Malmousque / 多 pass 海岸 raymarch shader

- 原站：https://www.shadertoy.com/view/fldSRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/fldSRB-Malmousque.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、景深、CoC、Bokeh 与镜头采样、实体玻璃、内部追踪、Beer 吸收与色散、Buffer 管线、反馈初始化与状态生命周期、CSG、Smooth Blend 与距离布尔
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。

**做法拆解**

### 当前代码阅读 这是四 pass 结构。Common 放 hash、fbm、三平面纹理、bump mapping、等距贴图和基础 SDF 工具。Buffer A 只计算天空：对大气球做 Rayleigh/Mie 光学深度积分，然后把天空以 equirect/cube 映射关系缓存成可采样贴图。 Buffer B 是主 raytracing pass。terrain 用球体、capsule 和平面 smooth union 建出岩岸，再叠加多层 triangle/noise 细节；water 是 y=0 附近的噪声波面。calcPixel 先 march 命中地形或水面，地形走三平面纹理、bump、AO、软阴影和湿润区域调色；水面走反射、折射、Beer 吸收和 Fresnel 混合，并额外用双 fbm 生成泡沫。 Buffer B 还做随机 aperture 的景深采样和 temporal accumulation。它把上一帧 iChannel0 与当前帧按 taaFactor 混合，且失焦区域累积更多，减少景深噪点。最终 Image pass 从 Buffer B 读取颜色，做轻微 chromatic aberration、vignette、色彩分级和 gamma。 ### 教学拆解建议 - 把 Buffer A/B/Image 的数据流画成图，标出每个 channel 存什么。 - 从水面流程拆出反射、折射、Beer、Fresnel、泡沫五个最小实验。 - 复查材质纹理依赖和 TAA 读写关系，给前端查看器增加“按 pass 学习”的说明入口。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、…

**独特亮点**

天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。；近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。；水面可用同一命中点拆成反射、折射、Beer 吸收、Fresnel 和泡沫层。；景深噪声可以按失焦程度提高 temporal accumulation 权重。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#249 3D Water Box / 3D SPH 水箱流体模拟、#691 International Shipping / CC0 折纸船水面 heightmap shader、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程、#856 Buoy / 浮标与程序海面的交互渲染器

**边界与注意**

- 水面和岩石距离函数都不是严格 SDF，步进参数与场景尺度绑定。
- Buffer B 依赖前帧累积，单帧截图不会完全体现收敛质量。
- 材质纹理、天空缓存和后处理 pass 绑定较紧，拆成通用模块需要重新梳理通道约定。

### #600 Drippy Room / 早期 multipass 水面房间示例

- 原站：https://www.shadertoy.com/view/MstGWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MstGWX-Drippy_Room.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_feedback_water_room）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两 pass shader。Buffer A 保存水面高度状态，fragColor.rg = texture(iChannel0, fragCoord).gr 先交换历史 R/G 通道，然后用 8 邻域平均减去上一状态的方式近似波动方程。旋转内盒投影到水面时会向高度场注入扰动，随机位置也会周期性加 drips，最后乘 density=.9 做衰减。 Image pass 负责房间和水面渲染。box1() / box2() 是 axis-aligned box 的 ray intersection，用于外部房间盒和内部旋转盒。textureBox1() 采样墙面木纹并加聚光/阴影，textureBox2() 给内部盒子采样另一张纹理并计算简化光照。 主渲染先设置固定相机，再随时间绕 y 轴慢慢转动。水面位于 h0=.1 到 h1=-.4 的层内，代码沿 ray 线性扫描 256 步，找到高度 buffer 与扫描深度的交点。命中水面后用邻近高度估计法线，计算 refract() 和 reflect()，分别追到房间盒或内部盒，最后用 Fresnel 混合反射/折射并乘水色。末端用简单 tone mapping 和 sqrt() gamma。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3…

**独特亮点**

双通道 ping-pong 状态可在单个 buffer 中近似波动传播。；高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。；用 buffer 高度差估计法线，可直接接 reflect/refract。；房间盒和物体盒都用解析 box intersection，结构简单、成本低。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#249 3D Water Box / 3D SPH 水箱流体模拟、#272 Malmousque / 多 pass 海岸 raymarch shader、#691 International Shipping / CC0 折纸船水面 heightmap shader、#674 Underwater Sun Rays / 水下仰视场景 shader

**边界与注意**

- 水面求交是固定 256 步线性扫描，不是自适应 raymarch，成本和精度都固定。
- 波动方程是视觉近似，没有真实流体边界、粘性或能量守恒。
- 依赖木纹/噪声等外部 texture；缺资源时材质会显著退化。

### #691 International Shipping / CC0 折纸船水面 heightmap shader

- 原站：https://www.shadertoy.com/view/tlXyzr
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlXyzr-International_Shipping.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0_water_heightmap）
- 技术标签：随机采样、跨帧累积与历史有效性、Buffer 管线、反馈初始化与状态生命周期、镜像、极坐标折叠与万花筒对称、音频纹理、频谱分析与音画映射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Buffer B + Image。Buffer A 逐帧生成波浪 heightmap，Buffer B 做 ray casting / recursive reflections / multisampling，Image pass 做 grading 和 loading bar。 关键路径： - Common 只定义 WAVE_DEPTH 128，表示 wave heightmap 会分 128 帧完成。 - Buffer A 用 phillips_spectrum() 和随机高斯数生成水面频谱贡献。为了让 GPU 分摊计算，每帧只处理一个 i = iFrame 切片，写入累积 heightmap。 - heightmap(uv) 从 Buffer A 采样水高，再加多个 wake() 扰动，模拟船尾/船体周围波纹。 - heightmapNormal() 对 heightmap 做差分得到水面法线。 - scene(p) 用多个 udTriangle() 定义折纸船面片距离场，sceneGrad() 估计船法线。 - castRay() 同时检查水面 heightmap 和纸船 scene，命中后标记 m_intersected 为水或船。 - recursivelyRender() 维护一个固定长度 ray queue，遇到水面加入反射 ray，遇到船体走 shadeBoat()，形成有限深度反射。 - Buffer B 在 iFrame < WAVE_DEPTH 时跳过 multisampling，等待 heightmap 完成。 - Im…

**独特亮点**

昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。；水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船体附近波纹来自解析函数。；用小型 ray queue 管理反射，比递归函数更适合 GLSL/WebGL。；折纸类物体可以用若干三角面距离场拼出，适合低多边形纸艺视觉。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#249 3D Water Box / 3D SPH 水箱流体模拟、#272 Malmousque / 多 pass 海岸 raymarch shader、#756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

**边界与注意**

- 源码声明 CC0，可宽松复用，但仍建议保留来源说明方便追溯。
- 前 128 帧是预计算期，自动截图需要等待足够时间，否则只能看到 loading 或未收敛水面。
- 水面反射和船体 shading 是风格化近似，不是物理严格海洋渲染。

### #756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

- 原站：https://www.shadertoy.com/view/wl3czN
- 深读：[doc](../../../01-深读源文档/逐篇分析/wl3czN-Day_at_the_Lake.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_lake）
- 技术标签：GGX 微表面、PBR 与环境光照、程序地形、LOD 与大尺度景观、云、烟、雾的多尺度密度场、Hash、伪随机与采样序列、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass 用 GGX 屏幕空间采样合成湖面 Fresnel 反射。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Buffer B + Image。Common 放相机、cyclic noise、地形、云、水面和天空函数；Buffer A 渲染 sky/terrain，Buffer B 做水面反射用的预模糊；Image 合成湖面反射、曝光、gamma 和暗角。 关键路径： - cyclicOctave()、cyclic3D()、cyclic3DSimp() 是 nimitz 的 cyclic noise 核心，用周期三角/正弦函数递归变形坐标，代替传统 hash noise。 - map() / mapSimp() 用 cyclic noise 生成山地高度场，march() / marchSimp() 分别用于主地形和水面反射的简化求交。 - cloudMap() 生成云密度和近似导数，getClouds() 用 85 步体积采样合成云，并根据太阳方向、天空颜色和云内差分估计光照。 - getSky() 是简化大气散射/天空模型，结合 ozone、Rayleigh、Mie 和 sun coefficient。 - curvM() 以 9 次 terrain fetch 估计多尺度曲率/环境遮蔽，用于地形明暗变化。 - waterDsp() / water_normal() 用 cyclic noise 和动态间距差分生成水面法线。 - Image pass 在湖面命中时用 GGX importance sampling 从模糊后的 Buffer B 读取屏幕空间反射，再和水下/天空色按 Fresnel 混合。 这个样本适合学习“自然景观一体化 shader”…

**独特亮点**

同一套 noise 思路贯穿地形、云和水面，能让自然场景的纹理语言统一。；水面反射可以先把主场景模糊，再用 GGX 采样屏幕空间反射，成本比真实二次场景渲染低。；体积云可用密度导数参与光照，避免只靠密度造成的平涂感。；多尺度 curvature/ao 能让程序山地在无贴图情况下获得地形层次。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#830 Terrian / 程序雪山峡谷与水面场景、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程、#815 Advanced Terrain Erosion Filter / 程序地形侵蚀滤镜、#834 Postcard / 动态云层明信片风景

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 该 shader 编译和运行成本较高，云采样、水面反射和地形 marching 都比较重。
- 屏幕空间反射无法反射屏幕外内容，水面角度变化时会有近似误差。

### #815 Advanced Terrain Erosion Filter / 程序地形侵蚀滤镜

- 原站：https://www.shadertoy.com/view/wXcfWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/wXcfWn-Advanced_Terrain_Erosion_Filter.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_terrain_erosion_filter）
- 技术标签：程序地形、LOD 与大尺度景观、固定反弹路径追踪与材质散射、差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

Advanced Terrain Erosion Filter 是一个程序地形侵蚀滤镜。它先用基础 FBM 高度场生成山体，再用 ErosionFilter() 叠加多层沿坡向组织的 faded gullies，输出高度偏移、坡度变化、侵蚀强度和 ridge map。Image pass 读取这些 packed 数据做高度场 ray marching、树木/排水纹理、天空雾化和材质光照。它适合放入“地形生成 / 侵蚀地貌 / 高度场渲染”的核心教材，而不是水面或 path tracing 样本。

**做法拆解**

### Pass 与数据流 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：height-field / terrain tracing；procedural noise / FBM；Phacelle Noise；多 octave faded gullies；ridge map；PBR-ish terrain shading；sky / fog / tonemapping；keyboard 对比切换。它不是 path tracing，也不是体积云/体积渲染；FractalNoise 是多层噪声函数名，不是分形折叠几何。 数据流分成三层。Buffer A 是地形数据层：Heightmap() 先生成基础 fBM 高度，再调用 ErosionFilter() 得到高度偏移、侵蚀强度、ridge map、树木权重和 debug 值，并用 pack4() 把多个标量压进输出通道。Buffer B 提供补充噪声/detail texture。Image pass 是渲染层：marching 过程中只调用便宜的 mapHeight() 取高度，命中后才调用完整 map() 解包法线、侵蚀量、ridge、树木和调试数据，最后交给天空、雾和 BRDF 材质。 - GLSL 行数：1411 - GLSL 字节数：52544 - 主要函数名：AnimateLoHi, AnimateTo, AnimateWaveTo, CameraRay, CameraRotation, D_GGX, ErosionFilter, F_Schlick, Fd_Burley, Fd_Lambert, FractalNo…

**独特亮点**

用 Buffer A 预计算高度、侵蚀量、ridge map 和树木分布，再让 Image pass 专注渲染。；沿坡向叠加多 octave gullies，比单纯 height noise 更像真实侵蚀沟和排水纹。；ridge map 可以同时服务排水、植被、材质分层和调试视图。；高度场 ray marching 只需要快速 mapHeight()，命中后再读取完整 packed 数据，可降低渲染成本。；Enter 键对比开关和 SHOW_RIDGEMAP / SHOW_BUFFER / SHOW_NORMALS 宏适合做教学拆分。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#830 Terrian / 程序雪山峡谷与水面场景、#756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#165 Oceanic / 早期 Shadertoy 程序海洋场景、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader

**边界与注意**

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是侵蚀近似滤镜，不是完整水力侵蚀模拟；没有水量、沉积物传输或迭代流场守恒。
- FractalNoise、SkyColor、PhaseMie 等函数名容易触发误分类，索引时应以 ErosionFilter() 和 Heightmap() 为主线。

### #830 Terrian / 程序雪山峡谷与水面场景

- 原站：https://www.shadertoy.com/view/Xd3fR7
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd3fR7-Terrian.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_terrian_feedback_cc_by_nc_sa）
- 技术标签：程序地形、LOD 与大尺度景观、差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

**做法拆解**

### Pass 与数据流 核心渲染在 Buffer A，Image pass 只采样 Buffer A 并做轻量 vignette。源码注释标注为 CC BY-NC-SA 3.0，并提到受 iq 的 Rainforest 和 Shane 的 Dry Rocky Gorge 启发。 地形部分由 noise()、cloud()、terrian() 和 terrian_normal() 组成，march_terrian() 使用 Nimitz 风格的 log-bisection tracing 来找高度场交点，比简单固定步长更稳定。材质上通过高度、坡度和纹理采样混合植被、岩石和雪，bump_mapping()/texcube() 提供局部细节。 水面由 water()、water_normal() 和 intersect_water() 处理。命中水面后，代码会计算反射、折射、泡沫或水体颜色，并和地形、天空混合。terrian_shadow() 提供地形遮挡，天空和雾化部分继承了 iq Rainforest 一类的远景处理思路。 Buffer A 里还保留了可选 AA/上一帧摄像机缓存逻辑，但当前宏配置下主要表现为单帧渲染。Image pass 不改变空间结构，只负责最终屏幕调色。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: buffer 4dXGR8 | 0: 4dfGRr | | Buffer A | buffer | buffer_a.glsl …

**独特亮点**

高度场地形可用 log-bisection tracing 提高交点稳定性。；地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。；水面单独求交后再与地形/天空合成，结构比把水写进同一个高度场清楚。；远景雾、天空光和 vignette 能显著提高程序地形的空间感。；自反馈 buffer 可以为 AA 或摄像机历史状态预留位置，即使当前版本未完全启用。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#165 Oceanic / 早期 Shadertoy 程序海洋场景、#756 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#815 Advanced Terrain Erosion Filter / 程序地形侵蚀滤镜、#89 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束，商业或闭源场景需要谨慎。
- Terrian 标题拼写保留原作，不代表通用术语。
- 场景是固定自然镜头，不是可自由编辑的大型地形系统。

### #374 Waterworld / 完整的程序化海岸地形 shader

- 原站：https://www.shadertoy.com/view/lsBSWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsBSWm-Waterworld.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。

**做法拆解**

### 当前代码阅读 单 Image pass，使用多张噪声/纹理输入。height_map 先用自写噪声和纹理 octave 生成地形高度，再用 FLAT_LEVEL=0.525 控制海岸附近的平整和抬升。terrain_map 给岩石/砂岩提供颜色纹理。 水面由 water_map 生成：大尺度交叉波形负责主要起伏，9 octave 小波叠加细碎波纹，并带有时间平移。nautic 生成泡沫和水面噪声，particles 增加闪光点。test_shadow 沿光线方向多次查询 height_map，用于地形软阴影；CalcTerrain 估算法线并输出阴影、坡度等地形数据。 主渲染里鼠标 x 控制 WATER_LEVEL，鼠标 y 控制水体清澈度和深水衰减。若地形高于水位就渲染陆地；否则用水面法线扰动 uv，采样水下地形，再混合浅水色、深水色、specular、泡沫、粒子和海岸 fade。 ### 教学拆解建议 - 标签建议：heightmap terrain、water level、coast fade、foam、shallow/deep water、height shadow。 - 手册中建议和纯海面 raymarch 区分：本条核心是平面地形上的水位合成。 - 可补一张流程图说明 height_map 与 water_map 如何共同决定最终像素。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。 学习说明： 一个完整的程序化海岸…

**独特亮点**

水下地形可以用水面法线扰动采样坐标，再按深度混合浅水和深水色。；海岸泡沫适合由水位和地形高度差驱动，而不是只贴在固定 uv。；鼠标参数映射到水位和清澈度，是调试水体 shader 的实用入口。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#249 3D Water Box / 3D SPH 水箱流体模拟、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程、#46 Stockholms Ström / 水流高度场 shader、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...

**边界与注意**

- 水面不是严格反射/折射物理模型，重点是视觉近似。
- 地形和水体逻辑都在单 pass 中，继续扩展到天气、浪花或船只交互时会比较拥挤。

### #89 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...

- 原站：https://www.shadertoy.com/view/4l23Rh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4l23Rh-Elevated_coast.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_elevated_coast_cc_by_nc_sa）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的 compact 样本。它的重点不是复杂材质，而是用噪声导数控制地形粗糙度，并通过 dh 在同一 raymarch 结果里拆出岩石和海水的着色分支。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部纹理输入。核心噪声是 noise(p) 和 noised(p)：前者用三层 sine 噪声叠加，后者同步返回噪声值和近似导数。terrainIq(x) 借鉴 iq Elevated 的写法，累计导数 d 后用 1.0 + dot(d,d) 抑制过陡细节。 map(p) 同时定义岩石和海面。d1 = p.y - .1*p.z + .2 - rocks(p.xz) 是倾斜地形距离，d2 = p.y - .4*sea(p.xz) 是海面距离，返回二者最小值。全局 dh = d2 - d1 记录射线命中点附近海面与地形的关系，后续用来区分岩石、浪边和水面反射。 march() 最多 128 步，命中精度随距离扩大为 h < precis * t。着色时先用 normalRocks() 做岩石法线和漫反射，若 dh < 0.02 则切入 normalSea()，用反射方向采样 sky() 并叠加高光。天空自身来自 fbmabs() 的正弦颜色调制。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 与 iq Elevated、海面 raymarch 和 terrain derivative 条目建立交叉引用。 - 前端主题可补充 terrain-derivative, coastline, sea-heightfield, cc-by-nc-sa。 - 后续可截一张 …

**独特亮点**

map() 返回 min 距离时额外保留两个场的差值，可在 shading 阶段判断过渡边界。；带导数的噪声能在 fbm 累积时抑制过密坡面，减少地形破碎感。；海面不一定要单独求交，可以作为另一个高度场直接并入场景距离。；简单天空函数也可作为水面反射源，不必先做完整环境贴图。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#830 Terrian / 程序雪山峡谷与水面场景、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#834 Postcard / 动态云层明信片风景、#165 Oceanic / 早期 Shadertoy 程序海洋场景

**边界与注意**

- 光照和水体都是经验模型，没有折射、泡沫厚度或真实海浪动力。
- 地形和海面共用一次 sphere trace，边界处依赖 dh 经验阈值，近距离可能不稳定。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #165 Oceanic / 早期 Shadertoy 程序海洋场景

- 原站：https://www.shadertoy.com/view/4sXGRM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sXGRM-Oceanic.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_ocean_cloud_godrays_quality）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。

**做法拆解**

### 当前代码阅读 单 Image pass。water 是海面高度函数：从 waterlevel 开始，叠加几组方向不同的正弦大浪，再用 fbm/noise 和多层扰动生成小波。trace_fog 做高度云的多层切片采样，沿光线在多个高度层用 fbm 估计云密度，并返回云遮挡/透过率。 trace 同时处理两件事：一边沿视线寻找与海面高度场的交点，一边在远距离、朝太阳方向的射线段里累计 god rays。主函数用移动相机穿越海面，若没有打到水就渲染天空、太阳和云；打到水后估算法线，反射天空/太阳/云层颜色，并把水体颜色、雾、云阴影和太阳高光混合起来。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。 学习要点： - 它的价值是单 pass 水天闭环：海面、天空、云遮挡、太阳、god rays、反射和远雾都互相查询，而不是各自独立贴图。 - water(p) 用大尺度交叉正弦波建立地平线起伏，再叠 fbm 和时间扰动提供近景高光细节。 - trace_fog() 用多层高度 slice 近似云密度和透过率，不做完整体积散射也能服务天空和 sun rays。 - trace() 在寻找海面交点的同时累计朝太阳方向的雾/god r…

**独特亮点**

海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。；高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。；寻水面交点时顺手累积 god rays，可以让单 pass 海景更丰富。；水面反射不必采样真实环境贴图，程序天空和云函数就能闭环。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#830 Terrian / 程序雪山峡谷与水面场景、#834 Postcard / 动态云层明信片风景、#107 Beneath the Sea / 海底高度场场景 shader、#815 Advanced Terrain Erosion Filter / 程序地形侵蚀滤镜

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接进入可训练/商用语料；可作为本地学习笔记。
- 海面高度场不是物理波谱，近景波形和真实海浪仍有差距。
- 所有效果压在单 pass 里，后续复用时应拆成 water、cloud、trace、lighting 模块。

### #335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader

- 原站：https://www.shadertoy.com/view/ldyXRw
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldyXRw-Tiny_Planet_Clouds.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_spherical_terrain_volume_cloud_shell_quality）
- 技术标签：云、烟、雾的多尺度密度场、Diffuse、Specular、Rim 与经验补光、星空、星云、行星与弯曲射线路径、球、平面、盒与解析最近命中、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。

**做法拆解**

### 当前代码阅读 单 Image pass，代码是一个完整的微型星球渲染器。场景先定义 planet sphere 和 atmosphere sphere，射线先与大气球相交，再在球壳内部做 terrain raymarch。地形距离 sdf_terrain_map 是球面半径加上噪声高度，水面、海岸线和地形光照都围绕球心法线计算。 云层使用 volume_sampler_t 保存吸收、透射率、颜色和 alpha。integrate_volume 按 Beer-Lambert law 更新透射率：密度越高、步长越长，透射越低；同时累积云的 radiance 与 alpha。clouds_map 用 fBM 噪声决定云密度，再用高度带 band(.2,.35,.65, cloud.height) 把云限制在大气壳的一段高度内。 render 先找到大气进入点，然后 terrain march，同时记录云层最多可以走到哪里；如果射线打到地表，就把地表颜色和云颜色按 cloud alpha 混合，并额外从地表沿局部 up 方向做少量 cloud shadow march，给地面落云影。没有命中地表时，则把背景和云层混合。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：云、雾、烟与体积积分、地形、山谷、沙漠与自然场景、水体与海面。难度 4，定位：核心样本。 学习说明： 一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度…

**独特亮点**

微型星球可以用“球体半径 + 高度噪声”替代平面高度场。；云层适合限定在球体外部的高度带里，而不是直接贴图到地表。；clouds_march 和 clouds_shadow_march 可以分别处理视线云和地表云影。；体积积分里同时维护 T、C、alpha，后续混合会清晰很多。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#834 Postcard / 动态云层明信片风景、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程、#107 Beneath the Sea / 海底高度场场景 shader、#21 Even faster procedural ocean / 追求速度的单 pass 程序海面

**边界与注意**

- 单文件宏和自定义 _in/_out 风格较重，阅读成本比现代模块化 shader 高。
- 云和地形参数耦合在同一个 Image pass，想单独复用云层需要先拆出数据结构。
- 本地截图只是一帧，无法体现鼠标旋转和云层动画。

### #46 Stockholms Ström / 水流高度场 shader

- 原站：https://www.shadertoy.com/view/4dd3Rl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dd3Rl-Stockholms_Str_m.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、高度场步进、割线与单值表面求根
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。代码包含 simplex noise 相关函数，getHeight 通过多组旋转坐标和噪声叠加构造水面高度；trace_heightfield 做高度场求交，最多 20 步；intersect_box 限制水体块的边界。 shade 和 shadeBox 分别处理水面与截面。水面法线来自高度场差分，着色中使用 Fresnel、太阳方向、高光和天空色，使橙色反射只出现在合适的波峰/视角上。 ### 教学拆解建议 - 标签建议：高度场水面、simplex fBm、盒体裁切、heightfield tracing、Fresnel、环境反射、NC-SA。 - 手册中应画出 max plane -> fixed step -> crossing refine -> height normal 的求交流程。 - 可与海洋 raymarch/SDF 水体区分：本条更适合讲局部高度场算法对象。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。 学习要点： - 水面高度场可以先用 intersect_box 限定体积，方便把一块程序水面截出来作为算法…

**独特亮点**

水面高度场可以先用 intersect_box 限定体积，方便做截块展示。；多组旋转噪声能减少水波方向单一的问题。；Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。；截面块体有助于把“高度场”作为算法对象展示，而不只是海面风景。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#551 Seascape / 完全程序生成的海面 shader、#834 Postcard / 动态云层明信片风景、#674 Underwater Sun Rays / 水下仰视场景 shader、#856 Buoy / 浮标与程序海面的交互渲染器

**边界与注意**

- 不是真实流体模拟，水流混乱感来自噪声叠加。
- 权利标记含多种限制，公开再利用需要过滤。
- 单张截图展示的是块体视角，完整水面运动还需视频或多帧复查。

### #154 Dolphin / 无模型的程序化海豚 shader

- 原站：https://www.shadertoy.com/view/4sS3zG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sS3zG-Dolphin.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。

**做法拆解**

### 当前代码阅读 源码没有模型数据。海豚完全由 SDF 生成：sdDolphin 用一条 11 段左右的骨架曲线控制身体中心线，再沿身体参数改变半径，叠加胸鳍、背鳍、尾鳍等局部 SDF，通过 smooth min 拼成整体。anima 和 anima2 把游动、跳跃和身体弯曲混合在一起。 水面也不是独立模拟，而是 sdWater 里的 fBM 波形加上来自海豚距离场的扰动；当海豚接近或跃出水面时，abs(sdDolphinCheap(p)) 一类近似距离会参与制造水花。渲染阶段分开求 intersectDolphin 与 intersectWater，再用水面法线、天空反射、折射、次表面光和 specular 组合画面。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、半透明、次表面散射与有机材质。难度 4，定位：核心样本。 学习说明： 一个无模型的程序化海豚 shader。它用骨架驱动的 SDF 生成海豚身体和鳍，用动画函数控制游动与跃起，并让海豚距离场反过来扰动水面，形成泡沫、折射和水下光感。 学习要点： - 有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。 - 用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。 - 水体真实感很大程度来自法线、反射、折射和泡沫的配合。 - 动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。 练习方向： - 写一条 6 到 10 段的身体中心线，用参数曲线控制半径、弯曲和局部姿态，先生成一条可游动的简化有机体。骨架曲线…

**独特亮点**

有机动物可以用“中心骨架曲线 + 半径曲线 + 局部附件 SDF”构造。；用 cheap SDF 参与水面扰动，可以把角色和流体视觉联系起来。；水体真实感很大程度来自法线、反射、折射和泡沫的配合。；动物动画可以先做骨架参数，再让 SDF 跟随骨架变形。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader、#107 Beneath the Sea / 海底高度场场景 shader、#249 3D Water Box / 3D SPH 水箱流体模拟、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...

**边界与注意**

- 源码头部明确写有禁止 AI 训练/再分发等限制；本地理解记录可以保留，后续数据集训练或公开发布必须排除。
- 作者在注释中也说明几何、UV 和水面法线存在取舍，不是严谨生物模型。
- 构图围绕单只海豚设计，复用到多角色场景需要重写动画和遮挡。

### #436 Wind Waker Ocean / Wind Waker 风格的程序海面 shader

- 原站：https://www.shadertoy.com/view/ltfGD7
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltfGD7-Wind_Waker_Ocean.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：2 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_wind_waker_ocean_foam_pattern_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Wind Waker 风格的程序海面 shader。它用射线和平面求交得到海面坐标，用硬编码圆形 tile 生成不规则泡沫图案，再通过正弦视差、横向扭曲、双色水面、白色泡沫和距离雾构成卡通海面。所有视觉都来自程序常量和颜色，没有外部贴图。 在学习地图里，它是“风格化优先”的水体案例。它不追求海浪物理，而是用图案、配色、平面透视和雾完成游戏美术方向的水面。

**做法拆解**

### 当前代码阅读 水面是一个无限平面。相机位置固定在 vec3(0,4,10)，视线通过 pixtoray 和四元数旋转向下倾斜。开启 ANIMATE_CAM 时，相机和视线绕 y 轴缓慢旋转。海面交点来自射线和平面 y=0： 如果 dist 为正且不太远，就渲染海面；否则渲染天空渐变。海面颜色由 water(pos.xz,cdir) 生成，再根据距离混入雾色： 泡沫图案的核心是 circ 和 waterlayer。circ 在平铺 uv 中测试某个圆： min(c,1.0-c) 让圆跨 tile 边界时仍然连续。waterlayer 从 ret=1.0 开始，累加几十个不同圆心和半径的 circ，最后 max(ret,0.0)。这些圆来自外部 texture generator 的结果，但在 shader 中已经硬编码成常量。大量圆互相覆盖后形成类似不规则细胞边界的泡沫纹样。 water(vec2 uv, vec3 cdir) 先把世界 xz 坐标缩放成纹理 uv。若开启 PARALLAX_WATER，代码用视线方向和两个正弦高度场对 uv 做视差偏移： 这不是真实波面交点，但能让平面纹理随视角产生一点高度错觉。若开启 DISTORT_WATER，再用两组随时间滚动的 sin/cos 生成横向扭曲，让泡沫线条缓慢流动。 最终颜色由两次 waterlayer 控制： 第一层在两种蓝色之间变化，第二层把泡沫白色叠上去。第二层使用翻转 uv 和交叉扭曲，让白色泡沫与蓝色底纹不完全重合，画面更丰富。 抗锯齿通过 2x2 supersampling 实现。每个像素采样四个子像素再平均，这对于硬边泡沫图案很重要。 ###…

**独特亮点**

风格化水面可以从平面加程序泡沫开始。；大量硬编码圆形 tile 可以生成非噪声的图案化水纹。；视线方向参与 uv 偏移能提供廉价视差。；用两层不同 uv 的图案叠加，可以避免水纹过于机械。；硬边卡通图案需要 supersampling 或其他抗锯齿处理。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#834 Postcard / 动态云层明信片风景、#873 Where the River Goes / 河流地形与水流渲染器、#593 A river / 短小的 3D 高度场河流 shader

**边界与注意**

- 海面是平面，没有真实波面几何和法线反射。
- 泡沫来自硬编码图案，修改风格需要重新生成或手调圆形列表。
- 没有天空反射、物体交互、岸边浪花或深度变化。

### #518 Very fast procedural ocean / 追求速度的程序海面 shader

- 原站：https://www.shadertoy.com/view/MdXyzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdXyzX-Very_fast_procedural_ocean.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_fast_analytic_ocean_quality）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。作者说明它快是因为不用噪声，而是用很多方向不同的正弦波。主要链路如下： - wavedx 给定方向、频率和时间，返回波高贡献和水平方向导数。 - getwaves 迭代叠加多组波，逐步改变方向、频率、权重和相位，形成非均匀海浪。 - raymarchwater 在高低两个平面之间沿视线找水面交点，本质是高度场求交。 - normal 用更多迭代数采样高度差，计算水面法线。 - extra_cheap_atmosphere、getSun 和 aces_tonemap 负责廉价天空、太阳盘与色调映射。 水体颜色来自反射方向的天空色、太阳高光、法线扰动和视距衰减，而不是流体模拟。代码还会随距离平滑法线，避免远处高频波纹闪烁。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。 学习说明： 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 学习要点： - 这篇证明快速海面不一定依赖噪声纹理；多方向、多频率、多权重的解析正弦波足以形成复杂波面。 - wavedx 同时给波高和导数，导数反过来拖拽采样位置，制造 choppy wave 的横向挤压。 - 求交和法线计算被分开：raymarc…

**独特亮点**

正弦波也能产生复杂海面，关键在方向、频率、权重的逐层变化。；求交迭代数和法线迭代数可以分开，视觉质量集中花在法线上。；距离越远越平滑法线，可以抑制 aliasing。；简化大气加窄太阳高光，足以支撑水面反射。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#674 Underwater Sun Rays / 水下仰视场景 shader、#21 Even faster procedural ocean / 追求速度的单 pass 程序海面、#551 Seascape / 完全程序生成的海面 shader、#46 Stockholms Ström / 水流高度场 shader

**边界与注意**

- 没有泡沫、岸线、船只交互或破碎浪。
- 波形是解析叠加，不具备物理流体状态。
- 构图强依赖固定低机位和太阳方向。

### #532 Isometric City 2.5D / 纯 2D 片元实现的等距城市

- 原站：https://www.shadertoy.com/view/MljXzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MljXzz-Isometric_City_2.5D.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合、平铺、极坐标、对称与重复图案、曲线、多项式与特殊隐式面求交、环境遮蔽、接触探针与步进派生轮廓、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理作为 tile noise。代码先定义水、建筑、道路、草地、树木等固定调色板，以及 tile 类型常量。TileID(tile) 通过采样 iChannel0 决定水/草/岛，再按 tile 坐标每 4 格生成 x/y 道路和交叉口。 主函数把屏幕像素转换成等距坐标：iso = ((x+2y)/ISO_TILE, (x-2y)/-ISO_TILE)。同一像素还会计算用于水边界的 waterIso 和右移半格的 isoR。基础层先绘制水面、岸边阴影、草地、道路和车道线，并根据周围 tile 类型处理海岸接缝。 建筑和树通过手写 painter/zbuffer 完成。DrawBuilding 接收候选 building tile 和高度 h，把像素重新投影到建筑局部等距坐标，分别判断 roof、right wall、left wall，并按 depth=tile.x+tile.y 更新 zbuffer。DrawTree 用类似方式画树冠和树干。主函数对 2x2、3x3、4x4、5x5 网格候选楼房依次测试，最后在空草地上画树。 ### 教学拆解建议 - 标签建议：isometric tile、2.5D rendering、manual zbuffer、tile rules、water edge、procedural city。 - 手册中建议拆出“屏幕坐标 -> 等距 tile -> tile 类型 -> 对象候选 -> zbuffer”流程。 - 前端可标注“非 raymarch/非 mesh”，方便和 SDF 城市、体素城市区分。 ### 学习拆解与改写 …

**独特亮点**

等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。；对 2.5D 元素，tile.x+tile.y 是简单可用的绘制深度排序依据。；水岸、道路和建筑 AO 都可以在 tile 邻域里用规则判断完成，成本很低。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#345 Foamy water / 低成本 2D 水面泡沫纹理、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#551 Seascape / 完全程序生成的海面 shader、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader

**边界与注意**

- 场景规则固定，建筑类型和城市布局变化有限。
- 手写 zbuffer 只覆盖预设元素，扩展到复杂遮挡需要继续增加规则。

### #545 Xor - Cool Lake / 短小的水面折射/反射参考

- 原站：https://www.shadertoy.com/view/MlXGWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlXGWf-Xor_-_Cool_Lake.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cool_lake_refraction）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短小的水面折射/反射参考。它把水面建成单一高度场 SDF，背景函数同时提供天空、云和底部纹理，再通过反射/折射方向复用同一背景采样。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel0 是重复采样的地面/岩石纹理：_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg。doCamera() 把相机固定在 vec3(0, .5, 0)，用 iMouse 控制朝向。 doModel(pos) 是水面高度场距离：它对 pos.xz 做时间平移和噪声扰动，再叠加多频 noise 得到 height，返回 p.y - height。calcIntersection() 对这个高度场做最多 90 步 raymarch，calcNormal() 用四面体差分求水面法线。 doBackground(dir) 同时负责天空和水下/地面采样。天空由方向、sun dot 和多层 noise 云生成；当视线接近地面方向时，用 texture(iChannel0, dir.xz / dir.y) 采样纹理作为底部环境。doMaterial(rd, nor) 用 reflect() 和 refract() 分别采样背景，再按反射亮度混合，形成水面反射和折射。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.…

**独特亮点**

doBackground() 同时服务天空、地面和水材质，可减少环境逻辑重复。；对水面高度场做 raymarch，再用差分 normal 控制反射/折射，是低成本水体方案。；反射强度可先用反射采样亮度控制，快速获得高光主导的水面感。；鼠标只控制相机方向，适合作为可环顾但场景固定的水面 demo。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#834 Postcard / 动态云层明信片风景、#856 Buoy / 浮标与程序海面的交互渲染器、#249 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 场景没有真实岸线几何，底部主要来自纹理投影。
- 折射率、菲涅尔和吸收都很简化，不是物理水体。
- 水面高度完全由 2D noise 生成，没有方向性浪谱或风场。

### #597 La calanque / 峡湾浅海 raymarch shader

- 原站：https://www.shadertoy.com/view/Mst3Wr
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mst3Wr-La_calanque.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_seascape）
- 技术标签：球、平面、盒与解析最近命中
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

峡湾浅海 raymarch shader。Buffer A 用程序噪声岩壁 SDF、沙地平面、水平水面求交、扰动法线反射和浅水雾色构成海湾场景，Image pass 再加入色差、暗角和淡入，形成地中海 calanque 风格的海岸画面。

**做法拆解**

### 当前代码阅读 这是 buffer + image 两 pass。Buffer A 负责真正的场景 raymarching 和水面反射，Image pass 只做色散式镜头偏移、暗角和淡入。 关键路径： - rock(p) 用两个大圆柱/半空间组合出峡湾两侧岩壁，再叠加 noise(p*.04) 和 displacement(p*.25) 做岩石粗糙度。 - ground(p) 做随 z 变化的沙地平面，map() 取岩壁和地面的最小距离。 - raymarch() 最多 128 步寻找陆地/岩石命中点，normal() 通过三轴差分估法线。 - shade() 根据 rock(p.xyz) < p.y 区分岩石和沙子，叠加 AO、方向光、天光、间接光、浅水蓝色和远雾。 - seaHit() 用水平平面求水面交点；水面法线不是完整波浪几何，而是用噪声扰动 vec3(0,1,0)。 - 如果水面在陆地命中前出现，代码用 reflect(rd,n) 再跑 raymarchSmall()，然后用 Fresnel 和水深把陆地色、天空色、水面反射混合。 - skyColor() 用指数高度项、太阳项和 displacement() 云影做天空背景。 - Image pass 对 Buffer A 做红/蓝通道不同方向偏移，形成轻微 chromatic aberration，再乘暗角和 min(iTime*.25,1.) 淡入。 这个样本适合学习“低成本海湾场景”的结构：地形 SDF 只保留大形，水体用平面求交 + 法线扰动 + 反射二次 marching，而不是完整流体模拟。 Pass 结构如下： | Pass | …

**独特亮点**

海面不一定要建复杂波浪几何；先用平面求交，再用噪声扰动法线做反射，能快速得到浅水观感。；峡湾/峡谷大形可以由少量圆柱/平面距离场搭出，再用 fBM 位移只负责表面粗糙度。；陆地和水面分两次求交，水面命中后再沿反射方向做短 raymarch，可以用较低成本得到岸壁反射。；镜头色差和暗角放在独立 Image pass，能让主渲染 buffer 保持清晰，也便于开关后处理。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#551 Seascape / 完全程序生成的海面 shader、#674 Underwater Sun Rays / 水下仰视场景 shader、#249 3D Water Box / 3D SPH 水箱流体模拟

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 水面是平面反射近似，没有真实折射、浪峰遮挡、焦散或泡沫。
- 岩壁靠程序噪声塑形，近看会暴露重复/缺乏地质分层的问题。

### #834 Postcard / 动态云层明信片风景

- 原站：https://www.shadertoy.com/view/XdBSWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdBSWd-Postcard.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：云、烟、雾的多尺度密度场、高度场步进、割线与单值表面求根、fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个动态云层明信片风景。它把 2D 云平面、噪声水面反射和 raymarched 山脉组合起来，用太阳散射与雾化调色生成日落湖景。

**做法拆解**

### Pass 与数据流 单 Image pass，依赖一张噪声纹理。代码实现了 IQ dynamic clouds 的 2D 云层思路，并加上 raymarched mountains 与 normal mapped water。terrain 用多层噪声和 sin 生成山脉高度，tmarch 从远处开始 march 高度场，同时记录最小高度误差用于 cheap AA。 clouds(ro, rd, wtr) 是天空主体。它先根据太阳方向做基础天空色和 sun glare，再与云层平面 y=90 相交。云密度来自 fbm(bpos.xz*cls, dist)，而 fbm 会根据距离改变采样尺度，让云不显得完全平面。函数还沿光方向采几次云密度，用 tot 近似云的遮挡/散射，再根据到太阳的距离给云边上暖色。 主函数先算水平水面交点，如果击中水面，就用 bump 通过噪声扰动法线并反射视线，再调用 clouds 得到水面反射色。之后用原始视线 march 山脉，若山体在水面前方则用高度场法线着色，并通过 rz.y/(px*rz.z) 做抗锯齿混合。最后做水边平滑、gamma、绿色衰减和暗角。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture noise | 云平面、山脉高度场、水面反射、日落后期 | 数据流可以读成四步：先用相机射线得到天空方向；如果射线打到水平水面，就扰动水面法线并反射射线去采 clouds()；随后用原始视线 tmarch() 追远山；最…

**独特亮点**

对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。；水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。；高度场 march 记录最小误差，可用于边缘 cheap AA。；山体雾化和云层暖边共同服务日落氛围。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#593 A river / 短小的 3D 高度场河流 shader、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程、#21 Even faster procedural ocean / 追求速度的单 pass 程序海面

**边界与注意**

- 云是 2D 平面密度，不是真实体积云。
- 水面反射没有遮挡/折射，只反射扰动后的天空。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

### #873 Where the River Goes / 河流地形与水流渲染器

- 原站：https://www.shadertoy.com/view/Xl2XRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xl2XRW-Where_the_River_Goes.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_river_flow_water_shading_quality）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。

**做法拆解**

### 当前代码阅读 单 Image pass 但接近完整水景渲染器。GetRiverMeander 定义河道中心随 x 方向摆动，GetRiverBedOffset 按河道宽度/深度从地形高度中挖出河床。GetTerrainHeight 使用 fbm 地形减去河床，RaymarchScene 用高度场距离 march 地表。 水体是平面相交 TraceWater，但水面法线和泡沫来自 flow/advection。GetFlowRate 根据河道基础流、河床距离、梯度、深度计算局部流速和泡沫量。SampleFlowingNormal 用两套时间错开的流动 normal 交叉淡入，避免纹理循环跳变。最终 GetSceneColour 合成地形、水面反射/折射、阴影、天空和雾。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。 学习要点： - 河道不是贴在地形上的蓝色条带，而是通过 GetTerrainHeight = fbmTerrain - riverBedOffset 从高度场里实际挖出低洼通道。 - GetRiverMeander 定义中心线，GetRiverMeanderDx 给出…

**独特亮点**

河道可以通过“地形高度；河床 offset”得到，而不是单独建 mesh。；流速应来自河道方向、深度和梯度，泡沫可随障碍/浅滩增强。；两组错相流动 normal 混合，是隐藏水纹循环的实用方法。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#856 Buoy / 浮标与程序海面的交互渲染器、#830 Terrian / 程序雪山峡谷与水面场景、#834 Postcard / 动态云层明信片风景、#107 Beneath the Sea / 海底高度场场景 shader

**边界与注意**

- 水面仍是平面，真实起伏主要来自 normal，而非几何波浪。
- 单 pass 代码很长，后续应拆成河床、flow field、水面 shading 三类。
- 高质量模式被注释，当前截图是性能与质量折中。

### #107 Beneath the Sea / 海底高度场场景 shader

- 原站：https://www.shadertoy.com/view/4ljXWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljXWh-Beneath_the_Sea.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_underwater_terrain_caustics_godrays_deep）
- 技术标签：闪电、极光、霓虹与发光能量线、Diffuse、Specular、Rim 与经验补光、差分凹凸、Triplanar 与无 UV 纹理投影、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个海底高度场场景 shader。它用纹理噪声 fBm 生成海床高度，通过高度场 raymarch 找到地形交点；命中后用有限差分法线、贴图 diffuse 和程序焦散给海床着色；没有命中时渲染蓝绿色水体背景。额外的 GodRays 生成竖向光束，speck 生成漂浮光点，指数雾把远处地形推入深蓝。 在学习地图里，它是“水下视觉由多层线索叠加”的案例。焦散、光束、颗粒和距离雾各自都不复杂，但合在一起就能让画面明确变成水下。

**做法拆解**

### 当前代码阅读 海床是高度场，不是 SDF 几何。noise(vec2 p) 从两张纹理采样并组合高度： fBm 叠加 4 层噪声，把高度场变成更自然的海床起伏。raymarchTerrain 沿视线推进，检查当前点 p.y - fBm(p.xz)，也就是相机射线高度和地形高度的差： 这不是通用 SDF sphere tracing，而是高度场 march。距离海床越远步子越大，接近表面时步子变小。命中后 getTerrainNormal 用 xz 两方向高度差估算法线，再叠加一层更高频的 normal，让海床有细碎凹凸。 焦散由 caustic(vec2 uv) 生成。它把 uv 映射到周期空间，循环 5 次用三角函数递推位置，然后把若干奇异亮线累加成高对比图案： 最终 pow(abs(c), 8.0) 把亮线压得很细，再混入蓝白色。命中海床时，diffuse *= caustic(...)，焦散就像光斑一样贴在地形上。未命中海床时，天空/水体背景也会叠一层 caustic，暗示水面纹路。 GodRays(vec2 uv) 是竖向光束。为了性能，它使用简化的一维 causticX，只根据 x 方向和时间生成条纹，再减去靠近底部的衰减项。多组不同频率和幂次的 causticX 相加，形成从顶部落下的蓝色光柱。 漂浮点来自 speck。它计算 uv 到移动点位置的距离，按半径变成圆形光斑，再用纹理采样调制亮度。主函数手写了几颗大光点，又在 rd.z<0.1 时循环生成更多小点，作为水中颗粒或小生物。 最后是水下雾： 距离越远，海床越被深蓝色吞掉。加上 god rays、气泡和 gamma correction，…

**独特亮点**

海床可以先用高度场 march，不必做完整三维 SDF。；程序焦散适合用周期三角递推加高次幂压线。；水下光束可以用一维扰动条纹近似，不一定要做真实体积光。；漂浮颗粒能显著增强水体尺度和深度。；指数雾是让水下地形融入背景的关键。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#593 A river / 短小的 3D 高度场河流 shader、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#674 Underwater Sun Rays / 水下仰视场景 shader、#165 Oceanic / 早期 Shadertoy 程序海洋场景

**边界与注意**

- 没有真实水面折射、反射或波面几何。
- 焦散是屏幕/表面程序纹理，不是由水面光线追踪产生。
- 高度场 march 只适合单值地形，不能表示悬崖洞穴等复杂结构。

### #314 Fish swimming / 用骨架式 SDF 建模的游鱼 shader

- 原站：https://www.shadertoy.com/view/ldj3Dm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldj3Dm-Fish_swimming.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场景同时包含纹理海底、水面焦散、雾和水下镜头扰动，形成完整的水下游动效果。

**做法拆解**

### 当前代码阅读 单 Image pass。sdFish 是核心：它把鱼看成一条由 7 段骨架组成的弯曲中心线。每段根据 fishTime 计算摆动角度，点到骨架段的最近距离决定身体主干半径；半径沿身体参数 h 改变，头部、腹部和尾部自然收缩。 鳍和尾巴不是贴图，而是额外的薄 SDF：代码根据第二段骨架方向构造局部坐标，做两个侧鳍，再用 smooth min 融合到身体。鱼嘴用负形状切出，背鳍用 smoothstep 和高频正弦控制轮廓。sdSeaBed 用多张噪声/纹理高度生成海底，map 在鱼和海底之间取最近距离，并把材质 id、身体参数传给着色。 相机跟随 fishPos，鱼位置沿 z 前进；屏幕射线还有水下扰动。着色部分针对鱼体、海底、水面泡沫/焦散和雾分别处理。 ### 教学拆解建议 - 教学书中标注 restricted，只讲骨架式 SDF 生物建模和材质参数传递。 - 可和 Realistic Eye、Snail、Happy Jumping 对照，整理程序生物建模专题。 - 前端标签建议增加 restricted、skeleton-sdf、procedural-creature、underwater-lighting。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。 学习说明： 一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场…

**独特亮点**

生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。；身体参数 h 可以同时驱动半径、纹理、颜色和局部附属结构。；鱼鳍这类薄片结构适合在局部坐标中用 box/ellipsoid SDF 近似。；相机跟随目标位置，加一点屏幕扰动，就能强化水下运动感。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#154 Dolphin / 无模型的程序化海豚 shader、#107 Beneath the Sea / 海底高度场场景 shader、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#834 Postcard / 动态云层明信片风景

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 鱼的拓扑和参数是手工定制的，不是通用鱼类生成器。
- 纹理、水下焦散和材质依赖多通道资源，迁移需要保留资源映射。

### #384 Load Custom Textures / 自定义纹理加载示例和地球渲染 demo

- 原站：https://www.shadertoy.com/view/lsGGDd
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsGGDd-Load_Custom_Textures.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地球。

**做法拆解**

### 当前代码阅读 单 Image pass，理论上需要 3 个自定义纹理：地表、云层和夜间灯光。注释给了 2048 和 1024 两套 Dropbox 图片的 SetTexture 命令，并说明 CORS 要求。Render 先计算旋转太阳方向 LightDir 和屏幕空间太阳 halo；若当前 uv 没有命中球体，则只返回太阳光晕。 命中球体后，Normal=vec3(uv,sqrt(z))，球面 UV 由 atan(Normal.z,Normal.x) 和 atan(length(Normal.xz),Normal.y) 得到。Ground 采地表贴图，Cloud/Cloud2 采云层贴图，Night 采夜光贴图，KsMap 从云贴图某一行取一个简化 specular mask。着色包括 diffuse、云阴影 Shadow=1-pow(Cloud2.x,.2)、海洋 mask、云层混白、specular、夜侧灯光、大气散射 Scatter 和太阳 halo。最后 pow(Render(1.05*uv), vec3(0.45)) 做 gamma。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：星空、星云、行星与宇宙尺度、相机射线与解析几何求交、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。 学习说明： 一个自定义纹理加载示例和地球渲染 demo。它展示了如何在 Shadertoy 里手动挂载外部 Earth、cloud、night-light 贴图，并用球面 UV、云阴影、夜光、海面高光和大气边缘散射组合出地…

**独特亮点**

球面地球可以用解析屏幕圆盘和 sqrt(1-dot(uv,uv)) 得到法线，避免 raymarch。；云层双采样可作为简化阴影，让地表受云遮挡。；夜光贴图只在背光侧按 dot(Normal,-LightDir) 增强，能快速做昼夜交界。；自定义贴图实验要把加载方式和 CORS 条件写进文档，否则复现成本很高。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#600 Drippy Room / 早期 multipass 水面房间示例、#345 Foamy water / 低成本 2D 水面泡沫纹理、#249 3D Water Box / 3D SPH 水箱流体模拟、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程

**边界与注意**

- 当前本地数据没有记录三张自定义贴图输入，预览缺失地球表面细节。
- 原注释中的 Dropbox 链接可能随时间失效，长期归档应把贴图落到本地 assets。
- 代码里的 d2r(a) 名称实际是角度/弧度换算方向混乱，但当前常量用法已经手调可用。

### #643 Lonely Waters / 轻量程序海洋 shader

- 原站：https://www.shadertoy.com/view/NlKGWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/NlKGWK-Lonely_Waters.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个轻量程序海洋 shader。它用多方向 choppy 波高度场做水面，用导数近似法线，再把天空反射、Fresnel、夸张的太阳透射高光和距离雾混合，形成粉紫落日下的快速海面场景。

**做法拆解**

### 当前代码阅读 这是单 pass 海面 raymarch。wave 用一组旋转方向波叠加，核心形状是 exp(sin(x)-1)，每个 octave 更新方向、频率、时间和权重，并用 wavPos -= wavDir*wave*DRAG*cos(x) 做类似 choppy wave 的水平拖拽。wavedx 计算同一波函数的导数近似，用于法线 norm。map 只是 p.y - wave(p.xz)，所以几何本质是高度场。 天空函数直接画太阳盘、辉光和程序云；云不是体积，而是多层 sin/cos 扰动提供“有云的暗示”。命中水面后，shader 计算 Fresnel、反射天空、折射方向对太阳的次表面/透射高光，并把远处水面按距离混回天空形成雾化。 ### 教学拆解建议 - 标签建议：高度场海面、choppy wave、导数法线、Fresnel 反射、落日水面、低成本天空。 - 教学中应明确：云是背景暗示，水面是主技术点。 - 可与 Seascape、FFT 海面、屏幕空间反射水面放在同一海洋章节对比。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：核心样本。 学习说明： 一个轻量程序海洋 shader。它用多方向 choppy 波高度场做水面，用导数近似法线，再把天空反射、Fresnel、夸张的太阳透射高光和距离雾混合，形成粉紫落日下的快速海面场景。 学习要点： - map(p)=p.y-wave(p.xz) 把海面降成高度场求交，适合学习比 FFT 更轻的程序海面入口…

**独特亮点**

快速海面可从高度场开始，不必一上来做复杂体积或 FFT。；exp(sin(x)-1) 叠加方向波能产生比普通 sine 更尖锐的波峰。；反射天空和折射太阳高光一起用，能让低成本水面显得更湿、更亮。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader、#518 Very fast procedural ocean / 追求速度的程序海面 shader、#873 Where the River Goes / 河流地形与水流渲染器、#674 Underwater Sun Rays / 水下仰视场景 shader

**边界与注意**

- 云是公式暗示，不是可遮挡/可穿透的体积云。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #674 Underwater Sun Rays / 水下仰视场景 shader

- 原站：https://www.shadertoy.com/view/tdlXDM
- 深读：[doc](../../../01-深读源文档/逐篇分析/tdlXDM-Underwater_Sun_Rays.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_underwater_surface_shafts_deep）
- 技术标签：闪电、极光、霓虹与发光能量线、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个水下仰视场景 shader。它用程序波形高度场表示水面，通过二分式 raymarch 找到水面交点，再用近似法线、折射项和高光模拟水波聚光；屏幕空间 fbm 负责柔软光束，气泡函数负责局部折射扰动，最终用青蓝色调和暗角组织成完整的 underwater mood。 在学习地图里，它是“水体效果不是一个算法，而是一组层”的案例。水面、光束、气泡、调色分别很简单，但它们各自贡献不同视觉线索，组合后才像一张完整水下画面。

**做法拆解**

### 当前代码阅读 hash 和 noise 是基础 2D value noise。map_octave 是水面波形的核心，它参考了 Seascape 的 wave octave 思路：先把 uv 加上噪声扰动，再旋转坐标，然后在 sin 与 cos 的绝对值之间混合，最后得到一层有交叉波纹感的高度贡献。 map(vec3 p) 把水面看成一个隐式高度场： 可以理解为：p.xz 决定水面水平位置，多个 octave 叠加出波浪高度，p.y 是射线当前高度。函数返回值穿过 0 的位置就是水面边界。代码叠加了两组方向相反、时间相反的波形，让水面不像单向滚动的条纹。 raymarch 名字叫 raymarch，但更像二分查找水面交点。它在 l=0 到 r=26 的范围内取中点，检查 map(ro + rd * mid) 的符号，然后缩小区间。因为这里的目标是找一张水面高度场的交点，不需要标准 sphere tracing 的 signed distance 步长。16 次迭代已经足够得到稳定的水面边界。 法线由近似有限差分得到： 在命中点附近 map(p) 接近 0，因此 map(px) 和 map(pz) 可以近似表示 x/z 方向的高度变化。这个法线不精确，但对于水面漫反射和折射高光已经够用。 主函数里相机在 ro = vec3(0.,0.,2.)，射线方向由屏幕坐标压缩后指向 -z。uv += bubble(uv, 12.) + bubble(uv, 24.) 并不是直接把气泡画上去，而是在气泡格子命中时返回一个小的屏幕空间位移，让水面采样和光线方向发生轻微扰动，因此气泡更像水体里的折射粒子。 水面颜色先在深蓝和…

**独特亮点**

水面可以先作为高度场求交，不一定写成完整三维 SDF。；对高度场求交时，二分查找比 sphere tracing 更容易稳定。；用两组相反方向的波叠加，可以避免水面运动显得单向和机械。；屏幕空间 fbm 光束适合做廉价 underwater god rays。；气泡不一定直接画圆点，也可以作为折射扰动层影响背后的水面和光照。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#856 Buoy / 浮标与程序海面的交互渲染器、#249 3D Water Box / 3D SPH 水箱流体模拟、#107 Beneath the Sea / 海底高度场场景 shader、#551 Seascape / 完全程序生成的海面 shader

**边界与注意**

- 光束是屏幕空间近似，不会根据水面几何真实遮挡或体积散射。
- 气泡层主要是视觉扰动，不是粒子系统，也没有真实上浮轨迹模拟。
- 水面法线是轻量近似，适合这类柔和场景，不适合近距离写实水面。

### #710 Waving particle surface / 多 pass 粒子波面 shader

- 原站：https://www.shadertoy.com/view/ttB3Rt
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttB3Rt-Waving_particle_surface.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_3）
- 技术标签：卷积、模糊、Bloom 与邻域核、Value、Gradient、Perlin 与 Simplex Noise、平铺、极坐标、对称与重复图案
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

一个多 pass 粒子波面 shader。它在 Buffer A 中用格点噪声驱动大量软圆粒子形成起伏表面，再通过 B/C/D/Image 四次 3x3 距离相关 blur，把点阵扩散成青绿色发光曲面。

**做法拆解**

### 当前代码阅读 多 pass 结构：Common 提供 hash、noise 和 blur；Buffer A 生成主粒子系统；Buffer B/C/D 和 Image 连续对上一 pass 做模糊。源码注释说明 A 是 main particle system，后续 pass 是 blur 链。 Buffer A 中 surfaceParticles(uv,pixelSize) 先取当前格 rootUV=floor(uv)，再遍历周围 [-PARTICLE_ITERATIONS, PARTICLE_ITERATIONS] 的邻近格。每个格的粒子中心由 cellPointFromRootUV 计算：用 noise2_3(vec3(rootUV*.07 + iTime*.3, ...)) 得到随时间变化的 displacement，乘以迭代尺度后加回 rootUV。len=dot(displacement,displacement) 还用于颜色衰减，让移动强的点变暗/变亮。 particleFromUVAndPoint 计算当前像素到粒子中心的距离，并用 smoothstep(PARTICLE_RADIUS, PARTICLE_RADIUS2, dist) 得到圆形软粒子。开启 RANDOMIZED_SIZE 后，每个 rootUV 的 hash 会扰动粒子大小。所有邻近粒子相加后乘 PARTICLE_COLOR 和 BRIGHTNESS，再用 vignette 与 smoothstep 做初步后处理。 Common 的 blur 是 3x3 采样，blurStrength 随离屏幕中心距离增加：pow(dist…

**独特亮点**

粒子表面可按网格 cell 遍历邻域生成，不需要存粒子状态。；3D 噪声输入 (rootUV,time,secondary) 能让格点中心持续波动。；多 pass 反复应用小核 blur，可近似更宽的 glow。；blurStrength 随离中心距离变化，能让边缘更柔、中心更清晰。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#46 Stockholms Ström / 水流高度场 shader、#345 Foamy water / 低成本 2D 水面泡沫纹理、#551 Seascape / 完全程序生成的海面 shader、#597 La calanque / 峡湾浅海 raymarch shader

**边界与注意**

- 多 pass blur 成本和延迟都高于单 pass 粒子。
- 粒子没有持久状态，运动完全由噪声场决定。
- 颜色和粒子参数固定，缺少交互或音频响应。

### #6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...

- 原站：https://www.shadertoy.com/view/3ddGzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pc4k_timeline_madtracing_deep）
- 技术标签：Voronoi、Worley 与最近特征点搜索、性能预算、压缩表达与 Demoscene、随机采样、跨帧累积与历史有效性、模块化 SDF 场景、材质 ID 与镜头组织、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demoscene 时间线压缩、多场景 SDF 复用、单 buffer 渐进渲染，以及“音乐时间线作品为什么不能只看一张随机截图”。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image。Image pass 只是显示 Buffer A；Common 放场景时间表、噪声、Voronoi、lattice、重复和 vines；Buffer A 用这些工具渲染压缩的多场景 intro。理解它时不要按“一个场景一个 shader”想，而要按 demoscene 的压缩思路想：一套可复用 map 函数，被几十个 bitmask 组合成森林、城市、岩石、水面、毁灭和黑色核心。 - Common 顶部用 bitmask 注释定义场景控制位。低两位控制相机距离，DC 位控制 scenery 类型，后续位控制 glowing/solid、城市毁灭、黑球、水面、暗场、sharp in/out、shape particles 等。这个 bitmask 就是作品的导演表。 - SCENES 是作品的剪辑表。每个 SCENE(n,d,b) 记录段落编号、持续时间和 bitmask，分为 intro、forest+rocks、city、destruction、outro-water、black sphere 等部分。 - Buffer A 中的 cb(n) 从 seq_code 取某一位，所有场景逻辑都通过这些 bit 查询打开/关闭。这是 4k intro 压缩结构的核心：一套 map 函数通过 bitmask 复用成很多镜头。 - map 返回 vec3(distance, materialOrLight, colorBias)，不是单纯距离。dmin 在更新最近距离时同时更新材质/发光信息。 - 地面/水面/岩石用多尺度 noise 组合；c…

**独特亮点**

复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。；map 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态。；lattice(rep(q,r)) 是压缩城市/楼体网格的有效写法，适合表达破损结构。；Voronoi 距离差可用作毁灭边界、裂解半径或材质切换 mask。；多段 sampling loop 能在少量代码里混合 raymarch、体积感和粗糙反射，但需要时间反馈稳定噪声。；对音乐时间线 shader，知识库应记录“推荐抽帧时间点”，否则前端预览容易误导学习者。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#345 Foamy water / 低成本 2D 水面泡沫纹理、#691 International Shipping / CC0 折纸船水面 heightmap shader、#249 3D Water Box / 3D SPH 水箱流体模拟、#485 Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程

**边界与注意**

- musicstream 没有本地化时，无法完整验证原音乐时间线与 Shadertoy 播放体验。
- 本地样张偏暗，不能代表全部片段；需要按 SCENES 分段抽帧才公平。
- 代码为 PC 4k intro 压缩风格，变量短、bitmask 多，直接复用成本高。

### #345 Foamy water / 低成本 2D 水面泡沫纹理

- 原站：https://www.shadertoy.com/view/llcXW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcXW7-Foamy_water.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_foam）
- 技术标签：平铺、极坐标、对称与重复图案、Domain Warp、湍流与嵌套噪声、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低成本 2D 水面泡沫纹理。它用多次三角函数坐标反馈生成亮色泡沫丝，再用径向 mask 让边缘更浑浊、中心更清澈，完全不依赖外部纹理或 buffer。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 2D 程序纹理。核心函数 waterHighlight(p, time, foaminess) 做 8 次迭代：每轮用 sin/cos 根据上一次坐标扰动 i，再累加一个和 length(...) 反比的亮度项。这个迭代会产生卷曲、细丝状的高亮纹路。 mainImage() 先把屏幕坐标转成保持宽高比的 uv_square，再按 TAU 做周期化。dist_center 控制泡沫强度：越靠边 foaminess 越高，中心通过 clearness 保持更接近纯水色。最终颜色是 water_color 与白色高亮的混合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 把 foaminess 改成由 SDF/深度/flow map 驱动，适配真实水岸。 - 生成几组 MAX_ITER 对比图，标注从水泡沫到烟雾的变化。 - 与 3D water / ocean shader 区分：本条是 2D texture layer。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个低成本 2D 水面泡沫纹理。它用多次三角函数坐标反馈生成亮色泡沫丝，再用径向 mask 让边缘更浑浊、中心更清澈…

**独特亮点**

三角坐标反馈可以快速生成泡沫、烟雾、能量丝等有机纹理。；用径向或 SDF mask 控制 foaminess，能把同一纹理约束到岸线、物体边缘或水池边。；MAX_ITER 是质量和性能旋钮；提高迭代会更细、更像烟。；水色与泡沫高亮分层混合，比直接输出灰度纹理更容易重配色。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#249 3D Water Box / 3D SPH 水箱流体模拟、#532 Isometric City 2.5D / 纯 2D 片元实现的等距城市、#551 Seascape / 完全程序生成的海面 shader

**边界与注意**

- 没有真实流速、法线、反射或折射，只是表面颜色纹理。
- 泡沫分布由屏幕中心距离控制，默认不适合任意形状岸线。
- 周期化坐标可能在大面积铺展时暴露重复感。

### #856 Buoy / 浮标与程序海面的交互渲染器

- 原站：https://www.shadertoy.com/view/XdsGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdsGDB-Buoy.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_buoy_ocean_interaction_quality）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、光学界面、折射、Fresnel 与全反射、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。

**做法拆解**

### 当前代码阅读 单 Image pass，但同时做了 ocean raymarch 和 sphere raytrace。Waves 用多层旋转噪声构造海面高度，WavesDetail 给近处法线增加细节。ComputeBoatTransform 在浮标附近采样五个水面点，估算浮标的位置、right/forward/up，从而让浮标跟随浪面倾斜。 浮标本体用 TraceBoat 做球相交，ShadeBoat 根据局部坐标画红黄分区、黑色带和高光，并加入类似塑料/半透明材质的光照。海面由 OceanDistanceField 和 TraceOcean 追踪，ShadeOcean 合成反射、折射、菲涅尔、泡沫和浮标在水面的倒影/折射。最终主逻辑比较海面和浮标命中的距离，选择最近表面并混合天空。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。 学习要点： - 这篇的价值是“物体和程序水面互动”，不是单纯海面材质；浮标、水上部分、水下遮挡、倒影和折射要一起读。 - 漂浮姿态可以用局部水面采样近似：中心、前后、左右五点高度足以估算位置、right/forward/up。 - 不同对象可以用不同求交方式：海面是高度场 raymarch，浮标是解析球相交，反射/折射…

**独特亮点**

漂浮物不必做刚体模拟，采样周围水面高度就能估算姿态。；水面渲染要同时处理反射、折射和被水遮挡的物体颜色。；球体/简单物体用解析相交，海面用 raymarch，可以混合不同求交方式。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#249 3D Water Box / 3D SPH 水箱流体模拟、#674 Underwater Sun Rays / 水下仰视场景 shader、#873 Where the River Goes / 河流地形与水流渲染器、#272 Malmousque / 多 pass 海岸 raymarch shader

**边界与注意**

- 浮标是球形近似，绳索、锚点和真实浮力没有模拟。
- 海浪是视觉噪声高度场，不是 Navier-Stokes 或谱浪。
- 单 pass 中水、物体、反射逻辑耦合较紧，后续拆分会更适合复用。

### #593 A river / 短小的 3D 高度场河流 shader

- 原站：https://www.shadertoy.com/view/MsSGWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsSGWK-A_river.md)
- 学习位置：07 体积场与自然现象 / 波面、海洋、水滴与水面光学
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_raymarch_river_reflection_deep）
- 技术标签：高度场步进、割线与单值表面求根、扭曲、弯曲、位移与非严格距离场、镜面反射、环境贴图与二次射线、差分凹凸、Triplanar 与无 UV 纹理投影、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个短小的 3D 高度场河流 shader。它通过纹理采样构造动态水面高度场，用近似 raymarch 找到相机射线与水面的交点，再用有限差分法线采样 cubemap 反射和河床纹理折射，叠加一个简单 specular 高光，得到浅水河床在波动水面下闪烁扭曲的效果。 在学习地图里，它是从 2D 水波 filter 过渡到 3D 水面材质的桥梁：代码不长，但包含相机射线、交点、法线、反射、折射五个关键概念。

**做法拆解**

### 当前代码阅读 水面高度来自 water(vec3 p)： 它把同一张纹理按三个不同时间偏移采样，做加减组合，得到不断漂移的高度扰动。返回值 p.y + z/4 表示当前位置相对水面的高度，接近 0 时认为射线碰到水面。 map 目前只返回水面： intersect 是简化 sphere tracing 或高度场步进： 这里 map 不是严格 SDF，只是高度差，所以步长 d += h 是近似。相机在 ro = vec3(-3,7,-5)，看向原点，构造 ww/uu/vv 相机基后生成射线： 命中后用中心差分求法线： norm 分别测试 x/y/z 三个方向的 map 差值，得到水面梯度。颜色合成有三部分： ref 用反射方向采样 cubemap，给水面环境亮度；rfa 用 (p+n).xz 采样河床纹理，n 参与坐标让河床受水面法线扰动，形成折射感；8/d 让近处河床更亮，远处衰减。spc 是一个简单高光项。 最后 (c - 0.5) * 1.1 + 0.5 做轻微对比度提升。 ### 教学拆解 建议按七步读： 1. 先读 water(p)，确认水面是由三次时间偏移纹理采样组成的高度场。 2. 再读 map(p)，理解当前场景只有一个水面距离函数。 3. 再读 intersect，理解射线如何沿高度差前进到水面。 4. 再读相机基 ww/uu/vv，确认画面为什么是低机位斜看水面。 5. 再读 norm(p)，理解水面法线来自高度场差分。 6. 再读 texture(iChannel0, reflect(...))，理解 cubemap 环境反射。 7. 最后读 texture(iChannel1, (p+…

**独特亮点**

动态水面可以先用纹理高度场实现，不必从解析波或 FFT 开始。；对高度场做 raymarch 能得到真实屏幕透视和视角变化。；有限差分法线是高度场水面的核心，可同时服务反射和折射。；cubemap 反射加底部纹理折射，是浅水视觉的最小可用组合。；用不同时间偏移采样同一噪声纹理，可以快速得到流动但不完全循环的波形。

**学习动作**

- 在源码中定位“波面、海洋、水滴与水面光学”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#834 Postcard / 动态云层明信片风景、#107 Beneath the Sea / 海底高度场场景 shader、#873 Where the River Goes / 河流地形与水流渲染器、#335 Tiny Planet Clouds / 球面地形与体积云结合的 tiny planet shader

**边界与注意**

- map 不是严格 SDF，d += h 只是近似步进，极端视角或大波高可能漏交。
- 河床不是实际二次求交，只是在水面交点附近扰动采样一张纹理。
- 没有 Fresnel、吸收、焦散、阴影或真实水深。
