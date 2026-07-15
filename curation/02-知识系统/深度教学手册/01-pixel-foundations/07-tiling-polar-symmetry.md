# 1.7 平铺、极坐标、对称与重复图案

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

用 fract、mod、atan、镜像和局部格元生成规则图案。

## 学习定位

### 要掌握的概念

- 平铺、极坐标、对称与重复图案
- 用 fract、mod、atan、镜像和局部格元生成规则图案。

### 练习目标

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #133 Tilings / 白底黑线的圆盘 tiling | 已深读，已有二次复查记录（reviewed_visual_and_code_free） | 一个 Coxeter triangle group tiling shader。它根据 p/q/r 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。 | [doc](../../../01-深读源文档/逐篇分析/4sf3zX-Tilings.md) |
| #219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_mit_component） | 非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。 | [doc](../../../01-深读源文档/逐篇分析/7tKGRc-Straight_Flagstone_Tiles.md) |
| #530 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。 | [doc](../../../01-深读源文档/逐篇分析/mlGfzV-Poincare_Disc_Animation.md) |
| #852 [SIG2014] - Total Noob / 极坐标入门 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_beginner_polar_hue_ring_quality） | 一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。 | [doc](../../../01-深读源文档/逐篇分析/XdlSDs-_SIG2014_-_Total_Noob.md) |
| #226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。 | [doc](../../../01-深读源文档/逐篇分析/cdVXDK-Plants_growing_from_nowhere.md) |
| #163 Lens Flare Example / 可复用的程序化镜头光斑 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。 | [doc](../../../01-深读源文档/逐篇分析/4sX3Rs-Lens_Flare_Example.md) |
| #622 Industrial Complex / 重复工业走廊 raymarch 场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个重复工业走廊 raymarch 场景。它用周期 lattice 距离场组合墙板、栏杆、柱子和孔洞，再用 Menger 细节、三平面纹理 bump、边缘检测和暖色雾光塑造纵深。 | [doc](../../../01-深读源文档/逐篇分析/MtdSWS-Industrial_Complex.md) |
| #784 Impossible Ring / 极简不可能环 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_impossible_ring_raymarch） | 一个极简不可能环 raymarch shader。它把空间转成柱坐标后按角度重复 8 段，再用屏幕左右半边反向旋转制造视觉错觉，最终用基础 SDF 光照渲染成紫色分段环。 | [doc](../../../01-深读源文档/逐篇分析/WslyzX-Impossible_Ring.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：12 个。先读 #926 Heart - 2D / 极简 2D 心形公式 shader、#914 Pretty Hip / 极简 2D 菱形方格动效、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 空间折叠与分形距离估计：4 个。先读 #784 Impossible Ring / 极简不可能环 raymarch shader、#133 Tilings / 白底黑线的圆盘 tiling、#530 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- SDF 表面查询与光线步进：3 个。先读 #39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡、#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#622 Industrial Complex / 重复工业走廊 raymarch 场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 坐标、时间与直接着色：2 个。先读 #852 [SIG2014] - Total Noob / 极坐标入门 shader、#1 Undulating Urchin / 彩色极坐标管束 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 屏幕空间过滤与后处理：2 个。先读 #163 Lens Flare Example / 可复用的程序化镜头光斑 shader、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #930 Fur Distance Field / SDF 表面毛发壳 shader | 已深读，建议二次审计（reviewed_visual_and_code_sdf_radial_fur_density_deep） | Fur Distance Field 是一个 SDF 表面毛发壳 shader。它先 raymarch 一个带三角扰动的球形距离场，再把命中点周围的径向空间解释成毛发层：球面纹理决定毛发密度，径向深度决定透明度衰减，密度差分提供毛发法线，… | [doc](../../../01-深读源文档/逐篇分析/XsfSR8-Fur_Distance_Field.md) |

本章学习目标：用 fract、mod、atan、镜像和局部格元生成规则图案。

## 本章技术分布

- Shader 数量：30
- 难度范围：1-4
- 角色结构：核心 11，案例 10，教程 5，进阶 3，参考 1
- 预览能力：完整可预览 29，视觉可预览 1
- 整理质量：初次深读 30，二次复查 29，二次审计候选 14

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Shaping、阈值、Mask 与图层混合 | 11 |
| 二维 SDF 基元、布尔组合与轮廓 | 4 |
| 距离场重复、格元实例化与局部坐标 | 3 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 线段、Bezier、曲线距离与描边 | 3 |
| 预计算缓存、昂贵查询复用与加速层 | 3 |
| fBM、Ridged 与多频分形信号 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 轨道陷阱、迭代统计与分形材质 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 性能预算、压缩表达与 Demoscene | 2 |
| Mandelbox、Mandelbulb 与分形距离估计 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（12）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Shaping、阈值、Mask 与图层混合、二维 SDF 基元、布尔组合与轮廓、线段、Bezier、曲线距离与描边。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #926 Heart - 2D / 极简 2D 心形公式 shader | 1 | 教程 | 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系… |
| #914 Pretty Hip / 极简 2D 菱形方格动效 | 1 | 案例 | fract 方格坐标加中心距离相位，能快速做可循环的网格波纹。；把正方形网格整体旋转 45 度，就能获得更强的图形设计感。；纯 2D 图案适合作为背景、mask、转场或视觉节拍素… |
| #473 tiles, interesting patterns / 短小的旋转 tile pattern shader | 1 | 案例 | fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同… |
| #910 [SH2014] Cellular / 简洁的 2D 细胞图案动画 | 1 | 教程 | 规则网格内的局部相位差能快速生成“群体但不完全同步”的动画。；floor + smoothstep 可以做带停顿的离散旋转，而不是连续匀速转动。；少量圆盘叠色就能表达细胞感，不需… |
| #464 A Spiral of Circles / 极简螺旋圆点动画 shader | 1 | 教程 | 多圆点图案可用单循环取 min SDF，不需要数组或纹理。；fract(indexOffset + time) 很适合做每个元素错相生命周期。；记录最近 primitive 的局… |
| #982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader | 2 | 案例 | 极坐标里的半径减角度可以快速生成螺旋重复。；ceil / fract 可以把任意连续参数空间切成 cell，再在 cell 内做局部图案。；dot(U, cos(angle + … |

### 空间折叠与分形距离估计（4）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 轨道陷阱、迭代统计与分形材质、Mandelbox、Mandelbulb 与分形距离估计、Sphere Tracing、命中条件与法线估计。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #784 Impossible Ring / 极简不可能环 raymarch shader | 3 | 案例 | 柱坐标的角度分段 fract(angle/tau*N + time) 很适合做环形重复结构。；直接读取 gl_FragCoord.x 可以做左右屏幕差异化效果，适合视觉错觉和 s… |
| #133 Tilings / 白底黑线的圆盘 tiling | 4 | 进阶 | 三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。；同一套代码可根据 1/p+1/q+1/r 切换球面、欧氏和双曲度量。；Poincare disk 外圈锯… |
| #530 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 4 | 进阶 | 双曲平铺可以用“极角重复 + 圆反演”把任意点映射回基域。；反射次数 count 是天然的颜色/动画随机种子。；圆外区域可以通过反演折回圆盘，形成连续的外部装饰。；在基域绘制点、… |
| #367 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader | 4 | 进阶 | 球面图案不一定用经纬度 UV，二十面体折叠能显著减少极点畸变。；把铺砖算法放在局部面片，再投影到球面，适合护盾、星球分区、球形 UI。；Model 结构同时保存距离、颜色、glo… |

### SDF 表面查询与光线步进（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 距离场重复、格元实例化与局部坐标、材质载荷、对象装配与复杂 Map 查询、火焰、等离子与燃烧密度场。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2 | 案例 | 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shad… |
| #226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | 4 | 核心 | log(r) 加 atan 的坐标域适合做“向中心无限卷入”的植物/花纹。；花瓣可以先写在简单局部坐标里，再通过 repetition 映射到复杂路径。；用全局材质标记记录最近 … |
| #622 Industrial Complex / 重复工业走廊 raymarch 场景 | 4 | 核心 | 大型走廊适合沿 z 方向周期重复，用相机路径制造持续飞行感。；函数 bump 和纹理 bump 可以叠加：前者给几何语义，后者给材质粗糙度。；边缘检测结果不仅能画线，也能参与暗化… |

### 坐标、时间与直接着色（2）

合并读法：这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。 共享技术主要是 镜面反射、环境贴图与二次射线、曝光、Tone Mapping、Gamma 与调色、闪电、极光、霓虹与发光能量线。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #852 [SIG2014] - Total Noob / 极坐标入门 shader | 1 | 教程 | atan + length 是做环形 UI、雷达、色相环的基本模板。；角度归一化后再 mod，可以做沿圆周循环的颜色带。；简单的 1/r 型衰减就能得到可用的光束感。；入门 sh… |
| #1 Undulating Urchin / 彩色极坐标管束 shader | 3 | 核心 | 极坐标变换非常适合做放射状刺、花瓣、海胆和烟花结构。；半径层量化加角向旋转，可以制造螺旋排列而不需要实例数组。；余弦调色宏适合给周期结构快速生成连续彩虹色。；鼠标视角对高密度径向… |

### 屏幕空间过滤与后处理（2）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 曝光、Tone Mapping、Gamma 与调色、纹理坐标、过滤、LOD 与重采样、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #163 Lens Flare Example / 可复用的程序化镜头光斑 shader | 2 | 参考 | 镜头 ghost 可以沿 uv；lightPos 的反方向多次取点并设置不同衰减。；角度函数、径向距离和噪声相乘，可以生成不规则星芒。；彩色通道用略不同的强度和位置叠加，可得到自… |
| #879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader | 2 | 案例 | regShape() 用角度分区生成正多边形光圈，适合模拟多边形 aperture ghost。；Flare ghost 可以沿屏幕中心到光源位置的轴线排列，不需要 3D 场景输… |

