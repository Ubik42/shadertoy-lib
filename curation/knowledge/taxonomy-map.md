# Shadertoy 中文树形分类 v2

这份文件由 `npm run taxonomy:build` 生成，用于给 1000 个 shader 提供树形分类浏览入口。

## 原则

- 主分类只放一个路径，回答“人看到的主要是什么”。
- `技术实现` 是多选辅助路径，运行能力归入技术实现下，用于筛选和 AI 检索。
- 主分类主要来自标题、中文副标题、Shadertoy tags 和视觉摘要；辅助路径会结合原始描述、pass/input 结构和 preview 状态。
- 现有 `topics` 继续保留；本分类树用于更适合人类学习的层级浏览。

## 总览

- Shader 总数：1000
- 有主分类：1000
- 平均辅助路径数：9.8

## 主分类一级分类

| 分类 | 数量 |
|---|---:|
| 自然与环境 | 172 |
| 宇宙与科幻 | 139 |
| 材质与物体 | 232 |
| 生物与角色 | 130 |
| 抽象与图案 | 131 |
| 图像后处理 | 98 |
| UI_游戏_教学 | 98 |

## 分类树计数

### 主分类

- 主分类 (1000)
  - 自然与环境 (172)
    - 水体 (83)
      - 海面_海浪 (56)
      - 河流_湖泊 (27)
      - 水下_潜水感 (0)
      - 雨滴_玻璃水珠 (0)
      - 焦散_水光 (0)
    - 地形 (16)
      - 山脉_峡谷 (0)
      - 沙漠_荒原 (4)
      - 雪地_冰面 (9)
      - 洞穴_岩壁 (3)
    - 天空与大气 (69)
      - 云层_云海 (49)
      - 雾_烟霾 (13)
      - 日出日落 (2)
      - 极光 (5)
      - 大气散射 (0)
    - 植被 (4)
      - 森林 (2)
      - 草地 (1)
      - 花朵_植物 (1)
  - 宇宙与科幻 (139)
    - 星空_星系 (15)
    - 星云 (43)
    - 行星_卫星 (38)
    - 黑洞_引力 (4)
    - 飞船_太空结构 (0)
    - 能量场_激光_等离子 (39)
  - 材质与物体 (232)
    - 玻璃_水晶_宝石 (59)
    - 金属_PBR 材质 (25)
    - 蜡质_皮肤_次表面散射 (17)
    - 液体_黏液_凝胶 (9)
    - 机械_齿轮_装置 (28)
    - 建筑_城市_室内 (94)
  - 生物与角色 (130)
    - 人物_人脸 (11)
    - 动物_怪物 (10)
    - 细胞_血管_有机结构 (85)
    - 骨骼_动作_程序角色 (24)
  - 抽象与图案 (131)
    - 分形 (33)
    - 万花筒_镜像 (6)
    - 平铺_Truchet_Voronoi (21)
    - 几何阵列 (55)
    - 噪声纹理 (11)
    - 发光抽象_霓虹 (5)
  - 图像后处理 (98)
    - 模糊_景深_散景 (35)
    - Bloom_Glow (12)
    - CRT_VHS_故障艺术 (8)
    - 水彩_素描_风格化 (18)
    - 像素_ASCII_低保真 (18)
    - 色彩校正_Tone Mapping (7)
  - UI_游戏_教学 (98)
    - 字体_文字 (38)
    - 图标_界面 (7)
    - 小游戏 (8)
    - 交互演示 (1)
    - 教程_技法图鉴 (44)

### 技术实现

