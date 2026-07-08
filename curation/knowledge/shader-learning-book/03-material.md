# 3. 材质与画面可信度：光照、透明、PBR 与后处理

[返回总目录](../shader-learning-book.md)

理解画面从“有形体”变成“可信且好看”的关键公式。

## 3.1 法线、阴影、AO 与基础光照

掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

### 要掌握的概念

- normal estimation
- diffuse
- specular
- soft shadow
- ambient occlusion
- rim light

### 练习目标

- 给 SDF 物体加三点光
- 比较硬阴影和软阴影
- 写一个 AO 近似

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 5 | tutorial | 一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。 | [doc](../../deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 3 | tutorial | 一个 raymarch 软阴影算法对照 shader。它用重复盒子和平面构造简单测试场景，在传统 h/(w*t) 阴影估计和 Sebastian Aaltonen 的三角修正版之间切换，用长投影展示改进后的软阴影质量。 | [doc](../../deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 4 | tutorial | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 | [doc](../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 823 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 2 | tutorial | 一个解析球体环境遮蔽教学 shader。它在同一场景中渲染白色球体和平面，屏幕左侧用 256 条随机半球射线估计 AO，右侧用球体立体角解析公式直接计算 AO。分界线可以用鼠标移动，帮助比较采样噪声和解析平滑结果。 在学习地图里，它是“把 AO 从黑盒拆开”的案例。读懂它以后，学习者会知道：环境遮蔽不是神秘阴影贴图，而是半球可见性问题；如果遮挡物足够简单，… | [doc](../../deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 888 | Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | 3 | tutorial | 一个用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 shader。它先 raymarch 一个正弦扰动球，再用 5 tap/7 tap 的拉普拉斯近似得到曲率量，最后把曲率映射为颜色和等值线。适合学习 SDF 法线采样、曲率近似、调试可视化和基于几何微分量的材质控制。 | [doc](../../deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 4 | tutorial | 一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。 | [doc](../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 5 | reference | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何从屏幕空间 G-buffer 近似可见性积分”，以及这种方法为什… | [doc](../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 5 | reference | 一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 | [doc](../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 5 | reference | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径… | [doc](../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 475 | stochastic path tracer v1 / 教学型随机路径追踪器 | 5 | reference | 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 | [doc](../../deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 5 | reference | Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。 | [doc](../../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | 4 | core | 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。 | [doc](../../deep-generated/shaders/lsX3DH-More_spheres.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 4 | core | 一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。 | [doc](../../deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 75 | Wet stone / 程序化湿石材质/形体 shader | 3 | core | 一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。 | [doc](../../deep-generated/shaders/ldSSzV-Wet_stone.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 2 | core | 一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。 | [doc](../../deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 799 | Analytic Direct Lighting / 2D 解析直接光照和软阴影 demo | 法线、阴影、AO 与基础光照 | 5 | tutorial | 96 | [doc](../../deep-generated/shaders/dlcXR4-Analytic_Direct_Lighting.md) |
| 263 | Soft Shadow Variation / raymarch 软阴影算法对照 shader | 法线、阴影、AO 与基础光照 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/lsKcDD-Soft_Shadow_Variation.md) |
| 426 | GLSL smallpt / GLSL 版 smallpt path tracer | 法线、阴影、AO 与基础光照 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md) |
| 823 | Sphere - occlusion / 解析球体环境遮蔽教学 shader | 法线、阴影、AO 与基础光照 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) |
| 888 | Cheap curvature / 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | 法线、阴影、AO 与基础光照 | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/Xts3WM-Cheap_curvature.md) |
| 310 | Basic Montecarlo / 渐进式 Monte Carlo/path tracing 教学... | 法线、阴影、AO 与基础光照 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) |
| 198 | Screen Space Horizon GI / 基于屏幕空间 horizon integral 的多反弹 GI... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) |
| 220 | Radiance Cascades 3D / 把 Radiance Cascades 思路扩展到 3D 的实... | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) |
| 250 | Path traced GI / 多 buffer path traced GI 实验 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) |
| 475 | stochastic path tracer v1 / 教学型随机路径追踪器 | 法线、阴影、AO 与基础光照 | 5 | reference | 94 | [doc](../../deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) |
| 620 | Raytraced Rolling Ball / 实时伪路径追踪走廊场景 | 法线、阴影、AO 与基础光照 | 5 | reference | 93 | [doc](../../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) |
| 407 | More spheres / 简单但完整的彩球 path tracer | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../../deep-generated/shaders/lsX3DH-More_spheres.md) |
| 430 | Shiny sphere lights / 解析几何灯光 demo | 法线、阴影、AO 与基础光照 | 4 | core | 91 | [doc](../../deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) |
| 75 | Wet stone / 程序化湿石材质/形体 shader | 法线、阴影、AO 与基础光照 | 3 | core | 90 | [doc](../../deep-generated/shaders/ldSSzV-Wet_stone.md) |
| 209 | Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 法线、阴影、AO 与基础光照 | 2 | core | 88 | [doc](../../deep-generated/shaders/4l2XWK-Bumped_Sinusoidal_Warp.md) |

## 3.2 反射、折射、Fresnel 与玻璃/水/晶体

学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

### 要掌握的概念

- reflect
- refract
- Fresnel
- IOR
- chromatic dispersion
- environment map

### 练习目标

- 写一个玻璃球
- 给水面加 Fresnel
- 做 RGB 色散对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 4 | reference | Creation Stone 是一个透明蓝色宝石/水晶 shader。它先在 Buffer A raymarch 多面体外壳并缓存法线与距离，再在 Image pass 中折射进入内部密度场，混合 cubemap 反射、Fresnel、蓝色体积沉积和雪山式纹理。适合作为“宝石折射”“液态玻璃”“内部体积材质”的参考。 | [doc](../../deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 963 | Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例 | 4 | tutorial | 透明玻璃材质的反射折射与菲涅耳教学案例。它用 cubemap 作为环境、checkerboard 作为参照平面，主物体默认是玻璃球；相机光线命中玻璃后按 Fresnel 权重混合外部反射和内部折射路径，内部路径会多次反射并按距离累积吸收。适合作为透明材质光线追踪的入门范例。 | [doc](../../deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | 5 | reference | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 | [doc](../../deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 5 | reference | 一个透明晶体里的体积散射案例。它用 SDF 平面切割生成 gem 外形，用 cubemap 做反射/折射环境，用 3D Perlin atlas 填充内部彩色密度，并通过近/远表面折射、Fresnel 和内部 Beer-Lambert 积分形成玻璃宝石效果。 | [doc](../../deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 5 | reference | 一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。 | [doc](../../deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 5 | capstone | 一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。 | [doc](../../deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 454 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 5 | reference | 一个把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的 shader。它用少量 texel 保存简化物理状态，用 SDF 描述可替换容器和水体，再在 raymarch 中按 air/glass/water 状态机处理反射、折射、透明度和调试视图。 | [doc](../../deep-generated/shaders/3tfcRS-Liquid_in_glass.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 5 | advanced | 一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。 | [doc](../../deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 5 | reference | Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optic… | [doc](../../deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 3 | core | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模糊和时间节奏，让技术性的雨滴折射变成带叙事感的“悲伤雨窗”。 在… | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) |
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 5 | advanced | 一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。 | [doc](../../deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 459 | Shuffle box / 透明盒体色散实验 | 5 | advanced | 一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。 | [doc](../../deep-generated/shaders/7t3SW8-Shuffle_box.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 3 | tutorial | 一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。 | [doc](../../deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | 4 | core | 一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。 | [doc](../../deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 4 | core | CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。 | [doc](../../deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 4 | core | Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。 | [doc](../../deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 856 | Bubble Buckey Balls / 重复 buckyball SDF 场景 | 4 | core | Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、… | [doc](../../deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 5 | reference | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 | [doc](../../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 892 | Creation Stone / 透明蓝色宝石/水晶 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | reference | 96 | [doc](../../deep-generated/shaders/XdcyDM-Creation_Stone.md) |
| 963 | Reflect Refract TIR Fresnel RayT / 透明玻璃材质的反射折射与菲涅耳教学案例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 607 | Multiple Transparency / 手动 ray stack 的多透明物体实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../../deep-generated/shaders/XtyGWD-Multiple_Transparency.md) |
| 833 | CURIOUS CRYSTAL / 透明晶体里的体积散射案例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 95 | [doc](../../deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md) |
| 290 | IcePrimitives / 可调参数的 SDF 冰材质基元展示 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../../deep-generated/shaders/MscXzn-IcePrimitives.md) |
| 307 | [SH18] The Eye / 程序化眼部特写 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) |
| 454 | Liquid in glass / 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../../deep-generated/shaders/3tfcRS-Liquid_in_glass.md) |
| 492 | a study of glass / 多阶段玻璃折射研究 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 94 | [doc](../../deep-generated/shaders/lttBzN-a_study_of_glass.md) |
| 668 | Crystal Drops / 多 pass 透明液滴光学 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 94 | [doc](../../deep-generated/shaders/XlSBRW-Crystal_Drops.md) |
| 8 | Heartfelt / 屏幕空间雨窗 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 93 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) |
| 321 | Fast Thin-Film Interference / 快速薄膜干涉和色散模拟 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) |
| 459 | Shuffle box / 透明盒体色散实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/7t3SW8-Shuffle_box.md) |
| 366 | Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) |
| 512 | Refraction + post proc / 实时 SDF 折射和后处理示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../../deep-generated/shaders/flGyDd-Refraction_post_proc.md) |
| 663 | Cloudy crystal / CC0 云晶体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../../deep-generated/shaders/fdlSDl-Cloudy_crystal.md) |
| 704 | Refractive Index / “先追激光路径，再从相机看折射场”的小型 multipass... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../../deep-generated/shaders/fljGWV-Refractive_Index.md) |
| 856 | Bubble Buckey Balls / 重复 buckyball SDF 场景 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 92 | [doc](../../deep-generated/shaders/lslSRf-Bubble_Buckey_Balls.md) |
| 269 | Bidirectional Laser Tracer / 带相机控制的双向激光路径追踪 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | reference | 92 | [doc](../../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 686 | Rain Screen / Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 反射、折射、Fresnel 与玻璃/水/晶体 | 2 | tutorial | 91 | [doc](../../deep-generated/shaders/4ljXDy-Rain_Screen.md) |
| 936 | simple refraction test / SDF 透明折射路径测试 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/flcSW2-simple_refraction_test.md) |
| 149 | Spout / 折射水柱 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../../deep-generated/shaders/lsXGzH-Spout.md) |
| 224 | Displacement with Dispersion / 由反馈动力系统驱动的色散位移 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 91 | [doc](../../deep-generated/shaders/4ldGDB-Displacement_with_Dispersion.md) |
| 402 | marble / 玻璃弹珠 raymarch shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../../deep-generated/shaders/XsSGDh-marble.md) |
| 609 | 2015/12/12 / 折射实验：透明 icosahedron 外壳先折射视线，折射... | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../../deep-generated/shaders/4d3GW7-2015_12_12.md) |
| 676 | Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 91 | [doc](../../deep-generated/shaders/llSSWW-Cosmic_Marble.md) |
| 197 | Fractured Orb / 碎裂透明球体 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 91 | [doc](../../deep-generated/shaders/ttycWW-Fractured_Orb.md) |
| 932 | A lonely diamond... / raymarch 透明钻石 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 90 | [doc](../../deep-generated/shaders/ltfXDM-A_lonely_diamond.md) |
| 189 | Refractive Polyhedron / 以折射多面体为主体的玻璃感 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../../deep-generated/shaders/DtjSWh-Refractive_Polyhedron.md) |
| 193 | Traced Tunnel / 粗糙反射方形隧道 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/tdjfDR-Traced_Tunnel.md) |
| 207 | Corridor Travel / 低采样路径追踪风格的赛博走廊 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../../deep-generated/shaders/3sXyRN-Corridor_Travel.md) |
| 239 | prism liquid / 透明棱镜与液滴的 raymarch 小品 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../../deep-generated/shaders/WtSBzh-prism_liquid.md) |
| 254 | Protophore / 摄影棚布光的反射分形物体 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | core | 90 | [doc](../../deep-generated/shaders/XljGDz-Protophore.md) |
| 464 | Desire Crystal / 短代码透明晶体 raymarcher | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 90 | [doc](../../deep-generated/shaders/flfyRS-Desire_Crystal.md) |
| 285 | Ray Marching Experiment n°35 / 贴图位移球体 raymarch 实验 | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 89 | [doc](../../deep-generated/shaders/4t2SWW-Ray_Marching_Experiment_n_35.md) |
| 114 | Abstract Glassy Field / 发热玻璃 blob 通道 | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) |
| 70 | Let's self reflect / 多面体镜盒 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 5 | advanced | 88 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) |
| 39 | Perspex Web Lattice / 二阶 Voronoi 高度场晶格 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 87 | [doc](../../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) |
| 975 | DragonBall / 极简透明橙色球 SDF shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/Mtd3DB-DragonBall_.md) |
| 16 | Playing marble / 玻璃弹珠/大理石球 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 3 | core | 86 | [doc](../../deep-generated/shaders/MtX3Ws-Playing_marble.md) |
| 23 | Rhodium liquid carbon / demoscene 风格的液态碳/熔融金属 shader | 反射、折射、Fresnel 与玻璃/水/晶体 | 4 | case-study | 82 | [doc](../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) |

## 3.3 PBR、BRDF、粗糙度与金属度

理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

### 要掌握的概念

- BRDF
- GGX
- D/G/F
- roughness
- metallic
- IBL

### 练习目标

- 实现一个 GGX 高光
- 做 roughness 参数网格
- 比较金属与非金属材质

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 3 | tutorial | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/ro… | [doc](../../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | 5 | reference | PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration L… | [doc](../../deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | 5 | tutorial | Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。 | [doc](../../deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 997 | Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader | 5 | reference | Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular … | [doc](../../deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | 5 | reference | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。 | [doc](../../deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | 5 | reference | Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。 | [doc](../../deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 714 | Veach 1997 Fig 9.4 / MIS 教学实验 shader | 5 | tutorial | Veach 1997 Fig 9.4 是一个 MIS 教学实验 shader。它用 SDF 搭出多光源、多粗糙度平面场景，Buffer A 用单像素状态记录采样模式，Buffer B 在 BRDF sampling、light sampling 和 multiple importance sampling 之间切换并逐帧累积，Image pass 按帧数归… | [doc](../../deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | 4 | tutorial | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。 | [doc](../../deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | 4 | tutorial | 一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。 | [doc](../../deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | 5 | reference | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。 | [doc](../../deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | 5 | reference | 一个水体峡湾 progressive path tracer。它用程序 fractal 岩壁和噪声水面构造场景，在 Buffer A 中逐帧累积三跳路径追踪结果，支持岩石 BRDF、水面 Fresnel 反射/折射、吸收和简化太阳可见性，最终由 Image pass 做平均与 ACES 输出。 | [doc](../../deep-generated/shaders/dlSGWD-RiverScape.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 4 | reference | 一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。 | [doc](../../deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 5 | reference | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。 | [doc](../../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 5 | capstone | 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。 | [doc](../../deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | 5 | reference | Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。 | [doc](../../deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | 5 | reference | Fractal Cave 是 iq 的分形洞穴 path tracing 样本，用扭曲 Menger-like SDF 构造洞穴，再通过多 bounce Monte Carlo 采样和 temporal accumulation 得到强间接光、光束和粗糙岩壁。它适合作为学习“简单 path tracing + 分形 SDF”的源码参考，但许可严格受限，不能… | [doc](../../deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 4 | tutorial | 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 | [doc](../../deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 972 | Area lights / raymarched 场景中的面积光和 glossy refl... | 3 | tutorial | 一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。 在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模… | [doc](../../deep-generated/shaders/ldfGWs-Area_lights.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 36 | [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 100 | [doc](../../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 745 | PBR + IBL / PBR + IBL 是一个在 Shadertoy 中实现完整... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 98 | [doc](../../deep-generated/shaders/3tlBW7-PBR_IBL.md) |
| 794 | Direct Light using MIS / 在 shader 内实现的直接光 MIS 教学 renderer | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 98 | [doc](../../deep-generated/shaders/4sSXWt-Direct_Light_using_MIS.md) |
| 997 | Path Tracing (Disney BRDF) / 教育向 PBR 路径追踪 shader | PBR、BRDF、粗糙度与金属度 | 5 | reference | 98 | [doc](../../deep-generated/shaders/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 515 | Spectral Path Tracer Test / Shadertoy 上的光谱路径追踪实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../../deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 656 | Path Tracing (Disney BSDF) / Disney BSDF 茶具 path tracing shader | PBR、BRDF、粗糙度与金属度 | 5 | reference | 97 | [doc](../../deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 714 | Veach 1997 Fig 9.4 / MIS 教学实验 shader | PBR、BRDF、粗糙度与金属度 | 5 | tutorial | 97 | [doc](../../deep-generated/shaders/lsV3zV-Veach_1997_Fig_9.4.md) |
| 640 | Path tracing cornellbox with MIS / Cornell Box MIS 路径追踪 shader | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 829 | Simple path tracer / 教学型单 pass path tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 96 | [doc](../../deep-generated/shaders/4tl3z4-Simple_path_tracer.md) |
| 477 | Path Tracer MIS (progressive) / 本地截图是黑屏，只显示画布边框和 preview overlay | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../../deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 937 | RiverScape / 水体峡湾 progressive path tracer | PBR、BRDF、粗糙度与金属度 | 5 | reference | 96 | [doc](../../deep-generated/shaders/dlSGWD-RiverScape.md) |
| 316 | Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 95 | [doc](../../deep-generated/shaders/XlKSDR-Physically-based_SDF.md) |
| 313 | Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | PBR、BRDF、粗糙度与金属度 | 5 | reference | 95 | [doc](../../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) |
| 174 | Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | PBR、BRDF、粗糙度与金属度 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/lscBW4-Old_watch_IBL_.md) |
| 700 | Pseudo Realtime Path Tracing / Pseudo Realtime Path Tracing 可作... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../../deep-generated/shaders/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 781 | Fractal Cave / Fractal Cave 是 iq 的分形洞穴 path tr... | PBR、BRDF、粗糙度与金属度 | 5 | reference | 94 | [doc](../../deep-generated/shaders/Xtt3Wn-Fractal_Cave.md) |
| 339 | Cook-Torrance / Cook-Torrance 材质教学 ray tracer | PBR、BRDF、粗糙度与金属度 | 4 | tutorial | 93 | [doc](../../deep-generated/shaders/XsXXDB-Cook-Torrance.md) |
| 972 | Area lights / raymarched 场景中的面积光和 glossy refl... | PBR、BRDF、粗糙度与金属度 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/ldfGWs-Area_lights.md) |
| 550 | Fake glints / 伪 glints 材质 demo | PBR、BRDF、粗糙度与金属度 | 4 | core | 92 | [doc](../../deep-generated/shaders/Md2Xzm-Fake_glints.md) |
| 389 | Geomechanical / 工程化的距离场六边形柱阵 | PBR、BRDF、粗糙度与金属度 | 4 | reference | 91 | [doc](../../deep-generated/shaders/MdcXzn-Geomechanical.md) |

## 3.4 半透明、次表面散射与有机材质

学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

### 要掌握的概念

- translucency
- SSS
- thickness
- back lighting
- absorption
- organic material

### 练习目标

- 给薄物体加透光
- 实现一个简单 thickness map
- 做一组皮肤/蜡/黏液材质对比

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 3 | tutorial | 一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径对透光感的影响。 | [doc](../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | 4 | tutorial | Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。 | [doc](../../deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 5 | reference | Realistic Eye 是一个眼球材质 R&D shader。它用 raymarch 生成角膜鼓包和眼球轮廓，程序化构造虹膜、瞳孔、巩膜血丝、折射、反射、Fresnel、眼睑遮蔽和近似次表面散射。适合学习复杂有机材质如何在单 pass 中拆成几何、光学和调试开关。 | [doc](../../deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 5 | reference | 胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。 | [doc](../../deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 51 | Goo / 半透明黏液材质 shader | 4 | core | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 4 | core | 一个透明晶格体积累积 shader。它用重复 SDF 生成方管 lattice，但渲染时不只取最近命中，而是在沿 ray 靠近表面的多个层次上累积点光、Fresnel 和高光，形成玻璃迷宫般的半透明厚度。 | [doc](../../deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 5 | capstone | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 | [doc](../../deep-generated/shaders/ld3Gz2-Snail.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | 3 | tutorial | 一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。 | [doc](../../deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 4 | core | 一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。 | [doc](../../deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | 4 | core | Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。 | [doc](../../deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 4 | advanced | 一个递归 SDF 海洋生物 shader。它通过重复旋转、镜像、缩放和 smooth min 生成触手/鞭毛状有机体，并在包围球内做半透明体积累积、AO 与次表面散射，得到柔软的红白浮游生物画面。 | [doc](../../deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | 4 | advanced | 一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。 | [doc](../../deep-generated/shaders/4lyGzR-Biomine.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 3 | core | 一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。 | [doc](../../deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 546 | protoplasm / 透明壳层原生质 shader | 3 | core | 一个透明壳层原生质 shader。它把同心球壳用 3D 噪声大幅扭曲，再沿 ray 做多次半透明累积，形成像细胞膜或黏液团的多层白色结构。 | [doc](../../deep-generated/shaders/lllSWr-protoplasm.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 4 | case-study | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通 SDF 表面多了一层内部采样，也比纯体积云更有明确外形。学习它的… | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) |
| 92 | furball / raymarched 毛球 | 4 | advanced | 一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。 | [doc](../../deep-generated/shaders/XsfGWN-furball.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 900 | subsurface lighting model / SSS 近似材质测试 shader | 半透明、次表面散射与有机材质 | 3 | tutorial | 97 | [doc](../../deep-generated/shaders/dltGWl-subsurface_lighting_model.md) |
| 877 | Wax (fake subsurface) / SDF 蜡质材质演示 | 半透明、次表面散射与有机材质 | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/lslXRj-Wax_fake_subsurface_.md) |
| 627 | Realistic Eye / 眼球材质 R&D shader | 半透明、次表面散射与有机材质 | 5 | reference | 94 | [doc](../../deep-generated/shaders/XsfGWj-Realistic_Eye.md) |
| 615 | [SH18] BabyToy / 胎儿羊膜 SDF 有机体 shader | 半透明、次表面散射与有机材质 | 5 | reference | 93 | [doc](../../deep-generated/shaders/lldyWn-_SH18_BabyToy.md) |
| 51 | Goo / 半透明黏液材质 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) |
| 752 | Transparent Lattice / 透明晶格体积累积 shader | 半透明、次表面散射与有机材质 | 4 | core | 92 | [doc](../../deep-generated/shaders/Xd3SDs-Transparent_Lattice.md) |
| 15 | Snail / 高度完整的程序化微距自然场景 | 半透明、次表面散射与有机材质 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/ld3Gz2-Snail.md) |
| 425 | enlightened dark cloud / 解析薄层散射实验 | 半透明、次表面散射与有机材质 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/4slGWM-enlightened_dark_cloud.md) |
| 422 | Subsurface lattice / 体积纹理驱动的 SDF lattice 材质实验 | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../../deep-generated/shaders/wljSz1-Subsurface_lattice.md) |
| 635 | Alien cocoons / 外星生物茧 raymarch shader | 半透明、次表面散射与有机材质 | 4 | core | 91 | [doc](../../deep-generated/shaders/MsdGz2-Alien_cocoons.md) |
| 251 | Sea Creature / 递归 SDF 海洋生物 shader | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/csB3zy-Sea_Creature.md) |
| 355 | Biomine / gyroid 驱动的有机矿洞 raymarch | 半透明、次表面散射与有机材质 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/4lyGzR-Biomine.md) |
| 309 | Transparent Cube Field / 低成本透明立方体体积场 | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../../deep-generated/shaders/ll2SRy-Transparent_Cube_Field.md) |
| 546 | protoplasm / 透明壳层原生质 shader | 半透明、次表面散射与有机材质 | 3 | core | 88 | [doc](../../deep-generated/shaders/lllSWr-protoplasm.md) |
| 98 | Luminescence / 程序深海水母群渲染器 | 半透明、次表面散射与有机材质 | 4 | case-study | 86 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) |
| 92 | furball / raymarched 毛球 | 半透明、次表面散射与有机材质 | 4 | advanced | 85 | [doc](../../deep-generated/shaders/XsfGWN-furball.md) |

## 3.5 Bloom、景深、运动模糊、色调映射与风格化后期

理解最终画面如何通过后处理获得摄影感、复古感或插画感。

### 要掌握的概念

- bloom
- DOF
- motion blur
- tonemapping
- color grading
- CRT/glitch

### 练习目标

- 给场景增加 bloom
- 用深度做景深
- 实现一个 CRT/scanline 后期

### 读法

先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | 1 | tutorial | 一个极简 glow 教学 shader。它把点光源亮度写成 radius / distance 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。 | [doc](../../deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2 | tutorial | One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 bu… | [doc](../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 449 | dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | 3 | tutorial | 一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。 | [doc](../../deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | 3 | reference | Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。 | [doc](../../deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 941 | oklab - optimized color mix / OKLab 感知混色优化演示 | 1 | tutorial | 一个 OKLab 感知混色优化演示。它把线性 RGB 转到 cube-rooted LMS 空间后直接插值，再立方并转回 RGB，省掉 OKLab 标准流程中对插值无贡献的线性 Lab 矩阵变换。画面用三组颜色对并排比较优化 OKLab 插值和普通 RGB 插值的中间色差异。 在学习地图里，它是“颜色 mix 不是只有 RGB mix”的案例。它特别适合作… | [doc](../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | 3 | tutorial | 一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。 | [doc](../../deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | 3 | reference | 一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。 | [doc](../../deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | 3 | tutorial | 一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。 | [doc](../../deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | 3 | tutorial | 一个基于 raymarch 步进历史的快速描边技术 demo。它不做屏幕空间 Sobel，而是在 march 时观察最小距离和步长变化，检测射线擦过 SDF 表面的地方，直接输出 toon 风格边缘。 | [doc](../../deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | 3 | tutorial | Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。 | [doc](../../deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | 3 | tutorial | 一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。 | [doc](../../deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | 4 | tutorial | 一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。 | [doc](../../deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | 2 | tutorial | 一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。 | [doc](../../deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | 2 | tutorial | Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。 | [doc](../../deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | 3 | tutorial | 一个紧凑的单 pass 景深示例。它没有先渲染深度再做后处理，而是在 marching 过程中把像素射线扩展成 cone，根据焦距改变命中半径和 alpha，从而直接得到失焦球阵。 | [doc](../../deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 800 | watercolor / 视频水彩风格化 shader | 3 | core | watercolor 是一个视频水彩风格化 shader。它先从视频估算亮度梯度，再让轮廓采样沿梯度法线扩散、颜色采样沿梯度方向扩散，最后叠加纸张纹理、颗粒和暗角。适合作为“水彩后处理”“梯度导向滤镜”“视频风格迁移近似”的学习样本。 | [doc](../../deep-generated/shaders/ltyGRV-watercolor.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | 3 | core | VCR distortion 是一个单 pass 老录像带劣化滤镜。它对视频 uv 做屏幕曲率、水平漂移、垂直跳帧、横向噪声条、雪花噪声、暗角和扫描线调制。适合作为“VHS/CRT 风格化”“视频故障”“复古监控画面”的实现参考。 | [doc](../../deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 933 | post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理 | 3 | tutorial | 一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass 对两组二维 blur 结果取 min，得到接近八边形的光斑轮廓。 在学习地图里，它是“多 pass 后处理如何构造非圆… | [doc](../../deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 590 | GLOW TUTORIAL / 极简 glow 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 95 | [doc](../../deep-generated/shaders/3s3GDn-GLOW_TUTORIAL.md) |
| 618 | One Sample Blur / 利用硬件双线性过滤做 2x2 box blur 的教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/MsdGD2-One_Sample_Blur.md) |
| 449 | dithering: Color Banding Removal / 专门展示色带消除方法的诊断 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/MslGR8-dithering_Color_Banding_Removal.md) |
| 628 | Photoshop blends / GLSL 图层混合公式库 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 95 | [doc](../../deep-generated/shaders/XdS3RW-Photoshop_blends.md) |
| 941 | oklab - optimized color mix / OKLab 感知混色优化演示 | Bloom、景深、运动模糊、色调映射与风格化后期 | 1 | tutorial | 94 | [doc](../../deep-generated/shaders/ttcyRS-oklab_-_optimized_color_mix.md) |
| 591 | Buffer pass bloom / buffer atlas 版 bloom pipeline | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/lsBfRc-Buffer_pass_bloom.md) |
| 333 | FixingPixelArt / 公共领域 CRT 像素艺术后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | reference | 93 | [doc](../../deep-generated/shaders/XsjSzR-FixingPixelArt.md) |
| 581 | Single-pass gaussian blur - fast / 单 pass 大半径高斯模糊优化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 599 | Fast edge detection / 基于 raymarch 步进历史的快速描边技术 demo | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/4s2XRd-Fast_edge_detection.md) |
| 679 | Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/MdB3Dw-Analytical_Motionblur_3D.md) |
| 832 | GM Shaders: CRT / 结构清楚的 CRT 后处理教程 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/DtscRf-GM_Shaders_CRT.md) |
| 559 | Three Pass DOF Example / 多 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 93 | [doc](../../deep-generated/shaders/MsG3Dz-Three_Pass_DOF_Example.md) |
| 427 | Motion Blur Visualization / 极简 motion blur 教学 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../../deep-generated/shaders/XdXXz4-Motion_Blur_Visualization.md) |
| 710 | Gaussian Blur / 单 pass 视频高斯模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 92 | [doc](../../deep-generated/shaders/XdfGDH-Gaussian_Blur.md) |
| 729 | Blurry Spheres / 紧凑的单 pass 景深示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/4scBW8-Blurry_Spheres.md) |
| 800 | watercolor / 视频水彩风格化 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../../deep-generated/shaders/ltyGRV-watercolor.md) |
| 820 | VCR distortion / 单 pass 老录像带劣化滤镜 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 92 | [doc](../../deep-generated/shaders/ldjGzV-VCR_distortion.md) |
| 933 | post: bokeh blur, octagon 4pass / 四 buffer 的八边形 bokeh blur 后处理 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 462 | Full Scene Radial Blur / 展示全场景径向模糊/god rays 后处理的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | tutorial | 92 | [doc](../../deep-generated/shaders/XsKGRW-Full_Scene_Radial_Blur.md) |
| 724 | Unstable Universe / 多 pass 后处理链条示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 92 | [doc](../../deep-generated/shaders/wtlfz8-Unstable_Universe.md) |
| 561 | when voxels wed pixels / 把 SDF、体素 DDA 和图像排线结合的 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 5 | core | 92 | [doc](../../deep-generated/shaders/MsKfRw-when_voxels_wed_pixels.md) |
| 147 | Analytic Motionblur 2D / 解析 2D 运动模糊示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) |
| 211 | Bokeh disc / 圆盘 bokeh 后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/4d2Xzw-Bokeh_disc.md) |
| 302 | Palette Dithering Test / C64 调色板抖动实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../../deep-generated/shaders/MtjGRd-Palette_Dithering_Test.md) |
| 638 | Camera Obsession #1 / 相机景深与衍射星芒粒子 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/MssXDn-Camera_Obsession_1.md) |
| 860 | Video Glitch / 经典视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 91 | [doc](../../deep-generated/shaders/XtK3W3-Video_Glitch.md) |
| 995 | Simpler dither godrays / 单 pass、无 buffer 的屏幕空间 god rays 示例 | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/ltsyWl-Simpler_dither_godrays.md) |
| 267 | Anisotropic Blur Image Warp / 由向量场驱动的各向异性图像模糊/扭曲 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 91 | [doc](../../deep-generated/shaders/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 899 | Pixel Art Aesthetics / 把 3D 解析几何转译成手绘像素艺术的多 pass shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 91 | [doc](../../deep-generated/shaders/tt3yR2-Pixel_Art_Aesthetics.md) |
| 218 | Lens Flare Example / 可复用的程序化镜头光斑 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | reference | 90 | [doc](../../deep-generated/shaders/4sX3Rs-Lens_Flare_Example.md) |
| 680 | Radial Blur / 经典径向模糊 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/4sfGRn-Radial_Blur.md) |
| 801 | Light rays / 非常干净的 2D light rays 函数样本 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/lljGDt-Light_rays.md) |
| 505 | [SH16B]Escape / 高速隧道逃离场景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../../deep-generated/shaders/4lcGWr-_SH16B_Escape.md) |
| 677 | tripney spears / tripney spears 是“视频亮度高度图 + 程序版画... | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | core | 90 | [doc](../../deep-generated/shaders/4ssBWS-tripney_spears.md) |
| 513 | edge glow / 视频后处理边缘发光 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/Mdf3zr-edge_glow.md) |
| 580 | Distorted TV / 电视故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 89 | [doc](../../deep-generated/shaders/ldXGW4-Distorted_TV.md) |
| 17 | The Drive Home / 雨夜驾驶镜头 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | case-study | 89 | [doc](../../deep-generated/shaders/MdfBRX-The_Drive_Home.md) |
| 44 | Hex Glitch / 复杂的六边形故障/干扰 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../../deep-generated/shaders/lfscD7-Hex_Glitch.md) |
| 381 | Bokeh blur / 解析式 bokeh blur 实验 | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | advanced | 89 | [doc](../../deep-generated/shaders/ldf3RN-Bokeh_blur.md) |
| 514 | mpeg artifacts / 视频故障后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../../deep-generated/shaders/Md2GDw-mpeg_artifacts.md) |
| 782 | Circle & Polygon Lens Flare / Circle & Polygon Lens Flare 是一个... | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/Xlc3D2-Circle_Polygon_Lens_Flare_.md) |
| 862 | liquid warp / 基于多层 domain warping 的液态抽象纹理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 88 | [doc](../../deep-generated/shaders/wtXXD2-liquid_warp.md) |
| 206 | Noise blur / 沿噪声方向场做积分模糊的 2D shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 88 | [doc](../../deep-generated/shaders/4dlGDN-Noise_blur.md) |
| 842 | The Eye / 极坐标重复盒子加时间采样模糊的 2D shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | case-study | 87 | [doc](../../deep-generated/shaders/Xd2XDm-The_Eye.md) |
| 435 | Playing around shader / 实验性 buffer 光斑/分形后处理 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 4 | case-study | 87 | [doc](../../deep-generated/shaders/NdscDf-Playing_around_shader.md) |
| 410 | Bokeh Paralax / 程序化 2D bokeh 背景 | Bloom、景深、运动模糊、色调映射与风格化后期 | 2 | core | 86 | [doc](../../deep-generated/shaders/4s2yW1-Bokeh_Paralax.md) |
| 109 | Glitch transform / 物体驱动的 glitch 变形 shader | Bloom、景深、运动模糊、色调映射与风格化后期 | 3 | core | 86 | [doc](../../deep-generated/shaders/XtyXzW-Glitch_transform.md) |
