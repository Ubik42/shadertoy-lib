# Shader 技术学习路径审计

## 结论

- 已分类 Shader：1000。
- 实际读取 GLSL pass：1812。
- 技术章节：87，已使用 86。
- 含公共逻辑引用：863。
- 人工路径覆写：64。
- 低置信度：167；接近候选：221。
- 缺少主章节源码正则证据：673；这不等于未读源码，复杂度与报告仍使用了完整源码。
- 稀疏章节（少于 4 篇）：21；过大章节（超过 35 篇）：0。

## 章节分布

| 顺序 | 技术章节 | 数量 |
| ---: | --- | ---: |
| 101 | 坐标归一化、时间动画与程序调色 | 4 |
| 102 | Shaping、阈值、Mask 与图层混合 | 10 |
| 103 | 二维 SDF 基元、布尔组合与轮廓 | 10 |
| 104 | 线段、Bezier、曲线距离与描边 | 20 |
| 105 | 距离倒数、Glow 与二维发光轮廓 | 3 |
| 106 | 屏幕导数、像素覆盖率与抗锯齿 | 10 |
| 107 | 平铺、极坐标、对称与重复图案 | 30 |
| 108 | 显式图层、插画构图与 NPR 合成 | 10 |
| 109 | 程序 Sprite、图标与像素资产生成 | 1 |
| 110 | 字形寻址、位图数据与 Shader 排版 | 23 |
| 201 | Hash、伪随机与采样序列 | 11 |
| 202 | Value、Gradient、Perlin 与 Simplex Noise | 16 |
| 203 | fBM、Ridged 与多频分形信号 | 28 |
| 204 | Domain Warp、湍流与嵌套噪声 | 10 |
| 205 | Voronoi、Worley 与最近特征点搜索 | 34 |
| 206 | Truchet、六边形与结构化格网 | 19 |
| 207 | 无状态粒子场、视差层与程序星点 | 2 |
| 208 | 复平面迭代、Mandelbrot 与 Julia 集 | 5 |
| 302 | 球、平面、盒与解析最近命中 | 17 |
| 303 | 曲线、多项式与特殊隐式面求交 | 2 |
| 304 | 高度场步进、割线与单值表面求根 | 2 |
| 305 | 规则网格 DDA、体素与单元内求交 | 25 |
| 306 | Quadtree、Octree 与层次格网查询 | 4 |
| 401 | SDF 基元与距离函数语义 | 2 |
| 402 | CSG、Smooth Blend 与距离布尔 | 14 |
| 403 | 材质载荷、对象装配与复杂 Map 查询 | 31 |
| 404 | Sphere Tracing、命中条件与法线估计 | 15 |
| 405 | 距离场重复、格元实例化与局部坐标 | 10 |
| 406 | 扭曲、弯曲、位移与非严格距离场 | 20 |
| 407 | Soft Shadow 与方向可见度步进 | 4 |
| 408 | 环境遮蔽、接触探针与步进派生轮廓 | 3 |
| 409 | 包围代理、分层查询与混合加速 | 3 |
| 410 | 模块化 SDF 场景、材质 ID 与镜头组织 | 3 |
| 501 | 镜像、极坐标折叠与万花筒对称 | 3 |
| 502 | IFS、KIFS 与固定轮数仿射折叠 | 13 |
| 503 | Mandelbox、Mandelbulb 与分形距离估计 | 17 |
| 504 | 轨道陷阱、迭代统计与分形材质 | 8 |
| 601 | Diffuse、Specular、Rim 与经验补光 | 4 |
| 602 | 差分凹凸、Triplanar 与无 UV 纹理投影 | 15 |
| 603 | 镜面反射、环境贴图与二次射线 | 14 |
| 604 | 光学界面、折射、Fresnel 与全反射 | 33 |
| 605 | 实体玻璃、内部追踪、Beer 吸收与色散 | 9 |
| 606 | 多层透明、Alpha 顺序与薄表面合成 | 1 |
| 607 | 厚度、背光与次表面散射近似 | 16 |
| 608 | GGX 微表面、PBR 与环境光照 | 12 |
| 701 | 密度采样、吸收与前到后体积合成 | 6 |
| 702 | 体积受光、阴影密度与发光载荷 | 3 |
| 703 | 云、烟、雾的多尺度密度场 | 18 |
| 704 | 光学深度、大气散射与行星天空 | 10 |
| 705 | 火焰、等离子与燃烧密度场 | 25 |
| 706 | 闪电、极光、霓虹与发光能量线 | 23 |
| 707 | 程序地形、LOD 与大尺度景观 | 13 |
| 708 | 波面、海洋、水滴与水面光学 | 33 |
| 709 | 星空、星云、行星与弯曲射线路径 | 29 |
| 801 | 纹理坐标、过滤、LOD 与重采样 | 10 |
| 802 | Gaussian Splat、点基重构与椭圆核 | 1 |
| 803 | 卷积、模糊、Bloom 与邻域核 | 18 |
| 804 | 屏幕空间扭曲、折射与法线偏移 | 2 |
| 805 | 梯度导向滤镜、轮廓扩散与图像 NPR | 1 |
| 806 | 景深、CoC、Bokeh 与镜头采样 | 18 |
| 807 | 运动模糊、重投影与时域屏幕效果 | 17 |
| 808 | 曝光、Tone Mapping、Gamma 与调色 | 3 |
| 809 | Dithering、量化与抗色带噪声 | 4 |
| 810 | CRT、Glitch、像素化与显示设备模拟 | 9 |
| 901 | Buffer 管线、反馈初始化与状态生命周期 | 18 |
| 902 | 状态纹理布局、寻址与紧凑数据结构 | 7 |
| 903 | 反向平流、反馈拖尾与自平流场 | 7 |
| 904 | 流体压力、散度、旋度与固定子步 | 14 |
| 905 | 反应扩散、元胞自动机与邻域迭代 | 6 |
| 906 | 粒子状态更新、邻域与屏幕贡献 | 6 |
| 907 | 网格波、布料与约束物理 | 3 |
| 908 | Jump Flood、距离变换与并行图像算法 | 1 |
| 1001 | 鼠标、键盘与交互状态 | 5 |
| 1002 | Shader GUI、编辑器与可视化工具 | 10 |
| 1003 | 小游戏、规则系统与状态机 | 11 |
| 1004 | 音频纹理、频谱分析与音画映射 | 31 |
| 1005 | Sound Pass、振荡器与程序编曲 | 29 |
| 1006 | 姿态数据、程序角色与 Shader 动画 | 2 |
| 1007 | Cubemap、视频、体纹理与外部数据解码 | 5 |
| 1101 | 随机采样、跨帧累积与历史有效性 | 2 |
| 1102 | Monte Carlo 方向采样与重要性分布 | 2 |
| 1103 | 固定反弹路径追踪与材质散射 | 20 |
| 1104 | MIS、显式光源采样与光谱传输 | 7 |
| 1105 | 预计算缓存、昂贵查询复用与加速层 | 10 |
| 1106 | 性能预算、压缩表达与 Demoscene | 10 |
| 1107 | 完整 Demo 的模块、镜头与叙事组织 | 5 |

## 需要逐篇复核

