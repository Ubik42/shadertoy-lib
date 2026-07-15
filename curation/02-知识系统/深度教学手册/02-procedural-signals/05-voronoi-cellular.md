# 2.5 Voronoi、Worley 与最近特征点搜索

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

## 学习定位

### 要掌握的概念

- Voronoi、Worley 与最近特征点搜索
- 学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

### 练习目标

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_cloud_runtime） | 一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度… | [doc](../../../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md) |
| #13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Wo… | [doc](../../../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| #583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。 | [doc](../../../01-深读源文档/逐篇分析/MslGD8-Voronoi_-_basic.md) |
| #824 Voronoise / Voronoi 与噪声之间的连续泛化函数 | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_voronoise_noise_family_quality） | 一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。 | [doc](../../../01-深读源文档/逐篇分析/Xd23Dh-Voronoise.md) |
| #9 STARRY NIGHT / 月光星空体积云 shader | 已深读，已有二次复查记录（reviewed_code_local_preview_issue_moonlit_cloud_atlas） | 一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。 | [doc](../../../01-深读源文档/逐篇分析/3dlfWs-STARRY_NIGHT.md) |
| #317 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit_voronoi_interior_distance_reference_quality） | 一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。 | [doc](../../../01-深读源文档/逐篇分析/ldl3W8-Voronoi_-_distances.md) |
| #192 Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数 | 已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_texture_notile_deep） | 一个用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。它对当前 UV 附近 3x3 cell 生成随机点和随机纹理偏移，按距离权重混合多次 textureGrad 采样，并通过对比度保持归一化减少平均采样带来的发灰问题。它… | [doc](../../../01-深读源文档/逐篇分析/4tsGzf-Texture_Repetition_I.md) |
| #265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_geodesic_voronoi_sphere） | 一个把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。它先在 Buffer A 生成三角网格 Voronoi 数据，再在 Image pass 中用二十面体折叠把局部图案铺到球面，最后通过 SDF 布尔/圆角运算塑造装… | [doc](../../../01-深读源文档/逐篇分析/fdGfW1-HardSurface_Sphere_2_.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：18 个。先读 #583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader、#301 Voronoi - smooth / smooth Voronoi 教学 shader、#504 Voronoi - metrics / 展示 Voronoi 距离度量影响的基础 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 密度场采样与体积积分：3 个。先读 #525 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#9 STARRY NIGHT / 月光星空体积云 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 2D SDF、曲线与覆盖率：2 个。先读 #131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#566 Industry / 纯程序 2D 工业场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 反馈纹理与状态生命周期：2 个。先读 #760 anime water splash FX / 动漫风格水花构造案例、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 网格、Voronoi 与重复图案：2 个。先读 #330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

本章学习目标：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

## 本章技术分布

- Shader 数量：34
- 难度范围：1-5
- 角色结构：核心 18，教程 9，参考 4，案例 2，封顶 1
- 预览能力：完整可预览 32，视觉可预览 2
- 整理质量：初次深读 34，二次复查 33，二次审计候选 22

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Value、Gradient、Perlin 与 Simplex Noise | 7 |
| 平铺、极坐标、对称与重复图案 | 5 |
| fBM、Ridged 与多频分形信号 | 5 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 4 |
| 云、烟、雾的多尺度密度场 | 4 |
| Buffer 管线、反馈初始化与状态生命周期 | 4 |
| Hash、伪随机与采样序列 | 3 |
| Shaping、阈值、Mask 与图层混合 | 3 |
| 波面、海洋、水滴与水面光学 | 2 |
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 曝光、Tone Mapping、Gamma 与调色 | 2 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（18）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 Value、Gradient、Perlin 与 Simplex Noise、fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | 1 | 教程 | 基础 Voronoi 只需当前 cell 周围 3x3 feature points。；返回距离和 cell ID，可以同时做边界/中心效果和随机配色。；让 feature po… |
| #301 Voronoi - smooth / smooth Voronoi 教学 shader | 1 | 教程 | Voronoi 的本质是“遍历邻域特征点并聚合距离”。；把 min 换成 smooth-min，可以改善边界连续性和 aliasing。；同一 smooth-min 权重可同时用… |
| #504 Voronoi - metrics / 展示 Voronoi 距离度量影响的基础 shader | 1 | 教程 | 改 Voronoi metric 可以得到完全不同的图案风格。；F2-F1 是画 cell 边界、裂缝、泡沫膜的常用信号。；feature point 动画可让 cell 有流动… |
| #824 Voronoise / Voronoi 与噪声之间的连续泛化函数 | 2 | 教程 | 遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。；u 控制点位 jitter，v 控制权重 sharpness，是很干净的噪声参数化方式。；鼠标… |
| #317 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 2 | 教程 | 普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。；特征点、边界、内部等距线可以从同一组距离数据分层着色。；这是高价值基础样本，适合进入“几何距离/程序… |
| #65 Snowy / 纯程序 2D 雪景 shader | 2 | 案例 | 用 Worley/cellular 的 cell center 作为“随机粒子点”，比手写粒子系统更适合静态片元 shader。；多层不同尺度和速度的点状噪声可以模拟景深、前后景… |

### 密度场采样与体积积分（3）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 云、烟、雾的多尺度密度场、Buffer 管线、反馈初始化与状态生命周期、Value、Gradient、Perlin 与 Simplex Noise。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #525 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader | 3 | 核心 | Worley 的 w.z；w.x、w.a；w.x 等距离差可以生成比普通最近点噪声更像“孔隙结构”的体积。；体积 shader 可以先用简单几何 mask 限制密度区域，避免全空… |
| #22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 5 | 参考 | 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。；cloud map、shape noise、detail noise 分层控制，比单一 … |
| #9 STARRY NIGHT / 月光星空体积云 shader | 5 | 参考 | 复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。；多 buffer shader 可以把交互相机状态写进固定像素，避免每个 p… |

### 2D SDF、曲线与覆盖率（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、Hash、伪随机与采样序列、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 3 | 教程 | 平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。… |
| #566 Industry / 纯程序 2D 工业场景 | 3 | 核心 | 复杂 2D 场景可以由许多小型 shape 函数组成，不一定需要贴图。；hash(floor(row)) 适合让每条机械层有稳定但不同的配置。；带阻尼振荡的 mechstep()… |

### 反馈纹理与状态生命周期（2）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 Buffer 管线、反馈初始化与状态生命周期、波面、海洋、水滴与水面光学、程序地形、LOD 与大尺度景观。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #760 anime water splash FX / 动漫风格水花构造案例 | 4 | 核心 | get_voronoi_texture() 把极坐标、双层 Voronoi 和环形噪声混在一起，适合做漫画水花的破碎白边。；get_rings() 用 length(p)、mod… |
| #712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 5 | 封顶 | 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。；Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度… |

### 网格、Voronoi 与重复图案（2）

合并读法：这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。 共享技术主要是 包围代理、分层查询与混合加速、差分凹凸、Triplanar 与无 UV 纹理投影、平铺、极坐标、对称与重复图案。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 4 | 核心 | 重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。；多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。；对高度平面 raymarch 只需要… |
| #265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader | 5 | 参考 | 多 pass 可以把复杂图案预计算成数据场，再在主 pass 中当作几何参数读取。；球面程序纹理如果怕经纬度拉伸，可以考虑多面体折叠/基本域镜像，而不是直接用 spherical… |

### 高度场求根与单值表面（2）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号、高度场步进、割线与单值表面求根。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #920 Rolling hills / 低机位草坡 raymarch 场景 | 4 | 核心 | 大地形和细草可以分两阶段：先找高度场交点，再局部进入细密草场。；对草这种高频结构，按距离增加模糊半径比硬采样更稳定。；电影黑边和强镜头光晕会显著增强简单地形的成片感。 |
| #612 Frozen Lake / 平面冰湖 shader | 4 | 核心 | 冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。；多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。；远山和云可以直接写在 sky fun… |

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 材质载荷、对象装配与复杂 Map 查询、厚度、背光与次表面散射近似、环境遮蔽、接触探针与步进派生轮廓。 本章目标仍然是：学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #51 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 4 | 核心 | Voronoi 最近点可以给对象 id，次近距离差可以给街道/边界。；随机楼高和楼层条纹足以让大量 box-like 建筑产生密度感。；对不连续高度场做局部 clamp，可以缓解… |
| #801 Echeveria II / 程序化多肉莲座花 | 4 | 核心 | 用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单… |

## 案例详解

### #22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现

- 原站：https://www.shadertoy.com/view/3sffzj
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_volumetric_cloud_runtime）
- 技术标签：云、烟、雾的多尺度密度场、Value、Gradient、Perlin 与 Simplex Noise、Buffer 管线、反馈初始化与状态生命周期、Diffuse、Specular、Rim 与经验补光、火焰、等离子与燃烧密度场
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7，texture 1；预览 完整可预览

**为什么读它**

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A/B/C + Image 的完整体积云管线。 Buffer A 在第一帧生成 Perlin-Worley / Worley 3D 噪声 atlas。atlas 是 6x6 个 34x34 tile，每个 tile 对应 32x32 的 z slice，外围有 halo cell 方便插值；R/G 两个通道存相邻 z 层，后续一次纹理读取即可做层间 mix。Buffer B 只在前几个像素保存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态。Buffer C 生成三团重叠圆形组成的 cloud map，控制云在哪里出现。 Image pass 读取三类数据做体积积分。clouds() 先用 cloud map 和高度 shaping 得到基础密度，再用 Buffer A 的 Perlin-Worley 主形状和 detail noise carve 掉空洞。mainRay() 在云 AABB 内做 32 步 primary raymarch，遇到密度后调用 lightRay() 沿太阳方向做 10 步采样，结合 Beer-Lambert、powder effect、双瓣 Henyey-Greenstein 和多重散射近似。为了减少低步数 banding，代码读取 blue noise texture，并把黄金比例偏移叠加到帧序列里。最后用 ACES Filmic tone mapping 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---…

**独特亮点**

没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。；cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。；Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。；primary ray 和 light ray 分开积分，是体积云光照的核心结构。；blue noise + golden ratio frame offset 能显著降低 banding。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#9 STARRY NIGHT / 月光星空体积云 shader、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。

### #13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...

- 原站：https://www.shadertoy.com/view/3dVXDc
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、fBM、Ridged 与多频分形信号、云、烟、雾的多尺度密度场
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

**做法拆解**

### 当前代码阅读 Common 是核心，包含 tileable 版本的 gradientNoise、worleyNoise、perlinfbm、worleyFbm 和 remap。tileable 的关键是对网格点和 neighbor id 使用 mod(..., freq)，让三维噪声在频率周期处闭合。 Buffer A 把 3D 噪声的一个切片写进 RGBA：r 是 Perlin-Worley，g/b/a 是三档 Worley FBM。鼠标 y 方向选择 128 层切片之一。Image pass 读取 Buffer A，把五种结果横向排列：第一列显示 r，中间三列显示 g/b/a，最后用 wfbm 重映射 perlinWorley 并加 coverage 阈值，模拟 GPU Pro / Horizon Zero Dawn 风格的体积云 shape texture。 ### 教学拆解建议 - 标签建议：体积云资产、tileable 3D noise、Perlin-Worley、Worley erosion、RGBA 打包、切片诊断。 - 手册中应画出 3D noise slice -> RGBA shape texture -> 预览列 -> 云体 raymarch 输入 的资产链路。 - 应与完整云渲染区分：本条只负责密度纹理，不负责散射、阴影和高度天气模型。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：参考…

