# Shadertoy 中文树形分类 v2

这份文件由 `npm run taxonomy:build` 生成，用于给 1000 个 shader 提供树形分类浏览入口。

## 原则

- 主分类只放一个 `视觉主体` 路径，回答“人看到的主要是什么”。
- `技术实现`、`运行能力`、`学习用途` 是多选辅助路径，用于筛选和 AI 检索。
- 主视觉分类主要来自标题、中文副标题、Shadertoy tags 和视觉摘要；辅助路径会结合原始描述、pass/input 结构和 preview 状态。
- 现有 `topics` 继续保留；本分类树用于更适合人类学习的层级浏览。

## 总览

- Shader 总数：1000
- 有主视觉分类：1000
- 平均辅助路径数：13.1

## 视觉主体一级分类

| 分类 | 数量 |
|---|---:|
| 自然与环境 | 146 |
| 宇宙与科幻 | 111 |
| 材质与物体 | 203 |
| 生物与角色 | 115 |
| 抽象与图案 | 165 |
| 图像后处理 | 92 |
| UI / 游戏 / 教学 | 168 |

## 分类树计数

### 视觉主体

- 视觉主体 (1000)
  - 自然与环境 (146)
    - 水体 (64)
      - 海面 / 海浪 (59)
      - 河流 / 湖泊 (5)
      - 水下 / 潜水感 (0)
      - 雨滴 / 玻璃水珠 (0)
      - 焦散 / 水光 (0)
    - 地形 (11)
      - 山脉 / 峡谷 (0)
      - 沙漠 / 荒原 (3)
      - 雪地 / 冰面 (5)
      - 洞穴 / 岩壁 (3)
    - 天空与大气 (68)
      - 云层 / 云海 (53)
      - 雾 / 烟霾 (8)
      - 日出日落 (2)
      - 极光 (5)
      - 大气散射 (0)
    - 植被 (3)
      - 森林 (1)
      - 草地 (1)
      - 花朵 / 植物 (1)
  - 宇宙与科幻 (111)
    - 星空 / 星系 (23)
    - 星云 (49)
    - 行星 / 卫星 (3)
    - 黑洞 / 引力 (3)
    - 飞船 / 太空结构 (0)
    - 能量场 / 激光 / 等离子 (33)
  - 材质与物体 (203)
    - 玻璃 / 水晶 / 宝石 (49)
    - 金属 / PBR 材质 (20)
    - 蜡质 / 皮肤 / 次表面散射 (16)
    - 液体 / 黏液 / 凝胶 (7)
    - 机械 / 齿轮 / 装置 (27)
    - 建筑 / 城市 / 室内 (84)
  - 生物与角色 (115)
    - 人物 / 人脸 (10)
    - 动物 / 怪物 (15)
    - 细胞 / 血管 / 有机结构 (68)
    - 骨骼 / 动作 / 程序角色 (22)
  - 抽象与图案 (165)
    - 分形 (47)
    - 万花筒 / 镜像 (5)
    - 平铺 / Truchet / Voronoi (28)
    - 几何阵列 (59)
    - 噪声纹理 (22)
    - 发光抽象 / 霓虹 (4)
  - 图像后处理 (92)
    - 模糊 / 景深 / 散景 (35)
    - Bloom / Glow (10)
    - CRT / VHS / 故障艺术 (9)
    - 水彩 / 素描 / 风格化 (14)
    - 像素 / ASCII / 低保真 (16)
    - 色彩校正 / Tone Mapping (8)
  - UI / 游戏 / 教学 (168)
    - 字体 / 文字 (35)
    - 图标 / 界面 (6)
    - 小游戏 (11)
    - 交互演示 (5)
    - 教程 / 技法图鉴 (111)

### 技术实现

