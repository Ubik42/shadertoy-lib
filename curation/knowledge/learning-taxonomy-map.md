# Shadertoy 学习向分类 v1

这份文件由 `npm run learning:taxonomy-build` 生成，主目标是回答“学这个 shader 主要学什么”。

## 分类原则

- 主学习分类只保留一个，用于安排学习路线和优先级。
- 视觉主体分类不丢弃，而是作为学习分类的重要证据。
- `learning-classification-overrides.json` 优先于规则，专门沉淀人工调整过的样本。
- 低置信度和结构化草稿会进入 `docs/learning-taxonomy-review-queue.md`，适合长期慢慢修。

## 总览

- Shader 总数：1000
- 人工 override：2
- 平均学习路径数：9.3
- 待人工确认队列：133

## 一级学习分类

| 分类 | 主分类数量 |
|---|---:|
| 基础入门 | 122 |
| 几何与空间 | 145 |
| 材质与光照 | 370 |
| 状态系统 | 323 |
| 场景与风格 | 39 |
| 工程与复用 | 1 |

## 分类树计数

- 学习主题 (1000)
  - 基础入门 (122)
    - 坐标_时间_颜色基础 (0)
    - 2D 图形_文字_SDF (13)
    - Hash_噪声_平铺图案 (48)
    - 教程_函数图鉴_调试工具 (61)
  - 几何与空间 (145)
    - SDF_Raymarching 建模 (52)
    - 高度场_地形_海面追踪 (28)
    - 解析求交_空间视差 (1)
    - 分形_空间折叠 (62)
    - 体素_网格遍历 (0)
    - 曲线_骨架_程序角色 (2)
  - 材质与光照 (370)
    - 法线_阴影_AO (0)
    - 反射_折射_透明材质 (96)
    - PBR_BRDF_重要性采样 (31)
    - SSS_皮肤_有机半透明 (26)
    - 体积云_雾_散射 (201)
    - 路径追踪_全局光照 (16)
  - 状态系统 (323)
    - 多 Pass_反馈 Buffer (128)
    - 流体_反应扩散_守恒模拟 (34)
    - 粒子_元胞自动机 (9)
    - 音频_FFT_Sound Pass (141)
    - 交互_UI_游戏系统 (10)
    - 贴图_视频_Volume_外部输入 (1)
  - 场景与风格 (39)
    - 自然环境_水体_天空_植被 (2)
    - 角色_生物_有机建模 (0)
    - 建筑_机械_空间场景 (0)
    - 抽象_Demoscene_发光图案 (0)
    - 后处理_风格化_影像质感 (37)
  - 工程与复用 (1)
    - 优化_Code Golf_短代码 (1)
    - 大型完整案例拆解 (0)
    - 运行时_媒体缺失_权限限制 (0)
    - 版权_复用边界 (0)

## 代表样本