**独特亮点**

3D 噪声要可平铺，哈希取样点必须按频率周期 mod。；体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。；诊断 shader 应直接并排展示中间通道，方便调参。；鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#9 STARRY NIGHT / 月光星空体积云 shader、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#65 Snowy / 纯程序 2D 雪景 shader

**边界与注意**

- 这里展示的是噪声切片，不包含真实体积 raymarch 和光照。
- Shadertoy 只有 2D buffer，不能直接替代生产管线中的 3D texture asset。
- 频率、coverage 和 remap 阈值固定，作为云系统还需要天气图、高度剖面和光照模型。

### #583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader

- 原站：https://www.shadertoy.com/view/MslGD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/MslGD8-Voronoi_-_basic.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：1 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。hash(vec2) 把 cell ID 映射成二维随机点。voronoi 对当前坐标 x 取 floor/fract，遍历 3x3 邻域，计算每个 feature point 到当前点的平方距离。feature point 不是静态 o，而是 0.5+0.5*sin(iTime+TAU*o)，所以点会在 cell 内周期运动。 函数返回两个值：最近距离 sqrt(m.x) 和 cell id 的简单编码 m.y+m.z。主函数用 (14+6*sin(.2*time))*p 控制整体频率，再用 cell id 走 cosine palette。颜色乘 1-.4*d^2 做中心到边界的衰减，并在 c.x<.09 附近减色，画出 feature point 黑点。 ### 教学拆解建议 - 标签建议：基础 Voronoi、F1 distance、3x3 邻域、animated feature points、cell palette。 - 手册中应画出 floor/fract -> neighbor feature -> nearest distance。 - 可与 Smooth Voronoi Contours 区分：本条只讲最近点，不讲连续场和等值线。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 1，定位：教程样本。 学习说明： 一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature poi…

**独特亮点**

基础 Voronoi 只需当前 cell 周围 3x3 feature points。；返回距离和 cell ID，可以同时做边界/中心效果和随机配色。；让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。；用距离直接调暗 cell 边缘，是最便宜的体积感处理。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#301 Voronoi - smooth / smooth Voronoi 教学 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#760 anime water splash FX / 动漫风格水花构造案例、#91 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

**边界与注意**

- 只计算最近点距离，没有第二近距离，所以不能直接画准确 cell border。
- cell id 用 o.x+o.y 编码，可能有颜色碰撞。
- 作为基础教程很清晰，但复杂纹理需要增加 F2、边界距离或多层噪声。

### #824 Voronoise / Voronoi 与噪声之间的连续泛化函数

- 原站：https://www.shadertoy.com/view/Xd23Dh
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd23Dh-Voronoise.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_voronoise_noise_family_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。

**做法拆解**

### 当前代码阅读 单 Image pass，是 IQ 对 cell noise、Perlin noise、Voronoi 的泛化演示。hash3 给每个网格点生成二维偏移和一个随机值。voronoise(p,u,v) 会遍历当前格子周围 5x5 邻域，计算 jittered feature point 到采样点的距离，并用一个随 v 变化的幂权重 k 做加权平均。 参数 u 控制 feature point 在格子内的偏移量，从规则格到强随机；参数 v 控制权重尖锐程度，从接近 cell/Voronoi 到更平滑的噪声。mainImage 默认让两个参数随时间变化，鼠标按下时可手动控制。 ### 教学拆解建议 - 可补“cellnoise / perlin-like / voronoi / voronoise”四象限图。 - 许可证为 MIT，复用说明里保留版权声明。 - 与 Voronoi - distances 和 Perspex Web Lattice 做概念对照。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 2，定位：教程样本。 学习说明： 一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。 学习要点： - Voronoise 不是只取最近 feature point，而是对邻域 feature p…

**独特亮点**

遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。；u 控制点位 jitter，v 控制权重 sharpness，是很干净的噪声参数化方式。；鼠标映射参数空间适合做程序纹理教学/调参界面。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#192 Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数、#146 Digital Brain / Voronoi 科技网络纹理、#566 Industry / 纯程序 2D 工业场景、#583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader

**边界与注意**

- 这是基础噪声函数演示，没有场景或材质语义。
- 5x5 邻域比简单 value noise 或 classic Voronoi 更贵。
- 输出是单通道灰度，实际美术使用还需要调色、域扭曲或分层。

### #9 STARRY NIGHT / 月光星空体积云 shader

- 原站：https://www.shadertoy.com/view/3dlfWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/3dlfWs-STARRY_NIGHT.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_moonlit_cloud_atlas）
- 技术标签：光学深度、大气散射与行星天空、Value、Gradient、Perlin 与 Simplex Noise、云、烟、雾的多尺度密度场、Buffer 管线、反馈初始化与状态生命周期、星空、星云、行星与弯曲射线路径
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。

**做法拆解**

### 当前代码阅读 三 pass：Common 放常量和 saturate/remap，Buffer A 存交互相机状态，Buffer B 生成噪声 atlas，Image 做最终星空和体积云。 Buffer A 把鼠标方向、相机位置、分辨率变化和鼠标按下状态写进前几个像素。没有鼠标输入时使用默认方向 (0.1, 0.07)，让 Image pass 可以从 feedback buffer 恢复视角。 Buffer B 是关键预计算。它在首帧生成一个 6x6 tile 的 3D 纹理 atlas，每个 tile 约 32x32，并带 1 像素 halo。红绿通道保存相邻层级的 Perlin-Worley 噪声，蓝通道保存云图，alpha 通道保存月面纹理。之后帧从 iChannel1 读取旧数据；如果分辨率变化，则只更新云图和月面相关内容。 Image pass 先从 Buffer A 取相机方向，再计算月亮方向。星空由 getStars 构造：它按纬度层分配随机星点，用 getGlow 做闪烁和软光。天空背景在月亮方向附近叠加蓝色 haze；当射线击中月亮球面时，getMoon 从 atlas alpha 采样月面斑驳纹理。 云层是盒体体积。getCloudMap 从 atlas 蓝通道控制大尺度分布，getPerlinWorleyNoise 从红绿通道取 3D 噪声并插值。clouds 先按云层高度和 AABB 过滤，再用云图、形状噪声、细节噪声逐步削减密度。 最终渲染用 mainRay 沿相机射线采样 64 步体积，lightRay 朝月亮方向采样 10 步估计透射。散射项使用 Henyey-Greenst…

**独特亮点**

复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。；多 buffer shader 可以把交互相机状态写进固定像素，避免每个 pass 重算状态。；月光云层适合用低分辨率云图控制覆盖，再用 Perlin-Worley 和细节噪声雕刻边界。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 本地预览黑屏，当前样本不能作为视觉质量证明。
- 依赖 self-feedback 和 atlas 首帧初始化，本地 renderer 若 pass 顺序或通道绑定不完全兼容，会直接影响最终画面。

### #317 Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader

- 原站：https://www.shadertoy.com/view/ldl3W8
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldl3W8-Voronoi_-_distances.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit_voronoi_interior_distance_reference_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。

**做法拆解**

### 当前代码阅读 单 Image pass，MIT 许可证。voronoi 不是只求最近点距离，而是两阶段。第一阶段在 3x3 邻域找最近特征点 mr。第二阶段再扫描邻域，对每个其他特征点构造两点中垂线，并计算当前点到 cell 边界的正确 interior distance。 mainImage 用 c.x 画内部等距线和边界，用 c.yz 画特征点。ANIMATE 会让随机点随时间在格子内移动，所以边界会活起来。 ### 教学拆解建议 - 可把两遍 Voronoi 算法整理成独立技术页。 - 与 Perspex Web Lattice 做“数学可视化 -> height map 材质化”的对照。 - 许可证为 MIT，复用说明里应保留版权声明。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。 学习说明： 一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。 学习要点： - 这篇是 Voronoi 距离数学参考，不只是蜂窝图案；它讲清最近点距离和 cell 边界距离的区别。 - 第一遍 3x3 扫描只负责找到最近 feature point，确定当前像素属于哪个 cell。 - 第二遍围绕最近 cell 扫邻居点，用最近点和邻点的中垂线计算真正的 interior border distance。 - 特征点、黄色边界和灰色内部等距线都…

**独特亮点**

普通 Worley 最近点距离不等于 cell 边界距离，做边线要二次扫描。；特征点、边界、内部等距线可以从同一组距离数据分层着色。；这是高价值基础样本，适合进入“几何距离/程序纹理”知识库。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#192 Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数、#616 Spherical voronoi / 球面 Voronoi 分布算法可视化、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...

**边界与注意**

- 只展示 2D Voronoi，不包含三维或多层材质。
- 输入使用噪声纹理；也提供了可替换的纯程序 hash 注释。
- 重点是数学正确性，不是美术完整场景。

### #192 Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数

- 原站：https://www.shadertoy.com/view/4tsGzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tsGzf-Texture_Repetition_I.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_texture_notile_deep）
- 技术标签：纹理坐标、过滤、LOD 与重采样、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。它对当前 UV 附近 3x3 cell 生成随机点和随机纹理偏移，按距离权重混合多次 textureGrad 采样，并通过对比度保持归一化减少平均采样带来的发灰问题。它不生成新纹理，而是把一张小纹理重组为更难看出周期的无限表面。 在学习地图里，它是“纹理采样本身也可以程序化”的案例。很多自然材质不需要马上改成全 procedural，先解决 tiling repetition 就能显著提升质量。

**做法拆解**

### 当前代码阅读 hash4(vec2 p) 给每个网格 cell 生成 4 个随机数。前两个随机数 o.xy 用来把 Voronoi cell 中心抖动到不同位置，后两个 o.zw 用来偏移纹理采样坐标。 textureNoTile 先把输入 UV 拆成 cell 坐标和 cell 内坐标： 然后取 dFdx(uv) 和 dFdy(uv) 保存导数。后面使用 textureGrad 而不是普通 texture，因为采样坐标会随机偏移，如果让 GPU 自动估算导数，mipmap 选择可能被 cell 间跳变污染。保留原始 UV 导数可以让过滤更稳定。 主循环遍历周围 3x3 cell： r 是当前像素到随机 cell 点的向量，w = exp(-5d) 让离得近的 cell 权重更高。每个 cell 用不同的 o.zw 偏移同一张纹理，因此相邻区域不会显示完全相同的 tile 起点。9 个采样加权后，纹理被局部重组，重复边界被柔化。 直接返回 va/w1 会有一个副作用：多个随机采样平均后，对比度会降低。源码里专门做了 contrast preserving average： 它用固定均值和 sqrt(w2) 重新归一化，让多样化采样不至于把纹理洗成灰雾。参数 v 控制去重复强度；v=0 时接近普通采样，v=1 时使用完整 no-tile 效果。 主函数用两个随时间变化的 smoothstep 控制 scale 和 no-tile 强度： 因此画面会展示不同重复尺度和去重复程度。 ### 教学拆解 建议按五步读： 1. 先读 hash4。每个 cell 的随机偏移都来自 cell id。 2. 再读 p=flo…