- 技术实现 (7035)
  - 几何生成 (1257)
    - SDF / Raymarching (767)
    - 高度场追踪 (85)
    - 解析几何求交 (165)
    - 体素 / 网格遍历 (53)
    - 曲线 / 线段距离 (132)
    - 2D SDF 图形 (55)
  - 程序信号 (1426)
    - Hash / 随机 (368)
    - Value / Perlin / Simplex 噪声 (559)
    - fBM / 多层噪声 (209)
    - Domain Warping (40)
    - Voronoi / Cellular (70)
    - 分形 / 空间折叠 (180)
  - 渲染与材质 (1410)
    - 法线 / 阴影 / AO (521)
    - 反射 / 折射 / Fresnel (308)
    - PBR / BRDF (62)
    - 次表面散射 (52)
    - 体积渲染 (375)
    - 路径追踪 (92)
  - 后处理 (850)
    - Blur / Gaussian / Bokeh (189)
    - Bloom / Glow (210)
    - 色调映射 (224)
    - 抗锯齿 (145)
    - 色散 / RGB Shift (49)
    - CRT / Glitch / 扫描线 (33)
  - 状态与模拟 (799)
    - 多 Pass 管线 (291)
    - 反馈 Buffer (206)
    - 时间累积 (96)
    - 流体模拟 (106)
    - 粒子系统 (84)
    - 反应扩散 (10)
    - 元胞自动机 (6)
  - 音视频与输入 (1293)
    - 纹理采样 (452)
    - Cubemap (96)
    - 视频输入 (105)
    - 音乐 FFT (215)
    - Sound Pass 合成声音 (43)
    - 麦克风 / 摄像头 (53)
    - 键盘 (87)
    - 鼠标 (242)

### 运行能力

- 运行能力 (2149)
  - 可完整预览 (849)
  - 仅视觉预览 (75)
  - 依赖外部媒体 (517)
  - 缺失媒体资源 (76)
  - 依赖音频 (136)
  - 依赖摄像头 / 麦克风权限 (1)
  - 依赖键盘 / 鼠标交互 (293)
  - 依赖 Volume 资源 (155)
  - 本地预览异常待排查 (47)

### 学习用途

- 学习用途 (3880)
  - 入门教学 (210)
  - 技法图鉴 (77)
  - 可复用配方 (892)
  - 完整案例 (1000)
  - 高级复杂样本 (476)
  - 性能优化样本 (173)
  - 短代码 / Code Golf (77)
  - 多 Pass 工程结构 (414)
  - 音画同步样本 (284)
  - 版权受限，仅作学习索引 (277)

## 一级视觉分类代表样本

