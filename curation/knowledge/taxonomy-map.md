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
- 平均辅助路径数：9.3

## 主分类一级分类

| 分类 | 数量 |
|---|---:|
| 自然与环境 | 144 |
| 宇宙与科幻 | 113 |
| 材质与物体 | 211 |
| 生物与角色 | 120 |
| 抽象与图案 | 145 |
| 图像后处理 | 90 |
| UI_游戏_教学 | 177 |

## 分类树计数

### 主分类

- 主分类 (1000)
  - 自然与环境 (144)
    - 水体 (64)
      - 海面_海浪 (59)
      - 河流_湖泊 (5)
      - 水下_潜水感 (0)
      - 雨滴_玻璃水珠 (0)
      - 焦散_水光 (0)
    - 地形 (9)
      - 山脉_峡谷 (0)
      - 沙漠_荒原 (3)
      - 雪地_冰面 (4)
      - 洞穴_岩壁 (2)
    - 天空与大气 (68)
      - 云层_云海 (53)
      - 雾_烟霾 (8)
      - 日出日落 (2)
      - 极光 (5)
      - 大气散射 (0)
    - 植被 (3)
      - 森林 (1)
      - 草地 (1)
      - 花朵_植物 (1)
  - 宇宙与科幻 (113)
    - 星空_星系 (23)
    - 星云 (49)
    - 行星_卫星 (3)
    - 黑洞_引力 (3)
    - 飞船_太空结构 (0)
    - 能量场_激光_等离子 (35)
  - 材质与物体 (211)
    - 玻璃_水晶_宝石 (52)
    - 金属_PBR 材质 (22)
    - 蜡质_皮肤_次表面散射 (16)
    - 液体_黏液_凝胶 (8)
    - 机械_齿轮_装置 (27)
    - 建筑_城市_室内 (86)
  - 生物与角色 (120)
    - 人物_人脸 (10)
    - 动物_怪物 (13)
    - 细胞_血管_有机结构 (76)
    - 骨骼_动作_程序角色 (21)
  - 抽象与图案 (145)
    - 分形 (42)
    - 万花筒_镜像 (5)
    - 平铺_Truchet_Voronoi (25)
    - 几何阵列 (52)
    - 噪声纹理 (17)
    - 发光抽象_霓虹 (4)
  - 图像后处理 (90)
    - 模糊_景深_散景 (35)
    - Bloom_Glow (10)
    - CRT_VHS_故障艺术 (8)
    - 水彩_素描_风格化 (14)
    - 像素_ASCII_低保真 (16)
    - 色彩校正_Tone Mapping (7)
  - UI_游戏_教学 (177)
    - 字体_文字 (35)
    - 图标_界面 (6)
    - 小游戏 (10)
    - 交互演示 (3)
    - 教程_技法图鉴 (123)

### 技术实现

- 技术实现 (9254)
  - 几何生成 (1259)
    - SDF_Raymarching (757)
    - 高度场追踪 (84)
    - 解析几何求交 (165)
    - 体素_网格遍历 (51)
    - 曲线_线段距离 (144)
    - 2D SDF 图形 (58)
  - 程序信号 (1413)
    - Hash_随机 (372)
    - Value_Perlin_Simplex 噪声 (549)
    - fBM_多层噪声 (202)
    - Domain Warping (41)
    - Voronoi_Cellular (70)
    - 分形_空间折叠 (179)
  - 渲染与材质 (1444)
    - 法线_阴影_AO (526)
    - 反射_折射_Fresnel (324)
    - PBR_BRDF (63)
    - 次表面散射 (54)
    - 体积渲染 (386)
    - 路径追踪 (91)
  - 后处理 (858)
    - Blur_Gaussian_Bokeh (196)
    - Bloom_Glow (205)
    - 色调映射 (221)
    - 抗锯齿 (149)
    - 色散_RGB Shift (52)
    - CRT_Glitch_扫描线 (35)
  - 状态与模拟 (818)
    - 多 Pass 管线 (291)
    - 反馈 Buffer (215)
    - 时间累积 (99)
    - 流体模拟 (109)
    - 粒子系统 (89)
    - 反应扩散 (10)
    - 元胞自动机 (5)
  - 音视频与输入 (1305)
    - 纹理采样 (466)
    - Cubemap (96)
    - 视频输入 (99)
    - 音乐 FFT (212)
    - Sound Pass 合成声音 (43)
    - 麦克风_摄像头 (52)
    - 键盘 (89)
    - 鼠标 (248)
  - 运行能力 (2157)
    - 可完整预览 (849)
    - 仅视觉预览 (75)
    - 依赖外部媒体 (517)
    - 缺失媒体资源 (76)
    - 依赖音频 (136)
    - 依赖摄像头_麦克风权限 (1)
    - 依赖键盘_鼠标交互 (298)
    - 依赖 Volume 资源 (158)
    - 本地预览异常待排查 (47)

## 一级主分类代表样本

### 自然与环境

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Auroras](../deep-generated/shaders/XtGGRt-Auroras.md) | XtGGRt | 723 | 主分类/自然与环境/天空与大气/极光 | 0.85 |
| [Seascape](../deep-generated/shaders/Ms2SD1-Seascape.md) | Ms2SD1 | 2218 | 主分类/自然与环境/水体/海面_海浪 | 0.82 |
| [Xyptonjtroz](../deep-generated/shaders/4ts3z2-Xyptonjtroz.md) | 4ts3z2 | 453 | 主分类/自然与环境/地形/沙漠_荒原 | 0.71 |
| [rosace 3c](../deep-generated/shaders/Ms3SzB-rosace_3c.md) | Ms3SzB | 223 | 主分类/自然与环境/植被/花朵_植物 | 0.71 |
| [The sun, the sky and the clouds](../deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) | tdSXzD | 229 | 主分类/自然与环境/天空与大气/极光 | 0.85 |

### 宇宙与科幻

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 主分类/宇宙与科幻/星云 | 0.85 |
| [Sirenian Dawn](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | XsyGWV | 612 | 主分类/宇宙与科幻/星空_星系 | 0.79 |
| [Gargantua With HDR Bloom](../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | lstSRS | 489 | 主分类/宇宙与科幻/黑洞_引力 | 0.74 |
| [Flame](../deep-generated/shaders/MdX3zr-Flame.md) | MdX3zr | 868 | 主分类/宇宙与科幻/能量场_激光_等离子 | 0.71 |
| [Atmospheric Scattering Sample](../deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) | lslXDr | 349 | 主分类/宇宙与科幻/行星_卫星 | 0.71 |

### 材质与物体

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 主分类/材质与物体/玻璃_水晶_宝石 | 0.88 |
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 主分类/材质与物体/建筑_城市_室内 | 0.88 |
| [Goo](../deep-generated/shaders/lllBDM-Goo.md) | lllBDM | 551 | 主分类/材质与物体/蜡质_皮肤_次表面散射 | 0.88 |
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
| [Geodesic tiling](../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | llVXRd | 481 | 主分类/抽象与图案/平铺_Truchet_Voronoi | 0.71 |
| [Warping - procedural 2](../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | lsl3RH | 585 | 主分类/抽象与图案/噪声纹理 | 0.68 |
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
| [Microraymarcher (156 chars)](../deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) | DlBcz1 | 121 | 主分类/UI_游戏_教学/交互演示 | 0.66 |

## 机器可读文件

- `generated/shader-taxonomy.json`: 每个 shader 的主分类路径、辅助路径、置信度和 evidence。
- `generated/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。
- `taxonomy-v2.json`: 分类树源定义。
