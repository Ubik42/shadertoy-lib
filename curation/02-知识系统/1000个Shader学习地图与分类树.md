# 1000 个 Shader 学习地图与分类树

生成时间：2026-07-14T08:45:02.105Z

这是唯一的全量学习树：1000 个 Shader 每个只放入一个主学习章节，按学习前置关系从基础语言走到完整作品。
当前地图记录覆盖：1000/1000。叶子只保留 Shader ID、名称、中文学习主题、难度与学习定位，并链接到深读报告。

## 阅读顺序

- 第 1 阶段：基础语言：坐标、形状、随机与读代码
- 第 2 阶段：程序几何：射线、SDF、高度场、体素与空间折叠
- 第 3 阶段：材质与画面可信度：光照、透明、PBR 与后处理
- 第 4 阶段：自然与能量现象：水、地形、云、火焰、宇宙
- 第 5 阶段：状态系统：多 Pass、反馈、模拟、音频与交互
- 第 6 阶段：完整作品：风格、工程组织、性能与改写

## 完整分类树

## 第 1 阶段：基础语言：坐标、形状、随机与读代码（119）

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

### 1.1 坐标系统、时间驱动与调色（8）

掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

- [`Md23DV` GLSL 2D Tutorials](../01-深读源文档/逐篇分析/Md23DV-GLSL_2D_Tutorials.md)：早期 Shadertoy GLSL 2D 入门教程合集。难度 1，教程
- [`mtyGWy` Shader Art Coding Introduction](../01-深读源文档/逐篇分析/mtyGWy-Shader_Art_Coding_Introduction.md)：shader art 入门型发光图案。难度 1，教程
- [`ll2GD3` Palettes](../01-深读源文档/逐篇分析/ll2GD3-Palettes.md)：余弦调色板公式演示 shader。难度 1，教程
- [`lsdGzN` Will it blend](../01-深读源文档/逐篇分析/lsdGzN-Will_it_blend.md)：颜色插值方式对比 shader。难度 2，参考
- [`MsS3Wc` Smooth HSV](../01-深读源文档/逐篇分析/MsS3Wc-Smooth_HSV.md)：平滑 HSV 转 RGB 的颜色空间演示。难度 1，教程
- [`XdlSDs` [SIG2014] - Total Noob](../01-深读源文档/逐篇分析/XdlSDs-_SIG2014_-_Total_Noob.md)：极坐标入门 shader。难度 1，教程
- [`4sjXW1` Sphere mappings](../01-深读源文档/逐篇分析/4sjXW1-Sphere_mappings.md)：球面 UV/投影方案对比 shader。难度 2，教程
- [`lX2GDR` Glossy Gradients](../01-深读源文档/逐篇分析/lX2GDR-Glossy_Gradients.md)：极简迭代余弦渐变 shader。难度 1，案例

### 1.2 2D 形状函数、mask 与抗锯齿（63）

用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

- [`4dfXDn` 2d signed distance functions](../01-深读源文档/逐篇分析/4dfXDn-2d_signed_distance_functions.md)：2D SDF 教程型 shader。难度 2，教程
- [`ltXSDB` Bezier - Signed Distance](../01-深读源文档/逐篇分析/ltXSDB-Bezier_-_Signed_Distance.md)：二次 Bezier SDF 的教学实现。难度 3，教程
- [`XtBfzz` Filtered grid (box, 2D)](../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md)：解析抗锯齿程序化网格教学 shader。难度 3，教程
- [`lsXcWn` Smiley Tutorial](../01-深读源文档/逐篇分析/lsXcWn-Smiley_Tutorial.md)：2D 卡通笑脸绘制教程 shader。难度 2，教程
- [`4lGSDw` Fourier - interpolation](../01-深读源文档/逐篇分析/4lGSDw-Fourier_-_interpolation.md)：很适合作教学的 DFT 曲线插值 shader。难度 3，教程
- [`Xd2GR3` Hexagons - distance](../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md)：二维六边形距离函数演示。难度 2，教程
- [`st2BRd` Smoothsteps](../01-深读源文档/逐篇分析/st2BRd-Smoothsteps.md)：smoothstep 家族函数的可视化教材 shader。难度 1，教程
- [`4tc3DX` Glorious Line Algorithm](../01-深读源文档/逐篇分析/4tc3DX-Glorious_Line_Algorithm.md)：面向实用绘制的 2D SDF 线段库示例。难度 2，教程
- [`XsyGRW` 2D SDF Toy](../01-深读源文档/逐篇分析/XsyGRW-2D_SDF_Toy.md)：2D SDF 调试与教学 shader。难度 2，教程
- [`XlcSz2` filtered checker (box, 2D)](../01-深读源文档/逐篇分析/XlcSz2-filtered_checker_box_2D_.md)：程序棋盘格解析滤波教学 shader。难度 3，教程
- [`7tKGRc` Straight Flagstone Tiles](../01-深读源文档/逐篇分析/7tKGRc-Straight_Flagstone_Tiles.md)：非对称矩形石板 tiling shader。难度 3，教程
- [`ldscWH` Smooth Noise Contours](../01-深读源文档/逐篇分析/ldscWH-Smooth_Noise_Contours.md)：单 pass 的抗锯齿噪声等高线 shader。难度 3，教程
- [`WtScDt` Bandlimited Synthesis 1](../01-深读源文档/逐篇分析/WtScDt-Bandlimited_Synthesis_1.md)：余弦调色函数的带限合成示例。难度 3，教程
- [`Xt3yDS` Isoline triangle](../01-深读源文档/逐篇分析/Xt3yDS-Isoline_triangle.md)：fwidth 等值线三角图案 shader。难度 3，教程
- [`ldGcDh` Favela](../01-深读源文档/逐篇分析/ldGcDh-Favela.md)：“六边形网格里的等距城市生成器”。难度 4，核心
- [`MsGczV` Planetary gears](../01-深读源文档/逐篇分析/MsGczV-Planetary_gears.md)：2D 程序齿轮动画。难度 2，教程
- [`4sdXDX` Smooth Voronoi Contours](../01-深读源文档/逐篇分析/4sdXDX-Smooth_Voronoi_Contours.md)：平滑 Voronoi 等值线示例。难度 3，教程
- [`MljXzz` Isometric City 2.5D](../01-深读源文档/逐篇分析/MljXzz-Isometric_City_2.5D.md)：纯 2D 片元实现的等距城市。难度 4，核心
- [`WdK3Dz` NEON LOVE](../01-深读源文档/逐篇分析/WdK3Dz-NEON_LOVE.md)：二次贝塞尔 SDF 霓虹心形 shader。难度 2，教程
- [`flt3zl` Glowing Offset Triangles](../01-深读源文档/逐篇分析/flt3zl-Glowing_Offset_Triangles.md)：程序化发光三角裂缝 shader。难度 3，核心
- [`llSyDh` Hexagonal Maze Flow](../01-深读源文档/逐篇分析/llSyDh-Hexagonal_Maze_Flow.md)：六边形 Truchet 迷宫 shader。难度 3，核心
- [`MdfBzl` ice and fire](../01-深读源文档/逐篇分析/MdfBzl-ice_and_fire.md)：抖动三角晶格着色器。难度 3，教程
- [`NlK3Wt` Cyberspace data warehouse](../01-深读源文档/逐篇分析/NlK3Wt-Cyberspace_data_warehouse.md)：hex grid 到等距 cube 的赛博数据仓库 shader。难度 3，核心
- [`sdBSWc` Smoothstep Integral](../01-深读源文档/逐篇分析/sdBSWc-Smoothstep_Integral.md)：用蝴蝶振翅演示 smoothstep 积分的动画教学 shader。难度 3，教程
- [`ltfXzj` [SIG15] sigmoids n sines](../01-深读源文档/逐篇分析/ltfXzj-_SIG15_sigmoids_n_sines.md)：纯数学 2D procedural 条目。难度 2，案例
- [`Xt23z3` Ring Twister](../01-深读源文档/逐篇分析/Xt23z3-Ring_Twister.md)：完全 2D 的扭转环带 shader。难度 2，核心
- [`XsfGRn` Heart - 2D](../01-深读源文档/逐篇分析/XsfGRn-Heart_-_2D.md)：极简 2D 心形公式 shader。难度 1，教程
- [`4cVfWG` Hexagon X5](../01-深读源文档/逐篇分析/4cVfWG-Hexagon_X5.md)：log-polar 六边形 Truchet 图案 shader。难度 2，核心
- [`4dVXDt` smoke rings](../01-深读源文档/逐篇分析/4dVXDt-smoke_rings.md)：2D 程序烟环。难度 2，案例
- [`4tXSzM` square wave](../01-深读源文档/逐篇分析/4tXSzM-square_wave.md)：Fourier epicycle 方波/三角波构造示意 shader。难度 2，教程
- [`lss3Df` Circle pattern](../01-深读源文档/逐篇分析/lss3Df-Circle_pattern.md)：交错双网格程序图案。难度 2，核心
- [`4ccfRn` Weird Truchet / New Keyboard](../01-深读源文档/逐篇分析/4ccfRn-Weird_Truchet_New_Keyboard.md)：log-polar Truchet 图案练习。难度 3，核心
- [`4td3zj` Raymarched Hexagonal Truchet](../01-深读源文档/逐篇分析/4td3zj-Raymarched_Hexagonal_Truchet.md)：把六边形 Truchet 图案 raymarch 成浮雕表面的...。难度 3，核心
- [`fdjfDc` Jeweled Vortex](../01-深读源文档/逐篇分析/fdjfDc-Jeweled_Vortex.md)：以复平面/极坐标幂变换为核心的 2D 数学漩涡。难度 3，核心
- [`ldfczS` isovalues 3](../01-深读源文档/逐篇分析/ldfczS-isovalues_3.md)：短小的噪声等值线反馈 shader。难度 3，核心
- [`NdKyDw` Hex marching](../01-深读源文档/逐篇分析/NdKyDw-Hex_marching.md)：六边形平面层叠出来的霓虹隧道 shader。难度 3，核心
- [`Md2yWR` A Spiral of Circles](../01-深读源文档/逐篇分析/Md2yWR-A_Spiral_of_Circles.md)：极简螺旋圆点动画 shader。难度 1，教程
- [`Mts3zM` Overly satisfying](../01-深读源文档/逐篇分析/Mts3zM-Overly_satisfying.md)：极坐标同心弧动画 shader。难度 2，核心
- [`WtfGDX` Triangle Grid Contouring](../01-深读源文档/逐篇分析/WtfGDX-Triangle_Grid_Contouring.md)：三角网格等值线绘制实验。难度 3，案例
- [`4dsGzH` Waves](../01-深读源文档/逐篇分析/4dsGzH-Waves.md)：极简发光波形 shader。难度 1，案例
- [`lcSGDD` cube wave 3](../01-深读源文档/逐篇分析/lcSGDD-cube_wave_3.md)：极简的线框立方体波。难度 1，教程
- [`mdBSRt` tiles, interesting patterns](../01-深读源文档/逐篇分析/mdBSRt-tiles_interesting_patterns.md)：短小的旋转 tile pattern shader。难度 1，案例
- [`4ctcRl` Segmented spiral whirlpool](../01-深读源文档/逐篇分析/4ctcRl-Segmented_spiral_whirlpool.md)：短小的极坐标分段 SDF 漩涡。难度 2，案例
- [`4dSfDK` glow shader test 2](../01-深读源文档/逐篇分析/4dSfDK-glow_shader_test_2.md)：极坐标噪声驱动的发光环测试 shader。难度 2，教程
- [`4s2yW1` Bokeh Paralax](../01-深读源文档/逐篇分析/4s2yW1-Bokeh_Paralax.md)：程序化 2D bokeh 背景。难度 2，案例
- [`Ms3SzB` rosace 3c](../01-深读源文档/逐篇分析/Ms3SzB-rosace_3c.md)：短代码极坐标花结 shader。难度 2，案例
- [`wtcSzN` DVD Bounce](../01-深读源文档/逐篇分析/wtcSzN-DVD_Bounce.md)：把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。难度 2，案例
- [`XsX3zl` 70s Melt](../01-深读源文档/逐篇分析/XsX3zl-70s_Melt.md)：正弦迭代 warp 的迷幻色场。难度 2，案例
- [`XtSBDK` wave greek frieze 5 (animated)](../01-深读源文档/逐篇分析/XtSBDK-wave_greek_frieze_5_animated_.md)：极坐标螺旋饰带 shader。难度 2，案例
- [`DtXfDr` Discoteq 2](../01-深读源文档/逐篇分析/DtXfDr-Discoteq_2.md)：18 行的极简发光线条 shader。难度 1，教程
- [`ltBXRc` Shiny Circle](../01-深读源文档/逐篇分析/ltBXRc-Shiny_Circle.md)：低复杂度的 2D 发光圆环。难度 1，教程
- [`Xd2XWR` Time Coordinates](../01-深读源文档/逐篇分析/Xd2XWR-Time_Coordinates.md)：Doctor Who 风格的时间坐标线框 shader。难度 2，案例
- [`4dGGzc` Flower of life RGB](../01-深读源文档/逐篇分析/4dGGzc-Flower_of_life_RGB.md)：基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader。难度 1，案例
- [`4dl3zn` Bubbles](../01-深读源文档/逐篇分析/4dl3zn-Bubbles.md)：极简二维气泡动画。难度 1，教程
- [`7tyyDy` Supah frosted glass](../01-深读源文档/逐篇分析/7tyyDy-Supah_frosted_glass.md)：极简 frosted glass 遮罩实验。难度 1，教程
- [`Ms2SWW` Deform - square tunnel](../01-深读源文档/逐篇分析/Ms2SWW-Deform_-_square_tunnel.md)：2D 方形 tunnel 平面变形 shader。难度 1，案例
- [`Wts3DB` Synth waves](../01-深读源文档/逐篇分析/Wts3DB-Synth_waves.md)：由 simplex noise 驱动的彩色波形线场 shader。难度 1，案例
- [`Xs2GDd` [SH2014] Cellular](../01-深读源文档/逐篇分析/Xs2GDd-_SH2014_Cellular.md)：简洁的 2D 细胞图案动画。难度 1，教程
- [`XsBfRW` Pretty Hip](../01-深读源文档/逐篇分析/XsBfRW-Pretty_Hip.md)：极简 2D 菱形方格动效。难度 1，案例
- [`4dsXzM` Fovea detector](../01-深读源文档/逐篇分析/4dsXzM-Fovea_detector.md)：用于观察中央凹视觉范围的感知实验 shader。难度 1，案例
- [`Mdt3Df` Snow (as shown in sweden)](../01-深读源文档/逐篇分析/Mdt3Df-Snow_as_shown_in_sweden_.md)：无状态的 2D 多层降雪 shader。难度 1，案例
- [`3ttSzr` crumpledWave](../01-深读源文档/逐篇分析/3ttSzr-crumpledWave.md)：极简坐标反馈 shader。难度 1，案例
- [`MlyGzW` Light Circles](../01-深读源文档/逐篇分析/MlyGzW-Light_Circles.md)：19 行极简日食 halo shader。难度 1，案例

### 1.3 Hash、随机、噪声与 fBM（43）

理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

- [`4djSRW` Hash without Sine](../01-深读源文档/逐篇分析/4djSRW-Hash_without_Sine.md)：跨平台 hash 函数工具 shader。难度 2，参考
- [`4dS3Wd` 1D, 2D & 3D Value Noise](../01-深读源文档/逐篇分析/4dS3Wd-_1D_2D_3D_Value_Noise.md)：value noise 教学 shader。难度 2，教程
- [`XlGcRh` Hash Functions for GPU Rendering](../01-深读源文档/逐篇分析/XlGcRh-Hash_Functions_for_GPU_Rendering.md)：GPU hash 函数论文配套可视化 shader。难度 2，参考
- [`lsf3WH` Noise - value - 2D](../01-深读源文档/逐篇分析/lsf3WH-Noise_-_value_-_2D.md)：这是一个 2D value noise 教学 shader。难度 1，教程
- [`MslGD8` Voronoi - basic](../01-深读源文档/逐篇分析/MslGD8-Voronoi_-_basic.md)：最小 2D Voronoi/Worley 教学 shader。难度 1，教程
- [`XdXGW8` Noise - gradient - 2D](../01-深读源文档/逐篇分析/XdXGW8-Noise_-_gradient_-_2D.md)：gradient noise 教学 shader。难度 1，教程
- [`4sc3z2` Noise Lab (3D)](../01-深读源文档/逐篇分析/4sc3z2-Noise_Lab_3D_.md)：3D noise lab 教学 shader。难度 2，教程
- [`4sfGzS` Noise - value - 3D](../01-深读源文档/逐篇分析/4sfGzS-Noise_-_value_-_3D.md)：MIT 许可的 3D value noise 教程 shader。难度 2，教程
- [`Xd23Dh` Voronoise](../01-深读源文档/逐篇分析/Xd23Dh-Voronoise.md)：Voronoi 与噪声之间的连续泛化函数。难度 2，教程
- [`XsX3zB` 3d simplex noise](../01-深读源文档/逐篇分析/XsX3zB-3d_simplex_noise.md)：MIT 许可的 3D simplex noise 教学 shader。难度 2，教程
- [`4s23zz` Warping - procedural 1](../01-深读源文档/逐篇分析/4s23zz-Warping_-_procedural_1.md)：经典二维域扭曲纹理。难度 3，教程
- [`lsl3RH` Warping - procedural 2](../01-深读源文档/逐篇分析/lsl3RH-Warping_-_procedural_2.md)：IQ 的 domain warping 教学型 shader。难度 3，教程
- [`3dVXDc` Tileable Perlin-Worley 3D](../01-深读源文档/逐篇分析/3dVXDc-Tileable_Perlin-Worley_3D.md)：用于体积云的 tileable 3D Perlin-Worle...。难度 4，参考
- [`Msf3WH` Noise - simplex - 2D](../01-深读源文档/逐篇分析/Msf3WH-Noise_-_simplex_-_2D.md)：二维 simplex noise 与四层分形噪声教学案例。难度 1，教程
- [`4ssXRX` noise distributions](../01-深读源文档/逐篇分析/4ssXRX-noise_distributions.md)：随机分布教学 shader。难度 2，教程
- [`ldl3W8` Voronoi - distances](../01-深读源文档/逐篇分析/ldl3W8-Voronoi_-_distances.md)：正确计算 Voronoi 细胞内部距离和边界的教学 shader。难度 2，教程
- [`tdG3Rd` Base warp fBM](../01-深读源文档/逐篇分析/tdG3Rd-Base_warp_fBM.md)：domain-warped fBM 基础纹理。难度 2，教程
- [`ldB3zc` Voronoi - smooth](../01-深读源文档/逐篇分析/ldB3zc-Voronoi_-_smooth.md)：smooth Voronoi 教学 shader。难度 1，教程
- [`4t2SDh` A faster triangle noise](../01-深读源文档/逐篇分析/4t2SDh-A_faster_triangle_noise.md)：随机分布可视化 shader。难度 2，教程
- [`MdSXzz` Warping - procedural 4](../01-深读源文档/逐篇分析/MdSXzz-Warping_-_procedural_4.md)：经典 2D FBM domain warping 示例。难度 3，教程
- [`mlsSWH` Visualizing Curl Noise](../01-深读源文档/逐篇分析/mlsSWH-Visualizing_Curl_Noise.md)：“curl 场驱动坐标反馈”的视觉化样本。难度 4，核心
- [`lslXRS` Noise animation - Lava](../01-深读源文档/逐篇分析/lslXRS-Noise_animation_-_Lava.md)：基于 flow noise 的二维熔岩动画。难度 3，教程
- [`MdSGRc` Voronoi - metrics](../01-深读源文档/逐篇分析/MdSGRc-Voronoi_-_metrics.md)：展示 Voronoi 距离度量影响的基础 shader。难度 1，教程
- [`ldlXRS` Noise animation - Electric](../01-深读源文档/逐篇分析/ldlXRS-Noise_animation_-_Electric.md)：二维电场噪声动画。难度 3，核心
- [`XlBXWw` Quasi Infinite Zoom Voronoi](../01-深读源文档/逐篇分析/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md)：Voronoi 版 quasi infinite zoom s...。难度 3，核心
- [`ll3GRM` Rounded Voronoi Borders](../01-深读源文档/逐篇分析/ll3GRM-Rounded_Voronoi_Borders.md)：圆角 Voronoi 边界材质。难度 3，教程
- [`lsyfDV` Noise Flow Lines](../01-深读源文档/逐篇分析/lsyfDV-Noise_Flow_Lines.md)：二维噪声流线实时近似方案。难度 3，核心
- [`MdlXRS` Noise animation - Flow](../01-深读源文档/逐篇分析/MdlXRS-Noise_animation_-_Flow.md)：归一化向量场驱动的 flow-noise 螺旋火焰 shader。难度 3，教程
- [`ld3Szs` 3D Cellular Tiling](../01-深读源文档/逐篇分析/ld3Szs-3D_Cellular_Tiling.md)：用可重复 cellular tile 伪造 3D Vorono...。难度 4，核心
- [`4sl3Dr` Digital Brain](../01-深读源文档/逐篇分析/4sl3Dr-Digital_Brain.md)：Voronoi 科技网络纹理。难度 2，核心
- [`4s23WK` Swirly Thing](../01-深读源文档/逐篇分析/4s23WK-Swirly_Thing.md)：Curl noise 纹理流动 shader。难度 3，核心
- [`llsSDf` Soap bubbles 2D](../01-深读源文档/逐篇分析/llsSDf-Soap_bubbles_2D.md)：绿色背景上的多层透明肥皂泡。难度 3，核心
- [`lsSGRc` Blocks](../01-深读源文档/逐篇分析/lsSGRc-Blocks.md)：纹理化二维 Voronoi 方块 shader。难度 3，核心
- [`MtBGRD` Spherical voronoi](../01-深读源文档/逐篇分析/MtBGRD-Spherical_voronoi.md)：球面 Voronoi 分布算法可视化。难度 3，教程
- [`Md33zB` Rorschach test](../01-深读源文档/逐篇分析/Md33zB-Rorschach_test.md)：镜像阈值噪声生成墨迹图案的 shader。难度 2，教程
- [`4ddXW4` Noise 3D Fly Through](../01-深读源文档/逐篇分析/4ddXW4-Noise_3D_Fly_Through.md)：三维噪声等值面飞行 raymarch shader。难度 3，核心
- [`Xs3fR4` Vorocracks marble](../01-深读源文档/逐篇分析/Xs3fR4-Vorocracks_marble.md)：Voronoi 裂纹 marble 纹理。难度 3，核心
- [`MtKSWW` Dynamism](../01-深读源文档/逐篇分析/MtKSWW-Dynamism.md)：“噪声梯度的散度”可视化 shader。难度 4，进阶
- [`Ml2GWy` Fractal Tiling](../01-深读源文档/逐篇分析/Ml2GWy-Fractal_Tiling.md)：六层随机 cell tiling。难度 1，教程
- [`XdyXz3` Noise Holes](../01-深读源文档/逐篇分析/XdyXz3-Noise_Holes.md)：把 simplex noise 转成“彩色纸层洞”的 2D s...。难度 2，教程
- [`4tdSWr` 2D Clouds](../01-深读源文档/逐篇分析/4tdSWr-2D_Clouds.md)：轻量 2D 程序云 shader。难度 2，教程
- [`lsfGRr` Beautypi](../01-深读源文档/逐篇分析/lsfGRr-Beautypi.md)：居中的程序化虹膜/眼睛 logo。难度 1，案例
- [`wdyczG` Gradient Flow](../01-深读源文档/逐篇分析/wdyczG-Gradient_Flow.md)：纯 2D mesh gradient / wave warp...。难度 1，案例

### 1.4 读 ShaderToy 工程、拆函数与调试（5）

建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

