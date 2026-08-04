# Shadertoy 1000 Shader 学习地图与教学书

生成时间：2026-07-16T11:57:53.343Z

这份书按源码中的主导算法和深读报告中的关键算法组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排技术前置和学习顺序，辅助章节用于交叉索引。

## 使用方法

1. 先按阶段阅读：片元与二维构造 -> 程序信号 -> 射线与 SDF -> 光照体积 -> 屏幕处理 -> 状态模拟 -> 高级积分与完整作品。
2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。
3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。
4. 分类以本地 GLSL 源码、深读报告的简介/关键算法/效果形成和逐篇复核共同判定；人工覆盖只处理边界案例。

## 全书状态

- Shader 总数：1000
- 人工阅读校正：1000
- 已人工读到序号：1000
- 学习阶段：11
- 学习章节：87

## 学习路线总览

### 1. 01 片元语言与二维构造

从像素坐标、标量函数和覆盖率开始，建立不依赖三维场景的 Shader 阅读与构造能力。

本阶段样本：121，人工校正：121

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 坐标归一化、时间动画与程序调色 | 4 | 掌握 fragCoord、宽高比、局部坐标、周期动画和调色板。 |
| Shaping、阈值、Mask 与图层混合 | 10 | 用 step、smoothstep、mix 和标量曲线控制覆盖率与层间合成。 |
| 二维 SDF 基元、布尔组合与轮廓 | 10 | 用圆、盒、多边形和距离布尔构造可组合二维形状。 |
| 线段、Bezier、曲线距离与描边 | 20 | 从点线距离进入曲线求最近点、内外核和矢量描边。 |
| 距离倒数、Glow 与二维发光轮廓 | 3 | 把距离或曲线核映射为光晕、霓虹描边和可控高亮。 |
| 屏幕导数、像素覆盖率与抗锯齿 | 10 | 理解 fwidth、dFdx/dFdy、像素锥和解析带限。 |
| 平铺、极坐标、对称与重复图案 | 30 | 用 fract、mod、atan、镜像和局部格元生成规则图案。 |
| 显式图层、插画构图与 NPR 合成 | 10 | 按稳定层序组织背景、主体、描边、阴影和风格化笔触。 |
| 程序 Sprite、图标与像素资产生成 | 1 | 用对称 Mask、形态规则、调色板和像素层序生成可复用二维资产。 |
| 字形寻址、位图数据与 Shader 排版 | 23 | 理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。 |

### 2. 02 随机信号与程序纹理

从确定性 Hash 到多尺度随机场，掌握无贴图生成纹理与结构的方法。

本阶段样本：124，人工校正：124

| 章节 | 样本数 | 目标 |
|---|---:|---|
| Hash、伪随机与采样序列 | 11 | 理解整数/浮点 Hash、随机种子、维度扩展和分布质量。 |
| Value、Gradient、Perlin 与 Simplex Noise | 15 | 理解格点随机值、插值核、梯度点积和连续噪声重建。 |
| fBM、Ridged 与多频分形信号 | 28 | 掌握频率、振幅、octave、粗糙度和频谱控制。 |
| Domain Warp、湍流与嵌套噪声 | 10 | 用噪声驱动采样域，构造流动、侵蚀和复杂自然纹理。 |
| Voronoi、Worley 与最近特征点搜索 | 34 | 学习邻域候选、最近/次近特征点、边界距离和 Cellular Noise。 |
| Truchet、六边形与结构化格网 | 19 | 用格元语义坐标、局部朝向和连通协议构造重复结构。 |
| 无状态粒子场、视差层与程序星点 | 2 | 用 Hash、格元和深度层直接重建雪、星点、尘埃等粒子外观。 |
| 复平面迭代、Mandelbrot 与 Julia 集 | 5 | 理解逃逸时间、平滑迭代值、导数和二维轨道着色。 |

### 3. 03 相机射线与直接几何查询

建立从屏幕射线到几何命中的最短三维渲染链路。