**独特亮点**

用 Voronoi cell 驱动随机纹理偏移，可以隐藏小贴图重复。；采样坐标被随机扰动时，优先使用 textureGrad 传入原始导数。；多采样平均会降低对比度，需要额外的 contrast preserving 处理。；去重复强度可以作为参数混合，便于美术调节。；这种方法适合地表、石头、墙面、噪声遮罩等大面积重复材质。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#760 anime water splash FX / 动漫风格水花构造案例、#265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader、#146 Digital Brain / Voronoi 科技网络纹理、#641 Playing around shader / 实验性 buffer 光斑/分形后处理 shader

**边界与注意**

- 每个像素最多 9 次纹理采样，比普通平铺昂贵。
- 它隐藏重复，但不会创造真正新的结构语义；源纹理特征太强时仍可能露馅。
- contrast preserving 使用固定 mean，换纹理后可能需要重调。

### #265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader

- 原站：https://www.shadertoy.com/view/fdGfW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdGfW1-HardSurface_Sphere_2_.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_geodesic_voronoi_sphere）
- 技术标签：平铺、极坐标、对称与重复图案、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 1，common 1，image 1；input texture 2，buffer 1，cubemap 1；预览 完整可预览

**为什么读它**

一个把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。它先在 Buffer A 生成三角网格 Voronoi 数据，再在 Image pass 中用二十面体折叠把局部图案铺到球面，最后通过 SDF 布尔/圆角运算塑造装甲板、缝隙、发光线和金属反射。适合学习球面铺装、程序 greeble 和多 pass 数据场驱动建模。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的多 pass shader。Common 提供时间 easing、primaryAxis 等基础函数；Buffer A 生成三角 Voronoi 数据贴图；Image pass 负责球面 SDF、raymarch、材质和最终背景。 - Buffer A 的 gridTransformation、gridTransformation2 用缩放、旋转、平移构造两层三角网格变换。第二层只在 tile == 0 时覆盖，制造大小层级不同的面板细节。 - voronoi 不是普通欧式点距离。它用 sdTriEdges 把点放进三角网格的 barycentric/edge 距离空间，第一遍找最近 cell，第二遍计算到 cell 边界的距离。 - Buffer A 输出 vec4(d, id, tile, mask)：d 是到边界距离，id 区分第一/第二层图案，tile 给三类面板状态，mask 来自输入纹理并影响金属度。 - Image pass 的 init 和 fold 建立二十面体域镜像。fold 反复把点反射进一个基本三角域，使一个局部图案能以类似 geodesic sphere 的方式铺满整个球面。 - pReflect 进一步把基本域切到更小的对称区域，再根据 p / dot(p, face) 投影到面片平面，用 uu/vv/ww 基向量得到局部 uv。 - map 先从 length(p)-2.0 得到基础球面，再读取 Buffer A 的 data。data.r 作为 border 距离，data.b 作为 tile 类型，d…

**独特亮点**

多 pass 可以把复杂图案预计算成数据场，再在主 pass 中当作几何参数读取。；球面程序纹理如果怕经纬度拉伸，可以考虑多面体折叠/基本域镜像，而不是直接用 spherical UV。；Voronoi 的输出距离可以进入 SDF 运算，成为缝隙、倒角、内嵌槽，而不只是颜色遮罩。；通道设计要有明确语义：distance、layer id、tile kind、material mask 分开放，后续建模和材质才好扩展。；背景若复用主体图案语言，可以增强作品完整度，但应降低对比度，避免抢主体。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#760 anime water splash FX / 动漫风格水花构造案例、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#641 Playing around shader / 实验性 buffer 光斑/分形后处理 shader

**边界与注意**

- 结构复杂，Common、Buffer A 和 Image 之间的隐式通道契约较多，新手直接改容易破坏数据语义。
- 它没有真实 mesh 或模型资源；硬表面细节来自 SDF 和数据场，适合程序造型，不适合直接替代可编辑建模资产。
- 二十面体折叠能得到漂亮的对称铺装，但也会带来镜像重复，若要自然磨损或非对称结构需要额外随机层。

### #301 Voronoi - smooth / smooth Voronoi 教学 shader

- 原站：https://www.shadertoy.com/view/ldB3zc
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldB3zc-Voronoi_-_smooth.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：1 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_smooth_voronoi_min_deep）
- 技术标签：CSG、Smooth Blend 与距离布尔
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 smooth Voronoi 教学 shader。它遍历周围 25 个 cell 特征点，计算到每个点的距离和 cell 颜色；不是使用不连续的 min 选最近点，而是用带宽度参数 w 的 smooth-min 同时融合距离和颜色。画面左侧使用近似 hard min，右侧使用 smooth min，并用三行展示距离、颜色和形体感的差异。 在学习地图里，它是学习 Worley/Voronoi 噪声时必须读的案例之一。它把“为什么普通 Voronoi 边界硬”和“如何让 cell 边界可控地软化”讲得很清楚。

**做法拆解**

### 当前代码阅读 基础 hash 函数有两个：hash1 输出标量，hash2 输出二维随机偏移。voronoi(vec2 x,float w) 先把输入坐标拆成格子整数部分 n 和格内小数部分 f： 然后遍历当前格周围 [-2,2] 的 25 个候选 cell。每个候选 cell 用 hash2(n+g) 生成特征点偏移，并随时间做正弦动画： 普通 Voronoi 会把 m.x=min(m.x,d)，并把颜色设置为最近 cell 的颜色。这里使用平滑版本： w 是平滑宽度。h 根据当前最近距离 m.x 和新候选距离 d 的差决定混合比例。后面的 h*(1-h)*w/(1+3w) 是 smooth-min 的修正项，让距离在过渡区产生更圆润的融合，而不是简单线性混色。颜色 m.yzw 也用同样逻辑平滑混合，因此 cell 边界颜色不再突变。 mainImage 使用屏幕 x 中线比较两种 w： 左边 w=0.001 近似普通 hard Voronoi，右边 w=0.3 是明显平滑版本。输出颜色先 sqrt 做 gamma，再按 y 分三行可视化： 下方一行更强调距离场起伏，中间一行更接近纯 cell 颜色，上方一行强调 cell 中心暗点与边界过渡。黑色分隔线由 smoothstep(abs(p.y-...)) 和 abs(p.x-c) 生成。 ### 教学拆解 建议按五步读： 1. 先读 floor/fract。Voronoi 从网格 cell 空间开始。 2. 再读 5x5 邻域循环。每个邻近格子都有一个随机特征点。 3. 再读 d=length(...)。这是到特征点的距离。 4. 再读 smooth-m…

**独特亮点**

Voronoi 的本质是“遍历邻域特征点并聚合距离”。；把 min 换成 smooth-min，可以改善边界连续性和 aliasing。；同一 smooth-min 权重可同时用于距离和颜色，保持视觉一致。；分屏对照是讲解程序纹理算法的有效方式。；w 是美术控制参数，不只是抗锯齿参数。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#504 Voronoi - metrics / 展示 Voronoi 距离度量影响的基础 shader

**边界与注意**

- 5x5 邻域比常见 3x3 更稳但更贵。
- smooth-min 会改变原始 Voronoi 的精确边界，不适合需要硬 cell ID 的场景。
- 这里只展示 2D Voronoi，3D 体纹理需要更高采样成本。

### #712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

- 原站：https://www.shadertoy.com/view/ttcSD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttcSD8-Swiss_Alps.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、云、烟、雾的多尺度密度场、曝光、Tone Mapping、Gamma 与调色、Buffer 管线、反馈初始化与状态生命周期、程序地形、LOD 与大尺度景观
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 10，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

**做法拆解**

### Pass 与数据流 这是一个完整多 pass 山景/云层系统。Common 里有相机、太阳、Bayer/blue-noise 相关 helper、atmospheric scattering、value/Worley/Perlin 噪声。Buffer A 保存交互/分辨率相关状态。Buffer B 用 terrainFbm 生成山体高度，raymarchTerrain 追地形，命中后用法线、阴影和天空环境给山体着色，同时处理星空和远雾。 Buffer C 是体积云核心。cloudBase 和 getCloudDensity 把 Perlin/Worley 噪声映射到云层高度分布，marchToLight 沿太阳方向估计云内透光，主循环沿相机射线积累散射和透射，并使用蓝噪声 offset 减少条纹。Buffer D 实现 Marco Salvi/Chris Wyman 风格的邻域裁剪抗闪烁/时间稳定处理。Image pass 再做高斯 blur、lens flare、light scattering 和 tone mapping。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | 0:self history, 1:Buffer B history/state | Perlin-Worley base noise and Worley detail/inverse detail | | Buffer B | buffer | buffer_b.glsl | …

**独特亮点**

山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。；Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。；云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。；时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#9 STARRY NIGHT / 月光星空体积云 shader、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 源码中未看到明确许可声明。
- 截图处于较暗夜景状态，白天/黄昏效果需另取样本补充。
- 分类时应标为 volumetric clouds、terrain rendering、day-night sky、multi-pass postprocess。

### #504 Voronoi - metrics / 展示 Voronoi 距离度量影响的基础 shader

- 原站：https://www.shadertoy.com/view/MdSGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSGRc-Voronoi_-_metrics.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：1 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_metrics_restricted_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个展示 Voronoi 距离度量影响的基础 shader。它在 5x5 邻域中寻找动画 feature point，分别计算欧氏、曼哈顿和三角距离，并随时间在三种 metric 间平滑切换；返回最近距离、cell id、辅助方向和 F2-F1 边界差，再用这些信号生成带明暗和边界的细胞/石块图案。 在学习地图里，它是 Voronoi 学习的关键条目：Voronoi 不只是随机点最近分区，metric 选择会直接改变 cell 的几何语言。

**做法拆解**

