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
- 平均辅助路径数：9.7

## 主分类一级分类

| 分类 | 数量 |
|---|---:|
| 自然与环境 | 193 |
| 宇宙与科幻 | 123 |
| 材质与物体 | 242 |
| 生物与角色 | 114 |
| 抽象与图案 | 120 |
| 图像后处理 | 91 |
| UI_游戏_教学 | 117 |

## 分类树计数

### 主分类

- 主分类 (1000)
  - 自然与环境 (193)
    - 水体 (56)
      - 海面_海浪 (43)
      - 河流_湖泊 (13)
      - 水下_潜水感 (0)
      - 雨滴_玻璃水珠 (0)
      - 焦散_水光 (0)
    - 地形 (93)
      - 山脉_峡谷 (83)
      - 沙漠_荒原 (1)
      - 雪地_冰面 (8)
      - 洞穴_岩壁 (1)
    - 天空与大气 (42)
      - 云层_云海 (31)
      - 雾_烟霾 (8)
      - 日出日落 (1)
      - 极光 (2)
      - 大气散射 (0)
    - 植被 (2)
      - 森林 (0)
      - 草地 (1)
      - 花朵_植物 (1)
  - 宇宙与科幻 (123)
    - 星空_星系 (13)
    - 星云 (41)
    - 行星_卫星 (26)
    - 黑洞_引力 (4)
    - 飞船_太空结构 (0)
    - 能量场_激光_等离子 (39)
  - 材质与物体 (242)
    - 玻璃_水晶_宝石 (56)
    - 金属_PBR 材质 (23)
    - 蜡质_皮肤_次表面散射 (16)
    - 液体_黏液_凝胶 (8)
    - 机械_齿轮_装置 (54)
    - 建筑_城市_室内 (85)
  - 生物与角色 (114)
    - 人物_人脸 (9)
    - 动物_怪物 (8)
    - 细胞_血管_有机结构 (80)
    - 骨骼_动作_程序角色 (17)
  - 抽象与图案 (120)
    - 分形 (28)
    - 万花筒_镜像 (6)
    - 平铺_Truchet_Voronoi (19)
    - 几何阵列 (52)
    - 噪声纹理 (10)
    - 发光抽象_霓虹 (5)
  - 图像后处理 (91)
    - 模糊_景深_散景 (34)
    - Bloom_Glow (12)
    - CRT_VHS_故障艺术 (5)
    - 水彩_素描_风格化 (15)
    - 像素_ASCII_低保真 (18)
    - 色彩校正_Tone Mapping (7)
  - UI_游戏_教学 (117)
    - 字体_文字 (20)
    - 图标_界面 (5)
    - 小游戏 (59)
    - 交互演示 (1)
    - 教程_技法图鉴 (32)

### 技术实现

- 技术实现 (9703)
  - 几何生成 (1345)
    - SDF_Raymarching (767)
    - 高度场追踪 (105)
    - 解析几何求交 (168)
    - 体素_网格遍历 (57)
    - 曲线_线段距离 (179)
    - 2D SDF 图形 (69)
  - 程序信号 (1499)
    - Hash_随机 (403)
    - Value_Perlin_Simplex 噪声 (559)
    - fBM_多层噪声 (208)
    - Domain Warping (51)
    - Voronoi_Cellular (73)
    - 分形_空间折叠 (205)
  - 渲染与材质 (1669)
    - 法线_阴影_AO (603)
    - 反射_折射_Fresnel (383)
    - PBR_BRDF (82)
    - 次表面散射 (63)
    - 体积渲染 (450)
    - 路径追踪 (88)
  - 后处理 (894)
    - Blur_Gaussian_Bokeh (140)
    - Bloom_Glow (219)
    - 色调映射 (243)
    - 抗锯齿 (189)
    - 色散_RGB Shift (64)
    - CRT_Glitch_扫描线 (39)
  - 状态与模拟 (960)
    - 多 Pass 管线 (302)
    - 反馈 Buffer (280)
    - 时间累积 (108)
    - 流体模拟 (123)
    - 粒子系统 (128)
    - 反应扩散 (13)
    - 元胞自动机 (6)
  - 音视频与输入 (1126)
    - 纹理采样 (430)
    - Cubemap (101)
    - 视频输入 (105)
    - 音乐 FFT (61)
    - Sound Pass 合成声音 (53)
    - 麦克风_摄像头 (6)
    - 键盘 (95)
    - 鼠标 (275)
  - 运行能力 (2210)
    - 可完整预览 (914)
    - 仅视觉预览 (86)
    - 依赖外部媒体 (517)
    - 缺失媒体资源 (0)
    - 依赖音频 (102)
    - 依赖摄像头_麦克风权限 (1)
    - 依赖键盘_鼠标交互 (323)
    - 依赖 Volume 资源 (217)
    - 本地预览异常待排查 (50)