本阶段样本：51，人工校正：51

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 相机基底、视锥与射线生成 | 1 | 掌握 ray origin/direction、look-at 基底、FOV 和屏幕到世界变换。 |
| 球、平面、盒与解析最近命中 | 17 | 用闭式方程求交并比较最近正根、法线和材质。 |
| 曲线、多项式与特殊隐式面求交 | 2 | 处理胶囊、圆环、Bezier、二次曲面和高阶多项式根。 |
| 高度场步进、割线与单值表面求根 | 2 | 用区间、松弛步进和割线法命中地形、海面等单值表面。 |
| 规则网格 DDA、体素与单元内求交 | 25 | 理解边界时间、步进轴、格元 ID、占据查询和体素表面。 |
| Quadtree、Octree 与层次格网查询 | 4 | 学习递归格元、层级编码、粗到细查询和边界感知推进。 |

### 4. 04 距离场建模与 Raymarching

从距离基元到可维护的程序三维场景，逐步掌握建模、追踪、可见度和加速。

本阶段样本：105，人工校正：105

| 章节 | 样本数 | 目标 |
|---|---:|---|
| SDF 基元与距离函数语义 | 2 | 理解有符号距离、基元公式、尺度和 Lipschitz 直觉。 |
| CSG、Smooth Blend 与距离布尔 | 14 | 组合 union、subtract、intersect、smooth min，并理解距离语义变化。 |
| 材质载荷、对象装配与复杂 Map 查询 | 31 | 让距离、材质 ID、局部参数和对象身份在组合查询中保持同步。 |
| Sphere Tracing、命中条件与法线估计 | 15 | 掌握步长、epsilon、最大距离、有限差分法线和漏步风险。 |
| 距离场重复、格元实例化与局部坐标 | 10 | 用 mod、cell id、有限重复和局部变换生成大规模结构。 |
| 扭曲、弯曲、位移与非严格距离场 | 20 | 理解空间变形、噪声位移、步长收缩和距离误差。 |
| Soft Shadow 与方向可见度步进 | 4 | 沿光源或目标方向复用距离查询，估计阴影、透光和遮挡。 |
| 环境遮蔽、接触探针与步进派生轮廓 | 3 | 沿法线、局部方向或步进历史复查距离场，估计接触遮蔽、厚度和擦边轮廓。 |
| 包围代理、分层查询与混合加速 | 3 | 用解析包围体、粗场和局部高精度查询削减昂贵距离计算。 |
| 模块化 SDF 场景、材质 ID 与镜头组织 | 3 | 阅读多物体、多材质、大型 map/shade 管线和完整场景模块。 |

### 5. 05 空间折叠与分形距离估计

从有限对称变换进入迭代折叠、轨道统计和解析距离估计。

本阶段样本：41，人工校正：41

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 镜像、极坐标折叠与万花筒对称 | 3 | 用有限折叠和反射把局部几何复制成对称结构。 |
| IFS、KIFS 与固定轮数仿射折叠 | 13 | 理解重复 abs/sort/scale/translate 形成的自相似结构。 |
| Mandelbox、Mandelbulb 与分形距离估计 | 17 | 掌握导数尺度、逃逸半径、反演和保守步进。 |
| 轨道陷阱、迭代统计与分形材质 | 8 | 把迭代轨道中的最小值、次数和方向转成颜色与结构。 |

### 6. 06 光照、材质与透明介质

在几何命中基础上逐步加入可见度、纹理、反射、折射和微表面材质。

本阶段样本：103，人工校正：103

| 章节 | 样本数 | 目标 |
|---|---:|---|
| Diffuse、Specular、Rim 与经验补光 | 4 | 用法线、光向和视向组织基础直射光与艺术补光。 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 15 | 从标量场或纹理恢复法线，并在程序表面稳定映射细节。 |
| 镜面反射、环境贴图与二次射线 | 13 | 理解 reflect、环境采样、粗糙反射和有限反弹。 |
| 光学界面、折射、Fresnel 与全反射 | 33 | 掌握 IOR、反射/折射分流、内外法线和全反射。 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 9 | 处理介质内部路径、出射、路径长度吸收、晶体与多波长方向。 |
| 多层透明、Alpha 顺序与薄表面合成 | 1 | 处理多个透明命中、预乘 Alpha、层序和内部体积。 |
| 厚度、背光与次表面散射近似 | 16 | 用内部探针、厚度和吸收近似蜡、皮肤、玉石与有机材质。 |
| GGX 微表面、PBR 与环境光照 | 12 | 理解 D/G/F、roughness、metallic、能量守恒和 IBL。 |