- 技术实现 (9810)
  - 几何生成 (1337)
    - SDF_Raymarching (767)
    - 高度场追踪 (101)
    - 解析几何求交 (168)
    - 体素_网格遍历 (55)
    - 曲线_线段距离 (179)
    - 2D SDF 图形 (67)
  - 程序信号 (1485)
    - Hash_随机 (397)
    - Value_Perlin_Simplex 噪声 (554)
    - fBM_多层噪声 (208)
    - Domain Warping (50)
    - Voronoi_Cellular (71)
    - 分形_空间折叠 (205)
  - 渲染与材质 (1656)
    - 法线_阴影_AO (595)
    - 反射_折射_Fresnel (383)
    - PBR_BRDF (81)
    - 次表面散射 (63)
    - 体积渲染 (449)
    - 路径追踪 (85)
  - 后处理 (984)
    - Blur_Gaussian_Bokeh (232)
    - Bloom_Glow (218)
    - 色调映射 (242)
    - 抗锯齿 (189)
    - 色散_RGB Shift (64)
    - CRT_Glitch_扫描线 (39)
  - 状态与模拟 (967)
    - 多 Pass 管线 (302)
    - 反馈 Buffer (279)
    - 时间累积 (108)
    - 流体模拟 (134)
    - 粒子系统 (125)
    - 反应扩散 (13)
    - 元胞自动机 (6)
  - 音视频与输入 (1174)
    - 纹理采样 (427)
    - Cubemap (101)
    - 视频输入 (101)
    - 音乐 FFT (63)
    - Sound Pass 合成声音 (53)
    - 麦克风_摄像头 (59)
    - 键盘 (95)
    - 鼠标 (275)
  - 运行能力 (2207)
    - 可完整预览 (914)
    - 仅视觉预览 (86)
    - 依赖外部媒体 (517)
    - 缺失媒体资源 (0)
    - 依赖音频 (104)
    - 依赖摄像头_麦克风权限 (1)
    - 依赖键盘_鼠标交互 (322)
    - 依赖 Volume 资源 (215)
    - 本地预览异常待排查 (48)

## 一级主分类代表样本