### 当前代码阅读 源码有严格的教育用途限制说明。hash1 生成 cell 颜色种子，hash2 为每个 lattice cell 生成 feature point 的随机偏移。 voronoi(x, mode) 先分解输入坐标： 然后扫周围 [-2,2] 的 5x5 邻域。普通 Voronoi 常用 3x3 即可，但这里 feature point 会动画，并且不同 metric 可能改变最近关系，所以更保守地扫更大邻域。 每个 feature point 先由 hash 生成，再动画： r = g - f + o 是当前像素到该 feature point 的局部向量。接着计算三种距离： - d0：欧氏距离 sqrt(dot(r,r))。 - d1：曼哈顿距离 abs(r.x)+abs(r.y)，乘 0.71 做尺度匹配。 - d2：三角度量，用投影和 step 构造带三角方向信息的距离。 mode = mod(iTime/5.0,3.0) 控制三种距离之间过渡，且用 smoothstep 在每段末尾平滑切换。代码通过多次 mix 在 d0/d1/d2 之间插值。 函数维护最近距离 m.x、第二近距离 m2、随机颜色种子 m.y 和三角度量辅助方向 m.z。返回的 c.w = m2 - m.x 是 F2-F1 差值，常用于画 Voronoi 边界。 最终着色： 颜色来自 cell id，亮度受最近距离、三角方向和 F2-F1 边界差影响。边界暗、cell 中心亮，形成石块/细胞质感。 ### 教学拆解 建议按五步读： 1. 先读 floor/fract 的 lattice 分解。Voronoi 都从当前 c…

**独特亮点**

改 Voronoi metric 可以得到完全不同的图案风格。；F2-F1 是画 cell 边界、裂缝、泡沫膜的常用信号。；feature point 动画可让 cell 有流动感，但会增加邻域搜索要求。；cell id hash 可直接生成每个 cell 的颜色或材质变化。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#583 Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader、#301 Voronoi - smooth / smooth Voronoi 教学 shader、#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#146 Digital Brain / Voronoi 科技网络纹理

**边界与注意**

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 这是 2D Voronoi metric 教学，不包含多 octave Worley、距离场法线或物理材质。
- 三角度量的 d.y 带有定制方向信息，移植时需要理解用途后再改。

### #878 Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s...

- 原站：https://www.shadertoy.com/view/XlBXWw
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

**做法拆解**

### 当前代码阅读 单 Image pass。Voronoi 是标准 3x3 邻域最近点算法，hash22 给 cell 放随机点。无限缩放部分使用 8 层循环：每层用 s = fract((i - t*2.)/L) 计算相位，e = exp2(s*L)*gFreq 作为频率，a = (1 - cos(s*TAU))/e 作为随频率衰减的振幅。层与层之间还通过矩阵 M *= M 旋转，减少重复感。 为了做 bump mapping，循环中同时采样当前点、x 偏移点和 y 偏移点，累积出 f、fx、fy。循环结束后用差分梯度扰动平面法线，再加点光衰减、diffuse 和 specular，最后用紫红色映射输出。 ### 教学拆解建议 - 标签建议：quasi infinite zoom、Voronoi、multi-octave animation、bump mapping、finite layers、Shane。 - 手册中可把 s/e/a 画成层生命周期曲线，说明无缝缩放的来源。 - 可与 noise infinite zoom 对比，强调 Voronoi 带来细胞/矿物边界感。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。 学习说明： 一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向…

**独特亮点**

Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。；旋转每一层能减少缩放纹理的方向重复。；若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。；Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#612 Frozen Lake / 平面冰湖 shader、#520 Server Room / 无贴图的分形科幻通道 shader、#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- “Quasi infinite” 仍是有限 8 层循环，缩放范围和连续性受层数限制。
- 3 次 Voronoi 采样乘 8 层，成本高于普通 2D 纹理。
- 它是屏幕空间材质演示，不包含真实几何深度。

### #131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例

- 原站：https://www.shadertoy.com/view/4sdXDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sdXDX-Smooth_Voronoi_Contours.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。smoothVoronoi 遍历周围 -1..2 的 4x4 cell，对每个 feature point 计算距离平方后累积 1/pow(d, falloff)，最后再取反幂，得到类似 metaball 的平滑 Voronoi 值。func2D 混合两层不同频率的 smooth Voronoi，并 sqrt 改变分布。 抗锯齿核心不是多采样，而是数值梯度。主函数用两个偏移点估算 f 的梯度长度 g，然后取 1/max(g,0.001)。等值线由 cos(f*freq*TAU) 产生，线宽再乘上 g*iResolution.y*0.0125，让函数变化快的地方自动变窄、变化慢的地方自动变宽。最后按 contour value 混合灰白、荧光绿和局部红色。 ### 教学拆解建议 - 标签建议：smooth Voronoi、inverse power field、contour AA、数值梯度、等值线、Shane。 - 手册中应对比硬 Voronoi min 与 inverse-power smooth Voronoi 的场形状。 - 可作为“contour 线宽等于像素宽度除以标量场梯度”的公式案例。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值…

**独特亮点**

平滑 Voronoi 可用 sum(1/d^falloff) 再反幂得到，比硬 min 更适合做等值线。；程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。；cos(f*freq*TAU) 比直接 fract 更容易做亮线 band。；单独保留 func2D，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#566 Industry / 纯程序 2D 工业场景、#778 [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图、#65 Snowy / 纯程序 2D 雪景 shader、#301 Voronoi - smooth / smooth Voronoi 教学 shader

**边界与注意**

- 每像素会多次调用 4x4 邻域 Voronoi，虽然是 2D，成本仍高于普通噪声。
- 颜色是展示型调色，不包含材质或空间信息。
- 数值梯度 epsilon 与分辨率、频率相关，换尺度后要重调平滑因子。

### #299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...

- 原站：https://www.shadertoy.com/view/ld3Szs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3Szs-3D_Cellular_Tiling.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、平铺、极坐标、对称与重复图案、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

3D Cellular Tiling 是一个用可重复 cellular tile 伪造 3D Voronoi 表面的 raymarched 通道场景。它不跑标准 3D Voronoi，而是在 tile 内摆少量球形 blob 得到可重复细胞纹理，再把这个纹理塞进距离场和 bump 中，形成有机矿物洞穴。知识库中它适合作为“低成本 3D cellular/Voronoi-like 表面”和“raymarch 通道材质”的参考。

**做法拆解**

### 当前代码阅读 代码结构为 single image pass，复杂度为 medium。核心是可重复 3D cellular tile + warping planes tunnel，再叠加函数 bump、AO、厚度/SSS、mist 和三平面材质。 主要技术归类应收敛为：3D cellular tile、Voronoi-like procedural surface、raymarched tunnel、warped double planes、function bump mapping、subsurface thickness approximation、cheap volumetric mist、triplanar texture。 - GLSL 行数：649 - GLSL 字节数：22173 - 主要函数名：bumpSurf3D, calculateAO, cellTile, cellTile2, curve, doBumpMap, drawSphere, getMist, getNormal, hash, hash31, hash33, mainImage, map, noise3D, path, rot2, softShadow, tex3D, thickness, trace, trig3, trigNoise3D - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 20 - raymarchMentions: 1 - sdfMentions: 16 - lightingMentions: 13 - derivative…

**独特亮点**

可重复 cellular tile 能在很多 3D 表面上替代昂贵 Voronoi，尤其适合只需要“感觉像细胞/岩泡”的材质。；距离场主体可以很简单：上下双平面 + path 扭曲 + cellular layer，就能得到复杂通道。；bump 用更高密度 tile 版本，几何 map 用低成本 tile 版本，是性能/细节分层的好办法。；反向法线采样厚度能快速给有机/半透明材质加 SSS 感。；少量三角函数雾层足以增强洞穴纵深，不必完整体积 raymarch。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#760 anime water splash FX / 动漫风格水花构造案例、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#9 STARRY NIGHT / 月光星空体积云 shader

**边界与注意**

- 作者注释也提醒，低密度重复 tile 在远处容易显得重复，缩放和相机距离需要控制。
- 它不是标准 3D Voronoi，适合视觉近似，不适合精确 cellular distance 计算。
- 单张纹理影响材质最终质感，换资源时需要重调颜色和 bump。

### #330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...

- 原站：https://www.shadertoy.com/view/ldtGWj
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldtGWj-Precalculated_Voronoi_Heightmap.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

**做法拆解**

### 当前代码阅读 Buffer A 预先生成 heightmap。voronoi(p) 是 2D 二阶 Voronoi 的整理版，最终高度把多尺度 Voronoi 相加：大尺度主石块、中尺度破碎、小尺度裂纹/颗粒一起组成纹理。预计算到 buffer 后，Image pass 每帧只需采 heightmap。 Image pass 的 heightMap(p) 从 buffer 取高度，map(vec3 p) 把一个 XY 平面按高度向 z 方向抬起，形成可 raymarch 的近景表面。命中后用四面体差分求 normal，用 tex3D 做 tri-planar blending 取纹理，结合曲率 curve、AO、Fresnel、specular 和衰减光照，做出石头的裂缝暗部和闪亮边缘。 ### 教学拆解建议 - 教学书中和 Texture Better Filtering、terrain heightfield、Voronoi pattern 交叉引用。 - 可补“Buffer A 预计算 heightmap -> Image pass heightfield raymarch”的数据流图。 - 前端标签建议补 precalculated-heightmap、tileable-voronoi、triplanar-material。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习…

**独特亮点**

重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。；多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。；对高度平面 raymarch 只需要少量步数，因为几何结构很直接。；曲率和 AO 可让没有真实阴影的近景表面也有深沟暗部。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#760 anime water splash FX / 动漫风格水花构造案例、#612 Frozen Lake / 平面冰湖 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#146 Digital Brain / Voronoi 科技网络纹理

**边界与注意**

- 注释引用了 tri-planar/GPU Gems 和 IQ Voronoi 思路，复用时要保留来源。
- 这是局部材质表面，不是完整地形系统。
- Heightmap buffer 不 wrap，需要手动 fract 处理重复。

### #341 Rounded Voronoi Borders / 圆角 Voronoi 边界材质

