# 4.6 扭曲、弯曲、位移与非严格距离场

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

理解空间变形、噪声位移、步长收缩和距离误差。

## 学习定位

### 要掌握的概念

- 扭曲、弯曲、位移与非严格距离场
- 理解空间变形、噪声位移、步长收缩和距离误差。

### 练习目标

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #895 HOWTO: Ray Marching / ray marching 入门教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_lesson_framework_quality） | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距… | [doc](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md) |
| #471 Canyon / IQ 的程序峡谷地形 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_heightfield_canyon_filtering_quality） | 一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石… | [doc](../../../01-深读源文档/逐篇分析/MdBGzG-Canyon.md) |
| #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader | 已深读，建议二次审计（reviewed_visual_and_code_procedural_grid） | 程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。 | [doc](../../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md) |
| #983 Rotating Structure / 高质量 distance field 空间变形样本 | 已深读，可直接学习（reviewed_visual_and_code_rotating_structure_restricted_iq） | 一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。 | [doc](../../../01-深读源文档/逐篇分析/XtSGDK-Rotating_Structure.md) |
| #129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。 | [doc](../../../01-深读源文档/逐篇分析/4scXzn-Winding_Menger_Tunnel.md) |
| #178 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。 | [doc](../../../01-深读源文档/逐篇分析/4tc3WB-Shaderdough.md) |
| #781 Flying into digital tunnel / 清楚的程序化数字隧道 | 已深读，建议二次审计（reviewed_visual_and_code_digital_tunnel_cc_by_3） | 一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。 | [doc](../../../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md) |
| #836 Underground Passageway / 路径同步的地下通道 raymarch 场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个路径同步的地下通道 raymarch 场景。它先在 buffer 中生成可重复岩石高度图，再把该纹理包到弯曲隧道 SDF 上，结合通风井、地面、bump、曲率和雾做出潮湿岩洞通道。 | [doc](../../../01-深读源文档/逐篇分析/XdcfDf-Underground_Passageway.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：13 个。先读 #49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- Hash、噪声与多频程序信号：3 个。先读 #728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#359 protoplasm / 透明壳层原生质 shader、#471 Canyon / IQ 的程序峡谷地形 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 空间折叠与分形距离估计：1 个。先读 #178 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 发光场、黑体色与能量线：1 个。先读 #534 Sparks drifting / 无粒子数组的火星漂浮效果，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- 性能预算、短代码与 Demoscene：1 个。先读 #795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader | 已深读，建议二次审计（reviewed_visual_and_code_procedural_grid） | 程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。 | [doc](../../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md) |
| #781 Flying into digital tunnel / 清楚的程序化数字隧道 | 已深读，建议二次审计（reviewed_visual_and_code_digital_tunnel_cc_by_3） | 一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。 | [doc](../../../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md) |
| #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 已深读，建议二次审计（reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep） | Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并… | [doc](../../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md) |

本章学习目标：理解空间变形、噪声位移、步长收缩和距离误差。

## 本章技术分布

- Shader 数量：20
- 难度范围：1-5
- 角色结构：核心 11，案例 6，参考 2，教程 1
- 预览能力：完整可预览 20
- 整理质量：初次深读 20，二次复查 15，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 材质载荷、对象装配与复杂 Map 查询 | 5 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 5 |
| 距离场重复、格元实例化与局部坐标 | 4 |
| Sphere Tracing、命中条件与法线估计 | 4 |
| 闪电、极光、霓虹与发光能量线 | 3 |
| fBM、Ridged 与多频分形信号 | 3 |
| Hash、伪随机与采样序列 | 3 |
| Soft Shadow 与方向可见度步进 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 火焰、等离子与燃烧密度场 | 2 |
| 卷积、模糊、Bloom 与邻域核 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（13）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 材质载荷、对象装配与复杂 Map 查询、差分凹凸、Triplanar 与无 UV 纹理投影、Sphere Tracing、命中条件与法线估计。 本章目标仍然是：理解空间变形、噪声位移、步长收缩和距离误差。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader | 1 | 案例 | 重复小截面沿深度推进，可以快速制造毛发、光纤、星云丝状结构。；半透明累积不必依赖严格 SDF，只要有稳定的距离近似即可。；layers 上限是控制透明累积亮度和性能的简单保险。；… |
| #2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 3 | 案例 | 有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。；fract 重复加 abs 折叠是短代码生成无限结构的高效组合。；亮度按距离倒数累积，再用 tanh 压缩，… |
| #522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | 3 | 核心 | 相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shad… |
| #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | 2 | 案例 | 隧道飞行中，相机和场景共用路径函数能保持运动一致。；发光 VFX 不一定要命中表面，raymarch 近场累积也很有效。；周期重复小物体能给通道提供速度感和节奏点。；纹理可以作为… |
| #546 Abstract Corridor / 抽象破碎隧道 raymarch | 3 | 核心 | 隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。 |
| #895 HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | 教程 | 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray march… |

### Hash、噪声与多频程序信号（3）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、差分凹凸、Triplanar 与无 UV 纹理投影、程序地形、LOD 与大尺度景观。 本章目标仍然是：理解空间变形、噪声位移、步长收缩和距离误差。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #728 Accretion [312] / 312 字符短码风格的吸积盘 shader | 2 | 案例 | 极坐标变换是短码吸积盘/旋涡类效果的核心。；把 raymarch 迭代号混入扰动相位，可以制造随深度变化的折射感。；余弦向量距离场能用很少代码生成亮环和条纹。；短码 shader… |
| #359 protoplasm / 透明壳层原生质 shader | 3 | 核心 | abs(mod(length(p),period)-period/2) 是生成同心薄壳的紧凑写法。；三路 fbm 位移能把规则球壳变成有机膜状结构。；前向 alpha 累积 f … |
| #471 Canyon / IQ 的程序峡谷地形 shader | 4 | 核心 | terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。；calcDpDxy 这类 footprint … |

## 案例详解

### #895 HOWTO: Ray Marching / ray marching 入门教学 shader

- 原站：https://www.shadertoy.com/view/XllGW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 教程，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_lesson_framework_quality）
- 技术标签：距离场重复、格元实例化与局部坐标、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

**做法拆解**