### 7. 07 体积场与自然现象

学习沿射线采样密度、光学深度和程序场，并把这些方法应用到云雾、能量、水和地形。

本阶段样本：160，人工校正：160

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 密度采样、吸收与前到后体积合成 | 6 | 掌握固定步长、alpha/transmittance、提前终止和步长依赖。 |
| 体积受光、阴影密度与发光载荷 | 3 | 在主射线样本上估计光向密度、散射和程序载荷。 |
| 云、烟、雾的多尺度密度场 | 18 | 组织边界、LOD、fBM 密度、风场和平流外观。 |
| 光学深度、大气散射与行星天空 | 10 | 理解视线/光线双积分、Rayleigh/Mie 和行星壳层。 |
| 火焰、等离子与燃烧密度场 | 25 | 用密度、温度、黑体色和沿程累积组织火焰、爆炸、太阳表面与等离子体。 |
| 闪电、极光、霓虹与发光能量线 | 23 | 用曲线邻近度、程序电弧、分层光带和 glow 载荷制造细长自发光现象。 |
| 程序地形、LOD 与大尺度景观 | 13 | 组合高度场、分形噪声、远近层级、雾和植被代理。 |
| 波面、海洋、水滴与水面光学 | 33 | 学习波谱/多频波、高度求交、法线、Fresnel 和水下吸收。 |
| 星空、星云、行星与弯曲射线路径 | 29 | 组织大尺度程序场、星体层次、吸积盘和非直线射线近似。 |

### 8. 08 纹理采样与屏幕空间处理

从一次纹理读取进入邻域过滤、镜头效果、时域重建和显示风格。

本阶段样本：84，人工校正：84

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 纹理坐标、过滤、LOD 与重采样 | 10 | 理解 sampler、UV、mipmap、textureGrad/Lod 和采样域变换。 |
| Gaussian Splat、点基重构与椭圆核 | 1 | 理解点/椭圆基元、协方差或轴向参数、排序近似和加权重构。 |
| 卷积、模糊、Bloom 与邻域核 | 18 | 掌握 separable blur、权重核、半径、降采样和高亮提取。 |
| 屏幕空间扭曲、折射与法线偏移 | 2 | 用标量场或法线重映射背景采样坐标。 |
| 梯度导向滤镜、轮廓扩散与图像 NPR | 1 | 根据亮度梯度、边缘和方向场对图像或视频进行水彩、油画和卡通化。 |
| 景深、CoC、Bokeh 与镜头采样 | 18 | 理解焦平面、弥散圈、孔径采样和前后景遮挡。 |
| 运动模糊、重投影与时域屏幕效果 | 17 | 根据运动代理、相机路径或历史 UV 聚合时间样本。 |
| 曝光、Tone Mapping、Gamma 与调色 | 3 | 建立从 HDR 线性颜色到显示颜色的稳定链路。 |
| Dithering、量化与抗色带噪声 | 4 | 比较 ordered、hash、blue-noise、误差扩散与不同 PDF 的量化误差分布。 |
| CRT、Glitch、像素化与显示设备模拟 | 10 | 用扫描线、色散、量化、反馈破坏和低分辨率画布模拟显示风格。 |

### 9. 09 多 Pass、反馈状态与模拟

把纹理从图像资源提升为跨帧状态容器，学习迭代求解和数据生命周期。

本阶段样本：62，人工校正：62

| 章节 | 样本数 | 目标 |
|---|---:|---|
| Buffer 管线、反馈初始化与状态生命周期 | 18 | 掌握 pass 依赖、首帧初始化、ping-pong 和历史有效性。 |
| 状态纹理布局、寻址与紧凑数据结构 | 7 | 用固定纹素、线性化索引和分段区域存储结构化状态。 |
| 反向平流、反馈拖尾与自平流场 | 7 | 从速度场回采样上一帧，理解耗散、注入和数值扩散。 |
| 流体压力、散度、旋度与固定子步 | 14 | 理解 advection、divergence、pressure projection、vorticity confinement。 |
| 反应扩散、元胞自动机与邻域迭代 | 6 | 用局部邻域规则迭代标量/离散状态并控制稳定性。 |
| 粒子状态更新、邻域与屏幕贡献 | 6 | 学习粒子位置/速度打包、更新、碰撞、排序替代和拖尾。 |
| 网格波、布料与约束物理 | 3 | 用固定网格和多子步更新位移、速度、弹簧或波动状态。 |
| Jump Flood、距离变换与并行图像算法 | 1 | 理解步幅递减、邻域传播、最近种子和 GPU 并行图算法。 |

