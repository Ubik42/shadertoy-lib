# 1000 个 Shader 分类质量审计

生成时间：2026-07-13T11:53:58.071Z

## 结论

当前分类已经完成全库覆盖，但下一阶段重点不是继续追数量，而是把“学习主分类”打磨成可信教材骨架。每个 shader 后续都应该能回答三件事：它主要学什么、为什么不是相邻章节、和哪些同类案例对照阅读。

- 总数：1000
- 学习分类记录：1000
- 当前命中审计疑点：0
- 高优先级运行边界：74（单独列出，不计入分类疑点）
- P1：0
- P2：0
- P3：0

## 当前最需要做的事

1. 以“学习主分类”为唯一主线，视觉分类只作为浏览辅助，技术实现只作为多选标签。
2. 先处理 P1/P2 疑点：低视觉置信度、角色/难度冲突、学习章节与视觉主体硬冲突。
3. 对超过 45 条的章节补技术簇拆分和推荐顺序，避免“全塞进 SDF/折叠/后处理/模拟”这类大桶。
4. 每次人工改分类都要补理由：为什么放这个章节、为什么不是相邻章节、适合谁先读。
5. 每批改完重建 `learning:build`、`docs:learning-route`、`classification:audit`，再看总览文档是否更清楚。

## 疑点类型统计

| 疑点 | 数量 |
|---|---:|
| 无 | 0 |

## 高优先级运行边界（不计入分类疑点）

这些条目学习价值很高，但本地查看器只能视觉预览、需要交互、需要音频/volume/cubemap 或存在其他运行边界；它们不代表学习分类错误。