## 一级主分类代表样本

### 自然与环境

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Rainforest](../deep-generated/shaders/4ttSWf-Rainforest.md) | 4ttSWf | 1336 | 主分类/自然与环境/地形/山脉_峡谷 | 0.91 |
| [Auroras](../deep-generated/shaders/XtGGRt-Auroras.md) | XtGGRt | 723 | 主分类/自然与环境/天空与大气/极光 | 0.85 |
| [Paint streams](../deep-generated/shaders/WtfyDj-Paint_streams.md) | WtfyDj | 621 | 主分类/自然与环境/水体/河流_湖泊 | 0.85 |
| [rosace 3c](../deep-generated/shaders/Ms3SzB-rosace_3c.md) | Ms3SzB | 223 | 主分类/自然与环境/植被/花朵_植物 | 0.71 |
| [Happy Jumping](../deep-generated/shaders/3lsSzf-Happy_Jumping.md) | 3lsSzf | 911 | 主分类/自然与环境/地形/山脉_峡谷 | 0.91 |

### 宇宙与科幻

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 主分类/宇宙与科幻/星云 | 0.85 |
| [Music - Pirates](../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) | ldXXDj | 558 | 主分类/宇宙与科幻/行星_卫星 | 0.85 |
| [Main Sequence Star](../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 4dXGR4 | 482 | 主分类/宇宙与科幻/星空_星系 | 0.79 |
| [Gargantua With HDR Bloom](../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | lstSRS | 489 | 主分类/宇宙与科幻/黑洞_引力 | 0.74 |
| [Flame](../deep-generated/shaders/MdX3zr-Flame.md) | MdX3zr | 868 | 主分类/宇宙与科幻/能量场_激光_等离子 | 0.71 |

### 材质与物体

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 主分类/材质与物体/机械_齿轮_装置 | 0.95 |
| [Voxel Edges](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 4dfGzs | 772 | 主分类/材质与物体/建筑_城市_室内 | 0.95 |
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 主分类/材质与物体/玻璃_水晶_宝石 | 0.88 |
| [Selfie Girl](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | WsSBzh | 649 | 主分类/材质与物体/蜡质_皮肤_次表面散射 | 0.88 |
| [Multiscale MIP Fluid](../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | tsKXR3 | 698 | 主分类/材质与物体/液体_黏液_凝胶 | 0.79 |

### 生物与角色

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [expansive reaction-diffusion](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 4dcGW2 | 954 | 主分类/生物与角色/细胞_血管_有机结构 | 0.95 |
| [Noise animation - Electric](../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) | ldlXRS | 466 | 主分类/生物与角色/骨骼_动作_程序角色 | 0.88 |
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
| [Discoteq 2](../deep-generated/shaders/DtXfDr-Discoteq_2.md) | DtXfDr | 324 | 主分类/图像后处理/模糊_景深_散景 | 0.74 |
| [Octagrams](../deep-generated/shaders/tlVGDt-Octagrams.md) | tlVGDt | 535 | 主分类/图像后处理/Bloom_Glow | 0.71 |
| [Sand Rain](../deep-generated/shaders/wdGSzw-Sand_Rain.md) | wdGSzw | 209 | 主分类/图像后处理/像素_ASCII_低保真 | 0.71 |

### UI_游戏_教学

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Raymarching - Primitives](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | Xds3zN | 1671 | 主分类/UI_游戏_教学/教程_技法图鉴 | 0.95 |
| [Tribute - Journey!](../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) | ldlcRf | 773 | 主分类/UI_游戏_教学/小游戏 | 0.95 |
| [iResolution, iMouse, iDate, etc](../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) | llySRh | 356 | 主分类/UI_游戏_教学/字体_文字 | 0.91 |
| [sound - acid jam](../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) | ldfSW2 | 336 | 主分类/UI_游戏_教学/图标_界面 | 0.71 |
| [Iterations - inversion 2](../deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) | 4t3SzN | 121 | 主分类/UI_游戏_教学/交互演示 | 0.66 |

## 机器可读文件

- `generated/shader-taxonomy.json`: 每个 shader 的主分类路径、辅助路径、置信度和 evidence。
- `generated/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。
- `taxonomy-v2.json`: 分类树源定义。