### 当前代码阅读 单 Image pass，约 1350 行，是面向初学者的 ray marching 教程。文件顶部用 #define LESSON 1 控制当前练习，并列出从 primitive、CSG、domain transform、重复、bend/twist、displacement、blend 到 glass/crystal skull 的课程表。 核心函数是 draw(vec3 p)：它根据 LESSON 条件编译不同距离场，从 sdSphere、sdBox、sdTorus 到 opU/opS/opI、opRep、opTwistX/Y/Z 等。DE 包装距离和材质，march 负责 sphere tracing，normal 用四面体采样估计法线，getMaterial、getReflection、getTransparency、getRayColor 组合出反射/透明/雾和背景。mainImage 用鼠标生成相机角度，构造 setCameraRay 后调用 getRayColor。 ### 教学拆解建议 - 可生成 lesson 分组索引：primitive、CSG、domain op、deformation、material。 - 前端若支持宏重编译，可把 LESSON 做成教程切换控件。 - 与 Raymarching - Primitives、Menger Journey、Neural Stanford Bunny 建立前后关系。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 Shad…

**独特亮点**

教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。；LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。；课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。；四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...、#178 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...、#983 Rotating Structure / 高质量 distance field 空间变形样本

**边界与注意**

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 fix 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

### #471 Canyon / IQ 的程序峡谷地形 shader

- 原站：https://www.shadertoy.com/view/MdBGzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdBGzG-Canyon.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_heightfield_canyon_filtering_quality）
- 技术标签：程序地形、LOD 与大尺度景观、差分凹凸、Triplanar 与无 UV 纹理投影、纹理坐标、过滤、LOD 与重采样、Soft Shadow 与方向可见度步进、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

**做法拆解**

### 当前代码阅读 单 Image pass。terrain 用纹理噪声控制大尺度高度：th 影响主山体，rr 提供岩石/脊线变化，返回负高度。map 把地形高度、三维 displacement 和当前 p.y 组合成 distance-like 值，同时把 p.x 和高度塞进返回值供材质使用。raycast 沿相机射线步进 256/512 次，根据 map 的距离推进，到地形表面后停止。 法线由高度附近的 map 采样估计；cpath 生成沿峡谷移动的相机路径；calcDpDxy 是 IQ 的 raymarch filtering 技巧，用相邻 ray 的差分估计表面 footprint，从而让纹理采样/地形细节更稳定。着色里有软阴影、Oren-Nayar 风格 diffuse、天空雾和雪/岩石材质混合。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。 学习要点： - 它是 heightfield terrain raymarch + footprint filtering 案例，不是闭合 SDF 地形或导入模型。 - map(p) 把 p.y - terrain(p.xz)、三维 displ…

**独特亮点**

terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。；calcDpDxy 这类 footprint 估计对地形纹理抗闪烁很关键。；低频地形高度和高频 displacement 分离，可以兼顾大形和岩壁细节。；相机路径函数 cpath 让 terrain shader 具备 demo flythrough 能力。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#359 protoplasm / 透明壳层原生质 shader

**边界与注意**

- 源码头部有 IQ 的严格限制，包括不能训练 AI 模型；本报告只作为本地理解笔记。
- 依赖外部噪声/纹理通道，不能视为完全自包含地形。
- LOWDETAIL 默认开启，截图不是最高质量路径。

### #744 Abandoned Construction / 程序化 herringbone 建筑场景 shader

- 原站：https://www.shadertoy.com/view/wdVGD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_procedural_grid）
- 技术标签：云、烟、雾的多尺度密度场、MIS、显式光源采样与光谱传输、Hash、伪随机与采样序列、材质载荷、对象装配与复杂 Map 查询、Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

**做法拆解**

### 当前代码阅读 这是 single image pass。看起来像建筑场景，本质是程序图案 + 高度场 + SDF raymarch。 关键路径： - path(z) 给相机和通道中心提供随 z 变化的横向偏移，hm(p) 生成高度图时会用它把相机路径区域压低，确保镜头能穿过结构。 - herringbone3D(q3) 是主算法：先定义 3x2 砖块比例，用 skewXY() / unskewXY() 在 skewed grid 中定位四个候选砖块，再对每个砖块用 sBoxS() 得到 2D rounded box 距离。 - opExtrusion(di2D, q3.y - h, h) 把 2D 砖块距离挤出成三维块，块高来自 hm(idi) 并量化到 24 档，较高块还会挖空中间形成混凝土砌块感。 - map(p) 把沙地 terrain 与 herringbone 砖块用 smin() 混合，同时保存 bID 和 objID，便于后续区分沙地、砖块和材质混合边界。 - trace() 是 128 步 sphere tracing；softShadow()、calcAO()、doBumpMap()、bumpSurf3D() 负责阴影、环境遮蔽和砂石表面细节。 - getSky() 渐变天空、太阳和远处云层；getMist() 沿相机 ray 做 24 次噪声采样，制造烟尘和深度层次。 - mainImage() 中相机沿 z 轴前进，ro.xy += path(ro.z) 和 lk.xy += path(lk.z) 让镜头跟随通道；最终把场景、天空、雾尘和太阳散射混合。 Pass 结构如下： | Pas…

**独特亮点**

非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。；图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维建筑模块。；用全局 objID 保存最近对象距离，后续材质可以在对象交界处做平滑混合。；低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

**边界与注意**

- 单 pass 很长，很多工具函数来自作者其它示例，学习时需要先抓住 herringbone3D -> map -> trace -> shade 主线。
- 几何全部程序生成，没有可导出的真实模型拓扑。
- 视觉高度依赖输入纹理和作者手调参数，直接换纹理可能会破坏砂石质感。

### #983 Rotating Structure / 高质量 distance field 空间变形样本

- 原站：https://www.shadertoy.com/view/XtSGDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtSGDK-Rotating_Structure.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_rotating_structure_restricted_iq）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel0 是表面纹理，iChannel1 是噪声纹理并在 AA 分支里用于时间抖动。shape(p) 在重复单元 q = mod(p+1, 2)-1 内组合三根方向不同的 rounded box 和一个中心盒，形成无限网格结构。 deform(p, time, out sca) 是关键空间变形。它根据 0.34*sqrt(dot(p*p,p*p)) 计算缩放因子，把空间非线性归一化，再叠加三轴正弦偏移。map(p,t) 对输入点先变形，再调用 shape()，最后乘回缩放因子，保持距离场近似可 march。 shade() 同时计算变形前后的法线：calcNormal() 用变形空间求真实命中法线，calcNormal2() 在局部重复形体上求纹理/AO 用法线。texcube() 做三向纹理投影，随后叠加 diffuse、softshadow、AO、Fresnel 和高光。mainImage() 根据性能启用 2x2 AA，并用噪声纹理给子采样时间做轻微偏移，形成更平滑的旋转结构。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:texture _media/media/a/0c7bf5fe946…

