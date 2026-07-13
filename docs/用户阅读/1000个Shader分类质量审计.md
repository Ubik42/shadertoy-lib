# 1000 个 Shader 分类质量审计

生成时间：2026-07-13T09:18:07.678Z

## 结论

当前分类已经完成全库覆盖，但下一阶段重点不是继续追数量，而是把“学习主分类”打磨成可信教材骨架。每个 shader 后续都应该能回答三件事：它主要学什么、为什么不是相邻章节、和哪些同类案例对照阅读。

- 总数：1000
- 学习分类记录：1000
- 当前命中审计疑点：488
- P1：0
- P2：296
- P3：192

## 当前最需要做的事

1. 以“学习主分类”为唯一主线，视觉分类只作为浏览辅助，技术实现只作为多选标签。
2. 先处理 P1/P2 疑点：低视觉置信度、高优先级但本地运行受限、角色/难度冲突、学习章节与视觉主体硬冲突。
3. 对超过 45 条的章节补技术簇拆分和推荐顺序，避免“全塞进 SDF/折叠/后处理/模拟”这类大桶。
4. 每次人工改分类都要补理由：为什么放这个章节、为什么不是相邻章节、适合谁先读。
5. 每批改完重建 `learning:build`、`docs:learning-route`、`classification:audit`，再看总览文档是否更清楚。

## 疑点类型统计

| 疑点 | 数量 |
|---|---:|
| low-visual-confidence | 243 |
| technique-overload | 144 |
| high-priority-runtime-risk | 74 |
| learning-visual-hard-mismatch | 53 |
| thin-manual-reason | 49 |
| tutorial-too-hard | 41 |
| review-queue-runtime-risk | 31 |

## 章节宽度

| 阶段 | 章节 | 数量 | 处理建议 |
|---|---|---:|---|
| 基础语言：坐标、形状、随机与读代码 | 坐标系统、时间驱动与调色 | 8 | 数量可控，重点看疑点样本。 |
| 基础语言：坐标、形状、随机与读代码 | 2D 形状函数、mask 与抗锯齿 | 63 | 需要按技术簇继续拆读法和代表案例。 |
| 基础语言：坐标、形状、随机与读代码 | Hash、随机、噪声与 fBM | 44 | 数量可控，重点看疑点样本。 |
| 基础语言：坐标、形状、随机与读代码 | 读 ShaderToy 工程、拆函数与调试 | 5 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 相机射线与解析几何求交 | 18 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | SDF 基元、布尔组合与 Raymarching | 91 | 需要按技术簇继续拆读法和代表案例。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 空间重复、镜像、折叠与分形距离估计 | 92 | 需要按技术簇继续拆读法和代表案例。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 高度场追踪：海面、地形与单值表面 | 5 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 体素、网格遍历与离散空间 | 28 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 法线、阴影、AO 与基础光照 | 15 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 反射、折射、Fresnel 与玻璃/水/晶体 | 41 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | PBR、BRDF、粗糙度与金属度 | 20 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 半透明、次表面散射与有机材质 | 16 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | Bloom、景深、运动模糊、色调映射与风格化后期 | 46 | 需要按技术簇继续拆读法和代表案例。 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 水体与海面 | 37 | 数量可控，重点看疑点样本。 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 地形、山谷、沙漠与自然场景 | 33 | 数量可控，重点看疑点样本。 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 云、雾、烟与体积积分 | 49 | 需要按技术簇继续拆读法和代表案例。 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 火焰、极光、闪电、等离子与能量线 | 40 | 数量可控，重点看疑点样本。 |
| 自然与能量现象：水、地形、云、火焰、宇宙 | 星空、星云、行星与宇宙尺度 | 37 | 数量可控，重点看疑点样本。 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 多 Pass 管线、反馈 Buffer 与时间累积 | 11 | 数量可控，重点看疑点样本。 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 流体、粒子、反应扩散与元胞自动机 | 60 | 需要按技术簇继续拆读法和代表案例。 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 音频、鼠标、键盘与交互控制 | 28 | 数量可控，重点看疑点样本。 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | 纹理、Cubemap、视频与外部媒体 | 17 | 数量可控，重点看疑点样本。 |
| 状态系统：多 Pass、反馈、模拟、音频与交互 | Shader 内应用、小游戏、GUI 与文字系统 | 59 | 需要按技术簇继续拆读法和代表案例。 |
| 完整作品：风格、工程组织、性能与改写 | 风格化插画、海报、笔触与非真实感渲染 | 40 | 数量可控，重点看疑点样本。 |
| 完整作品：风格、工程组织、性能与改写 | 大型场景组织、材质 ID、模块化与镜头 | 47 | 需要按技术簇继续拆读法和代表案例。 |
| 完整作品：风格、工程组织、性能与改写 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 38 | 数量可控，重点看疑点样本。 |
| 完整作品：风格、工程组织、性能与改写 | 复刻、致敬、完整 demo 与工程案例 | 12 | 数量可控，重点看疑点样本。 |