- [`4dSfRc` [SH17C] Raymarching tutorial](../01-深读源文档/逐篇分析/4dSfRc-_SH17C_Raymarching_tutorial.md)：完全用 Shadertoy 实现的 raymarching 交互教程。难度 3，教程
- [`MdBfRK` [SH17C] Let's Make A Ray Marcher](../01-深读源文档/逐篇分析/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md)：交互式 raymarching 教程 shader。难度 3，教程
- [`lslXD8` SDF Tracing Visualization](../01-深读源文档/逐篇分析/lslXD8-SDF_Tracing_Visualization.md)：用于解释 SDF sphere tracing 的可视化 sh...。难度 3，教程
- [`wlSGWy` Raymarching in Raymarching](../01-深读源文档/逐篇分析/wlSGWy-Raymarching_in_Raymarching.md)：把 raymarching 过程本身 raymarch 出来的...。难度 3，教程
- [`4s23DG` 2D Vector Field Flow](../01-深读源文档/逐篇分析/4s23DG-2D_Vector_Field_Flow.md)：矢量场/速度场可视化工具。难度 2，教程

## 第 2 阶段：程序几何：射线、SDF、高度场、体素与空间折叠（234）

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

### 2.1 相机射线与解析几何求交（18）

掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

- [`tl23Rm` Ray Tracing - Primitives](../01-深读源文档/逐篇分析/tl23Rm-Ray_Tracing_-_Primitives.md)：ray-primitive intersection 函数库加...。难度 5，参考
- [`XsGyDh` Raytraced Quartic Surface](../01-深读源文档/逐篇分析/XsGyDh-Raytraced_Quartic_Surface.md)：解析四次曲面 ray tracing shader。难度 5，参考
- [`4ljGRd` Annotated Ray Tracing](../01-深读源文档/逐篇分析/4ljGRd-Annotated_Ray_Tracing.md)：带大量注释的基础 ray tracing 教学 shader。难度 2，教程
- [`lsfGDB` CoordSys - intersection](../01-深读源文档/逐篇分析/lsfGDB-CoordSys_-_intersection.md)：展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。难度 2，教程
- [`3dXGWB` Stop Motion Fox](../01-深读源文档/逐篇分析/3dXGWB-Stop_Motion_Fox.md)：“shader 内嵌低模网格 + buffer 顶点动画 +...。难度 5，参考
- [`wlBcWc` Raytraced Swept BSpline Surfaces](../01-深读源文档/逐篇分析/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md)：解析求交的 B-spline 旋转曲面器皿案例。难度 5，参考
- [`XdBGzd` Sphere - projection](../01-深读源文档/逐篇分析/XdBGzd-Sphere_-_projection.md)：解析投影教学 shader。难度 3，教程
- [`tlSSDV` Robotic Arm Hunting Lights](../01-深读源文档/逐篇分析/tlSSDV-Robotic_Arm_Hunting_Lights.md)：解析 ray tracer 版的 Shadertoy 机械臂场景。难度 5，参考
- [`MsSSWV` Sphere - antialias](../01-深读源文档/逐篇分析/MsSSWV-Sphere_-_antialias.md)：解析球体抗锯齿 demo。难度 4，进阶
- [`4lSXzh` Traced Minkowski Tube](../01-深读源文档/逐篇分析/4lSXzh-Traced_Minkowski_Tube.md)：解析求交的圆角方形 tunnel shader。难度 3，教程
- [`4slGzn` Rasterizer - Object](../01-深读源文档/逐篇分析/4slGzn-Rasterizer_-_Object.md)：片元着色器实现的软件三角形光栅器。难度 4，参考
- [`XdjXWK` Repelling](../01-深读源文档/逐篇分析/XdjXWK-Repelling.md)：解析球体渲染和简易碰撞排斥案例。难度 3，核心
- [`msjXDR` Curved Surface Reflection](../01-深读源文档/逐篇分析/msjXDR-Curved_Surface_Reflection.md)：交互式 2D 曲面反射模拟 shader。难度 4，核心
- [`MsjSzz` Da Rasterizer](../01-深读源文档/逐篇分析/MsjSzz-Da_Rasterizer.md)：手写极简 rasterizer shader。难度 2，教程
- [`NslGRN` Cube lines](../01-深读源文档/逐篇分析/NslGRN-Cube_lines.md)：可配置的发光线条立方体 shader。难度 3，核心
- [`tslGz7` Stateless Fight](../01-深读源文档/逐篇分析/tslGz7-Stateless_Fight.md)：无历史状态的多球碰撞渲染案例。难度 3，核心
- [`XsfBRH` sphere intersect pub](../01-深读源文档/逐篇分析/XsfBRH-sphere_intersect_pub.md)：解析球体交点加 procedural 热流纹理的 shader。难度 3，案例
- [`MfjyWK` Starry planes](../01-深读源文档/逐篇分析/MfjyWK-Starry_planes.md)：CC0 的星形平面隧道。难度 2，教程

### 2.2 SDF 基元、布尔组合与 Raymarching（91）

理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

- [`Xds3zN` Raymarching - Primitives](../01-深读源文档/逐篇分析/Xds3zN-Raymarching_-_Primitives.md)：SDF/raymarching 基元图鉴。难度 2，参考
- [`llt3R4` Ray Marching: Part 1](../01-深读源文档/逐篇分析/llt3R4-Ray_Marching_Part_1.md)：SDF ray marching 入门教程 shader。难度 1，教程
- [`WtGXDD` RayMarching starting point](../01-深读源文档/逐篇分析/WtGXDD-RayMarching_starting_point.md)：结构清晰的 SDF raymarch 入门骨架。难度 1，教程
- [`Xl2XWt` SDF Tutorial 1 : box & balloon](../01-深读源文档/逐篇分析/Xl2XWt-SDF_Tutorial_1_box_balloon.md)：这是一个非常适合人类学习的 SDF 教程条目。难度 2，教程
- [`XllGW4` HOWTO: Ray Marching](../01-深读源文档/逐篇分析/XllGW4-HOWTO_Ray_Marching.md)：ray marching 入门教学 shader。难度 3，教程
- [`lt33z7` Ray Marching: Part 2](../01-深读源文档/逐篇分析/lt33z7-Ray_Marching_Part_2.md)：ray marching 教程 shader。难度 2，教程
- [`Ml2XRD` Raymarching Basic](../01-深读源文档/逐篇分析/Ml2XRD-Raymarching_Basic.md)：极简 raymarching 基础示例。难度 2，教程
- [`lsfXWH` SH - visualizer](../01-深读源文档/逐篇分析/lsfXWH-SH_-_visualizer.md)：MIT 许可的 spherical harmonics 教学可视化。难度 3，教程
- [`ldj3Wh` Quadratic Bezier - distance](../01-深读源文档/逐篇分析/ldj3Wh-Quadratic_Bezier_-_distance.md)：用解析二次 Bezier 距离函数构造三维有机曲线的 raym...。难度 4，进阶
- [`4dtGWM` Arlo](../01-深读源文档/逐篇分析/4dtGWM-Arlo.md)：Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。难度 5，参考
- [`4tXcRl` Simple Greeble - Split4](../01-深读源文档/逐篇分析/4tXcRl-Simple_Greeble_-_Split4.md)：用 Split4 shape grammar 生成科幻 gre...。难度 5，参考
- [`dl2fzz` Extruded Bauhaus Truchet Pattern](../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md)：完整的程序材质/几何构图样本。难度 5，参考
- [`4tcGDr` Ray Marching: Part 6](../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md)：ray marching 教程第六部分的 CSG 示例。难度 3，教程
- [`NddGzH` UV Mapping Truchet Tiles](../01-深读源文档/逐篇分析/NddGzH-UV_Mapping_Truchet_Tiles.md)：重点研究 Truchet 管段 UV mapping 的 ra...。难度 4，进阶
- [`Msc3z8` Shadering Chameleon V2.0](../01-深读源文档/逐篇分析/Msc3z8-Shadering_Chameleon_V2.0.md)：很完整的 SDF 角色小场景。难度 5，参考
- [`MsXGWr` Mike](../01-深读源文档/逐篇分析/MsXGWr-Mike.md)：高质量的 SDF 角色建模案例。难度 5，参考
- [`ttlGR4` Flying Centipede](../01-深读源文档/逐篇分析/ttlGR4-Flying_Centipede.md)：单 pass 程序生物 shader。难度 5，参考
- [`7lsGRf` Pistons with Motion Blur](../01-深读源文档/逐篇分析/7lsGRf-Pistons_with_Motion_Blur.md)：程序机械 SDF + 真实时间采样运动模糊 + sound p...。难度 4，参考
- [`MlSXzG` Are Gee Be](../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md)：软融合 RGB SDF 球体的 raymarch 光照实验。难度 4，核心
- [`XlccWH` [SH18] Rabbit Character](../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md)：用 SDF 平滑布尔组合搭出来的卡通角色 shader。难度 4，核心
- [`4d2cWd` Splitting DNA](../01-深读源文档/逐篇分析/4d2cWd-Splitting_DNA.md)：原子级 DNA 双螺旋 SDF shader。难度 5，参考
- [`wdVGD3` Abandoned Construction](../01-深读源文档/逐篇分析/wdVGD3-Abandoned_Construction.md)：程序化 herringbone 建筑场景 shader。难度 5，参考
- [`wllczX` Phyllotaxes](../01-深读源文档/逐篇分析/wllczX-Phyllotaxes.md)：Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄...。难度 5，参考
- [`wtf3RM` ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ](../01-深读源文档/逐篇分析/wtf3RM-_s_.md)：重建模量的 SDF 人物/雕塑 shader。难度 5，参考
- [`XssczX` Moebius Ants](../01-深读源文档/逐篇分析/XssczX-Moebius_Ants.md)：Moebius Ants 是纯程序 SDF 场景。难度 5，参考
- [`ld2GRz` Metaballs - Quintic](../01-深读源文档/逐篇分析/ld2GRz-Metaballs_-_Quintic.md)：演示 quintic falloff 的 metaballs...。难度 4，进阶
- [`llXGR4` Raymarching Antialiasing](../01-深读源文档/逐篇分析/llXGR4-Raymarching_Antialiasing.md)：raymarched 软管场景，用来展示距离场抗锯齿。难度 4，参考
- [`DlyyWR` DULL SKULL - Prometheus](../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md)：以人体骨骼和骷髅为主题的 SDF 雕刻 shader。难度 5，参考
- [`ldcyW4` tardigrade](../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md)：多 pass 的程序化水熊虫模型。难度 5，参考
- [`Md3GR4` Meditation for dummies](../01-深读源文档/逐篇分析/Md3GR4-Meditation_for_dummies.md)：SDF 人头角色建模 shader。难度 5，参考
- [`W3VXWc` Random Subdivision Traversal](../01-深读源文档/逐篇分析/W3VXWc-Random_Subdivision_Traversal.md)：随机细分透光方块 traversal shader。难度 5，参考
- [`4l2cD3` Dual 3D Truchet Tiles](../01-深读源文档/逐篇分析/4l2cD3-Dual_3D_Truchet_Tiles.md)：高密度 3D Truchet 管道迷宫。难度 4，进阶
- [`4slSWf` Bender](../01-深读源文档/逐篇分析/4slSWf-Bender.md)：教育用途的 SDF 卡通角色建模示例。难度 4，核心
- [`4sS3zG` Dolphin](../01-深读源文档/逐篇分析/4sS3zG-Dolphin.md)：无模型的程序化海豚 shader。难度 4，核心
- [`4XsfDs` DULL SKULL - Prologue](../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md)：SDF 骷髅头解剖练习。难度 4，进阶
- [`fldXWS` Cubic Dispersal](../01-深读源文档/逐篇分析/fldXWS-Cubic_Dispersal.md)：动态递归细分立方阵列 shader。难度 4，核心
- [`llGGzh` Maze Lattice](../01-深读源文档/逐篇分析/llGGzh-Maze_Lattice.md)：迷宫 lattice 的表面化版本。难度 4，核心
- [`wlVGRz` Echeveria](../01-深读源文档/逐篇分析/wlVGRz-Echeveria.md)：SDF 多肉植物生成器。难度 4，核心
- [`wlVSDK` Danger Noodle](../01-深读源文档/逐篇分析/wlVSDK-Danger_Noodle.md)：纯 SDF 建模的近景蛇头 shader。难度 4，进阶
- [`4tdcWS` [SH18] Woman](../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md)：固定视角的程序人体雕塑 shader。难度 5，进阶
- [`ltdyDl` Puffy](../01-深读源文档/逐篇分析/ltdyDl-Puffy.md)：SDF 河豚角色 shader。难度 5，核心
- [`wdGXzK` Wait.. what? CyberTruck!](../01-深读源文档/逐篇分析/wdGXzK-Wait.._what_CyberTruck_.md)：手工 SDF 建模的 Cybertruck 霓虹展示。难度 5，进阶
- [`wsGczG` ED-209](../01-深读源文档/逐篇分析/wsGczG-ED-209.md)：用 SDF 手工建模的 ED-209 机器人 shader。难度 5，进阶
- [`lt2fD3` Kirby Jump](../01-深读源文档/逐篇分析/lt2fD3-Kirby_Jump.md)：纯代码建模的 Kirby 角色 SDF shader。难度 3，核心
- [`ttVBzd` Extruded Truchet Pattern](../01-深读源文档/逐篇分析/ttVBzd-Extruded_Truchet_Pattern.md)：挤出式 Truchet SDF shader。难度 3，核心
- [`3tXXRn` Tentacle Object](../01-深读源文档/逐篇分析/3tXXRn-Tentacle_Object.md)：基于 spherical Fibonacci 点分布的有机触须...。难度 4，进阶
- [`4tl3RM` Robin](../01-深读源文档/逐篇分析/4tl3RM-Robin_.md)：用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。难度 4，核心
- [`ldfGWn` Truchet Tentacles](../01-深读源文档/逐篇分析/ldfGWn-Truchet_Tentacles.md)：3D Truchet 管道场景。难度 4，核心
- [`ldj3Dm` Fish swimming](../01-深读源文档/逐篇分析/ldj3Dm-Fish_swimming.md)：用骨架式 SDF 建模的游鱼 shader。难度 4，核心
- [`MdBSDt` Bacterium](../01-深读源文档/逐篇分析/MdBSDt-Bacterium.md)：显微镜风格 SDF 细菌场景。难度 4，核心
- [`MlBSDW` Entangled Vines](../01-深读源文档/逐篇分析/MlBSDW-Entangled_Vines.md)：Log-bisection 藤蔓穿行 shader。难度 4，核心
- [`Mt33W2` GCLH [Commented]](../01-深读源文档/逐篇分析/Mt33W2-GCLH_Commented_.md)：注释友好的 SDF 地砖 + DNA helix raymar...。难度 4，进阶
- [`WtGXWm` Echeveria II](../01-深读源文档/逐篇分析/WtGXWm-Echeveria_II.md)：程序化多肉莲座花。难度 4，核心
- [`Mss3zM` Insect](../01-深读源文档/逐篇分析/Mss3zM-Insect.md)：固定输入纹理驱动的程序化昆虫动画。难度 5，进阶
- [`3sySRK` CineShader Lava](../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md)：简洁的 CineShader raymarch 模板。难度 2，核心
- [`MlXSWX` Abstract Corridor](../01-深读源文档/逐篇分析/MlXSWX-Abstract_Corridor.md)：抽象破碎隧道 raymarch。难度 3，核心
- [`Mly3WV` Oldschool Tube](../01-深读源文档/逐篇分析/Mly3WV-Oldschool_Tube.md)：圆柱映射的旧派隧道 shader。难度 3，核心
- [`XcS3zK` Inside the torus](../01-深读源文档/逐篇分析/XcS3zK-Inside_the_torus.md)：从 torus 内壁观察的 gyroid raymarch。难度 3，核心
- [`XtX3R2` Page Curl Effect on Ball](../01-深读源文档/逐篇分析/XtX3R2-Page_Curl_Effect_on_Ball.md)：把 2D 卷页算法嵌入 3D SDF 球体的 shader。难度 3，核心
- [`4sVczV` h e e e l i x](../01-深读源文档/逐篇分析/4sVczV-h_e_e_e_l_i_x.md)：把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he...。难度 4，核心
- [`4tlSWl` Steel Lattice](../01-深读源文档/逐篇分析/4tlSWl-Steel_Lattice.md)：raymarched 钢铁晶格通道。难度 4，核心
- [`MlscDj` Neon World](../01-深读源文档/逐篇分析/MlscDj-Neon_World.md)：重复 SDF 构建的霓虹通道 shader。难度 4，核心
- [`MscSDB` Cellular Tiled Tunnel](../01-深读源文档/逐篇分析/MscSDB-Cellular_Tiled_Tunnel.md)：以廉价 3D cellular tile 近似二阶 Voron...。难度 4，核心
- [`Ws3XWl` Sphere FBM](../01-深读源文档/逐篇分析/Ws3XWl-Sphere_FBM.md)：用 sphere fields 构造 FBM 距离场的 SDF 示例。难度 4，核心
- [`WtXcWB` Whack-A-Mole Pistons](../01-深读源文档/逐篇分析/WtXcWB-Whack-A-Mole_Pistons.md)：CC0 的程序化活塞阵列。难度 4，核心
- [`XtjSDK` Sculpture III](../01-深读源文档/逐篇分析/XtjSDK-Sculpture_III.md)：单 pass 的抽象程序雕塑 shader。难度 4，核心
- [`Ms2SDc` Structures](../01-深读源文档/逐篇分析/Ms2SDc-Structures.md)：极简 SDF 结构实验。难度 2，核心
- [`3dVfDc` Decorated Christmas Spiral](../01-深读源文档/逐篇分析/3dVfDc-Decorated_Christmas_Spiral.md)：阿基米德螺旋装饰 SDF shader。难度 3，核心
- [`43jXWt` Saturday weirdness](../01-深读源文档/逐篇分析/43jXWt-Saturday_weirdness.md)：极简的旋转 superquadric raymarch 练习。难度 3，案例
- [`MfVfz3` 大龙猫 - Tunnel Cable](../01-深读源文档/逐篇分析/MfVfz3-_-_Tunnel_Cable.md)：分段随机路径隧道 runner。难度 3，核心
- [`Mss3WN` MetaHexaBalls](../01-深读源文档/逐篇分析/Mss3WN-MetaHexaBalls.md)：早期 metaball/hexa-ball raymarch...。难度 3，核心
- [`Ns3XWf` Spiraled Layers](../01-深读源文档/逐篇分析/Ns3XWf-Spiraled_Layers.md)：用 SDF 生成卷曲层片阵列的 raymarch shader。难度 3，核心
- [`wdXSWn` Crypt Roots](../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md)：程序根系洞穴 raymarch。难度 3，核心
- [`wtfBDf` Warped Extruded Skewed Grid](../01-深读源文档/逐篇分析/wtfBDf-Warped_Extruded_Skewed_Grid.md)：扭曲的挤出网格飞行通道。难度 3，核心
- [`X3GGW3` yoke 枷锁 - mouse](../01-深读源文档/逐篇分析/X3GGW3-yoke_-_mouse.md)：yoke 枷锁 - mouse 是一个交互式多面体编织链 SD...。难度 3，核心
- [`XsjXR1` Worms](../01-深读源文档/逐篇分析/XsjXR1-Worms.md)：程序化 SDF 蠕虫/软管场景。难度 3，核心
- [`MsVfz1` Neon Lit Hexagons](../01-深读源文档/逐篇分析/MsVfz1-Neon_Lit_Hexagons.md)：实时 raymarch 的霓虹六边形科幻地面。难度 4，核心
- [`wtVyWK` Neural Stanford Bunny (5 kb)](../01-深读源文档/逐篇分析/wtVyWK-Neural_Stanford_Bunny_5_kb_.md)：用隐式神经网络压缩的 Stanford Bunny。难度 4，进阶
- [`XcXXzS` Full Spectrum Cyber](../01-深读源文档/逐篇分析/XcXXzS-Full_Spectrum_Cyber.md)：赛博蜂巢隧道 shader。难度 4，核心
- [`3XdXRr` Just another cube](../01-深读源文档/逐篇分析/3XdXRr-Just_another_cube.md)：极简但完整的发光圆角立方体 raymarch shader。难度 2，核心
- [`3tX3R4` Hologram Boxes](../01-深读源文档/逐篇分析/3tX3R4-Hologram_Boxes.md)：全息沙盘式 raymarch 场景。难度 3，核心
- [`fslcDS` Trippy Triangle](../01-深读源文档/逐篇分析/fslcDS-Trippy_Triangle.md)：用 box SDF 和旋转坐标拼出的彩色 Penrose tr...。难度 3，案例
- [`lstXRl` Ray Marching Experiment 43](../01-深读源文档/逐篇分析/lstXRl-Ray_Marching_Experiment_43.md)：纹理位移的反射/折射球壳 raymarch 实验。难度 2，案例
- [`NsdXzf` Torus Hive](../01-深读源文档/逐篇分析/NsdXzf-Torus_Hive.md)：蓝紫色的环形蜂巢/扭结结构。难度 2，案例
- [`tljXWy` Endless living creature](../01-深读源文档/逐篇分析/tljXWy-Endless_living_creature.md)：极简有机体 raymarch shader。难度 2，案例
- [`wl2SRK` Neon Tunnel](../01-深读源文档/逐篇分析/wl2SRK-Neon_Tunnel.md)：以 SDF 路径和 glow accumulation 为核心...。难度 2，案例
- [`XfXGz4` sincos 3d](../01-深读源文档/逐篇分析/XfXGz4-sincos_3d.md)：极简 3D sine/cosine 霓虹曲线 shader。难度 2，案例
- [`cs2GWD` 20221105_inercia intended one](../01-深读源文档/逐篇分析/cs2GWD-20221105_inercia_intended_one.md)：livecoding/音乐主题的程序化电子控制台 shader。难度 4，案例
- [`Mds3Rn` The road to Hell](../01-深读源文档/逐篇分析/Mds3Rn-The_road_to_Hell.md)：周期 tube/hole 布尔隧道 shader。难度 2，案例
- [`wlKXWc` cables2](../01-深读源文档/逐篇分析/wlKXWc-cables2.md)：极坐标多股线束 raymarch。难度 2，案例
- [`3lsSzf` Happy Jumping](../01-深读源文档/逐篇分析/3lsSzf-Happy_Jumping.md)：用 SDF 搭出的软体卡通角色动画。难度 3，案例

### 2.3 空间重复、镜像、折叠与分形距离估计（92）

学习少量公式如何通过坐标变换放大成复杂结构。

- [`ltfSWn` Mandelbulb - derivative](../01-深读源文档/逐篇分析/ltfSWn-Mandelbulb_-_derivative.md)：经典 Mandelbulb 分形 distance estim...。难度 5，参考
- [`4sX3Rn` Menger Sponge](../01-深读源文档/逐篇分析/4sX3Rn-Menger_Sponge.md)：标准、清晰、可复用的 Menger Sponge raymar...。难度 3，教程
- [`3tsyzl` Julia - Quaternion 3](../01-深读源文档/逐篇分析/3tsyzl-Julia_-_Quaternion_3.md)：带时间重投影的四元数 Julia path tracing s...。难度 5，参考
- [`fdGfW1` HardSurface Sphere [2]](../01-深读源文档/逐篇分析/fdGfW1-HardSurface_Sphere_2_.md)：把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。难度 5，参考
- [`lt3cz7` Polyhedral Gears](../01-深读源文档/逐篇分析/lt3cz7-Polyhedral_Gears.md)：Polyhedral Gears 可作为“在球面拓扑上铺设机械...。难度 5，参考
- [`Ns2fzy` Kleinian Seahorse](../01-深读源文档/逐篇分析/Ns2fzy-Kleinian_Seahorse.md)：带路径追踪积累的 Kleinian 分形海马。难度 5，参考
- [`ttyGzW` Alexander horned sphere zoom](../01-深读源文档/逐篇分析/ttyGzW-Alexander_horned_sphere_zoom.md)：递归拓扑几何的无限缩放 shader。难度 5，参考
- [`Mdf3zM` Escher's prentententoonstelling](../01-深读源文档/逐篇分析/Mdf3zM-Escher_s_prentententoonstelling.md)：Escher Droste 画廊 shader。难度 5，进阶
- [`tl3GW2` Portal 1](../01-深读源文档/逐篇分析/tl3GW2-Portal_1.md)：把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...。难度 5，进阶
- [`llGcDm` Linear To Hilbert](../01-深读源文档/逐篇分析/llGcDm-Linear_To_Hilbert.md)：Hilbert 曲线重排可视化 shader。难度 3，教程
- [`lsX3W4` Mandelbrot - distance](../01-深读源文档/逐篇分析/lsX3W4-Mandelbrot_-_distance.md)：Mandelbrot distance estimation 示例。难度 3，教程
- [`XtyGzh` Lindenmayer Systems](../01-深读源文档/逐篇分析/XtyGzh-Lindenmayer_Systems.md)：2D L-system 分形树 shader。难度 3，教程
- [`4sf3zX` Tilings](../01-深读源文档/逐篇分析/4sf3zX-Tilings.md)：白底黑线的圆盘 tiling。难度 4，进阶
- [`mlGfzV` Poincare Disc Animation](../01-深读源文档/逐篇分析/mlGfzV-Poincare_Disc_Animation.md)：基于圆反演的 Poincare disc 平铺动画。难度 4，进阶
- [`tlcXWX` Math Zoo - Alien Orb](../01-深读源文档/逐篇分析/tlcXWX-Math_Zoo_-_Alien_Orb.md)：高质量 gyroid 形体展示样本。难度 4，核心
- [`tljyRR` Hyperbolic Poincare Weave](../01-深读源文档/逐篇分析/tljyRR-Hyperbolic_Poincare_Weave.md)：Poincare 圆盘里的双曲 Truchet 织纹。难度 4，核心
- [`XsffWj` Simplex Truchet Tubing](../01-深读源文档/逐篇分析/XsffWj-Simplex_Truchet_Tubing.md)：四面体 simplex Truchet 管道 shader。难度 4，核心
- [`XtSGDK` Rotating Structure](../01-深读源文档/逐篇分析/XtSGDK-Rotating_Structure.md)：高质量 distance field 空间变形样本。难度 4，参考
- [`4s3GW2` Fractal Explorer](../01-深读源文档/逐篇分析/4s3GW2-Fractal_Explorer.md)：交互式分形空间漫游器。难度 5，参考
- [`4ds3zn` Apollonian](../01-深读源文档/逐篇分析/4ds3zn-Apollonian.md)：经典 Apollonian/Kleinian 分形 rayma...。难度 4，核心
- [`4dXSzn` The cubitree](../01-深读源文档/逐篇分析/4dXSzn-The_cubitree.md)：分形方块树 raymarch。难度 4，核心
- [`4lSBzm` Weaved 3D Truchet](../01-深读源文档/逐篇分析/4lSBzm-Weaved_3D_Truchet.md)：三维交织 Truchet 管线 shader。难度 4，核心
- [`4scXzn` Winding Menger Tunnel](../01-深读源文档/逐篇分析/4scXzn-Winding_Menger_Tunnel.md)：把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar...。难度 4，核心
- [`4sdGzs` Radiolarian #3](../01-深读源文档/逐篇分析/4sdGzs-Radiolarian_3.md)：二十面体折叠的放射虫 SDF shader。难度 4，核心
- [`4tc3WB` Shaderdough](../01-深读源文档/逐篇分析/4tc3WB-Shaderdough.md)：展示 icosahedron folding 和拓扑扭曲的 S...。难度 4，核心
- [`4tX3Rj` Britney's Spaceship](../01-深读源文档/逐篇分析/4tX3Rj-Britney_s_Spaceship.md)：video texture 驱动的分形飞船 raymarch...。难度 4，核心
- [`cdVXDK` Plants growing from nowhere](../01-深读源文档/逐篇分析/cdVXDK-Plants_growing_from_nowhere.md)：用 log-spherical 映射生成螺旋植物的单 pass...。难度 4，核心
- [`lltBWB` Planet Fall](../01-深读源文档/逐篇分析/lltBWB-Planet_Fall.md)：基于球面 Fibonacci 分布的有机星球 raymarch...。难度 4，核心
- [`MdXSWn` mandelbulb_](../01-深读源文档/逐篇分析/MdXSWn-mandelbulb_.md)：经典 power-8 Mandelbulb shader。难度 4，核心
- [`sltSR2` HexaGold 2](../01-深读源文档/逐篇分析/sltSR2-HexaGold_2.md)：结构清晰的六边形 SDF 隧道。难度 4，核心
- [`wsGSRz` Flying into digital tunnel](../01-深读源文档/逐篇分析/wsGSRz-Flying_into_digital_tunnel.md)：清楚的程序化数字隧道。难度 4，核心
- [`XldSDs` Mobius Object](../01-深读源文档/逐篇分析/XldSDs-Mobius_Object.md)：莫比乌斯拓扑装置的 SDF 场景。难度 4，核心
- [`MsfGRr` Julia - Quaternion 1](../01-深读源文档/逐篇分析/MsfGRr-Julia_-_Quaternion_1.md)：四元数 Julia 集 raymarch shader。难度 5，进阶
- [`4df3Rn` Mandelbrot - smooth](../01-深读源文档/逐篇分析/4df3Rn-Mandelbrot_-_smooth.md)：用于讲解 Mandelbrot 平滑迭代计数的基础 shader。难度 2，教程
- [`lljfRD` It's a Question of Time](../01-深读源文档/逐篇分析/lljfRD-It_s_a_Question_of_Time.md)：用 Descartes configuration 生成 Ap...。难度 3，核心
- [`Mtc3RX` Icosahedron twist](../01-深读源文档/逐篇分析/Mtc3RX-Icosahedron_twist.md)：“按最近 icosahedron 顶点扭曲空间”的 SDF demo。难度 3，教程
- [`3c2fz1` Root Sanctum](../01-深读源文档/逐篇分析/3c2fz1-Root_Sanctum.md)：沿弯曲路径飞行的分形根系洞穴。难度 4，核心
- [`4lX3RB` kali-traps d](../01-深读源文档/逐篇分析/4lX3RB-kali-traps_d.md)：以 Kali-set surface trap 为主体的体积穿行样本。难度 4，核心
- [`4t3BW4` Quadtree Truchet](../01-深读源文档/逐篇分析/4t3BW4-Quadtree_Truchet.md)：多尺度 quadtree Truchet 图案 shader。难度 4，核心
- [`ldB3Rz` Larval](../01-深读源文档/逐篇分析/ldB3Rz-Larval.md)：KIFS 外星分形发光体。难度 4，核心
- [`ldyGWm` Menger Sponge Variation](../01-深读源文档/逐篇分析/ldyGWm-Menger_Sponge_Variation.md)：木纹化的 Menger 分形走廊。难度 4，核心
- [`lssGRM` Angels](../01-深读源文档/逐篇分析/lssGRM-Angels.md)：用重复折叠 SDF 制作的群体飞翔场景。难度 4，进阶
- [`Mdf3z7` Menger Journey](../01-深读源文档/逐篇分析/Mdf3z7-Menger_Journey.md)：经典 Menger/KIFS 分形飞行 shader。难度 4，核心
- [`NstSDs` Hyperbolic Group Limit Set](../01-深读源文档/逐篇分析/NstSDs-Hyperbolic_Group_Limit_Set.md)：把 hyperbolic Coxeter group limi...。难度 4，进阶
- [`ltKGzc` Rhodium Fractalscape](../01-深读源文档/逐篇分析/ltKGzc-Rhodium_Fractalscape.md)：4k intro 移植的 KIFS 水晶分形场景。难度 5，参考
- [`4dBXWD` Spherical polyhedra](../01-深读源文档/逐篇分析/4dBXWD-Spherical_polyhedra.md)：球面正多面体投影 demo。难度 3，教程
- [`7lKSWW` Truchet + Kaleidoscope FTW](../01-深读源文档/逐篇分析/7lKSWW-Truchet_Kaleidoscope_FTW.md)：把 Truchet tile 和万花筒折叠结合的装饰 shader。难度 3，核心
- [`ldl3zr` Möbius balls](../01-深读源文档/逐篇分析/ldl3zr-M_bius_balls.md)：结合 Möbius 带造型、环形球重复和 IBL 材质的 ra...。难度 3，核心
- [`tlVGDt` Octagrams](../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md)：短小的 octagram/arabesque 风格 rayma...。难度 3，核心
- [`tXtyW8` tm gyroid 2](../01-深读源文档/逐篇分析/tXtyW8-tm_gyroid_2.md)：双 gyroid 周期曲面 raymarch shader。难度 3，核心
- [`WslyzX` Impossible Ring](../01-深读源文档/逐篇分析/WslyzX-Impossible_Ring.md)：极简不可能环 raymarch shader。难度 3，案例
- [`4lGyW1` Shaderdough fairy](../01-深读源文档/逐篇分析/4lGyW1-Shaderdough_fairy.md)：二十面体折叠和扭曲生成的霓虹抽象体。难度 4，核心
- [`4s3SRN` Fractal Flythrough](../01-深读源文档/逐篇分析/4s3SRN-Fractal_Flythrough.md)：程序分形建筑飞行 shader。难度 4，核心
- [`ltlSWf` Flux Core](../01-深读源文档/逐篇分析/ltlSWf-Flux_Core.md)：CC0 的科幻能量核心 raymarch shader。难度 4，核心
- [`tsBSWD` Colored lines](../01-深读源文档/逐篇分析/tsBSWD-Colored_lines.md)：把 2D IFS 折叠图案转成空间线束的 raymarch s...。难度 4，核心
- [`tt2XzG` Sphere Gears](../01-深读源文档/逐篇分析/tt2XzG-Sphere_Gears.md)：高度优化的球面齿轮 SDF shader。难度 4，进阶
- [`4sjSW1` Remnant X](../01-深读源文档/逐篇分析/4sjSW1-Remnant_X.md)：带音乐的分形机械飞行场景。难度 5，进阶
- [`mtScRc` Inside the mandelbulb II](../01-深读源文档/逐篇分析/mtScRc-Inside_the_mandelbulb_II.md)：CC0 的玻璃 Mandelbulb 内外边界渲染。难度 5，进阶
- [`Mdl3RH` Iterations - trigonometric](../01-深读源文档/逐篇分析/Mdl3RH-Iterations_-_trigonometric.md)：Pickover popcorn 风格的三角迭代场 shader。难度 2，案例
- [`Msl3WH` Warp speed](../01-深读源文档/逐篇分析/Msl3WH-Warp_speed.md)：极简的 warp speed shader。难度 2，案例
- [`WtjyzR` Path to the colorful infinity](../01-深读源文档/逐篇分析/WtjyzR-Path_to_the_colorful_infinity.md)：极简分形层叠飞行 shader。难度 2，案例
- [`4lX3Rj` Ancient Temple](../01-深读源文档/逐篇分析/4lX3Rj-Ancient_Temple.md)：“分形距离估计伪装成古代神庙长廊”的 shader。难度 3，核心
- [`7sscW4` More Fractal Ropes](../01-深读源文档/逐篇分析/7sscW4-More_Fractal_Ropes.md)：分形绳索 raymarch shader。难度 3，核心
- [`csjGDD` [Inércia 2022] Energetic Flyby](../01-深读源文档/逐篇分析/csjGDD-_In_rcia_2022_Energetic_Flyby.md)：livecoded 分形飞行隧道。难度 3，案例
- [`MdKyRw` kaleidoscopic iterative function](../01-深读源文档/逐篇分析/MdKyRw-kaleidoscopic_iterative_function.md)：极简 KIFS 分形 raymarch shader。难度 3，核心
- [`MdySzc` Server Room](../01-深读源文档/逐篇分析/MdySzc-Server_Room.md)：无贴图的分形科幻通道 shader。难度 3，核心
- [`MlsfR4` fractal pulse](../01-深读源文档/逐篇分析/MlsfR4-fractal_pulse.md)：灰度 KIFS/Julia 风格分形 raymarch。难度 3，案例
- [`Wl2Gz1` mandelbrot orbit trap periods](../01-深读源文档/逐篇分析/Wl2Gz1-mandelbrot_orbit_trap_periods.md)：Mandelbrot orbit trap 周期可视化。难度 3，核心
- [`Wl3fzM` Apollian with a twist](../01-深读源文档/逐篇分析/Wl3fzM-Apollian_with_a_twist.md)：CC0 的 2D Apollonian 分形发光图。难度 3，核心
- [`4sX3R2` Monster](../01-深读源文档/逐篇分析/4sX3R2-Monster.md)：受限授权的有机分形角色/雕塑 shader。难度 4，进阶
- [`NlsXDH` Exit the Matrix](../01-深读源文档/逐篇分析/NlsXDH-Exit_the_Matrix.md)：Matrix 风格的 KIFS 体积空间 shader。难度 4，核心
- [`tlGfzd` Liberation of the True Self](../01-深读源文档/逐篇分析/tlGfzd-Liberation_of_the_True_Self.md)：反射式分形结构 raymarch shader。难度 4，进阶
- [`ttscWn` Mandelbrot Pattern Decoration](../01-深读源文档/逐篇分析/ttscWn-Mandelbrot_Pattern_Decoration.md)：把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...。难度 4，进阶
- [`XlfBR7` Tribute to Marc-Antoine Mathieu](../01-深读源文档/逐篇分析/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md)：用 SDF 构造的黑白建筑悖论 shader。难度 4，进阶
- [`332XWd` Undulating Urchin](../01-深读源文档/逐篇分析/332XWd-Undulating_Urchin.md)：彩色极坐标管束 shader。难度 3，核心
- [`4dsGD7` The Inversion Machine](../01-深读源文档/逐篇分析/4dsGD7-The_Inversion_Machine.md)：带程序化声音的空间反演机器 shader。难度 3，案例
- [`lslGWr` Simplicity](../01-深读源文档/逐篇分析/lslGWr-Simplicity.md)：极简分形场 shader。难度 3，案例
- [`XlX3Rj` Circuits](../01-深读源文档/逐篇分析/XlX3Rj-Circuits.md)：短小的 2D 分形线路 shader。难度 3，案例
- [`WdB3Dw` Bubble rings](../01-深读源文档/逐篇分析/WdB3Dw-Bubble_rings.md)：用 stereographic projection 渲染 4...。难度 4，进阶
- [`Xtf3Rn` Generators](../01-深读源文档/逐篇分析/Xtf3Rn-Generators.md)：抽象科幻发生器场景。难度 4，进阶
- [`33VGzW` Mycorrhizae [294]](../01-深读源文档/逐篇分析/33VGzW-Mycorrhizae_294_.md)：code-golf 风格的菌丝隧道密度 shader。难度 2，案例
- [`4t3SzN` Iterations - inversion 2](../01-深读源文档/逐篇分析/4t3SzN-Iterations_-_inversion_2.md)：纯 2D 螺旋反演迭代 shader。难度 2，案例
- [`33cGDj` Clearly a bug](../01-深读源文档/逐篇分析/33cGDj-Clearly_a_bug.md)：由 raymarch 中的矩阵错误演化出来的抽象发光隧道。难度 3，案例
- [`llXfRr` fractal trees gif](../01-深读源文档/逐篇分析/llXfRr-fractal_trees_gif.md)：绿色有机分形树 shader。难度 3，案例
- [`ltB3DG` Ethereal](../01-深读源文档/逐篇分析/ltB3DG-Ethereal.md)：短代码的体积分形渲染。难度 3，案例
- [`WfcGWj` Trailing the Twinkling Tunnel ..](../01-深读源文档/逐篇分析/WfcGWj-Trailing_the_Twinkling_Tunnel_...md)：极简 gyroid 隧道 audiovis shader。难度 3，案例
- [`NddSWs` Taste of Noise 7](../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md)：有机噪声形态实验。难度 4，进阶
- [`ttKGDt` Phantom Star for CineShader](../01-深读源文档/逐篇分析/ttKGDt-Phantom_Star_for_CineShader.md)：IFS box 体积幻影 shader。难度 4，进阶
- [`XdSSz1` String theory](../01-深读源文档/逐篇分析/XdSSz1-String_theory.md)：极短的 2D 迭代线网 shader。难度 1，案例
- [`llVXRd` Geodesic tiling](../01-深读源文档/逐篇分析/llVXRd-Geodesic_tiling.md)：基于二十面体折叠的球面测地线铺砖 shader。难度 4，进阶
- [`XsBXWt` Fractal Land](../01-深读源文档/逐篇分析/XsBXWt-Fractal_Land.md)：卡通化分形飞行场景。难度 4，进阶
- [`tsXBzS` fractal pyramid](../01-深读源文档/逐篇分析/tsXBzS-fractal_pyramid.md)：短小的分形 raymarch shader。难度 3，核心

### 2.4 高度场追踪：海面、地形与单值表面（5）

掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

- [`tlXSzB` Triangulated Heightfield Trick 2](../01-深读源文档/逐篇分析/tlXSzB-Triangulated_Heightfield_Trick_2.md)：三角网格高度场 ray tracing 技巧演示。难度 5，进阶
- [`XlcBRX` Triangulated Heightfield Trick](../01-深读源文档/逐篇分析/XlcBRX-Triangulated_Heightfield_Trick.md)：针对规则高度场三角网格的 ray traversal 技巧演示。难度 4，进阶
- [`ldtGWj` Precalculated Voronoi Heightmap](../01-深读源文档/逐篇分析/ldtGWj-Precalculated_Voronoi_Heightmap.md)：把多尺度 Voronoi 预计算成 heightmap 再 r...。难度 4，核心
- [`4sGSRV` Abstract Plane](../01-深读源文档/逐篇分析/4sGSRV-Abstract_Plane.md)：随机 3D tile 抽象地表 shader。难度 4，核心
- [`tsKSzR` sin_wave](../01-深读源文档/逐篇分析/tsKSzR-sin_wave.md)：黑白正弦高度场切片 shader。难度 2，教程

### 2.5 体素、网格遍历与离散空间（28）

理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

- [`WdjfDG` Isosurface with SSS](../01-深读源文档/逐篇分析/WdjfDG-Isosurface_with_SSS.md)：把 128^3 密度场和光穿透结果打包进 cubemap page。难度 5，参考
- [`DtBGzt` Cube Castle](../01-深读源文档/逐篇分析/DtBGzt-Cube_Castle.md)：程序化体素城堡生成器。难度 5，参考
- [`WdlyWs` Voxel Cone Tracing](../01-深读源文档/逐篇分析/WdlyWs-Voxel_Cone_Tracing.md)：把 SDF 场景离散成体素 mipmap。难度 5，参考
- [`4ds3WS` Minecraft](../01-深读源文档/逐篇分析/4ds3WS-Minecraft.md)：完整的程序化 Minecraft 体素渲染器。难度 5，参考
- [`csscD4` Voxel Terrain Minmax Traversal](../01-深读源文档/逐篇分析/csscD4-Voxel_Terrain_Minmax_Traversal.md)：把高度场压进 cubemap。难度 5，参考
- [`tsGXWm` Asteroid Debris](../01-深读源文档/逐篇分析/tsGXWm-Asteroid_Debris.md)：用 cubemap face 预计算 3D 距离场。难度 5，参考
- [`W3V3zR` Snub Polygon Raymarch Traversal](../01-深读源文档/逐篇分析/W3V3zR-Snub_Polygon_Raymarch_Traversal.md)：基于 snub polygon 镶嵌的 raymarch 城市场景。难度 5，参考
- [`Wt33zH` Geometric Cellular Surfaces](../01-深读源文档/逐篇分析/Wt33zH-Geometric_Cellular_Surfaces.md)：非常有工程价值的 cubemap 体数据打包样本。难度 5，参考
- [`XXscRs` Polar Grid Raymarch Traversal](../01-深读源文档/逐篇分析/XXscRs-Polar_Grid_Raymarch_Traversal.md)：极坐标网格 traversal 与 SDF raymarch...。难度 5，参考
- [`mltyDX` 2D SDF Quadtree Prisms](../01-深读源文档/逐篇分析/mltyDX-2D_SDF_Quadtree_Prisms.md)：quadtree 方格棱柱 raymarch shader。难度 4，进阶
- [`4djGWR` Rounded Voxels](../01-深读源文档/逐篇分析/4djGWR-Rounded_Voxels.md)：混合 voxel DDA 与 cell 内 SDF 的圆角体素...。难度 5，参考
- [`7ds3zB` Sphere of cubes](../01-深读源文档/逐篇分析/7ds3zB-Sphere_of_cubes.md)：用网格穿越算法渲染“球形体素块阵”的小型 ray tracin...。难度 3，教程
- [`XlfGDs` Sparse grid marching](../01-深读源文档/逐篇分析/XlfGDs-Sparse_grid_marching.md)：稀疏重复网格 marching 技术示例。难度 3，教程
- [`4sB3D1` Lanterns](../01-深读源文档/逐篇分析/4sB3D1-Lanterns.md)：使用 2D grid DDA 加速程序化灯笼场景的 raytr...。难度 4，核心
- [`MlfGR4` Voxel Pac-Man](../01-深读源文档/逐篇分析/MlfGR4-Voxel_Pac-Man.md)：可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。难度 4，核心
- [`WtSfWK` Hexagonal Grid Traversal - 3D](../01-深读源文档/逐篇分析/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md)：展示 3D 六边形网格 ray traversal 的 shader。难度 4，进阶
- [`4dX3zl` Branchless Voxel Raycasting](../01-深读源文档/逐篇分析/4dX3zl-Branchless_Voxel_Raycasting.md)：branchless DDA 体素 raycaster。难度 3，核心
- [`4dSGW1` Grid of Cylinders](../01-深读源文档/逐篇分析/4dSGW1-Grid_of_Cylinders.md)：用 2D regular grid 作为加速结构的无限圆柱地形...。难度 4，进阶
- [`lsX3WH` A lot of spheres](../01-深读源文档/逐篇分析/lsX3WH-A_lot_of_spheres.md)：用规则网格加速的动态球体光线追踪 shader。难度 4，核心
- [`MdlyDs` Volumetric Stanford Bunny](../01-深读源文档/逐篇分析/MdlyDs-Volumetric_Stanford_Bunny.md)：把 32 立方 Stanford Bunny 体素硬编码进 s...。难度 4，核心
- [`4sfGWX` Wolfenstein 3D](../01-深读源文档/逐篇分析/4sfGWX-Wolfenstein_3D.md)：纯程序贴图的 Wolfenstein 3D raycaster。难度 3，核心
- [`4t3BWl` Inside the Matrix](../01-深读源文档/逐篇分析/4t3BWl-Inside_the_Matrix.md)：真正 3D 的 Matrix 数字雨 shader。难度 4，核心
- [`wdfGW4` Descent 3D](../01-深读源文档/逐篇分析/wdfGW4-Descent_3D.md)：基于 grid marching 的程序化霓虹城市俯冲 shader。难度 4，核心
- [`dtVSzw` Hybrid SDF-Voxel Traversal](../01-深读源文档/逐篇分析/dtVSzw-Hybrid_SDF-Voxel_Traversal.md)：混合 SDF 与体素 DDA 的遍历实验。难度 5，进阶
- [`MdVSDh` Voxel Corridor](../01-深读源文档/逐篇分析/MdVSDh-Voxel_Corridor.md)：体素化隧道走廊 shader。难度 4，核心
- [`Msl3Rr` Cubescape](../01-深读源文档/逐篇分析/Msl3Rr-Cubescape.md)：音乐响应的圆角方块地景 shader。难度 4，进阶
- [`MscBRs` Outline #1: Voxel tunnel](../01-深读源文档/逐篇分析/MscBRs-Outline_1_Voxel_tunnel.md)：live-coding 风格的体素隧道 shader。难度 2，案例
- [`4dfGzs` Voxel Edges](../01-深读源文档/逐篇分析/4dfGzs-Voxel_Edges.md)：体素边缘检测 shader。难度 3，核心

## 第 3 阶段：材质与画面可信度：光照、透明、PBR 与后处理（139）

理解画面从“有形体”变成“可信且好看”的关键公式。

### 3.1 法线、阴影、AO 与基础光照（15）

掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

- [`dlcXR4` Analytic Direct Lighting](../01-深读源文档/逐篇分析/dlcXR4-Analytic_Direct_Lighting.md)：2D 解析直接光照和软阴影 demo。难度 5，进阶
- [`lsKcDD` Soft Shadow Variation](../01-深读源文档/逐篇分析/lsKcDD-Soft_Shadow_Variation.md)：raymarch 软阴影算法对照 shader。难度 3，教程
- [`4djSDy` Sphere - occlusion](../01-深读源文档/逐篇分析/4djSDy-Sphere_-_occlusion.md)：解析球体环境遮蔽教学 shader。难度 2，教程
- [`Xts3WM` Cheap curvature](../01-深读源文档/逐篇分析/Xts3WM-Cheap_curvature.md)：用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh...。难度 3，教程
- [`MsdGzl` Basic Montecarlo](../01-深读源文档/逐篇分析/MsdGzl-Basic_Montecarlo.md)：渐进式 Monte Carlo/path tracing 教学...。难度 4，进阶
- [`XttSz2` Analytic Normals 3D](../01-深读源文档/逐篇分析/XttSz2-Analytic_Normals_3D.md)：3D value noise 解析法线教学 shader。难度 4，进阶
- [`4ddcRn` stochastic path tracer v1](../01-深读源文档/逐篇分析/4ddcRn-stochastic_path_tracer_v1.md)：教学型随机路径追踪器。难度 5，参考
- [`dsGBzW` Screen Space Horizon GI](../01-深读源文档/逐篇分析/dsGBzW-Screen_Space_Horizon_GI.md)：基于屏幕空间 horizon integral 的多反弹 GI...。难度 5，参考
- [`Wt3XRX` Path traced GI](../01-深读源文档/逐篇分析/Wt3XRX-Path_traced_GI.md)：多 buffer path traced GI 实验。难度 5，参考
- [`X3XfRM` Radiance Cascades 3D](../01-深读源文档/逐篇分析/X3XfRM-Radiance_Cascades_3D.md)：把 Radiance Cascades 思路扩展到 3D 的实...。难度 5，参考
- [`DstcWn` Raytraced Rolling Ball](../01-深读源文档/逐篇分析/DstcWn-Raytraced_Rolling_Ball.md)：实时伪路径追踪走廊场景。难度 5，参考
- [`lsX3DH` More spheres](../01-深读源文档/逐篇分析/lsX3DH-More_spheres.md)：简单但完整的彩球 path tracer。难度 4，核心
- [`ltjGDd` Shiny sphere lights](../01-深读源文档/逐篇分析/ltjGDd-Shiny_sphere_lights.md)：解析几何灯光 demo。难度 4，核心
- [`ldSSzV` Wet stone](../01-深读源文档/逐篇分析/ldSSzV-Wet_stone.md)：程序化湿石材质/形体 shader。难度 3，核心
- [`4l2XWK` Bumped Sinusoidal Warp](../01-深读源文档/逐篇分析/4l2XWK-Bumped_Sinusoidal_Warp.md)：正弦反馈 warp 的 bump mapped 平面 shader。难度 2，核心

### 3.2 反射、折射、Fresnel 与玻璃/水/晶体（41）

学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

- [`4tyXDR` Reflect Refract TIR Fresnel RayT](../01-深读源文档/逐篇分析/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md)：透明玻璃材质的反射折射与菲涅耳教学案例。难度 4，进阶
- [`XdcyDM` Creation Stone](../01-深读源文档/逐篇分析/XdcyDM-Creation_Stone.md)：透明蓝色宝石/水晶 shader。难度 4，参考
- [`slccDX` CURIOUS CRYSTAL](../01-深读源文档/逐篇分析/slccDX-CURIOUS_CRYSTAL.md)：透明晶体里的体积散射案例。难度 5，参考
- [`XtyGWD` Multiple Transparency](../01-深读源文档/逐篇分析/XtyGWD-Multiple_Transparency.md)：手动 ray stack 的多透明物体实验。难度 5，参考
- [`3tfcRS` Liquid in glass](../01-深读源文档/逐篇分析/3tfcRS-Liquid_in_glass.md)：把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的...。难度 5，参考
- [`lttBzN` a study of glass](../01-深读源文档/逐篇分析/lttBzN-a_study_of_glass.md)：多阶段玻璃折射研究 shader。难度 5，进阶
- [`MscXzn` IcePrimitives](../01-深读源文档/逐篇分析/MscXzn-IcePrimitives.md)：可调参数的 SDF 冰材质基元展示。难度 5，参考
- [`MsKBDG` [SH18] The Eye](../01-深读源文档/逐篇分析/MsKBDG-_SH18_The_Eye.md)：程序化眼部特写。难度 5，封顶
- [`XlSBRW` Crystal Drops](../01-深读源文档/逐篇分析/XlSBRW-Crystal_Drops.md)：多 pass 透明液滴光学 shader。难度 5，参考
- [`ltffzl` Heartfelt](../01-深读源文档/逐篇分析/ltffzl-Heartfelt.md)：屏幕空间雨窗 shader。难度 3，核心
- [`7t3SW8` Shuffle box](../01-深读源文档/逐篇分析/7t3SW8-Shuffle_box.md)：透明盒体色散实验。难度 5，进阶
- [`ld3SDl` Fast Thin-Film Interference](../01-深读源文档/逐篇分析/ld3SDl-Fast_Thin-Film_Interference.md)：快速薄膜干涉和色散模拟 shader。难度 5，进阶
- [`4dt3zn` Raymarched Reflections](../01-深读源文档/逐篇分析/4dt3zn-Raymarched_Reflections.md)：清晰的 raymarch 反射教学场景。难度 3，教程
- [`fdlSDl` Cloudy crystal](../01-深读源文档/逐篇分析/fdlSDl-Cloudy_crystal.md)：CC0 云晶体 shader。难度 4，核心
- [`flGyDd` Refraction + post proc](../01-深读源文档/逐篇分析/flGyDd-Refraction_post_proc.md)：实时 SDF 折射和后处理示例。难度 4，核心
- [`fljGWV` Refractive Index](../01-深读源文档/逐篇分析/fljGWV-Refractive_Index.md)：“先追激光路径，再从相机看折射场”的小型 multipass...。难度 4，核心
- [`lslSRf` Bubble Buckey Balls](../01-深读源文档/逐篇分析/lslSRf-Bubble_Buckey_Balls.md)：重复 buckyball SDF 场景。难度 4，核心
- [`7tjSDh` Bidirectional Laser Tracer](../01-深读源文档/逐篇分析/7tjSDh-Bidirectional_Laser_Tracer.md)：带相机控制的双向激光路径追踪 shader。难度 5，参考
- [`4ljXDy` Rain Screen](../01-深读源文档/逐篇分析/4ljXDy-Rain_Screen.md)：Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。难度 2，教程
- [`flcSW2` simple refraction test](../01-深读源文档/逐篇分析/flcSW2-simple_refraction_test.md)：SDF 透明折射路径测试。难度 3，教程
- [`4d3GW7` 2015/12/12](../01-深读源文档/逐篇分析/4d3GW7-2015_12_12.md)：折射实验：透明 icosahedron 外壳先折射视线，折射...。难度 4，核心
- [`4ldGDB` Displacement with Dispersion](../01-深读源文档/逐篇分析/4ldGDB-Displacement_with_Dispersion.md)：由反馈动力系统驱动的色散位移 shader。难度 4，进阶
- [`llSSWW` Cosmic Marble](../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md)：透明 marble blob 的 raymarch 示例。难度 4，核心
- [`lsXGzH` Spout](../01-深读源文档/逐篇分析/lsXGzH-Spout.md)：折射水柱 raymarch 实验。难度 4，核心
- [`XsSGDh` marble](../01-深读源文档/逐篇分析/XsSGDh-marble.md)：玻璃弹珠 raymarch shader。难度 4，核心
- [`ttycWW` Fractured Orb](../01-深读源文档/逐篇分析/ttycWW-Fractured_Orb.md)：碎裂透明球体 shader。难度 5，进阶
- [`ltfXDM` A lonely diamond...](../01-深读源文档/逐篇分析/ltfXDM-A_lonely_diamond.md)：raymarch 透明钻石 shader。难度 3，核心
- [`3sXyRN` Corridor Travel](../01-深读源文档/逐篇分析/3sXyRN-Corridor_Travel.md)：低采样路径追踪风格的赛博走廊 shader。难度 4，案例
- [`DtjSWh` Refractive Polyhedron](../01-深读源文档/逐篇分析/DtjSWh-Refractive_Polyhedron.md)：以折射多面体为主体的玻璃感 shader。难度 4，核心
- [`flfyRS` Desire Crystal](../01-深读源文档/逐篇分析/flfyRS-Desire_Crystal.md)：短代码透明晶体 raymarcher。难度 4，案例
- [`tdjfDR` Traced Tunnel](../01-深读源文档/逐篇分析/tdjfDR-Traced_Tunnel.md)：粗糙反射方形隧道 shader。难度 4，进阶
- [`WtSBzh` prism liquid](../01-深读源文档/逐篇分析/WtSBzh-prism_liquid.md)：透明棱镜与液滴的 raymarch 小品。难度 4，核心
- [`XljGDz` Protophore](../01-深读源文档/逐篇分析/XljGDz-Protophore.md)：摄影棚布光的反射分形物体。难度 4，核心
- [`4t2SWW` Ray Marching Experiment n°35](../01-深读源文档/逐篇分析/4t2SWW-Ray_Marching_Experiment_n_35.md)：贴图位移球体 raymarch 实验。难度 3，核心
- [`4slGRM` Water](../01-深读源文档/逐篇分析/4slGRM-Water.md)：2D 水波折射 shader。难度 2，教程
- [`4ttGDH` Abstract Glassy Field](../01-深读源文档/逐篇分析/4ttGDH-Abstract_Glassy_Field.md)：发热玻璃 blob 通道。难度 4，进阶
- [`XfyXRV` Let's self reflect](../01-深读源文档/逐篇分析/XfyXRV-Let_s_self_reflect.md)：多面体镜盒 shader。难度 5，进阶
- [`Mld3Rn` Perspex Web Lattice](../01-深读源文档/逐篇分析/Mld3Rn-Perspex_Web_Lattice.md)：二阶 Voronoi 高度场晶格 shader。难度 3，核心
- [`Mtd3DB` DragonBall](../01-深读源文档/逐篇分析/Mtd3DB-DragonBall_.md)：极简透明橙色球 SDF shader。难度 2，案例
- [`MtX3Ws` Playing marble](../01-深读源文档/逐篇分析/MtX3Ws-Playing_marble.md)：玻璃弹珠/大理石球 shader。难度 3，核心
- [`llK3Dy` Rhodium liquid carbon](../01-深读源文档/逐篇分析/llK3Dy-Rhodium_liquid_carbon.md)：demoscene 风格的液态碳/熔融金属 shader。难度 4，案例

### 3.3 PBR、BRDF、粗糙度与金属度（21）

理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

- [`4sSfzK` [SH17C] Physically Based Shading](../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md)：完整的 PBR 教学 shader/课件。难度 3，教程
- [`3tlBW7` PBR + IBL](../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md)：在 Shadertoy 中实现完整 PBR/image-bas...。难度 5，参考
- [`4sSXWt` Direct Light using MIS](../01-深读源文档/逐篇分析/4sSXWt-Direct_Light_using_MIS.md)：在 shader 内实现的直接光 MIS 教学 renderer。难度 5，参考
- [`cll3R4` Path Tracing (Disney BRDF)](../01-深读源文档/逐篇分析/cll3R4-Path_Tracing_Disney_BRDF_.md)：教育向 PBR 路径追踪 shader。难度 5，参考
- [`4s3cRr` Spectral Path Tracer Test](../01-深读源文档/逐篇分析/4s3cRr-Spectral_Path_Tracer_Test.md)：Shadertoy 上的光谱路径追踪实验。难度 5，参考
- [`Dtl3WS` Path Tracing (Disney BSDF)](../01-深读源文档/逐篇分析/Dtl3WS-Path_Tracing_Disney_BSDF_.md)：Disney BSDF 茶具 path tracing shader。难度 5，参考
- [`lsV3zV` Veach 1997 Fig 9.4](../01-深读源文档/逐篇分析/lsV3zV-Veach_1997_Fig_9.4.md)：MIS 教学实验 shader。难度 5，参考
- [`4lfcDr` Path tracing cornellbox with MIS](../01-深读源文档/逐篇分析/4lfcDr-Path_tracing_cornellbox_with_MIS.md)：Cornell Box MIS 路径追踪 shader。难度 4，进阶
- [`4tl3z4` Simple path tracer](../01-深读源文档/逐篇分析/4tl3z4-Simple_path_tracer.md)：教学型单 pass path tracer。难度 4，进阶
- [`dlSGWD` RiverScape](../01-深读源文档/逐篇分析/dlSGWD-RiverScape.md)：水体峡湾 progressive path tracer。难度 5，参考
- [`MsXfz4` Path Tracer MIS (progressive)](../01-深读源文档/逐篇分析/MsXfz4-Path_Tracer_MIS_progressive_.md)：本地截图是黑屏，只显示画布边框和预览遮罩。难度 5，参考
- [`4sfGDB` GLSL smallpt](../01-深读源文档/逐篇分析/4sfGDB-GLSL_smallpt.md)：GLSL 版 smallpt path tracer。难度 4，进阶
- [`XlKSDR` Physically-based SDF](../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md)：极简 SDF 场景上的 PBR 管线示例。难度 4，参考
- [`ld3SRr` Image Based PBR Material](../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md)：Shadertoy 版 image based PBR 材质实验。难度 5，参考
- [`lscBW4` Old watch (IBL)](../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md)：多 pass 的 PBR 怀表静物 shader。难度 5，封顶
- [`ssycDR` Pseudo Realtime Path Tracing](../01-深读源文档/逐篇分析/ssycDR-Pseudo_Realtime_Path_Tracing.md)：Pseudo Realtime Path Tracing 可作...。难度 5，参考
- [`Xtt3Wn` Fractal Cave](../01-深读源文档/逐篇分析/Xtt3Wn-Fractal_Cave.md)：Fractal Cave 是 iq 的分形洞穴 path tr...。难度 5，参考
- [`XsXXDB` Cook-Torrance](../01-深读源文档/逐篇分析/XsXXDB-Cook-Torrance.md)：Cook-Torrance 材质教学 ray tracer。难度 4，进阶
- [`ldfGWs` Area lights](../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)：raymarched 场景中的面积光和 glossy refl...。难度 3，教程
- [`Md2Xzm` Fake glints](../01-深读源文档/逐篇分析/Md2Xzm-Fake_glints.md)：伪 glints 材质 demo。难度 4，核心
- [`MdcXzn` Geomechanical](../01-深读源文档/逐篇分析/MdcXzn-Geomechanical.md)：工程化的距离场六边形柱阵。难度 4，参考

### 3.4 半透明、次表面散射与有机材质（16）

学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

本节按真实颜色路径分成五条子路线：`N·L` 无厚度曲线、SDF 内部探针、等值带沿程加色、前到后 Alpha 体积，以及内部图样/解析薄层。前三条经常都被源码命名为 SSS，却分别只修改表面颜色、估计局部薄厚或直接累加 RGB；只有维护 Alpha/透射率的路线具有明确前后遮挡。专题总章见[半透明、次表面散射与有机材质](../../docs/技术专题/半透明、次表面散射与有机材质.md)。

- [`dltGWl` subsurface lighting model](../01-深读源文档/逐篇分析/dltGWl-subsurface_lighting_model.md)：SSS 近似材质测试 shader。难度 3，教程
- [`lslXRj` Wax (fake subsurface)](../01-深读源文档/逐篇分析/lslXRj-Wax_fake_subsurface_.md)：SDF 蜡质材质演示。难度 4，进阶
- [`XsfGWj` Realistic Eye](../01-深读源文档/逐篇分析/XsfGWj-Realistic_Eye.md)：眼球材质 R&D shader。难度 5，参考
- [`lldyWn` [SH18] BabyToy](../01-深读源文档/逐篇分析/lldyWn-_SH18_BabyToy.md)：胎儿羊膜 SDF 有机体 shader。难度 5，参考
- [`lllBDM` Goo](../01-深读源文档/逐篇分析/lllBDM-Goo.md)：半透明黏液材质 shader。难度 4，核心
- [`Xd3SDs` Transparent Lattice](../01-深读源文档/逐篇分析/Xd3SDs-Transparent_Lattice.md)：透明晶格体积累积 shader。难度 4，核心
- [`ld3Gz2` Snail](../01-深读源文档/逐篇分析/ld3Gz2-Snail.md)：高度完整的程序化微距自然场景。难度 5，封顶
- [`4slGWM` enlightened dark cloud](../01-深读源文档/逐篇分析/4slGWM-enlightened_dark_cloud.md)：解析薄层散射实验。难度 3，教程
- [`MsdGz2` Alien cocoons](../01-深读源文档/逐篇分析/MsdGz2-Alien_cocoons.md)：外星生物茧 raymarch shader。难度 4，核心
- [`wljSz1` Subsurface lattice](../01-深读源文档/逐篇分析/wljSz1-Subsurface_lattice.md)：体积纹理驱动的 SDF lattice 材质实验。难度 4，核心
- [`4lyGzR` Biomine](../01-深读源文档/逐篇分析/4lyGzR-Biomine.md)：gyroid 驱动的有机矿洞 raymarch。难度 4，进阶
- [`csB3zy` Sea Creature](../01-深读源文档/逐篇分析/csB3zy-Sea_Creature.md)：递归 SDF 海洋生物 shader。难度 4，进阶
- [`ll2SRy` Transparent Cube Field](../01-深读源文档/逐篇分析/ll2SRy-Transparent_Cube_Field.md)：低成本透明立方体体积场。难度 3，核心
- [`lllSWr` protoplasm](../01-深读源文档/逐篇分析/lllSWr-protoplasm.md)：透明壳层原生质 shader。难度 3，核心
- [`4sXBRn` Luminescence](../01-深读源文档/逐篇分析/4sXBRn-Luminescence.md)：程序深海水母群渲染器。难度 4，案例
- [`XsfGWN` furball](../01-深读源文档/逐篇分析/XsfGWN-furball.md)：raymarched 毛球。难度 4，进阶

### 3.5 Bloom、景深、运动模糊、色调映射与风格化后期（46）

理解最终画面如何通过后处理获得摄影感、复古感或插画感。

- [`3s3GDn` GLOW TUTORIAL](../01-深读源文档/逐篇分析/3s3GDn-GLOW_TUTORIAL.md)：极简 glow 教学 shader。难度 1，教程
- [`MsdGD2` One Sample Blur](../01-深读源文档/逐篇分析/MsdGD2-One_Sample_Blur.md)：利用硬件双线性过滤做 2x2 box blur 的教学 shader。难度 2，教程
- [`MslGR8` dithering: Color Banding Removal](../01-深读源文档/逐篇分析/MslGR8-dithering_Color_Banding_Removal.md)：专门展示色带消除方法的诊断 shader。难度 3，教程
- [`XdS3RW` Photoshop blends](../01-深读源文档/逐篇分析/XdS3RW-Photoshop_blends.md)：GLSL 图层混合公式库。难度 3，参考
- [`ttcyRS` oklab - optimized color mix](../01-深读源文档/逐篇分析/ttcyRS-oklab_-_optimized_color_mix.md)：OKLab 感知混色优化演示。难度 1，教程
- [`lsBfRc` Buffer pass bloom](../01-深读源文档/逐篇分析/lsBfRc-Buffer_pass_bloom.md)：buffer atlas 版 bloom pipeline。难度 3，教程
- [`4s2XRd` Fast edge detection](../01-深读源文档/逐篇分析/4s2XRd-Fast_edge_detection.md)：基于 raymarch 步进历史的快速描边技术 demo。难度 3，教程
- [`DtscRf` GM Shaders: CRT](../01-深读源文档/逐篇分析/DtscRf-GM_Shaders_CRT.md)：结构清楚的 CRT 后处理教程。难度 3，教程
- [`ltScRG` Single-pass gaussian blur - fast](../01-深读源文档/逐篇分析/ltScRG-Single-pass_gaussian_blur_-_fast.md)：单 pass 大半径高斯模糊优化 shader。难度 3，教程
- [`MdB3Dw` Analytical Motionblur 3D](../01-深读源文档/逐篇分析/MdB3Dw-Analytical_Motionblur_3D.md)：Analytical Motionblur 3D 可作为“无需...。难度 3，教程
- [`XsjSzR` FixingPixelArt](../01-深读源文档/逐篇分析/XsjSzR-FixingPixelArt.md)：公共领域 CRT 像素艺术后处理 shader。难度 3，参考
- [`MsG3Dz` Three Pass DOF Example](../01-深读源文档/逐篇分析/MsG3Dz-Three_Pass_DOF_Example.md)：多 pass 景深示例。难度 4，进阶
- [`XdfGDH` Gaussian Blur](../01-深读源文档/逐篇分析/XdfGDH-Gaussian_Blur.md)：单 pass 视频高斯模糊示例。难度 2，教程
- [`XdXXz4` Motion Blur Visualization](../01-深读源文档/逐篇分析/XdXXz4-Motion_Blur_Visualization.md)：极简 motion blur 教学 shader。难度 2，教程
- [`4scBW8` Blurry Spheres](../01-深读源文档/逐篇分析/4scBW8-Blurry_Spheres.md)：紧凑的单 pass 景深示例。难度 3，教程
- [`ldjGzV` VCR distortion](../01-深读源文档/逐篇分析/ldjGzV-VCR_distortion.md)：单 pass 老录像带劣化滤镜。难度 3，核心
- [`lst3Df` post: bokeh blur, octagon 4pass](../01-深读源文档/逐篇分析/lst3Df-post_bokeh_blur_octagon_4pass.md)：四 buffer 的八边形 bokeh blur 后处理。难度 3，教程
- [`ltyGRV` watercolor](../01-深读源文档/逐篇分析/ltyGRV-watercolor.md)：视频水彩风格化 shader。难度 3，核心
- [`wtlfz8` Unstable Universe](../01-深读源文档/逐篇分析/wtlfz8-Unstable_Universe.md)：多 pass 后处理链条示例。难度 4，核心
- [`XsKGRW` Full Scene Radial Blur](../01-深读源文档/逐篇分析/XsKGRW-Full_Scene_Radial_Blur.md)：展示全场景径向模糊/god rays 后处理的 shader。难度 4，进阶
- [`MsKfRw` when voxels wed pixels](../01-深读源文档/逐篇分析/MsKfRw-when_voxels_wed_pixels.md)：把 SDF、体素 DDA 和图像排线结合的 shader。难度 5，核心
- [`4d2Xzw` Bokeh disc](../01-深读源文档/逐篇分析/4d2Xzw-Bokeh_disc.md)：圆盘 bokeh 后处理 shader。难度 3，教程
- [`ltsyWl` Simpler dither godrays](../01-深读源文档/逐篇分析/ltsyWl-Simpler_dither_godrays.md)：单 pass、无 buffer 的屏幕空间 god rays 示例。难度 3，教程
- [`MdSGDm` Analytic Motionblur 2D](../01-深读源文档/逐篇分析/MdSGDm-Analytic_Motionblur_2D.md)：解析 2D 运动模糊示例。难度 3，教程
- [`MssXDn` Camera Obsession #1](../01-深读源文档/逐篇分析/MssXDn-Camera_Obsession_1.md)：相机景深与衍射星芒粒子 shader。难度 3，教程
- [`MtjGRd` Palette Dithering Test](../01-深读源文档/逐篇分析/MtjGRd-Palette_Dithering_Test.md)：C64 调色板抖动实验。难度 3，核心
- [`XtK3W3` Video Glitch](../01-深读源文档/逐篇分析/XtK3W3-Video_Glitch.md)：经典视频故障后处理 shader。难度 3，核心
- [`ldcSDB` Anisotropic Blur Image Warp](../01-深读源文档/逐篇分析/ldcSDB-Anisotropic_Blur_Image_Warp.md)：由向量场驱动的各向异性图像模糊/扭曲 shader。难度 4，进阶
- [`tt3yR2` Pixel Art Aesthetics](../01-深读源文档/逐篇分析/tt3yR2-Pixel_Art_Aesthetics.md)：把 3D 解析几何转译成手绘像素艺术的多 pass shader。难度 4，核心
- [`4sfGRn` Radial Blur](../01-深读源文档/逐篇分析/4sfGRn-Radial_Blur.md)：经典径向模糊 shader。难度 2，教程
- [`4sX3Rs` Lens Flare Example](../01-深读源文档/逐篇分析/4sX3Rs-Lens_Flare_Example.md)：可复用的程序化镜头光斑 shader。难度 2，参考
- [`lljGDt` Light rays](../01-深读源文档/逐篇分析/lljGDt-Light_rays.md)：非常干净的 2D light rays 函数样本。难度 2，教程
- [`4lcGWr` [SH16B]Escape](../01-深读源文档/逐篇分析/4lcGWr-_SH16B_Escape.md)：高速隧道逃离场景。难度 4，核心
- [`4ssBWS` tripney spears](../01-深读源文档/逐篇分析/4ssBWS-tripney_spears.md)：tripney spears 是“视频亮度高度图 + 程序版画...。难度 4，核心
- [`ldXGW4` Distorted TV](../01-深读源文档/逐篇分析/ldXGW4-Distorted_TV.md)：电视故障后处理 shader。难度 2，核心
- [`Mdf3zr` edge glow](../01-深读源文档/逐篇分析/Mdf3zr-edge_glow.md)：视频后处理边缘发光 shader。难度 2，教程
- [`MdfBRX` The Drive Home](../01-深读源文档/逐篇分析/MdfBRX-The_Drive_Home.md)：雨夜驾驶镜头 shader。难度 3，案例
- [`ldf3RN` Bokeh blur](../01-深读源文档/逐篇分析/ldf3RN-Bokeh_blur.md)：解析式 bokeh blur 实验。难度 4，进阶
- [`lfscD7` Hex Glitch](../01-深读源文档/逐篇分析/lfscD7-Hex_Glitch.md)：复杂的六边形故障/干扰 shader。难度 4，进阶
- [`Md2GDw` mpeg artifacts](../01-深读源文档/逐篇分析/Md2GDw-mpeg_artifacts.md)：视频故障后处理 shader。难度 2，核心
- [`wtXXD2` liquid warp](../01-深读源文档/逐篇分析/wtXXD2-liquid_warp.md)：基于多层 domain warping 的液态抽象纹理 shader。难度 2，核心
- [`Xlc3D2` Circle & Polygon Lens Flare](../01-深读源文档/逐篇分析/Xlc3D2-Circle_Polygon_Lens_Flare_.md)：纯 screen-space 程序镜头光晕 shader。难度 2，案例
- [`4dlGDN` Noise blur](../01-深读源文档/逐篇分析/4dlGDN-Noise_blur.md)：沿噪声方向场做积分模糊的 2D shader。难度 3，核心
- [`Xd2XDm` The Eye](../01-深读源文档/逐篇分析/Xd2XDm-The_Eye.md)：极坐标重复盒子加时间采样模糊的 2D shader。难度 2，案例
- [`NdscDf` Playing around shader](../01-深读源文档/逐篇分析/NdscDf-Playing_around_shader.md)：实验性 buffer 光斑/分形后处理 shader。难度 4，案例
- [`XtyXzW` Glitch transform](../01-深读源文档/逐篇分析/XtyXzW-Glitch_transform.md)：物体驱动的 glitch 变形 shader。难度 3，核心

## 第 4 阶段：自然与能量现象：水、地形、云、火焰、宇宙（196）

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

### 4.1 水体与海面（37）

学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

- [`Ms2SD1` Seascape](../01-深读源文档/逐篇分析/Ms2SD1-Seascape.md)：完全程序生成的海面 shader。难度 3，核心
- [`XdG3zd` Where the River Goes (+ PostFX)](../01-深读源文档/逐篇分析/XdG3zd-Where_the_River_Goes_PostFX_.md)：程序化河流漫游场景。难度 5，参考
- [`3scfD7` Even faster procedural ocean](../01-深读源文档/逐篇分析/3scfD7-Even_faster_procedural_ocean.md)：追求速度的单 pass 程序海面。难度 3，教程
- [`DtBGWW` Rough Seas Porthole](../01-深读源文档/逐篇分析/DtBGWW-Rough_Seas_Porthole.md)：把 procedural ocean、舷窗 SDF、泡沫/水下...。难度 4，参考
- [`wlsyzH` Moana Water Shader](../01-深读源文档/逐篇分析/wlsyzH-Moana_Water_Shader.md)：可交互的体积水体 shader。难度 5，参考
- [`wt3XDj` Castaway](../01-深读源文档/逐篇分析/wt3XDj-Castaway.md)：海滩与浅海完整场景 shader。难度 5，参考
- [`NdBBzm` Submerge](../01-深读源文档/逐篇分析/NdBBzm-Submerge.md)：水下氛围 shader。难度 4，参考
- [`fldSRB` Malmousque](../01-深读源文档/逐篇分析/fldSRB-Malmousque.md)：多 pass 海岸 raymarch shader。难度 5，参考
- [`NdS3zK` OCEAN ELEMENTAL](../01-深读源文档/逐篇分析/NdS3zK-OCEAN_ELEMENTAL.md)：MIT 许可的水元素实体 shader。难度 5，封顶
- [`tlXyzr` International Shipping](../01-深读源文档/逐篇分析/tlXyzr-International_Shipping.md)：CC0 折纸船水面 heightmap shader。难度 5，参考
- [`wl3czN` Day at the Lake](../01-深读源文档/逐篇分析/wl3czN-Day_at_the_Lake.md)：Nimitz 风格 cyclic noise 湖景 shader。难度 5，参考
- [`lsBSWm` Waterworld](../01-深读源文档/逐篇分析/lsBSWm-Waterworld.md)：完整的程序化海岸地形 shader。难度 5，参考
- [`4l23Rh` Elevated coast](../01-深读源文档/逐篇分析/4l23Rh-Elevated_coast.md)：适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...。难度 3，核心
- [`4sXGRM` Oceanic](../01-深读源文档/逐篇分析/4sXGRM-Oceanic.md)：早期 Shadertoy 程序海洋场景。难度 4，核心
- [`MsB3WR` Misty Lake](../01-深读源文档/逐篇分析/MsB3WR-Misty_Lake.md)：湖面晨雾风景 shader。难度 4，核心
- [`ssG3Wt` Sea the Night](../01-深读源文档/逐篇分析/ssG3Wt-Sea_the_Night.md)：夜色海面摄影感 shader。难度 4，核心
- [`llcSz8` Kelp Forest](../01-深读源文档/逐篇分析/llcSz8-Kelp_Forest.md)：程序化水下生态 raymarch 场景。难度 5，参考
- [`ltfGD7` Wind Waker Ocean](../01-深读源文档/逐篇分析/ltfGD7-Wind_Waker_Ocean.md)：Wind Waker 风格的程序海面 shader。难度 2，核心
- [`MdlXz8` Tileable Water Caustic](../01-深读源文档/逐篇分析/MdlXz8-Tileable_Water_Caustic.md)：极简可平铺水下焦散 shader。难度 2，核心
- [`ldfyzl` Rainier mood](../01-深读源文档/逐篇分析/ldfyzl-Rainier_mood.md)：用哈希网格生成雨滴涟漪的折射 shader。难度 3，核心
- [`MdXyzX` Very fast procedural ocean](../01-深读源文档/逐篇分析/MdXyzX-Very_fast_procedural_ocean.md)：追求速度的程序海面 shader。难度 3，核心
- [`MlXGWf` Xor - Cool Lake](../01-深读源文档/逐篇分析/MlXGWf-Xor_-_Cool_Lake.md)：短小的水面折射/反射参考。难度 3，核心
- [`4dd3Rl` Stockholms Ström](../01-深读源文档/逐篇分析/4dd3Rl-Stockholms_Str_m.md)：水流高度场 shader。难度 4，核心
- [`ltccRl` Outrun The Rain](../01-深读源文档/逐篇分析/ltccRl-Outrun_The_Rain.md)：雨中 synthwave 驾驶场景。难度 4，核心
- [`Mst3Wr` La calanque](../01-深读源文档/逐篇分析/Mst3Wr-La_calanque.md)：峡湾浅海 raymarch shader。难度 4，核心
- [`MsXyzN` Frozen Lake](../01-深读源文档/逐篇分析/MsXyzN-Frozen_Lake.md)：平面冰湖 shader。难度 4，核心
- [`wldcW2` anime water splash FX](../01-深读源文档/逐篇分析/wldcW2-anime_water_splash_FX.md)：动漫风格水花构造案例。难度 4，核心
- [`Xl2XRW` Where the River Goes](../01-深读源文档/逐篇分析/Xl2XRW-Where_the_River_Goes.md)：河流地形与水流渲染器。难度 4，核心
- [`4ljXWh` Beneath the Sea](../01-深读源文档/逐篇分析/4ljXWh-Beneath_the_Sea.md)：海底高度场场景 shader。难度 3，核心
- [`NlKGWK` Lonely Waters](../01-深读源文档/逐篇分析/NlKGWK-Lonely_Waters.md)：轻量程序海洋 shader。难度 3，核心
- [`tdlXDM` Underwater Sun Rays](../01-深读源文档/逐篇分析/tdlXDM-Underwater_Sun_Rays.md)：水下仰视场景 shader。难度 3，核心
- [`4l2XWh` Cross-Galactic Ocean](../01-深读源文档/逐篇分析/4l2XWh-Cross-Galactic_Ocean.md)：把 Voronoi cell 边界当成海面网格的复古海洋 sh...。难度 4，核心
- [`llcXW7` Foamy water](../01-深读源文档/逐篇分析/llcXW7-Foamy_water.md)：低成本 2D 水面泡沫纹理。难度 2，教程
- [`tsVcWt` Storm in a teacup](../01-深读源文档/逐篇分析/tsVcWt-Storm_in_a_teacup.md)：单 pass 微缩 SDF 场景。难度 3，核心
- [`XdsGDB` Buoy](../01-深读源文档/逐篇分析/XdsGDB-Buoy.md)：浮标与程序海面的交互渲染器。难度 4，核心
- [`MsSGWK` A river](../01-深读源文档/逐篇分析/MsSGWK-A_river.md)：短小的 3D 高度场河流 shader。难度 2，核心
- [`MssSRS` Noise animation - Watery](../01-深读源文档/逐篇分析/MssSRS-Noise_animation_-_Watery.md)：域旋转 ridged fbm 动画 shader。难度 1，案例

### 4.2 地形、山谷、沙漠与自然场景（33）

学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

- [`dd2cWh` grass field with blades](../01-深读源文档/逐篇分析/dd2cWh-grass_field_with_blades.md)：SDF 独立草叶草场。难度 5，参考
- [`XdycWG` Paroi Jaune](../01-深读源文档/逐篇分析/XdycWG-Paroi_Jaune.md)：黄色岩壁/地貌特写 shader。难度 5，参考
- [`MtGcWh` Eroded Terrain Noise](../01-深读源文档/逐篇分析/MtGcWh-Eroded_Terrain_Noise.md)：用解析导数噪声模拟侵蚀沟壑的 procedural terra...。难度 4，进阶
- [`Xd3fR7` Terrian](../01-深读源文档/逐篇分析/Xd3fR7-Terrian.md)：程序雪山峡谷与水面场景。难度 4，核心
- [`3dGSWR` Sphere FBM Terrain](../01-深读源文档/逐篇分析/3dGSWR-Sphere_FBM_Terrain.md)：Sphere FBM Terrain 的核心不是“噪声高度地形”。难度 5，参考
- [`MdGfzh` Himalayas](../01-深读源文档/逐篇分析/MdGfzh-Himalayas.md)：雪山与实时体积云综合场景。难度 5，封顶
- [`sf23W1` Mouse-Paint Eroded Mountains](../01-深读源文档/逐篇分析/sf23W1-Mouse-Paint_Eroded_Mountains.md)：可鼠标绘制的实时侵蚀山地 shader。难度 5，进阶
- [`ttcSD8` Swiss Alps](../01-深读源文档/逐篇分析/ttcSD8-Swiss_Alps.md)：多 pass 阿尔卑斯山体与体积云 shader。难度 5，封顶
- [`wXcfWn` Advanced Terrain Erosion Filter](../01-深读源文档/逐篇分析/wXcfWn-Advanced_Terrain_Erosion_Filter.md)：程序地形侵蚀滤镜。难度 5，参考
- [`4slGD4` Mountains](../01-深读源文档/逐篇分析/4slGD4-Mountains.md)：程序山脉/森林海岸地形 shader。难度 4，核心
- [`MdBGzG` Canyon](../01-深读源文档/逐篇分析/MdBGzG-Canyon.md)：IQ 的程序峡谷地形 shader。难度 4，核心
- [`MdX3Rr` Elevated](../01-深读源文档/逐篇分析/MdX3Rr-Elevated.md)：程序化山地飞行场景。难度 4，核心
- [`XsX3RB` Volcanic](../01-深读源文档/逐篇分析/XsX3RB-Volcanic.md)：外星火山地形 shader。难度 5，封顶
- [`7ljcRW` Terrain Erosion Noise](../01-深读源文档/逐篇分析/7ljcRW-Terrain_Erosion_Noise.md)：多 pass 地形侵蚀噪声示例。难度 4，核心
- [`ld3BzM` Desert Sand](../01-深读源文档/逐篇分析/ld3BzM-Desert_Sand.md)：程序化沙漠地形 shader。难度 4，核心
- [`lslfRN` Dry Rocky Gorge](../01-深读源文档/逐篇分析/lslfRN-Dry_Rocky_Gorge.md)：单 pass 的峡谷飞行 terrain shader。难度 4，核心
- [`XldGR7` [SH16B] valley flight](../01-深读源文档/逐篇分析/XldGR7-_SH16B_valley_flight.md)：山谷飞行 raymarch。难度 4，核心
- [`XltGRX` Frozen Barrens](../01-深读源文档/逐篇分析/XltGRX-Frozen_Barrens.md)：多 pass 科幻冰原 shader。难度 5，封顶
- [`Xs33Df` Desert Canyon](../01-深读源文档/逐篇分析/Xs33Df-Desert_Canyon.md)：沿正弦路径挖出的程序沙岩峡谷 shader。难度 4，核心
- [`MdlGW7` Cloudy Terrain](../01-深读源文档/逐篇分析/MdlGW7-Cloudy_Terrain.md)：体积树林和云层的地形飞行场景。难度 5，封顶
- [`XsfGD4` Woods](../01-深读源文档/逐篇分析/XsfGD4-Woods.md)：程序化森林 SDF 场景。难度 5，核心
- [`MlSBDt` RME4 - Crater](../01-深读源文档/逐篇分析/MlSBDt-RME4_-_Crater.md)：程序化陨石坑地貌 shader。难度 3，核心
- [`4sjXzG` Terrain Tubes](../01-深读源文档/逐篇分析/4sjXzG-Terrain_Tubes.md)：“高度场地形 + SDF 管道”的完整场景 shader。难度 4，核心
- [`Mds3z2` Bridge](../01-深读源文档/逐篇分析/Mds3z2-Bridge.md)：单 pass raymarch 雪地桥梁场景。难度 4，核心
- [`XdcfDf` Underground Passageway](../01-深读源文档/逐篇分析/XdcfDf-Underground_Passageway.md)：路径同步的地下通道 raymarch 场景。难度 4，核心
- [`Xsf3zX` Rolling hills](../01-深读源文档/逐篇分析/Xsf3zX-Rolling_hills.md)：低机位草坡 raymarch 场景。难度 4，核心
- [`XtX3Rr` Neptune Racing](../01-深读源文档/逐篇分析/XtX3Rr-Neptune_Racing.md)：带声音的外星地形竞速飞行 shader。难度 4，核心
- [`XtyGzc` Desert Passage](../01-深读源文档/逐篇分析/XtyGzc-Desert_Passage.md)：沿正弦路径前进的沙漠洞穴 raymarch 场景。难度 4，核心
- [`Msf3zX` Foggy Mountains 2](../01-深读源文档/逐篇分析/Msf3zX-Foggy_Mountains_2.md)：短代码雾山 raycast shader。难度 2，核心
- [`Xls3D2` Frozen wasteland](../01-深读源文档/逐篇分析/Xls3D2-Frozen_wasteland.md)：寒冷荒原 raymarch 场景。难度 4，核心
- [`ltcGDl` desert](../01-深读源文档/逐篇分析/ltcGDl-desert.md)：轻量沙丘高度场 shader。难度 2，核心
- [`MsX3RH` The Cave](../01-深读源文档/逐篇分析/MsX3RH-The_Cave.md)：程序洞穴 raymarch 与三平面纹理材质结合的 shader。难度 3，核心
- [`XsyGWV` Sirenian Dawn](../01-深读源文档/逐篇分析/XsyGWV-Sirenian_Dawn.md)：程序化外星黎明地形 shader。难度 4，核心

### 4.3 云、雾、烟与体积积分（49）

掌握沿射线累积密度、透射率、散射、步长和体积光照。

- [`lcfSRl` Fast Atmosphere](../01-深读源文档/逐篇分析/lcfSRl-Fast_Atmosphere.md)：面向实时用途的半物理大气散射 shader。难度 5，参考
- [`3sffzj` VOLUMETRIC CLOUD](../01-深读源文档/逐篇分析/3sffzj-VOLUMETRIC_CLOUD.md)：教学价值很高的体积云实现。难度 5，参考
- [`WslGWl` Cloud raymarching](../01-深读源文档/逐篇分析/WslGWl-Cloud_raymarching.md)：教学型体积云 marcher。难度 2，教程
- [`XlBSRz` VolumetricIntegration](../01-深读源文档/逐篇分析/XlBSRz-VolumetricIntegration.md)：参与介质体积积分教学 shader。难度 3，教程
- [`4ldGRf` Volumetric cloud](../01-深读源文档/逐篇分析/4ldGRf-Volumetric_cloud.md)：球形包围体内的体积云 raymarch shader。难度 4，进阶
- [`wlBXWK` Atmospheric scattering explained](../01-深读源文档/逐篇分析/wlBXWK-Atmospheric_scattering_explained.md)：MIT 许可的大气散射教学 shader。难度 4，进阶
- [`Xdf3zB` Equi-Angular Sampling](../01-深读源文档/逐篇分析/Xdf3zB-Equi-Angular_Sampling.md)：参与介质重要性采样教学 shader。难度 4，进阶
- [`slSXRW` Production Sky Rendering](../01-深读源文档/逐篇分析/slSXRW-Production_Sky_Rendering.md)：Hillaire 2020 风格生产天空 LUT shader。难度 5，参考
- [`tl33Rn` Overcast Cloud](../01-深读源文档/逐篇分析/tl33Rn-Overcast_Cloud.md)：Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。难度 5，封顶
- [`tlcSzs` Photoreal Clouds](../01-深读源文档/逐篇分析/tlcSzs-Photoreal_Clouds.md)：用随机路径追踪思路渲染云体多次散射的 shader。难度 5，参考
- [`lss3zr` Volume raycasting](../01-深读源文档/逐篇分析/lss3zr-Volume_raycasting.md)：基础体积 raycasting 示例。难度 2，教程
- [`MstBWs` Real time PBR Volumetric Clouds](../01-深读源文档/逐篇分析/MstBWs-Real_time_PBR_Volumetric_Clouds.md)：实时体积云学习案例。难度 4，进阶
- [`3dlfWs` STARRY NIGHT](../01-深读源文档/逐篇分析/3dlfWs-STARRY_NIGHT.md)：月光星空体积云 shader。难度 5，参考
- [`XslGRr` Clouds](../01-深读源文档/逐篇分析/XslGRr-Clouds.md)：基于 fbm 密度场的体积云 raymarcher。难度 3，核心
- [`lslXDr` Atmospheric Scattering Sample](../01-深读源文档/逐篇分析/lslXDr-Atmospheric_Scattering_Sample.md)：大气散射教学样本。难度 4，进阶
- [`ltj3zW` Single Scattering](../01-深读源文档/逐篇分析/ltj3zW-Single_Scattering.md)：均匀介质单次散射教学 shader。难度 4，进阶
- [`tsScDG` Volumetric Raymarching Sample](../01-深读源文档/逐篇分析/tsScDG-Volumetric_Raymarching_Sample.md)：多点光体积 raymarch 教学 shader。难度 4，进阶
- [`XtBXDz` Atmosphere system test](../01-深读源文档/逐篇分析/XtBXDz-Atmosphere_system_test.md)：真实尺度参数的大气散射测试。难度 4，进阶
- [`Xttcz2` Volumetric Overcast Clouds](../01-深读源文档/逐篇分析/Xttcz2-Volumetric_Overcast_Clouds.md)：仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区。难度 4，进阶
- [`ll2SWd` Above the clouds](../01-深读源文档/逐篇分析/ll2SWd-Above_the_clouds.md)：经典体积云海 shader。难度 3，核心
- [`Mt3GWs` Structured Vol Sampling](../01-深读源文档/逐篇分析/Mt3GWs-Structured_Vol_Sampling.md)：体积云采样算法演示。难度 4，参考
- [`WfKGRD` Nox](../01-深读源文档/逐篇分析/WfKGRD-Nox.md)：单 pass 短代码月夜云雾 shader。难度 3，教程
- [`XtBXDw` Horizon Clouds](../01-深读源文档/逐篇分析/XtBXDw-Horizon_Clouds.md)：地平线体积云 raymarch shader。难度 3，教程
- [`4dsXWn` Weather](../01-深读源文档/逐篇分析/4dsXWn-Weather.md)：快速海上天气 shader。难度 4，核心
- [`ldS3Wm` doski canady](../01-深读源文档/逐篇分析/ldS3Wm-doski_canady.md)：球形大气散射和反射云海 shader。难度 4，核心
- [`DtdSz7` STELLAR CLOUDS](../01-深读源文档/逐篇分析/DtdSz7-STELLAR_CLOUDS.md)：这是一个高质量体积星云 raymarch 案例。难度 5，进阶
- [`MlB3Wt` hypertexture - trabeculum 2](../01-深读源文档/逐篇分析/MlB3Wt-hypertexture_-_trabeculum_2.md)：纯程序 hypertexture 体积 shader。难度 3，核心
- [`3l23Rh` Protean clouds](../01-深读源文档/逐篇分析/3l23Rh-Protean_clouds.md)：完全程序化的三维体积云/星云 shader。难度 4，进阶
- [`Mdl3Rr` attic](../01-深读源文档/逐篇分析/Mdl3Rr-attic.md)：阁楼体积光场景 shader。难度 4，核心
- [`tdSXzD` The sun, the sky and the clouds](../01-深读源文档/逐篇分析/tdSXzD-The_sun_the_sky_and_the_clouds.md)：天空现象混合实验 shader。难度 4，参考
- [`Xd23zh` Storm](../01-深读源文档/逐篇分析/Xd23zh-Storm.md)：基于体积 raymarch 的风暴云 shader。难度 4，核心
- [`XdBSWd` Postcard](../01-深读源文档/逐篇分析/XdBSWd-Postcard.md)：动态云层明信片风景。难度 4，核心
- [`MdjGWc` smoke columns](../01-深读源文档/逐篇分析/MdjGWc-smoke_columns.md)：体积烟柱 raymarch shader。难度 3，核心
- [`XlSSzV` Another Cloudy Tunnel 2](../01-深读源文档/逐篇分析/XlSSzV-Another_Cloudy_Tunnel_2.md)：基于噪声纹理的体积云隧道样本。难度 3，核心
- [`XsfXW8` textured ellipsoids](../01-深读源文档/逐篇分析/XsfXW8-textured_ellipsoids.md)：当前截图是渐变天空中的一团柔软灰白椭球云状物。难度 3，教程
- [`XsVGz3` Sky001](../01-深读源文档/逐篇分析/XsVGz3-Sky001_.md)：单 pass 体积云入门 shader。难度 3，核心
- [`WdXGRj` Cloudy Shapes](../01-深读源文档/逐篇分析/WdXGRj-Cloudy_Shapes.md)：程序化体积云形态实验。难度 4，核心
- [`XtS3DD` Cloud Ten](../01-深读源文档/逐篇分析/XtS3DD-Cloud_Ten.md)：低空穿越云海的体积云 shader。难度 4，核心
- [`Xsc3R4` Cheap Cloud Flythrough](../01-深读源文档/逐篇分析/Xsc3R4-Cheap_Cloud_Flythrough.md)：低成本云层穿飞 shader。难度 3，核心
- [`XsfSR8` Fur Distance Field](../01-深读源文档/逐篇分析/XsfSR8-Fur_Distance_Field.md)：SDF 表面毛发壳 shader。难度 3，核心
- [`XlB3zV` Magnetismic](../01-深读源文档/逐篇分析/XlB3zV-Magnetismic.md)：扭曲磁场感的体积云 shader。难度 4，进阶
- [`XlsGRs` jetstream](../01-深读源文档/逐篇分析/XlsGRs-jetstream.md)：圆柱壳体积云隧道 shader。难度 4，核心
- [`lsBfDz` [SH17A] Tiny Clouds](../01-深读源文档/逐篇分析/lsBfDz-_SH17A_Tiny_Clouds.md)：极短体积云 shader。难度 3，案例
- [`MljXDw` Cloudy spikeball](../01-深读源文档/逐篇分析/MljXDw-Cloudy_spikeball.md)：云状 spikeball 体积 shader。难度 3，核心
- [`4ts3z2` Xyptonjtroz](../01-深读源文档/逐篇分析/4ts3z2-Xyptonjtroz.md)：外星尘雾地表场景。难度 4，案例
- [`tflBDM` Chill Smoke Orb](../01-深读源文档/逐篇分析/tflBDM-Chill_Smoke_Orb.md)：短小的单 pass 体积烟雾球。难度 2，案例
- [`tdjBR1` Volumetric lighting](../01-深读源文档/逐篇分析/tdjBR1-Volumetric_lighting.md)：体积数据光照实验。难度 5，进阶
- [`MsjSW3` Ether](../01-深读源文档/逐篇分析/MsjSW3-Ether.md)：极简体积距离场练习。难度 3，案例
- [`4ddSDS` Fur Space 3](../01-深读源文档/逐篇分析/4ddSDS-Fur_Space_3.md)：用重复横截面和半透明累积构造的空间光丝 shader。难度 1，案例

### 4.4 火焰、极光、闪电、等离子与能量线（40）

学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

- [`XsXSWS` Fires](../01-深读源文档/逐篇分析/XsXSWS-Fires.md)：二维程序火焰对照实验。难度 2，教程
- [`WscyWB` LIGHTNING](../01-深读源文档/逐篇分析/WscyWB-LIGHTNING.md)：雷暴体积云 shader。难度 5，参考
- [`Wtc3W2` Campfire at night](../01-深读源文档/逐篇分析/Wtc3W2-Campfire_at_night.md)：高完成度的夜间篝火 shader。难度 5，封顶
- [`4dGyRh` Re-entry](../01-深读源文档/逐篇分析/4dGyRh-Re-entry.md)：单 pass 的重返大气体积火球。难度 4，核心
- [`sdGBzt` Fire!Fire!](../01-深读源文档/逐篇分析/sdGBzt-Fire_Fire_.md)：三 buffer 假流体火焰 shader。难度 4，进阶
- [`Xss3DS` Anatomy of an explosion](../01-深读源文档/逐篇分析/Xss3DS-Anatomy_of_an_explosion.md)：体积爆炸入门 shader。难度 3，核心
- [`MsXGRf` Flames](../01-深读源文档/逐篇分析/MsXGRf-Flames.md)：空间反演和体积噪声结合的火焰 shader。难度 4，核心
- [`XlSSzK` Sun surface](../01-深读源文档/逐篇分析/XlSSzK-Sun_surface.md)：太阳表面体积 raymarch shader。难度 4，核心
- [`lsVXRh` Lightsaber Duel](../01-深读源文档/逐篇分析/lsVXRh-Lightsaber_Duel.md)：程序动画光剑对决 shader。难度 5，封顶
- [`4scGWj` Electro](../01-深读源文档/逐篇分析/4scGWj-Electro.md)：横向电弧 glow shader。难度 2，教程
- [`4tB3zV` Promethean](../01-深读源文档/逐篇分析/4tB3zV-Promethean.md)：无状态体积火焰/粒子感 shader。难度 3，核心
- [`ctd3Rl` AI not included](../01-深读源文档/逐篇分析/ctd3Rl-AI_not_included.md)：CC0 的霓虹心形 shader。难度 3，核心
- [`lsSGzy` Flaring](../01-深读源文档/逐篇分析/lsSGzy-Flaring.md)：用 ridged/domain-warped FBM 生成程序...。难度 3，核心
- [`XdfGz8` pyroclastic explosion](../01-深读源文档/逐篇分析/XdfGz8-pyroclastic_explosion.md)：pyroclastic noise 爆炸表面 shader。难度 3，核心
- [`XtGGRt` Auroras](../01-深读源文档/逐篇分析/XtGGRt-Auroras.md)：全程序极光 shader。难度 3，核心
- [`4tlSzl` Combustible Voronoi](../01-深读源文档/逐篇分析/4tlSzl-Combustible_Voronoi.md)：用多层 3D Voronoi 噪声生成的燃烧烟云 shader。难度 3，核心
- [`wl2Gzc` Sparks from fire](../01-深读源文档/逐篇分析/wl2Gzc-Sparks_from_fire.md)：纯 2D 火星素材生成 shader。难度 3，核心
- [`4tXXRn` Flame in the wind](../01-深读源文档/逐篇分析/4tXXRn-Flame_in_the_wind.md)：低成本程序火焰 shader。难度 2，案例
- [`lsf3RH` Ball Of Fire](../01-深读源文档/逐篇分析/lsf3RH-Ball_Of_Fire.md)：紧凑的程序火球/日冕 shader。难度 2，核心
- [`ltXczj` Plasma Waves](../01-深读源文档/逐篇分析/ltXczj-Plasma_Waves.md)：纯 2D 的发光曲线壁纸 shader。难度 2，核心
- [`3XXSWS` 3D Fire [340]](../01-深读源文档/逐篇分析/3XXSWS-3D_Fire_340_.md)：340 字符级 3D 火焰 raymarch。难度 3，案例
- [`7cfGzn` Disco Sun Vortex](../01-深读源文档/逐篇分析/7cfGzn-Disco_Sun_Vortex.md)：暖色抽象太阳涡旋。难度 3，案例
- [`7cjGRR` Blue Red Shiny 2](../01-深读源文档/逐篇分析/7cjGRR-Blue_Red_Shiny_2.md)：极简霓虹隧道 raymarch shader。难度 3，核心
- [`MslGRn` electron](../01-深读源文档/逐篇分析/MslGRn-electron.md)：球体内的电子云/等离子体体积效果。难度 3，核心
- [`lsySzd` Volumetric explosion](../01-深读源文档/逐篇分析/lsySzd-Volumetric_explosion.md)：球形体积爆炸 shader。难度 4，核心
- [`MdfGRX` Hell](../01-深读源文档/逐篇分析/MdfGRX-Hell.md)：体积地狱/火焰云 shader。难度 4，进阶
- [`Ms2BRz` Chain Spell](../01-深读源文档/逐篇分析/Ms2BRz-Chain_Spell.md)：魔法链环 raymarch 草图。难度 4，案例
- [`cdV3DW` Electric Eel Universe](../01-深读源文档/逐篇分析/cdV3DW-Electric_Eel_Universe.md)：圆柱坐标电弧光轨 shader。难度 2，案例
- [`MdX3zr` Flame](../01-深读源文档/逐篇分析/MdX3zr-Flame.md)：简洁的距离场火焰 shader。难度 2，核心
- [`4dXGR4` Main Sequence Star](../01-深读源文档/逐篇分析/4dXGR4-Main_Sequence_Star.md)：音乐响应的程序化恒星。难度 3，核心
- [`4lf3Rj` Hot Shower](../01-深读源文档/逐篇分析/4lf3Rj-Hot_Shower.md)：短小的热流冲刷行星 shader。难度 3，案例
- [`4tcXRr` Alien Core](../01-深读源文档/逐篇分析/4tcXRr-Alien_Core.md)：小而有效的异形核心 raymarch shader。难度 3，核心
- [`MlKSWm` Sparks drifting](../01-深读源文档/逐篇分析/MlKSWm-Sparks_drifting.md)：无粒子数组的火星漂浮效果。难度 3，核心
- [`XtBXW3` Rainbow Laser Beam](../01-深读源文档/逐篇分析/XtBXW3-Rainbow_Laser_Beam.md)：屏幕空间彩虹激光特效。难度 1，案例
- [`4djXzz` Topologica](../01-深读源文档/逐篇分析/4djXzz-Topologica.md)：CC0 的低频噪声密度场可视化。难度 2，案例
- [`4ttGWM` 301's Fire Shader - Remix 3](../01-深读源文档/逐篇分析/4ttGWM-301_s_Fire_Shader_-_Remix_3.md)：短小的 plasma-fire remix shader。难度 2，核心
- [`lcKGRc` Bim Boom Bam](../01-深读源文档/逐篇分析/lcKGRc-Bim_Boom_Bam.md)：程序爆炸 atlas generator。难度 2，案例
- [`lt2fDz` Torus_Thingy_8](../01-深读源文档/逐篇分析/lt2fDz-Torus_Thingy_8.md)：raymarched 发光 torus/knot 小品。难度 3，案例
- [`4slGz4` Demo - Volumetric Lines](../01-深读源文档/逐篇分析/4slGz4-Demo_-_Volumetric_Lines.md)：音乐同步的体积线 demo。难度 4，进阶
- [`XsjXRm` Plasma Globe](../01-深读源文档/逐篇分析/XsjXRm-Plasma_Globe.md)：程序化等离子球 shader。难度 3，核心

### 4.5 星空、星云、行星与宇宙尺度（37）

学习星点、分形星云、球面行星、大气边缘和空间构图。

- [`wXdfzj` Kerr Newman Black Hole](../01-深读源文档/逐篇分析/wXdfzj-Kerr_Newman_Black_Hole.md)：以 Kerr-Newman 时空为核心的实时黑洞渲染器。难度 5，封顶
- [`4lVGRy` Orbital Flights](../01-深读源文档/逐篇分析/4lVGRy-Orbital_Flights.md)：单 Image pass 的地球轨道飞行 shader。难度 5，参考
- [`fdyfDm` Night's Backbone](../01-深读源文档/逐篇分析/fdyfDm-Night_s_Backbone.md)：纯程序化银河生成样本。难度 3，核心
- [`XsGBDt` Protoplanet](../01-深读源文档/逐篇分析/XsGBDt-Protoplanet.md)：程序 crater 行星。难度 4，核心
- [`ldyXRw` Tiny Planet Clouds](../01-深读源文档/逐篇分析/ldyXRw-Tiny_Planet_Clouds.md)：球面地形与体积云结合的 tiny planet shader。难度 4，核心
- [`MtcGDf` No Man's Starfield](../01-深读源文档/逐篇分析/MtcGDf-No_Man_s_Starfield.md)：程序化星图飞行 shader。难度 4，核心
- [`XsjGRd` Kepler 256o](../01-深读源文档/逐篇分析/XsjGRd-Kepler_256o.md)：解析球体行星渲染样本。难度 4，核心
- [`Xdl3D2` Interstellar](../01-深读源文档/逐篇分析/Xdl3D2-Interstellar.md)：高效的星场穿越效果。难度 2，核心
- [`4lfSzS` Awesome star](../01-深读源文档/逐篇分析/4lfSzS-Awesome_star.md)：程序化恒星 shader。难度 3，核心
- [`llj3zV` Gas Giant!](../01-深读源文档/逐篇分析/llj3zV-Gas_Giant_.md)：解析球体加程序化大气条带的 gas giant shader。难度 3，核心
- [`4fsXDj` Space Orb](../01-深读源文档/逐篇分析/4fsXDj-Space_Orb.md)：2D 风格化行星 renderer。难度 4，核心
- [`4lGGRG` Cartoon Galaxy](../01-深读源文档/逐篇分析/4lGGRG-Cartoon_Galaxy.md)：可调参数的体积卡通星系。难度 4，核心
- [`lsyXDK` Type 2 Supernova](../01-深读源文档/逐篇分析/lsyXDK-Type_2_Supernova.md)：单 pass 超新星残骸体积渲染。难度 4，核心
- [`lt3XDM` Tiny Planet: Earth](../01-深读源文档/逐篇分析/lt3XDM-Tiny_Planet_Earth.md)：小型地球隐式表面渲染器。难度 4，核心
- [`ltj3zR` [NV15] Impact](../01-深读源文档/逐篇分析/ltj3zR-_NV15_Impact.md)：包含自生成音频的行星撞击短片。难度 4，封顶
- [`MsVXWW` Dusty nebula 4](../01-深读源文档/逐篇分析/MsVXWW-Dusty_nebula_4.md)：体积星云 shader。难度 4，核心
- [`tsBXW3` Black hole with accretion disk](../01-深读源文档/逐篇分析/tsBXW3-Black_hole_with_accretion_disk.md)：近似黑洞透镜 shader。难度 4，核心
- [`XsfGzH` Star Nursery](../01-深读源文档/逐篇分析/XsfGzH-Star_Nursery.md)：基于 IQ Clouds 的星云育星区 shader。难度 4，核心
- [`XXjSRc` Jupiter and Io](../01-深读源文档/逐篇分析/XXjSRc-Jupiter_and_Io.md)：billboard 行星渲染示例。难度 4，核心
- [`lstSRS` Gargantua With HDR Bloom](../01-深读源文档/逐篇分析/lstSRS-Gargantua_With_HDR_Bloom.md)：四 pass 的 Gargantua 黑洞复刻 shader。难度 5，封顶
- [`stBcW1` Stars and galaxy](../01-深读源文档/逐篇分析/stBcW1-Stars_and_galaxy.md)：CC0 的程序星空与银河背景 shader。难度 3，核心
- [`XlfGRj` Star Nest](../01-深读源文档/逐篇分析/XlfGRj-Star_Nest.md)：体积化的 kaliset 分形星云 shader。难度 3，核心
- [`DldXDX` Sunrise on saturn](../01-深读源文档/逐篇分析/DldXDX-Sunrise_on_saturn.md)：CC0 的环状行星日出 shader。难度 4，核心
- [`lty3Rt` Pegasus Galaxy](../01-深读源文档/逐篇分析/lty3Rt-Pegasus_Galaxy.md)：4k intro 风格的银河生成 shader。难度 4，核心
- [`MdtGRl` Protoplanetary disk](../01-深读源文档/逐篇分析/MdtGRl-Protoplanetary_disk.md)：圆柱包围内的体积尘埃盘 renderer。难度 4，核心
- [`DlySDD` Nebula Explained](../01-深读源文档/逐篇分析/DlySDD-Nebula_Explained.md)：极短的反馈式体积星云 shader。难度 3，案例
- [`Ms3czX` galaxy spirals: ellipmod +Perlin](../01-深读源文档/逐篇分析/Ms3czX-galaxy_spirals_ellipmod_Perlin.md)：这是一个程序化星系旋臂/密度波 shader。难度 3，核心
- [`MdKXzc` Supernova remnant](../01-深读源文档/逐篇分析/MdKXzc-Supernova_remnant.md)：超新星残骸体积云渲染器。难度 4，核心
- [`MdXSzS` Galaxy of Universes](../01-深读源文档/逐篇分析/MdXSzS-Galaxy_of_Universes.md)：极简的分形星系 shader。难度 3，案例
- [`MllSDX` Dying Universe](../01-深读源文档/逐篇分析/MllSDX-Dying_Universe.md)：解析星点和反射地面的宇宙粒子 shader。难度 3，案例
- [`Xsl3zX` galaxy3](../01-深读源文档/逐篇分析/Xsl3zX-galaxy3.md)：二维程序化旋涡星系。难度 3，核心
- [`llj3Rz` [NV15] Space Curvature](../01-深读源文档/逐篇分析/llj3Rz-_NV15_Space_Curvature.md)：空间弯曲主题的科幻 shader。难度 4，案例
- [`sldGDf` in space](../01-深读源文档/逐篇分析/sldGDf-in_space.md)：极坐标线场与行星地平线合成的太空图形 shader。难度 2，核心
- [`4tjSDt` Warp Speed 2](../01-深读源文档/逐篇分析/4tjSDt-Warp_Speed_2.md)：单 pass 短代码 warp/starfield shader。难度 2，案例
- [`XdjXDy` BlackHole](../01-深读源文档/逐篇分析/XdjXDy-BlackHole.md)：朴素黑洞引力弯曲 shader。难度 2，案例
- [`XX3fDH` Starship_reentry](../01-深读源文档/逐篇分析/XX3fDH-Starship_reentry.md)：屏幕空间高速光轨 shader。难度 2，案例
- [`MslGWN` Simplicity Galaxy](../01-深读源文档/逐篇分析/MslGWN-Simplicity_Galaxy.md)：音乐响应的分形星云 shader。难度 3，核心

## 第 5 阶段：状态系统：多 Pass、反馈、模拟、音频与交互（175）

理解 shader 不只是单帧公式，也可以变成小型实时系统。

### 5.1 多 Pass 管线、反馈 Buffer 与时间累积（11）

掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

- [`mtlBzX` Radiance Cascades](../01-深读源文档/逐篇分析/mtlBzX-Radiance_Cascades.md)：这是一个把 Radiance Cascades 论文思路压进...。难度 5，参考
- [`stVfWc` Reservoir sampling](../01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md)：神庙廊柱场景中的储层采样环境遮蔽案例。难度 5，参考
- [`XdtSRn` Light Propagation Volume](../01-深读源文档/逐篇分析/XdtSRn-Light_Propagation_Volume.md)：Shadertoy 版 32^3 Light Propagat...。难度 5，参考
- [`4syGWK` Jump Flooding](../01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md)：多 buffer 的 2D 距离场生成演示。难度 4，进阶
- [`MdV3Wz` Fractal Explorer Multi-res.](../01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md)：可交互的 Mandalay 分形浏览器。难度 5，参考
- [`msG3zG` LEGO Denoising](../01-深读源文档/逐篇分析/msG3zG-LEGO_Denoising.md)：这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”...。难度 5，封顶
- [`WdGcDt` Desert Passage II](../01-深读源文档/逐篇分析/WdGcDt-Desert_Passage_II.md)：把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r...。难度 5，参考
- [`WtXfDs` Face Generator](../01-深读源文档/逐篇分析/WtXfDs-Face_Generator_.md)：把小型 FFHQ 生成器完整写进 GLSL 的 shader。难度 5，参考
- [`MsVfWy` Sinking](../01-深读源文档/逐篇分析/MsVfWy-Sinking.md)：反馈驱动的蓝绿色星云/下沉空间 shader。难度 3，核心
- [`XlsBDj` ♫ Neuron proximitors](../01-深读源文档/逐篇分析/XlsBDj-_Neuron_proximitors_.md)：音频驱动的 GPU 点状态网络。难度 4，核心
- [`fljBWc` Liquid Toy](../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md)：这是一个“假流体高度场”范例。难度 4，进阶

### 5.2 流体、粒子、反应扩散与元胞自动机（60）

学习如何把状态压进纹理，在 GPU 上推进动态系统。

- [`XttcWn` [SH18] Humanity](../01-深读源文档/逐篇分析/XttcWn-_SH18_Humanity.md)：全球尺度生态/气候叙事模拟。难度 5，封顶
- [`dscfRf` 3D Water Box](../01-深读源文档/逐篇分析/dscfRf-3D_Water_Box.md)：3D SPH 水箱流体模拟。难度 5，参考
- [`Xsd3DB` Wave Propagation Effect](../01-深读源文档/逐篇分析/Xsd3DB-Wave_Propagation_Effect.md)：经典二维水波传播示例。难度 3，教程
- [`3tBGzh` Biological Particles](../01-深读源文档/逐篇分析/3tBGzh-Biological_Particles.md)：高度压缩的多缓冲生态模拟。难度 5，参考
- [`7tSSDD` Mountains & Lakes](../01-深读源文档/逐篇分析/7tSSDD-Mountains_Lakes.md)：“可看见边界的水文模拟 diorama”。难度 5，参考
- [`csdfD2` Anisotropic surface reconstruct](../01-深读源文档/逐篇分析/csdfD2-Anisotropic_surface_reconstruct.md)：SPH 粒子各向异性液体重建 shader。难度 5，参考
- [`MsXfRH` Towers of Life](../01-深读源文档/逐篇分析/MsXfRH-Towers_of_Life.md)：把 Conway's Game of Life 历史堆叠成三维...。难度 5，参考
- [`XfdyRX` The Chaos Factory](../01-深读源文档/逐篇分析/XfdyRX-The_Chaos_Factory.md)：GPU 多 buffer 2D 刚体物理引擎案例。难度 5，参考
- [`XtGcDK` Interactive Fluid Simulation](../01-深读源文档/逐篇分析/XtGcDK-Interactive_Fluid_Simulation.md)：Interactive Fluid Simulation 可作...。难度 5，参考
- [`XtdSDn` SmoothLife(L)](../01-深读源文档/逐篇分析/XtdSDn-SmoothLife_L_.md)：SmoothLife 连续细胞自动机实现。难度 4，进阶
- [`MdSczK` Multistep Fluid Simulation](../01-深读源文档/逐篇分析/MdSczK-Multistep_Fluid_Simulation.md)：多步二维不可压流体模拟 shader。难度 5，进阶
- [`tlX3zs` Lattice Reaction](../01-深读源文档/逐篇分析/tlX3zs-Lattice_Reaction.md)：短代码但结构清晰的多 pass 反应扩散样本。难度 5，参考
- [`WdBGDm` Everything's A Caustic](../01-深读源文档/逐篇分析/WdBGDm-Everything_s_A_Caustic.md)：“流体场驱动焦散”的多 pass shader。难度 5，参考
- [`wlG3RW` Volumetric 3D fluid](../01-深读源文档/逐篇分析/wlG3RW-Volumetric_3D_fluid.md)：用 cubemap 保存 128^3 体素场的 3D 流体模拟...。难度 5，参考
- [`WtBcDG` My virtual slime molds](../01-深读源文档/逐篇分析/WtBcDG-My_virtual_slime_molds.md)：二维黏菌反馈系统。难度 5，参考
- [`XlsBDf` Fluid solver](../01-深读源文档/逐篇分析/XlsBDf-Fluid_solver.md)：压缩到单 buffer 的流体模拟参考。难度 3，教程
- [`MsscD4` Viscous Fingering vs Dual Vortex](../01-深读源文档/逐篇分析/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md)：带鼠标双涡旋扰动的连续元胞自动机。难度 4，进阶
- [`MstGWX` Drippy Room](../01-深读源文档/逐篇分析/MstGWX-Drippy_Room.md)：早期 multipass 水面房间示例。难度 4，进阶
- [`MdXBD8` physics engine](../01-深读源文档/逐篇分析/MdXBD8-physics_engine.md)：在 Shadertoy buffer 中实现的刚体方块物理引擎。难度 5，参考
- [`Mstczn` Satin Flow](../01-深读源文档/逐篇分析/Mstczn-Satin_Flow.md)：多 buffer 曲率驱动流动纹理。难度 5，参考
- [`WdyGzy` Lattice Boltzmann](../01-深读源文档/逐篇分析/WdyGzy-Lattice_Boltzmann_.md)：基于格子 Boltzmann 思路的二维流体 shader。难度 5，进阶
- [`Wt2BR1` Emergence of life](../01-深读源文档/逐篇分析/Wt2BR1-Emergence_of_life.md)：粒子-流体-黏菌混合的多 buffer 生命涌现模拟。难度 5，进阶
- [`ltjBzK` Squishy balls](../01-深读源文档/逐篇分析/ltjBzK-Squishy_balls.md)：把简化物理状态写进 feedback buffer。难度 4，核心
- [`MdGBWG` Global Wind Circulation](../01-深读源文档/逐篇分析/MdGBWG-Global_Wind_Circulation.md)：基于海陆图和简化气压模型的全球风场 shader。难度 5，参考
- [`MlVfDR` Fluid Mosaic](../01-深读源文档/逐篇分析/MlVfDR-Fluid_Mosaic.md)：流体驱动的自修复 Voronoi 粒子 shader。难度 5，进阶
- [`4dG3R1` 2D Cloth](../01-深读源文档/逐篇分析/4dG3R1-2D_Cloth.md)：极简 2D Verlet 布料模拟。难度 3，教程
- [`cl23Wt` Curling Smoke](../01-深读源文档/逐篇分析/cl23Wt-Curling_Smoke.md)：curl noise 反馈烟雾 shader。难度 4，核心
- [`ldd3DB` Interactive Shoal of fish](../01-深读源文档/逐篇分析/ldd3DB-Interactive_Shoal_of_fish.md)：交互式二维鱼群 shader。难度 4，核心
- [`ldy3zK` Gravitational waves](../01-深读源文档/逐篇分析/ldy3zK-Gravitational_waves.md)：把水波反馈用于引力波视觉化的 shader。难度 4，核心
- [`lld3z8` Dynamical Flame](../01-深读源文档/逐篇分析/lld3z8-Dynamical_Flame.md)：用非线性反馈场做出来的火焰动态系统。难度 4，核心
- [`MstXWS` Raymarched reaction-diffusion](../01-深读源文档/逐篇分析/MstXWS-Raymarched_reaction-diffusion.md)：Raymarched reaction-diffusion 可...。难度 4，核心
- [`Xst3Dj` Viscous Fingering](../01-深读源文档/逐篇分析/Xst3Dj-Viscous_Fingering.md)：流体感连续元胞自动机 shader。难度 4，核心
- [`4tGfDW` Chimera's Breath](../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md)：带 vorticity confinement 的实时 2D...。难度 5，进阶
- [`fsjyR3` Lover](../01-深读源文档/逐篇分析/fsjyR3-Lover.md)：用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader。难度 5，进阶
- [`ttBcWm` Everflow](../01-深读源文档/逐篇分析/ttBcWm-Everflow.md)：保守粒子重积分 / SPH-like 流体案例。难度 5，参考
- [`WdtXzs` Lava blaster](../01-深读源文档/逐篇分析/WdtXzs-Lava_blaster.md)：Voronoi particle tracking 驱动的熔岩...。难度 5，参考
- [`Mtc3Dj` Vein Melter](../01-深读源文档/逐篇分析/Mtc3Dj-Vein_Melter.md)：self-feedback 脉络/枝晶动力系统。难度 4，核心
- [`ts33DS` Branching Paths](../01-深读源文档/逐篇分析/ts33DS-Branching_Paths.md)：多 buffer 反馈式分叉路径模拟。难度 4，进阶
- [`XsG3z1` Reaction Diffusion - 2 Pass](../01-深读源文档/逐篇分析/XsG3z1-Reaction_Diffusion_-_2_Pass.md)：两 pass 自反馈反应扩散 shader。难度 4，核心
- [`3ty3Dy` Crowdy waves 2](../01-深读源文档/逐篇分析/3ty3Dy-Crowdy_waves_2.md)：多 buffer 的 Voronoi 粒子追踪 shader。难度 5，进阶
- [`4sKGWw` Bloody](../01-深读源文档/逐篇分析/4sKGWw-Bloody.md)：Bloody 可以作为“外部媒体驱动的 2D 波动方程。难度 5，参考
- [`WlVyRV` Dry ice 2](../01-深读源文档/逐篇分析/WlVyRV-Dry_ice_2.md)：完整的干冰雾模拟和渲染 demo。难度 5，封顶
- [`ld3GWS` Magic Particles Multi-Pass](../01-深读源文档/逐篇分析/ld3GWS-Magic_Particles_Multi-Pass.md)：feedback motion blur 的魔法粒子 shader。难度 3，核心
- [`Xs2cRD` maze worms / graffitis 3c](../01-深读源文档/逐篇分析/Xs2cRD-maze_worms_graffitis_3c.md)：极简 feedback automata shader。难度 3，核心
- [`4sGSDw` Sinuous](../01-深读源文档/逐篇分析/4sGSDw-Sinuous.md)：用粒子和反馈伪装流体的多 pass shader。难度 4，核心
- [`MdG3Dd` Synaptic](../01-深读源文档/逐篇分析/MdG3Dd-Synaptic.md)：3D 粒子反馈光轨 shader。难度 4，核心
- [`ttB3Rt` Waving particle surface](../01-深读源文档/逐篇分析/ttB3Rt-Waving_particle_surface.md)：多 pass 粒子波面 shader。难度 4，核心
- [`wdGSzw` Sand Rain](../01-深读源文档/逐篇分析/wdGSzw-Sand_Rain.md)：反馈 buffer 粒子雨 shader。难度 4，核心
- [`4sK3RD` Rock-Paper-Scissor-4D](../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md)：四通道循环反应扩散反馈系统。难度 5，进阶
- [`MldXWX` curtain and ball](../01-深读源文档/逐篇分析/MldXWX-curtain_and_ball.md)：多 buffer 布料物理实验。难度 5，进阶
- [`wdBGWG` FFT Fluid](../01-深读源文档/逐篇分析/wdBGWG-FFT_Fluid.md)：在 Shadertoy 多 buffer 中实现的频域流体模拟。难度 5，参考
- [`MdKXRy` single pass CFD](../01-深读源文档/逐篇分析/MdKXRy-single_pass_CFD.md)：这是一个单 buffer 的二维流体近似。难度 4，进阶
- [`XdcGW2` strange fluid](../01-深读源文档/逐篇分析/XdcGW2-strange_fluid.md)：反馈采样式“怪流体” shader。难度 3，核心
- [`XddSRX` Suture Fluid](../01-深读源文档/逐篇分析/XddSRX-Suture_Fluid.md)：二维反馈状态场的假流体系统。难度 4，进阶
- [`4dcGW2` expansive reaction-diffusion](../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md)：这是一个“扩张式反应扩散”案例。难度 4，进阶
- [`MsGSRd` spilled](../01-深读源文档/逐篇分析/MsGSRd-spilled.md)：用反馈纹理做出的快速黏稠流体 shader。难度 4，进阶
- [`WdVXWy` molten bismuth](../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md)：自反馈的金属流体表面 shader。难度 4，进阶
- [`tsKXR3` Multiscale MIP Fluid](../01-深读源文档/逐篇分析/tsKXR3-Multiscale_MIP_Fluid.md)：这是一个实验性多尺度流体模拟。难度 5，进阶
- [`ssjyWc` Lover 2](../01-深读源文档/逐篇分析/ssjyWc-Lover_2.md)：多 buffer 的生成式一笔画曲线 shader。难度 4，进阶
- [`WtfyDj` Paint streams](../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md)：像素粒子追踪的保守颜料流 shader。难度 4，进阶

### 5.3 音频、鼠标、键盘与交互控制（28）

学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

- [`Xds3Rr` Input - Sound](../01-深读源文档/逐篇分析/Xds3Rr-Input_-_Sound.md)：Shadertoy 声音输入教学 shader。难度 1，教程
- [`MtGSWc` My First Shader Sound](../01-深读源文档/逐篇分析/MtGSWc-My_First_Shader_Sound.md)：完整的 shader sound 示例。难度 4，进阶
- [`NddSzl` Synthwave song (sound)](../01-深读源文档/逐篇分析/NddSzl-Synthwave_song_sound_.md)：完整 GPU synthwave 音画 demo。难度 5，参考
- [`t3cfWf` Music - Always With Me](../01-深读源文档/逐篇分析/t3cfWf-Music_-_Always_With_Me.md)：Music - Always With Me 的价值在两个方向。难度 5，参考
- [`Xdl3R4` Cell](../01-深读源文档/逐篇分析/Xdl3R4-Cell.md)：受音乐频段驱动的有机细胞管线 shader。难度 4，核心
- [`4ddfWX` The Sanctuary](../01-深读源文档/逐篇分析/4ddfWX-The_Sanctuary.md)：“氛围音乐驱动视觉”的代表样本。难度 5，参考
- [`sls3WM` Techno Song (sound)](../01-深读源文档/逐篇分析/sls3WM-Techno_Song_sound_.md)：GPU techno song + 可视化界面。难度 5，参考
- [`ldfSW2` sound - acid jam](../01-深读源文档/逐篇分析/ldfSW2-sound_-_acid_jam.md)：完整的 Shadertoy Sound pass acid t...。难度 4，核心
- [`XdVGWt` Homecomputer](../01-深读源文档/逐篇分析/XdVGWt-Homecomputer.md)：SoundCloud 音乐可视化 shader。难度 4，参考
- [`XdG3Wc` pixelScreen](../01-深读源文档/逐篇分析/XdG3Wc-pixelScreen.md)：LED 屏幕音频可视化与 bloom 管线。难度 5，进阶
- [`dtl3Dr` 3D Audio Visualizer](../01-深读源文档/逐篇分析/dtl3Dr-3D_Audio_Visualizer.md)：真正依赖 musicstream FFT 的 3D 音频可视化...。难度 4，核心
- [`lds3zr` Ribbons](../01-深读源文档/逐篇分析/lds3zr-Ribbons.md)：音乐 FFT 驱动的 SDF ribbon 可视化。难度 4，核心
- [`md2GDD` Inercia Royaliptic](../01-深读源文档/逐篇分析/md2GDD-Inercia_Royaliptic.md)：依赖外部 musicstream 的抽象音频反应 raymarch。难度 4，核心
- [`XsSSRW` Abandoned base](../01-深读源文档/逐篇分析/XsSSRW-Abandoned_base.md)：带程序化音频的废弃基地走廊。难度 5，参考
- [`4t2cR1` ♫ Sailing Beyond - Hyper Tunnel](../01-深读源文档/逐篇分析/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md)：demoscene 风格的音乐隧道 shader。难度 4，核心
- [`ldXXDj` Music - Pirates](../01-深读源文档/逐篇分析/ldXXDj-Music_-_Pirates.md)：以程序音乐为核心的 shader。难度 4，案例
- [`tfK3Dy` 4D Beats](../01-深读源文档/逐篇分析/tfK3Dy-4D_Beats.md)：音频同步的 4D 网格发光 shader。难度 4，进阶
- [`WtscW4` @Party Concert Visuals 2020](../01-深读源文档/逐篇分析/WtscW4-_Party_Concert_Visuals_2020.md)：CC0 的演出 VJ raymarch shader。难度 4，案例
- [`XtdGR7` [SH16B] WIP: Warp Tunnel](../01-深读源文档/逐篇分析/XtdGR7-_SH16B_WIP_Warp_Tunnel.md)：音乐驱动的太空 warp tunnel shader。难度 4，核心
- [`ftt3R7` Starleidoscope](../01-深读源文档/逐篇分析/ftt3R7-Starleidoscope.md)：音乐驱动的星空万花筒。难度 3，核心
- [`wsl3WB` Hexagone](../01-深读源文档/逐篇分析/wsl3WB-Hexagone.md)：音乐语境的六角线网 shader。难度 3，核心
- [`4ljGD1` Waves Remix](../01-深读源文档/逐篇分析/4ljGD1-Waves_Remix.md)：音频响应版发光波形 shader。难度 2，核心
- [`XdlGzr` Gameboy](../01-深读源文档/逐篇分析/XdlGzr-Gameboy_.md)：复古 Game Boy 屏幕风格的音频可视化 shader。难度 2，案例
- [`XsfGDS` I/O](../01-深读源文档/逐篇分析/XsfGDS-I_O.md)：音频响应的抽象 I/O 可视化。难度 2，核心
- [`llB3W1` Fractal Audio 01](../01-深读源文档/逐篇分析/llB3W1-Fractal_Audio_01.md)：麦克风驱动的三次 Julia 分形。难度 2，案例
- [`lscczl` The Universe Within](../01-深读源文档/逐篇分析/lscczl-The_Universe_Within.md)：音乐响应的抽象网络飞行 shader。难度 3，核心
- [`lsKGDW` oilArt](../01-深读源文档/逐篇分析/lsKGDW-oilArt.md)：把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成...。难度 5，进阶
- [`MdsXWM` Audio Eclipse](../01-深读源文档/逐篇分析/MdsXWM-Audio_Eclipse.md)：最小化的音频日食可视化。难度 1，案例

### 5.4 纹理、Cubemap、视频与外部媒体（17）

理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

- [`4tsGzf` Texture Repetition I](../01-深读源文档/逐篇分析/4tsGzf-Texture_Repetition_I.md)：用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数。难度 2，教程
- [`XsfGDn` Texture - Better Filtering](../01-深读源文档/逐篇分析/XsfGDn-Texture_-_Better_Filtering.md)：单次纹理采样的改进滤波演示。难度 2，教程
- [`Xtl3zf` Texture Repetition V](../01-深读源文档/逐篇分析/Xtl3zf-Texture_Repetition_V.md)：iq 的纹理去重复示例。难度 2，教程
- [`mds3R4` Fractal Texturing](../01-深读源文档/逐篇分析/mds3R4-Fractal_Texturing.md)：多尺度纹理采样教学 shader。难度 3，教程
- [`MdjGR1` Filtering procedurals](../01-深读源文档/逐篇分析/MdjGR1-Filtering_procedurals.md)：程序纹理抗锯齿教学 shader。难度 4，参考
- [`tdtyDs` Asymmetric Hexagon Landscape](../01-深读源文档/逐篇分析/tdtyDs-Asymmetric_Hexagon_Landscape.md)：预计算 cubemap 距离场驱动的非对称六边形地景。难度 5，参考
- [`dtSfDD` Gaussian Splatting 3](../01-深读源文档/逐篇分析/dtSfDD-Gaussian_Splatting_3.md)：2D 各向异性 Gaussian splat 图像重构 demo。难度 4，参考
- [`M3sXDS` Fidget Cube](../01-深读源文档/逐篇分析/M3sXDS-Fidget_Cube.md)：环境光驱动的 SDF 折叠玩具。难度 5，参考
- [`WljSWz` Copper / Flesh](../01-深读源文档/逐篇分析/WljSWz-Copper_Flesh.md)：用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。难度 5，进阶
- [`4dj3Dw` Raymarched Surface Displacement](../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md)：raymarched 纹理位移表面示例。难度 3，教程
- [`tsdXDB` Extruded Video Image](../01-深读源文档/逐篇分析/tsdXDB-Extruded_Video_Image.md)：把视频亮度转成 3D 挤出像素柱的 raymarch shader。难度 4，核心
- [`lsGGDd` Load Custom Textures](../01-深读源文档/逐篇分析/lsGGDd-Load_Custom_Textures.md)：自定义纹理加载示例和地球渲染 demo。难度 3，教程
- [`Msf3z4` Reprojection II](../01-深读源文档/逐篇分析/Msf3z4-Reprojection_II.md)：cubemap 重投影实验。难度 4，核心
- [`XtcyW4` [SH18] Human Document](../01-深读源文档/逐篇分析/XtcyW4-_SH18_Human_Document.md)：把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。难度 5，进阶
- [`XdlGzH` Reprojection](../01-深读源文档/逐篇分析/XdlGzH-Reprojection.md)：2D 图像到 3D proxy 场景的重投影 demo。难度 3，核心
- [`XdBSzd` Tissue](../01-深读源文档/逐篇分析/XdBSzd-Tissue.md)：把二维纹理堆叠成组织隧道的 shader。难度 3，核心
- [`Xl2GRc` Twisted Columns](../01-深读源文档/逐篇分析/Xl2GRc-Twisted_Columns.md)：2D 纹理扭曲/柱阵旋涡 shader。难度 2，案例

### 5.5 Shader 内应用、小游戏、GUI 与文字系统（59）

学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

- [`7dscD2` BattleShips](../01-深读源文档/逐篇分析/7dscD2-BattleShips.md)：在 Shadertoy 里实现完整 Battleship 玩法...。难度 5，封顶
- [`lldGDr` [SH16C] Doom](../01-深读源文档/逐篇分析/lldGDr-_SH16C_Doom.md)：这是一个把 Doom 式 2.5D 关卡、sector/sid...。难度 5，封顶
- [`ltdcW7` [SH18] Humanimation](../01-深读源文档/逐篇分析/ltdcW7-_SH18_Humanimation_.md)：用硬编码动作采样点驱动的 SDF 人形舞蹈 shader。难度 5，参考
- [`llcXRl` SDF Texture Font](../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md)：高价值的 SDF 字体参考。难度 3，教程
- [`mtKGDw` Hangman+Alphabet Recognizer CNN](../01-深读源文档/逐篇分析/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md)：Shadertoy 内的吊人游戏与手写字母识别器。难度 5，参考
- [`Xs2cR1` Super Shader GUI 98](../01-深读源文档/逐篇分析/Xs2cR1-Super_Shader_GUI_98.md)：在 Shadertoy 内实现的 Win98 风格 GUI 框架。难度 5，参考
- [`Xs3XW4` Commodore 64](../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md)：在 Shadertoy buffer 中实现的简化 Commo...。难度 5，参考
- [`3lKyDR` Marble Marcher: SE](../01-深读源文档/逐篇分析/3lKyDR-Marble_Marcher_SE.md)：把 Marble Marcher 移植到 Shadertoy...。难度 5，封顶
- [`MtcGDH` [SH16C] Voxel Game](../01-深读源文档/逐篇分析/MtcGDH-_SH16C_Voxel_Game.md)：在 Shadertoy 多 pass 中运行的微型 Minec...。难度 5，封顶
- [`wtS3W3` Sunset Drive Unlimited](../01-深读源文档/逐篇分析/wtS3W3-Sunset_Drive_Unlimited.md)：Shadertoy 内的可玩 synthwave endles...。难度 5，封顶
- [`XdcGWS` Shader Rally](../01-深读源文档/逐篇分析/XdcGWS-Shader_Rally.md)：完整的 shader 车辆物理/拉力驾驶 demo。难度 5，封顶
- [`XdtSDH` Candy Crush](../01-深读源文档/逐篇分析/XdtSDH-Candy_Crush.md)：把完整 Candy Crush 式消除游戏塞进 Shadert...。难度 5，封顶
- [`XltGDr` [SH16C] Contra](../01-深读源文档/逐篇分析/XltGDr-_SH16C_Contra.md)：这是一个把 Contra 横版动作游戏压进 Shadertoy...。难度 5，封顶
- [`Xs2fWD` [SH17B] Pixel Shader Dungeon](../01-深读源文档/逐篇分析/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md)：这是一个完整的 shader 回合制地牢游戏。难度 5，封顶
- [`3dlSzs` GLSL Auto Tetris](../01-深读源文档/逐篇分析/3dlSzs-GLSL_Auto_Tetris.md)：GPU framebuffer Tetris 状态机 shader。难度 5，封顶
- [`4dKXDG` Crossy Penguin [MIGJRV]](../01-深读源文档/逐篇分析/4dKXDG-Crossy_Penguin_MIGJRV_.md)：这是一个把 Crossy Road 类型玩法改写成 Shade...。难度 5，封顶
- [`lslXW8` 2D Vector Graphics Library](../01-深读源文档/逐篇分析/lslXW8-2D_Vector_Graphics_Library.md)：Cairo 风格 GLSL 2D 矢量绘图库。难度 5，参考
- [`Ms3XWN` Pacman Game](../01-深读源文档/逐篇分析/Ms3XWN-Pacman_Game.md)：在 Shadertoy 多 pass 中实现的完整 Pacma...。难度 5，封顶
- [`slBXWc` Procedural Swords](../01-深读源文档/逐篇分析/slBXWc-Procedural_Swords.md)：完整的像素剑生成管线。难度 5，参考
- [`tslfWs` Rubik's Ball](../01-深读源文档/逐篇分析/tslfWs-Rubik_s_Ball.md)：“魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本。难度 5，参考
- [`wsByWV` Voxel game Evolution](../01-深读源文档/逐篇分析/wsByWV-Voxel_game_Evolution.md)：这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。难度 5，封顶
- [`MdyGRW` Fractal Explorer DOF](../01-深读源文档/逐篇分析/MdyGRW-Fractal_Explorer_DOF.md)：交互式分形浏览器。难度 5，参考
- [`lsXGzf` Input - Keyboard](../01-深读源文档/逐篇分析/lsXGzf-Input_-_Keyboard.md)：Shadertoy 键盘输入纹理的最小可视化示例。难度 1，教程
- [`3dl3RH` GRIS Pause Menu](../01-深读源文档/逐篇分析/3dl3RH-GRIS_Pause_Menu.md)：键盘驱动的极简暂停菜单。难度 3，教程
- [`4cjBDc` Basic Color Picker](../01-深读源文档/逐篇分析/4cjBDc-Basic_Color_Picker.md)：Shadertoy 内可复用 HSV 取色器。难度 3，教程
- [`llySRh` iResolution, iMouse, iDate, etc](../01-深读源文档/逐篇分析/llySRh-iResolution_iMouse_iDate_etc.md)：Shadertoy 调试与工具面板。难度 3，参考
- [`Mt2GWD` 96-bit 8x12 Font](../01-深读源文档/逐篇分析/Mt2GWD-96-bit_8x12_Font.md)：无纹理 8x12 位图字体 shader。难度 3，教程
- [`7t3fzs` UI Test 4](../01-深读源文档/逐篇分析/7t3fzs-UI_Test_4.md)：纯 GLSL 的科幻 HUD 组件库式 shader。难度 4，核心
- [`Dsf3WH` UI Test 5](../01-深读源文档/逐篇分析/Dsf3WH-UI_Test_5.md)：科幻 HUD 组件实验 shader。难度 4，参考
- [`msVXWD` Handwritten Digit Recognizer CNN](../01-深读源文档/逐篇分析/msVXWD-Handwritten_Digit_Recognizer_CNN.md)：把手写数字识别 CNN 搬进 Shadertoy 的交互 sh...。难度 5，参考
- [`XlcSDr` Clickable Starfield](../01-深读源文档/逐篇分析/XlcSDr-Clickable_Starfield.md)：可点击的程序化星场/宇宙浏览 shader。难度 5，参考
- [`dsGXDt` Easy Text in Shaders](../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)：面向 shader 调试和 UI 的宏式文本框架。难度 2，教程
- [`lsXSDn` Matrix Rain Shader](../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md)：视频驱动的绿色数字雨叠加效果。难度 3，核心
- [`4dtSzX` Aurora Explorer [re]](../01-深读源文档/逐篇分析/4dtSzX-Aurora_Explorer_re_.md)：交互式体积分形探索 shader。难度 4，进阶
- [`WsG3D3` Futuristic 3D circle](../01-深读源文档/逐篇分析/WsG3D3-Futuristic_3D_circle.md)：多 pass 未来 HUD 圆环效果。难度 4，核心
- [`XdtfzX` vt220 coding at night edition](../01-深读源文档/逐篇分析/XdtfzX-vt220_coding_at_night_edition.md)：复古 VT220 夜间编码 shader。难度 4，参考
- [`Md3yRB` Wythoff explorer](../01-深读源文档/逐篇分析/Md3yRB-Wythoff_explorer.md)：Wythoff 构造交互探索器。难度 5，参考
- [`XtfyRS` Sprite Sheet" Text Rendering](../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md)：面向大块文本的编码式 SDF 字体渲染 shader。难度 1，教程
- [`4sf3RN` Numbers](../01-深读源文档/逐篇分析/4sf3RN-Numbers.md)：无贴图数字打印和调试图表 shader。难度 2，教程
- [`lssGDj` Ascii Art](../01-深读源文档/逐篇分析/lssGDj-Ascii_Art.md)：经典 bitmap-to-ASCII shader。难度 2，教程
- [`4s3XDn` Shadertext proportional spacing](../01-深读源文档/逐篇分析/4s3XDn-Shadertext_proportional_spacing.md)：无纹理比例间距 SDF 字体 shader。难度 3，参考
- [`4sfGRH` TextCandy](../01-深读源文档/逐篇分析/4sfGRH-TextCandy.md)：文字特效 shader。难度 4，核心
- [`XsVcDy` glyphspinner](../01-深读源文档/逐篇分析/XsVcDy-glyphspinner.md)：基于 glyph atlas 距离采样的 3D 字体旋转 sh...。难度 4，参考
- [`Mss3zH` Input - Mouse](../01-深读源文档/逐篇分析/Mss3zH-Input_-_Mouse.md)：最小 Shadertoy 鼠标输入语义教程。难度 1，教程
- [`XdXGRB` Pangram](../01-深读源文档/逐篇分析/XdXGRB-Pangram.md)：无纹理的程序线段字体 shader。难度 2，教程
- [`lss3WS` Relentless](../01-深读源文档/逐篇分析/lss3WS-Relentless.md)：科幻高速 UI/场景 shader。难度 3，核心
- [`Xt3SR4` Interactive thinks](../01-深读源文档/逐篇分析/Xt3SR4-Interactive_thinks.md)：带内置滑杆的交互式体积噪声 shader。难度 4，参考
- [`lsXGz8` Input - Time](../01-深读源文档/逐篇分析/lsXGz8-Input_-_Time.md)：用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程。难度 1，教程
- [`3tBGRm` UI noise halo](../01-深读源文档/逐篇分析/3tBGRm-UI_noise_halo.md)：UI 风格的噪声发光环。难度 2，核心
- [`4s2SRt` Oblivion radar](../01-深读源文档/逐篇分析/4s2SRt-Oblivion_radar.md)：纯 2D 科幻雷达界面。难度 2，核心
- [`lljSDy` quadtree 3](../01-深读源文档/逐篇分析/lljSDy-quadtree_3.md)：极短的 quadtree 可视化 shader。难度 2，教程
- [`MsXSRn` runes](../01-深读源文档/逐篇分析/MsXSRn-runes.md)：程序符文生成 shader。难度 2，案例
- [`ldlSzX` synthetic aperture](../01-深读源文档/逐篇分析/ldlSzX-synthetic_aperture.md)：合成孔径/相控阵干涉可视化 shader。难度 3，参考
- [`llcyD2` A quine](../01-深读源文档/逐篇分析/llcyD2-A_quine.md)：在黑底左上角显示一大块细小灰白文字。难度 3，案例
- [`sd3czM` The Typist](../01-深读源文档/逐篇分析/sd3czM-The_Typist.md)：紧凑的字符散景 shader。难度 3，案例
- [`MddGzf` Bricks Game](../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md)：完整的 Shadertoy 打砖块游戏。难度 5，封顶
- [`ltcXzs` font morph](../01-深读源文档/逐篇分析/ltcXzs-font_morph.md)：SDF 字体 morph 小品。难度 1，案例
- [`cdKBWG` Decodering](../01-深读源文档/逐篇分析/cdKBWG-Decodering.md)：透视字体图集数据墙 shader。难度 1，案例
- [`ldccW4` Digital Rain](../01-深读源文档/逐篇分析/ldccW4-Digital_Rain.md)：最小 Matrix 数字雨 shader。难度 1，案例

## 第 6 阶段：完整作品：风格、工程组织、性能与改写（137）

把单项技术整理成完整可读、可改、可复用的作品结构。

### 6.1 风格化插画、海报、笔触与非真实感渲染（40）

学习如何用有限形状、线条、色板和后期构成明确风格。

- [`tsfGW4` Paper-cut Light Box](../01-深读源文档/逐篇分析/tsfGW4-Paper-cut_Light_Box.md)：多层纸雕灯箱森林的 shader 工程案例。难度 5，参考
- [`ts2cWD` Waterfall - Procedural GFX](../01-深读源文档/逐篇分析/ts2cWD-Waterfall_-_Procedural_GFX.md)：用 SDF 和渐进采样重现 Escher《Waterfall》...。难度 5，封顶
- [`dtSfzR` Painting with Code Demo](../01-深读源文档/逐篇分析/dtSfzR-Painting_with_Code_Demo.md)：纯 2D 程序绘画 demo。难度 3，教程
- [`Xd2GW3` Industry II (sound)](../01-深读源文档/逐篇分析/Xd2GW3-Industry_II_sound_.md)：“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。难度 4，核心
- [`cljGR3` Power (Chainsaw Man)](../01-深读源文档/逐篇分析/cljGR3-Power_Chainsaw_Man_.md)：用 2D SDF 分层绘制的 Power 角色肖像 shader。难度 4，核心
- [`lsVSRt` 80's raymarching](../01-深读源文档/逐篇分析/lsVSRt-80_s_raymarching.md)：经典 synthwave 网格日落 raymarch shader。难度 4，核心
- [`Ndc3zl` up in the cloud sea](../01-深读源文档/逐篇分析/Ndc3zl-up_in_the_cloud_sea.md)：分层插画云海 shader。难度 2，核心
- [`Wt33Wf` Cyber Fuji 2020](../01-深读源文档/逐篇分析/Wt33Wf-Cyber_Fuji_2020.md)：2D SDF 复古富士山海报。难度 2，核心
- [`4tVcWR` Ohanami Stipple](../01-深读源文档/逐篇分析/4tVcWR-Ohanami_Stipple.md)：“程序樱花树 + 点描绘画后处理”的多 pass shader。难度 3，核心
- [`7lcyz8` KITTIES!!](../01-深读源文档/逐篇分析/7lcyz8-KITTIES_.md)：完全程序化的 2D 小猫贴纸 shader。难度 3，核心
- [`ltj3Wc` Brush Experiment 3](../01-深读源文档/逐篇分析/ltj3Wc-Brush_Experiment_3.md)：把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。难度 3，核心
- [`MltcDB` [SH18] Ink Drawing](../01-深读源文档/逐篇分析/MltcDB-_SH18_Ink_Drawing.md)：SDF 肖像转墨水画的 NPR shader。难度 3，核心
- [`Msf3D7` Industry](../01-深读源文档/逐篇分析/Msf3D7-Industry.md)：纯程序 2D 工业场景。难度 3，核心
- [`MsSGD1` Hand-drawn Sketch](../01-深读源文档/逐篇分析/MsSGD1-Hand-drawn_Sketch.md)：把简单 SDF 静物渲染成铅笔素描的 shader。难度 3，核心
- [`Xlf3Rj` Creepy Mountains](../01-深读源文档/逐篇分析/Xlf3Rj-Creepy_Mountains.md)：很适合学习 2D 氛围剪影的样本。难度 3，核心
- [`3dtBWX` Cube Circle Sketch](../01-深读源文档/逐篇分析/3dtBWX-Cube_Circle_Sketch.md)：纯 2D 的等轴测立方体环素描 shader。难度 4，核心
- [`4tySDW` Blueprint of the Architekt](../01-深读源文档/逐篇分析/4tySDW-Blueprint_of_the_Architekt.md)：音乐驱动的蓝图风 raymarch。难度 4，核心
- [`ddcGW8` For the neon style enjoyers](../01-深读源文档/逐篇分析/ddcGW8-For_the_neon_style_enjoyers.md)：程序化 synthwave 霓虹场景。难度 4，核心
- [`ldtcWS` ballpoint sketch](../01-深读源文档/逐篇分析/ldtcWS-ballpoint_sketch.md)：粒子笔尖驱动的圆珠笔速写 shader。难度 4，核心
- [`MddcRr` deadly_halftones](../01-深读源文档/逐篇分析/MddcRr-deadly_halftones.md)：“SDF 主体 -> halftone 后处理 -> audi...。难度 5，参考
- [`4t2SRh` Umbrellar](../01-深读源文档/逐篇分析/4t2SRh-Umbrellar.md)：2D SDF 雨伞插画。难度 2，教程
- [`XXtBRr` Balatro Background Shaders](../01-深读源文档/逐篇分析/XXtBRr-Balatro_Background_Shaders.md)：Balatro 风格的程序化旋涡背景。难度 2，核心
- [`4dl3z7` Haunted Forest](../01-深读源文档/逐篇分析/4dl3z7-Haunted_Forest.md)：2D 树剪影加程序大气的月夜森林 shader。难度 3，核心
- [`fstyD4` Coastal Landscape](../01-深读源文档/逐篇分析/fstyD4-Coastal_Landscape.md)：完全程序绘制的梵高风海岸景观 shader。难度 3，核心
- [`7dGfWW` Giant Ventifacts Of Calientis V](../01-深读源文档/逐篇分析/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md)：一幅程序化科幻沙漠插画。难度 4，核心
- [`MscSzf` Noise Contour](../01-深读源文档/逐篇分析/MscSzf-Noise_Contour.md)：多 pass 非真实感轮廓渲染。难度 4，核心
- [`Xsd3zf` Miracle Snowflakes](../01-深读源文档/逐篇分析/Xsd3zf-Miracle_Snowflakes.md)：带静音 sound 草稿遗留的雪花场景 shader。难度 4，核心
- [`4s33zf` Over the Moon](../01-深读源文档/逐篇分析/4s33zf-Over_the_Moon.md)：纯 2D 月夜冬林 shader。难度 2，核心
- [`4t23RR` Toon Cloud](../01-深读源文档/逐篇分析/4t23RR-Toon_Cloud.md)：纯 2D 卡通云 shader。难度 2，教程
- [`lt23D3` Brush Experiment 2](../01-深读源文档/逐篇分析/lt23D3-Brush_Experiment_2.md)：2D 程序笔刷实验。难度 2，案例
- [`mds3DX` generative art deco 4](../01-深读源文档/逐篇分析/mds3DX-generative_art_deco_4.md)：2D 迭代 art deco 图案 shader。难度 3，核心
- [`tsScRK` another synthwave sunset thing](../01-深读源文档/逐篇分析/tsScRK-another_synthwave_sunset_thing.md)：程序化 synthwave 日落 shader。难度 3，核心
- [`WdtGWf` Seigaiha Mandala](../01-深读源文档/逐篇分析/WdtGWf-Seigaiha_Mandala.md)：纯程序 Seigaiha / mandala 极坐标纹样 sh...。难度 3，核心
- [`wsfXDS` [TWITCH] Sous l'ocean](../01-深读源文档/逐篇分析/wsfXDS-_TWITCH_Sous_l_ocean.md)：Voronoi stained-glass 海底图。难度 3，核心
- [`WtjGRc` Paper scroll](../01-深读源文档/逐篇分析/WtjGRc-Paper_scroll.md)：纸片剪贴风 2D 视差插画 shader。难度 3，案例
- [`XtVGD1` notebook drawings](../01-深读源文档/逐篇分析/XtVGD1-notebook_drawings.md)：视频到手绘笔记本风格的后处理 shader。难度 3，案例
- [`4dl3R4` Snowy](../01-深读源文档/逐篇分析/4dl3R4-Snowy.md)：纯程序 2D 雪景 shader。难度 2，案例
- [`wsB3Rz` [twitch] Ink & Silver](../01-深读源文档/逐篇分析/wsB3Rz-_twitch_Ink_Silver.md)：livecoded 黑墨球体与银色 cage 的反射 raym...。难度 2，案例
- [`XstXR2` Windows 95](../01-深读源文档/逐篇分析/XstXR2-Windows_95.md)：纯 2D 程序图形 shader。难度 1，案例
- [`ldsGDn` Just snow](../01-深读源文档/逐篇分析/ldsGDn-Just_snow.md)：纯程序多层视差降雪 shader。难度 1，案例

### 6.2 大型场景组织、材质 ID、模块化与镜头（47）

学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

- [`MttGz4` [SH16B] Mach 1](../01-深读源文档/逐篇分析/MttGz4-_SH16B_Mach_1.md)：超音速车音画短片 shader。难度 5，封顶
- [`4dKGWm` Elephant](../01-深读源文档/逐篇分析/4dKGWm-Elephant.md)：复杂的 procedural SDF 象群场景。难度 5，封顶
- [`4ttSWf` Rainforest](../01-深读源文档/逐篇分析/4ttSWf-Rainforest.md)：程序化山地雨林渲染器。难度 5，封顶
- [`MdGfDG` Space Glider 2020 VR](../01-深读源文档/逐篇分析/MdGfDG-Space_Glider_2020_VR.md)：把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。难度 5，封顶
- [`WsXcWn` Non-Euclidean world](../01-深读源文档/逐篇分析/WsXcWn-Non-Euclidean_world.md)：以 face traversal 和 portal trans...。难度 5，参考
- [`XdyyDV` Shuto Highway 83](../01-深读源文档/逐篇分析/XdyyDV-Shuto_Highway_83.md)：单 pass 程序化城市/高速道路 shader。难度 5，封顶
- [`lcV3Dt` Ishigami Kouko](../01-深读源文档/逐篇分析/lcV3Dt-Ishigami_Kouko.md)：大型程序化漫画角色 shader。难度 5，封顶
- [`W3fBR7` Wonderland](../01-深读源文档/逐篇分析/W3fBR7-Wonderland.md)：单 pass SDF 童话 diorama。难度 5，封顶
- [`4tByz3` Ladybug](../01-深读源文档/逐篇分析/4tByz3-Ladybug.md)：高度手工建模的 IQ 微距 SDF 场景。难度 5，封顶
- [`4tjGRh` Planet Shadertoy](../01-深读源文档/逐篇分析/4tjGRh-Planet_Shadertoy.md)：程序化行星飞行 demo。难度 5，封顶
- [`7dSGW1` Green Field Diorama](../01-深读源文档/逐篇分析/7dSGW1-Green_Field_Diorama.md)：多 pass 的 stylized SDF diorama。难度 5，参考
- [`cdlyWr` Imposter Syndrome](../01-深读源文档/逐篇分析/cdlyWr-Imposter_Syndrome.md)：把多个 Shadertoy 天气/天空/海面技巧拼成单 pas...。难度 5，参考
- [`fdSGRy` You Are Here](../01-深读源文档/逐篇分析/fdSGRy-You_Are_Here.md)：程序化沙发静物场景。难度 5，参考
- [`fsXcR8` On the salt lake](../01-深读源文档/逐篇分析/fsXcR8-On_the_salt_lake.md)：单 pass SDF 人物步行动画。难度 5，参考
- [`ll3fz4` I've seen...](../01-深读源文档/逐篇分析/ll3fz4-I_ve_seen.md)：Blade Runner 氛围的外星前哨/体素城市场景。难度 5，参考
- [`llsXRX` [SIG15] Eve Arrives](../01-深读源文档/逐篇分析/llsXRX-_SIG15_Eve_Arrives.md)：把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。难度 5，参考
- [`mdB3Rh` Alien Space Jockey](../01-深读源文档/逐篇分析/mdB3Rh-Alien_Space_Jockey.md)：单 pass 高复杂度 SDF 电影场景。难度 5，参考
- [`MlKGWK` ValleyRace](../01-深读源文档/逐篇分析/MlKGWK-ValleyRace.md)：面向速度感的多 pass 程序场景。难度 5，参考
- [`XtfGzj` Space Race](../01-深读源文档/逐篇分析/XtfGzj-Space_Race.md)：大型单 pass 太空赛车 raymarch shader。难度 5，参考
- [`MdXGW2` Venice](../01-深读源文档/逐篇分析/MdXGW2-Venice.md)：夜间运河城市 SDF 场景。难度 5，参考
- [`MlscWX` Turn n' Burn](../01-深读源文档/逐篇分析/MlscWX-Turn_n_Burn.md)：多 pass 飞行演示 shader。难度 5，封顶
- [`4dlyWX` Meta CRT](../01-深读源文档/逐篇分析/4dlyWX-Meta_CRT.md)：把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S...。难度 5，封顶
- [`ldScDh` Greek Temple](../01-深读源文档/逐篇分析/ldScDh-Greek_Temple.md)：程序希腊神庙场景。难度 5，封顶
- [`wdKBz1` Morning Commute](../01-深读源文档/逐篇分析/wdKBz1-Morning_Commute.md)：清晨列车通勤场景。难度 5，封顶
- [`WdVfRc` M-O (from Wall-E)](../01-深读源文档/逐篇分析/WdVfRc-M-O_from_Wall-E_.md)：无贴图 SDF 角色场景。难度 5，核心
- [`WlKXzm` Orbital Megastructure](../01-深读源文档/逐篇分析/WlKXzm-Orbital_Megastructure.md)：用单个 GLSL shader 程序化建模的轨道环形城市。难度 5，封顶
- [`XdB3Dw` The Popular Shader](../01-深读源文档/逐篇分析/XdB3Dw-The_Popular_Shader.md)：demoscene 风格的机器人舞台 shader。难度 5，参考
- [`Xllfzl` Homeward](../01-深读源文档/逐篇分析/Xllfzl-Homeward.md)：多 pass 峡谷飞行短片 shader。难度 5，封顶
- [`Xtf3zn` Tokyo](../01-深读源文档/逐篇分析/Xtf3zn-Tokyo.md)：雨夜东京街景 shader。难度 5，封顶
- [`fsXXzX` English Lane](../01-深读源文档/逐篇分析/fsXXzX-English_Lane.md)：无限英式乡间小路场景系统。难度 5，封顶
- [`ldl3zN` Piano](../01-深读源文档/逐篇分析/ldl3zN-Piano.md)：用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景。难度 5，参考
- [`ldlcRf` Tribute - Journey!](../01-深读源文档/逐篇分析/ldlcRf-Tribute_-_Journey_.md)：Journey 风格的程序化沙漠场景。难度 5，封顶
- [`ssBGRG` Red Crash - Procedural GFX](../01-深读源文档/逐篇分析/ssBGRG-Red_Crash_-_Procedural_GFX.md)：程序化科幻坠毁场景。难度 5，封顶
- [`4df3DS` Infinite City](../01-深读源文档/逐篇分析/4df3DS-Infinite_City.md)：用 2D Voronoi 快速生成无限城市等值面的 shader。难度 4，核心
- [`4slyRs` Alien corridor](../01-深读源文档/逐篇分析/4slyRs-Alien_corridor.md)：多 pass 异星有机走廊。难度 4，核心
- [`lsf3zr` Columns and Lights](../01-深读源文档/逐篇分析/lsf3zr-Columns_and_Lights.md)：程序化地下柱廊 raymarch。难度 4，核心
- [`MtdSWS` Industrial Complex](../01-深读源文档/逐篇分析/MtdSWS-Industrial_Complex.md)：重复工业走廊 raymarch 场景。难度 4，核心
- [`ttXGWH` Abstract Terrain Objects](../01-深读源文档/逐篇分析/ttXGWH-Abstract_Terrain_Objects.md)：抽象科幻地形装置 shader。难度 4，核心
- [`XdSGDc` Rainy London](../01-深读源文档/逐篇分析/XdSGDc-Rainy_London.md)：单 pass 雨夜伦敦街景 shader。难度 4，核心
- [`XtsSWs` Skyline](../01-深读源文档/逐篇分析/XtsSWs-Skyline.md)：程序化 SDF 城市生成器。难度 4，案例
- [`ldd3DX` Surfer Boy](../01-深读源文档/逐篇分析/ldd3DX-Surfer_Boy.md)：为固定镜头精心建模的多 pass SDF 卡通人物场景。难度 5，封顶
- [`tdjyzz` Tree in the wind](../01-深读源文档/逐篇分析/tdjyzz-Tree_in_the_wind.md)：全程序的风中枫树场景。难度 5，封顶
- [`WsSBzh` Selfie Girl](../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md)：复杂的程序化角色 SDF shader。难度 5，封顶
- [`XlcSzM` Matroshka!](../01-深读源文档/逐篇分析/XlcSzM-Matroshka_.md)：复杂程序化俄罗斯套娃 SDF 角色/物件 shader。难度 5，参考
- [`XlsyWB` Glow City](../01-深读源文档/逐篇分析/XlsyWB-Glow_City.md)：基于 grid DDA 的程序城市夜景 shader。难度 3，核心
- [`XsBSRG` Morning city](../01-深读源文档/逐篇分析/XsBSRG-Morning_city.md)：无 SDF、无贴图的程序城市 shader。难度 4，核心
- [`4dSBDt` Enscape Cube](../01-深读源文档/逐篇分析/4dSBDt-Enscape_Cube.md)：海面体积云与漂浮立方体的综合渲染器。难度 5，封顶

### 6.3 性能、压缩表达、Code Golf 与 Demoscene 技巧（38）

学习短代码、高性价比近似、循环预算和视觉错觉。

- [`lX2GzD` MountainBytes: PPPP 4KiB Windows](../01-深读源文档/逐篇分析/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md)：4KiB intro 风格的紫色霓虹山脉飞行 shader。难度 5，参考
- [`ts2cWm` Primitive Portrait](../01-深读源文档/逐篇分析/ts2cWm-Primitive_Portrait.md)：用少量多面体和路径追踪阴影生成肖像的 executable g...。难度 4，参考
- [`7lcczj` [4k] Fantasy Escape](../01-深读源文档/逐篇分析/7lcczj-_4k_Fantasy_Escape.md)：Pico-8 风格 4k intro 时间轴 shader。难度 5，参考
- [`3sBBRK` [4k] The vanishing of Ashlar](../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md)：PC 4k intro 风格的路径追踪/解析几何演出案例。难度 5，参考
- [`WlSSWV` One Way Trip](../01-深读源文档/逐篇分析/WlSSWV-One_Way_Trip.md)：单 pass 4k intro / demoscene 分形旅...。难度 5，参考
- [`4ljSRR` Gabor^2](../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md)：用 128 个 Gabor 基函数重建人像的 shader。难度 3，案例
- [`Ws2cDD` [4k] Sync Cord - Revision 2020](../01-深读源文档/逐篇分析/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md)：音乐同步的 4k intro 风格 buffered rayt...。难度 5，封顶
- [`tcccRl` Stormy Torus [527]](../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md)：code golf 风格的体积环面风暴样本。难度 3，案例
- [`Ms2fWW` [SH17B] HellCarting](../01-深读源文档/逐篇分析/Ms2fWW-_SH17B_HellCarting.md)：4k/比赛风格的地狱隧道飞行 shader。难度 4，案例
- [`wdBGWD` Mist by Ohno! - part2](../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md)：4KB demo 风格的时间编排 raymarch shader。难度 4，案例
- [`3ddGzn` Then and Before - PC4k by Altair](../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md)：PC 4k intro 式的灰阶多场景 madtracing...。难度 5，封顶
- [`fdSGWw` Reclaim the streets](../01-深读源文档/逐篇分析/fdSGWw-Reclaim_the_streets.md)：live-coded 正交城市 morph shader。难度 5，封顶
- [`ttlXRf` in my crawl space](../01-深读源文档/逐篇分析/ttlXRf-in_my_crawl_space.md)：4k intro 移植的灰度通道 raymarch shader。难度 5，封顶
- [`M3dSzs` Aurora [399 chars]](../01-深读源文档/逐篇分析/M3dSzs-Aurora_399_chars_.md)：极短 volumetric godray 参考。难度 2，案例
- [`cl3XRX` Enter The Matrix [399 chars]](../01-深读源文档/逐篇分析/cl3XRX-Enter_The_Matrix_399_chars_.md)：399 字符 Matrix 隧道。难度 3，案例
- [`3lyXDm` [TWITCH] Mandelbox Sweeper](../01-深读源文档/逐篇分析/3lyXDm-_TWITCH_Mandelbox_Sweeper.md)：Twitch live coding 产物的 Mandelbo...。难度 4，案例
- [`md2GWW` [Inércia 2022] Glowing Fibers](../01-深读源文档/逐篇分析/md2GWW-_In_rcia_2022_Glowing_Fibers.md)：live coding 风格的发光纤维 raycasting...。难度 4，案例
- [`ss3SD8` 20210930_CLUB-CAVE-09](../01-深读源文档/逐篇分析/ss3SD8-20210930_CLUB-CAVE-09.md)：现场 live-coded 的反馈路径追踪洞穴。难度 4，案例
- [`XsSGzG` AsciiArt Teapot -  1117ch](../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md)：code-golf 风格 Utah teapot SDF。难度 4，案例
- [`DlBcz1` Microraymarcher (156 chars)](../01-深读源文档/逐篇分析/DlBcz1-Microraymarcher_156_chars_.md)：code-golf 版微型 raymarcher。难度 2，案例
- [`WfS3Dd` Plasma [238]](../01-深读源文档/逐篇分析/WfS3Dd-Plasma_238_.md)：短代码 plasma 能量球案例。难度 1，案例
- [`WXyczK` Rocaille [200]](../01-深读源文档/逐篇分析/WXyczK-Rocaille_200_.md)：200 字符级别的抽象光流 shader。难度 1，案例
- [`3csSWB` Singularity [381]](../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md)：极短公式写成的旋转黑洞视觉。难度 2，案例
- [`cltfRf` Shield [284]](../01-深读源文档/逐篇分析/cltfRf-Shield_284_.md)：极短的科幻 hex shield shader。难度 2，案例
- [`ctGyWK` Origami [318]](../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md)：318 字符级别的软阴影纸片 shader。难度 2，案例
- [`Wcc3z2` Waveform [315]](../01-深读源文档/逐篇分析/Wcc3z2-Waveform_315_.md)：极短的霓虹波形 raymarch。难度 2，案例
- [`WcdczB` Dark Transit](../01-深读源文档/逐篇分析/WcdczB-Dark_Transit.md)：极短的低步数隧道 raymarch。难度 2，案例
- [`WcKXDV` Accretion [312]](../01-深读源文档/逐篇分析/WcKXDV-Accretion_312_.md)：312 字符短码风格的吸积盘 shader。难度 2，案例
- [`wXjSRt` Sunset [280]](../01-深读源文档/逐篇分析/wXjSRt-Sunset_280_.md)：极短代码的日落云带 raymarch shader。难度 2，案例
- [`cdG3Wd` Dust [417 Chars]](../01-深读源文档/逐篇分析/cdG3Wd-Dust_417_Chars_.md)：把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...。难度 4，案例
- [`lcfXD8` kbmarcher genuary14 2024](../01-深读源文档/逐篇分析/lcfXD8-kbmarcher_genuary14_2024.md)：997B 级别的 gyroid 标量场 marching sh...。难度 2，案例
- [`WXKGRd` Phosphor 2 [318]](../01-深读源文档/逐篇分析/WXKGRd-Phosphor_2_318_.md)：code-golf 风格的发光体积 raymarch。难度 2，案例
- [`msjXRK` Cosmic [256 Chars]](../01-深读源文档/逐篇分析/msjXRK-Cosmic_256_Chars_.md)：256 字符级别的彩色宇宙轨道 shader。难度 1，案例
- [`WtdXR8` glowingMarblingBlack](../01-深读源文档/逐篇分析/WtdXR8-glowingMarblingBlack.md)：极短的黑白 marbling 片元 shader。难度 1，案例
- [`l3cfW4` Starship [320]](../01-深读源文档/逐篇分析/l3cfW4-Starship_320_.md)：320/512 字符风格的飞船残骸发光轨迹 shader。难度 2，案例
- [`llsGW7` [2TC 15] Mystery Mountains](../01-深读源文档/逐篇分析/llsGW7-_2TC_15_Mystery_Mountains.md)：极限压缩的程序化山脉 shader。难度 4，案例
- [`XXyGzh` Zippy Zaps [394 Chars]](../01-深读源文档/逐篇分析/XXyGzh-Zippy_Zaps_394_Chars_.md)：394 字符级别的压缩闪电 shader。难度 4，案例
- [`XsXXDn` Creation by Silexars](../01-深读源文档/逐篇分析/XsXXDn-Creation_by_Silexars.md)：极简 demoscene 风格的抽象光学 shader。难度 4，案例

### 6.4 复刻、致敬、完整 demo 与工程案例（12）

学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

- [`lsKfWd` Quake / Introduction](../01-深读源文档/逐篇分析/lsKfWd-Quake_Introduction.md)：在 Shadertoy 中重建 Quake 起始区的完整 We...。难度 5，封顶
- [`4ldGz4` [SH16B] Speed Drive 80](../01-深读源文档/逐篇分析/4ldGz4-_SH16B_Speed_Drive_80.md)：复古未来高速驾驶 demo shader。难度 5，封顶
- [`lctGRB` 20240331_Brainfiller](../01-深读源文档/逐篇分析/lctGRB-20240331_Brainfiller.md)：4k intro 级的程序化路径追踪音画 shader。难度 5，封顶
- [`ls2SDD` Unreal Intro](../01-深读源文档/逐篇分析/ls2SDD-Unreal_Intro.md)：ShaderToy 版 Unreal 1998 intro 复刻。难度 5，封顶
- [`lsSXzD` E1M1 - Hangar](../01-深读源文档/逐篇分析/lsSXzD-E1M1_-_Hangar.md)：用 GLSL 复刻 Doom E1M1 起始房间的 shader。难度 5，封顶
- [`ltlXzl` [SIG15] Fight Club End Scene](../01-深读源文档/逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md)：Fight Club 结尾音画场景 shader。难度 5，封顶
- [`XlBGz3` SHTOY128](../01-深读源文档/逐篇分析/XlBGz3-SHTOY128.md)：音画同步的 ZX Spectrum loader 模拟器。难度 5，参考
- [`XtfXDN` [SIG15] Oblivion](../01-深读源文档/逐篇分析/XtfXDN-_SIG15_Oblivion.md)：时间轴驱动的程序化科幻短片 shader。难度 5，封顶
- [`MdSXzG` Terminator](../01-深读源文档/逐篇分析/MdSXzG-Terminator.md)：图像压缩和 FM 音乐合成组合 shader。难度 5，参考
- [`XtlSD7` [SIG15] Mario World 1-1](../01-深读源文档/逐篇分析/XtlSD7-_SIG15_Mario_World_1-1.md)：完整的单 shader NES Mario 1-1 复刻。难度 5，封顶
- [`4sSSWz` starDust](../01-深读源文档/逐篇分析/4sSSWz-starDust.md)：很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN...。难度 4，封顶
- [`ftGSDV` The Exorcist](../01-深读源文档/逐篇分析/ftGSDV-The_Exorcist.md)：电影海报复刻 shader。难度 4，参考