- 原站：https://www.shadertoy.com/view/ll3GRM
- 深读：[doc](../../../01-深读源文档/逐篇分析/ll3GRM-Rounded_Voronoi_Borders.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个圆角 Voronoi 边界材质。它用最近三点距离差生成平滑 cell 交界，再叠加 fwidth 抗锯齿、邻近采样 bump 和多尺度 Voronoi 颗粒。

**做法拆解**

### 当前代码阅读 单 Image pass。核心来自 Fabrice Neyret 的 rounded Voronoi 公式。hash22 为每个网格 cell 生成随时间摆动的特征点，Voronoi(p) 扫描 3x3 邻域，记录最近、第二近和第三近距离。 普通 Voronoi 常用 d.y-d.x 表示边界距离，这里在开方后使用 min(2/(1/max(d.y-d.x,.001)+1/max(d.z-d.x,.001)),1)。它把第二、第三近点的距离差一起纳入，得到更圆润、更均匀的 cell 交界。 hMap(uv) 先计算 h=Voronoi(uv*6)，再用 fwidth(h) 做屏幕空间抗锯齿。smoothstep 将边界提成高度 c，并在内侧再叠一层较宽的暗边，让边界像有厚度的凹凸结构。 主函数让 uv 随时间平移，取邻近采样 c2 与当前 c 的差值构造 bump 强度。颜色以暗红为底，通过 uv*16 和 uv*48 的细尺度 Voronoi 叠加 flecks，再用边界高度加亮橙黄区域，局部蓝色项模拟 bump 高光。最后用 sqrt 做近似 gamma。 ### 教学拆解建议 - 标签建议：rounded Voronoi、cellular material、fwidth antialias、height map、bump highlight、lava border。 - 手册中建议对比普通 d2-d1 Voronoi 和三距离圆角公式。 - 可把 hMap 作为独立可复用函数写入程序材质章节。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪…

**独特亮点**

只看第一、第二近点会得到锐利 Voronoi，加入第三近点能让交界更圆润。；fwidth 可以让程序化边界在不同分辨率下保持稳定宽度。；对高度场做一个偏移采样差分，就能快速得到可控的 bump 高光。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#612 Frozen Lake / 平面冰湖 shader、#760 anime water splash FX / 动漫风格水花构造案例、#146 Digital Brain / Voronoi 科技网络纹理、#520 Server Room / 无贴图的分形科幻通道 shader

**边界与注意**

- 这是屏幕空间 2D 材质，没有真实法线场或体积厚度。
- 动画点位是装饰性运动，不遵循物理流动或生长规律。

### #525 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader

- 原站：https://www.shadertoy.com/view/MlB3Wt
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlB3Wt-hypertexture_-_trabeculum_2.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_component）
- 技术标签：密度采样、吸收与前到后体积合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序 hypertexture 体积 shader。它用 Worley 近邻距离差构造 trabeculum 密度场，再沿视线做固定步长体积采样和 alpha 累积，得到类似骨小梁、纤维网或多孔材料的彩色体积视觉。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部输入。核心是密度场和前向 alpha 累积。 关键路径： - 顶部宏 NOISE = 3、VARIANT = 2 决定使用 trabeculum 体积，而不是 Perlin 或普通 Worley 版本。 - noise() / fbm() 提供基础 3D Perlin-fbm；worley() 在 3x3x3 邻域内找最近点距离。 - tweaknoise(p, step) 是密度场主函数。它先用球壳和 slab 限制采样范围，再用 Worley 距离差组合生成骨小梁状空隙结构，并随 iTime 推动纹理流动。 - shadedNormal() 可用沿光方向的密度差近似 Lambert，但当前 SHADED = 0，实际颜色按采样步序和时间做彩虹相位变化。 - mainImage() 用鼠标控制绕原点的相机，默认鼠标为空时居中；从 l = .5 起沿 ray 走 200 次，每次取 Aloc = tweaknoise(p, true)，以 transp *= 1. - Aloc 做前向透明度累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 生成一个三栏对比：NOISE=1 Perlin、NOISE=2 Worley、NOISE=3 trabeculum。 - 把 tweaknoise() 抽成“体积密度设计”知识卡。 - 在前端查看器里增…

**独特亮点**

Worley 的 w.z；w.x、w.a；w.x 等距离差可以生成比普通最近点噪声更像“孔隙结构”的体积。；体积 shader 可以先用简单几何 mask 限制密度区域，避免全空间采样。；不做真实光照时，用采样步序驱动色相能快速展示体积层次。；transp 前向累积是最小可读的体积渲染骨架，适合改造成雾、细胞、云丝或医学风格材质。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#760 anime water splash FX / 动漫风格水花构造案例、#91 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

**边界与注意**

- 固定 200 步采样成本不低，也没有自适应步长或空域跳跃。
- 当前关闭了 SHADED 和 FOG，更偏艺术可视化，不是物理体积散射。
- 授权来源混合，作为知识库可学习算法结构；直接复制到商业项目需要重新确认各片段许可。

### #612 Frozen Lake / 平面冰湖 shader

- 原站：https://www.shadertoy.com/view/MsXyzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXyzN-Frozen_Lake.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个平面冰湖 shader。它不建模真实冰体，而是在湖面交点处沿折射方向采样多层 Voronoi 裂缝、气泡、雪和天空反射，得到透明冰面与深层裂纹的效果。

**做法拆解**

### 当前代码阅读 Image pass 加 Common，输入一张噪声纹理作为抖动采样。Common 提供 hash、noise、fbm、Voronoi 和 gamma 工具。场景几何本身很简单：主函数构造相机和方向后，只求视线与 y=0 平面的交点，所有冰面细节都在 getObjectColor 中通过程序化采样模拟。 裂缝由多套 Voronoi border tracing 组成：mapCracks1/2 先对 p.xz 加 triangle/sin 扭曲，再取 Voronoi 边界距离；traceCracks1/2/3 沿折射后的方向在冰内步进，得到不同尺度裂缝的深度。getObjectColor 用噪声调全局厚度 gth，叠加四层 crack depth、气泡噪声、雪面 mask、Fresnel 反射和 getSkyColor。天空函数用 fbm 生成远山轮廓和云，反射版本会加宽山体边缘。 ### 教学拆解建议 - 标签建议：冰材质、Voronoi 裂纹、折射方向采样、Fresnel、雪 mask、天空反射。 - 手册中应画出 plane hit -> refracted ray -> crack tracing layers -> reflection/snow composite。 - 可与真实体积冰区分：本条是平面上的视觉模型，重点在材质层。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明：…

**独特亮点**

冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。；多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。；远山和云可以直接写在 sky function 中，再用 Fresnel 混入冰面。；采样噪声纹理做 subpixel jitter，能减轻细裂纹闪烁和锯齿。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#920 Rolling hills / 低机位草坡 raymarch 场景、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#527 Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现

**边界与注意**

- 没有真实 3D 冰体几何，裂纹深度是 shader 内部的视觉模型。
- 参数较多，裂纹、雪、气泡和反射之间需要一起调。
- 版权为 CC BY-NC-SA，整理知识库时要保留许可信息。

### #760 anime water splash FX / 动漫风格水花构造案例

- 原站：https://www.shadertoy.com/view/wldcW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/wldcW2-anime_water_splash_FX.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_anime_splash_camera_state）
- 技术标签：平铺、极坐标、对称与重复图案、波面、海洋、水滴与水面光学、球、平面、盒与解析最近命中、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

anime water splash FX 是一个动漫风格水花构造案例。它用平面承载水面图案，用圆柱表现上冲水柱，用球体/局部 SDF 近似水团和水雾，再用 Voronoi、噪声和极坐标环线做出白色破碎边、同心扩散圈和图形化泡沫。Buffer A 的主要价值是交互相机模板，而不是流体反馈模拟。 它适合放在教学手册的“风格化水体特效”章节：学习目标不是求解水动力，而是把水花拆成平面纹理、水柱贴花、水雾体积感和清晰的图形轮廓。

**做法拆解**

### 当前代码阅读 代码结构是 camera-state buffer + analytic scene image，复杂度为 medium。Buffer A 只持久化相机位置、鼠标角度、键盘输入和分辨率状态；真正的水花图形都在 Image pass 中通过平面、圆柱、球体解析相交和程序纹理生成。 - GLSL 行数：719 - GLSL 字节数：20139 - 主要函数名：CameraDirInput, Collision_floor, CylinderIntersect, CylinderIntersectMin, GroundIntersectMin, KeyboardInput, PlaneIntersect, SetCamera, SphereIntersect, SphereIntersectMin, ToPolar, fbm, get_colorCylinder, get_colorSphere, get_color_floor, get_rings, get_voronoi_texture, hash13, hash22, key, load, mainImage, materialCloud, minDist, noise2, noise3, render, sdf, store, voronoi - bufferReads: 1 - textureSamples: 0 - loops: 6 - noiseMentions: 15 - raymarchMentions: 0 - sdfMentions: 4 - lightingMentions: 0 - derivativeMentions: …

**独特亮点**

get_voronoi_texture() 把极坐标、双层 Voronoi 和环形噪声混在一起，适合做漫画水花的破碎白边。；get_rings() 用 length(p)、mod() 和噪声扰动生成扩散环线，比直接画圆更有水面冲击感。；水柱不是体积模拟，而是圆柱解析相交加包裹 Voronoi 纹理；两套 180 度旋转 UV 用来减轻接缝。；get_colorSphere() 在简化 SDF 内做少量步进和颜色混合，给中心水团一点体积/云雾感。；Buffer A 只写 4x3 像素的小状态表，保存 POSITION、TARGET、VMOUSE、PMOUSE 等相机变量，是轻量交互相机模板。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#9 STARRY NIGHT / 月光星空体积云 shader、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#91 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

**边界与注意**

- 这是风格化动漫水花，不是物理水动力、SPH、FLIP 或真实粒子溅射模拟。
- Buffer A 是相机状态，不保存水花状态；键鼠只改变观察方式，不改变特效形态。
- 圆柱、球体和局部 SDF 只是水柱/水雾的图形近似，近距离或自由视角下会暴露简化。

### #51 Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader

- 原站：https://www.shadertoy.com/view/4df3DS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4df3DS-Infinite_City.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个用 2D Voronoi 快速生成无限城市等值面的 shader。每个 cell 代表一栋楼，最近/次近距离差决定街区边界，随机高度决定楼顶，再通过楼层条纹、道路、反射和远雾形成城市群。

**做法拆解**

### 当前代码阅读 单 Image pass，但依赖两个输入纹理：iChannel0 用作随机源，iChannel1 用作反射环境。Rand 从随机纹理读取 cell seed。VoronoiPoint 在每个整数网格点附近生成随机偏移中心，距离采用曼哈顿长度，让城市块形更硬朗。 Voronoi 同时找最近点和次近距离差。DistanceField 用最近 cell 的随机数决定楼高，用 v.z 的次近差构造楼体侧墙/道路边界，再和随机高度平面、地面平面组合成城市等值面。代码里为了处理高度不连续带来的精度问题，会在接近表面时 clamp 高度距离，并用 sqrt(f*f+h*h) 改善侧墙和屋顶交界。 主函数根据鼠标和时间设定相机，默认是高空斜视。raymarch 最多 300 步命中城市后，按 building seed 生成楼体颜色，fract(pos.y*8.0) 做楼层条纹，abs(v.z-.08) 做道路。反射用 Fresnel 和环境纹理混合，最后加高度 AO 和雾化吸收。 ### 教学拆解建议 - 补 Voronoi 最近点、次近距离差、道路宽度、随机楼高之间的关系图。 - 复查 iChannel0/iChannel1 的纹理用途，在前端源码页清楚标出外部输入。 - 后续和其他 city/cityscape shader 合并成“城市生成：网格实例、Voronoi 街区、SDF 城市”的多层分类。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarchi…

**独特亮点**

Voronoi 最近点可以给对象 id，次近距离差可以给街道/边界。；随机楼高和楼层条纹足以让大量 box-like 建筑产生密度感。；对不连续高度场做局部 clamp，可以缓解 raymarch precision 问题。；远景雾既遮住重复结构，也能强化城市尺度。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#760 anime water splash FX / 动漫风格水花构造案例、#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...

**边界与注意**

- 随机性依赖外部纹理，移植到纯函数 hash 需要重新调分布。
- 楼体是 Voronoi 等值面伪建筑，不是真正可进入的城市几何。
- 高度不连续仍然会带来步进误差，代码只是为当前视角做了补偿。

### #91 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

- 原站：https://www.shadertoy.com/view/4l2XWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4l2XWh-Cross-Galactic_Ocean.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：波面、海洋、水滴与水面光学、星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Voronoi cell 边界当成海面网格的复古海洋 shader。它用漂移网格构造高度场，用最近/次近距离差着色边缘，再用星空、太阳和低通白噪声补出完整音画氛围。

**做法拆解**

### 当前代码阅读 Image pass 的海面来自“畸变网格的 Voronoi 图”。grid 对当前平面坐标周围 3x3 cell 找最近和次近中心，每个中心会随时间用 sin/noise 轻微漂移。de 把最近 cell 的距离变成波面高度，返回当前点到这个高度场的距离。 相机先构造一个低视角射线，并支持鼠标旋转。朝上射线直接走 getBackgroundColor，它由星空、扫描线、太阳盘和地平线混合构成。朝下射线先投影到 z=0 平面附近，减少 march 次数，再迭代 de 命中海面。 命中后 getWaveColor 用最近和次近 Voronoi 距离差表示“离 cell 边界多近”。边界附近更偏蓝白，远处逐步混入反射天空，并叠加屏幕空间扫描线，所以海面既像波浪也像发光网格。 Sound pass 分两层：getWaveSound 对白噪声做 41 点低通卷积，得到海浪噪声；getSynth 用简易音阶、分段包络和左右声道 panning 生成合成器底色。 ### 教学拆解建议 - 和 Seascape/Malmousque 区分：一个讲风格化网格海，一个讲物理感海面近似。 - 补一个最近点/次近点 Voronoi 距离差如何变成网格线的示意。 - 在音频章节里记录 getWaveSound 的白噪声低通结构和 getSynth 的简易合成器结构。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制、星空、星云、行星与宇宙尺度。难度 4，定位：核心样本。 …

**独特亮点**

最近点和次近点的距离差可以直接当 Voronoi 边缘强度。；从相机到 z=0 的预投影能减少低视角高度场 march 的空跑。；非物理海面可以用反射天空和扫描线提升“发光网格”风格。；海浪声可用白噪声加低通窗口快速近似。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#760 anime water splash FX / 动漫风格水花构造案例、#9 STARRY NIGHT / 月光星空体积云 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

**边界与注意**

- 海浪是 Voronoi/网格造型，不是连续物理波谱。
- 法线由 cell 中心到当前点的关系近似，边界处风格化强于真实反射。
- Sound pass 与画面共享风格但没有严格按视觉波形同步。

### #146 Digital Brain / Voronoi 科技网络纹理

- 原站：https://www.shadertoy.com/view/4sl3Dr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sl3Dr-Digital_Brain.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_tech_network_texture_quality）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。

**做法拆解**

### 当前代码阅读 单 Image pass。voronoi 使用 Chebyshev 距离，返回最近和次近细胞距离差，因此天然得到方形/矩形感的细胞边界。mainImage 先做缓慢缩放、旋转和时间平移，再叠加三层不同频率的 Voronoi。 低频层提供大结构，较高频层额外采样一个随时间移动的 Voronoi，形成作者注释里的“moving electrons-effect”。边缘通过 1.0 - smoothstep(...) 变尖，noise1 被当作强度映射，flicker 让第一层轻微闪烁。最终颜色来自输入纹理的低频采样，作为三个通道的指数 cexp，对累积强度 v 做幂次调色。 ### 教学拆解建议 - 教学书中和 Hexagonal Maze Flow、Circuit 类 shader 对照，整理“Voronoi 网、六边形网、电路线”的不同生成逻辑。 - 可补一个距离度量对比图：Euclidean、Manhattan、Chebyshev 对科技感的影响。 - 前端标签应强调 Voronoi network、tech texture、procedural glow。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 2，定位：核心样本。 学习说明： 一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案…

**独特亮点**

nearest2；nearest1 的 Voronoi 差值适合画细胞边和电路线。；高频移动 Voronoi 叠在低频结构上，可以模拟电流沿网络流动。；用强度的不同幂次控制 RGB，能把灰度结构变成彩色发光。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#760 anime water splash FX / 动漫风格水花构造案例、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#520 Server Room / 无贴图的分形科幻通道 shader、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现

**边界与注意**

- 它不是真实神经网络或图布局，只是 Voronoi 纹理。
- 颜色依赖输入纹理采样，换纹理会改变整体色调。
- 没有 pass 状态，动态主要来自坐标平移和闪烁。

### #401 Blocks / 纹理化二维 Voronoi 方块 shader

- 原站：https://www.shadertoy.com/view/lsSGRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsSGRc-Blocks.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_blocks_iq_restricted）
- 技术标签：Hash、伪随机与采样序列
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纹理化二维 Voronoi 方块 shader。它用动画 seed 生成 cell，再把每个 cell 的局部坐标映射到纹理和图案中，通过距离、邻域差分和遮蔽差值做出类似立体积木城块的视觉。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理；也保留了 FULL_PROCEDURAL 分支，可用噪声函数替代纹理，但默认未启用。ANTIALIAS 2 让主函数以 2x2 子采样抗锯齿，ANIMATE 会让 Voronoi seed 随时间摆动。 voronoi(x, out resUV, out resOcc) 是核心。它遍历周围 5x5 cell，通过 hash 得到 seed 偏移，并计算与三角/菱形方向相关的局部距离 d、局部纹理坐标 uv、cell id 和遮蔽差值 resOcc=m2-m.x。这些输出不是只用于最近点距离，还直接决定颜色、纹理方向、伪高度和 AO。 mainImage 对 voronoi(3.5*p) 的结果做颜色 hash、纹理调制、边缘差分 wireframe、cell 内 pattern、暗角和 tint。边线来自对 c.z 的邻域差分，而不是真实几何边。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr | ### 教学拆解建议 - 对比 FULL_PROCEDURAL 开关的画面差异。 - 把 voronoi 的多输出结构整理成程序纹理技巧卡。 - 前端如果提供变体实验，应使用自写版本和自有纹理。 ### …

**独特亮点**

Voronoi 函数可以同时返回距离、cell id、局部 uv 和邻近距离差，为后续颜色、纹理和 AO 提供多路信号。；对 Voronoi 输出做有限差分，可以得到稳定的 wireframe 边线。；FULL_PROCEDURAL 分支展示了纹理输入和纯噪声纹理之间的替换接口。；子像素循环抗锯齿对硬边图案很有效，成本也可控。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#566 Industry / 纯程序 2D 工业场景、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#612 Frozen Lake / 平面冰湖 shader

**边界与注意**

- 视觉高度是二维伪光照，不是真实体积或可旋转 3D 模型。
- 默认依赖外部纹理，纹理风格会强烈影响结果。
- 源码注释写明版权限制很严格，禁止托管、分发、改作使用、商用/非商用产品使用、NFT 或训练神经网络；知识库中仅作为学习参考。

### #566 Industry / 纯程序 2D 工业场景

- 原站：https://www.shadertoy.com/view/Msf3D7
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msf3D7-Industry.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_2d_industrial_voronoi）
- 技术标签：Hash、伪随机与采样序列、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序 2D 工业场景。它用 hash/Voronoi 安排机械层，用齿轮、风扇、小车等距离函数生成剪影，再通过多层视差和时间推进做出复杂机器持续运转的感觉。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的程序 2D 机械场景。hash() 和 voronoi() 用来给每一层、每一段结构生成伪随机布局。fan()、gear()、car() 都是纯 2D 距离/step 形状函数，输出二值遮罩。 layerA() 主要生成风扇、支架和 Voronoi 结构；layerB() 生成小车、齿轮和更多横向机械层。mechstep() 用带衰减振荡的函数模拟低通滤波/机械弹跳，让某些齿轮旋转或小车运动有机械顿挫感。mainImage() 把坐标随时间向上推进，用 5 层循环叠加不同 z 值的 layerA/layerB，通过 mix() 和指数权重形成灰度深浅与视差。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 把 fan/gear/car/layerA/layerB 拆成 2D 程序图标库示例。 - 做一张“5 层视差分解图”，帮助理解最终复杂画面的来源。 - 与 UI/2D generative 条目交叉引用，标注它适合机械背景而不是物理模拟。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、大型场景组织、材质 ID、模块化与镜头。难度 3，定位：核心样本。 学习说明： 一个纯程序 2D 工业场景。它用 hash/Vo…

**独特亮点**

复杂 2D 场景可以由许多小型 shape 函数组成，不一定需要贴图。；hash(floor(row)) 适合让每条机械层有稳定但不同的配置。；带阻尼振荡的 mechstep() 可以模拟机械启动、回弹和顿挫。；多层 z/parallax 叠加能让黑白剪影场景显得很丰富。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#401 Blocks / 纹理化二维 Voronoi 方块 shader、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 视觉是二值/灰度剪影，没有材质、光照或真实遮挡。
- 结构由随机规则生成，具体机械语义不可控。
- 代码里有一些预留变量和注释掉的 quake 逻辑，后续整理可再瘦身。

### #616 Spherical voronoi / 球面 Voronoi 分布算法可视化

- 原站：https://www.shadertoy.com/view/MtBGRD
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtBGRD-Spherical_voronoi.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

**做法拆解**

### 当前代码阅读 单 Image pass，目标是在球面上生成均匀 Voronoi。核心思路不是在 3D lattice 上直接取点，而是先在立方体六个面上均匀放点，再通过 tangent warp 投影到球面。getPT 根据当前位置选择最大轴，建立当前 cube face 的局部基；warp/unwarp 用 tan(warp_theta*x) 在 cube face 和 sphere 之间转换，MAGIC_ANGLE 用来让 projected square area 更均匀。 gcolor 是 Voronoi 着色核心。它把命中点转回 cube face UV，搜索附近 4x4 cell；wrapCube 处理跨 cube face 的邻居，hash33 给每个 cell 生成随机点和颜色，sphereDist2 用近似 great-circle distance 找最近/次近点，bisectorDistance 画 Voronoi 边界。场景几何本身只是一个 cube/sphere 混合 SDF，castRay 命中后调用 gcolor。键盘可切换 demo、sphere/cube、warp、randomization、points、grid、Voronoi edge、color scheme、texture 和点数量。 ### 教学拆解建议 - 标签建议：spherical Voronoi、cube-map domain、tangent warp、face wrapping、keyboard demo、球面程序纹理。 - 前端应显示 keyboard 输入和 visual-only 预览状态，避免误…

**独特亮点**

球面采样可借 cube map face 做局部二维索引，再处理 face wrap。；getPT/wrapCube 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。；Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。；交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...、#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...

**边界与注意**

- 当前本地截图细节较少，学习主要基于源码。
- gcolor 每点搜索 4x4 邻域，作为实时材质需要按目标 N 优化。
- sphereDist2 使用近似距离，适合视觉噪声，不是精确球面几何库。

### #801 Echeveria II / 程序化多肉莲座花

- 原站：https://www.shadertoy.com/view/WtGXWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtGXWm-Echeveria_II.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、材质载荷、对象装配与复杂 Map 查询、厚度、背光与次表面散射近似、环境遮蔽、接触探针与步进派生轮廓、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。

**做法拆解**

### 当前代码阅读 这个 shader 的核心是把叶片作为 SDF 单元，再用类似 phyllotaxis 的螺旋分布铺在半球上。calcCellData 根据球面角度把空间点映射到螺旋 cell，并在邻近 cell 中寻找最近叶片；bloom 会检查 3x3 邻域，让每个 raymarch 位置都能落到正确叶片。叶片本身在 leaf 中由楔形裁剪、球面切片和长度参数构成，所以看起来像弯曲、有厚度、有尖端的肉质叶。 材质上，calcAlbedo 用叶片 uv 做 Voronoi 斑点、叶尖粉色过渡和暗色边/脉络。光照包含环境光、Fresnel 和可选的 brute-force AO，AO 通过半球方向采样最近遮挡来压出叶片层叠的深度。背景的圆点图案则用屏幕空间 pattern 独立生成。 ### 教学拆解建议 - 标签建议：植物 SDF、phyllotaxis、叶序、邻域 cell 查询、Voronoi 叶面纹理、程序多肉。 - 教学中应把单片叶 SDF、叶序坐标、邻域查询、生长时间四层拆开。 - 可作为“重复实例不靠数组，而靠空间反查最近 cell”的代表案例。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：地形、山谷、沙漠与自然场景、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个程序化多肉莲座花。它把每片叶子建模为带尖端、厚度和弯曲感的 SDF，再按螺旋植被排列贴到半球表面，通过 Voronoi 叶面纹理、粉色叶尖和环境遮蔽表现出层层叠叠的柔和植物形态。 学习要点： - 用球面坐标…

**独特亮点**

用球面坐标加 phyllotaxis cell，可以生成自然的花瓣、叶序、松果和种子盘结构。；单片叶子的 SDF 不必复杂，楔形裁剪加球面切片就能形成可信的肉质叶。；对大量重复单元，先把空间点映射到局部 cell，再只检查邻近 cell，能保持 raymarch 成本可控。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#912 Vorocracks marble / Voronoi 裂纹 marble 纹理、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#547 Oldschool Tube / 圆柱映射的旧派隧道 shader、#520 Server Room / 无贴图的分形科幻通道 shader

**边界与注意**

- 这是定制植物模型，不是通用植物生成器；叶序、叶片形态和相机视角绑定得比较紧。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #920 Rolling hills / 低机位草坡 raymarch 场景

- 原站：https://www.shadertoy.com/view/Xsf3zX
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xsf3zX-Rolling_hills.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：高度场步进、割线与单值表面求根、差分凹凸、Triplanar 与无 UV 纹理投影、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片柔软草地和远处雾化山丘。

**做法拆解**

### 当前代码阅读 代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。它先用 Terrain 的多层 2D noise 构造大尺度丘陵高度，Scene 对高度场做 ray march，命中后用二分细分提高地面交点精度。 草的关键在 GrassBlades。地形命中后并不直接上色，而是沿当前视线进入一个更细的草状距离场 DE，循环 15 步积累 grass alpha。DE 结合 Voronoi、噪声和风动 sin 偏移，产生白色草尖和绿色叶片密度；CircleOfConfusion 根据距离给出采样半径，让远处草自然变成模糊块。最后有天空雾、阳光 glare、gamma、饱和度和暗角。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA、地形高度场、草叶体积、Voronoi 草尖、Circle of Confusion、电影后期。 - 教学中应把 Terrain trace 与 GrassBlades trace 明确分层。 - 可与海面高度场、森林 impostor、粒子草和 shell grass 技术对比。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分。难度 4，定位：核心样本。 学习说明： 一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片…

**独特亮点**

大地形和细草可以分两阶段：先找高度场交点，再局部进入细密草场。；对草这种高频结构，按距离增加模糊半径比硬采样更稳定。；电影黑边和强镜头光晕会显著增强简单地形的成片感。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#612 Frozen Lake / 平面冰湖 shader、#527 Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader、#760 anime water splash FX / 动漫风格水花构造案例、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 草场依赖很多经验参数，换比例或镜头后需要重调。

### #547 Oldschool Tube / 圆柱映射的旧派隧道 shader

- 原站：https://www.shadertoy.com/view/Mly3WV
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mly3WV-Oldschool_Tube.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cylindrical_voronoi_tunnel_bump_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Oldschool Tube 是一个圆柱映射的旧派隧道 shader。它用解析圆柱求交得到隧道表面，再把 Voronoi 图案映射到圆柱 UV 上，通过函数式 bump mapping 生成凸起、凹槽和边缘，最后叠加近相机光照、假反射和内部发光。它的重点不是 SDF 几何，而是“一个简单解析表面 + 丰富程序材质”如何撑起完整隧道飞行。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部媒体依赖。核心是解析圆柱交点、圆柱 UV、Voronoi pattern 和函数式 bump mapping。 - GLSL 行数：335 - GLSL 字节数：12000 - 主要函数名：rot, n3D, hash22, Voronoi, bumpFunction, bumpFunction2, doBumpMap, mainImage - 关键技术：oldschool tunnel、cylindrical mapping、Voronoi cells、function bump mapping、bump-based edge detection、假反射/电光 ### 圆柱隧道不是 raymarch 出来的 主函数先构造视线 rd，让它随时间旋转。相机原点 ro 沿 z 方向前进。对于半径为 1 的圆柱层，命中距离直接由射线 xy 分量长度计算，得到表面位置 sp 和初始法线 sn。 这比普通 SDF raymarch 便宜很多：隧道几何本身是解析命中，复杂度集中在表面纹理和法线扰动上。 ### 圆柱 UV 和 Voronoi bumpFunction(p) 把 3D 圆柱表面位置转成 2D uv： - u 来自 atan(p.y, p.x)，表示圆周角。 - v 来自 p.z / 8，表示沿隧道方向的位置。 然后对 uv 做 Voronoi。Voronoi 的第一、第二近邻差值形成细胞边界；代码再把某些细胞边界区域标记成“webbing”，其余是凸起的窗格/宝石。 ### bump 里顺便做边缘 doBumpMap 不只从 bumpFunct…

**独特亮点**

隧道类效果优先考虑解析圆柱/球面/平面交点，未必需要完整 raymarch。；圆柱 UV 是制作“贴在隧道墙上”的图案的核心。；Voronoi 的近邻差适合做蜂巢、镶嵌、裂纹和发光窗。；bump 函数的邻域差可以顺便提供边缘线。；把大几何和表面细节分开，会让性能和结构都更稳定。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#520 Server Room / 无贴图的分形科幻通道 shader、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#146 Digital Brain / Voronoi 科技网络纹理、#801 Echeveria II / 程序化多肉莲座花

**边界与注意**

- 几何本体始终是圆柱，墙面凸起主要是法线假象，不是真实轮廓。
- 隧道不会出现真实分叉、洞口或遮挡结构。
- 颜色和发光是艺术化叠加，不是物理材质。

### #912 Vorocracks marble / Voronoi 裂纹 marble 纹理

- 原站：https://www.shadertoy.com/view/Xs3fR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs3fR4-Vorocracks_marble.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Value、Gradient、Perlin 与 Simplex Noise、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。voronoi/voronoiB 通过邻域 cell 搜索得到 Voronoi 距离和 id；noise2/3、fbm2/3、fbm22、mfbm22 提供 2D/3D 噪声和多分形位移。mainImage 里对 CRACK_depth 做层级循环，每层先用 fbm22 扭曲坐标，再取 voronoiB 生成裂纹。 最终颜色通过 tile id/hash、裂纹强度和棋盘式分块混合，形成黑白大理石裂纹。 ### 教学拆解建议 - 标签建议：Voronoi border、crack mask、fbm22 warp、多层裂纹、程序 marble、材质纹理。 - 手册中应区别 voronoi 最近中心距离和 voronoiB 边界距离。 - 可补一个参数表，解释 CRACK_slope/width/profile/depth 各自控制什么。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个 Voronoi 裂纹 marble 纹理。它用 FBM 向量场扭曲 Voronoi 单元边界，再多层叠加裂纹深度，并按块状 id 切换黑白底色，得到分形化的石材裂纹。 学习要点： - Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。 - 在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。 - 多层裂纹深度能生成主裂缝和细裂缝的…

**独特亮点**

Voronoi 边界天然适合做裂纹，距离到边界可直接转为 crack mask。；在 Voronoi 采样前做 FBM domain warp，可以避免人工感直线裂缝。；多层裂纹深度能生成主裂缝和细裂缝的层级。；tile id/hash 可用于棋盘配色、材质随机或局部参数变化。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#612 Frozen Lake / 平面冰湖 shader、#65 Snowy / 纯程序 2D 雪景 shader、#299 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono...

**边界与注意**

- 当前是纯 2D 纹理，没有真实材质法线或体积厚度。
- 黑白棋盘分块很强，作为自然石材使用时需要减弱规则块感。
- 参数多且互相影响，重用时应先固定 Voronoi 裂纹再逐步加 warp。

### #520 Server Room / 无贴图的分形科幻通道 shader

- 原站：https://www.shadertoy.com/view/MdySzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdySzc-Server_Room.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_apollonian_voronoi_server_tunnel_deep）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无贴图的分形科幻通道 shader。它用 Apollonian 式空间折叠生成复杂薄片结构，用矩形 tunnel 保持室内通道轮廓，再用多层 Voronoi 材质生成蓝色蜂巢/线路光纹；raymarch 命中后只用简化双向光照、距离雾、曝光压缩和 gamma，就得到类似“服务器洞穴”的高科技空间。 在学习地图里，它是“分形结构如何服务场景语义”的案例。它说明分形不一定只是抽象图案，也可以被限制在 tunnel 中，成为建筑或科幻室内的表面语言。

**做法拆解**

### 当前代码阅读 map(vec3 p) 同时做分形几何和通道边界。开头把点放入齐次坐标： 然后做 6 次空间折叠和反演式缩放： fract 把空间周期折回单元，-1..1 重映射让它围绕原点重复，q/dot(q,q) 类似球面反演，会把空间压成 Apollonian 风格的细碎结构。q.w 累计缩放，最后 0.25*abs(q.y)/q.w 近似得到分形薄片距离。 通道本体是一个沿 z 方向弯曲的矩形 tunnel： path(z) 只在 x 方向摆动，制造通道横向弯曲。1.0 - max(tun.x,tun.y) 是方形通道边界，和分形薄片取 min 后，两者都可能被射线命中：通道给大结构，分形给墙面/内部细节。 march 是常规 sphere tracing 风格循环： 步长乘 0.75 比标准 t += d 更保守，适合这种不严格 SDF 的折叠距离。 材质 material(p) 是另一个重点。它做 4 层频率递增的 3D Voronoi： 从第二层开始还会采样一个随时间移动的低频 Voronoi v2，用 pow(va*(0.5+vb),4.0) 强化交界线，产生电路/蜂巢发光条纹。最终颜色是： 蓝通道指数最低，所以最容易亮；红通道指数最高，只在极亮处出现。这就是整体蓝色冷光的来源。 光照很简化。相机沿通道前进，key light 在相机前方，正反两个方向各打一层漫反射，再乘 material(pos)。最后 mix(col, vec3(0), 1.0 - exp(-0.6*i)) 做距离黑雾，1-exp(-0.5*col) 做曝光压缩，gamma 校正输出。 ### 教学拆解 建议按六步读： 1…

**独特亮点**

分形折叠可以被放进建筑通道里，用来制造高密度科幻细节。；不严格 SDF 的 fractal distance 适合用小于 1 的步长系数保守前进。；多层 Voronoi 差值 F2-F1 很适合做蜂巢、裂纹、线路和能量脉络。；用不同指数映射 RGB，可以让同一标量材质自然偏向蓝光或红光。；标题语义不一定来自真实模型，材质语言也可以暗示“服务器/数据/电路”。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#612 Frozen Lake / 平面冰湖 shader、#760 anime water splash FX / 动漫风格水花构造案例、#91 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...、#146 Digital Brain / Voronoi 科技网络纹理

**边界与注意**

- 几何不是现实服务器机柜，若要做真实机房还需要模块化 box/线缆/灯条结构。
- map 不是严格 SDF，局部薄片可能需要更小步长才能稳定。
- 材质和几何都由同一位置驱动，缺少明确的物体分区和材质 ID。

### #778 [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图

- 原站：https://www.shadertoy.com/view/wsfXDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/wsfXDS-_TWITCH_Sous_l_ocean.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。voro 基于 Book of Shaders 与 IQ Voronoi lines 思路，先在邻域 cell 中找最近点，再在更大邻域计算边界线距离。blue_grid、green_grid、red_grid、magenta_grid 分别把 Voronoi 线和随机色映射到不同区域。 ground_mask1/2、seaweed_mask、sun_mask 定义场景形状，ground、seaweed、sky、sun 组合不同颜色网格，framed 输出完整画面。moda 用于太阳的径向重复/装饰。 ### 教学拆解建议 - 标签建议：2D 插画、Voronoi lines、stained glass、mask layering、径向重复、Twitch shader。 - 可在手册里分解为 voro lines -> colored grids -> scene masks -> framed composition。 - 应避免归到水体/海洋技术；水下主题主要来自配色和图层语义。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。 学习要点： - 这条是 2D V…

**独特亮点**

Voronoi line 不只适合噪声，也适合彩色玻璃、马赛克和地图分区。；复杂 2D 插画可用 mask 先分层，再给每层套不同程序纹理。；颜色函数按区域拆分，比一个通用 palette 更容易控制画面叙事。；moda/径向重复可用于太阳、花朵、装饰纹样。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#131 Smooth Voronoi Contours / 平滑 Voronoi 等值线示例、#65 Snowy / 纯程序 2D 雪景 shader、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 代码作者自述 messy，函数分层虽清晰但参数比较手工。
- 没有真实光照/折射，水下感完全来自配色和构图。
- 黑色线框很粗，缩小显示时细节会糊成块。

### #527 Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader

- 原站：https://www.shadertoy.com/view/Mld3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mld3Rn-Perspex_Web_Lattice.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_voronoi_heightfield_perspex_quality）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张 texture 作为表面纹理/环境素材。作者注释说明核心是 raymarched second-order Voronoi。Voronoi 计算二阶 Voronoi 值；heightMap 对 Voronoi 值做变形，得到黑色 web lattice 和内部彩色面。m 是高度场距离，nr 从高度场差分出法线和 edge 信息，cAO 做简易环境遮蔽。 材质上，tex3D 根据法线做三平面纹理采样，eMap 用噪声和反射方向伪造环境映射，rotHue 可旋转色相。最终在命中点混合高度图值、纹理、边缘、反射和 specular，让格子像半透明 perspex。 ### 教学拆解建议 - 可抽取一页“Voronoi 从 2D 图案到 height map 的路线”。 - 源码跳转重点为 Voronoi()、heightMap()、nr()、eMap()。 - 授权和外部纹理依赖需在复用说明中保留。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map raymarch 和程序材质组合。 …

**独特亮点**

二阶 Voronoi 的边界差值很适合做网格、裂纹、蜂窝和晶格。；高度场加 edge 参数可以同时控制几何和材质边缘。；假环境映射能显著提升透明/反射材质的立体感。；三平面采样可避免简单平面贴图在斜面上拉伸。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#612 Frozen Lake / 平面冰湖 shader、#330 Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r...、#920 Rolling hills / 低机位草坡 raymarch 场景、#760 anime water splash FX / 动漫风格水花构造案例

**边界与注意**

- 结构是高度场近似，不是真正可穿透的 3D 网格。
- perspex 透明感主要靠反射/颜色欺骗，不是物理折射追踪。
- 视角和尺度固定时效果最好。

### #641 Playing around shader / 实验性 buffer 光斑/分形后处理 shader

- 原站：https://www.shadertoy.com/view/NdscDf
- 深读：[doc](../../../01-深读源文档/逐篇分析/NdscDf-Playing_around_shader.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：4 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：卷积、模糊、Bloom 与邻域核、曝光、Tone Mapping、Gamma 与调色、平铺、极坐标、对称与重复图案、景深、CoC、Bokeh 与镜头采样、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

**做法拆解**

### 当前代码阅读 两 pass：Buffer A 生成原始图案，Image pass 对 Buffer A 做强后处理。Buffer A 里包含大量分形距离估计函数和折叠函数，如 jb、DEmine、sphere_fold、de22、DEeerr、fractal、fractal_de46，但主路径主要通过 lens 函数把 ring、box、jb3 分形项和 Voronoi 点亮叠加。mainImage 对 15 个随机 offset 做旋转和 lens 叠加，形成放射状粒子/光斑。 Image pass 先用 blur2 做 150 点黄金角散布的能量加权模糊，再沿屏幕中心方向做 20 次 RGB 分离采样，制造径向色散。最后经过指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma，把 Buffer A 的亮斑压成高对比图像。 ### 教学拆解建议 - 前端源码入口应标注当前主路径是 lens 和 Image 后期，避免读者误以为所有 DE 函数都参与主效果。 - 可作为“实验草稿型 shader 如何阅读”的案例：先找 main path，再判断未使用/弱使用函数。 - 教学书中可放到 postprocess/color grading 章节，而不是纯分形章节。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例…

**独特亮点**

复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。；黄金角螺旋采样适合做高质量散布 blur/bokeh。；径向 RGB 偏移采样能快速做强烈 chromatic aberration。；保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#265 HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#760 anime water splash FX / 动漫风格水花构造案例、#192 Texture Repetition I / 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数

**边界与注意**

- 原始描述和标签几乎无信息，语义分类只能依赖源码和截图。
- Buffer A 里大量函数是实验残留，可读性和可复用性较弱。
- 后处理非常重，150 次 blur 加 20 次径向采样成本高。

### #65 Snowy / 纯程序 2D 雪景 shader

- 原站：https://www.shadertoy.com/view/4dl3R4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dl3R4-Snowy.md)
- 学习位置：02 随机信号与程序纹理 / Voronoi、Worley 与最近特征点搜索
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_worley_snow_slope_moon_deep）
- 技术标签：fBM、Ridged 与多频分形信号、Value、Gradient、Perlin 与 Simplex Noise、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序 2D 雪景 shader。它用距离场圆形光斑制造虚化月亮，用斜线 mask 加 simplex fbm 做雪坡，用五组 Worley/cellular 点状层生成不同尺度和速度的飘雪；最后把雪坡、光源和雪粒直接加成成冷蓝白色调。它的重点不是物理真实，而是用少量屏幕空间层次快速建立冬季氛围。 在学习地图里，它是“低成本自然氛围”的案例。它说明许多自然场景并不一定先从 3D 建模开始，2D mask、噪声和分层点也能建立可读空间。

**做法拆解**

### 当前代码阅读 代码分三层：噪声工具函数、背景雪坡、飘雪粒子。工具部分包含 stegu 风格 snoise、fbm 和一个简化的 cellular2x2。snoise 用来做连续坡面扰动，cellular2x2 用来生成离散点状雪花。 背景先把屏幕坐标归一化，并修正横纵比： 左上方光源由 distance(uv, suncent) 得到圆形亮度，再用 smoothstep 提取中心高亮： 雪坡不是几何体，而是一个屏幕空间斜线 mask： 之后 fbm(uv*1.5) 参与坡面强度，让边界和亮度不那么机械。这里的 fbm 是 5 octave simplex noise，权重逐层减半，适合生成软起伏，而不是硬颗粒。 飘雪部分是核心。GA 是全局风向/位移，随着时间向左下或右上漂移。每层都调用一次 cellular： cellular2x2 返回最近点距离，1.0 - distance 把中心点变成高值。smoothstep(0.998, 1.0, F1) 是非常窄的阈值，只留下接近 cell center 的白点。五层 F1 到 F5 的区别在于采样尺度、时间速度和亮度权重：尺度越高，雪点越密越小；权重越低，越像远处或虚化层。 A = uv.x - uv.y*0.3 是一个屏幕空间衰减，控制不同区域雪点强度。最后颜色不是材质光照，而是把坡面、光源和五层雪点直接加成： 蓝通道略高、红通道略低，形成冷色雪景。 ### 教学拆解 建议按五步读： 1. 先看 suncent/suns/sunsh，理解左上角大光斑如何被距离函数做出来。 2. 再看 slope，理解一条屏幕空间斜线如何变成雪坡。 3. 再看 fbm 对坡…

**独特亮点**

用 Worley/cellular 的 cell center 作为“随机粒子点”，比手写粒子系统更适合静态片元 shader。；多层不同尺度和速度的点状噪声可以模拟景深、前后景和风向。；屏幕空间斜线 mask 加低频 fbm，可以快速得到雪坡、沙丘、雾线等自然轮廓。；颜色通道轻微偏移能快速建立冷暖气氛。；背景光、坡面和雪粒直接加成，适合插画式氛围画，不适合作为物理材质。

**学习动作**

- 在源码中定位“Voronoi、Worley 与最近特征点搜索”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#13 Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle...、#22 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#9 STARRY NIGHT / 月光星空体积云 shader、#712 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

**边界与注意**

- vec2 GA; 在源码中没有显式初始化，随后用 GA.x -= ... 和 GA.y += ...，严格 GLSL 语义下属于未定义读取；移植时应改成 vec2 GA = vec2(0.0);。
- 雪花没有真实景深卷积，大小差异主要来自 cellular 尺度和亮度权重。
- 坡面只是屏幕空间 mask，不会随相机产生真实视差。