## 优先复核队列

| 序号 | Shader | 当前学习章节 | 视觉主类 | 难度/角色/优先级 | 疑点 | 文档 |
|---:|---|---|---|---|---|---|
| 714 | Veach 1997 Fig 9.4 | PBR、BRDF、粗糙度与金属度 | 宇宙与科幻/行星_卫星 | 5/教程/97 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsV3zV-Veach_1997_Fig_9.4.md) |
| 498 | Ishigami Kouko | 大型场景组织、材质 ID、模块化与镜头 | 图像后处理/水彩_素描_风格化 | 5/封顶/95 | P2:高优先级但运行能力受限；P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcV3Dt-Ishigami_Kouko.md) |
| 95 | Meta CRT | 大型场景组织、材质 ID、模块化与镜头 | 材质与物体/机械_装置_显示设备 | 5/封顶/92 | P2:人工分类理由偏薄；P2:高优先级但运行能力受限；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dlyWX-Meta_CRT.md) |
| 36 | [SH17C] Physically Based Shading | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/教程_技法图鉴 | 3/教程/100 | P2:人工分类理由偏薄；P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 658 | Volumetric Raymarching Sample | 云、雾、烟与体积积分 | 抽象与图案/噪声纹理 | 4/教程/94 | P2:视觉主分类低置信度；P2:教程角色与难度冲突；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsScDG-Volumetric_Raymarching_Sample.md) |
| 477 | Path Tracer MIS (progressive) | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/教程_技法图鉴 | 5/参考/96 | P2:仍在质量队列中；P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 624 | Castaway | 水体与海面 | UI_游戏_教学/小游戏 | 5/参考/95 | P2:高优先级但运行能力受限；P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wt3XDj-Castaway.md) |
| 700 | Pseudo Realtime Path Tracing | PBR、BRDF、粗糙度与金属度 | 抽象与图案/平铺_Truchet_Voronoi | 5/参考/94 | P2:视觉主分类低置信度；P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 296 | Copper / Flesh | 纹理、Cubemap、视频与外部媒体 | 抽象与图案/噪声纹理 | 5/进阶/92 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WljSWz-Copper_Flesh.md) |
| 807 | Equi-Angular Sampling | 云、雾、烟与体积积分 | UI_游戏_教学/教程_技法图鉴 | 4/教程/96 | P2:教程角色与难度冲突；P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xdf3zB-Equi-Angular_Sampling.md) |
| 912 | Volumetric cloud | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 4/教程/96 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGRf-Volumetric_cloud.md) |
| 458 | SmoothLife(L) | 流体、粒子、反应扩散与元胞自动机 | 生物与角色/细胞_血管_有机结构 | 4/教程/95 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtdSDn-SmoothLife_L_.md) |
| 877 | Wax (fake subsurface) | 半透明、次表面散射与有机材质 | 材质与物体/蜡质_皮肤_次表面散射 | 4/教程/94 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXRj-Wax_fake_subsurface_.md) |
| 794 | Direct Light using MIS | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/教程_技法图鉴 | 5/教程/98 | P2:教程角色与难度冲突；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSXWt-Direct_Light_using_MIS.md) |
| 359 | Super Shader GUI 98 | Shader 内应用、小游戏、GUI 与文字系统 | 图像后处理/像素_ASCII_低保真 | 5/参考/96 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2cR1-Super_Shader_GUI_98.md) |
| 923 | Towers of Life | 流体、粒子、反应扩散与元胞自动机 | UI_游戏_教学/小游戏 | 5/教程/96 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXfRH-Towers_of_Life.md) |
| 155 | Ladybug | 大型场景组织、材质 ID、模块化与镜头 | 图像后处理/模糊_景深_散景 | 5/封顶/94 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tByz3-Ladybug.md) |
| 198 | Screen Space Horizon GI | 法线、阴影、AO 与基础光照 | 抽象与图案/几何阵列 | 5/参考/94 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dsGBzW-Screen_Space_Horizon_GI.md) |
| 220 | Radiance Cascades 3D | 法线、阴影、AO 与基础光照 | 抽象与图案/几何阵列 | 5/参考/94 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/X3XfRM-Radiance_Cascades_3D.md) |
| 253 | Mouse-Paint Eroded Mountains | 地形、山谷、沙漠与自然场景 | 图像后处理/水彩_素描_风格化 | 5/进阶/94 | P2:高优先级但运行能力受限；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 417 | Techno Song (sound) | 音频、鼠标、键盘与交互控制 | UI_游戏_教学/图标_界面 | 5/参考/94 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sls3WM-Techno_Song_sound_.md) |
| 526 | Terminator | 复刻、致敬、完整 demo 与工程案例 | 图像后处理/CRT_VHS_故障艺术 | 5/参考/93 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSXzG-Terminator.md) |
| 484 | tardigrade | SDF 基元、布尔组合与 Raymarching | 图像后处理/模糊_景深_散景 | 5/参考/92 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldcyW4-tardigrade.md) |
| 678 | Piano | 大型场景组织、材质 ID、模块化与镜头 | 抽象与图案/几何阵列 | 5/参考/91 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldl3zN-Piano.md) |
| 949 | My First Shader Sound | 音频、鼠标、键盘与交互控制 | 抽象与图案/平铺_Truchet_Voronoi | 4/教程/96 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtGSWc-My_First_Shader_Sound.md) |
| 426 | GLSL smallpt | 法线、阴影、AO 与基础光照 | 自然与环境/水体/焦散_水光 | 4/教程/95 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGDB-GLSL_smallpt.md) |
| 756 | Quadratic Bezier - distance | SDF 基元、布尔组合与 Raymarching | 抽象与图案/噪声纹理 | 4/教程/95 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 428 | Analytic Normals 3D | Hash、随机、噪声与 fBM | 图像后处理/像素_ASCII_低保真 | 4/教程/94 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XttSz2-Analytic_Normals_3D.md) |
| 633 | Single Scattering | 云、雾、烟与体积积分 | 材质与物体/金属_PBR 材质 | 4/教程/94 | P2:教程角色与难度冲突；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltj3zW-Single_Scattering.md) |
| 536 | Sphere - antialias | 相机射线与解析几何求交 | 图像后处理/像素_ASCII_低保真 | 4/教程/93 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsSSWV-Sphere_-_antialias.md) |
| 559 | Three Pass DOF Example | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/模糊_景深_散景 | 4/教程/93 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsG3Dz-Three_Pass_DOF_Example.md) |
| 462 | Full Scene Radial Blur | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/模糊_景深_散景 | 4/教程/92 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsKGRW-Full_Scene_Radial_Blur.md) |
| 490 | Metaballs - Quintic | SDF 基元、布尔组合与 Raymarching | 图像后处理/模糊_景深_散景 | 4/教程/92 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld2GRz-Metaballs_-_Quintic.md) |
| 550 | Fake glints | PBR、BRDF、粗糙度与金属度 | 抽象与图案/几何阵列 | 4/核心/92 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md2Xzm-Fake_glints.md) |
| 576 | Tilings | 空间重复、镜像、折叠与分形距离估计 | 抽象与图案/平铺_Truchet_Voronoi | 4/教程/92 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sf3zX-Tilings.md) |
| 219 | Storm | 云、雾、烟与体积积分 | 抽象与图案/几何阵列 | 4/核心/91 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd23zh-Storm.md) |
| 267 | Anisotropic Blur Image Warp | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/模糊_景深_散景 | 4/进阶/91 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 42 | Cloud Ten | 云、雾、烟与体积积分 | 图像后处理/水彩_素描_风格化 | 4/核心/90 | P2:人工分类理由偏薄；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtS3DD-Cloud_Ten.md) |
| 362 | Rolling hills | 地形、山谷、沙漠与自然场景 | 图像后处理/模糊_景深_散景 | 4/核心/90 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsf3zX-Rolling_hills.md) |
| 783 | GCLH [Commented] | SDF 基元、布尔组合与 Raymarching | 抽象与图案/平铺_Truchet_Voronoi | 4/教程/90 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mt33W2-GCLH_Commented_.md) |
| 167 | Rainier mood | 水体与海面 | 图像后处理/模糊_景深_散景 | 3/核心/91 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfyzl-Rainier_mood.md) |
| 22 | Hash without Sine | Hash、随机、噪声与 fBM | 抽象与图案/噪声纹理 | 2/参考/97 | P2:视觉主分类低置信度；P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4djSRW-Hash_without_Sine.md) |
| 618 | One Sample Blur | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/模糊_景深_散景 | 2/教程/95 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsdGD2-One_Sample_Blur.md) |
| 56 | Tileable Water Caustic | 水体与海面 | 抽象与图案/平铺_Truchet_Voronoi | 2/核心/91 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdlXz8-Tileable_Water_Caustic.md) |
| 597 | Ascii Art | Shader 内应用、小游戏、GUI 与文字系统 | 图像后处理/像素_ASCII_低保真 | 2/教程/90 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lssGDj-Ascii_Art.md) |
| 838 | Input - Keyboard | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/图标_界面 | 1/教程/92 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXGzf-Input_-_Keyboard.md) |
| 770 | VOLUMETRIC CLOUD | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 5/教程/97 | P3:视觉主分类低置信度；P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sffzj-VOLUMETRIC_CLOUD.md) |
| 33 | spilled | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/液体_黏液_凝胶 | 4/进阶/86 | P3:人工分类理由偏薄；P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsGSRd-spilled.md) |
| 925 | [SH18] Humanity | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/行星_卫星 | 5/封顶/98 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XttcWn-_SH18_Humanity.md) |
| 940 | Isosurface with SSS | 体素、网格遍历与离散空间 | 材质与物体/蜡质_皮肤_次表面散射 | 5/参考/98 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdjfDG-Isosurface_with_SSS.md) |
| 997 | Path Tracing (Disney BRDF) | PBR、BRDF、粗糙度与金属度 | 材质与物体/金属_PBR 材质 | 5/参考/98 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 515 | Spectral Path Tracer Test | PBR、BRDF、粗糙度与金属度 | 材质与物体/玻璃_水晶_宝石 | 5/参考/97 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 656 | Path Tracing (Disney BSDF) | PBR、BRDF、粗糙度与金属度 | 材质与物体/建筑_城市_室内 | 5/参考/97 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 837 | Voxel Cone Tracing | 体素、网格遍历与离散空间 | 材质与物体/建筑_城市_室内 | 5/参考/97 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdlyWs-Voxel_Cone_Tracing.md) |
| 917 | 3D Water Box | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/液体_黏液_凝胶 | 5/参考/97 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dscfRf-3D_Water_Box.md) |
| 144 | Quake / Introduction | 复刻、致敬、完整 demo 与工程案例 | UI_游戏_教学/小游戏 | 5/封顶/96 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKfWd-Quake_Introduction.md) |
| 240 | Kerr Newman Black Hole | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/星空_星系 | 5/封顶/96 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 421 | Radiance Cascades | 多 Pass 管线、反馈 Buffer 与时间累积 | 图像后处理/水彩_素描_风格化 | 5/参考/96 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtlBzX-Radiance_Cascades.md) |
| 595 | Elephant | 大型场景组织、材质 ID、模块化与镜头 | 生物与角色/动物_怪物 | 5/封顶/96 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dKGWm-Elephant.md) |
| 621 | Anisotropic surface reconstruct | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/液体_黏液_凝胶 | 5/参考/96 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csdfD2-Anisotropic_surface_reconstruct.md) |
| 811 | Space Glider 2020 VR | 大型场景组织、材质 ID、模块化与镜头 | 自然与环境/天空与大气/大气散射 | 5/封顶/96 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdGfDG-Space_Glider_2020_VR.md) |
| 855 | The Chaos Factory | 流体、粒子、反应扩散与元胞自动机 | UI_游戏_教学/图标_界面 | 5/参考/96 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XfdyRX-The_Chaos_Factory.md) |
| 168 | [SH16C] Voxel Game | Shader 内应用、小游戏、GUI 与文字系统 | 宇宙与科幻/行星_卫星 | 5/封顶/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | 5/封顶/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcGWS-Shader_Rally.md) |
| 326 | Sunset Drive Unlimited | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | 5/封顶/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3lKyDR-Marble_Marcher_SE.md) |
| 532 | STARRY NIGHT | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 5/参考/95 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dlfWs-STARRY_NIGHT.md) |
| 623 | Moana Water Shader | 水体与海面 | 材质与物体/液体_黏液_凝胶 | 5/参考/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlsyzH-Moana_Water_Shader.md) |
| 717 | Volumetric 3D fluid | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlG3RW-Volumetric_3D_fluid.md) |
| 814 | Orbital Flights | 星空、星云、行星与宇宙尺度 | 自然与环境/天空与大气/大气散射 | 5/参考/95 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lVGRy-Orbital_Flights.md) |
| 250 | Path traced GI | 法线、阴影、AO 与基础光照 | 抽象与图案/分形 | 5/参考/94 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt3XRX-Path_traced_GI.md) |
| 277 | OCEAN ELEMENTAL | 水体与海面 | 材质与物体/液体_黏液_凝胶 | 5/封顶/94 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NdS3zK-OCEAN_ELEMENTAL.md) |
| 348 | Emergence of life | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | 5/进阶/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt2BR1-Emergence_of_life.md) |
| 404 | LEGO Denoising | 多 Pass 管线、反馈 Buffer 与时间累积 | 材质与物体/建筑_城市_室内 | 5/封顶/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msG3zG-LEGO_Denoising.md) |
| 447 | Crossy Penguin [MIGJRV] | Shader 内应用、小游戏、GUI 与文字系统 | 自然与环境/地形/雪地_冰面 | 5/封顶/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 518 | Fractal Explorer Multi-res. | 多 Pass 管线、反馈 Buffer 与时间累积 | 抽象与图案/分形 | 5/参考/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 538 | LIGHTNING | 火焰、极光、闪电、等离子与能量线 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/94 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WscyWB-LIGHTNING.md) |
| 548 | Satin Flow | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/布料_织物_软体 | 5/参考/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mstczn-Satin_Flow.md) |
| 627 | Realistic Eye | 半透明、次表面散射与有机材质 | UI_游戏_教学/小游戏 | 5/参考/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGWj-Realistic_Eye.md) |
| 687 | Advanced Terrain Erosion Filter | 地形、山谷、沙漠与自然场景 | 自然与环境/地形/山脉_峡谷 | 5/参考/94 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 766 | The Sanctuary | 音频、鼠标、键盘与交互控制 | 材质与物体/建筑_城市_室内 | 5/参考/94 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ddfWX-The_Sanctuary.md) |
| 781 | Fractal Cave | PBR、BRDF、粗糙度与金属度 | 自然与环境/地形/山脉_峡谷 | 5/参考/94 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xtt3Wn-Fractal_Cave.md) |
| 256 | Turn n' Burn | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/能量场_激光_等离子 | 5/封顶/93 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlscWX-Turn_n_Burn.md) |
| 319 | pixelScreen | 音频、鼠标、键盘与交互控制 | 材质与物体/机械_装置_显示设备 | 5/进阶/93 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdG3Wc-pixelScreen.md) |
| 456 | Fractal Explorer DOF | Shader 内应用、小游戏、GUI 与文字系统 | 抽象与图案/分形 | 5/参考/93 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdyGRW-Fractal_Explorer_DOF.md) |
| 128 | Orbital Megastructure | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/行星_卫星 | 5/封顶/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WlKXzm-Orbital_Megastructure.md) |
| 130 | STELLAR CLOUDS | 云、雾、烟与体积积分 | 宇宙与科幻/星云 | 5/进阶/92 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtdSz7-STELLAR_CLOUDS.md) |
| 269 | Bidirectional Laser Tracer | 反射、折射、Fresnel 与玻璃/水/晶体 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 272 | Frozen Barrens | 地形、山谷、沙漠与自然场景 | 材质与物体/玻璃_水晶_宝石 | 5/封顶/92 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XltGRX-Frozen_Barrens.md) |
| 604 | Fidget Cube | 纹理、Cubemap、视频与外部媒体 | 抽象与图案/几何阵列 | 5/参考/92 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/M3sXDS-Fidget_Cube.md) |
| 713 | Fractal Explorer | 空间重复、镜像、折叠与分形距离估计 | 抽象与图案/分形 | 5/参考/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3GW2-Fractal_Explorer.md) |
| 59 | Gargantua With HDR Bloom | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/黑洞_引力 | 5/封顶/91 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 125 | Wythoff explorer | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/交互演示 | 5/参考/91 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md3yRB-Wythoff_explorer.md) |
| 157 | Hybrid SDF-Voxel Traversal | 体素、网格遍历与离散空间 | 自然与环境/地形/山脉_峡谷 | 5/进阶/91 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 29 | Selfie Girl | 大型场景组织、材质 ID、模块化与镜头 | 自然与环境/地形/雪地_冰面 | 5/封顶/90 | P2:人工分类理由偏薄；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsSBzh-Selfie_Girl.md) |
| 963 | Reflect Refract TIR Fresnel RayT | 反射、折射、Fresnel 与玻璃/水/晶体 | 材质与物体/玻璃_水晶_宝石 | 4/教程/96 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 707 | Real time PBR Volumetric Clouds | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 4/教程/95 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 922 | Terrian | 地形、山谷、沙漠与自然场景 | 材质与物体/玻璃_水晶_宝石 | 4/核心/94 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd3fR7-Terrian.md) |
| 928 | Cell | 音频、鼠标、键盘与交互控制 | 材质与物体/蜡质_皮肤_次表面散射 | 4/核心/94 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xdl3R4-Cell.md) |
| 945 | Drippy Room | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/建筑_城市_室内 | 4/教程/94 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MstGWX-Drippy_Room.md) |
| 964 | Viscous Fingering vs Dual Vortex | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | 4/教程/94 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |
| 202 | Viscous Fingering | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | 4/核心/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xst3Dj-Viscous_Fingering.md) |
| 958 | Dynamical Flame | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | 4/核心/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lld3z8-Dynamical_Flame.md) |
| 996 | Inercia Royaliptic | 音频、鼠标、键盘与交互控制 | 自然与环境/水体/河流_湖泊 | 4/核心/92 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/md2GDD-Inercia_Royaliptic.md) |
| 422 | Subsurface lattice | 半透明、次表面散射与有机材质 | 材质与物体/蜡质_皮肤_次表面散射 | 4/核心/91 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wljSz1-Subsurface_lattice.md) |
| 931 | Aurora Explorer [re] | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/交互演示 | 4/进阶/91 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dtSzX-Aurora_Explorer_re_.md) |
| 983 | anime water splash FX | 水体与海面 | 自然与环境/水体/海面_海浪 | 4/核心/91 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wldcW2-anime_water_splash_FX.md) |
| 193 | Traced Tunnel | 反射、折射、Fresnel 与玻璃/水/晶体 | 图像后处理/模糊_景深_散景 | 4/进阶/90 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdjfDR-Traced_Tunnel.md) |
| 222 | Robin | SDF 基元、布尔组合与 Raymarching | UI_游戏_教学/图标_界面 | 4/核心/90 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tl3RM-Robin_.md) |
| 312 | Neptune Racing | 地形、山谷、沙漠与自然场景 | 宇宙与科幻/行星_卫星 | 4/核心/90 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtX3Rr-Neptune_Racing.md) |
| 505 | [SH16B]Escape | Bloom、景深、运动模糊、色调映射与风格化后期 | 材质与物体/建筑_城市_室内 | 4/核心/90 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lcGWr-_SH16B_Escape.md) |
| 874 | Curved Surface Reflection | 相机射线与解析几何求交 | UI_游戏_教学/图标_界面 | 4/核心/90 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msjXDR-Curved_Surface_Reflection.md) |
| 116 | iResolution, iMouse, iDate, etc | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/字体_文字 | 3/参考/92 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llySRh-iResolution_iMouse_iDate_etc.md) |
| 712 | Repelling | 相机射线与解析几何求交 | 抽象与图案/噪声纹理 | 3/核心/91 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdjXWK-Repelling.md) |
| 245 | textured ellipsoids | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 3/教程/90 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfXW8-textured_ellipsoids.md) |
| 852 | Glow City | 大型场景组织、材质 ID、模块化与镜头 | 图像后处理/Bloom_Glow | 3/核心/89 | P3:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlsyWB-Glow_City.md) |
| 513 | edge glow | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/Bloom_Glow | 2/教程/89 | P3:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdf3zr-edge_glow.md) |
| 514 | mpeg artifacts | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/CRT_VHS_故障艺术 | 2/核心/88 | P3:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md2GDw-mpeg_artifacts.md) |
| 556 | [SH16C] Doom | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/97 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lldGDr-_SH16C_Doom.md) |
| 6 | Rainforest | 大型场景组织、材质 ID、模块化与镜头 | 自然与环境/地形/山脉_峡谷 | 5/封顶/96 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ttSWf-Rainforest.md) |
| 423 | Light Propagation Volume | 多 Pass 管线、反馈 Buffer 与时间累积 | 自然与环境/天空与大气/雾_烟霾 | 5/参考/96 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdtSRn-Light_Propagation_Volume.md) |
| 602 | Synthwave song (sound) | 音频、鼠标、键盘与交互控制 | 材质与物体/机械_装置_显示设备 | 5/参考/96 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NddSzl-Synthwave_song_sound_.md) |
| 662 | Production Sky Rendering | 云、雾、烟与体积积分 | 自然与环境/天空与大气/大气散射 | 5/参考/96 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/slSXRW-Production_Sky_Rendering.md) |
| 743 | Triangulated Heightfield Trick 2 | 高度场追踪：海面、地形与单值表面 | 生物与角色/细胞_血管_有机结构 | 5/教程/96 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 776 | Commodore 64 | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/教程_技法图鉴 | 5/参考/96 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs3XW4-Commodore_64.md) |
| 799 | Analytic Direct Lighting | 法线、阴影、AO 与基础光照 | 材质与物体/建筑_城市_室内 | 5/教程/96 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dlcXR4-Analytic_Direct_Lighting.md) |
| 846 | Mandelbulb - derivative | 空间重复、镜像、折叠与分形距离估计 | 抽象与图案/分形 | 5/参考/96 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltfSWn-Mandelbulb_-_derivative.md) |
| 871 | Non-Euclidean world | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/96 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsXcWn-Non-Euclidean_world.md) |
| 942 | Reservoir sampling | 多 Pass 管线、反馈 Buffer 与时间累积 | 图像后处理/像素_ASCII_低保真 | 5/参考/96 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/stVfWc-Reservoir_sampling.md) |
| 215 | Multistep Fluid Simulation | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/发光抽象_霓虹 | 5/进阶/95 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSczK-Multistep_Fluid_Simulation.md) |
| 255 | [SH17B] Pixel Shader Dungeon | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/95 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 313 | Image Based PBR Material | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/小游戏 | 5/参考/95 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3SRr-Image_Based_PBR_Material.md) |
| 398 | [SH16C] Contra | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | 5/封顶/95 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XltGDr-_SH16C_Contra.md) |
| 760 | Music - Always With Me | 音频、鼠标、键盘与交互控制 | 图像后处理/水彩_素描_风格化 | 5/参考/95 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/t3cfWf-Music_-_Always_With_Me.md) |
| 773 | grass field with blades | 地形、山谷、沙漠与自然场景 | 生物与角色/细胞_血管_有机结构 | 5/参考/95 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dd2cWh-grass_field_with_blades.md) |
| 137 | Pacman Game | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/94 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/94 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsByWV-Voxel_game_Evolution.md) |
| 174 | Old watch (IBL) | PBR、BRDF、粗糙度与金属度 | 图像后处理/水彩_素描_风格化 | 5/封顶/94 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lscBW4-Old_watch_IBL_.md) |
| 347 | physics engine | 流体、粒子、反应扩散与元胞自动机 | 图像后处理/像素_ASCII_低保真 | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXBD8-physics_engine.md) |
| 436 | Green Field Diorama | 大型场景组织、材质 ID、模块化与镜头 | 自然与环境/植被/草地 | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7dSGW1-Green_Field_Diorama.md) |
| 454 | Liquid in glass | 反射、折射、Fresnel 与玻璃/水/晶体 | 材质与物体/液体_黏液_凝胶 | 5/参考/94 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tfcRS-Liquid_in_glass.md) |
| 564 | Alexander horned sphere zoom | 空间重复、镜像、折叠与分形距离估计 | 图像后处理/模糊_景深_散景 | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 | 空间重复、镜像、折叠与分形距离估计 | 抽象与图案/分形 | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tsyzl-Julia_-_Quaternion_3.md) |
| 643 | GLSL Auto Tetris | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | 5/封顶/94 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dlSzs-GLSL_Auto_Tetris.md) |
| 665 | On the salt lake | 大型场景组织、材质 ID、模块化与镜头 | 图像后处理/水彩_素描_风格化 | 5/参考/94 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fsXcR8-On_the_salt_lake.md) |
| 708 | Mike | SDF 基元、布尔组合与 Raymarching | 抽象与图案/几何阵列 | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXGWr-Mike.md) |
| 723 | Procedural Swords | Shader 内应用、小游戏、GUI 与文字系统 | 抽象与图案/平铺_Truchet_Voronoi | 5/参考/94 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/slBXWc-Procedural_Swords.md) |
| 55 | Volcanic | 地形、山谷、沙漠与自然场景 | 宇宙与科幻/能量场_激光_等离子 | 5/封顶/93 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsX3RB-Volcanic.md) |
| 321 | Fast Thin-Film Interference | 反射、折射、Fresnel 与玻璃/水/晶体 | 抽象与图案/几何阵列 | 5/进阶/93 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3SDl-Fast_Thin-Film_Interference.md) |
| 459 | Shuffle box | 反射、折射、Fresnel 与玻璃/水/晶体 | 抽象与图案/几何阵列 | 5/进阶/93 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7t3SW8-Shuffle_box.md) |
| 15 | Snail | 半透明、次表面散射与有机材质 | 材质与物体/蜡质_皮肤_次表面散射 | 5/封顶/92 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3Gz2-Snail.md) |
| 60 | Chimera's Breath | 流体、粒子、反应扩散与元胞自动机 | 自然与环境/天空与大气/雾_烟霾 | 5/进阶/92 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tGfDW-Chimera_s_Breath.md) |
| 201 | Clickable Starfield | Shader 内应用、小游戏、GUI 与文字系统 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/92 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcSDr-Clickable_Starfield.md) |
| 451 | DULL SKULL - Prometheus | SDF 基元、布尔组合与 Raymarching | 生物与角色/骨骼_动作_程序角色 | 5/参考/92 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 463 | Lover | 流体、粒子、反应扩散与元胞自动机 | 图像后处理/像素_ASCII_低保真 | 5/进阶/92 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fsjyR3-Lover.md) |
| 467 | Kelp Forest | 水体与海面 | 材质与物体/蜡质_皮肤_次表面散射 | 5/参考/92 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llcSz8-Kelp_Forest.md) |
| 480 | Abandoned base | 音频、鼠标、键盘与交互控制 | 材质与物体/建筑_城市_室内 | 5/参考/92 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsSSRW-Abandoned_base.md) |
| 742 | Lava blaster | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | 5/参考/92 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdtXzs-Lava_blaster.md) |
| 19 | Tribute - Journey! | 大型场景组织、材质 ID、模块化与镜头 | UI_游戏_教学/小游戏 | 5/封顶/91 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldlcRf-Tribute_-_Journey_.md) |
| 331 | Lightsaber Duel | 火焰、极光、闪电、等离子与能量线 | 宇宙与科幻/能量场_激光_等离子 | 5/封顶/91 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsVXRh-Lightsaber_Duel.md) |
| 379 | Crowdy waves 2 | 流体、粒子、反应扩散与元胞自动机 | 自然与环境/水体/海面_海浪 | 5/进阶/91 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3ty3Dy-Crowdy_waves_2.md) |
| 549 | Puffy | SDF 基元、布尔组合与 Raymarching | 抽象与图案/分形 | 5/核心/91 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltdyDl-Puffy.md) |
| 869 | [4k] The vanishing of Ashlar | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 图像后处理/Bloom_Glow | 5/参考/91 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 370 | Insect | SDF 基元、布尔组合与 Raymarching | 生物与角色/动物_怪物 | 5/进阶/90 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mss3zM-Insect.md) |
| 675 | FFT Fluid | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/噪声纹理 | 5/参考/90 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdBGWG-FFT_Fluid.md) |
| 123 | oilArt | 音频、鼠标、键盘与交互控制 | 图像后处理/水彩_素描_风格化 | 5/进阶/86 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKGDW-oilArt.md) |
| 640 | Path tracing cornellbox with MIS | PBR、BRDF、粗糙度与金属度 | 材质与物体/建筑_城市_室内 | 4/教程/96 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 644 | Atmospheric scattering explained | 云、雾、烟与体积积分 | 自然与环境/天空与大气/大气散射 | 4/教程/96 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlBXWK-Atmospheric_scattering_explained.md) |
| 829 | Simple path tracer | PBR、BRDF、粗糙度与金属度 | 材质与物体/建筑_城市_室内 | 4/教程/96 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tl3z4-Simple_path_tracer.md) |
| 683 | Jump Flooding | 多 Pass 管线、反馈 Buffer 与时间累积 | 生物与角色/动物_怪物 | 4/教程/95 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4syGWK-Jump_Flooding.md) |
| 737 | Triangulated Heightfield Trick | 高度场追踪：海面、地形与单值表面 | 自然与环境/地形/山脉_峡谷 | 4/教程/95 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 894 | 2D SDF Quadtree Prisms | 体素、网格遍历与离散空间 | 生物与角色/细胞_血管_有机结构 | 4/教程/95 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 895 | Rough Seas Porthole | 水体与海面 | 材质与物体/金属_PBR 材质 | 4/参考/95 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtBGWW-Rough_Seas_Porthole.md) |
| 121 | Atmospheric Scattering Sample | 云、雾、烟与体积积分 | 自然与环境/天空与大气/大气散射 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXDr-Atmospheric_Scattering_Sample.md) |
| 310 | Basic Montecarlo | 法线、阴影、AO 与基础光照 | UI_游戏_教学/教程_技法图鉴 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsdGzl-Basic_Montecarlo.md) |
| 396 | Atmosphere system test | 云、雾、烟与体积积分 | 自然与环境/天空与大气/大气散射 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtBXDz-Atmosphere_system_test.md) |
| 812 | Volumetric Overcast Clouds | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 834 | UV Mapping Truchet Tiles | SDF 基元、布尔组合与 Raymarching | 材质与物体/布料_织物_软体 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 859 | Eroded Terrain Noise | 地形、山谷、沙漠与自然场景 | 自然与环境/地形/山脉_峡谷 | 4/教程/94 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtGcWh-Eroded_Terrain_Noise.md) |
| 18 | Elevated | 地形、山谷、沙漠与自然场景 | 自然与环境/地形/山脉_峡谷 | 4/核心/93 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdX3Rr-Elevated.md) |

## 执行规则

- P1/P2 疑点优先读深读文档和源码摘要，再决定是否改 `learning-overrides.json`。
- 如果是视觉分类错，改 `scripts/build-taxonomy.ts` 的强信号/负面规则，重建 `taxonomy:build`。
- 如果是学习主分类错，改 `curation/02-知识系统/learning-overrides.json`，重建 `learning:build`。
- 如果只是章节太宽，不一定改主分类，优先在深度教学手册和技术簇里补“同类合并阅读”。
- 如果高优先级样本本地不可完整预览，教学文档要写明能学源码结构还是能直接交互运行。