**独特亮点**

重复网格可先在局部单元内建模，再用空间 deform 产生复杂整体结构。；map() 中变形后乘回 scale，是保持 sphere tracing 稳定的重要手法。；着色时同时保留世界法线和局部形体法线，可分别服务光照与纹理/AO。；AA 子采样叠加轻微时间抖动，可以让旋转结构的边缘更平滑。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

**边界与注意**

- 授权严格，不能当作可复用代码或训练材料直接使用。
- 距离场经过强空间变形，步进稳定性依赖 scale 近似和保守步长。
- 视觉和材质很完整，但代码复杂度高，不适合作为新手模板。

### #129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

- 原站：https://www.shadertoy.com/view/4scXzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4scXzn-Winding_Menger_Tunnel.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。

**做法拆解**

### 当前代码阅读 单 Image pass，输入纹理。path 定义二维弯曲轨迹，camPath 让相机跟随同一条轨迹。map 先把世界坐标减去 path(p.z)，把弯曲空间拉回局部直隧道坐标，再用 Menger 构造墙体，用 tubing 和屏幕形状补充金属管/面板，返回不同 object id。 Raymarch 最多 96 步。命中后 calcNormal 求法线，tex3D 根据法线权重做 tri-planar texture，texBump 用纹理差分扰动墙面和金属管线。calcAO、局部光源、反射颜色、雾和 dotPattern 屏幕共同形成最终画面。 ### 教学拆解建议 - 标签建议：Menger tunnel、path deformation、object id、triplanar texture、texture bump、screen detail、Shane。 - 手册中应强调相机和 SDF 必须共享 path(z)，否则隧道运动会错位。 - 可与普通直 Menger 分形对比，说明路径变形带来的距离场保守性风险。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。 学习说明： 一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细…

**独特亮点**

弯曲隧道的关键是场景坐标和相机都沿同一 path(z) 对齐。；分形墙体与管线/屏幕可用 object id 分材质处理。；Tri-planar texture 是给 raymarched 盒状碎块贴纹理的实用方法。；纹理差分 bump 能显著提升墙面细节，不必增加 SDF 几何。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

**边界与注意**

- 曲线路径会让距离场不再严格保距，marching 安全性依赖保守步长。
- 纹理输入强绑定，缺少纹理时材质表现会大幅下降。
- 场景是特定隧道构图，拆成通用 Menger 模块需要先剥离 path 与材质。

### #178 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

- 原站：https://www.shadertoy.com/view/4tc3WB
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tc3WB-Shaderdough.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、材质载荷、对象装配与复杂 Map 查询、镜像、极坐标折叠与万花筒对称、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。

**做法拆解**

### 当前代码阅读 单 Image pass。代码以 HG_SDF 的多面体距离函数为基础，重点使用 knighty 风格 icosahedron folding。pModIcosahedron 和 pModIcosahedronIndexed 把空间折叠到二十面体的基本域，同时记录面片索引，后续用 spectrum 调色板给不同区域上色。 fInflatedIcosahedron 在标准二十面体距离上做膨胀和面片调色，SEAMLESS_LOOP 选项通过径向重复让动画首尾连续。pTwistIcosahedron 先找最近的二十面体顶点方向，再围绕该方向扭转局部坐标，所以形体不是普通轴向 twist，而是贴合多面体拓扑的扭曲。 model 负责全局旋转和扭曲，map 返回包含距离、颜色和 id 的 Model。渲染流程是常规 SDF raymarch：calcIntersection 找交点，有限差分求法线，AO 和 soft shadow 增加接触感，最后用 directional light、ambient、back light、Fresnel 和 gamma 输出柔软高饱和材质。 ### 教学拆解建议 - 标签建议：icosahedron folding、symmetry domain、face index、topology twist、soft SDF material、seamless loop。 - 手册中应画出折叠域如何同时产生距离场和颜色索引。 - 可与普通 noise twist 区分：本条 twist 轴由多面体最近顶点决定。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场…

**独特亮点**

多面体折叠函数不仅能生成距离场，也可以返回区域索引作为程序化配色依据。；围绕最近顶点方向做 twist，比绕固定轴旋转更适合多面体有机变形。；颜色可以作为 map 的返回值随距离场一起传递，避免命中后重新推导材质区域。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...

**边界与注意**

- 几何构造高度绑定二十面体折叠，迁移到其他拓扑时需要重写对称群和索引逻辑。
- 视觉上主要依赖单一主体形变，场景叙事和环境层次较少。

### #781 Flying into digital tunnel / 清楚的程序化数字隧道

- 原站：https://www.shadertoy.com/view/wsGSRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_digital_tunnel_cc_by_3）
- 技术标签：闪电、极光、霓虹与发光能量线、卷积、模糊、Bloom 与邻域核、运动模糊、重投影与时域屏幕效果、Sphere Tracing、命中条件与法线估计、Hash、伪随机与采样序列
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个清楚的程序化数字隧道。它用重复细 box 作为光线段，再通过圆柱边界裁剪成管道，最后在 raymarch 过程中累积颜色和雾，制造高速飞行的运动图形效果。

**做法拆解**

### 当前代码阅读 这是 Common + Image 的结构。Common 定义常量、hash 函数和 rotation helper；Image pass 完成重复盒体 SDF、圆柱边界和镜头飞行。 repeatBoxSDF(point) 先按 LINE_SPACE 和 LINE_LENGTH 找当前所在网格 cell，再遍历附近 3x3x3 个 cell。每个 cell 使用 hash33() 生成偏移、长度和颜色，创建一个非常细的 box 线段；函数返回最近线段的颜色和距离。 objectSDF(point) 先用 spaceBounding(point) 给通道中心线增加 z 方向弯曲，再把重复线段和外部圆柱 BOUNDING_CYLINDER、内部空洞 INSIDE_CYLINDER 做 max() 交集，形成中间空、外圈有线段的管道。 rayMarch() 不是只找一次命中，而是在 60 步内沿 SDF 步进时持续累加近场颜色：距离越接近线段、越靠近镜头雾范围，颜色贡献越强。mainImage() 根据当前时间构造沿隧道中心移动的相机，并用前后两个时间点的中心差值推导飞行方向，保证相机沿弯曲通道朝前。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Common | common | common.glsl | - | - | ### 教学拆解建议 - 与其它 tunnel / warp speed 条目…

