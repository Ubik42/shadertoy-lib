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
- 平均辅助路径数：9.4

## 主分类一级分类

| 分类 | 数量 |
|---|---:|
| 自然与环境 | 169 |
| 宇宙与科幻 | 162 |
| 材质与物体 | 227 |
| 生物与角色 | 86 |
| 抽象与图案 | 132 |
| 图像后处理 | 121 |
| UI_游戏_教学 | 103 |

## 分类树计数

### 主分类

- 主分类 (1000)
  - 自然与环境 (169)
    - 水体 (39)
      - 海面_海浪 (32)
      - 河流_湖泊 (6)
      - 水下_潜水感 (0)
      - 雨滴_玻璃水珠 (0)
      - 焦散_水光 (1)
    - 地形 (70)
      - 山脉_峡谷 (57)
      - 沙漠_荒原 (1)
      - 雪地_冰面 (11)
      - 洞穴_岩壁 (1)
    - 天空与大气 (58)
      - 云层_云海 (24)
      - 雾_烟霾 (6)
      - 日出日落 (1)
      - 极光 (1)
      - 大气散射 (26)
    - 植被 (2)
      - 森林 (0)
      - 草地 (1)
      - 花朵_植物 (1)
  - 宇宙与科幻 (162)
    - 星空_星系 (11)
    - 星云 (13)
    - 行星_卫星 (40)
    - 黑洞_引力 (3)
    - 飞船_太空结构 (10)
    - 能量场_激光_等离子 (85)
  - 材质与物体 (227)
    - 玻璃_水晶_宝石 (29)
    - 金属_PBR 材质 (35)
    - 蜡质_皮肤_次表面散射 (9)
    - 液体_黏液_凝胶 (39)
    - 机械_装置_显示设备 (63)
    - 建筑_城市_室内 (52)
  - 生物与角色 (86)
    - 人物_人脸 (5)
    - 动物_怪物 (7)
    - 细胞_血管_有机结构 (64)
    - 骨骼_动作_程序角色 (10)
  - 抽象与图案 (132)
    - 分形 (28)
    - 万花筒_镜像 (5)
    - 平铺_Truchet_Voronoi (20)
    - 几何阵列 (55)
    - 噪声纹理 (18)
    - 发光抽象_霓虹 (6)
  - 图像后处理 (121)
    - 模糊_景深_散景 (32)
    - Bloom_Glow (15)
    - CRT_VHS_故障艺术 (4)
    - 水彩_素描_风格化 (44)
    - 像素_ASCII_低保真 (19)
    - 色彩校正_Tone Mapping (7)
  - UI_游戏_教学 (103)
    - 字体_文字 (18)
    - 图标_界面 (7)
    - 小游戏 (40)
    - 交互演示 (6)
    - 教程_技法图鉴 (32)

### 技术实现

- 技术实现 (9351)
  - 几何生成 (1361)
    - SDF_Raymarching (766)
    - 高度场追踪 (118)
    - 解析几何求交 (172)
    - 体素_网格遍历 (55)
    - 曲线_线段距离 (180)
    - 2D SDF 图形 (70)
  - 程序信号 (1500)
    - Hash_随机 (403)
    - Value_Perlin_Simplex 噪声 (563)
    - fBM_多层噪声 (205)
    - Domain Warping (51)
    - Voronoi_Cellular (75)
    - 分形_空间折叠 (203)
  - 渲染与材质 (1654)
    - 法线_阴影_AO (603)
    - 反射_折射_Fresnel (384)
    - PBR_BRDF (82)
    - 次表面散射 (50)
    - 体积渲染 (449)
    - 路径追踪 (86)
  - 后处理 (893)
    - Blur_Gaussian_Bokeh (141)
    - Bloom_Glow (216)
    - 色调映射 (244)
    - 抗锯齿 (189)
    - 色散_RGB Shift (64)
    - CRT_Glitch_扫描线 (39)
  - 状态与模拟 (925)
    - 多 Pass 管线 (303)
    - 反馈 Buffer (278)
    - 时间累积 (103)
    - 流体模拟 (119)
    - 粒子系统 (90)
    - 反应扩散 (19)
    - 元胞自动机 (13)
  - 音视频与输入 (1034)
    - 纹理采样 (431)
    - Cubemap (101)
    - 视频输入 (16)
    - 音乐 FFT (60)
    - Sound Pass 合成声音 (53)
    - 麦克风_摄像头 (1)
    - 键盘 (95)
    - 鼠标 (277)
  - 运行能力 (1984)
    - 可完整预览 (914)
    - 仅视觉预览 (86)
    - 依赖外部媒体 (493)
    - 缺失媒体资源 (0)
    - 依赖音频 (102)
    - 依赖摄像头_麦克风权限 (1)
    - 依赖键盘_鼠标交互 (323)
    - 依赖 Volume 资源 (15)
    - 本地预览异常待排查 (50)

## 一级主分类代表样本