### 密度场采样与体积积分（2）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 程序地形、LOD 与大尺度景观、密度采样、吸收与前到后体积合成、性能预算、压缩表达与 Demoscene。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #517 Galaxy of Universes / 极简的分形星系 shader | 3 | 案例 | 反演分形公式可以在很少代码里产生大量星尘细节。；用 1 / (length(uv)+bias) 影响旋转时间，能制造中心附近更强的旋涡透视。；多个累积通道可以分别控制亮核、星臂和… |
| #930 Fur Distance Field / SDF 表面毛发壳 shader | 3 | 核心 | 毛发可以先做成 density shell，而不是逐根曲线。；SDF 的变形应同时影响表面和毛发密度，否则会脱节。；球面/柱面 UV 很适合给体积壳层提供稳定纹理。；密度差分是低… |

### 显式图层、文字与 NPR 合成（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 Shaping、阈值、Mask 与图层混合、运动模糊、重投影与时域屏幕效果。 本章目标仍然是：用 fract、mod、atan、镜像和局部格元生成规则图案。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #498 generative art deco 4 / 2D 迭代 art deco 图案 shader | 3 | 核心 | 对 RGB 三通道使用微小坐标偏移，是快速制造玻璃/镜头像差的办法。；迭代缩放旋转的 2D shape mask 能产生类似景深堆叠的中心结构。；以原始极径混合两套调色，可以让中… |
| #741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh... | 3 | 核心 | roundPattern() 可把同心圆 triangle wave 和 soft mask 组合成青海波鳞片。；ring() / dblRing() 用极角分区和半格错位排布图… |

## 案例详解

### #133 Tilings / 白底黑线的圆盘 tiling

- 原站：https://www.shadertoy.com/view/4sf3zX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sf3zX-Tilings.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_free）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Coxeter triangle group tiling shader。它根据 p/q/r 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。

**做法拆解**

### 当前代码阅读 单 Image pass，源码注释说明它是 triangle group tilings generator，基于 Coxeter group p-q-r 和 stereographic projection。当前参数 p=3, q=3, r=4，通过 1/p+1/q+1/r 判断嵌入空间类型：大于 1 是球面，等于 1 是欧氏平面，小于 1 是双曲平面。这个配置落在双曲情形。 init() 根据 p/q/r 计算三个反射平面的法线：na 隐含为 (1,0,0)，nb、nc 由角度 pi/p、pi/q、pi/r 推出。随后求三角形顶点 pA/pB/pC，并用动画权重 U/V/W 组合出当前 vertex p。animUVW 让这些权重随时间变化，因此 tiling 的内部基点会缓慢漂移。 fold(pos) 是反射群核心。它迭代 20 次，先对 x 取绝对值，再分别对 nb、nc 半空间做反射，把任意点折回基本三角域。这个折叠过程相当于重复应用 Coxeter 反射。 color(pos) 先把 2D uv 通过 stereographic/Poincare 公式映射到三维模型坐标 z3。双曲情形下，圆盘外直接返回白色。圆盘内先调用 fold 折回基本域，再用 dist2Segments 计算到三条反射边的距离，并通过 smoothstep 做抗锯齿黑线。边界处还额外用 (1-r) 平滑去掉圆盘边缘锯齿。 ### 教学拆解建议 - 标签建议：Coxeter group、triangle tiling、hyperbolic geometry、Poincare disk、reflection fo…

**独特亮点**

三角群 tiling 可以用“反射折叠到基本域 + 画基本域边界”实现。；同一套代码可根据 1/p+1/q+1/r 切换球面、欧氏和双曲度量。；Poincare disk 外圈锯齿需要单独按半径做平滑。；顶点 barycentric 权重动画能让数学图案有连续变化。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#530 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画、#784 Impossible Ring / 极简不可能环 raymarch shader、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习

**边界与注意**

- 当前输出是黑白线稿，材质和填色需要另加规则。
- 参数变化会改变空间类型，部分组合需要重新调线宽和抗锯齿。
- 代码依赖非欧度量推导，阅读门槛高于普通 2D tiling。

### #219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader

- 原站：https://www.shadertoy.com/view/7tKGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/7tKGRc-Straight_Flagstone_Tiles.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_mit_component）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。

**做法拆解**

### 当前代码阅读 这是 Common + Image。Common 提供 smin/smax、iq cosine palette 和 David Hoskins 的 MIT hash12()；Image 实现 asymmetric rectangular flagstone tiling。 关键路径： - randSpan(p) 根据 tile grid 点返回一个 0.2 到 0.8 左右的 span；启用 ANIMATED 时 span 随时间变化。 - mainImage() 先把屏幕坐标转成 tiling 空间，SCROLLING 时整体随时间平移。 - 通过两次随机 span 判断当前点落在哪个不规则矩形区域，并算出 id。代码先确定 tile id，再由 id 周围四个 corner 的 span 推导尺寸。 - puv = (uv - id - s0) / s 是当前 tile 的局部 UV；这样每块砖都能独立采样同一张纹理，避免全局纹理贯穿所有块。 - b = (.5 - abs(puv - .5)) * s 计算到砖边界的距离，用 smin() 做圆角/软边。 - texture(iChannel0, puv) 给每块砖内部叠加材质纹理，palette(hash12(id)) 用 tile id 生成稳定色相。 - GLOW、SHOW_CHECKER、SHOW_GRID、SHOW_ID、SHOW_UV 等宏提供调试视图。 这个样本适合学习“procedural tiling 的数据输出”：不仅要知道边界距离，还要得到 tile id、tile size 和 local UV，这样后续才能给每块…

**独特亮点**

程序 tile 不只输出颜色，最好同时输出 id、size、local UV 和边界距离，后续材质会更好接。；从 tile id 生成颜色和随机参数，可以保证动画/滚动时每块砖的身份稳定。；局部 UV 采样纹理能让同一纹理在每块砖内重置，避免纹理跨砖连续导致分块感变弱。；调试宏如 SHOW_ID、SHOW_UV、SHOW_GRID 对写 tiling 算法很有价值，建议保留。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#629 Overly satisfying / 极坐标同心弧动画 shader

**边界与注意**

- Common 中 hash12() 来自 David Hoskins 的 MIT Hash without Sine，复用时保留许可文本。
- 这是 2D pattern demo，不含真实法线、位移、光照或 3D raytraced 厚度。
- 当前 ANIMATED 会让砖块尺寸随时间变化，做静态材质时需要关闭或固定随机 span。

### #530 Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画