### 自然与环境

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Auroras](../deep-generated/shaders/XtGGRt-Auroras.md) | XtGGRt | 723 | 主分类/自然与环境/天空与大气/极光 | 0.85 |
| [Paint streams](../deep-generated/shaders/WtfyDj-Paint_streams.md) | WtfyDj | 621 | 主分类/自然与环境/水体/河流_湖泊 | 0.85 |
| [Xyptonjtroz](../deep-generated/shaders/4ts3z2-Xyptonjtroz.md) | 4ts3z2 | 453 | 主分类/自然与环境/地形/沙漠_荒原 | 0.71 |
| [rosace 3c](../deep-generated/shaders/Ms3SzB-rosace_3c.md) | Ms3SzB | 223 | 主分类/自然与环境/植被/花朵_植物 | 0.71 |
| [Tree in the wind](../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | tdjyzz | 378 | 主分类/自然与环境/水体/河流_湖泊 | 0.85 |

### 宇宙与科幻

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 主分类/宇宙与科幻/星云 | 0.85 |
| [Sirenian Dawn](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | XsyGWV | 612 | 主分类/宇宙与科幻/行星_卫星 | 0.85 |
| [Main Sequence Star](../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 4dXGR4 | 482 | 主分类/宇宙与科幻/星空_星系 | 0.79 |
| [Gargantua With HDR Bloom](../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | lstSRS | 489 | 主分类/宇宙与科幻/黑洞_引力 | 0.74 |
| [Flame](../deep-generated/shaders/MdX3zr-Flame.md) | MdX3zr | 868 | 主分类/宇宙与科幻/能量场_激光_等离子 | 0.71 |

### 材质与物体

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 主分类/材质与物体/玻璃_水晶_宝石 | 0.88 |
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 主分类/材质与物体/建筑_城市_室内 | 0.88 |
| [Selfie Girl](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | WsSBzh | 649 | 主分类/材质与物体/蜡质_皮肤_次表面散射 | 0.88 |
| [Rhodium liquid carbon](../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | llK3Dy | 729 | 主分类/材质与物体/液体_黏液_凝胶 | 0.79 |
| [molten bismuth](../deep-generated/shaders/WdVXWy-molten_bismuth.md) | WdVXWy | 469 | 主分类/材质与物体/金属_PBR 材质 | 0.79 |

### 生物与角色

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [expansive reaction-diffusion](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 4dcGW2 | 954 | 主分类/生物与角色/细胞_血管_有机结构 | 0.95 |
| [Happy Jumping](../deep-generated/shaders/3lsSzf-Happy_Jumping.md) | 3lsSzf | 911 | 主分类/生物与角色/骨骼_动作_程序角色 | 0.88 |
| [Snail](../deep-generated/shaders/ld3Gz2-Snail.md) | ld3Gz2 | 798 | 主分类/生物与角色/动物_怪物 | 0.82 |
| [[SH18] Woman](../deep-generated/shaders/4tdcWS-_SH18_Woman.md) | 4tdcWS | 207 | 主分类/生物与角色/人物_人脸 | 0.82 |
| [The Universe Within](../deep-generated/shaders/lscczl-The_Universe_Within.md) | lscczl | 645 | 主分类/生物与角色/细胞_血管_有机结构 | 0.95 |

### 抽象与图案

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Mandelbrot Pattern Decoration](../deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) | ttscWn | 334 | 主分类/抽象与图案/分形 | 0.74 |
| [Creation by Silexars](../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | XsXXDn | 1351 | 主分类/抽象与图案/万花筒_镜像 | 0.71 |
| [Tileable Water Caustic](../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | MdlXz8 | 505 | 主分类/抽象与图案/平铺_Truchet_Voronoi | 0.71 |
| [Hash without Sine](../deep-generated/shaders/4djSRW-Hash_without_Sine.md) | 4djSRW | 746 | 主分类/抽象与图案/噪声纹理 | 0.68 |
| [Multistep Fluid Simulation](../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) | MdSczK | 257 | 主分类/抽象与图案/发光抽象_霓虹 | 0.66 |

### 图像后处理

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Hex Glitch](../deep-generated/shaders/lfscD7-Hex_Glitch.md) | lfscD7 | 573 | 主分类/图像后处理/CRT_VHS_故障艺术 | 0.74 |
| [notebook drawings](../deep-generated/shaders/XtVGD1-notebook_drawings.md) | XtVGD1 | 572 | 主分类/图像后处理/水彩_素描_风格化 | 0.74 |
| [[2TC 15] Mystery Mountains](../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) | llsGW7 | 458 | 主分类/图像后处理/模糊_景深_散景 | 0.74 |
| [Octagrams](../deep-generated/shaders/tlVGDt-Octagrams.md) | tlVGDt | 535 | 主分类/图像后处理/Bloom_Glow | 0.71 |
| [Sand Rain](../deep-generated/shaders/wdGSzw-Sand_Rain.md) | wdGSzw | 209 | 主分类/图像后处理/像素_ASCII_低保真 | 0.71 |

### UI_游戏_教学

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Raymarching - Primitives](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | Xds3zN | 1671 | 主分类/UI_游戏_教学/教程_技法图鉴 | 0.95 |
| [Bricks Game](../deep-generated/shaders/MddGzf-Bricks_Game.md) | MddGzf | 460 | 主分类/UI_游戏_教学/字体_文字 | 0.91 |
| [Chimera's Breath](../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 4tGfDW | 489 | 主分类/UI_游戏_教学/小游戏 | 0.74 |
| [Oblivion radar](../deep-generated/shaders/4s2SRt-Oblivion_radar.md) | 4s2SRt | 353 | 主分类/UI_游戏_教学/图标_界面 | 0.71 |
| [Iterations - inversion 2](../deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) | 4t3SzN | 121 | 主分类/UI_游戏_教学/交互演示 | 0.66 |

## 机器可读文件

- `generated/shader-taxonomy.json`: 每个 shader 的主分类路径、辅助路径、置信度和 evidence。
- `generated/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。
- `taxonomy-v2.json`: 分类树源定义。