### 自然与环境

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Clouds](../deep-generated/shaders/XslGRr-Clouds.md) | XslGRr | 1613 | 主分类/自然与环境/天空与大气/大气散射 | 0.95 |
| [Selfie Girl](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | WsSBzh | 649 | 主分类/自然与环境/地形/雪地_冰面 | 0.95 |
| [[4k] Sync Cord - Revision 2020](../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) | Ws2cDD | 189 | 主分类/自然与环境/水体/河流_湖泊 | 0.85 |
| [rosace 3c](../deep-generated/shaders/Ms3SzB-rosace_3c.md) | Ms3SzB | 223 | 主分类/自然与环境/植被/花朵_植物 | 0.71 |
| [Auroras](../deep-generated/shaders/XtGGRt-Auroras.md) | XtGGRt | 723 | 主分类/自然与环境/天空与大气/大气散射 | 0.95 |

### 宇宙与科幻

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 主分类/宇宙与科幻/能量场_激光_等离子 | 0.95 |
| [[NV15] Space Curvature](../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | llj3Rz | 642 | 主分类/宇宙与科幻/行星_卫星 | 0.95 |
| [Starship [320]](../deep-generated/shaders/l3cfW4-Starship_320_.md) | l3cfW4 | 408 | 主分类/宇宙与科幻/飞船_太空结构 | 0.95 |
| [galaxy spirals: ellipmod +Perlin](../deep-generated/shaders/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) | Ms3czX | 116 | 主分类/宇宙与科幻/星空_星系 | 0.95 |
| [Star Nest](../deep-generated/shaders/XlfGRj-Star_Nest.md) | XlfGRj | 1172 | 主分类/宇宙与科幻/星云 | 0.85 |

### 材质与物体

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 主分类/材质与物体/玻璃_水晶_宝石 | 0.95 |
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 主分类/材质与物体/机械_装置_显示设备 | 0.95 |
| [expansive reaction-diffusion](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 4dcGW2 | 954 | 主分类/材质与物体/液体_黏液_凝胶 | 0.95 |
| [Voxel Edges](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 4dfGzs | 772 | 主分类/材质与物体/建筑_城市_室内 | 0.95 |
| [Neural Stanford Bunny (5 kb)](../deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) | wtVyWK | 350 | 主分类/材质与物体/金属_PBR 材质 | 0.95 |

### 生物与角色

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [The Universe Within](../deep-generated/shaders/lscczl-The_Universe_Within.md) | lscczl | 645 | 主分类/生物与角色/细胞_血管_有机结构 | 0.95 |
| [Lightsaber Duel](../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) | lsVXRh | 210 | 主分类/生物与角色/骨骼_动作_程序角色 | 0.88 |
| [Snail](../deep-generated/shaders/ld3Gz2-Snail.md) | ld3Gz2 | 798 | 主分类/生物与角色/动物_怪物 | 0.82 |
| [[SH18] Woman](../deep-generated/shaders/4tdcWS-_SH18_Woman.md) | 4tdcWS | 207 | 主分类/生物与角色/人物_人脸 | 0.82 |
| [Cubescape](../deep-generated/shaders/Msl3Rr-Cubescape.md) | Msl3Rr | 497 | 主分类/生物与角色/细胞_血管_有机结构 | 0.95 |

### 抽象与图案

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Main Sequence Star](../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 4dXGR4 | 482 | 主分类/抽象与图案/噪声纹理 | 0.95 |
| [Playing marble](../deep-generated/shaders/MtX3Ws-Playing_marble.md) | MtX3Ws | 794 | 主分类/抽象与图案/分形 | 0.74 |
| [Creation by Silexars](../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | XsXXDn | 1351 | 主分类/抽象与图案/万花筒_镜像 | 0.71 |
| [Perspex Web Lattice](../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) | Mld3Rn | 602 | 主分类/抽象与图案/平铺_Truchet_Voronoi | 0.71 |
| [Multistep Fluid Simulation](../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) | MdSczK | 257 | 主分类/抽象与图案/发光抽象_霓虹 | 0.66 |

### 图像后处理

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Shader Art Coding Introduction](../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | mtyGWy | 1070 | 主分类/图像后处理/水彩_素描_风格化 | 0.95 |
| [Hex Glitch](../deep-generated/shaders/lfscD7-Hex_Glitch.md) | lfscD7 | 573 | 主分类/图像后处理/CRT_VHS_故障艺术 | 0.74 |
| [Discoteq 2](../deep-generated/shaders/DtXfDr-Discoteq_2.md) | DtXfDr | 324 | 主分类/图像后处理/模糊_景深_散景 | 0.74 |
| [Octagrams](../deep-generated/shaders/tlVGDt-Octagrams.md) | tlVGDt | 535 | 主分类/图像后处理/Bloom_Glow | 0.71 |
| [Sand Rain](../deep-generated/shaders/wdGSzw-Sand_Rain.md) | wdGSzw | 209 | 主分类/图像后处理/像素_ASCII_低保真 | 0.71 |

### UI_游戏_教学

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Raymarching - Primitives](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | Xds3zN | 1671 | 主分类/UI_游戏_教学/教程_技法图鉴 | 0.95 |
| [Tribute - Journey!](../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) | ldlcRf | 773 | 主分类/UI_游戏_教学/小游戏 | 0.95 |
| [Wythoff explorer](../deep-generated/shaders/Md3yRB-Wythoff_explorer.md) | Md3yRB | 345 | 主分类/UI_游戏_教学/交互演示 | 0.95 |
| [iResolution, iMouse, iDate, etc](../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) | llySRh | 356 | 主分类/UI_游戏_教学/字体_文字 | 0.91 |
| [sound - acid jam](../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) | ldfSW2 | 336 | 主分类/UI_游戏_教学/图标_界面 | 0.71 |

## 机器可读文件

- `generated/shader-taxonomy.json`: 每个 shader 的主分类路径、辅助路径、置信度和 evidence。
- `generated/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。
- `taxonomy-v2.json`: 分类树源定义。