**独特亮点**

对无限隧道，重复空间 + 附近 cell 搜索比真正存储线段数组更适合 shader。；外圆柱和内圆柱可用 max() 与线段 SDF 相交，快速得到管道形状。；相机方向可以由“当前中心到未来中心”的差分得到，适合沿弯曲路径飞行。；在 march 过程中持续累积近场 glow，比只在命中点上色更适合线状光隧道。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner、#755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader

**边界与注意**

- 没有真实 motion blur，速度感主要来自线段透视和雾化 bloom。
- 颜色和线段密度完全由 hash 控制，艺术可控性有限。
- 授权为 CC BY 3.0，复用时需要署名。

### #836 Underground Passageway / 路径同步的地下通道 raymarch 场景

- 原站：https://www.shadertoy.com/view/XdcfDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdcfDf-Underground_Passageway.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、材质载荷、对象装配与复杂 Map 查询、fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个路径同步的地下通道 raymarch 场景。它先在 buffer 中生成可重复岩石高度图，再把该纹理包到弯曲隧道 SDF 上，结合通风井、地面、bump、曲率和雾做出潮湿岩洞通道。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 在初始若干帧生成一张可重复岩石高度图，Image pass 用它做通道几何和材质。Buffer A 的 splatter 是核心纹理算法：在 7x7 邻域 cell 中放带旋转、缩放、偏移的 rock 楔形/方形对象，取最近距离并混合多层频率，最后把结果存在 alpha 通道。 Image pass 中 path(z) 定义隧道中心线，相机、灯光和 SDF 都沿同一条路径前进。map 先把 p.xy 减去路径偏移，再组合圆/八边形截面的岩洞、地面、重复通风管、shaft holes 和 vent grid，并把四类距离保存到 vObjID 供材质识别。渲染用 128 步 trace、函数 bump、三向纹理 bump、soft shadow、AO、曲率 curve 和砂岩/沙地混合。 ### 教学拆解建议 - 标签建议：预计算高度图、rock splatter、路径通道、vent shaft、vObjID 材质识别、tri-planar bump。 - 手册中应画出 Buffer A rock heightmap -> Image tunnel SDF -> bump/material/lighting。 - 可与纯函数洞穴区分：本条展示何时值得把高成本程序纹理缓存到 buffer。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样…

**独特亮点**

成本高的程序化岩石纹理可以放到 buffer 初始化阶段，主 pass 只采样。；通道类场景同样要让 camera path、light path 和 SDF path 使用同一函数。；vObjID 保存多个候选距离，命中后再决定材质，比只返回最小距离更利于交界混合。；岩壁可信度主要来自多层 bump、AO、曲率暗化和沙地/岩石交界过渡。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#471 Canyon / IQ 的程序峡谷地形 shader、#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- Buffer A 初始生成逻辑和主 pass 强耦合，换分辨率或输入时需要验证缓存刷新。
- 纹理和 bump 采样较多，实时性能压力不小。
- 视觉围绕固定前进镜头设计，自由视角下重复通风结构会更明显。

### #546 Abstract Corridor / 抽象破碎隧道 raymarch

- 原站：https://www.shadertoy.com/view/MlXSWX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlXSWX-Abstract_Corridor.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_path_tunnel_triplanar_bump_quality）
- 技术标签：Sphere Tracing、命中条件与法线估计、相机基底、视锥与射线生成、Diffuse、Specular、Rim 与经验补光、环境遮蔽、接触探针与步进派生轮廓、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

**做法拆解**

### 当前代码阅读 单 Image pass。path(z) 让隧道中心沿 z 方向按正弦摆动；map 是方形隧道距离场，用 max(abs(tun.x), abs(tun.y)) 得到方洞，并用 surfFunc 的 triangle noise 扰动墙面。地面通过 min(n, p.y + FH) 加入。 细节不是全部写进 SDF，而是 doBumpMap 用 tri-planar texture 做法线扰动。calculateAO 做环境遮蔽，curve 用周围 SDF 采样估计曲率，用来强化边和凹凸。主函数让相机沿 path 前进，两个点光源也沿同一路径同步。 ### 教学拆解建议 - 可抽取“path(z) 同步相机、灯光和场景”的技术页。 - 与 Abstract Corridor 类隧道、地铁、飞行通道条目建立对照。 - 前端源码重点跳转 path()、map()、doBumpMap()、curve()。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。 学习要点： - path(z) 是隧道类 shader 的坐标骨架：相机、lookAt、光源和 SDF 中心必须同…

**独特亮点**

隧道中心线 path(z) 应同时作用于相机、光源和距离场。；粗几何放 SDF，细划痕放 bump map，可以控制成本。；曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

**边界与注意**

- 场景是无限走廊，不含可分辨物体。
- 贴图输入对墙面质感影响很大。
- 高密度 bump 在低分辨率下容易闪烁。

### #560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

- 原站：https://www.shadertoy.com/view/MscSDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/MscSDB-Cellular_Tiled_Tunnel.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Voronoi、Worley 与最近特征点搜索、Truchet、六边形与结构化格网、差分凹凸、Triplanar 与无 UV 纹理投影、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理用于 triplanar/bump 细节。cellTile 构造 cellular 距离，cellTileID 给局部 tile 编号，map 把 cellular 表面嵌入弯曲隧道，path(z) 控制隧道中心线，trace 做最多 96 步的 sphere tracing。 着色链路比较完整：calcNormal 从 SDF 采样法线，doBumpMap 用 tex3D 做三向投影凹凸，calculateAO 做环境遮蔽，末端再按 tile id 和纹理混合出铜色表面。代码注释明确说明它用几个球的最小距离组合去近似二阶 Voronoi 的 bevel 感。 ### 教学拆解建议 - 标签建议：cellular tile、近似二阶 Voronoi、弯曲隧道、path 同步、triplanar bump、AO、曲率线。 - 可与真正 Voronoi shader 对照，说明视觉相似、成本差异和重复伪影。 - 教学中建议单列“距离循环只算必要信息，命中后再做材质”的优化原则。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色…

**独特亮点**