### 自然与环境

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Auroras](../deep-generated/shaders/XtGGRt-Auroras.md) | XtGGRt | 723 | 视觉主体 > 自然与环境 > 天空与大气 > 极光 | 0.85 |
| [Seascape](../deep-generated/shaders/Ms2SD1-Seascape.md) | Ms2SD1 | 2218 | 视觉主体 > 自然与环境 > 水体 > 海面 / 海浪 | 0.82 |
| [Xyptonjtroz](../deep-generated/shaders/4ts3z2-Xyptonjtroz.md) | 4ts3z2 | 453 | 视觉主体 > 自然与环境 > 地形 > 沙漠 / 荒原 | 0.71 |
| [Tree in the wind](../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | tdjyzz | 378 | 视觉主体 > 自然与环境 > 植被 > 森林 | 0.71 |
| [The sun, the sky and the clouds](../deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md) | tdSXzD | 229 | 视觉主体 > 自然与环境 > 天空与大气 > 极光 | 0.85 |

### 宇宙与科幻

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Protean clouds](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 3l23Rh | 1578 | 视觉主体 > 宇宙与科幻 > 星云 | 0.85 |
| [Sirenian Dawn](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | XsyGWV | 612 | 视觉主体 > 宇宙与科幻 > 星空 / 星系 | 0.79 |
| [Gargantua With HDR Bloom](../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | lstSRS | 489 | 视觉主体 > 宇宙与科幻 > 黑洞 / 引力 | 0.74 |
| [Flame](../deep-generated/shaders/MdX3zr-Flame.md) | MdX3zr | 868 | 视觉主体 > 宇宙与科幻 > 能量场 / 激光 / 等离子 | 0.71 |
| [Atmospheric Scattering Sample](../deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md) | lslXDr | 349 | 视觉主体 > 宇宙与科幻 > 行星 / 卫星 | 0.71 |

### 材质与物体

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Heartfelt](../deep-generated/shaders/ltffzl-Heartfelt.md) | ltffzl | 1086 | 视觉主体 > 材质与物体 > 玻璃 / 水晶 / 宝石 | 0.88 |
| [Fractal Land](../deep-generated/shaders/XsBXWt-Fractal_Land.md) | XsBXWt | 1067 | 视觉主体 > 材质与物体 > 建筑 / 城市 / 室内 | 0.88 |
| [Goo](../deep-generated/shaders/lllBDM-Goo.md) | lllBDM | 551 | 视觉主体 > 材质与物体 > 蜡质 / 皮肤 / 次表面散射 | 0.88 |
| [Rhodium liquid carbon](../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | llK3Dy | 729 | 视觉主体 > 材质与物体 > 液体 / 黏液 / 凝胶 | 0.79 |
| [molten bismuth](../deep-generated/shaders/WdVXWy-molten_bismuth.md) | WdVXWy | 469 | 视觉主体 > 材质与物体 > 金属 / PBR 材质 | 0.79 |

### 生物与角色

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [The Universe Within](../deep-generated/shaders/lscczl-The_Universe_Within.md) | lscczl | 645 | 视觉主体 > 生物与角色 > 细胞 / 血管 / 有机结构 | 0.95 |
| [Happy Jumping](../deep-generated/shaders/3lsSzf-Happy_Jumping.md) | 3lsSzf | 911 | 视觉主体 > 生物与角色 > 骨骼 / 动作 / 程序角色 | 0.88 |
| [Snail](../deep-generated/shaders/ld3Gz2-Snail.md) | ld3Gz2 | 798 | 视觉主体 > 生物与角色 > 动物 / 怪物 | 0.82 |
| [[SH18] Woman](../deep-generated/shaders/4tdcWS-_SH18_Woman.md) | 4tdcWS | 207 | 视觉主体 > 生物与角色 > 人物 / 人脸 | 0.82 |
| [Cubescape](../deep-generated/shaders/Msl3Rr-Cubescape.md) | Msl3Rr | 497 | 视觉主体 > 生物与角色 > 细胞 / 血管 / 有机结构 | 0.95 |

### 抽象与图案

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [expansive reaction-diffusion](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 4dcGW2 | 954 | 视觉主体 > 抽象与图案 > 噪声纹理 | 0.76 |
| [Mandelbrot Pattern Decoration](../deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) | ttscWn | 334 | 视觉主体 > 抽象与图案 > 分形 | 0.74 |
| [Creation by Silexars](../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | XsXXDn | 1351 | 视觉主体 > 抽象与图案 > 万花筒 / 镜像 | 0.71 |
| [Geodesic tiling](../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | llVXRd | 481 | 视觉主体 > 抽象与图案 > 平铺 / Truchet / Voronoi | 0.71 |
| [Multistep Fluid Simulation](../deep-generated/shaders/MdSczK-Multistep_Fluid_Simulation.md) | MdSczK | 257 | 视觉主体 > 抽象与图案 > 发光抽象 / 霓虹 | 0.66 |

### 图像后处理

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Paint streams](../deep-generated/shaders/WtfyDj-Paint_streams.md) | WtfyDj | 621 | 视觉主体 > 图像后处理 > 水彩 / 素描 / 风格化 | 0.74 |
| [Hex Glitch](../deep-generated/shaders/lfscD7-Hex_Glitch.md) | lfscD7 | 573 | 视觉主体 > 图像后处理 > CRT / VHS / 故障艺术 | 0.74 |
| [[2TC 15] Mystery Mountains](../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) | llsGW7 | 458 | 视觉主体 > 图像后处理 > 模糊 / 景深 / 散景 | 0.74 |
| [Octagrams](../deep-generated/shaders/tlVGDt-Octagrams.md) | tlVGDt | 535 | 视觉主体 > 图像后处理 > Bloom / Glow | 0.71 |
| [Sand Rain](../deep-generated/shaders/wdGSzw-Sand_Rain.md) | wdGSzw | 209 | 视觉主体 > 图像后处理 > 像素 / ASCII / 低保真 | 0.71 |

### UI / 游戏 / 教学

| Shader | ID | Likes | 主分类 | 置信度 |
|---|---|---:|---|---:|
| [Raymarching - Primitives](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | Xds3zN | 1671 | 视觉主体 > UI / 游戏 / 教学 > 教程 / 技法图鉴 | 0.95 |
| [iResolution, iMouse, iDate, etc](../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) | llySRh | 356 | 视觉主体 > UI / 游戏 / 教学 > 字体 / 文字 | 0.91 |
| [Chimera's Breath](../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 4tGfDW | 489 | 视觉主体 > UI / 游戏 / 教学 > 小游戏 | 0.74 |
| [Oblivion radar](../deep-generated/shaders/4s2SRt-Oblivion_radar.md) | 4s2SRt | 353 | 视觉主体 > UI / 游戏 / 教学 > 图标 / 界面 | 0.71 |
| [Radiance Cascades](../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) | mtlBzX | 184 | 视觉主体 > UI / 游戏 / 教学 > 交互演示 | 0.66 |

## 机器可读文件

- `generated/shader-taxonomy.json`: 每个 shader 的主视觉路径、辅助路径、置信度和 evidence。
- `generated/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。
- `taxonomy-v2.json`: 分类树源定义。