### 10. 10 交互、音频与 Shader 应用

学习输入、媒体和状态如何把纯画面变成可操作工具、游戏或音画系统。

本阶段样本：93，人工校正：93

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 鼠标、键盘与交互状态 | 5 | 正确解释 iMouse、键盘纹理、按下/边沿/切换状态和输入注入。 |
| Shader GUI、编辑器与可视化工具 | 10 | 组织控件命中、布局、文字、参数编辑和工具状态。 |
| 小游戏、规则系统与状态机 | 11 | 在有限纹理状态中实现游戏规则、碰撞、实体和关卡更新。 |
| 音频纹理、频谱分析与音画映射 | 31 | 读取频谱/波形，把频段、包络和节拍稳定映射到视觉参数。 |
| Sound Pass、振荡器与程序编曲 | 29 | 按采样时间合成振荡器、包络、节拍、小节和多声部。 |
| 姿态数据、程序角色与 Shader 动画 | 2 | 解码关键点或姿态数据，用胶囊/曲线重建角色并组织时间动画。 |
| Cubemap、视频、体纹理与外部数据解码 | 5 | 理解外部资源的坐标、颜色空间、分页、紧凑静态数据和依赖边界。 |

### 11. 11 随机积分、优化与完整作品

在已有几何、材质、状态知识上学习随机光传输、缓存、性能预算和跨模块作品组织。

本阶段样本：56，人工校正：56

| 章节 | 样本数 | 目标 |
|---|---:|---|
| 随机采样、跨帧累积与历史有效性 | 2 | 理解采样抖动、运行平均、重置条件、重投影和方差。 |
| Monte Carlo 方向采样与重要性分布 | 2 | 掌握半球/球面采样、PDF、吞吐量和无偏估计。 |
| 固定反弹路径追踪与材质散射 | 20 | 组织最近命中、BSDF 采样、吞吐量、俄罗斯轮盘赌和环境贡献。 |
| MIS、显式光源采样与光谱传输 | 7 | 理解多策略权重、直接光、波长采样、色散和显示重建。 |
| 预计算缓存、昂贵查询复用与加速层 | 10 | 识别可缓存的场、查找表、代理数据和空间/时间复用。 |
| 性能预算、压缩表达与 Demoscene | 10 | 理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。 |
| 完整 Demo 的模块、镜头与叙事组织 | 5 | 综合相机、几何、材质、体积、后期、时间轴和性能预算。 |

## 分卷目录