用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。；path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。；三向纹理投影适合给 SDF 表面加无 UV 的细节。；tile id 可用于分块调色、随机材质和局部高光变化。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#983 Rotating Structure / 高质量 distance field 空间变形样本、#546 Abstract Corridor / 抽象破碎隧道 raymarch

**边界与注意**

- 单 pass 中包含 tracing、AO、bump 和完整着色，阅读和移植成本较高。
- 近似 cellular tile 不是严格二阶 Voronoi，特定角度会出现重复结构。
- 外部纹理影响表面质感，换资源时需要复查 bump 强度和色阶。

### #359 protoplasm / 透明壳层原生质 shader

- 原站：https://www.shadertoy.com/view/lllSWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lllSWr-protoplasm.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：fBM、Ridged 与多频分形信号、厚度、背光与次表面散射近似、Domain Warp、湍流与嵌套噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。

**做法拆解**

### 当前代码阅读 单 Image pass，基于 raymarch 和透明累积。噪声部分复用了 IQ 的 3D value noise/fbm，并扩展出 sfbm 与 sfbm3，后者用三个偏移噪声组成三维位移向量。 主函数把像素构造成简短 ray：p=vec4(w,0,1)/iResolution.yyxy-.5，d=p，再把起点 p.z += 10.。循环变量 i 从 1 递减到 0，既作为 march 进度，也参与颜色混合权重。 每一步先用 floor(p/vec4(8,8,1,1)+3.5) 生成分块旋转参数 u，再对局部点 t 进行 xy/xz 旋转。随后用 sfbm3(t.xyz/2.+vec3(.5*T,0,0)) 大幅扭曲空间，扭曲强度随 cos(T/16.) 缓慢变化。 几何距离不是普通实体，而是壳层：x = abs(mod(length(t.xyz),1.)-.5) 生成一系列同心球壳，x1=length(t.xyz)-7. 作为外部裁剪，x=max(x,x1)。当 x<.01 时视为命中薄壳，颜色 c=5.*texture(iChannel0,t.xy).rrrr 参与前向 alpha 累积：f += (1.-f)*.2*mix(bg,c,i*i)。 ### 教学拆解建议 - 标签建议：transparent shell、protoplasm、fbm displacement、alpha accumulation、concentric layers、CC BY-NC-SA。 - 手册中建议把同心壳公式与 sfbm3 空间位移分两步展示。 - 前端可标注“依赖 iChannel0 纹理”，用…

**独特亮点**

abs(mod(length(p),period)-period/2) 是生成同心薄壳的紧凑写法。；三路 fbm 位移能把规则球壳变成有机膜状结构。；前向 alpha 累积 f += (1-f)*density 适合做半透明体，而不必求精确表面法线。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#471 Canyon / IQ 的程序峡谷地形 shader、#546 Abstract Corridor / 抽象破碎隧道 raymarch、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 授权继承了 CC BY-NC-SA 噪声来源约束，复用要留意许可证。
- 画面主要依赖纹理和透明累积，没有真实散射或光照。

### #522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner

- 原站：https://www.shadertoy.com/view/MfVfz3
- 深读：[doc](../../../01-深读源文档/逐篇分析/MfVfz3-_-_Tunnel_Cable.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、Hash、伪随机与采样序列、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。

**做法拆解**

### 当前代码阅读 单 Image pass。stepNoise 是分段平滑随机函数，path(p) 用 z 坐标生成隧道中心线偏移，x/y 会分段移动。相机 ro 和目标 rt 都随时间沿 z 前进并加上同一个 path，从而沿弯曲隧道飞行。 raymarch 中先把当前点减去 path(p)，进入隧道局部坐标。洞壁距离 h 来自 diam2(p.xy,7.) 的菱形截面，再叠加一个四层循环生成的噪声扰动 r。同时把点绕 z 旋转后，t = length(abs(p.xy)-.5)-.1 生成沿隧道扭转的 cable/rail 结构，最终取 min(t,h)。 累积颜色时，如果命中 cable，就用棕色并叠加随 fract(p.z*.25+iTime) 衰减的闪烁亮度和棋盘式间隔；洞壁则累积较暗颜色。远处按 g 混入淡蓝白雾。 ### 教学拆解建议 - 抽象出通用路径隧道模板：相机 path、局部坐标、截面距离、条带/轨道装饰。 - 对比连续噪声路径和 stepNoise 分段路径的镜头感差异。 - 复查 t==h 材质判断的脆弱性，给出更稳健的 id 返回写法。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。 学习说明： 一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。 学习要点： - 路径…

**独特亮点**

相机和场景同时减去同一个 path，可快速构造弯曲隧道。；stepNoise 比连续噪声更像分段轨道转向，适合 runner 镜头。；用 t==h 判断最近结构，在小型 shader 中可直接区分材质。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#781 Flying into digital tunnel / 清楚的程序化数字隧道、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#546 Abstract Corridor / 抽象破碎隧道 raymarch、#560 Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron...

**边界与注意**

- 几何主要靠经验公式，SDF 保守性不强，画面依赖固定步数。
- 材质和照明都在累积项里混合，没有独立光照模型。
- 标题含“Cable”，但 cable 是风格化条带，不是物理线缆建模。

### #797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道

- 原站：https://www.shadertoy.com/view/wtfBDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtfBDf-Warped_Extruded_Skewed_Grid.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_skew_grid_heightmap_extrusion_tunnel_quality）
- 技术标签：性能预算、压缩表达与 Demoscene、材质载荷、对象装配与复杂 Map 查询、Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个扭曲的挤出网格飞行通道。它把高度图纹理采样成大量方柱高度，在倾斜重复网格中生成大小交错的挤出块，再沿路径弯曲和扭转整个空间，配合发光块、AO、软阴影和粉紫色调做出 demoscene 式未来城市/网格隧道。

**做法拆解**

### 当前代码阅读 单 Image pass，但代码结构很工程化。hm 从纹理读灰度值作为高度图，opExtrusion 把二维 signed box 挤出成立体柱。skewXY/unskewXY 先把平面坐标倾斜，再在倾斜空间中重复格子，形成 skewed grid。 blocks 对每个重复单元检查四个角位，生成一大一小两种 face，并用高度图决定每根 pylon 的高度。map 再把整个网格沿 path(p.z) 弯曲，并按 getTwist(p.z) 绕 z 方向扭转；p.y = abs(p.y) - 1.25 把一个平面镜像成上下双面通道。raymarch 的 trace 在行进中顺手累积发光块的 glow，命中后用 block id 取纹理颜色、画横向沟槽、中心点、高光、AO 和软阴影。 ### 教学拆解建议 - 教学书中可拆成“平面平铺设计 -> 高度挤出 -> 空间扭曲 -> 材质/雾/发光”四层。 - 适合和 Voxel Edges、Triangulated Heightfield Trick、Random Subdivision Traversal 对照，形成程序格网专题。 - 前端搜索关键词应覆盖 skew grid、extrusion、height-map city、demoscene tunnel。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。 学习说明： 一个扭曲的挤出网格飞行通道。它把…

**独特亮点**

纹理灰度可以直接驱动重复柱体高度，快速生成“数据城市”。；skew/unskew 坐标比直接旋转单个物体更适合生成倾斜平铺。；在 raymarch 循环里累计 glow，可以避免额外的发光 pass。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#129 Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...、#178 Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S...

**边界与注意**

- 几何本质是重复方柱，不是可语义拆分的建筑群。
- 高度依赖输入纹理；换纹理会明显改变结构。
- 代码注释和宏选项很多，后续复用应先抽出 blocks、map、trace 三层。

### #534 Sparks drifting / 无粒子数组的火星漂浮效果

- 原站：https://www.shadertoy.com/view/MlKSWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlKSWm-Sparks_drifting.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_noise_field_pseudo_particle_sparks_quality）
- 技术标签：云、烟、雾的多尺度密度场、Value、Gradient、Perlin 与 Simplex Noise、火焰、等离子与燃烧密度场、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。

**做法拆解**

### 当前代码阅读 单 Image pass。前半段包含 Ashima simplex noise，后面定义 prng、noiseStack 和 noiseStackUV。主函数按屏幕高度算 ypartClipped，让底部燃料强、上方衰减；再构造随时间上升的 flow 和 timing，让噪声向上漂。 火焰主体来自多层 simplex noise：先用 noiseStackUV 生成位移，再采样另一个噪声坐标得到 noise，通过高度衰减和横向燃料函数形成火舌。火星和烟感来自同一套空间坐标/噪声分布的阈值化与颜色映射，而不是独立对象。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 3，定位：核心样本。 学习说明： 一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。 学习要点： - 火焰主体先由 xfuel、ypartClipped 和高度衰减建立燃料场，中间强、两侧弱、向上逐渐消散。 - noiseStackUV 先生成二维位移，再用扭曲后的坐标采样 simplex noise，让火舌像被上升气流拉扯。 - 烟雾、火焰和火星共用上升时间与空间流场，因此三层效果的运动方向一致。 - 火星不是粒子 buffer，而是用 sparkGridSize 分格、floor 得到 cell id，再用 prng 给每格稳定随机属性。 - 这篇适合学习“空间哈希伪粒子”…

**独特亮点**

火焰/烟雾可以用高度衰减 + 上升噪声流完成，不一定需要模拟粒子。；noiseStackUV 先生成二维位移，再采样主体噪声，能让火焰不显得球形或网格化。；用横向 xfuel 控制中心燃料，可以自然得到中间亮、两侧弱的火线。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner、#744 Abandoned Construction / 程序化 herringbone 建筑场景 shader、#836 Underground Passageway / 路径同步的地下通道 raymarch 场景、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

**边界与注意**

- 本地截图火星数量较少，可能需要更长时间或不同时间点才能看到更丰富漂浮效果。
- 没有真实流体反馈，烟雾只是噪声动画。
- 代码前半是通用 simplex noise，理解时要跳到后半主逻辑。

### #2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

- 原站：https://www.shadertoy.com/view/33cGDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、距离场重复、格元实例化与局部坐标、火焰、等离子与燃烧密度场、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

**做法拆解**

### 当前代码阅读 源码本身把它称为 “Happy Accident”。主循环把屏幕像素转换成 3D 射线，用 z += .6*d 按距离推进。每一步里，p.xy 先用一个依赖时间和深度的 mat2(cos(...)) 旋转，接着又使用一个作者承认来自错误矩阵计算的变换。这一处“错误”让空间折叠出更复杂的卷曲图案。 之后 p = abs(fract(p)-.5) 做无限重复，距离场把一个圆柱距离 length(p.xy)-.125 和两片近似平面/盒面组合起来。颜色来自位置、相位和空间扭曲的正弦调色，再按 1/d 累积近表面亮度。最后 tanh(o/2e4) 做 HDR 压缩，所以中心很亮但不会直接炸白。 ### 教学拆解建议 - 教学书中和 Just another cube、Sunset、Accretion 一起讲短码中 HDR 累积与 tanh/sqrt 压缩。 - 可补“保留错误变换时如何判断可控性”的经验段落。 - 前端标签建议补 accidental-raymarch、folded-repeat-tunnel、cc0-template。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。 学习要点…

**独特亮点**

有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。；fract 重复加 abs 折叠是短代码生成无限结构的高效组合。；亮度按距离倒数累积，再用 tanh 压缩，适合做发光体和体积感隧道。；在射线初值加入小随机量可以减轻 banding。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...、#781 Flying into digital tunnel / 清楚的程序化数字隧道、#49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader、#895 HOWTO: Ray Marching / ray marching 入门教学 shader

**边界与注意**

- 源码标注 CC0。
- 作者注释是教学式说明，但效果本身缺少明确具象语义。
- 适合归入 accidental abstract raymarch / glowing tunnel，而不是具体物体建模。

### #728 Accretion [312] / 312 字符短码风格的吸积盘 shader

- 原站：https://www.shadertoy.com/view/WcKXDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/WcKXDV-Accretion_312_.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：距离倒数、Glow 与二维发光轮廓、光学界面、折射、Fresnel 与全反射、星空、星云、行星与弯曲射线路径、字形寻址、位图数据与 Shader 排版、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。

**做法拆解**

### 当前代码阅读 mainImage 只有 20 步主循环。每步从屏幕方向得到采样点 p，再把它转成极坐标空间：角度、深度和半径偏移共同组成新的 p。内部 7 次 turbulence 循环把 sin(p.yzx*d+iTime+.3*i)/d 加到 p，这里把主 raymarch 迭代号 i 加入扰动相位，作者称这是产生折射感的关键。 距离项 length(vec4(.4*cos(p)-.4, p.z)) 把三通道余弦波和 z 组合成管状/环状场，颜色用 cos(p.x+i*.4+z+vec4(...)) 按角度、步数和深度调色。最终 tanh(O*O/4e2) 压缩亮度。 ### 教学拆解建议 - 教学书中建立“公式吸积盘 vs 物理吸积盘”的对照小节。 - 可补“把迭代号加入 turbulence 为何产生折射感”的文字示意。 - 前端标签建议补 code-golf-accretion、polar-ring-formula、iteration-phase-refraction。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、火焰、极光、闪电、等离子与能量线。难度 2，定位：案例样本。 学习说明： 一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。 学习要点： - 这是公式化短码吸积盘，不包含光线弯曲、温度盘或真实引力透镜，学习重点是空间错觉公式…

**独特亮点**

极坐标变换是短码吸积盘/旋涡类效果的核心。；把 raymarch 迭代号混入扰动相位，可以制造随深度变化的折射感。；余弦向量距离场能用很少代码生成亮环和条纹。；短码 shader 仍然值得记录具体公式，否则只剩视觉标签。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader、#455 Glossy Gradients / 极简迭代余弦渐变 shader、#522 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

**边界与注意**

- 未在源码中看到明确许可声明。
- 这是艺术化短码效果，不是物理准确吸积盘。
- 参数高度压缩，微小改动可能显著改变画面。

### #755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...

- 原站：https://www.shadertoy.com/view/wl2SRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_neon_tunnel_glow_accumulation_deep）
- 技术标签：闪电、极光、霓虹与发光能量线、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Neon Tunnel 是一个以 SDF 路径和 glow accumulation 为核心的霓虹隧道 shader。它用同一条 displacement 曲线驱动相机、管线、圆环和周期立方体；raymarch 过程中不断调用 SDF，并把接近发光盒子的距离转成全局 glow 累积。它展示了能量通道类效果可以少做表面光照，多做路径、重复和近场发光积分。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖 1 张纹理作为颜色查表/调色输入。源码自称 quick prototype，结构直接但有全局状态副作用。 - GLSL 行数：143 - GLSL 字节数：3814 - 主要函数名：displacement, sdBox, sdTube, sdTube2, sdTorus, opSmoothUnion, map, intersect, mainImage - 关键技术：SDF tube/torus/box、周期重复、路径 displacement、smooth union、glow accumulation、相机沿路径飞行 ### 路径 displacement displacement(p) 根据 z 位置生成一个周期性 xy 偏移，包含正弦和余弦，并随 PHASE 动画。相机 origin、target 以及各种 SDF 物体都会使用这个位移，所以整条通道沿同一条弯曲路径运动。 这比直接在直线 z 轴上摆物体更自然：隧道、圆环、立方体和相机共享一条“轨道”。 ### SDF 组件 map(pos) 组合了几类形体： - sdTube：主通道管线。 - sdTorus：沿 z 周期重复的圆环。 - sdTube2：额外三条细管，形成三叉光线。 - sdBox：沿 z 周期重复的小立方体，旋转并从纹理读取颜色。 前三类用 smooth union 软连接，最后再和小立方体取 min。画面中心亮块和周围环线都来自这些 SDF 组件。 ### glow accumulation sdBox 会根据当前位置到盒子的距离计算 lastglow，并把它加到…

**独特亮点**

隧道飞行中，相机和场景共用路径函数能保持运动一致。；发光 VFX 不一定要命中表面，raymarch 近场累积也很有效。；周期重复小物体能给通道提供速度感和节奏点。；纹理可以作为颜色查表，不一定是传统贴图。；快速原型里可以用全局 glow 状态，但正式工程应改成显式返回。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#781 Flying into digital tunnel / 清楚的程序化数字隧道、#895 HOWTO: Ray Marching / ray marching 入门教学 shader、#49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader

**边界与注意**

- glow、lastglow、cubeColor 是全局副作用，代码可控性较差。
- 没有真实表面着色、遮挡或体积散射，视觉主要靠发光堆叠。
- 依赖纹理查表决定盒子颜色，换资源会改变节奏和色彩。

### #795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader

- 原站：https://www.shadertoy.com/view/WtdXR8
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtdXR8-glowingMarblingBlack.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、卷积、模糊、Bloom 与邻域核、预计算缓存、昂贵查询复用与加速层、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。

**做法拆解**

### 当前代码阅读 单 Image pass，源码只有 13 行。mainImage 将像素坐标归一化后，在 for(float i=1.0; i<10.0; i++) 中反复用三角函数和时间扰动坐标/颜色。最终颜色来自迭代后的标量对比，形成黑白流线。 这是典型短代码 shader：没有显式 noise 函数，但重复的 sin/cos 坐标反馈等价于廉价的 domain warp。 ### 教学拆解建议 - 标签建议：trig warp、短代码、黑白 marbling、坐标反馈、高对比发光线。 - 可与 Warping - procedural 4 对比：本条极短但不可控，IQ warping 更系统。 - 后续练习可让读者给亮线加 smoothstep 限幅，观察抗锯齿和曝光变化。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 1，定位：案例样本。 学习说明： 一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。 学习要点： - 这篇只有十几行，核心是 trig-feedback：每轮用当前 uv.y 推动 uv.x，再用更新后的 uv.x 推动 uv.y。 - 扰动幅度按 0.6/i 衰减，少量循环就能形成类似 domain warp 的黑白流线。 - 最终 0.1/abs(sin(iTime-uv.y-uv.x)) 让正弦分母接…

**独特亮点**

短代码 marbling 可以不用噪声表，直接用三角函数反馈坐标。；高对比黑白输出适合先验证流线结构，再替换彩色调色。；用少量循环迭代能在低代码量下制造复杂感。；这种条目适合作为“trig warp 最小模板”收进知识库。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#781 Flying into digital tunnel / 清楚的程序化数字隧道、#49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader

**边界与注意**

- 结构控制弱，难以指定具体裂纹或流向。
- 没有抗锯齿和频率控制，细线在缩放时可能闪烁。
- 代码过短，教学时需要额外解释每个扰动项的视觉作用。

### #49 Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader

- 原站：https://www.shadertoy.com/view/4ddSDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ddSDS-Fur_Space_3.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_repeated_fur_space_volume_deep）
- 技术标签：线段、Bezier、曲线距离与描边、相机基底、视锥与射线生成、星空、星云、行星与弯曲射线路径、体积受光、阴影密度与发光载荷
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用重复横截面和半透明累积构造的空间光丝 shader。它在 xy 平面用 mod 生成密集重复线芯，再让这些线随 z 扭曲、旋转；射线前进时只要靠近线芯，就按距离和深度累积亮度。最终用射线方向驱动的调色把灰度密度转成黄绿、橙红和白色发光轨迹。 在学习地图里，它是“体积感可以来自很多细线的累积”的案例。它没有真实星云物理，但用很少代码制造了穿行于发丝状空间结构的效果。

**做法拆解**

### 当前代码阅读 map(vec3 p) 是整个效果的形状函数。它先按 z 和 x/y 对坐标做扭曲： 这让横截面随深度不断摆动和旋转。然后： mod 把 xy 平面切成 0.3 间距的重复格，每个格子中心都有一根沿 z 方向延展的细线。前面的扭曲和旋转让这些直线看起来像在空间里弯曲缠绕。返回的 length(p.xy) 是到最近重复线中心的距离。 dstepf 是一个全局累积变量，每次调用 map 都会 dstepf += 0.003。这不是常规纯函数写法，而是让 march 步长随调用次数慢慢变大： 早期步子更小，后期逐渐放大，既能在近处捕捉细线，又能控制总步数。它是经验式调参，不是严格距离场 march。 主循环最多 250 次，但遇到 layers>15、颜色过亮或 t 超过 5.6 就退出。每次采样： aD 可以理解为距离线芯越近越大的透明度。aD*aD*(3-2aD) 是 smoothstep 形状的权重，1/(1+t*t*.25) 让远处贡献衰减。多次命中后，细线会叠成发光的空间网。 最后两段 mix 用射线方向 rd 的正弦组合做伪调色：第一次把单通道亮度变成黄绿/红白层次，第二次再偏向绿色和暗黄，形成缩略图中的多色光轨。 ### 教学拆解 建议按五步读： 1. 先读 mod(p.xy,0.3)-0.15。重复线芯是图案的基础。 2. 再读前面的坐标扭曲。直线因为随 z 旋转才变成空间光丝。 3. 再读主循环的 aD。距离阈值决定何时累积透明层。 4. 再读 layers 和深度衰减。它们控制亮度不会无限爆炸。 5. 最后读两段调色。结构是灰度密度，空间感很大一部分来自颜色映射。 练习时可以把 …

**独特亮点**

重复小截面沿深度推进，可以快速制造毛发、光纤、星云丝状结构。；半透明累积不必依赖严格 SDF，只要有稳定的距离近似即可。；layers 上限是控制透明累积亮度和性能的简单保险。；远距离衰减能让空间层次更清晰，避免满屏白雾。；用射线方向调色可以给抽象体积添加空间方位感。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道、#728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#755 Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心...、#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader

**边界与注意**

- map 使用全局变量修改步长，移植到更严格管线时要重构。
- 距离函数不保守，不适合当作普通 SDF 表面 raymarch。
- 视觉依赖经验参数，难以精确控制具体形状。

### #455 Glossy Gradients / 极简迭代余弦渐变 shader

- 原站：https://www.shadertoy.com/view/lX2GDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/lX2GDR-Glossy_Gradients.md)
- 学习位置：04 距离场建模与 Raymarching / 扭曲、弯曲、位移与非严格距离场
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_iterative_cosine_glossy_gradient_deep）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简迭代余弦渐变 shader。它用两个标量 a 和 d 在 8 次循环中互相反馈，把屏幕坐标转成弯曲的参数场；随后用两层 cosine 把参数场映射为柔和、高亮、带虹彩边缘的 glossy gradient。视觉像液态玻璃或珍珠膜，但完全由数学渐变生成。 在学习地图里，它是“少量公式如何做高级背景质感”的案例。它不教物理材质，而教如何用反馈坐标和余弦调色制造光泽错觉。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 像素坐标以画面中心为原点，并用较短边归一化，方形图案尺度在横屏和竖屏中都保持一致。 2. 每个像素初始化两个标量状态，其中一个带负时间偏移，另一个从 0 开始。 3. 八轮循环中，横向状态读取上一轮的两个状态和 x 坐标；更新后的横向状态又立即进入纵向状态的 y 向正弦更新。 4. 因为每个像素坐标不同，八轮后得到两张彼此耦合的弯曲标量场；循环次数固定，没有收敛或提前退出判断。 5. 初始的负时间偏移在循环后加回，但时间已影响所有中间状态，因此不会被真正抵消，只移除一部分整体漂移。 6. 第一层颜色让 R/G 分别读取 x/纵向状态和 y/横向状态，B 读取两状态之和，形成三张不同的平滑色场。 7. 第二层余弦再用状态向量逐通道调制这些色场，把宽缓渐变压成亮带、暗带和错相虹彩，直接输出成光泽错觉。 ### 关键算法 **1. 短边归一化保持图案尺度。** [1] 使用 min(width,height) 作为分母。与只除以高度不同，竖屏时它会改用宽度，保证中心坐标在较短方向上约覆盖 [-1,1]；较长方向只扩展视野，不拉伸参数场。 **2. 第一个状态更新形成 x 向非线性反馈。** [2] 对应： \[ a_{i+1}=a_i+\cos(i-d_i-a_i x) \] i 给每轮固定相位，d_i 把另一个状态反馈回来，a_i x 让反馈强度随横向位置变化。单轮增量限制在 [-1,1]，但八轮累积后可形成大尺度弯曲和局部密集边界。 **3. 第二个状态使用更新后的第一个状态。** [3] 为： \[ d_{i+1}=d_i+\sin(yi+a_{i+1}) \] 这里…

**独特亮点**

两个标量互相反馈，比单纯 sin(uv.x) 更容易产生有机曲线。；嵌套 cosine 可以快速制造柔和高光和色带。；用 vec3(vec2,float) 组织颜色时，可以让不同通道来自不同空间参数。；极简渐变适合 UI 背景、过场、液态玻璃质感和抽象动效。；这种 shader 可作为调色实验起点，再叠加噪声、mask 或后处理。

**学习动作**

- 在源码中定位“扭曲、弯曲、位移与非严格距离场”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader、#797 Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道、#2 Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道

**边界与注意**

- 参数语义不直观，属于经验式公式，精确美术控制较弱。
- 没有真实法线、反射或 Fresnel，不能当作物理 glossy 材质。
- 未做显式色彩管理和动态范围控制，接入复杂渲染管线时要重新校准。