| Shader | 当前章节 | 置信度 | 源码行 / Pass | 前三候选 |
| --- | --- | ---: | ---: | --- |
| 33cGDj Clearly a bug | 扭曲、弯曲、位移与非严格距离场 | 0.53 | 28 / 1 | 扭曲、弯曲、位移与非严格距离场 58 / 闪电、极光、霓虹与发光能量线 55 / 体积受光、阴影密度与发光载荷 53 |
| WdB3Dw Bubble rings | 闪电、极光、霓虹与发光能量线 | 0.53 | 94 / 1 | 闪电、极光、霓虹与发光能量线 55 / 体积受光、阴影密度与发光载荷 53 / 火焰、等离子与燃烧密度场 49 |
| ldcSDB Anisotropic Blur Image Warp | 反向平流、反馈拖尾与自平流场 | 0.53 | 197 / 3 | 反向平流、反馈拖尾与自平流场 115 / 显式图层、插画构图与 NPR 合成 109 / Buffer 管线、反馈初始化与状态生命周期 84 |
| ltlSWf Flux Core | 闪电、极光、霓虹与发光能量线 | 0.54 | 461 / 1 | 闪电、极光、霓虹与发光能量线 65 / 卷积、模糊、Bloom 与邻域核 60 / 平铺、极坐标、对称与重复图案 58 |
| lcfXD8 kbmarcher genuary14 2024 | 性能预算、压缩表达与 Demoscene | 0.54 | 35 / 1 | 性能预算、压缩表达与 Demoscene 39 / CRT、Glitch、像素化与显示设备模拟 36 / Sphere Tracing、命中条件与法线估计 25 |
| MtdSWS Industrial Complex | 平铺、极坐标、对称与重复图案 | 0.55 | 239 / 1 | 平铺、极坐标、对称与重复图案 44 / 扭曲、弯曲、位移与非严格距离场 44 / 预计算缓存、昂贵查询复用与加速层 43 |
| MfVfz3 大龙猫 - Tunnel Cable | 扭曲、弯曲、位移与非严格距离场 | 0.55 | 55 / 1 | 扭曲、弯曲、位移与非严格距离场 58 / Sphere Tracing、命中条件与法线估计 50 / Hash、伪随机与采样序列 38 |
| XsSGzG AsciiArt Teapot -  1117ch | Cubemap、视频、体纹理与外部数据解码 | 0.55 | 28 / 1 | Cubemap、视频、体纹理与外部数据解码 67 / 线段、Bezier、曲线距离与描边 60 / 字形寻址、位图数据与 Shader 排版 58 |
| W3V3zR Snub Polygon Raymarch Traversal | 距离场重复、格元实例化与局部坐标 | 0.56 | 411 / 2 | 距离场重复、格元实例化与局部坐标 63 / 扭曲、弯曲、位移与非严格距离场 53 / 规则网格 DDA、体素与单元内求交 52 |
| 3s3GDn GLOW TUTORIAL | 卷积、模糊、Bloom 与邻域核 | 0.56 | 11 / 2 | 卷积、模糊、Bloom 与邻域核 67 / 曝光、Tone Mapping、Gamma 与调色 56 / 预计算缓存、昂贵查询复用与加速层 35 |
| MlXSWX Abstract Corridor | 扭曲、弯曲、位移与非严格距离场 | 0.57 | 116 / 1 | 扭曲、弯曲、位移与非严格距离场 58 / Sphere Tracing、命中条件与法线估计 47 / 相机基底、视锥与射线生成 43 |
| MdG3Dd Synaptic | 粒子状态更新、邻域与屏幕贡献 | 0.57 | 102 / 3 | 粒子状态更新、邻域与屏幕贡献 99 / 状态纹理布局、寻址与紧凑数据结构 96 / 反向平流、反馈拖尾与自平流场 74 |
| 4ljSRR Gabor^2 | Cubemap、视频、体纹理与外部数据解码 | 0.57 | 153 / 1 | Cubemap、视频、体纹理与外部数据解码 67 / 字形寻址、位图数据与 Shader 排版 52 / 性能预算、压缩表达与 Demoscene 39 |
| Ms2fWW [SH17B] HellCarting | 完整 Demo 的模块、镜头与叙事组织 | 0.57 | 31 / 1 | 完整 Demo 的模块、镜头与叙事组织 68 / 运动模糊、重投影与时域屏幕效果 55 / 扭曲、弯曲、位移与非严格距离场 35 |
| lssGRM Angels | 镜像、极坐标折叠与万花筒对称 | 0.58 | 166 / 1 | 镜像、极坐标折叠与万花筒对称 74 / 平铺、极坐标、对称与重复图案 68 / 距离场重复、格元实例化与局部坐标 63 |
| wdVGD3 Abandoned Construction | 扭曲、弯曲、位移与非严格距离场 | 0.60 | 319 / 1 | 扭曲、弯曲、位移与非严格距离场 81 / 云、烟、雾的多尺度密度场 80 / MIS、显式光源采样与光谱传输 76 |
| tt2XzG Sphere Gears | 包围代理、分层查询与混合加速 | 0.60 | 323 / 2 | 包围代理、分层查询与混合加速 95 / 材质载荷、对象装配与复杂 Map 查询 94 / 平铺、极坐标、对称与重复图案 91 |
| ld3GWS Magic Particles Multi-Pass | 粒子状态更新、邻域与屏幕贡献 | 0.60 | 173 / 2 | 粒子状态更新、邻域与屏幕贡献 99 / 运动模糊、重投影与时域屏幕效果 83 / 反向平流、反馈拖尾与自平流场 74 |
| ttBcWm Everflow | 粒子状态更新、邻域与屏幕贡献 | 0.60 | 265 / 5 | 粒子状态更新、邻域与屏幕贡献 86 / Buffer 管线、反馈初始化与状态生命周期 73 / Diffuse、Specular、Rim 与经验补光 43 |
| MdcXzn Geomechanical | Truchet、六边形与结构化格网 | 0.61 | 477 / 1 | Truchet、六边形与结构化格网 92 / GGX 微表面、PBR 与环境光照 90 / Sphere Tracing、命中条件与法线估计 69 |
| tlXSzB Triangulated Heightfield Trick 2 | 高度场步进、割线与单值表面求根 | 0.61 | 155 / 2 | 高度场步进、割线与单值表面求根 62 / 线段、Bezier、曲线距离与描边 60 / Sphere Tracing、命中条件与法线估计 50 |
| wtcSzN DVD Bounce | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.61 | 204 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 85 / 音频纹理、频谱分析与音画映射 83 / Shaping、阈值、Mask 与图层混合 52 |
| ldl3zN Piano | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.61 | 354 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 128 / 材质载荷、对象装配与复杂 Map 查询 123 / 距离场重复、格元实例化与局部坐标 104 |
| Xsd3DB Wave Propagation Effect | 流体压力、散度、旋度与固定子步 | 0.61 | 82 / 3 | 流体压力、散度、旋度与固定子步 91 / Buffer 管线、反馈初始化与状态生命周期 73 / 扭曲、弯曲、位移与非严格距离场 58 |
| ts33DS Branching Paths | 流体压力、散度、旋度与固定子步 | 0.61 | 148 / 5 | 流体压力、散度、旋度与固定子步 91 / Buffer 管线、反馈初始化与状态生命周期 73 / 反应扩散、元胞自动机与邻域迭代 32 |
| XdSGDc Rainy London | 音频纹理、频谱分析与音画映射 | 0.61 | 257 / 1 | 音频纹理、频谱分析与音画映射 53 / 预计算缓存、昂贵查询复用与加速层 43 / Diffuse、Specular、Rim 与经验补光 41 |
| MdGfzh Himalayas | 随机采样、跨帧累积与历史有效性 | 0.61 | 659 / 6 | 随机采样、跨帧累积与历史有效性 105 / 云、烟、雾的多尺度密度场 102 / 预计算缓存、昂贵查询复用与加速层 90 |
| lX2GzD MountainBytes: PPPP 4KiB Windows | 预计算缓存、昂贵查询复用与加速层 | 0.61 | 398 / 4 | 预计算缓存、昂贵查询复用与加速层 121 / 星空、星云、行星与弯曲射线路径 117 / 音频纹理、频谱分析与音画映射 94 |
| ltfXzj [SIG15] sigmoids n sines | 线段、Bezier、曲线距离与描边 | 0.62 | 73 / 1 | 线段、Bezier、曲线距离与描边 52 / 平铺、极坐标、对称与重复图案 47 / Shaping、阈值、Mask 与图层混合 41 |
| 4slGzn Rasterizer - Object | 线段、Bezier、曲线距离与描边 | 0.62 | 136 / 1 | 线段、Bezier、曲线距离与描边 60 / 平铺、极坐标、对称与重复图案 46 / 纹理坐标、过滤、LOD 与重采样 38 |
| 4dBXWD Spherical polyhedra | 球、平面、盒与解析最近命中 | 0.62 | 193 / 1 | 球、平面、盒与解析最近命中 101 / 平铺、极坐标、对称与重复图案 93 / 线段、Bezier、曲线距离与描边 36 |
| tsdXDB Extruded Video Image | Sphere Tracing、命中条件与法线估计 | 0.62 | 176 / 1 | Sphere Tracing、命中条件与法线估计 58 / Soft Shadow 与方向可见度步进 53 / Cubemap、视频、体纹理与外部数据解码 40 |
| Xs33Df Desert Canyon | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.62 | 171 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 128 / 扭曲、弯曲、位移与非严格距离场 118 / 运动模糊、重投影与时域屏幕效果 55 |
| Mds3z2 Bridge | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.62 | 322 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 128 / 材质载荷、对象装配与复杂 Map 查询 118 / 模块化 SDF 场景、材质 ID 与镜头组织 100 |
| Xs2cRD maze worms / graffitis 3c | Buffer 管线、反馈初始化与状态生命周期 | 0.62 | 35 / 2 | Buffer 管线、反馈初始化与状态生命周期 113 / 状态纹理布局、寻址与紧凑数据结构 105 / 反向平流、反馈拖尾与自平流场 27 |
| ttlXRf in my crawl space | Buffer 管线、反馈初始化与状态生命周期 | 0.62 | 200 / 2 | Buffer 管线、反馈初始化与状态生命周期 113 / 随机采样、跨帧累积与历史有效性 105 / 音频纹理、频谱分析与音画映射 53 |
| MdXBD8 physics engine | Buffer 管线、反馈初始化与状态生命周期 | 0.62 | 861 / 5 | Buffer 管线、反馈初始化与状态生命周期 113 / 状态纹理布局、寻址与紧凑数据结构 105 / 纹理坐标、过滤、LOD 与重采样 38 |
| Ms2BRz Chain Spell | Shaping、阈值、Mask 与图层混合 | 0.63 | 121 / 1 | Shaping、阈值、Mask 与图层混合 52 / 平铺、极坐标、对称与重复图案 52 / 音频纹理、频谱分析与音画映射 40 |
| 7cfGzn Disco Sun Vortex | 火焰、等离子与燃烧密度场 | 0.63 | 53 / 1 | 火焰、等离子与燃烧密度场 106 / 闪电、极光、霓虹与发光能量线 76 / 体积受光、阴影密度与发光载荷 53 |
| lsVSRt 80's raymarching | 音频纹理、频谱分析与音画映射 | 0.63 | 261 / 2 | 音频纹理、频谱分析与音画映射 165 / CRT、Glitch、像素化与显示设备模拟 146 / 屏幕导数、像素覆盖率与抗锯齿 58 |
| 4tySDW Blueprint of the Architekt | 音频纹理、频谱分析与音画映射 | 0.63 | 236 / 2 | 音频纹理、频谱分析与音画映射 165 / IFS、KIFS 与固定轮数仿射折叠 142 / 平铺、极坐标、对称与重复图案 70 |
| MfjyWK Starry planes | 二维 SDF 基元、布尔组合与轮廓 | 0.64 | 138 / 1 | 二维 SDF 基元、布尔组合与轮廓 91 / 球、平面、盒与解析最近命中 76 / Shaping、阈值、Mask 与图层混合 59 |
| NlK3Wt Cyberspace data warehouse | Truchet、六边形与结构化格网 | 0.64 | 120 / 1 | Truchet、六边形与结构化格网 100 / 平铺、极坐标、对称与重复图案 99 / Shaping、阈值、Mask 与图层混合 70 |
| XlcSzM Matroshka! | 材质载荷、对象装配与复杂 Map 查询 | 0.64 | 847 / 1 | 材质载荷、对象装配与复杂 Map 查询 108 / CSG、Smooth Blend 与距离布尔 107 / 规则网格 DDA、体素与单元内求交 93 |
| WtdXR8 glowingMarblingBlack | 扭曲、弯曲、位移与非严格距离场 | 0.64 | 8 / 1 | 扭曲、弯曲、位移与非严格距离场 58 / 性能预算、压缩表达与 Demoscene 39 / 卷积、模糊、Bloom 与邻域核 36 |
| ttyGzW Alexander horned sphere zoom | 轨道陷阱、迭代统计与分形材质 | 0.64 | 473 / 2 | 轨道陷阱、迭代统计与分形材质 46 / 纹理坐标、过滤、LOD 与重采样 38 / 小游戏、规则系统与状态机 33 |
| ld2GRz Metaballs - Quintic | 镜面反射、环境贴图与二次射线 | 0.64 | 165 / 1 | 镜面反射、环境贴图与二次射线 80 / Sphere Tracing、命中条件与法线估计 78 / SDF 基元与距离函数语义 72 |
| lsVXRh Lightsaber Duel | 密度采样、吸收与前到后体积合成 | 0.64 | 1041 / 1 | 密度采样、吸收与前到后体积合成 65 / fBM、Ridged 与多频分形信号 62 / 厚度、背光与次表面散射近似 62 |
| XXyGzh Zippy Zaps [394 Chars] | 闪电、极光、霓虹与发光能量线 | 0.64 | 23 / 2 | 闪电、极光、霓虹与发光能量线 113 / 性能预算、压缩表达与 Demoscene 111 / 扭曲、弯曲、位移与非严格距离场 80 |
| MljXzz Isometric City 2.5D | 波面、海洋、水滴与水面光学 | 0.64 | 254 / 1 | 波面、海洋、水滴与水面光学 60 / Shaping、阈值、Mask 与图层混合 41 / 平铺、极坐标、对称与重复图案 38 |
| Xdl3D2 Interstellar | 曝光、Tone Mapping、Gamma 与调色 | 0.64 | 46 / 1 | 曝光、Tone Mapping、Gamma 与调色 56 / 平铺、极坐标、对称与重复图案 37 / 预计算缓存、昂贵查询复用与加速层 35 |
| MlscDj Neon World | Buffer 管线、反馈初始化与状态生命周期 | 0.64 | 256 / 3 | Buffer 管线、反馈初始化与状态生命周期 102 / 闪电、极光、霓虹与发光能量线 83 / SDF 基元与距离函数语义 78 |
| WdyGzy Lattice Boltzmann | Buffer 管线、反馈初始化与状态生命周期 | 0.64 | 102 / 5 | Buffer 管线、反馈初始化与状态生命周期 102 / 反向平流、反馈拖尾与自平流场 85 / 镜面反射、环境贴图与二次射线 52 |
| ltjBzK Squishy balls | 状态纹理布局、寻址与紧凑数据结构 | 0.64 | 328 / 2 | 状态纹理布局、寻址与紧凑数据结构 105 / Shader GUI、编辑器与可视化工具 89 / Buffer 管线、反馈初始化与状态生命周期 84 |
| 4ldGz4 [SH16B] Speed Drive 80 | 音频纹理、频谱分析与音画映射 | 0.64 | 831 / 3 | 音频纹理、频谱分析与音画映射 165 / 卷积、模糊、Bloom 与邻域核 137 / 平铺、极坐标、对称与重复图案 128 |
| tdjyzz Tree in the wind | 随机采样、跨帧累积与历史有效性 | 0.64 | 1468 / 4 | 随机采样、跨帧累积与历史有效性 115 / 包围代理、分层查询与混合加速 114 / 材质载荷、对象装配与复杂 Map 查询 99 |
| 4dlyWX Meta CRT | 预计算缓存、昂贵查询复用与加速层 | 0.64 | 2798 / 7 | 预计算缓存、昂贵查询复用与加速层 150 / 景深、CoC、Bokeh 与镜头采样 149 / CRT、Glitch、像素化与显示设备模拟 137 |
| 3tBGRm UI noise halo | 距离倒数、Glow 与二维发光轮廓 | 0.65 | 88 / 1 | 距离倒数、Glow 与二维发光轮廓 96 / 二维 SDF 基元、布尔组合与轮廓 91 / Value、Gradient、Perlin 与 Simplex Noise 67 |
| XljGDz Protophore | 球、平面、盒与解析最近命中 | 0.65 | 208 / 1 | 球、平面、盒与解析最近命中 101 / 光学界面、折射、Fresnel 与全反射 80 / 镜面反射、环境贴图与二次射线 68 |
| wsGSRz Flying into digital tunnel | 扭曲、弯曲、位移与非严格距离场 | 0.65 | 146 / 2 | 扭曲、弯曲、位移与非严格距离场 81 / 闪电、极光、霓虹与发光能量线 65 / 卷积、模糊、Bloom 与邻域核 60 |
| 4lX3RB kali-traps d | Mandelbox、Mandelbulb 与分形距离估计 | 0.65 | 81 / 1 | Mandelbox、Mandelbulb 与分形距离估计 114 / 轨道陷阱、迭代统计与分形材质 110 / Shaping、阈值、Mask 与图层混合 49 |
| MsX3RH The Cave | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.65 | 115 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 133 / Shaping、阈值、Mask 与图层混合 104 / CSG、Smooth Blend 与距离布尔 36 |
| Md2Xzm Fake glints | 镜面反射、环境贴图与二次射线 | 0.65 | 131 / 1 | 镜面反射、环境贴图与二次射线 80 / 屏幕导数、像素覆盖率与抗锯齿 74 / GGX 微表面、PBR 与环境光照 57 |
| 43jXWt Saturday weirdness | 镜面反射、环境贴图与二次射线 | 0.65 | 206 / 3 | 镜面反射、环境贴图与二次射线 80 / Buffer 管线、反馈初始化与状态生命周期 74 / Diffuse、Specular、Rim 与经验补光 68 |
| ll2SRy Transparent Cube Field | 厚度、背光与次表面散射近似 | 0.65 | 39 / 1 | 厚度、背光与次表面散射近似 84 / Sphere Tracing、命中条件与法线估计 66 / 闪电、极光、霓虹与发光能量线 55 |
| ll2SWd Above the clouds | 体积受光、阴影密度与发光载荷 | 0.65 | 129 / 1 | 体积受光、阴影密度与发光载荷 108 / 云、烟、雾的多尺度密度场 102 / 火焰、等离子与燃烧密度场 57 |
| Mt3GWs Structured Vol Sampling | 体积受光、阴影密度与发光载荷 | 0.65 | 138 / 1 | 体积受光、阴影密度与发光载荷 108 / 云、烟、雾的多尺度密度场 102 / 火焰、等离子与燃烧密度场 57 |
| msjXRK Cosmic [256 Chars] | 闪电、极光、霓虹与发光能量线 | 0.65 | 11 / 1 | 闪电、极光、霓虹与发光能量线 77 / 字形寻址、位图数据与 Shader 排版 74 / Shaping、阈值、Mask 与图层混合 58 |
| MsB3WR Misty Lake | 程序地形、LOD 与大尺度景观 | 0.65 | 197 / 1 | 程序地形、LOD 与大尺度景观 124 / 光学界面、折射、Fresnel 与全反射 121 / 波面、海洋、水滴与水面光学 86 |
| ltB3DG Ethereal | 星空、星云、行星与弯曲射线路径 | 0.65 | 35 / 1 | 星空、星云、行星与弯曲射线路径 88 / 性能预算、压缩表达与 Demoscene 86 / 曝光、Tone Mapping、Gamma 与调色 56 |
| Xlf3Rj Creepy Mountains | 纹理坐标、过滤、LOD 与重采样 | 0.65 | 96 / 1 | 纹理坐标、过滤、LOD 与重采样 66 / 闪电、极光、霓虹与发光能量线 60 / Shaping、阈值、Mask 与图层混合 49 |
| wdKBz1 Morning Commute | 纹理坐标、过滤、LOD 与重采样 | 0.65 | 305 / 5 | 纹理坐标、过滤、LOD 与重采样 66 / 闪电、极光、霓虹与发光能量线 60 / Buffer 管线、反馈初始化与状态生命周期 54 |
| ldtcWS ballpoint sketch | 状态纹理布局、寻址与紧凑数据结构 | 0.65 | 168 / 5 | 状态纹理布局、寻址与紧凑数据结构 105 / Buffer 管线、反馈初始化与状态生命周期 84 / 预计算缓存、昂贵查询复用与加速层 35 |
| XttcWn [SH18] Humanity | 状态纹理布局、寻址与紧凑数据结构 | 0.65 | 1065 / 6 | 状态纹理布局、寻址与紧凑数据结构 105 / Buffer 管线、反馈初始化与状态生命周期 84 / 流体压力、散度、旋度与固定子步 69 |
| XdcGWS Shader Rally | 状态纹理布局、寻址与紧凑数据结构 | 0.65 | 2134 / 4 | 状态纹理布局、寻址与紧凑数据结构 105 / Buffer 管线、反馈初始化与状态生命周期 102 / 景深、CoC、Bokeh 与镜头采样 66 |
| XtVGD1 notebook drawings | 显式图层、插画构图与 NPR 合成 | 0.66 | 91 / 1 | 显式图层、插画构图与 NPR 合成 76 / 扭曲、弯曲、位移与非严格距离场 58 / Shaping、阈值、Mask 与图层混合 52 |
| 4t3BWl Inside the Matrix | 规则网格 DDA、体素与单元内求交 | 0.66 | 301 / 1 | 规则网格 DDA、体素与单元内求交 147 / 字形寻址、位图数据与 Shader 排版 132 / 线段、Bezier、曲线距离与描边 30 |
| 3dVfDc Decorated Christmas Spiral | 材质载荷、对象装配与复杂 Map 查询 | 0.66 | 320 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / 包围代理、分层查询与混合加速 102 / Soft Shadow 与方向可见度步进 66 |
| ldScDh Greek Temple | 材质载荷、对象装配与复杂 Map 查询 | 0.66 | 542 / 2 | 材质载荷、对象装配与复杂 Map 查询 108 / 距离场重复、格元实例化与局部坐标 98 / 程序地形、LOD 与大尺度景观 80 |
| 4djXzz Topologica | 密度采样、吸收与前到后体积合成 | 0.66 | 71 / 1 | 密度采样、吸收与前到后体积合成 45 / Value、Gradient、Perlin 与 Simplex Noise 39 / 火焰、等离子与燃烧密度场 37 |
| 4dtSzX Aurora Explorer [re] | 闪电、极光、霓虹与发光能量线 | 0.66 | 236 / 2 | 闪电、极光、霓虹与发光能量线 113 / 状态纹理布局、寻址与紧凑数据结构 105 / Buffer 管线、反馈初始化与状态生命周期 73 |
| tsScRK another synthwave sunset thing | 程序地形、LOD 与大尺度景观 | 0.66 | 193 / 1 | 程序地形、LOD 与大尺度景观 124 / 线段、Bezier、曲线距离与描边 113 / 闪电、极光、霓虹与发光能量线 113 |
| ttB3Rt Waving particle surface | 波面、海洋、水滴与水面光学 | 0.66 | 147 / 6 | 波面、海洋、水滴与水面光学 113 / 卷积、模糊、Bloom 与邻域核 105 / Value、Gradient、Perlin 与 Simplex Noise 70 |
| Msl3WH Warp speed | 星空、星云、行星与弯曲射线路径 | 0.66 | 23 / 1 | 星空、星云、行星与弯曲射线路径 118 / 轨道陷阱、迭代统计与分形材质 110 / 曝光、Tone Mapping、Gamma 与调色 56 |
| 4tXcRl Simple Greeble - Split4 | 星空、星云、行星与弯曲射线路径 | 0.66 | 1050 / 1 | 星空、星云、行星与弯曲射线路径 113 / 包围代理、分层查询与混合加速 102 / SDF 基元与距离函数语义 66 |
| ll3fz4 I've seen... | 星空、星云、行星与弯曲射线路径 | 0.66 | 647 / 2 | 星空、星云、行星与弯曲射线路径 117 / MIS、显式光源采样与光谱传输 105 / 差分凹凸、Triplanar 与无 UV 纹理投影 98 |
| XdS3RW Photoshop blends | 卷积、模糊、Bloom 与邻域核 | 0.66 | 209 / 1 | 卷积、模糊、Bloom 与邻域核 91 / 景深、CoC、Bokeh 与镜头采样 69 / Shaping、阈值、Mask 与图层混合 64 |
| XdBSzd Tissue | 运动模糊、重投影与时域屏幕效果 | 0.66 | 40 / 1 | 运动模糊、重投影与时域屏幕效果 90 / 二维 SDF 基元、布尔组合与轮廓 67 / 纹理坐标、过滤、LOD 与重采样 56 |
| MlVfDR Fluid Mosaic | 反向平流、反馈拖尾与自平流场 | 0.66 | 145 / 5 | 反向平流、反馈拖尾与自平流场 116 / Voronoi、Worley 与最近特征点搜索 107 / Buffer 管线、反馈初始化与状态生命周期 73 |
| XlfGDs Sparse grid marching | 规则网格 DDA、体素与单元内求交 | 0.67 | 210 / 1 | 规则网格 DDA、体素与单元内求交 147 / Sphere Tracing、命中条件与法线估计 131 / 相机基底、视锥与射线生成 44 |
| 4sX3Rn Menger Sponge | 包围代理、分层查询与混合加速 | 0.67 | 156 / 1 | 包围代理、分层查询与混合加速 95 / Sphere Tracing、命中条件与法线估计 69 / SDF 基元与距离函数语义 68 |
| WlKXzm Orbital Megastructure | 包围代理、分层查询与混合加速 | 0.67 | 1041 / 2 | 包围代理、分层查询与混合加速 114 / 材质载荷、对象装配与复杂 Map 查询 99 / 模块化 SDF 场景、材质 ID 与镜头组织 99 |
| ldyXRw Tiny Planet Clouds | 波面、海洋、水滴与水面光学 | 0.67 | 555 / 1 | 波面、海洋、水滴与水面光学 120 / 云、烟、雾的多尺度密度场 106 / Diffuse、Specular、Rim 与经验补光 94 |
| 4lcGWr [SH16B]Escape | 卷积、模糊、Bloom 与邻域核 | 0.67 | 195 / 2 | 卷积、模糊、Bloom 与邻域核 146 / 平铺、极坐标、对称与重复图案 128 / 运动模糊、重投影与时域屏幕效果 88 |
| tljXWy Endless living creature | Dithering、量化与抗色带噪声 | 0.67 | 71 / 1 | Dithering、量化与抗色带噪声 93 / Sphere Tracing、命中条件与法线估计 83 / SDF 基元与距离函数语义 78 |
| MsdGD2 One Sample Blur | Buffer 管线、反馈初始化与状态生命周期 | 0.67 | 35 / 2 | Buffer 管线、反馈初始化与状态生命周期 113 / 卷积、模糊、Bloom 与邻域核 80 / 纹理坐标、过滤、LOD 与重采样 38 |
| 4ts3z2 Xyptonjtroz | Sound Pass、振荡器与程序编曲 | 0.67 | 264 / 2 | Sound Pass、振荡器与程序编曲 129 / 扭曲、弯曲、位移与非严格距离场 110 / fBM、Ridged 与多频分形信号 75 |
| t3cfWf Music - Always With Me | Sound Pass、振荡器与程序编曲 | 0.67 | 422 / 2 | Sound Pass、振荡器与程序编曲 154 / 线段、Bezier、曲线距离与描边 152 / 音频纹理、频谱分析与音画映射 100 |
| 4tVcWR Ohanami Stipple | Monte Carlo 方向采样与重要性分布 | 0.67 | 158 / 3 | Monte Carlo 方向采样与重要性分布 68 / 鼠标、键盘与交互状态 38 / 线段、Bezier、曲线距离与描边 36 |
| wllczX Phyllotaxes | 固定反弹路径追踪与材质散射 | 0.67 | 483 / 4 | 固定反弹路径追踪与材质散射 132 / 景深、CoC、Bokeh 与镜头采样 116 / 卷积、模糊、Bloom 与邻域核 107 |
| tdtyDs Asymmetric Hexagon Landscape | 预计算缓存、昂贵查询复用与加速层 | 0.67 | 482 / 3 | 预计算缓存、昂贵查询复用与加速层 132 / 差分凹凸、Triplanar 与无 UV 纹理投影 116 / 波面、海洋、水滴与水面光学 60 |
| sdBSWc Smoothstep Integral | Shaping、阈值、Mask 与图层混合 | 0.68 | 147 / 1 | Shaping、阈值、Mask 与图层混合 67 / 平铺、极坐标、对称与重复图案 63 / 运动模糊、重投影与时域屏幕效果 36 |
| lsyfDV Noise Flow Lines | Value、Gradient、Perlin 与 Simplex Noise | 0.68 | 76 / 3 | Value、Gradient、Perlin 与 Simplex Noise 101 / fBM、Ridged 与多频分形信号 84 / Hash、伪随机与采样序列 61 |
| XsfGD4 Woods | fBM、Ridged 与多频分形信号 | 0.68 | 414 / 1 | fBM、Ridged 与多频分形信号 103 / 差分凹凸、Triplanar 与无 UV 纹理投影 98 / Hash、伪随机与采样序列 39 |
| 3ttSzr crumpledWave | Domain Warp、湍流与嵌套噪声 | 0.68 | 12 / 1 | Domain Warp、湍流与嵌套噪声 128 / 性能预算、压缩表达与 Demoscene 86 / 扭曲、弯曲、位移与非严格距离场 58 |
| l3cfW4 Starship [320] | 无状态粒子场、视差层与程序星点 | 0.68 | 14 / 1 | 无状态粒子场、视差层与程序星点 93 / 火焰、等离子与燃烧密度场 77 / 字形寻址、位图数据与 Shader 排版 74 |
| wdXSWn Crypt Roots | CSG、Smooth Blend 与距离布尔 | 0.68 | 105 / 1 | CSG、Smooth Blend 与距离布尔 138 / fBM、Ridged 与多频分形信号 136 / Dithering、量化与抗色带噪声 134 |
| 3lsSzf Happy Jumping | 材质载荷、对象装配与复杂 Map 查询 | 0.68 | 366 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / Sphere Tracing、命中条件与法线估计 94 / 显式图层、插画构图与 NPR 合成 66 |
| WtXcWB Whack-A-Mole Pistons | 材质载荷、对象装配与复杂 Map 查询 | 0.68 | 177 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / 二维 SDF 基元、布尔组合与轮廓 93 / 镜面反射、环境贴图与二次射线 52 |
| Mss3zM Insect | 材质载荷、对象装配与复杂 Map 查询 | 0.68 | 435 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / fBM、Ridged 与多频分形信号 94 / Soft Shadow 与方向可见度步进 80 |
| 4lGGRG Cartoon Galaxy | 密度采样、吸收与前到后体积合成 | 0.68 | 226 / 2 | 密度采样、吸收与前到后体积合成 118 / 厚度、背光与次表面散射近似 111 / fBM、Ridged 与多频分形信号 94 |
| WcdczB Dark Transit | 体积受光、阴影密度与发光载荷 | 0.68 | 30 / 1 | 体积受光、阴影密度与发光载荷 82 / 闪电、极光、霓虹与发光能量线 55 / 火焰、等离子与燃烧密度场 49 |
| ttXGWH Abstract Terrain Objects | 程序地形、LOD 与大尺度景观 | 0.68 | 296 / 1 | 程序地形、LOD 与大尺度景观 120 / 材质载荷、对象装配与复杂 Map 查询 99 / 完整 Demo 的模块、镜头与叙事组织 80 |
| dscfRf 3D Water Box | 波面、海洋、水滴与水面光学 | 0.68 | 729 / 5 | 波面、海洋、水滴与水面光学 113 / 状态纹理布局、寻址与紧凑数据结构 96 / Buffer 管线、反馈初始化与状态生命周期 73 |
| XdtSRn Light Propagation Volume | 状态纹理布局、寻址与紧凑数据结构 | 0.68 | 565 / 5 | 状态纹理布局、寻址与紧凑数据结构 114 / Buffer 管线、反馈初始化与状态生命周期 96 / 曝光、Tone Mapping、Gamma 与调色 46 |
| Xls3D2 Frozen wasteland | Sound Pass、振荡器与程序编曲 | 0.68 | 356 / 2 | Sound Pass、振荡器与程序编曲 129 / fBM、Ridged 与多频分形信号 103 / Diffuse、Specular、Rim 与经验补光 43 |
| WXKGRd Phosphor 2 [318] | 性能预算、压缩表达与 Demoscene | 0.68 | 20 / 1 | 性能预算、压缩表达与 Demoscene 111 / 扭曲、弯曲、位移与非严格距离场 110 / 闪电、极光、霓虹与发光能量线 55 |
| Msf3zX Foggy Mountains 2 | 性能预算、压缩表达与 Demoscene | 0.68 | 59 / 1 | 性能预算、压缩表达与 Demoscene 127 / 高度场步进、割线与单值表面求根 108 / 扭曲、弯曲、位移与非严格距离场 67 |
| 4tcXRr Alien Core | Shaping、阈值、Mask 与图层混合 | 0.69 | 78 / 1 | Shaping、阈值、Mask 与图层混合 49 / 火焰、等离子与燃烧密度场 37 / 闪电、极光、霓虹与发光能量线 33 |
| Xd2XWR Time Coordinates | 线段、Bezier、曲线距离与描边 | 0.69 | 166 / 1 | 线段、Bezier、曲线距离与描边 105 / 二维 SDF 基元、布尔组合与轮廓 101 / Shaping、阈值、Mask 与图层混合 38 |
| Mdl3Rr attic | fBM、Ridged 与多频分形信号 | 0.69 | 354 / 1 | fBM、Ridged 与多频分形信号 75 / 球、平面、盒与解析最近命中 68 / Value、Gradient、Perlin 与 Simplex Noise 55 |
| XsX3zl 70s Melt | Domain Warp、湍流与嵌套噪声 | 0.69 | 33 / 1 | Domain Warp、湍流与嵌套噪声 98 / 显式图层、插画构图与 NPR 合成 61 / 扭曲、弯曲、位移与非严格距离场 58 |
| MdXGW2 Venice | 材质载荷、对象装配与复杂 Map 查询 | 0.69 | 439 / 1 | 材质载荷、对象装配与复杂 Map 查询 130 / 模块化 SDF 场景、材质 ID 与镜头组织 105 / 距离场重复、格元实例化与局部坐标 80 |
| MdGBWG Global Wind Circulation | Buffer 管线、反馈初始化与状态生命周期 | 0.69 | 319 / 5 | Buffer 管线、反馈初始化与状态生命周期 84 / 粒子状态更新、邻域与屏幕贡献 54 / Hash、伪随机与采样序列 38 |
| fsjyR3 Lover | Buffer 管线、反馈初始化与状态生命周期 | 0.69 | 169 / 6 | Buffer 管线、反馈初始化与状态生命周期 84 / 粒子状态更新、邻域与屏幕贡献 54 / fBM、Ridged 与多频分形信号 41 |
| WtfyDj Paint streams | 反应扩散、元胞自动机与邻域迭代 | 0.69 | 274 / 5 | 反应扩散、元胞自动机与邻域迭代 118 / 粒子状态更新、邻域与屏幕贡献 111 / 卷积、模糊、Bloom 与邻域核 77 |
| flt3zl Glowing Offset Triangles | fBM、Ridged 与多频分形信号 | 0.70 | 190 / 1 | fBM、Ridged 与多频分形信号 75 / Hash、伪随机与采样序列 65 / 距离倒数、Glow 与二维发光轮廓 54 |
| lsfGDB CoordSys - intersection | 球、平面、盒与解析最近命中 | 0.70 | 67 / 1 | 球、平面、盒与解析最近命中 87 / 二维 SDF 基元、布尔组合与轮廓 52 / Shaping、阈值、Mask 与图层混合 49 |
| 4slGWM enlightened dark cloud | 球、平面、盒与解析最近命中 | 0.70 | 154 / 1 | 球、平面、盒与解析最近命中 114 / 云、烟、雾的多尺度密度场 98 / Shaping、阈值、Mask 与图层混合 49 |
| XdBGzd Sphere - projection | 球、平面、盒与解析最近命中 | 0.70 | 178 / 1 | 球、平面、盒与解析最近命中 72 / 屏幕导数、像素覆盖率与抗锯齿 64 / 线段、Bezier、曲线距离与描边 60 |
| MscSzf Noise Contour | Sphere Tracing、命中条件与法线估计 | 0.70 | 141 / 3 | Sphere Tracing、命中条件与法线估计 60 / 显式图层、插画构图与 NPR 合成 52 / Buffer 管线、反馈初始化与状态生命周期 45 |
| 4sXBRn Luminescence | 距离场重复、格元实例化与局部坐标 | 0.70 | 361 / 1 | 距离场重复、格元实例化与局部坐标 137 / 平铺、极坐标、对称与重复图案 128 / 线段、Bezier、曲线距离与描边 107 |
| WfKGRD Nox | 云、烟、雾的多尺度密度场 | 0.70 | 26 / 1 | 云、烟、雾的多尺度密度场 97 / fBM、Ridged 与多频分形信号 90 / 性能预算、压缩表达与 Demoscene 86 |
| DtdSz7 STELLAR CLOUDS | 云、烟、雾的多尺度密度场 | 0.70 | 304 / 4 | 云、烟、雾的多尺度密度场 102 / 星空、星云、行星与弯曲射线路径 94 / Diffuse、Specular、Rim 与经验补光 69 |
| ltXczj Plasma Waves | 火焰、等离子与燃烧密度场 | 0.70 | 81 / 1 | 火焰、等离子与燃烧密度场 146 / 扭曲、弯曲、位移与非严格距离场 132 / 线段、Bezier、曲线距离与描边 91 |
| XdB3Dw The Popular Shader | 闪电、极光、霓虹与发光能量线 | 0.70 | 285 / 1 | 闪电、极光、霓虹与发光能量线 113 / 性能预算、压缩表达与 Demoscene 86 / 扭曲、弯曲、位移与非严格距离场 58 |
| XsX3RB Volcanic | 运动模糊、重投影与时域屏幕效果 | 0.70 | 258 / 2 | 运动模糊、重投影与时域屏幕效果 176 / 程序地形、LOD 与大尺度景观 165 / 高度场步进、割线与单值表面求根 108 |
| ttcyRS oklab - optimized color mix | 曝光、Tone Mapping、Gamma 与调色 | 0.70 | 34 / 1 | 曝光、Tone Mapping、Gamma 与调色 90 / 火焰、等离子与燃烧密度场 77 / 字形寻址、位图数据与 Shader 排版 58 |
| Wt2BR1 Emergence of life | 粒子状态更新、邻域与屏幕贡献 | 0.70 | 310 / 6 | 粒子状态更新、邻域与屏幕贡献 111 / 反向平流、反馈拖尾与自平流场 85 / 流体压力、散度、旋度与固定子步 81 |
| ltlXzl [SIG15] Fight Club End Scene | Sound Pass、振荡器与程序编曲 | 0.70 | 911 / 2 | Sound Pass、振荡器与程序编曲 167 / 火焰、等离子与燃烧密度场 148 / 音频纹理、频谱分析与音画映射 112 |
| 4lGSDw Fourier - interpolation | 线段、Bezier、曲线距离与描边 | 0.71 | 85 / 1 | 线段、Bezier、曲线距离与描边 82 / Shaping、阈值、Mask 与图层混合 44 / 预计算缓存、昂贵查询复用与加速层 42 |
| WslyzX Impossible Ring | 平铺、极坐标、对称与重复图案 | 0.71 | 82 / 1 | 平铺、极坐标、对称与重复图案 53 / 二维 SDF 基元、布尔组合与轮廓 44 / 预计算缓存、昂贵查询复用与加速层 35 |
| slBXWc Procedural Swords | 程序 Sprite、图标与像素资产生成 | 0.71 | 315 / 5 | 程序 Sprite、图标与像素资产生成 98 / 反应扩散、元胞自动机与邻域迭代 86 / Shaping、阈值、Mask 与图层混合 84 |
| ldXGW4 Distorted TV | Value、Gradient、Perlin 与 Simplex Noise | 0.71 | 76 / 1 | Value、Gradient、Perlin 与 Simplex Noise 87 / CRT、Glitch、像素化与显示设备模拟 87 / 卷积、模糊、Bloom 与邻域核 67 |
| 3tX3R4 Hologram Boxes | Value、Gradient、Perlin 与 Simplex Noise | 0.71 | 143 / 1 | Value、Gradient、Perlin 与 Simplex Noise 95 / 曝光、Tone Mapping、Gamma 与调色 80 / SDF 基元与距离函数语义 78 |
| XsfGWN furball | 球、平面、盒与解析最近命中 | 0.71 | 120 / 1 | 球、平面、盒与解析最近命中 103 / 厚度、背光与次表面散射近似 84 / 密度采样、吸收与前到后体积合成 81 |
| wsByWV Voxel game Evolution | 规则网格 DDA、体素与单元内求交 | 0.71 | 2240 / 6 | 规则网格 DDA、体素与单元内求交 138 / Shader GUI、编辑器与可视化工具 113 / 状态纹理布局、寻址与紧凑数据结构 105 |
| XssczX Moebius Ants | 材质载荷、对象装配与复杂 Map 查询 | 0.71 | 332 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / SDF 基元与距离函数语义 78 / 二维 SDF 基元、布尔组合与轮廓 47 |
| wsGczG ED-209 | 材质载荷、对象装配与复杂 Map 查询 | 0.71 | 404 / 1 | 材质载荷、对象装配与复杂 Map 查询 112 / Sphere Tracing、命中条件与法线估计 78 / 火焰、等离子与燃烧密度场 71 |
| fsXcR8 On the salt lake | 材质载荷、对象装配与复杂 Map 查询 | 0.71 | 428 / 1 | 材质载荷、对象装配与复杂 Map 查询 114 / 包围代理、分层查询与混合加速 114 / 差分凹凸、Triplanar 与无 UV 纹理投影 98 |
| ssBGRG Red Crash - Procedural GFX | 材质载荷、对象装配与复杂 Map 查询 | 0.71 | 344 / 2 | 材质载荷、对象装配与复杂 Map 查询 108 / 火焰、等离子与燃烧密度场 77 / 镜面反射、环境贴图与二次射线 58 |
| Xts3WM Cheap curvature | Sphere Tracing、命中条件与法线估计 | 0.71 | 86 / 1 | Sphere Tracing、命中条件与法线估计 94 / 镜面反射、环境贴图与二次射线 80 / Diffuse、Specular、Rim 与经验补光 57 |
| lsfXWH SH - visualizer | Sphere Tracing、命中条件与法线估计 | 0.71 | 149 / 1 | Sphere Tracing、命中条件与法线估计 83 / 平铺、极坐标、对称与重复图案 54 / 球、平面、盒与解析最近命中 41 |
| Ms2SDc Structures | 距离场重复、格元实例化与局部坐标 | 0.71 | 56 / 1 | 距离场重复、格元实例化与局部坐标 96 / 性能预算、压缩表达与 Demoscene 86 / 扭曲、弯曲、位移与非严格距离场 81 |
| 4l2XWK Bumped Sinusoidal Warp | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.71 | 45 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 110 / Domain Warp、湍流与嵌套噪声 108 / Diffuse、Specular、Rim 与经验补光 86 |
| ldyGWm Menger Sponge Variation | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.71 | 117 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 98 / 扭曲、弯曲、位移与非严格距离场 52 / Soft Shadow 与方向可见度步进 47 |
| XtX3R2 Page Curl Effect on Ball | 镜面反射、环境贴图与二次射线 | 0.71 | 262 / 1 | 镜面反射、环境贴图与二次射线 128 / 材质载荷、对象装配与复杂 Map 查询 127 / Soft Shadow 与方向可见度步进 80 |
| tlGfzd Liberation of the True Self | 闪电、极光、霓虹与发光能量线 | 0.71 | 82 / 1 | 闪电、极光、霓虹与发光能量线 132 / IFS、KIFS 与固定轮数仿射折叠 113 / Mandelbox、Mandelbulb 与分形距离估计 72 |
| MtGcWh Eroded Terrain Noise | 程序地形、LOD 与大尺度景观 | 0.71 | 132 / 2 | 程序地形、LOD 与大尺度景观 104 / fBM、Ridged 与多频分形信号 90 / 波面、海洋、水滴与水面光学 42 |
| 4lfSzS Awesome star | 星空、星云、行星与弯曲射线路径 | 0.71 | 151 / 1 | 星空、星云、行星与弯曲射线路径 130 / 火焰、等离子与燃烧密度场 113 / 球、平面、盒与解析最近命中 90 |
| XsfGzH Star Nursery | 星空、星云、行星与弯曲射线路径 | 0.71 | 112 / 1 | 星空、星云、行星与弯曲射线路径 138 / 云、烟、雾的多尺度密度场 120 / 火焰、等离子与燃烧密度场 57 |
| XlsBDj ♫ Neuron proximitors | 状态纹理布局、寻址与紧凑数据结构 | 0.71 | 77 / 2 | 状态纹理布局、寻址与紧凑数据结构 114 / 粒子状态更新、邻域与屏幕贡献 80 / Hash、伪随机与采样序列 64 |
| Md3yRB Wythoff explorer | 状态纹理布局、寻址与紧凑数据结构 | 0.71 | 932 / 4 | 状态纹理布局、寻址与紧凑数据结构 105 / 鼠标、键盘与交互状态 73 / Buffer 管线、反馈初始化与状态生命周期 54 |
| 4dG3R1 2D Cloth | 网格波、布料与约束物理 | 0.71 | 93 / 2 | 网格波、布料与约束物理 102 / Buffer 管线、反馈初始化与状态生命周期 89 / Hash、伪随机与采样序列 38 |
| 4cjBDc Basic Color Picker | Shader GUI、编辑器与可视化工具 | 0.71 | 95 / 3 | Shader GUI、编辑器与可视化工具 119 / 状态纹理布局、寻址与紧凑数据结构 105 / 预计算缓存、昂贵查询复用与加速层 70 |
| Xs2fWD [SH17B] Pixel Shader Dungeon | 小游戏、规则系统与状态机 | 0.71 | 2401 / 5 | 小游戏、规则系统与状态机 119 / 状态纹理布局、寻址与紧凑数据结构 105 / Buffer 管线、反馈初始化与状态生命周期 102 |
| Xllfzl Homeward | Sound Pass、振荡器与程序编曲 | 0.71 | 618 / 5 | Sound Pass、振荡器与程序编曲 118 / 完整 Demo 的模块、镜头与叙事组织 80 / Diffuse、Specular、Rim 与经验补光 68 |
| ldd3DX Surfer Boy | 显式图层、插画构图与 NPR 合成 | 0.72 | 1027 / 5 | 显式图层、插画构图与 NPR 合成 109 / 材质载荷、对象装配与复杂 Map 查询 108 / Soft Shadow 与方向可见度步进 57 |
| cl3XRX Enter The Matrix [399 chars] | 字形寻址、位图数据与 Shader 排版 | 0.72 | 19 / 1 | 字形寻址、位图数据与 Shader 排版 132 / 性能预算、压缩表达与 Demoscene 130 / Shaping、阈值、Mask 与图层混合 66 |
| ctGyWK Origami [318] | Soft Shadow 与方向可见度步进 | 0.72 | 12 / 1 | Soft Shadow 与方向可见度步进 113 / 字形寻址、位图数据与 Shader 排版 74 / 性能预算、压缩表达与 Demoscene 39 |
| XlfBR7 Tribute to Marc-Antoine Mathieu | 模块化 SDF 场景、材质 ID 与镜头组织 | 0.72 | 171 / 1 | 模块化 SDF 场景、材质 ID 与镜头组织 137 / 距离场重复、格元实例化与局部坐标 131 / 扭曲、弯曲、位移与非严格距离场 93 |
| 3lyXDm [TWITCH] Mandelbox Sweeper | Mandelbox、Mandelbulb 与分形距离估计 | 0.72 | 91 / 1 | Mandelbox、Mandelbulb 与分形距离估计 111 / 性能预算、压缩表达与 Demoscene 111 / 闪电、极光、霓虹与发光能量线 55 |
| XtjSDK Sculpture III | 镜面反射、环境贴图与二次射线 | 0.72 | 158 / 1 | 镜面反射、环境贴图与二次射线 82 / Sphere Tracing、命中条件与法线估计 78 / 光学界面、折射、Fresnel 与全反射 60 |
| ltccRl Outrun The Rain | 光学界面、折射、Fresnel 与全反射 | 0.72 | 256 / 2 | 光学界面、折射、Fresnel 与全反射 137 / 闪电、极光、霓虹与发光能量线 137 / Buffer 管线、反馈初始化与状态生命周期 84 |
| MsGczV Planetary gears | 星空、星云、行星与弯曲射线路径 | 0.72 | 63 / 1 | 星空、星云、行星与弯曲射线路径 107 / 平铺、极坐标、对称与重复图案 106 / 预计算缓存、昂贵查询复用与加速层 42 |
| WdlyWs Voxel Cone Tracing | 纹理坐标、过滤、LOD 与重采样 | 0.72 | 410 / 4 | 纹理坐标、过滤、LOD 与重采样 89 / Buffer 管线、反馈初始化与状态生命周期 84 / Cubemap、视频、体纹理与外部数据解码 75 |
| XXtBRr Balatro Background Shaders | CRT、Glitch、像素化与显示设备模拟 | 0.72 | 45 / 1 | CRT、Glitch、像素化与显示设备模拟 122 / 扭曲、弯曲、位移与非严格距离场 103 / 平铺、极坐标、对称与重复图案 54 |
| Mstczn Satin Flow | 反向平流、反馈拖尾与自平流场 | 0.72 | 402 / 6 | 反向平流、反馈拖尾与自平流场 165 / GGX 微表面、PBR 与环境光照 164 / 卷积、模糊、Bloom 与邻域核 137 |
| 4s23DG 2D Vector Field Flow | Shader GUI、编辑器与可视化工具 | 0.72 | 46 / 1 | Shader GUI、编辑器与可视化工具 80 / Shaping、阈值、Mask 与图层混合 54 / 屏幕导数、像素覆盖率与抗锯齿 39 |
| tfK3Dy 4D Beats | 音频纹理、频谱分析与音画映射 | 0.72 | 25 / 1 | 音频纹理、频谱分析与音画映射 87 / Sound Pass、振荡器与程序编曲 43 / 线段、Bezier、曲线距离与描边 36 |
| WsXcWn Non-Euclidean world | 材质载荷、对象装配与复杂 Map 查询 | 0.73 | 1188 / 3 | 材质载荷、对象装配与复杂 Map 查询 123 / 波面、海洋、水滴与水面光学 113 / 扭曲、弯曲、位移与非严格距离场 44 |
| NlsXDH Exit the Matrix | 镜像、极坐标折叠与万花筒对称 | 0.73 | 94 / 1 | 镜像、极坐标折叠与万花筒对称 148 / IFS、KIFS 与固定轮数仿射折叠 139 / 平铺、极坐标、对称与重复图案 73 |
| XcXXzS Full Spectrum Cyber | IFS、KIFS 与固定轮数仿射折叠 | 0.73 | 174 / 1 | IFS、KIFS 与固定轮数仿射折叠 142 / 线段、Bezier、曲线距离与描边 137 / 材质载荷、对象装配与复杂 Map 查询 112 |
| XsBXWt Fractal Land | Mandelbox、Mandelbulb 与分形距离估计 | 0.73 | 177 / 2 | Mandelbox、Mandelbulb 与分形距离估计 126 / Sound Pass、振荡器与程序编曲 118 / 显式图层、插画构图与 NPR 合成 85 |
| 4ttSWf Rainforest | 程序地形、LOD 与大尺度景观 | 0.73 | 701 / 2 | 程序地形、LOD 与大尺度景观 140 / 运动模糊、重投影与时域屏幕效果 137 / 包围代理、分层查询与混合加速 114 |
| Xd3fR7 Terrian | 波面、海洋、水滴与水面光学 | 0.73 | 346 / 2 | 波面、海洋、水滴与水面光学 149 / 程序地形、LOD 与大尺度景观 140 / 差分凹凸、Triplanar 与无 UV 纹理投影 110 |
| 3csSWB Singularity [381] | 星空、星云、行星与弯曲射线路径 | 0.73 | 20 / 1 | 星空、星云、行星与弯曲射线路径 137 / 性能预算、压缩表达与 Demoscene 130 / 扭曲、弯曲、位移与非严格距离场 103 |
| wl2Gzc Sparks from fire | 卷积、模糊、Bloom 与邻域核 | 0.74 | 149 / 2 | 卷积、模糊、Bloom 与邻域核 107 / Voronoi、Worley 与最近特征点搜索 97 / 无状态粒子场、视差层与程序星点 79 |
| 4dl3z7 Haunted Forest | 景深、CoC、Bokeh 与镜头采样 | 0.74 | 240 / 1 | 景深、CoC、Bokeh 与镜头采样 149 / fBM、Ridged 与多频分形信号 139 / Shaping、阈值、Mask 与图层混合 87 |
| XXscRs Polar Grid Raymarch Traversal | 景深、CoC、Bokeh 与镜头采样 | 0.74 | 356 / 3 | 景深、CoC、Bokeh 与镜头采样 149 / 规则网格 DDA、体素与单元内求交 135 / 平铺、极坐标、对称与重复图案 128 |
| Xtf3Rn Generators | CRT、Glitch、像素化与显示设备模拟 | 0.74 | 243 / 1 | CRT、Glitch、像素化与显示设备模拟 137 / Mandelbox、Mandelbulb 与分形距离估计 126 / 球、平面、盒与解析最近命中 118 |
| mtlBzX Radiance Cascades | MIS、显式光源采样与光谱传输 | 0.74 | 413 / 5 | MIS、显式光源采样与光谱传输 134 / Buffer 管线、反馈初始化与状态生命周期 125 / 状态纹理布局、寻址与紧凑数据结构 114 |
| 4slyRs Alien corridor | 卷积、模糊、Bloom 与邻域核 | 0.75 | 192 / 5 | 卷积、模糊、Bloom 与邻域核 116 / 扭曲、弯曲、位移与非严格距离场 103 / Diffuse、Specular、Rim 与经验补光 98 |
| XdSSz1 String theory | 音频纹理、频谱分析与音画映射 | 0.75 | 32 / 1 | 音频纹理、频谱分析与音画映射 149 / 镜像、极坐标折叠与万花筒对称 132 / 扭曲、弯曲、位移与非严格距离场 43 |
| 4dVXDt smoke rings | 音频纹理、频谱分析与音画映射 | 0.75 | 34 / 1 | 音频纹理、频谱分析与音画映射 116 / 扭曲、弯曲、位移与非严格距离场 103 / 厚度、背光与次表面散射近似 62 |
| 4tc3DX Glorious Line Algorithm | 线段、Bezier、曲线距离与描边 | 0.76 | 80 / 1 | 线段、Bezier、曲线距离与描边 159 / 屏幕导数、像素覆盖率与抗锯齿 158 / Shaping、阈值、Mask 与图层混合 99 |
| 4sf3zX Tilings | 平铺、极坐标、对称与重复图案 | 0.76 | 101 / 1 | 平铺、极坐标、对称与重复图案 100 / Mandelbox、Mandelbulb 与分形距离估计 66 / 轨道陷阱、迭代统计与分形材质 55 |
| 3sySRK CineShader Lava | CSG、Smooth Blend 与距离布尔 | 0.76 | 54 / 1 | CSG、Smooth Blend 与距离布尔 117 / 厚度、背光与次表面散射近似 111 / SDF 基元与距离函数语义 78 |
| 4tdcWS [SH18] Woman | CSG、Smooth Blend 与距离布尔 | 0.76 | 269 / 1 | CSG、Smooth Blend 与距离布尔 117 / 材质载荷、对象装配与复杂 Map 查询 112 / Hash、伪随机与采样序列 64 |
| wsl3WB Hexagone | 距离场重复、格元实例化与局部坐标 | 0.76 | 106 / 1 | 距离场重复、格元实例化与局部坐标 103 / 音频纹理、频谱分析与音画映射 87 / Truchet、六边形与结构化格网 74 |
| llGcDm Linear To Hilbert | 轨道陷阱、迭代统计与分形材质 | 0.76 | 80 / 1 | 轨道陷阱、迭代统计与分形材质 86 / Shaping、阈值、Mask 与图层混合 29 / Mandelbox、Mandelbulb 与分形距离估计 29 |
| cdlyWr Imposter Syndrome | 光学深度、大气散射与行星天空 | 0.76 | 1562 / 1 | 光学深度、大气散射与行星天空 179 / 闪电、极光、霓虹与发光能量线 148 / 波面、海洋、水滴与水面光学 142 |
| lss3WS Relentless | 二维 SDF 基元、布尔组合与轮廓 | 0.77 | 185 / 1 | 二维 SDF 基元、布尔组合与轮廓 158 / Voronoi、Worley 与最近特征点搜索 151 / 线段、Bezier、曲线距离与描边 50 |
| cljGR3 Power (Chainsaw Man) | 二维 SDF 基元、布尔组合与轮廓 | 0.77 | 755 / 2 | 二维 SDF 基元、布尔组合与轮廓 158 / 线段、Bezier、曲线距离与描边 151 / Shaping、阈值、Mask 与图层混合 117 |
| lsf3RH Ball Of Fire | fBM、Ridged 与多频分形信号 | 0.77 | 28 / 1 | fBM、Ridged 与多频分形信号 132 / 平铺、极坐标、对称与重复图案 128 / 火焰、等离子与燃烧密度场 81 |
| XsffWj Simplex Truchet Tubing | Truchet、六边形与结构化格网 | 0.77 | 199 / 1 | Truchet、六边形与结构化格网 199 / 差分凹凸、Triplanar 与无 UV 纹理投影 187 / Soft Shadow 与方向可见度步进 130 |
| lljSDy quadtree 3 | Quadtree、Octree 与层次格网查询 | 0.77 | 18 / 1 | Quadtree、Octree 与层次格网查询 127 / 线段、Bezier、曲线距离与描边 60 / Shader GUI、编辑器与可视化工具 33 |
| ltdyDl Puffy | CSG、Smooth Blend 与距离布尔 | 0.77 | 335 / 1 | CSG、Smooth Blend 与距离布尔 123 / 材质载荷、对象装配与复杂 Map 查询 112 / 扭曲、弯曲、位移与非严格距离场 81 |
| 4s3SRN Fractal Flythrough | Sphere Tracing、命中条件与法线估计 | 0.77 | 187 / 1 | Sphere Tracing、命中条件与法线估计 108 / 差分凹凸、Triplanar 与无 UV 纹理投影 98 / Shaping、阈值、Mask 与图层混合 90 |
| XdyyDV Shuto Highway 83 | 模块化 SDF 场景、材质 ID 与镜头组织 | 0.77 | 1877 / 1 | 模块化 SDF 场景、材质 ID 与镜头组织 161 / 规则网格 DDA、体素与单元内求交 152 / 包围代理、分层查询与混合加速 114 |
| ltKGzc Rhodium Fractalscape | IFS、KIFS 与固定轮数仿射折叠 | 0.77 | 181 / 2 | IFS、KIFS 与固定轮数仿射折叠 160 / 光学界面、折射、Fresnel 与全反射 151 / 实体玻璃、内部追踪、Beer 吸收与色散 149 |
| XsfGWj Realistic Eye | 厚度、背光与次表面散射近似 | 0.77 | 321 / 1 | 厚度、背光与次表面散射近似 146 / 光学界面、折射、Fresnel 与全反射 137 / 平铺、极坐标、对称与重复图案 44 |
| DldXDX Sunrise on saturn | 星空、星云、行星与弯曲射线路径 | 0.77 | 191 / 3 | 星空、星云、行星与弯曲射线路径 158 / 光学界面、折射、Fresnel 与全反射 151 / 曝光、Tone Mapping、Gamma 与调色 138 |
| 4fsXDj Space Orb | 星空、星云、行星与弯曲射线路径 | 0.77 | 198 / 3 | 星空、星云、行星与弯曲射线路径 151 / fBM、Ridged 与多频分形信号 145 / Shaping、阈值、Mask 与图层混合 110 |
| lldGDr [SH16C] Doom | 小游戏、规则系统与状态机 | 0.77 | 9052 / 6 | 小游戏、规则系统与状态机 185 / Shader GUI、编辑器与可视化工具 175 / 状态纹理布局、寻址与紧凑数据结构 105 |
| Ndc3zl up in the cloud sea | 显式图层、插画构图与 NPR 合成 | 0.78 | 260 / 2 | 显式图层、插画构图与 NPR 合成 137 / 云、烟、雾的多尺度密度场 126 / Buffer 管线、反馈初始化与状态生命周期 83 |
| XdtfzX vt220 coding at night edition | 字形寻址、位图数据与 Shader 排版 | 0.78 | 312 / 3 | 字形寻址、位图数据与 Shader 排版 145 / 卷积、模糊、Bloom 与邻域核 135 / CRT、Glitch、像素化与显示设备模拟 131 |
| llj3zV Gas Giant! | 球、平面、盒与解析最近命中 | 0.78 | 200 / 1 | 球、平面、盒与解析最近命中 171 / 星空、星云、行星与弯曲射线路径 158 / 纹理坐标、过滤、LOD 与重采样 70 |
| Mdf3z7 Menger Journey | IFS、KIFS 与固定轮数仿射折叠 | 0.78 | 103 / 1 | IFS、KIFS 与固定轮数仿射折叠 139 / Mandelbox、Mandelbulb 与分形距离估计 126 / Sphere Tracing、命中条件与法线估计 104 |
| 7lcczj [4k] Fantasy Escape | IFS、KIFS 与固定轮数仿射折叠 | 0.78 | 222 / 1 | IFS、KIFS 与固定轮数仿射折叠 173 / 字形寻址、位图数据与 Shader 排版 155 / 性能预算、压缩表达与 Demoscene 125 |
| csB3zy Sea Creature | 厚度、背光与次表面散射近似 | 0.78 | 169 / 1 | 厚度、背光与次表面散射近似 133 / IFS、KIFS 与固定轮数仿射折叠 124 / CSG、Smooth Blend 与距离布尔 107 |
| 4tXXRn Flame in the wind | 火焰、等离子与燃烧密度场 | 0.78 | 53 / 1 | 火焰、等离子与燃烧密度场 158 / fBM、Ridged 与多频分形信号 145 / 扭曲、弯曲、位移与非严格距离场 103 |
| 4lGyW1 Shaderdough fairy | 闪电、极光、霓虹与发光能量线 | 0.78 | 222 / 1 | 闪电、极光、霓虹与发光能量线 172 / 扭曲、弯曲、位移与非严格距离场 155 / SDF 基元与距离函数语义 70 |
| wl3czN Day at the Lake | 波面、海洋、水滴与水面光学 | 0.78 | 521 / 4 | 波面、海洋、水滴与水面光学 166 / GGX 微表面、PBR 与环境光照 149 / 程序地形、LOD 与大尺度景观 122 |
| wXdfzj Kerr Newman Black Hole | 星空、星云、行星与弯曲射线路径 | 0.78 | 1779 / 5 | 星空、星云、行星与弯曲射线路径 151 / 卷积、模糊、Bloom 与邻域核 137 / 随机采样、跨帧累积与历史有效性 118 |
| ltffzl Heartfelt | 屏幕空间扭曲、折射与法线偏移 | 0.78 | 146 / 1 | 屏幕空间扭曲、折射与法线偏移 170 / 波面、海洋、水滴与水面光学 154 / Hash、伪随机与采样序列 119 |
| 4dXSzn The cubitree | Buffer 管线、反馈初始化与状态生命周期 | 0.78 | 141 / 2 | Buffer 管线、反馈初始化与状态生命周期 147 / 卷积、模糊、Bloom 与邻域核 137 / 镜像、极坐标折叠与万花筒对称 132 |
| XddSRX Suture Fluid | 流体压力、散度、旋度与固定子步 | 0.78 | 125 / 2 | 流体压力、散度、旋度与固定子步 189 / 反向平流、反馈拖尾与自平流场 171 / Value、Gradient、Perlin 与 Simplex Noise 39 |
| 4sKGWw Bloody | 网格波、布料与约束物理 | 0.78 | 167 / 3 | 网格波、布料与约束物理 135 / 高度场步进、割线与单值表面求根 122 / Cubemap、视频、体纹理与外部数据解码 95 |
| lsX3DH More spheres | 固定反弹路径追踪与材质散射 | 0.78 | 181 / 1 | 固定反弹路径追踪与材质散射 231 / 球、平面、盒与解析最近命中 212 / 运动模糊、重投影与时域屏幕效果 137 |
| X3XfRM Radiance Cascades 3D | 固定反弹路径追踪与材质散射 | 0.78 | 395 / 3 | 固定反弹路径追踪与材质散射 125 / 镜面反射、环境贴图与二次射线 94 / Buffer 管线、反馈初始化与状态生命周期 67 |
| WtfGDX Triangle Grid Contouring | Value、Gradient、Perlin 与 Simplex Noise | 0.79 | 189 / 1 | Value、Gradient、Perlin 与 Simplex Noise 98 / Shaping、阈值、Mask 与图层混合 70 / 预计算缓存、昂贵查询复用与加速层 35 |
| wlSGWy Raymarching in Raymarching | Sphere Tracing、命中条件与法线估计 | 0.79 | 494 / 1 | Sphere Tracing、命中条件与法线估计 147 / 相机基底、视锥与射线生成 131 / 曝光、Tone Mapping、Gamma 与调色 52 |
| MscSDB Cellular Tiled Tunnel | 扭曲、弯曲、位移与非严格距离场 | 0.79 | 147 / 1 | 扭曲、弯曲、位移与非严格距离场 155 / Voronoi、Worley 与最近特征点搜索 137 / Truchet、六边形与结构化格网 137 |
| 7sscW4 More Fractal Ropes | Diffuse、Specular、Rim 与经验补光 | 0.79 | 105 / 2 | Diffuse、Specular、Rim 与经验补光 123 / 镜面反射、环境贴图与二次射线 122 / IFS、KIFS 与固定轮数仿射折叠 113 |
| 4sjXW1 Sphere mappings | 差分凹凸、Triplanar 与无 UV 纹理投影 | 0.79 | 96 / 1 | 差分凹凸、Triplanar 与无 UV 纹理投影 77 / Shaping、阈值、Mask 与图层混合 29 / 平铺、极坐标、对称与重复图案 24 |
| 4dsXWn Weather | 云、烟、雾的多尺度密度场 | 0.79 | 272 / 1 | 云、烟、雾的多尺度密度场 158 / 波面、海洋、水滴与水面光学 140 / 闪电、极光、霓虹与发光能量线 137 |
| 4sjXzG Terrain Tubes | 程序地形、LOD 与大尺度景观 | 0.79 | 249 / 1 | 程序地形、LOD 与大尺度景观 124 / Shaping、阈值、Mask 与图层混合 110 / 材质载荷、对象装配与复杂 Map 查询 103 |
| XtfGzj Space Race | Shader GUI、编辑器与可视化工具 | 0.79 | 438 / 1 | Shader GUI、编辑器与可视化工具 205 / 星空、星云、行星与弯曲射线路径 200 / 模块化 SDF 场景、材质 ID 与镜头组织 188 |
| 4s33zf Over the Moon | Hash、伪随机与采样序列 | 0.80 | 131 / 1 | Hash、伪随机与采样序列 131 / 显式图层、插画构图与 NPR 合成 123 / 二维 SDF 基元、布尔组合与轮廓 81 |
| XsjXR1 Worms | Hash、伪随机与采样序列 | 0.80 | 125 / 1 | Hash、伪随机与采样序列 117 / 材质载荷、对象装配与复杂 Map 查询 112 / 距离场重复、格元实例化与局部坐标 96 |
| XtsSWs Skyline | Hash、伪随机与采样序列 | 0.80 | 610 / 1 | Hash、伪随机与采样序列 131 / 镜面反射、环境贴图与二次射线 128 / 距离场重复、格元实例化与局部坐标 123 |
| MltcDB [SH18] Ink Drawing | fBM、Ridged 与多频分形信号 | 0.80 | 273 / 1 | fBM、Ridged 与多频分形信号 111 / 平铺、极坐标、对称与重复图案 105 / 显式图层、插画构图与 NPR 合成 89 |
| lt3XDM Tiny Planet: Earth | fBM、Ridged 与多频分形信号 | 0.80 | 341 / 5 | fBM、Ridged 与多频分形信号 156 / 星空、星云、行星与弯曲射线路径 151 / 卷积、模糊、Bloom 与邻域核 107 |
| MdSXzz Warping - procedural 4 | Domain Warp、湍流与嵌套噪声 | 0.80 | 55 / 1 | Domain Warp、湍流与嵌套噪声 183 / fBM、Ridged 与多频分形信号 182 / 扭曲、弯曲、位移与非严格距离场 103 |
| lsl3RH Warping - procedural 2 | Domain Warp、湍流与嵌套噪声 | 0.80 | 71 / 1 | Domain Warp、湍流与嵌套噪声 183 / fBM、Ridged 与多频分形信号 182 / 扭曲、弯曲、位移与非严格距离场 132 |
| NdscDf Playing around shader | Voronoi、Worley 与最近特征点搜索 | 0.80 | 321 / 2 | Voronoi、Worley 与最近特征点搜索 151 / 卷积、模糊、Bloom 与邻域核 146 / 曝光、Tone Mapping、Gamma 与调色 132 |
| Wl2Gz1 mandelbrot orbit trap periods | 轨道陷阱、迭代统计与分形材质 | 0.80 | 79 / 1 | 轨道陷阱、迭代统计与分形材质 190 / 复平面迭代、Mandelbrot 与 Julia 集 188 / 卷积、模糊、Bloom 与邻域核 30 |
| 4dl3zn Bubbles | 厚度、背光与次表面散射近似 | 0.80 | 20 / 1 | 厚度、背光与次表面散射近似 142 / 二维 SDF 基元、布尔组合与轮廓 95 / Hash、伪随机与采样序列 67 |
| wljSz1 Subsurface lattice | 厚度、背光与次表面散射近似 | 0.80 | 153 / 1 | 厚度、背光与次表面散射近似 233 / GGX 微表面、PBR 与环境光照 233 / 距离场重复、格元实例化与局部坐标 80 |

完整评分证据与审计队列见 `artifacts/reports/shader-learning-path-audit.json`。