### 基础入门

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Shader Art Coding Introduction](../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | mtyGWy | 1070 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | intermediate-plus | 0.96 |
| [Selfie Girl](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | WsSBzh | 649 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | advanced | 0.96 |
| [Zippy Zaps [394 Chars]](../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) | XXyGzh | 638 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | advanced | 0.96 |
| [GLSL 2D Tutorials](../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | Md23DV | 622 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | advanced | 0.96 |
| [[SH17C] Physically Based Shading](../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 4sSfzK | 618 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | advanced | 0.96 |
| [Tileable Water Caustic](../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | MdlXz8 | 505 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | advanced | 0.96 |
| [Noise animation - Electric](../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) | ldlXRS | 466 | 学习主题 > 基础入门 > 教程_函数图鉴_调试工具 | intermediate-plus | 0.96 |
| [Voronoi - distances](../deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) | ldl3W8 | 444 | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | intermediate-plus | 0.96 |

### 几何与空间

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Cube lines](../deep-generated/shaders/NslGRN-Cube_lines.md) | NslGRN | 929 | 学习主题 > 几何与空间 > 解析求交_空间视差 | advanced | 0.98 |
| [Seascape](../deep-generated/shaders/Ms2SD1-Seascape.md) | Ms2SD1 | 2218 | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | advanced | 0.96 |
| [Raymarching - Primitives](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | Xds3zN | 1671 | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | advanced | 0.96 |
| [Creation by Silexars](../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | XsXXDn | 1351 | 学习主题 > 几何与空间 > 分形_空间折叠 | beginner | 0.96 |
| [Voxel Edges](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 4dfGzs | 772 | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | beginner | 0.96 |
| [Very fast procedural ocean](../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | MdXyzX | 685 | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | advanced | 0.96 |
| [fractal pyramid](../deep-generated/shaders/tsXBzS-fractal_pyramid.md) | tsXBzS | 668 | 学习主题 > 几何与空间 > 分形_空间折叠 | advanced | 0.96 |
| [Palettes](../deep-generated/shaders/ll2GD3-Palettes.md) | ll2GD3 | 584 | 学习主题 > 几何与空间 > 分形_空间折叠 | advanced | 0.96 |

### 材质与光照

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Snail](../deep-generated/shaders/ld3Gz2-Snail.md) | ld3Gz2 | 798 | 学习主题 > 材质与光照 > 反射_折射_透明材质 | advanced | 0.98 |
| [Clouds](../deep-generated/shaders/XslGRr-Clouds.md) | XslGRr | 1613 | 学习主题 > 材质与光照 > 体积云_雾_散射 | advanced | 0.96 |
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 学习主题 > 材质与光照 > 体积云_雾_散射 | advanced | 0.96 |
| [Rainforest](../deep-generated/shaders/4ttSWf-Rainforest.md) | 4ttSWf | 1336 | 学习主题 > 材质与光照 > 体积云_雾_散射 | advanced | 0.96 |
| [Star Nest](../deep-generated/shaders/XlfGRj-Star_Nest.md) | XlfGRj | 1172 | 学习主题 > 材质与光照 > 体积云_雾_散射 | intermediate-plus | 0.96 |
| [Happy Jumping](../deep-generated/shaders/3lsSzf-Happy_Jumping.md) | 3lsSzf | 911 | 学习主题 > 材质与光照 > 体积云_雾_散射 | advanced | 0.96 |
| [Flame](../deep-generated/shaders/MdX3zr-Flame.md) | MdX3zr | 868 | 学习主题 > 材质与光照 > 体积云_雾_散射 | intermediate-plus | 0.96 |
| [Playing marble](../deep-generated/shaders/MtX3Ws-Playing_marble.md) | MtX3Ws | 794 | 学习主题 > 材质与光照 > 反射_折射_透明材质 | intermediate-plus | 0.96 |

### 状态系统

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | advanced | 0.96 |
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | advanced | 0.96 |
| [expansive reaction-diffusion](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 4dcGW2 | 954 | 学习主题 > 状态系统 > 多 Pass_反馈 Buffer | advanced | 0.96 |
| [The Drive Home](../deep-generated/shaders/MdfBRX-The_Drive_Home.md) | MdfBRX | 789 | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | intermediate-plus | 0.96 |
| [Elevated](../deep-generated/shaders/MdX3Rr-Elevated.md) | MdX3Rr | 787 | 学习主题 > 状态系统 > 多 Pass_反馈 Buffer | advanced | 0.96 |
| [Hash without Sine](../deep-generated/shaders/4djSRW-Hash_without_Sine.md) | 4djSRW | 746 | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | intermediate-plus | 0.96 |
| [Rhodium liquid carbon](../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | llK3Dy | 729 | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | advanced | 0.96 |
| [Multiscale MIP Fluid](../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | tsKXR3 | 698 | 学习主题 > 状态系统 > 流体_反应扩散_守恒模拟 | advanced | 0.96 |

### 场景与风格

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Coastal Landscape](../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | fstyD4 | 594 | 学习主题 > 场景与风格 > 自然环境_水体_天空_植被 | advanced | 0.96 |
| [Hex Glitch](../deep-generated/shaders/lfscD7-Hex_Glitch.md) | lfscD7 | 573 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | advanced | 0.96 |
| [Glitch transform](../deep-generated/shaders/XtyXzW-Glitch_transform.md) | XtyXzW | 363 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | beginner | 0.96 |
| [Noise Contour](../deep-generated/shaders/MscSzf-Noise_Contour.md) | MscSzf | 348 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | intermediate-plus | 0.96 |
| [Ladybug](../deep-generated/shaders/4tByz3-Ladybug.md) | 4tByz3 | 298 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | advanced | 0.96 |
| [Undulating Urchin](../deep-generated/shaders/332XWd-Undulating_Urchin.md) | 332XWd | 264 | 学习主题 > 场景与风格 > 自然环境_水体_天空_植被 | advanced | 0.96 |
| [Bokeh disc](../deep-generated/shaders/4d2Xzw-Bokeh_disc.md) | 4d2Xzw | 260 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | advanced | 0.96 |
| [NEON LOVE](../deep-generated/shaders/WdK3Dz-NEON_LOVE.md) | WdK3Dz | 257 | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | advanced | 0.96 |

### 工程与复用

| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |
|---|---|---:|---|---|---:|
| [Singularity [381]](../deep-generated/shaders/3csSWB-Singularity_381_.md) | 3csSWB | 370 | 学习主题 > 工程与复用 > 优化_Code Golf_短代码 | beginner | 0.93 |

## 人工复核队列预览

| Priority | Score | Shader | ID | 主学习分类 | 置信度 | Reasons |
|---|---:|---|---|---|---:|---|
| P2 | 20 | [Synth waves](../deep-generated/shaders/Wts3DB-Synth_waves.md) | Wts3DB | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [wave greek frieze 5 (animated)](../deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md) | XtSBDK | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Mandelbrot - smooth](../deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) | 4df3Rn | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Electric Eel Universe](../deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md) | cdV3DW | 学习主题 > 场景与风格 > 后处理_风格化_影像质感 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [kbmarcher genuary14 2024](../deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) | lcfXD8 | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [The Cave](../deep-generated/shaders/MsX3RH-The_Cave.md) | MsX3RH | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Quadtree Truchet](../deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) | 4t3BW4 | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Glorious Line Algorithm](../deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) | 4tc3DX | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Snow (as shown in sweden)](../deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md) | Mdt3Df | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Time Coordinates](../deep-generated/shaders/Xd2XWR-Time_Coordinates.md) | Xd2XWR | 学习主题 > 材质与光照 > SSS_皮肤_有机半透明 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [crumpledWave](../deep-generated/shaders/3ttSzr-crumpledWave.md) | 3ttSzr | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Outline #1: Voxel tunnel](../deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) | MscBRs | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [[Inércia 2022] Energetic Flyby](../deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) | csjGDD | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Flower of life RGB](../deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md) | 4dGGzc | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [96-bit 8x12 Font](../deep-generated/shaders/Mt2GWD-96-bit_8x12_Font.md) | Mt2GWD | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Flame in the wind](../deep-generated/shaders/4tXXRn-Flame_in_the_wind.md) | 4tXXRn | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Underwater Sun Rays](../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) | tdlXDM | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [GCLH [Commented]](../deep-generated/shaders/Mt33W2-GCLH_Commented_.md) | Mt33W2 | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Brush Experiment 2](../deep-generated/shaders/lt23D3-Brush_Experiment_2.md) | lt23D3 | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Endless living creature](../deep-generated/shaders/tljXWy-Endless_living_creature.md) | tljXWy | 学习主题 > 材质与光照 > SSS_皮肤_有机半透明 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Smoothsteps](../deep-generated/shaders/st2BRd-Smoothsteps.md) | st2BRd | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Voxel Corridor](../deep-generated/shaders/MdVSDh-Voxel_Corridor.md) | MdVSDh | 学习主题 > 状态系统 > 音频_FFT_Sound Pass | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [A faster triangle noise](../deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) | 4t2SDh | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [The road to Hell](../deep-generated/shaders/Mds3Rn-The_road_to_Hell.md) | Mds3Rn | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Voronoi - metrics](../deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) | MdSGRc | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [runes](../deep-generated/shaders/MsXSRn-runes.md) | MsXSRn | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Terrain Tubes](../deep-generated/shaders/4sjXzG-Terrain_Tubes.md) | 4sjXzG | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Input - Time](../deep-generated/shaders/lsXGz8-Input_-_Time.md) | lsXGz8 | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Iterations - trigonometric](../deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md) | Mdl3RH | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Input - Mouse](../deep-generated/shaders/Mss3zH-Input_-_Mouse.md) | Mss3zH | 学习主题 > 状态系统 > 交互_UI_游戏系统 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Sphere - occlusion](../deep-generated/shaders/4djSDy-Sphere_-_occlusion.md) | 4djSDy | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Noise 3D Fly Through](../deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) | 4ddXW4 | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [String theory](../deep-generated/shaders/XdSSz1-String_theory.md) | XdSSz1 | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Deform - square tunnel](../deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md) | Ms2SWW | 学习主题 > 几何与空间 > SDF_Raymarching 建模 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [The Eye](../deep-generated/shaders/Xd2XDm-The_Eye.md) | Xd2XDm | 学习主题 > 材质与光照 > SSS_皮肤_有机半透明 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [A river](../deep-generated/shaders/MsSGWK-A_river.md) | MsSGWK | 学习主题 > 几何与空间 > 高度场_地形_海面追踪 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Noise animation - Watery](../deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md) | MssSRS | 学习主题 > 基础入门 > Hash_噪声_平铺图案 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Ohanami Stipple](../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) | 4tVcWR | 学习主题 > 几何与空间 > 分形_空间折叠 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Glow City](../deep-generated/shaders/XlsyWB-Glow_City.md) | XlsyWB | 学习主题 > 材质与光照 > 体积云_雾_散射 | 0.96 | 深读文档仍是结构化草稿。 |
| P2 | 20 | [Starship_reentry](../deep-generated/shaders/XX3fDH-Starship_reentry.md) | XX3fDH | 学习主题 > 材质与光照 > 体积云_雾_散射 | 0.96 | 深读文档仍是结构化草稿。 |

## 机器可读文件

- `generated/shader-learning-taxonomy.json`: 每个 shader 的学习主分类、辅助学习路径、难度、置信度和 evidence。
- `generated/learning-taxonomy-tree.json`: 带计数的学习分类树，适合前端学习导航。
- `learning-taxonomy-v1.json`: 学习分类树定义。
- `learning-classification-overrides.json`: 人工覆盖表。