| 序号 | Shader | 运行能力 | 当前学习章节 | 视觉主类 | 文档 |
|---:|---|---|---|---|---|
| 36 | [SH17C] Physically Based Shading | visual-only | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 91 | [SH17C] Raymarching tutorial | visual-only | 读 ShaderToy 工程、拆函数与调试 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 925 | [SH18] Humanity | visual-only | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/行星_卫星 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XttcWn-_SH18_Humanity.md) |
| 940 | Isosurface with SSS | visual-only | 体素、网格遍历与离散空间 | 材质与物体/蜡质_皮肤_次表面散射 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdjfDG-Isosurface_with_SSS.md) |
| 997 | Path Tracing (Disney BRDF) | visual-only | PBR、BRDF、粗糙度与金属度 | 材质与物体/金属_PBR 材质 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cll3R4-Path_Tracing_Disney_BRDF_.md) |
| 515 | Spectral Path Tracer Test | visual-only | PBR、BRDF、粗糙度与金属度 | 材质与物体/玻璃_水晶_宝石 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 556 | [SH16C] Doom | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lldGDr-_SH16C_Doom.md) |
| 656 | Path Tracing (Disney BSDF) | visual-only | PBR、BRDF、粗糙度与金属度 | 材质与物体/建筑_城市_室内 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 714 | Veach 1997 Fig 9.4 | visual-only | PBR、BRDF、粗糙度与金属度 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsV3zV-Veach_1997_Fig_9.4.md) |
| 837 | Voxel Cone Tracing | visual-only | 体素、网格遍历与离散空间 | 材质与物体/建筑_城市_室内 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdlyWs-Voxel_Cone_Tracing.md) |
| 917 | 3D Water Box | visual-only | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/液体_黏液_凝胶 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dscfRf-3D_Water_Box.md) |
| 144 | Quake / Introduction | visual-only | 复刻、致敬、完整 demo 与工程案例 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKfWd-Quake_Introduction.md) |
| 240 | Kerr Newman Black Hole | visual-only | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/黑洞_引力 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 359 | Super Shader GUI 98 | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/图标_界面 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2cR1-Super_Shader_GUI_98.md) |
| 421 | Radiance Cascades | visual-only | 多 Pass 管线、反馈 Buffer 与时间累积 | 图像后处理/水彩_素描_风格化 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtlBzX-Radiance_Cascades.md) |
| 621 | Anisotropic surface reconstruct | visual-only | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/液体_黏液_凝胶 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csdfD2-Anisotropic_surface_reconstruct.md) |
| 776 | Commodore 64 | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs3XW4-Commodore_64.md) |
| 811 | Space Glider 2020 VR | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 自然与环境/天空与大气/大气散射 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdGfDG-Space_Glider_2020_VR.md) |
| 871 | Non-Euclidean world | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsXcWn-Non-Euclidean_world.md) |
| 912 | Volumetric cloud | visual-only | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGRf-Volumetric_cloud.md) |
| 923 | Towers of Life | visual-only | 流体、粒子、反应扩散与元胞自动机 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXfRH-Towers_of_Life.md) |
| 168 | [SH16C] Voxel Game | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 宇宙与科幻/行星_卫星 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtcGDH-_SH16C_Voxel_Game.md) |
| 213 | Shader Rally | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcGWS-Shader_Rally.md) |
| 255 | [SH17B] Pixel Shader Dungeon | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 326 | Sunset Drive Unlimited | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtS3W3-Sunset_Drive_Unlimited.md) |
| 378 | Marble Marcher: SE | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 材质与物体/机械_装置_显示设备 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XltGDr-_SH16C_Contra.md) |
| 458 | SmoothLife(L) | visual-only | 流体、粒子、反应扩散与元胞自动机 | 生物与角色/细胞_血管_有机结构 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtdSDn-SmoothLife_L_.md) |
| 498 | Ishigami Kouko | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 生物与角色/人物_人脸 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcV3Dt-Ishigami_Kouko.md) |
| 623 | Moana Water Shader | visual-only | 水体与海面 | 材质与物体/液体_黏液_凝胶 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway | visual-only | 水体与海面 | 自然与环境/水体/海面_海浪 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wt3XDj-Castaway.md) |
| 717 | Volumetric 3D fluid | visual-only | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlG3RW-Volumetric_3D_fluid.md) |
| 814 | Orbital Flights | visual-only | 星空、星云、行星与宇宙尺度 | 自然与环境/天空与大气/大气散射 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lVGRy-Orbital_Flights.md) |
| 137 | Pacman Game | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsByWV-Voxel_game_Evolution.md) |
| 198 | Screen Space Horizon GI | visual-only | 法线、阴影、AO 与基础光照 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dsGBzW-Screen_Space_Horizon_GI.md) |
| 253 | Mouse-Paint Eroded Mountains | visual-only | 地形、山谷、沙漠与自然场景 | 自然与环境/地形/山脉_峡谷 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 348 | Emergence of life | visual-only | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt2BR1-Emergence_of_life.md) |
| 404 | LEGO Denoising | visual-only | 多 Pass 管线、反馈 Buffer 与时间累积 | 材质与物体/建筑_城市_室内 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msG3zG-LEGO_Denoising.md) |
| 447 | Crossy Penguin [MIGJRV] | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 自然与环境/地形/雪地_冰面 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 454 | Liquid in glass | visual-only | 反射、折射、Fresnel 与玻璃/水/晶体 | 材质与物体/液体_黏液_凝胶 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tfcRS-Liquid_in_glass.md) |
| 518 | Fractal Explorer Multi-res. | visual-only | 多 Pass 管线、反馈 Buffer 与时间累积 | 抽象与图案/分形 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 548 | Satin Flow | visual-only | 流体、粒子、反应扩散与元胞自动机 | 材质与物体/布料_织物_软体 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mstczn-Satin_Flow.md) |
| 627 | Realistic Eye | visual-only | 半透明、次表面散射与有机材质 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGWj-Realistic_Eye.md) |
| 643 | GLSL Auto Tetris | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dlSzs-GLSL_Auto_Tetris.md) |
| 687 | Advanced Terrain Erosion Filter | visual-only | 地形、山谷、沙漠与自然场景 | 自然与环境/地形/山脉_峡谷 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 877 | Wax (fake subsurface) | visual-only | 半透明、次表面散射与有机材质 | 材质与物体/蜡质_皮肤_次表面散射 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXRj-Wax_fake_subsurface_.md) |
| 256 | Turn n' Burn | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlscWX-Turn_n_Burn.md) |
| 456 | Fractal Explorer DOF | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 抽象与图案/分形 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdyGRW-Fractal_Explorer_DOF.md) |
| 95 | Meta CRT | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 材质与物体/机械_装置_显示设备 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dlyWX-Meta_CRT.md) |
| 116 | iResolution, iMouse, iDate, etc | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/字体_文字 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llySRh-iResolution_iMouse_iDate_etc.md) |
| 128 | Orbital Megastructure | visual-only | 大型场景组织、材质 ID、模块化与镜头 | 宇宙与科幻/行星_卫星 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WlKXzm-Orbital_Megastructure.md) |
| 201 | Clickable Starfield | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcSDr-Clickable_Starfield.md) |
| 202 | Viscous Fingering | visual-only | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xst3Dj-Viscous_Fingering.md) |
| 269 | Bidirectional Laser Tracer | visual-only | 反射、折射、Fresnel 与玻璃/水/晶体 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 296 | Copper / Flesh | visual-only | 纹理、Cubemap、视频与外部媒体 | UI_游戏_教学/教程_技法图鉴 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WljSWz-Copper_Flesh.md) |
| 705 | GRIS Pause Menu | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/小游戏 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dl3RH-GRIS_Pause_Menu.md) |
| 713 | Fractal Explorer | visual-only | 空间重复、镜像、折叠与分形距离估计 | 抽象与图案/分形 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3GW2-Fractal_Explorer.md) |
| 742 | Lava blaster | visual-only | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdtXzs-Lava_blaster.md) |
| 838 | Input - Keyboard | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/交互演示 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXGzf-Input_-_Keyboard.md) |
| 958 | Dynamical Flame | visual-only | 流体、粒子、反应扩散与元胞自动机 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lld3z8-Dynamical_Flame.md) |
| 125 | Wythoff explorer | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | UI_游戏_教学/交互演示 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md3yRB-Wythoff_explorer.md) |
| 199 | Dusty nebula 4 | visual-only | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/星云 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsVXWW-Dusty_nebula_4.md) |
| 224 | Displacement with Dispersion | visual-only | 反射、折射、Fresnel 与玻璃/水/晶体 | 抽象与图案/噪声纹理 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGDB-Displacement_with_Dispersion.md) |
| 267 | Anisotropic Blur Image Warp | visual-only | Bloom、景深、运动模糊、色调映射与风格化后期 | 图像后处理/水彩_素描_风格化 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 379 | Crowdy waves 2 | visual-only | 流体、粒子、反应扩散与元胞自动机 | 自然与环境/水体/海面_海浪 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3ty3Dy-Crowdy_waves_2.md) |
| 697 | Type 2 Supernova | visual-only | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/能量场_激光_等离子 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsyXDK-Type_2_Supernova.md) |
| 777 | Vein Melter | visual-only | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/模拟场可视化 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mtc3Dj-Vein_Melter.md) |
| 931 | Aurora Explorer [re] | visual-only | Shader 内应用、小游戏、GUI 与文字系统 | 自然与环境/天空与大气/极光 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dtSzX-Aurora_Explorer_re_.md) |
| 983 | anime water splash FX | visual-only | 水体与海面 | 自然与环境/水体/河流_湖泊 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wldcW2-anime_water_splash_FX.md) |
| 245 | textured ellipsoids | visual-only | 云、雾、烟与体积积分 | 自然与环境/天空与大气/云层_云海 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfXW8-textured_ellipsoids.md) |
| 443 | Protoplanetary disk | visual-only | 星空、星云、行星与宇宙尺度 | 宇宙与科幻/行星_卫星 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdtGRl-Protoplanetary_disk.md) |
| 448 | Spherical voronoi | visual-only | Hash、随机、噪声与 fBM | 生物与角色/细胞_血管_有机结构 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtBGRD-Spherical_voronoi.md) |
| 675 | FFT Fluid | visual-only | 流体、粒子、反应扩散与元胞自动机 | 抽象与图案/噪声纹理 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdBGWG-FFT_Fluid.md) |