| 分卷 | 样本数 | 内容 |
|---|---:|---|
| [第 1 卷：01 片元语言与二维构造](学习书分卷/01-片元语言与二维构造.md) | 121 | 从像素坐标、标量函数和覆盖率开始，建立不依赖三维场景的 Shader 阅读与构造能力。 |
| [第 2 卷：02 随机信号与程序纹理](学习书分卷/02-随机信号与程序纹理.md) | 124 | 从确定性 Hash 到多尺度随机场，掌握无贴图生成纹理与结构的方法。 |
| [第 3 卷：03 相机射线与直接几何查询](学习书分卷/03-相机射线与直接几何查询.md) | 51 | 建立从屏幕射线到几何命中的最短三维渲染链路。 |
| [第 4 卷：04 距离场建模与 Raymarching](学习书分卷/04-距离场建模与Raymarching.md) | 105 | 从距离基元到可维护的程序三维场景，逐步掌握建模、追踪、可见度和加速。 |
| [第 5 卷：05 空间折叠与分形距离估计](学习书分卷/05-空间折叠与分形距离估计.md) | 41 | 从有限对称变换进入迭代折叠、轨道统计和解析距离估计。 |
| [第 6 卷：06 光照、材质与透明介质](学习书分卷/06-光照材质与透明介质.md) | 103 | 在几何命中基础上逐步加入可见度、纹理、反射、折射和微表面材质。 |
| [第 7 卷：07 体积场与自然现象](学习书分卷/07-体积场与自然现象.md) | 160 | 学习沿射线采样密度、光学深度和程序场，并把这些方法应用到云雾、能量、水和地形。 |
| [第 8 卷：08 纹理采样与屏幕空间处理](学习书分卷/08-纹理采样与屏幕空间处理.md) | 84 | 从一次纹理读取进入邻域过滤、镜头效果、时域重建和显示风格。 |
| [第 9 卷：09 多 Pass、反馈状态与模拟](学习书分卷/09-多Pass反馈状态与模拟.md) | 62 | 把纹理从图像资源提升为跨帧状态容器，学习迭代求解和数据生命周期。 |
| [第 10 卷：10 交互、音频与 Shader 应用](学习书分卷/10-交互音频与Shader应用.md) | 93 | 学习输入、媒体和状态如何把纯画面变成可操作工具、游戏或音画系统。 |
| [第 11 卷：11 随机积分、优化与完整作品](学习书分卷/11-随机积分优化与完整作品.md) | 56 | 在已有几何、材质、状态知识上学习随机光传输、缓存、性能预算和跨模块作品组织。 |
| [附录 A：全部 Shader 按原始热度序号排列](学习书分卷/附录-全量Shader索引.md) | 1000 | 全量索引，适合按原始热门顺序查找。 |

## 深度教学手册

轻量分卷用于快速浏览；真正的学习与拆解入口在 [深度教学手册](深度教学手册/说明.md)。
这套手册按 87 个学习章节拆分，每章包含技术分布、同类 shader 合并阅读、案例做法拆解、独特亮点和对照阅读。