- 原站：https://www.shadertoy.com/view/mlGfzV
- 深读：[doc](../../../01-深读源文档/逐篇分析/mlGfzV-Poincare_Disc_Animation.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：CSG、Smooth Blend 与距离布尔、轨道陷阱、迭代统计与分形材质
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。

**做法拆解**

### 当前代码阅读 单 Image pass。开头通过 POLY 选择 3-8 三角或 4-6 四边形平铺，本样本使用 POLY 0，即 N=3、Q=8。initDomain 根据多边形边数和每顶点相邻数计算相邻圆心距离、相邻圆半径和当前 polygon 半径。 核心是 transform(p, domInfo)。它在最多 24 次循环中做极角重复，找到当前边对应的反演圆；如果点落在反演圆内，就执行 p = pc*rSq/lSq + vert 的圆反演/Mobius 反射，并增加 count。反射结束后，函数返回当前局部 polygon 坐标和 CSG polygon 距离 gPoly。 主函数先做鼠标反演和整体旋转，把圆外点用 p /= dot(p,p) 折回圆盘。颜色按反射次数 count 调 IQ palette。随后在局部 polygon 中绘制顶点、边弧和沿边移动的矩形。弧线来自相邻圆心的距离场，运动物体沿弧的极角重复移动，并根据反射奇偶 flip 反向。 ### 教学拆解建议 - 补一张 Poincare disc 基域、反演圆、反射次数的示意图。 - 标注 POLY 参数当前可靠范围，避免把它误写成通用双曲平铺引擎。 - 和 kaleidoscope、folding space、circle inversion shader 组成几何变换专题。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色。难度 4，定位：进阶样本。 学习说明： 一个基于圆反演的 Po…

**独特亮点**

双曲平铺可以用“极角重复 + 圆反演”把任意点映射回基域。；反射次数 count 是天然的颜色/动画随机种子。；圆外区域可以通过反演折回圆盘，形成连续的外部装饰。；在基域绘制点、线、弧后再经反演映射，会自然复制到整个 Poincare disc。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#133 Tilings / 白底黑线的圆盘 tiling、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#784 Impossible Ring / 极简不可能环 raymarch shader、#1 Undulating Urchin / 彩色极坐标管束 shader

**边界与注意**

- 作者注释说明当前实现只可靠支持 3-8 与 4-6 两种组合。
- 弧线和移动矩形有若干 magic numbers，几何推导不完整。
- 抗锯齿主要靠经验 smoothing，不是严格解析覆盖率。

### #852 [SIG2014] - Total Noob / 极坐标入门 shader

- 原站：https://www.shadertoy.com/view/XdlSDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdlSDs-_SIG2014_-_Total_Noob.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_beginner_polar_hue_ring_quality）
- 技术标签：曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 像素先转换为以屏幕中心为原点、以高度为尺度的坐标，圆形在不同宽高比下保持圆形。 2. atan 给出像素绕中心的角度，length 给出到中心的半径；二维位置被拆成互不混淆的环向和径向参数。 3. 环向参数减去时间后循环进入 0 到 3 的三段区间，每段在线性插值 R-G、G-B 或 B-R。 4. 三段颜色都额外加上 0.25 灰底，因此最低通道也不是全黑，光束更明亮。 5. 径向坐标被重映射后，环半径误差=0 对应一条固定半径的圆，而不是画面中心。 6. 时间余弦经过 floor 量化为 0 到 10 的整数角向频率，使光环表面的明暗瓣数离散跳变。 7. 对环半径误差取绝对倒数，目标圆附近产生尖锐高亮；再乘环向颜色和角向振幅得到最终发光色环。 ### 关键算法 **1. 极坐标映射。** [1] 使用： \[ \theta=\operatorname{atan2}(p_x,p_y),\qquad r=0.75\|p\| \] 源码把 atan 参数写成 (x,y)，相对常见的 (y,x) 会旋转/翻转角度零点，但不改变其周期性。θ/(2π) 约落在 [-0.5,0.5]，而 r 只随离中心距离增长。后面颜色只读角度，亮度核心只读半径，因此两种变化可独立控制。 **2. 三段 RGB 环形插值。** [2] 令 x=mod(3*(θ/(2π)-t/3),3)。x∈[0,1) 时从红走向绿，[1,2) 从绿走向蓝，[2,3) 从蓝回到红；三段首尾连续。时间项乘 3 后恰好变成 -t 的相位移动，所以颜色沿圆周稳定旋转。 **3. 离散变化的角向瓣数。** [3] 为：…

**独特亮点**

atan + length 是做环形 UI、雷达、色相环的基本模板。；角度归一化后再 mod，可以做沿圆周循环的颜色带。；简单的 1/r 型衰减就能得到可用的光束感。；入门 shader 可以保留清晰变量名，便于教学和二次修改。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#163 Lens Flare Example / 可复用的程序化镜头光斑 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#926 Heart - 2D / 极简 2D 心形公式 shader

**边界与注意**

- 没有抗锯齿、物理光照或复杂形体。
- 视觉深度有限，更适合作为教程/入门案例。
- beamWidth 在目标圆半径处存在倒数奇点，亮度没有上限，稳定复用时需要最小分母或曝光限制。

### #226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...

- 原站：https://www.shadertoy.com/view/cdVXDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdVXDK-Plants_growing_from_nowhere.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。

**做法拆解**

### 当前代码阅读 单 Image pass。几何核心在 df：它对输入点进行多次坐标换轴，然后转到 log(r), atan, z/r 组成的 log-spherical / polar-like 空间。这里的 e、f 坐标再做周期重复，从而把平面条带卷成螺旋植物路径。 petalDcp 和 petal 构造单个花瓣截面，repRot 把二维坐标按角度重复，flower 生成旋转花瓣组。df 同时计算细茎 dd 和花瓣 ee，用 opSmoothUnion 与 min 合成，并用全局材质标记 m 区分红色花瓣和蓝白叶片。rm 最多 500 步 sphere tracing，命中后用差分法线和单个方向光着色。 ### 教学拆解建议 - 标签建议：log-polar domain、螺旋重复、花瓣 SDF、smooth union、材质标记、空间变换造型。 - 可在手册中画出局部花瓣如何被映射到对数极坐标螺旋。 - 应提示高步数和 repetition discontinuity，避免作为稳健生产植物系统引用。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：核心样本。 学习说明： 一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。 学习要点： - 这篇是 log-polar/log-spherica…

**独特亮点**

log(r) 加 atan 的坐标域适合做“向中心无限卷入”的植物/花纹。；花瓣可以先写在简单局部坐标里，再通过 repetition 映射到复杂路径。；用全局材质标记记录最近 primitive 类型，能在低代码量 shader 中完成双色着色。；远处混回 sky color 可以隐藏 raymarch 终止和重复域断裂。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#367 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader、#1 Undulating Urchin / 彩色极坐标管束 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

**边界与注意**

- 作者说明存在 domain repetition discontinuity，局部会有不连续。
- 500 步上限偏高，复杂视角可能成本明显。
- 材质和光照很简化，重点是形状映射而非植物真实结构。

### #163 Lens Flare Example / 可复用的程序化镜头光斑 shader

- 原站：https://www.shadertoy.com/view/4sX3Rs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sX3Rs-Lens_Flare_Example.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。

**做法拆解**

### 当前代码阅读 核心函数 lensflare(uv, pos) 以像素相对光源的位置为输入，先计算距离、角度和噪声，再生成多个沿光源轴线分布的 flare 分量。不同分量有不同半径、衰减、偏移和颜色通道权重，因此会出现大圆斑、小 ghost、星芒和横向拖尾。 mainImage 中光源位置可以由鼠标控制，也可以按时间自动移动。最终颜色经过暖色调乘法、噪声压暗和 cc 色彩校正，使 flare 不只是白色叠加，而有胶片感的亮部偏色。 ### 教学拆解建议 - 教学书中和 bloom、anamorphic flare、lens dirt、starburst 分层讲。 - 可拆出一页“screen-space light position -> ghosts along axis”的示意。 - 前端标签建议补 lens-flare、screen-space-postprocess、public-domain-template。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：参考样本。 学习说明： 一个可复用的程序化镜头光斑 shader。它根据光源屏幕位置生成多层 ghost、星芒和径向眩光，并加入噪声与色彩校正，适合学习如何在纯 fragment shader 中合成电影式强光镜头缺陷。 学习要点： - 输入只有屏幕空间光源位置和当前 uv，所有 flare 都是沿光源到画面中心轴线构造的经验分量。 - 主光斑、halo、streak、ghost 和小圆斑分别由不同距离函…

**独特亮点**

镜头 ghost 可以沿 uv；lightPos 的反方向多次取点并设置不同衰减。；角度函数、径向距离和噪声相乘，可以生成不规则星芒。；彩色通道用略不同的强度和位置叠加，可得到自然的色散感。；鼠标控制光源位置很适合做调参预览。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#852 [SIG2014] - Total Noob / 极坐标入门 shader、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

**边界与注意**

- 作者注释给出 Unlicense/public domain 取向，但复用时仍建议保留来源说明。
- 这是屏幕空间后期效果，不包含真实镜头光学模拟。
- 需要和场景亮部配合使用，孤立观看时只是 flare 样例。

### #622 Industrial Complex / 重复工业走廊 raymarch 场景

- 原站：https://www.shadertoy.com/view/MtdSWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtdSWS-Industrial_Complex.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、预计算缓存、昂贵查询复用与加速层、fBM、Ridged 与多频分形信号、火焰、等离子与燃烧密度场、模块化 SDF 场景、材质 ID 与镜头组织
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个重复工业走廊 raymarch 场景。它用周期 lattice 距离场组合墙板、栏杆、柱子和孔洞，再用 Menger 细节、三平面纹理 bump、边缘检测和暖色雾光塑造纵深。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理用于三平面采样和 bump。整体是沿相机路径前进的重复工业空间，FAR=50，WARM 和 SHOW_DETAILS 默认启用。 camPath(t) 用 sin/cos 在 x/y 上摆动，z 方向随时间前进。lattice(p) 是主体距离场：先用 mod(p, vec3(32,16,32)) 重复空间，再组合洞口、地板、墙板窗口、栏杆、立柱、圆柱和方柱孔洞等结构。Menger(q) 生成类似 Menger/Void Cube 的局部细节，并写入 objID/bObjID 供材质分支使用。 map(p) 对场景做整体偏移后调用 lattice，返回略缩放的距离。trace 最多 80 步。命中后，nr 估算法线并同时做边缘检测；cao、softShadow、envMap、blackbodyPalette 分别负责环境遮蔽、软阴影、环境反射和暖色雾光。 材质侧有两类 bump：tex3D 从 iChannel0 做三平面纹理采样，bumpFunction 根据地板 tile 或高频 Menger(p*4) 生成函数 bump。doBumpMap 把函数 bump 与边缘检测叠加，使墙面、地板和梁柱都带有雕刻感。 主函数里相机看向路径前方，灯光位置也取更远的路径点并翻转 x，形成“前方有暖光”的走廊氛围。命中后综合漫反射、高光、Fresnel、环境反射、边缘暗化和 warm haze，最后 sqrt gamma 输出。 ### 教学拆解建议 - 标签建议：industrial corridor、periodic lattice、Menger detail、…

**独特亮点**

大型走廊适合沿 z 方向周期重复，用相机路径制造持续飞行感。；函数 bump 和纹理 bump 可以叠加：前者给几何语义，后者给材质粗糙度。；边缘检测结果不仅能画线，也能参与暗化和 bump 强度，让硬表面更清晰。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#784 Impossible Ring / 极简不可能环 raymarch shader、#1 Undulating Urchin / 彩色极坐标管束 shader、#940 galaxy3 / 二维程序化旋涡星系、#133 Tilings / 白底黑线的圆盘 tiling

**边界与注意**

- 工业结构是抽象重复模型，不对应真实建筑布局。
- 视觉复杂度依赖大量经验 SDF 组合，局部结构含义需要读代码才能完全确认。

### #784 Impossible Ring / 极简不可能环 raymarch shader

- 原站：https://www.shadertoy.com/view/WslyzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/WslyzX-Impossible_Ring.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_impossible_ring_raymarch）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、预计算缓存、昂贵查询复用与加速层、Sphere Tracing、命中条件与法线估计、Shaping、阈值、Mask 与图层混合、Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简不可能环 raymarch shader。它把空间转成柱坐标后按角度重复 8 段，再用屏幕左右半边反向旋转制造视觉错觉，最终用基础 SDF 光照渲染成紫色分段环。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。scene(p) 先根据 gl_FragCoord.x 判断当前像素在屏幕左半还是右半，得到 flip，并让时间方向也随 flip 反转。随后把点绕 yz 平面旋转 45 度，再转成近似柱坐标：a.x=length(p.xz)、a.y=p.y、a.z=atan(p.x,p.z)。 a.z 被映射到 8 个重复段，a.x 向半径 1 附近偏移，a.xy=abs(a.xy)-.25 折叠出截面。距离场取圆角盒 sdBox(a, vec3(.2,.2,.4), r) 和二维圆角矩形 sdRect(a.xy, vec2(.15), r) 的最小值，形成分段环体。 trace 是基础 sphere tracing，最多 100 步；命中后做有限差分法线、简单 fake AO、wrap diffuse 和高光。未命中则输出紫色到白色的径向背景。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 记录左右 flip 反转对错觉的贡献。 - 对比不同分段数量和截面尺寸，整理成“环形重复构型”参数笔记。 - 本地动态预览确认运动方向和缩略图一致。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感…

**独特亮点**

柱坐标的角度分段 fract(angle/tau*N + time) 很适合做环形重复结构。；直接读取 gl_FragCoord.x 可以做左右屏幕差异化效果，适合视觉错觉和 split-screen demo。；圆角盒和圆角矩形取最小值，可以用很少代码得到带厚度的机械段。；极简 fake AO 可以通过沿法线外推再采样 scene(h+n*A) 得到。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#133 Tilings / 白底黑线的圆盘 tiling、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

**边界与注意**

- 几何错觉强依赖固定正交相机，换自由相机会暴露结构本身。
- 没有阴影、材质系统或多 pass，适合学习构型，不适合作为完整场景模板。
- 源码中未看到明确授权，复用前需要回查页面和作者信息；页面描述提到受 Matt Taylor 作品启发。

### #930 Fur Distance Field / SDF 表面毛发壳 shader

- 原站：https://www.shadertoy.com/view/XsfSR8
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfSR8-Fur_Distance_Field.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_radial_fur_density_deep）
- 技术标签：密度采样、吸收与前到后体积合成
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Fur Distance Field 是一个 SDF 表面毛发壳 shader。它先 raymarch 一个带三角扰动的球形距离场，再把命中点周围的径向空间解释成毛发层：球面纹理决定毛发密度，径向深度决定透明度衰减，密度差分提供毛发法线，最后沿射线 50 层 alpha 合成出毛绒体积。它的核心价值是把“表面距离场”和“体积毛发密度”连接起来。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一张噪声纹理作为毛发分布。核心分两段：先 raymarch 基础 SDF，命中后在毛发壳层中做 front-to-back 体积合成。 - GLSL 行数：195 - GLSL 字节数：4799 - 主要函数名：map, ray_marching, gradient, cartesianToSpherical, furDensity, furNormal, furShade, shading, ray_dir - 关键技术：deformed sphere SDF、spherical UV、fur shell density、density gradient normal、front-to-back alpha accumulation ### 基础 SDF map(p) 是一个变形球。它先对 p 做 y 偏移和 y 轴旋转，再计算 length(p) - r，并叠加三角函数扰动。这个扰动让球面不完全圆，后续毛发层也会跟着变形。 先有基础 SDF 是关键：毛发不是独立漂浮的体积，而是围绕这个距离场表面组织。 ### 球面 UV 和径向参数 cartesianToSpherical(pos) 把空间点转换成球面 uv，同时根据半径计算 t：当前位置在毛发层中的深度比例。uv 的 y 还会根据 t*t*elevation 做偏移，让毛发图案受球体形变/动画影响。 也就是说，同一张噪声纹理不是简单贴在屏幕上，而是贴在变形球的球面坐标中。 ### 毛发密度 furDensity(pos) 先用球面 uv 采样纹理，再用 smoothstep 把纹理值转成毛发…

**独特亮点**

毛发可以先做成 density shell，而不是逐根曲线。；SDF 的变形应同时影响表面和毛发密度，否则会脱节。；球面/柱面 UV 很适合给体积壳层提供稳定纹理。；密度差分是低成本毛发/烟雾/云层光照法线。；分层 alpha 合成比单次表面着色更能表现边缘蓬松感。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#1 Undulating Urchin / 彩色极坐标管束 shader、#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

**边界与注意**

- 这是毛发密度近似，不支持真实毛束、梳理方向和自阴影。
- 纹理决定毛发分布，资源替换会直接改变毛绒形态。
- 50 层体积合成有固定成本，复杂场景中需要优化。

### #959 Ring Twister / 完全 2D 的扭转环带 shader

- 原站：https://www.shadertoy.com/view/Xt23z3
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt23z3-Ring_Twister.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

**做法拆解**

### 当前代码阅读 单 Image pass。mainImage 把像素转为以屏幕中心为原点的坐标，再用 vec2(length(uv), atan(...)) 得到极坐标。半径方向减去 OUT_RADIUS 后，环带被当成沿角度展开的一条窄 strip。 NUM_FACES = 4 决定四个面。每个面用当前角度 angle = uvr.y + 2.0*iTime + sin(uvr.y)*sin(iTime)*pi 计算两个边界 x0/x1，再交给 slice。slice 根据局部参数 u 做青橙渐变、近似 lighting、边缘 smoothstep 和滚动 checker。alpha/clip 用平滑窗口裁掉区间外区域，主循环按 face alpha 混合到背景，从而获得“前后面覆盖”的错觉。 ### 教学拆解建议 - 标签建议：极坐标、伪 3D、twisted ring、slice alpha、checker、resolution-aware AA。 - 可与 torus SDF 对比，说明本条没有真实体积、法线和遮挡。 - 手册中应把“圆环展开成 strip”作为主要图解。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：核心样本。 学习说明： 一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。 学习要点： - 极坐标不只适合画圆，也可以…

**独特亮点**

极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。；伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。；aaSize = 2.0 / iResolution.y 让 smoothstep 抗锯齿随分辨率稳定。；棋盘纹理可直接基于局部 u 和滚动的 uv.y，不用额外纹理。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#1 Undulating Urchin / 彩色极坐标管束 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...

**边界与注意**

- 深度关系来自循环顺序和区间覆盖，不是真实几何相交。
- 只适合中心环形构图；要做复杂相机或遮挡需要换成 SDF/mesh 思路。
- NUM_FACES、半径和速度都是宏常量，交互参数化较弱。

### #37 Weird Truchet | New Keyboard / log-polar Truchet 图案练习

- 原站：https://www.shadertoy.com/view/4ccfRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、Truchet、六边形与结构化格网、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。

**做法拆解**

### 当前代码阅读 这是单 pass 纯程序 2D shader。pattern(vec2 p, float sc) 先把坐标按 tile 分格，用 hash21(id) 决定每格是否旋转 90 度、选择哪一种局部拼块，再用 box 和 length 拼出 Truchet 通道、短杠和小切口。函数返回两个距离：一个用于彩色实体，一个用于略外扩的黑色描边。 主函数把屏幕坐标先整体慢速旋转，再做 vec2(log(length(uv)), atan(...)) 的 log-polar 变换。这个变换把平面 tile 拉成向中心收束的螺旋隧道。外层循环叠四层不同 scale，每层沿 x 方向随时间偏移，用 fwidth 做抗锯齿，并用 hue 给不同深度层染色。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA、Truchet tile、log-polar、SDF 描边、图案语法、多层缩放。 - 教学中可把 pattern 与主函数坐标变换分成两个小节。 - 可与 tunnel shader、kaleidoscope、polar repeat 放在同一坐标变换谱系里。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。 学习要点： - p…

**独特亮点**

Truchet tile 不必只画弧线；用 SDF box/切口组合也能产生很强的图案语言。；log(length) 加 atan 可以把普通平铺图案变成螺旋隧道。；对描边和填充分别保留距离值，比直接画颜色更容易做清晰的卡通边界。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#914 Pretty Hip / 极简 2D 菱形方格动效、#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#784 Impossible Ring / 极简不可能环 raymarch shader、#464 A Spiral of Circles / 极简螺旋圆点动画 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 视觉重点是装饰性图案，没有物理光照、材质或空间结构。

### #266 Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡

- 原站：https://www.shadertoy.com/view/fdjfDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdjfDc-Jeweled_Vortex.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：复平面迭代、Mandelbrot 与 Julia 集、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个以复平面/极坐标幂变换为核心的 2D 数学漩涡。它用指数参数控制 zoom 和螺旋密度，结合 ceil 分段、三角调制和颜色映射，生成宝石点阵般的 vortex。

**做法拆解**

### 当前代码阅读 Image pass 加 Common。Common 只是字体工具：从字体 atlas 取字符，鼠标交互时显示数值。Image 主体把鼠标或时间转换成角度 t，再通过 n = sin(t) 或 1/sin(t) 得到指数，z = clamp(pow(500., n),...) 得到极端 zoom。屏幕坐标乘 zoom 后转极坐标，核心变量是 r = exp(log(length(u))/e)、sc=ceil(r-i) 和 vd=cos((sc*TAU+a)/n)。 螺旋结构来自“半径的幂变换 + 角度分段 + ceil 轮廓”。ts = cr+s/n*TAU 让 segment 随时间反向旋转，颜色由 vd 和 abs(sin(t)) 生成。亮度先用 sin(ts/2)*cos(ts) 形成两组螺旋，再用 pow(abs(sin((r-i)*PI)), abs(e)+5) 收窄边缘，并用 min(c, pow(length(u)/z, -1/n)) 做中心梯度。 ### 教学拆解建议 - 标签建议：极坐标、幂变换、ceil segmentation、数学漩涡、参数显示、字体 atlas。 - 手册中应把短公式展开成 t -> n/e/z -> polar -> ceil contour -> color 流程。 - 可与粒子 vortex 区分：本条没有粒子状态，全部是解析 2D 函数图案。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Shader 内应用、小游戏、GUI 与文字系统。难度 …

**独特亮点**

exp(log(r)/e) 比直接 pow(r,1/e) 更便于在极端指数下控制。；ceil(radius-angle) 可把连续螺旋切成有节奏的分段珠串。；鼠标控制核心指数，再用 Common 字体显示数值，很适合数学 shader 调参。；对极端 zoom 要用 clamp 限制上下界，避免 NaN/Inf 污染画面。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#1 Undulating Urchin / 彩色极坐标管束 shader、#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习

**边界与注意**

- 数学表达式高度压缩，视觉变化和变量含义不直观。
- 主要是 2D 函数图案，没有空间光照或真实粒子状态。
- 字体显示依赖外部 texture channel，缺失时交互数值不可见。

### #498 generative art deco 4 / 2D 迭代 art deco 图案 shader

- 原站：https://www.shadertoy.com/view/mds3DX
- 深读：[doc](../../../01-深读源文档/逐篇分析/mds3DX-generative_art_deco_4.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_source）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移色差叠加，得到类似玻璃花窗/装饰金属的放射状抽象图案。

**做法拆解**

### 当前代码阅读 getColorComponent 在局部重复坐标 modSt 里根据半径、角度和正弦形状生成单通道形状遮罩。主循环进行 10 次迭代，每次移动中心、采样可能的音频/纹理幅值，然后分别对 RGB 使用 center - st*CHROMATIC_ABBERATION、center、center + st*CHROMATIC_ABBERATION，制造色散边缘。每轮还缩放和旋转 st，让形状向中心堆叠成放射花形。 后半段用极坐标距离混合上下两套 color grading，并用 vignette 压暗外缘。这个 shader 的几何不来自 SDF raymarch，而是 2D 迭代形状遮罩和色差采样形成的装饰图案。 ### 教学拆解建议 - 教学书中单列 rights-restricted examples，只讲概念，不纳入可复用代码清单。 - 可补“2D mask 迭代如何制造伪景深/玻璃层叠”的图解。 - 前端标签建议补 restricted-source、educational-reference-only、2d-decorative-generative-art、chromatic-aberration-mask。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。 学习说明： 一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移…

**独特亮点**

对 RGB 三通道使用微小坐标偏移，是快速制造玻璃/镜头像差的办法。；迭代缩放旋转的 2D shape mask 能产生类似景深堆叠的中心结构。；以原始极径混合两套调色，可以让中心和边缘色彩分区更自然。；版权声明本身也应作为元数据保存，因为它决定后续使用边界。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#784 Impossible Ring / 极简不可能环 raymarch shader、#982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader

**边界与注意**

- 源码明确声明不能托管、展示、分发，不能用于商业或非商业项目，不能销售或 mint NFT；作者只允许作为教育材料链接 URL、注明归属并使用未修改截图。
- 未看到明确 AI 训练条款，但它仍不应进入可复用素材/代码池。
- 分类时应标记 受限源码 / educational reference only / 2D decorative generative art。

### #517 Galaxy of Universes / 极简的分形星系 shader

- 原站：https://www.shadertoy.com/view/MdXSzS
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdXSzS-Galaxy_of_Universes.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_galaxy_energy_accumulation）
- 技术标签：性能预算、压缩表达与 Demoscene、程序地形、LOD 与大尺度景观
- Pass/Input：pass buffer 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个极简的分形星系 shader：它沿屏幕伪深度模拟 90 层采样，在每层反复执行绝对值折叠和球面反演式公式，把空间拉成密集星尘，再用径向加速旋转、三通道能量累积和中心 smoothstep 亮核塑造旋涡星系。它适合学习短代码分形纹理如何被组织成可辨识宇宙景观。

**做法拆解**

### 当前代码阅读 Image pass 只有几十行，Buffer A 只是输出固定蓝色，并不承担主要视觉逻辑。虽然 metadata 里挂了 musicstream，当前 Image 源码没有读取音频通道。真正的画面来自 Image 中的分形能量累积。 每个像素先转成以屏幕中心为原点的 uv。旋转角 t 不只是 iTime，还包含 1.0 / (length(uv)+0.07) 这样的径向项，所以越靠近中心旋转越强，形成亮核附近的高速旋涡。注释里也说明它利用宽屏比例假装透视，而不是严格建立 3D 相机。 主循环走 90 层深度。每层把 s * vec3(uv,0) 作为采样点，乘上旋转矩阵，再加上固定偏移和随时间轻微摆动的 z 偏移。这里的 s 每层增加 .035，相当于沿一个伪深度方向连续取样，给 2D 屏幕图案加上体积层次。 每层内部执行 8 次 p = abs(p) / dot(p,p) - 0.659。这是典型的 abs fold + sphere inversion 风格公式：abs 把空间折到正象限，/ dot(p,p) 在靠近原点时强烈放大，常数偏移再把点推回新的区域。重复几次后，空间会被拉成大量细丝、碎点和亮斑，这就是星尘的来源。 v1/v2/v3 是三套能量累积通道。v1 和 v2 通过 dot(p,p) 叠加不同频率的径向正弦，分别影响绿色/蓝色星臂；v3 用 length(p.xy*10.) 累积更尖锐的星点和红色亮度。循环结束后，三者分别被不同半径的 smoothstep 衰减，最后再加上中心白光和颜色压缩。 ### 教学拆解 建议按五层阅读： 1. 先读 uv 和旋转角 t。中心附近旋…

**独特亮点**

反演分形公式可以在很少代码里产生大量星尘细节。；用 1 / (length(uv)+bias) 影响旋转时间，能制造中心附近更强的旋涡透视。；多个累积通道可以分别控制亮核、星臂和外侧星点颜色。；即便没有真实 ray direction，也能用分层 s 伪造体积感。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡、#555 rosace 3c / 短代码极坐标花结 shader、#1 Undulating Urchin / 彩色极坐标管束 shader、#784 Impossible Ring / 极简不可能环 raymarch shader

**边界与注意**

- 几乎没有物理天体结构，星系是分形密度和颜色调参的视觉结果。
- Buffer A 对最终画面帮助很小，可能只是历史遗留通道。
- 代码短而依赖经验参数，想做可控星系分类需要重新暴露核心参数。

### #741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

- 原站：https://www.shadertoy.com/view/WdtGWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/WdtGWf-Seigaiha_Mandala.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：运动模糊、重投影与时域屏幕效果、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Seigaiha Mandala 是一个纯程序 Seigaiha / mandala 极坐标纹样 shader。roundPattern 生成单个青海波鳞片，ring 和 dblRing 把鳞片排进极角扇区并做半格错位，autoRing 随半径增加外圈密度，mainImage 用多个时间偏移样本做显式 motion blur。它适合作为装饰纹样、极坐标分区和 premultiplied alpha 混合案例。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：172 - GLSL 字节数：5415 - 主要函数名：autoRing, dblRing, fullImage, mainImage, noise21, premulMix, ring, roundPattern - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/alvydasm/the-heart-of-reiki-1 | 0:4dfGRr | ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 3，定位：核心样本。 学习说明： …

**独特亮点**

roundPattern() 可把同心圆 triangle wave 和 soft mask 组合成青海波鳞片。；ring() / dblRing() 用极角分区和半格错位排布图案，适合 mandala、徽章和装饰布纹。；autoRing() 让外圈图案数量随半径增加，是做中心到外圈密度渐变的通用方法。；premulMix() 处理相邻环覆盖关系，比普通 alpha mix 更适合层叠纹样。；多个时间偏移样本可以直接做图案 motion blur，不需要额外 buffer。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#1 Undulating Urchin / 彩色极坐标管束 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#784 Impossible Ring / 极简不可能环 raymarch shader、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader

- 原站：https://www.shadertoy.com/view/Xlc3D2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xlc3D2-Circle_Polygon_Lens_Flare_.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：曝光、Tone Mapping、Gamma 与调色、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Circle & Polygon Lens Flare 是一个纯 screen-space 程序镜头光晕 shader。sun 生成主光源径向亮斑和角向 frill，circle 叠加 glow、ring、小亮点和多边形鬼影，regShape 生成正多边形光圈形状，主循环沿屏幕中心到光源的轴线放置 flare ghost。它适合学习无场景输入的 lens flare 构造，接入真实 3D 场景时还需要光源投影和遮挡检测。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：110 - GLSL 字节数：3678 - 主要函数名：circle, mainImage, regShape, rnd, sun - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/zongo-1/09-hitori-bocchi-1b?in=zongo-1/sets/serial-experiments-lain-bootleg | 0:4dfGRr | ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 2，定位：案例样本。 学习说明： Circle & Polygon Lens Flare 是一个纯 screen-space…

**独特亮点**

regShape() 用角度分区生成正多边形光圈，适合模拟多边形 aperture ghost。；Flare ghost 可以沿屏幕中心到光源位置的轴线排列，不需要 3D 场景输入。；将主光源 glow、ring、小亮点和 polygon ghost 分开，有助于单独调每层强度。；鼠标驱动光源位置便于调参；接入真实场景时应改为 3D 光源投影坐标。；该方法没有遮挡检测和 HDR 输入，工程化时需要额外 visibility mask。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#852 [SIG2014] - Total Noob / 极坐标入门 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#163 Lens Flare Example / 可复用的程序化镜头光斑 shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #926 Heart - 2D / 极简 2D 心形公式 shader

- 原站：https://www.shadertoy.com/view/XsfGRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGRn-Heart_-_2D.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 教程，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。

**做法拆解**

### 当前代码阅读 单 Image pass。背景 bcol 根据 y 坐标和离中心距离做暖色衰减。动画段用 mod(iTime, 1.5) 得到周期，再通过指数衰减的正弦项模拟心跳式缩放，且 x/y 方向缩放相反，让形状有弹性。 形状本身不是贴图，而是极坐标公式：先计算 a = atan(p.x, p.y) / pi、r = length(p) 和 h = abs(a)，再用有理多项式 d = (13h - 22h^2 + 10h^3)/(6 - 5h) 得到给定角度下的心形半径。smoothstep(d-r) 做边缘混合，内部颜色按 x、r 和靠近边缘程度调整。 ### 教学拆解建议 - 标签建议：2D 极坐标形状、heart formula、smoothstep AA、非均匀缩放、版权受限学习材料。 - 手册中应把 a/r/d 的关系画成“角度到目标半径”的图。 - 可与 SDF boolean 形状对比，说明公式轮廓适合特定图形，不一定适合通用组合。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。 学习说明： 一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。 学习要点： - 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少，但适用范围更偏特定形状。 - 这篇的关键是 a/r/d：角度决定目标半径，当前半径与目标半径的差决定是否在心形内部。 - …

**独特亮点**

规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。；心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。；背景和主体都用同一坐标系做轻微 shading，能让纯 2D 形状更有体积感。；公式类 shader 的文档应记录轮廓函数，而不是只描述最终形状。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader

**边界与注意**

- 原作声明有严格使用限制，只适合做本地学习和链接引用。
- 它是平面图形公式，不包含通用 SDF boolean 或复杂 UI icon 系统。
- 自动截图只能捕捉心跳周期中的一个相位。

### #940 galaxy3 / 二维程序化旋涡星系

- 原站：https://www.shadertoy.com/view/Xsl3zX
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xsl3zX-galaxy3.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_log_spiral_galaxy_keyboard_layers）
- 技术标签：fBM、Ridged 与多频分形信号、鼠标、键盘与交互状态
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。

**做法拆解**

### 当前代码阅读 单 Image pass。坐标先转极坐标，shear = 2.*log(rho) 形成对数螺旋扭曲。星系盘用 exp(-r*r) 控制密度，中心 bulge 也用指数衰减。phase = NB_ARMS*(ang-shear) 生成旋臂密度波，再用 ang = ang - COMPR*cos(phase) 压缩星臂。 noise 通过多层旋转纹理噪声产生气体/尘埃，且会按 spires 修正拉伸后的密度。键盘输入可切换显示层，星点大小还会根据分辨率调整。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。 学习要点： - 先把屏幕坐标转成 rho/ang 极坐标，再用 log(rho) 形成对数螺旋 shear；这是旋涡星系比普通圆形噪声更像真实星盘的关键。 - 旋臂不应只画成几条亮线，而应当作为密度波去压缩星点、尘埃和气体，让多个视觉层服从同一套螺旋结构。 - 中央 bulge、指数衰减星盘、旋臂密度和 dust noise 是四个独立层；学习时可以逐层关闭，观察每一层如何改变照片感。 - 尘埃噪声沿旋臂方向拉伸后，要用密度和导数关系修正亮度，否则会变成普通云雾而不是星系尘带。 - 这类 shader 的“旋转”常常是感知错觉，真正可控的是极坐标相位、密度波相位和时间扰动…

**独特亮点**

对数螺旋 log(rho) 是星系旋臂的核心坐标变换。；密度波压缩比直接画螺旋线更自然。；尘埃噪声应沿旋臂拉伸，并按变换导数修正亮度。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#622 Industrial Complex / 重复工业走廊 raymarch 场景、#1 Undulating Urchin / 彩色极坐标管束 shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...

**边界与注意**

- 作者也说明旋臂并不真实旋转，是视觉错觉。
- 是 2D 天体图像，不支持相机绕飞。
- 依赖纹理噪声和键盘切换层，批量截图只展示默认模式。

### #1 Undulating Urchin / 彩色极坐标管束 shader

- 原站：https://www.shadertoy.com/view/332XWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/332XWd-Undulating_Urchin.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。

**做法拆解**

### 当前代码阅读 核心 map(vec3 u, float v) 把 u.xy 转成极坐标：角度和半径成为管束排列的基础。循环中按半径层 y 进行量化，给每层加入随时间变化的角向偏移和 z 波，再用 max(length(p.xy), -p.z - z*A) 这类距离构造许多沿径向/螺旋排列的管状刺。 mainImage 从远处相机发射射线，用户鼠标控制视角；raymarch 命中后根据迭代距离、法线或局部参数着色。颜色宏 H(a) 用余弦相位生成彩虹 hue，配合强高光和阴影，让几何像发光的有机刺阵。它不是真实海胆模型，而是极坐标管束分形。 ### 教学拆解建议 - 教学书中和 Phyllotaxes、Biological Particles、Magic Particles 对照，整理 radial organic pattern。 - 可补“polar layer quantization”示意，说明半径层如何变成刺阵。 - 前端标签建议增加 polar-tubes、radial-organic、cosine-palette。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、坐标系统、时间驱动与调色。难度 3，定位：核心样本。 学习说明： 一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。 学习要点： - 这篇的建模入口是 u…

**独特亮点**

极坐标变换非常适合做放射状刺、花瓣、海胆和烟花结构。；半径层量化加角向旋转，可以制造螺旋排列而不需要实例数组。；余弦调色宏适合给周期结构快速生成连续彩虹色。；鼠标视角对高密度径向图案很有价值，可以检查中心和边缘结构。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#959 Ring Twister / 完全 2D 的扭转环带 shader

**边界与注意**

- 作品是抽象有机形态，不是生物学准确的海胆。
- 高饱和颜色和密集高光容易在截图中压缩细节。
- 几何控制来自少数宏和硬编码参数，局部编辑能力有限。

### #464 A Spiral of Circles / 极简螺旋圆点动画 shader

- 原站：https://www.shadertoy.com/view/Md2yWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md2yWR-A_Spiral_of_Circles.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 教程，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简螺旋圆点动画 shader。它遍历 63 个圆，根据序号和时间计算旋转角、径向偏移和半径，用最小圆 SDF 画出螺旋点阵，并按局部 x 方向给圆边加橙蓝色差。

**做法拆解**

### 当前代码阅读 单 Image pass，代码短而直接。主函数把屏幕坐标放大到约 1000 像素尺度，然后遍历 iCircle=1..63。每个圆的归一化序号 circleN 与时间相加后取 t=fract(circleN+iTime*.2)，控制圆点在生命周期内从外到内或从内到外变化。 圆心位置由两个参数决定：offset=-180-330*t 给出沿局部 x 方向的距离，angle=fract(iCircle/16 + iTime*.01 + circleN/8) 给出旋转角。把当前像素 p 旋转到该圆的局部坐标后平移 -offset，再计算 length(p2)-radius。radius 使用 mix(50,0, 1 - saturate(1.2*(1-abs(2*t-1))))，让圆在生命周期中间变大、两端缩小。 循环中保留所有圆的最小 SDF，同时记录命中最近圆的 dirX=p2.x/radius。颜色方面，背景是深色 colorA，圆是白色 colorB；边缘附近根据 dirX 混入橙色或蓝色，形成类似横向 chromatic aberration 的色边。 ### 教学拆解建议 - 标签建议：2D SDF animation、spiral circles、phase offset、chromatic edge、minimal GIF style。 - 手册中建议展示 index -> phase -> offset/angle/radius 三个时间函数。 - 可和 KITTIES 对比：两者都是 2D 阵列/动画，本条极简几何，KITTIES 是参数化角色。 ### 学习拆解与改写 主学习章…

**独特亮点**

多圆点图案可用单循环取 min SDF，不需要数组或纹理。；fract(indexOffset + time) 很适合做每个元素错相生命周期。；记录最近 primitive 的局部坐标，可用于边缘色差或方向性着色。；极简 GIF 复刻通常重在时间函数和排序，不需要复杂渲染。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#784 Impossible Ring / 极简不可能环 raymarch shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader

**边界与注意**

- 圆数量固定，分辨率和缩放参数硬编码。
- 只是 2D SDF 动画，没有物理粒子或轨迹缓存。
- 参考 GIF 风格明显，复用时应视为学习时间/构图技巧。

### #629 Overly satisfying / 极坐标同心弧动画 shader

- 原站：https://www.shadertoy.com/view/Mts3zM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mts3zM-Overly_satisfying.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。

**做法拆解**

### 当前代码阅读 源码说明基础 gif 效果本身大约十行，额外部分主要展示作者称为 triangle noise 的纹理扰动。主函数把屏幕坐标转极坐标，lp 决定半径，id=floor(lp*NUM+.5)/NUM 量化到 20 个环。每个环按 id*11 旋转偏移，再用 sin(plr.x*pi*NUM) 画同心圆，用 enp = angle + sin(time+id*5.5)*1.52 - 1.5 切成随时间开合的短弧。 triangleNoise 用 tri/fract 构造廉价三角噪声，多层旋转叠加后调制弧线亮度。颜色来自 sin(PALETTE+id*5+time)，因此不同半径自然分出彩色相位。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA、极坐标、同心环、角度窗口、triangle noise、HUD 动效、正弦调色板。 - 教学中应把“半径量化”和“角度裁切”拆开讲。 - 可与 kaleidoscope、radial waveform、loading spinner、polar tunnel 放在同一图案章节。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：核心样本。 学习说明： 一个极坐标同心弧动画 shader。它把半径量化成环，用角度窗口切出随时间旋转开合的短弧，再用廉价 triangle noise 和正弦调色板增加发光纹理，形成黑底上很“顺滑”的圆环 UI 动画。 学习要点： - 极坐标是这篇的骨架…

**独特亮点**

用半径量化 floor(length*p) 可以快速生成同心环层。；每个环用不同旋转/相位，静态公式也能产生复杂机械感。；tri(fract()) 多层叠加是比完整噪声更便宜的亮度扰动。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#464 A Spiral of Circles / 极简螺旋圆点动画 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 主要是 2D 动态图案，没有场景空间、材质或真实光照。

### #39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

- 原站：https://www.shadertoy.com/view/4ctcRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ctcRl-Segmented_spiral_whirlpool.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元与距离函数语义、距离场重复、格元实例化与局部坐标、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。map 先把 u.xy 转为极坐标：角度和半径组成新的平面坐标；随后用循环分段 y 行、对角度 x 做 2*pi 重复，并用 sdRoundBox 生成每个发光段的圆角盒距离。 mainImage 用相机射线做短 raymarch，命中后根据步进距离、法线近似和距离场值调色。核心技巧是“极坐标展开 + 行列分段”：普通网格在极坐标下变成旋涡。 ### 教学拆解建议 - 标签建议：极坐标重复、螺旋网格、圆角盒 SDF、发光积分、短代码结构、whirlpool。 - 可补一张从 Cartesian grid 到 polar spiral 的映射图。 - 如果后续做练习，可让读者替换 sdRoundBox 为圆柱、线段或文字块观察变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计。难度 2，定位：案例样本。 学习说明： 一个短小的极坐标分段 SDF 漩涡。它把空间坐标映射为角度/半径，再沿角度和半径重复圆角盒，raymarch 后得到发光点阵般的螺旋 whirlpool。 学习要点： - 极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂；这里的视觉主体先来自坐标设计，再来自圆角盒 primitive。 - round 分段比 mod 更容易做居中重复块，适合沿半径和角度把连续空间切成灯珠段。 - 小体块用 sdRoundBox 能自然形成发光牌/灯珠效果，但真正的空间感来自径向密度和角向重复。 - 主…

**独特亮点**

极坐标变换适合把线性重复图案弯成漩涡、隧道或旋臂。；round 分段比 mod 更容易做居中重复块。；小体块用 sdRoundBox 能自然形成发光牌/灯珠效果。；这类 shader 可以先拆成 polar transform -> repetition -> primitive 三步讲解。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#517 Galaxy of Universes / 极简的分形星系 shader、#1 Undulating Urchin / 彩色极坐标管束 shader、#367 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader

**边界与注意**

- 结构主要是规则重复，长时间观看会暴露周期性。
- 几何和调色耦合在短代码里，改色时容易影响明暗层次。
- 无外部资源和交互，视觉变化主要依赖时间驱动。

### #473 tiles, interesting patterns / 短小的旋转 tile pattern shader

- 原站：https://www.shadertoy.com/view/mdBSRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/mdBSRt-tiles_interesting_patterns.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的旋转 tile pattern shader。它用 fract 得到 tile 内距离、floor 得到 tile id，再按 tile id 的径向距离驱动相位，让每个方块在边缘/中心填充之间切换，形成旋转嵌套方块图案。

**做法拆解**

### 当前代码阅读 单 Image pass，只有 29 行。主函数先按 iResolution.x 归一化 uv，并减去中心，随后用 rot=radians(-30-iTime) 构造旋转矩阵，让整张 tile field 缓慢旋转。scaled_uv=20*uv 后，tile=fract(scaled_uv) 表示当前 tile 内坐标，floor(scaled_uv) 表示 tile id。 tile_dist 是当前像素到 tile 边界的最近距离：min(tile.x,1-tile.x,tile.y,1-tile.y)。square_dist=length(floor(scaled_uv)) 用 tile id 到原点的距离给每个方块一个径向相位。 edge=sin(iTime - square_dist*20) 生成由中心向外传播的相位。随后一行 edge = mod(edge * edge, edge / edge) 利用 edge/edge 约等于 1 的性质保留一个折叠后的边缘值。value=mix(tile_dist,1-tile_dist, step(1,edge)) 在 tile 边缘距离与中心距离之间切换，再用 smoothstep(edge-.05, edge, .95*value) 变成黑白/灰阶块。 最后加上 square_dist*.1 做径向亮度变化，并以不同指数输出 RGB，得到蓝灰色调。 ### 教学拆解建议 - 补一张教学示意图，拆成 uv、fract、floor、square_dist 四个中间结果。 - 给出一个稳定版改写，替换掉 edge/edge，用于教学手册里的…

**独特亮点**

fract 和 floor 同时使用，可分别获得 tile 内形状和 tile 级相位。；用 tile id 到中心的距离驱动 sin，相位会形成径向传播。；对 RGB 使用不同指数，是简单灰阶图案转蓝灰调色的办法。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#879 Circle & Polygon Lens Flare / 纯 screen-space 程序镜头光晕 shader、#555 rosace 3c / 短代码极坐标花结 shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#784 Impossible Ring / 极简不可能环 raymarch shader

**边界与注意**

- 源码作者也说明数学可能比需要的复杂；这一版更像视觉实验。
- edge/edge 在 edge 接近 0 时数值不稳，依赖 GPU 容忍。
- 没有抗锯齿控制，高频方块在缩放时可能闪烁。

### #555 rosace 3c / 短代码极坐标花结 shader

- 原站：https://www.shadertoy.com/view/Ms3SzB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms3SzB-rosace_3c.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、性能预算、压缩表达与 Demoscene、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

**做法拆解**

### 当前代码阅读 这是短代码 rosace/ribbon 变体。主函数把屏幕按 ceil(U) 分成小格，局部坐标转为极坐标 a 和 r。每个格子的 K.x/K.y 决定角度倍频，也就是闭合回路的翼数/绕数。循环 7 次把 a += 6.28，相当于沿多个 turn 检查同一条 ribbon。 亮度 v 由 (1+.8*cos(A))/1.8 做深度阴影，再乘 smoothstep(... abs(r-.2*sin(A)-.5)) 作为抗锯齿带状距离。结果是由极坐标公式直接画出的伪 3D 绳结/花结矩阵。 ### 教学拆解建议 - 教学书中与其他 polar/parametric/ribbon shader 合并，讲公式图案和伪 3D 阴影。 - 可补 K.x/K.y 对闭合花结的影响表。 - 前端标签建议补 polar-ribbon、rosace-pattern、formula-family-grid、short-code-2d。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。 学习说明： 一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。 学习要点： - 这篇是极坐标公式族展示，不是 3D 管线绳结；所有花结都在 2D 局部格子里用 r 与目标半径曲线比较画出来。 - ceil(U) 得到格子索引 K，fract(U) 回到格…

**独特亮点**

ceil(U) 分格后把格子索引当参数，可以一屏展示大量公式变体。；K.x/K.y*a 是生成不同闭合花结/绕数的紧凑方式。；极坐标 ribbon 只需比较半径和 sin(angle) 的距离。；短代码 demo 适合做公式族可视化。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#517 Galaxy of Universes / 极简的分形星系 shader、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#784 Impossible Ring / 极简不可能环 raymarch shader

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 2D 伪 3D ribbon，不是真正管线 raymarch。
- 分类时应标为 polar ribbon / rosace short-code。

### #965 Rainbow Laser Beam / 屏幕空间彩虹激光特效

- 原站：https://www.shadertoy.com/view/XtBXW3
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtBXW3-Rainbow_Laser_Beam.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、距离倒数、Glow 与二维发光轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再在右侧添加径向闪烁的发射口。

**做法拆解**

### 当前代码阅读 单 Image pass。Strand 生成一条彩色正弦曲线：根据 fragCoord.x*hscale + iTime*timescale + hoffset 算中心 y，curve=1-abs(fragCoord.y-center) 转成中心线亮度，再用 glow=0.06*iResolution.y 给线条加外发光。主函数调用 6 次 Strand，每条颜色、水平频率、垂直幅度和速度略不同，并且 hoffset 都被 sin(iTime)*30 共同调制，让光束整体扭动。 Muzzle 在屏幕右侧生成发射口。它以右边缘附近为中心计算极角 theta，用 sin(theta*20+floor(iTime*20)*-35) 改变放射长度，再用不同频率的 sin/cos 给 RGB 三通道做闪烁。最终颜色是多条 strand 加上 clamp 后的 muzzle。 ### 教学拆解建议 - 标签建议：laser beam、screen-space VFX、sine strand、glow、muzzle flare、rainbow。 - 手册中应把 strand 和 muzzle 分成两张小图讲：曲线发光 + 端点发射口。 - 可与体积光束区分：本条是 2D 特效，适合 HUD/技能效果原型。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 1，定位：案例样本。 学习说明： 一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再…

**独特亮点**

用 1-abs(y-center) 可以快速把曲线中心线变成亮度场。；每条光带改变频率/速度/幅度，叠加后会比单条正弦丰富很多。；发射口用极角调制长度和颜色，成本低但动态强。；glow 尺度绑定 iResolution.y，不同分辨率下线宽相对稳定。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#914 Pretty Hip / 极简 2D 菱形方格动效、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#741 Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh...、#1 Undulating Urchin / 彩色极坐标管束 shader

**边界与注意**

- 光束完全是 2D 屏幕空间，没有遮挡、深度或真实体积散射。
- 亮度直接累加，局部容易过曝。
- floor(iTime*20) 会带来刻意的跳帧闪烁，平滑动画需求下要调整。

### #982 wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader

- 原站：https://www.shadertoy.com/view/XtSBDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtSBDK-wave_greek_frieze_5_animated_.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_polar_frieze_spiral_shortcode_deep）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极坐标螺旋饰带 shader。它先把屏幕坐标转成角度和半径，再用 U.y -= U.x 把径向重复扭成大螺旋；随后沿螺旋方向切 cell，在每个 cell 内用随距离衰减的旋转投影生成小涡旋，最后用 smoothstep 和 fwidth 输出黑白抗锯齿纹样。代码短，但很好地展示了坐标重映射如何把简单重复变成复杂装饰图案。 在学习地图里，它适合作为“坐标空间比形状函数更重要”的例子：真正的图案复杂度不来自很多 primitive，而来自一步步改变坐标的含义。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，主体只有几十行，后面保留了多个 golfed 版本。当前展开版最容易读。l(a) = 2.6*a*a 是螺旋 arc-length 的近似，用来把极坐标角度和半径转换成沿螺旋方向的参数。 主函数先做屏幕归一化： 然后转成极坐标： U.x 是归一化角度，U.y 是半径。接着 U.y -= U.x 把半径和角度耦合，形成螺旋带坐标。这个操作可以理解为：原本同心圆的径向层，被角度偏移后变成绕中心旋转的螺旋层。 U.x = l(ceil(U.y)+U.x) - iTime 用当前螺旋层编号和角度估计沿螺旋的长度，并随时间平移。随后： 生成大螺旋带之间的黑白间隔。fract(U.y) 提供重复条带，pow(...,10.) 让条带边缘更硬。 V = ceil(U); U = fract(U)-.5; 把螺旋坐标切成 cell：V 是 cell id，U 是 cell 内局部坐标。小涡旋来自这一段： 它没有显式构造旋转矩阵，而是用 dot(U, cos(...)) 只计算旋转后需要的一维分量。旋转量随时间、cell id 和到 cell 中心距离变化，中心转得更明显，边缘转得少，于是每个 cell 内形成类似小漩涡的弯曲黑白边界。fwidth 负责抗锯齿。 ### 教学拆解 建议按五步读： 1. 先读屏幕到极坐标的转换。确认 atan 和 length 分别提供角度和半径。 2. 再读 U.y -= U.x。这是把圆环重复变成螺旋重复的关键。 3. 再读 l(ceil(U.y)+U.x)。它近似沿螺旋方向的长度，并让动画沿纹带流动。 4. 再读 fract(U)-.5。大螺…

**独特亮点**

极坐标里的半径减角度可以快速生成螺旋重复。；ceil / fract 可以把任意连续参数空间切成 cell，再在 cell 内做局部图案。；dot(U, cos(angle + vec2(...))) 可作为短代码旋转投影技巧。；fwidth 对黑白硬边图案很重要，尤其是全屏高频纹样。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#784 Impossible Ring / 极简不可能环 raymarch shader、#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#219 Straight Flagstone Tiles / 非对称矩形石板 tiling shader、#498 generative art deco 4 / 2D 迭代 art deco 图案 shader

**边界与注意**

- 源码未看到明确许可声明，复用时需要做授权过滤。
- 这是短代码图案，不包含完整图案编辑参数或可控设计系统。
- 视觉只有黑白值，没有材质、光照或深度信息。

### #56 Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader

- 原站：https://www.shadertoy.com/view/4dGGzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dGGzc-Flower_of_life_RGB.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_rgb_flower_pattern_deep）
- 技术标签：音频纹理、频谱分析与音画映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader。它把屏幕坐标旋转并转换为 cube hex 坐标，在多个周期 cell 中计算 hex 距离和中心距离的混合值，再送入正弦波形成花形/晶格纹样；RGB 三个通道用轻微不同的时间采样生成色差式彩边。画面像 Flower of Life、曼陀罗和光谱干涉的混合。 在学习地图里，它适合作为“hex 坐标如何塑造二维图案”的入门案例，尤其适合和普通 square grid、polar coordinate 图案对比。

**做法拆解**

### 当前代码阅读 rotate 是标准二维旋转。coordToHex(coord, scale, angle) 先旋转输入坐标，再把笛卡尔坐标转换为 cube hex 坐标 (q,r,-q-r)。这种坐标满足三个分量相加为 0，适合处理六边形格和三方向对称。 hexToCell(hex, m) 使用 fract(hex/m)*2.0-1.0 把 hex 空间按周期折回到 -1..1 的局部 cell。absMax 取三个 hex 分量绝对值的最大值，类似 hex 格中的 Chebyshev 距离。hexToFloat(hex, amt) 在两种度量之间插值： - absMax(hex) 更像六边形/菱形边界。 - 1.0 - length(hex)/sqrt(3.0) 更像从中心向外的圆形衰减。 amt 随时间变化，因此图案会在不同几何感之间呼吸。 主图案在 calc(tx,time) 中生成。它先计算旋转角： 再用 gridSize * nsin(time * 0.1) 控制 hex 网格尺度。len = 1.0 - length(tx)*nsin(time) 把到中心的距离引入波相位，让中心和外围有不同节奏。 循环三次： 每次取不同 offset 和不同 cell 周期 1.0 + float(i)，把多个 hex 周期叠加。核心强度是： 也就是说：hex 局部距离 -> 波形相位 -> 归一化正弦 -> 三层平均。最后 mainImage 对 RGB 三通道分别调用 calc(tx, time + i*displace)，再平方增强对比度： 这个微小的 displace=0.01 让三个通道在时间上略微错…

**独特亮点**

cube hex 坐标适合生成六边形、三角、花形和晶格类图案。；在不同距离度量之间插值，可以让图案在硬几何和柔和波纹之间变化。；RGB 通道轻微错时采样，是制造色差和光谱边缘的简单方法。；多个 cell 周期叠加能让短代码图案避免单调重复。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#473 tiles, interesting patterns / 短小的旋转 tile pattern shader、#914 Pretty Hip / 极简 2D 菱形方格动效、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#965 Rainbow Laser Beam / 屏幕空间彩虹激光特效

**边界与注意**

- 源码只有 (c) 2016 xoihazard，没有看到明确开放许可。
- 这是视觉图案，不是严格的 Flower of Life 几何构造教程。
- 色彩强烈且依赖 RGB 通道错位，复用到 UI 或低饱和场景需要重新调色。

### #367 Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader

- 原站：https://www.shadertoy.com/view/llVXRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/llVXRd-Geodesic_tiling.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：4 / 进阶，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_geodesic_sphere_tiling_quality）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、镜像、极坐标折叠与万花筒对称、Sphere Tracing、命中条件与法线估计、距离场重复、格元实例化与局部坐标、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是二十面体域折叠。initIcosahedron 建立折叠平面，pModIcosahedron/faceToSphere 把空间点映射到二十面体面片，再投影回球面。随后在每个面内做三角/六边形 tile，构造 Model，用 SDF raymarch 命中球面上的边线和面片。 map 先做模型旋转，再调用 geodesicModel。doLighting 负责漫反射、背光、菲涅尔和 glow。相机可自动转动，也保留鼠标控制宏。 ### 教学拆解建议 - 可补二十面体基本域、局部三角 tile、球面投影三阶段图。 - 把 pModIcosahedron() 与普通 mod() 重复空间放在同一知识页对照。 - 前端源码重点跳转 initIcosahedron()、geodesicTriPoints()、hexModel()。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度。难度 4，定位：进阶样本。 学习说明： 一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。 学习要点： - 球面图案不一定用经纬度 UV；二十面体对称域折叠能减少极点挤压，让 tile 在球面上更均匀。 - pModIcosahedron 类似球面版 mod：把任意方向折回一个二十面体基本面域，再在局部面片里处理图案…

**独特亮点**

球面图案不一定用经纬度 UV，二十面体折叠能显著减少极点畸变。；把铺砖算法放在局部面片，再投影到球面，适合护盾、星球分区、球形 UI。；Model 结构同时保存距离、颜色、glow，便于复杂 SDF 着色。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#226 Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass...、#784 Impossible Ring / 极简不可能环 raymarch shader、#1 Undulating Urchin / 彩色极坐标管束 shader、#39 Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡

**边界与注意**

- 算法概念门槛较高，学习时要把“二十面体折叠”和“局部 tile”分开看。
- 它强调网格美术效果，不是严格拓扑建模。
- 近距离观察时边线厚度和抗锯齿仍依赖 raymarch 参数。

### #910 [SH2014] Cellular / 简洁的 2D 细胞图案动画

- 原站：https://www.shadertoy.com/view/Xs2GDd
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs2GDd-_SH2014_Cellular.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 教程，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。

**做法拆解**

### 当前代码阅读 代码非常短。disk 用 smoothstep 画抗锯齿圆盘。主函数先把屏幕坐标做波浪和径向放大，再按 side = 0.5 分成网格。每个 cell 的整数坐标 i/j 和连续坐标 ii/jj 都参与动画相位。 每格先画一个红色底圆，半径随 sin(t+ii*jj) 变化；再计算 tt，通过 floor(tt)+smoothstep(...) 让角度按 PI/2 分段旋转，中间有停顿，于是蓝色子圆做离散转向运动；最后叠加一层黄色/红色脉冲并加全局 vignette。 ### 教学拆解建议 - 标签建议：2D 圆形 mask、网格动画、离散旋转、相位错开、程序细胞图案。 - 教学中要说明它是图案动画，不涉及流体、粒子或生物力学。 - 可作为 floor/fract/mod 网格切分章节的练习案例。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：教程样本。 学习说明： 一个简洁的 2D 细胞图案动画。shader 把屏幕切成格子，用多个抗锯齿圆盘表现细胞核/细胞质，并用分段旋转、半径正弦和径向变形做出群体运动。 学习要点： - 这篇是 2D 网格动画，不是生物模拟；细胞感来自圆盘层级、相位错开和离散转向。 - disk 是基础笔画：圆盘 mask 加 smoothstep 抗锯齿，足以构成细胞核和细胞质。 - floor/fract/mod 把屏幕切成 cell，同时保留整数 cell id 和局部坐标，是网格动画的基本套路。 - floor(tt) + smoothstep(.…

**独特亮点**

规则网格内的局部相位差能快速生成“群体但不完全同步”的动画。；floor + smoothstep 可以做带停顿的离散旋转，而不是连续匀速转动。；少量圆盘叠色就能表达细胞感，不需要复杂噪声。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#464 A Spiral of Circles / 极简螺旋圆点动画 shader、#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#622 Industrial Complex / 重复工业走廊 raymarch 场景、#784 Impossible Ring / 极简不可能环 raymarch shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 这是轻量 2D 图案，不应和真实生物模拟混淆。

### #914 Pretty Hip / 极简 2D 菱形方格动效

- 原站：https://www.shadertoy.com/view/XsBfRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsBfRW-Pretty_Hip.md)
- 学习位置：01 片元语言与二维构造 / 平铺、极坐标、对称与重复图案
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、Buffer 管线、反馈初始化与状态生命周期、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。

**做法拆解**

### 当前代码阅读 代码非常短。它把屏幕坐标按宽度归一化，绕中心旋转 45 度，再放大成 10x10 方格。fract(pos) 得到每个格子内坐标，dist 表示到最近格子边界的距离，squareDist 表示当前格子中心到整体中心的距离。 时间项 edge = fract((iTime - squareDist*0.5)*0.25)*2 让波从中心向外或从外向内推进。value = fract(dist*2.0) 形成方框线，再用 step 和 smoothstep 让不同距离的方框翻转明暗。最终在白色和浅蓝之间 mix，并把 alpha 设为 value 的一部分。 ### 教学拆解建议 - 标签建议：2D 网格、菱形图案、fract cell、中心相位、循环动效、UI 背景。 - 教学中可作为 fract/floor 网格章节的简短练习。 - 可与 Overly satisfying、Truchet、isoline 图案放在同一 2D pattern 路径。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 1，定位：案例样本。 学习说明： 一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。 学习要点： - 这是极简 2D 图案练习，核心在坐标变换和 cell 内距离，不需要噪声、光照或 3D。 - 正方形网格整体旋转 45 度后变成菱形阵列，能用很小改动获得更强设计感。 - fract(pos) …

**独特亮点**

fract 方格坐标加中心距离相位，能快速做可循环的网格波纹。；把正方形网格整体旋转 45 度，就能获得更强的图形设计感。；纯 2D 图案适合作为背景、mask、转场或视觉节拍素材。

**学习动作**

- 在源码中定位“平铺、极坐标、对称与重复图案”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#37 Weird Truchet / New Keyboard / log-polar Truchet 图案练习、#965 Rainbow Laser Beam / 屏幕空间彩虹激光特效、#784 Impossible Ring / 极简不可能环 raymarch shader、#622 Industrial Complex / 重复工业走廊 raymarch 场景

**边界与注意**

- 技术结构很单一，主要价值在图案构成和简洁性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