## 章节宽度

| 阶段 | 章节 | 数量 | 处理建议 |
|---|---|---:|---|
| 基础语言：坐标、形状、随机与读代码 | 坐标系统、时间驱动与调色 | 8 | 数量可控，重点看疑点样本。 |
| 基础语言：坐标、形状、随机与读代码 | 2D 形状函数、mask 与抗锯齿 | 63 | 需要按技术簇继续拆读法和代表案例。 |
| 基础语言：坐标、形状、随机与读代码 | Hash、随机、噪声与 fBM | 43 | 数量可控，重点看疑点样本。 |
| 基础语言：坐标、形状、随机与读代码 | 读 ShaderToy 工程、拆函数与调试 | 5 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 相机射线与解析几何求交 | 18 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | SDF 基元、布尔组合与 Raymarching | 91 | 需要按技术簇继续拆读法和代表案例。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 空间重复、镜像、折叠与分形距离估计 | 92 | 需要按技术簇继续拆读法和代表案例。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 高度场追踪：海面、地形与单值表面 | 5 | 数量可控，重点看疑点样本。 |
| 程序几何：射线、SDF、高度场、体素与空间折叠 | 体素、网格遍历与离散空间 | 28 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 法线、阴影、AO 与基础光照 | 15 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | 反射、折射、Fresnel 与玻璃/水/晶体 | 41 | 数量可控，重点看疑点样本。 |
| 材质与画面可信度：光照、透明、PBR 与后处理 | PBR、BRDF、粗糙度与金属度 | 21 | 数量可控，重点看疑点样本。 |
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

## 执行规则

- P1/P2 疑点优先读深读文档和源码摘要，再决定是否改 `learning-overrides.json`。
- 如果是视觉分类错，改 `tooling/scripts/build-taxonomy.ts` 的强信号/负面规则，重建 `taxonomy:build`。
- 如果是学习主分类错，改 `curation/02-知识系统/learning-overrides.json`，重建 `learning:build`。
- 如果只是章节太宽，不一定改主分类，优先在深度教学手册和技术簇里补“同类合并阅读”。
- 如果高优先级样本本地不可完整预览，在运行边界列表中保留说明；只有分类、理由或视觉主类不可信时才进入分类疑点。