## 人工阅读校正样本

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 1 | Undulating Urchin / 彩色极坐标管束 shader | 平铺、极坐标、对称与重复图案 | 3 | core | 87 | [doc](../01-深读源文档/逐篇分析/332XWd-Undulating_Urchin.md) |
| 2 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 扭曲、弯曲、位移与非严格距离场 | 3 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md) |
| 3 | Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | Sphere Tracing、命中条件与法线估计 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md) |
| 4 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | Mandelbox、Mandelbulb 与分形距离估计 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/3c2fz1-Root_Sanctum.md) |
| 5 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 星空、星云、行星与弯曲射线路径 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md) |
| 6 | Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 波面、海洋、水滴与水面光学 | 5 | capstone | 89 | [doc](../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 7 | Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 运动模糊、重投影与时域屏幕效果 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md) |
| 8 | GRIS Pause Menu / 键盘驱动的极简暂停菜单 | Shader GUI、编辑器与可视化工具 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md) |
| 9 | STARRY NIGHT / 月光星空体积云 shader | Voronoi、Worley 与最近特征点搜索 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/3dlfWs-STARRY_NIGHT.md) |
| 10 | GLSL Auto Tetris / GPU framebuffer Tetris 状态机 shader | 小游戏、规则系统与状态机 | 5 | capstone | 94 | [doc](../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md) |
| 11 | Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader | fBM、Ridged 与多频分形信号 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/3dtBWX-Cube_Circle_Sketch.md) |
| 12 | Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | 材质载荷、对象装配与复杂 Map 查询 | 3 | core | 88 | [doc](../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md) |
| 13 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | Voronoi、Worley 与最近特征点搜索 | 4 | reference | 96 | [doc](../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 14 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 景深、CoC、Bokeh 与镜头采样 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/3dXGWB-Stop_Motion_Fox.md) |
| 15 | Protean clouds / 完全程序化的三维体积云/星云 shader | 云、烟、雾的多尺度密度场 | 4 | advanced | 91 | [doc](../01-深读源文档/逐篇分析/3l23Rh-Protean_clouds.md) |
| 16 | Marble Marcher: SE / 把 Marble Marcher 移植到 Shadertoy... | 小游戏、规则系统与状态机 | 5 | capstone | 95 | [doc](../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md) |
| 17 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | 材质载荷、对象装配与复杂 Map 查询 | 3 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md) |
| 18 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | Mandelbox、Mandelbulb 与分形距离估计 | 4 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 19 | GLOW TUTORIAL / 极简 glow 教学 shader | 卷积、模糊、Bloom 与邻域核 | 1 | tutorial | 95 | [doc](../01-深读源文档/逐篇分析/3s3GDn-GLOW_TUTORIAL.md) |
| 20 | [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 卷积、模糊、Bloom 与邻域核 | 5 | reference | 91 | [doc](../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 21 | Even faster procedural ocean / 追求速度的单 pass 程序海面 | 波面、海洋、水滴与水面光学 | 3 | tutorial | 95 | [doc](../01-深读源文档/逐篇分析/3scfD7-Even_faster_procedural_ocean.md) |
| 22 | VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | Voronoi、Worley 与最近特征点搜索 | 5 | reference | 97 | [doc](../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md) |
| 23 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 固定反弹路径追踪与材质散射 | 4 | case-study | 90 | [doc](../01-深读源文档/逐篇分析/3sXyRN-Corridor_Travel.md) |
| 24 | CineShader Lava / 简洁的 CineShader raymarch 模板 | CSG、Smooth Blend 与距离布尔 | 2 | core | 89 | [doc](../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md) |
| 25 | UI noise halo / UI 风格的噪声发光环 | 距离倒数、Glow 与二维发光轮廓 | 2 | core | 88 | [doc](../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md) |
| 26 | Biological Particles / 高度压缩的多缓冲生态模拟 | Buffer 管线、反馈初始化与状态生命周期 | 5 | reference | 96 | [doc](../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md) |
| 27 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 光学界面、折射、Fresnel 与全反射 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md) |
| 28 | PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | GGX 微表面、PBR 与环境光照 | 5 | reference | 98 | [doc](../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md) |
| 29 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | Mandelbox、Mandelbulb 与分形距离估计 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/3tsyzl-Julia_-_Quaternion_3.md) |
| 30 | crumpledWave / 极简坐标反馈 shader | Domain Warp、湍流与嵌套噪声 | 1 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/3ttSzr-crumpledWave.md) |
| 31 | Hologram Boxes / 全息沙盘式 raymarch 场景 | Value、Gradient、Perlin 与 Simplex Noise | 3 | core | 87 | [doc](../01-深读源文档/逐篇分析/3tX3R4-Hologram_Boxes.md) |
| 32 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | 球、平面、盒与解析最近命中 | 4 | advanced | 90 | [doc](../01-深读源文档/逐篇分析/3tXXRn-Tentacle_Object.md) |
| 33 | Crowdy waves 2 / 多 buffer 的 Voronoi 粒子追踪 shader | 粒子状态更新、邻域与屏幕贡献 | 5 | advanced | 91 | [doc](../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md) |
| 34 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | 闪电、极光、霓虹与发光能量线 | 2 | core | 87 | [doc](../01-深读源文档/逐篇分析/3XdXRr-Just_another_cube.md) |
| 35 | 3D Fire [340] / 340 字符级 3D 火焰 raymarch | 火焰、等离子与燃烧密度场 | 3 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/3XXSWS-3D_Fire_340_.md) |
| 36 | Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | 镜面反射、环境贴图与二次射线 | 3 | case-study | 88 | [doc](../01-深读源文档/逐篇分析/43jXWt-Saturday_weirdness.md) |
| 37 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 平铺、极坐标、对称与重复图案 | 3 | core | 88 | [doc](../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 38 | Basic Color Picker / Shadertoy 内可复用 HSV 取色器 | Shader GUI、编辑器与可视化工具 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md) |
| 39 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 平铺、极坐标、对称与重复图案 | 2 | case-study | 86 | [doc](../01-深读源文档/逐篇分析/4ctcRl-Segmented_spiral_whirlpool.md) |
| 40 | Hexagon X5 / log-polar 六边形 Truchet 图案 shader | Truchet、六边形与结构化格网 | 2 | core | 88 | [doc](../01-深读源文档/逐篇分析/4cVfWG-Hexagon_X5.md) |
| 41 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | 距离场重复、格元实例化与局部坐标 | 5 | reference | 93 | [doc](../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md) |
| 42 | Bokeh disc / 圆盘 bokeh 后处理 shader | 景深、CoC、Bokeh 与镜头采样 | 3 | tutorial | 91 | [doc](../01-深读源文档/逐篇分析/4d2Xzw-Bokeh_disc.md) |
| 43 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 光学界面、折射、Fresnel 与全反射 | 4 | core | 91 | [doc](../01-深读源文档/逐篇分析/4d3GW7-2015_12_12.md) |
| 44 | Spherical polyhedra / 球面正多面体投影 demo | 球、平面、盒与解析最近命中 | 3 | tutorial | 89 | [doc](../01-深读源文档/逐篇分析/4dBXWD-Spherical_polyhedra.md) |
| 45 | expansive reaction-diffusion / 这是一个“扩张式反应扩散”案例 | 反应扩散、元胞自动机与邻域迭代 | 4 | advanced | 86 | [doc](../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) |
| 46 | Stockholms Ström / 水流高度场 shader | 波面、海洋、水滴与水面光学 | 4 | core | 91 | [doc](../01-深读源文档/逐篇分析/4dd3Rl-Stockholms_Str_m.md) |
| 47 | stochastic path tracer v1 / 教学型随机路径追踪器 | 固定反弹路径追踪与材质散射 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/4ddcRn-stochastic_path_tracer_v1.md) |
| 48 | The Sanctuary / “氛围音乐驱动视觉”的代表样本 | Sound Pass、振荡器与程序编曲 | 5 | reference | 94 | [doc](../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md) |
| 49 | Fur Space 3 / 用重复横截面和半透明累积构造的空间光丝 shader | 扭曲、弯曲、位移与非严格距离场 | 1 | case-study | 82 | [doc](../01-深读源文档/逐篇分析/4ddSDS-Fur_Space_3.md) |
| 50 | Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader | fBM、Ridged 与多频分形信号 | 3 | core | 89 | [doc](../01-深读源文档/逐篇分析/4ddXW4-Noise_3D_Fly_Through.md) |
| 51 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | Voronoi、Worley 与最近特征点搜索 | 4 | core | 90 | [doc](../01-深读源文档/逐篇分析/4df3DS-Infinite_City.md) |
| 52 | Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader | 复平面迭代、Mandelbrot 与 Julia 集 | 2 | tutorial | 90 | [doc](../01-深读源文档/逐篇分析/4df3Rn-Mandelbrot_-_smooth.md) |
| 53 | Voxel Edges / 体素边缘检测 shader | 规则网格 DDA、体素与单元内求交 | 3 | core | 84 | [doc](../01-深读源文档/逐篇分析/4dfGzs-Voxel_Edges.md) |
| 54 | 2d signed distance functions / 2D SDF 教程型 shader | 二维 SDF 基元、布尔组合与轮廓 | 2 | tutorial | 96 | [doc](../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md) |
| 55 | 2D Cloth / 极简 2D Verlet 布料模拟 | 网格波、布料与约束物理 | 3 | tutorial | 92 | [doc](../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md) |
| 56 | Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader | 平铺、极坐标、对称与重复图案 | 1 | case-study | 84 | [doc](../01-深读源文档/逐篇分析/4dGGzc-Flower_of_life_RGB.md) |
| 57 | Re-entry / 单 pass 的重返大气体积火球 | 火焰、等离子与燃烧密度场 | 4 | core | 92 | [doc](../01-深读源文档/逐篇分析/4dGyRh-Re-entry.md) |
| 58 | Raymarched Surface Displacement / raymarched 纹理位移表面示例 | 差分凹凸、Triplanar 与无 UV 纹理投影 | 3 | tutorial | 91 | [doc](../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 59 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 规则网格 DDA、体素与单元内求交 | 5 | reference | 95 | [doc](../01-深读源文档/逐篇分析/4djGWR-Rounded_Voxels.md) |
| 60 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 环境遮蔽、接触探针与步进派生轮廓 | 2 | tutorial | 94 | [doc](../01-深读源文档/逐篇分析/4djSDy-Sphere_-_occlusion.md) |
