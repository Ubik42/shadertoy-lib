# 1000 个 Shader 学习分类总览

生成时间：2026-07-13T09:18:07.666Z

这份文档是给人看的单文件学习分类一览。每个 shader 只出现一次，按“学习阶段 -> 学习章节 -> shader”组织；它比按热度排序的附录更适合检查分类是否合理。

- Shader 总数：1000
- 已有学习分类：1000
- 已人工覆盖记录：1000
- 主线分类：学习主分类
- 辅助信息：视觉主类、技术标签数量、运行能力、分类疑点

## 图例

| 字段 | 含义 |
|---|---|
| 难度 | 1 入门，5 封顶复杂案例 |
| 角色 | 教程、参考、核心、案例、进阶、封顶 |
| 疑点 | 自动审计发现的分类复核点；没有疑点不代表最终完美，只代表没有命中当前规则 |

## 1. 基础语言：坐标、形状、随机与读代码（120）

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

### 坐标系统、时间驱动与调色（8）

掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 9 | Shader Art Coding Introduction | shader art 入门型发光图案 | 1/教程/99 | UI_游戏_教学/教程_技法图鉴 | 7 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 34 | GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | 1/教程/99 | UI_游戏_教学/教程_技法图鉴 | 11 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md23DV-GLSL_2D_Tutorials.md) |
| 43 | Palettes | 余弦调色板公式演示 shader | 1/教程/98 | 图像后处理/色彩校正_Tone Mapping | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ll2GD3-Palettes.md) |
| 165 | [SIG2014] - Total Noob | 极坐标入门 shader | 1/教程/92 | 图像后处理/Bloom_Glow | 5 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 223 | Will it blend | 颜色插值方式对比 shader | 2/参考/95 | 抽象与图案/几何阵列 | 3 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsdGzN-Will_it_blend.md) |
| 369 | Smooth HSV | 平滑 HSV 转 RGB 的颜色空间演示 | 1/教程/92 | 抽象与图案/几何阵列 | 2 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsS3Wc-Smooth_HSV.md) |
| 938 | Glossy Gradients | 极简迭代余弦渐变 shader | 1/案例/82 | UI_游戏_教学/图标_界面 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lX2GDR-Glossy_Gradients.md) |
| 951 | Sphere mappings | 球面 UV/投影方案对比 shader | 2/教程/92 | 宇宙与科幻/行星_卫星 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sjXW1-Sphere_mappings.md) |

### 2D 形状函数、mask 与抗锯齿（63）

用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 78 | 2d signed distance functions | 2D SDF 教程型 shader | 2/教程/96 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dfXDn-2d_signed_distance_functions.md) |
| 110 | Triangle Grid Contouring | 三角网格等值线绘制实验 | 3/案例/87 | 图像后处理/水彩_素描_风格化 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtfGDX-Triangle_Grid_Contouring.md) |
| 111 | Bubbles | 极简二维气泡动画 | 1/教程/84 | 抽象与图案/几何阵列 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dl3zn-Bubbles.md) |
| 122 | isovalues 3 | 短小的噪声等值线反馈 shader | 3/核心/88 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfczS-isovalues_3.md) |
| 133 | Raymarched Hexagonal Truchet | 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 3/核心/88 | 抽象与图案/平铺_Truchet_Voronoi | 13 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4td3zj-Raymarched_Hexagonal_Truchet.md) |
| 141 | Discoteq 2 | 18 行的极简发光线条 shader | 1/教程/85 | 图像后处理/模糊_景深_散景 | 3 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtXfDr-Discoteq_2.md) |
| 153 | square wave | Fourier epicycle 方波/三角波构造示意 shader | 2/教程/88 | 自然与环境/水体/海面_海浪 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tXSzM-square_wave.md) |
| 173 | Hexagons - distance | 二维六边形距离函数演示 | 2/教程/94 | UI_游戏_教学/小游戏 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd2GR3-Hexagons_-_distance.md) |
| 179 | Fovea detector | 用于观察中央凹视觉范围的感知实验 shader | 1/案例/83 | 抽象与图案/几何阵列 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dsXzM-Fovea_detector.md) |
| 204 | Hexagonal Maze Flow | 六边形 Truchet 迷宫 shader | 3/核心/90 | 材质与物体/机械_装置_显示设备 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llSyDh-Hexagonal_Maze_Flow.md) |
| 216 | NEON LOVE | 二次贝塞尔 SDF 霓虹心形 shader | 2/教程/90 | 图像后处理/Bloom_Glow | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdK3Dz-NEON_LOVE.md) |
| 221 | Hex marching | 六边形平面层叠出来的霓虹隧道 shader | 3/核心/88 | 图像后处理/模糊_景深_散景 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NdKyDw-Hex_marching.md) |
| 227 | Smiley Tutorial | 2D 卡通笑脸绘制教程 shader | 2/教程/95 | UI_游戏_教学/教程_技法图鉴 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXcWn-Smiley_Tutorial.md) |
| 233 | glow shader test 2 | 极坐标噪声驱动的发光环测试 shader | 2/教程/86 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dSfDK-glow_shader_test_2.md) |
| 258 | DVD Bounce | 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | 2/案例/86 | 自然与环境/水体/海面_海浪 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtcSzN-DVD_Bounce.md) |
| 292 | rosace 3c | 短代码极坐标花结 shader | 2/案例/86 | 自然与环境/植被/花朵_植物 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms3SzB-rosace_3c.md) |
| 306 | Circle pattern | 交错双网格程序图案 | 2/核心/88 | 抽象与图案/几何阵列 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lss3Df-Circle_pattern.md) |
| 323 | [SH2014] Cellular | 简洁的 2D 细胞图案动画 | 1/教程/84 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2GDd-_SH2014_Cellular.md) |
| 325 | Weird Truchet \| New Keyboard | log-polar Truchet 图案练习 | 3/核心/88 | 抽象与图案/万花筒_镜像 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 329 | Supah frosted glass | 极简 frosted glass 遮罩实验 | 1/教程/84 | 材质与物体/玻璃_水晶_宝石 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tyyDy-Supah_frosted_glass.md) |
| 341 | Overly satisfying | 极坐标同心弧动画 shader | 2/核心/87 | 材质与物体/机械_装置_显示设备 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mts3zM-Overly_satisfying.md) |
| 344 | Isoline triangle | fwidth 等值线三角图案 shader | 3/教程/92 | 自然与环境/地形/山脉_峡谷 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xt3yDS-Isoline_triangle.md) |
| 364 | Pretty Hip | 极简 2D 菱形方格动效 | 1/案例/84 | 抽象与图案/几何阵列 | 3 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsBfRW-Pretty_Hip.md) |
| 385 | Shiny Circle | 低复杂度的 2D 发光圆环 | 1/教程/85 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltBXRc-Shiny_Circle.md) |
| 400 | Segmented spiral whirlpool | 短小的极坐标分段 SDF 漩涡 | 2/案例/86 | 抽象与图案/发光抽象_霓虹 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ctcRl-Segmented_spiral_whirlpool.md) |
| 410 | Bokeh Paralax | 程序化 2D bokeh 背景 | 2/案例/86 | 图像后处理/模糊_景深_散景 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s2yW1-Bokeh_Paralax.md) |
| 415 | Bandlimited Synthesis 1 | 余弦调色函数的带限合成示例 | 3/教程/92 | 图像后处理/像素_ASCII_低保真 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtScDt-Bandlimited_Synthesis_1.md) |
| 424 | Heart - 2D | 极简 2D 心形公式 shader | 1/教程/88 | 抽象与图案/几何阵列 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGRn-Heart_-_2D.md) |
| 429 | Smooth Noise Contours | 单 pass 的抗锯齿噪声等高线 shader | 3/教程/92 | 自然与环境/地形/山脉_峡谷 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldscWH-Smooth_Noise_Contours.md) |
| 442 | Ring Twister | 完全 2D 的扭转环带 shader | 2/核心/89 | 抽象与图案/几何阵列 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xt23z3-Ring_Twister.md) |
| 478 | ice and fire | 抖动三角晶格着色器 | 3/教程/90 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdfBzl-ice_and_fire.md) |
| 479 | Smooth Voronoi Contours | 平滑 Voronoi 等值线示例 | 3/教程/91 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sdXDX-Smooth_Voronoi_Contours.md) |
| 486 | cube wave 3 | 极简的线框立方体波 | 1/教程/86 | 自然与环境/水体/海面_海浪 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcSGDD-cube_wave_3.md) |
| 487 | Jeweled Vortex | 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 3/核心/88 | 材质与物体/玻璃_水晶_宝石 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdjfDc-Jeweled_Vortex.md) |
| 511 | Bezier - Signed Distance | 二次 Bezier SDF 的教学实现 | 3/教程/96 | 抽象与图案/几何阵列 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltXSDB-Bezier_-_Signed_Distance.md) |
| 522 | Isometric City 2.5D | 纯 2D 片元实现的等距城市 | 4/核心/91 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MljXzz-Isometric_City_2.5D.md) |
| 552 | Waves | 极简发光波形 shader | 1/案例/86 | 自然与环境/水体/海面_海浪 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dsGzH-Waves.md) |
| 558 | Cyberspace data warehouse | hex grid 到等距 cube 的赛博数据仓库 shader | 3/核心/90 | 生物与角色/细胞_血管_有机结构 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NlK3Wt-Cyberspace_data_warehouse.md) |
| 560 | Filtered grid (box, 2D) | 解析抗锯齿程序化网格教学 shader | 3/教程/96 | 图像后处理/像素_ASCII_低保真 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtBfzz-Filtered_grid_box_2D_.md) |
| 586 | A Spiral of Circles | 极简螺旋圆点动画 shader | 1/教程/87 | 抽象与图案/几何阵列 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md2yWR-A_Spiral_of_Circles.md) |
| 587 | tiles, interesting patterns | 短小的旋转 tile pattern shader | 1/案例/86 | 抽象与图案/平铺_Truchet_Voronoi | 3 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mdBSRt-tiles_interesting_patterns.md) |
| 611 | 70s Melt | 正弦迭代 warp 的迷幻色场 | 2/案例/86 | 图像后处理/色彩校正_Tone Mapping | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsX3zl-70s_Melt.md) |
| 625 | Planetary gears | 2D 程序齿轮动画 | 2/教程/91 | 宇宙与科幻/行星_卫星 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsGczV-Planetary_gears.md) |
| 657 | Straight Flagstone Tiles | 非对称矩形石板 tiling shader | 3/教程/92 | 材质与物体/布料_织物_软体 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tKGRc-Straight_Flagstone_Tiles.md) |
| 694 | Favela | “六边形网格里的等距城市生成器” | 4/核心/92 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldGcDh-Favela.md) |
| 703 | Synth waves | 由 simplex noise 驱动的彩色波形线场 shader | 1/案例/84 | 自然与环境/水体/海面_海浪 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wts3DB-Synth_waves.md) |
| 706 | wave greek frieze 5 (animated) | 极坐标螺旋饰带 shader | 2/案例/86 | 生物与角色/细胞_血管_有机结构 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtSBDK-wave_greek_frieze_5_animated_.md) |
| 730 | Glorious Line Algorithm | 面向实用绘制的 2D SDF 线段库示例 | 2/教程/93 | UI_游戏_教学/小游戏 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tc3DX-Glorious_Line_Algorithm.md) |
| 736 | Snow (as shown in sweden) | 无状态的 2D 多层降雪 shader | 1/案例/83 | 自然与环境/地形/雪地_冰面 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdt3Df-Snow_as_shown_in_sweden_.md) |
| 738 | Time Coordinates | Doctor Who 风格的时间坐标线框 shader | 2/案例/85 | 材质与物体/机械_装置_显示设备 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd2XWR-Time_Coordinates.md) |
| 747 | crumpledWave | 极简坐标反馈 shader | 1/案例/82 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3ttSzr-crumpledWave.md) |
| 764 | Flower of life RGB | 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader | 1/案例/84 | 生物与角色/细胞_血管_有机结构 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dGGzc-Flower_of_life_RGB.md) |
| 790 | Smoothsteps | smoothstep 家族函数的可视化教材 shader | 1/教程/93 | UI_游戏_教学/图标_界面 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/st2BRd-Smoothsteps.md) |
| 813 | [SIG15] sigmoids n sines | 纯数学 2D procedural 条目 | 2/案例/89 | 材质与物体/液体_黏液_凝胶 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 841 | Deform - square tunnel | 2D 方形 tunnel 平面变形 shader | 1/案例/84 | 材质与物体/金属_PBR 材质 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms2SWW-Deform_-_square_tunnel.md) |
| 844 | Fourier - interpolation | 很适合作教学的 DFT 曲线插值 shader | 3/教程/95 | 抽象与图案/几何阵列 | 3 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lGSDw-Fourier_-_interpolation.md) |
| 854 | Hexagon X5 | log-polar 六边形 Truchet 图案 shader | 2/核心/88 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4cVfWG-Hexagon_X5.md) |
| 930 | 2D SDF Toy | 2D SDF 调试与教学 shader | 2/教程/93 | 抽象与图案/几何阵列 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsyGRW-2D_SDF_Toy.md) |
| 934 | filtered checker (box, 2D) | 程序棋盘格解析滤波教学 shader | 3/教程/93 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcSz2-filtered_checker_box_2D_.md) |
| 943 | smoke rings | 2D 程序烟环 | 2/案例/88 | 图像后处理/水彩_素描_风格化 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dVXDt-smoke_rings.md) |
| 959 | Light Circles | 19 行极简日食 halo shader | 1/案例/82 | 宇宙与科幻/行星_卫星 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlyGzW-Light_Circles.md) |
| 967 | Smoothstep Integral | 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 3/教程/90 | 材质与物体/液体_黏液_凝胶 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sdBSWc-Smoothstep_Integral.md) |
| 979 | Glowing Offset Triangles | 程序化发光三角裂缝 shader | 3/核心/90 | 自然与环境/火焰_烟火 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/flt3zl-Glowing_Offset_Triangles.md) |

### Hash、随机、噪声与 fBM（44）

理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 22 | Hash without Sine | 跨平台 hash 函数工具 shader | 2/参考/97 | 抽象与图案/噪声纹理 | 8 | P2:视觉主分类低置信度；P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4djSRW-Hash_without_Sine.md) |
| 25 | 2D Clouds | 轻量 2D 程序云 shader | 2/教程/87 | 自然与环境/天空与大气/云层_云海 | 9 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tdSWr-2D_Clouds.md) |
| 41 | Warping - procedural 2 | IQ 的 domain warping 教学型 shader | 3/教程/96 | 抽象与图案/噪声纹理 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsl3RH-Warping_-_procedural_2.md) |
| 68 | Noise animation - Electric | 二维电场噪声动画 | 3/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldlXRS-Noise_animation_-_Electric.md) |
| 77 | Voronoi - distances | 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 2/教程/95 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldl3W8-Voronoi_-_distances.md) |
| 94 | Base warp fBM | domain-warped fBM 基础纹理 | 2/教程/95 | 材质与物体/液体_黏液_凝胶 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdG3Rd-Base_warp_fBM.md) |
| 106 | Digital Brain | Voronoi 科技网络纹理 | 2/核心/90 | 生物与角色/细胞_血管_有机结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sl3Dr-Digital_Brain.md) |
| 117 | Warping - procedural 1 | 经典二维域扭曲纹理 | 3/教程/96 | 抽象与图案/噪声纹理 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s23zz-Warping_-_procedural_1.md) |
| 126 | Voronoise | Voronoi 与噪声之间的连续泛化函数 | 2/教程/96 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd23Dh-Voronoise.md) |
| 210 | Hash Functions for GPU Rendering | GPU hash 函数论文配套可视化 shader | 2/参考/97 | UI_游戏_教学/教程_技法图鉴 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 235 | Dynamism | “噪声梯度的散度”可视化 shader | 4/进阶/89 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtKSWW-Dynamism.md) |
| 279 | Noise animation - Lava | 基于 flow noise 的二维熔岩动画 | 3/教程/93 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXRS-Noise_animation_-_Lava.md) |
| 283 | Noise - value - 3D | MIT 许可的 3D value noise 教程 shader | 2/教程/96 | UI_游戏_教学/教程_技法图鉴 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGzS-Noise_-_value_-_3D.md) |
| 286 | Noise animation - Flow | 归一化向量场驱动的 flow-noise 螺旋火焰 shader | 3/教程/91 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdlXRS-Noise_animation_-_Flow.md) |
| 311 | 1D, 2D & 3D Value Noise | value noise 教学 shader | 2/教程/97 | 抽象与图案/噪声纹理 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 324 | noise distributions | 随机分布教学 shader | 2/教程/95 | 图像后处理/模糊_景深_散景 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ssXRX-noise_distributions.md) |
| 403 | Warping - procedural 4 | 经典 2D FBM domain warping 示例 | 3/教程/94 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSXzz-Warping_-_procedural_4.md) |
| 412 | Vorocracks marble | Voronoi 裂纹 marble 纹理 | 3/核心/89 | 抽象与图案/分形 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs3fR4-Vorocracks_marble.md) |
| 428 | Analytic Normals 3D | 3D value noise 解析法线教学 shader | 4/教程/94 | 图像后处理/像素_ASCII_低保真 | 10 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XttSz2-Analytic_Normals_3D.md) |
| 431 | Noise Lab (3D) | 3D noise lab 教学 shader | 2/教程/96 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sc3z2-Noise_Lab_3D_.md) |
| 441 | Quasi Infinite Zoom Voronoi | Voronoi 版 quasi infinite zoom s... | 3/核心/92 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md) |
| 448 | Spherical voronoi | 球面 Voronoi 分布算法可视化 | 3/教程/90 | 生物与角色/细胞_血管_有机结构 | 10 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtBGRD-Spherical_voronoi.md) |
| 453 | Tileable Perlin-Worley 3D | 用于体积云的 tileable 3D Perlin-Worle... | 4/参考/96 | 自然与环境/天空与大气/云层_云海 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 474 | Fractal Tiling | 六层随机 cell tiling | 1/教程/88 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ml2GWy-Fractal_Tiling.md) |
| 491 | Voronoi - basic | 最小 2D Voronoi/Worley 教学 shader | 1/教程/96 | UI_游戏_教学/教程_技法图鉴 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MslGD8-Voronoi_-_basic.md) |
| 535 | Rounded Voronoi Borders | 圆角 Voronoi 边界材质 | 3/教程/91 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ll3GRM-Rounded_Voronoi_Borders.md) |
| 613 | Noise - value - 2D | 这是一个 2D value noise 教学 shader | 1/教程/96 | 抽象与图案/分形 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsf3WH-Noise_-_value_-_2D.md) |
| 634 | Rorschach test | 镜像阈值噪声生成墨迹图案的 shader | 2/教程/89 | 图像后处理/水彩_素描_风格化 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md33zB-Rorschach_test.md) |
| 637 | Noise - gradient - 2D | gradient noise 教学 shader | 1/教程/96 | 抽象与图案/分形 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdXGW8-Noise_-_gradient_-_2D.md) |
| 652 | 3d simplex noise | MIT 许可的 3D simplex noise 教学 shader | 2/教程/96 | 自然与环境/天空与大气/云层_云海 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsX3zB-3d_simplex_noise.md) |
| 653 | Swirly Thing | Curl noise 纹理流动 shader | 3/核心/90 | 材质与物体/液体_黏液_凝胶 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s23WK-Swirly_Thing.md) |
| 671 | 3D Cellular Tiling | 用可重复 cellular tile 伪造 3D Vorono... | 4/核心/91 | 材质与物体/蜡质_皮肤_次表面散射 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3Szs-3D_Cellular_Tiling.md) |
| 681 | Blocks | 纹理化二维 Voronoi 方块 shader | 3/核心/90 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsSGRc-Blocks.md) |
| 734 | Soap bubbles 2D | 绿色背景上的多层透明肥皂泡 | 3/核心/90 | 生物与角色/细胞_血管_有机结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llsSDf-Soap_bubbles_2D.md) |
| 741 | Noise Flow Lines | 二维噪声流线实时近似方案 | 3/核心/91 | 抽象与图案/流线_场线 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsyfDV-Noise_Flow_Lines.md) |
| 791 | Visualizing Curl Noise | “curl 场驱动坐标反馈”的视觉化样本 | 4/核心/94 | UI_游戏_教学/教程_技法图鉴 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mlsSWH-Visualizing_Curl_Noise.md) |
| 802 | A faster triangle noise | 随机分布可视化 shader | 2/教程/94 | 抽象与图案/几何阵列 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t2SDh-A_faster_triangle_noise.md) |
| 808 | Voronoi - metrics | 展示 Voronoi 距离度量影响的基础 shader | 1/教程/92 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSGRc-Voronoi_-_metrics.md) |
| 826 | Noise 3D Fly Through | 三维噪声等值面飞行 raymarch shader | 3/核心/89 | 自然与环境/地形/山脉_峡谷 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ddXW4-Noise_3D_Fly_Through.md) |
| 861 | Gradient Flow | 纯 2D mesh gradient / wave warp... | 1/案例/84 | 自然与环境/水体/海面_海浪 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdyczG-Gradient_Flow.md) |
| 885 | Noise - simplex - 2D | 二维 simplex noise 与四层分形噪声教学案例 | 1/教程/95 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msf3WH-Noise_-_simplex_-_2D.md) |
| 906 | Voronoi - smooth | smooth Voronoi 教学 shader | 1/教程/94 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldB3zc-Voronoi_-_smooth.md) |
| 927 | Beautypi | 居中的程序化虹膜/眼睛 logo | 1/案例/84 | 抽象与图案/噪声纹理 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsfGRr-Beautypi.md) |
| 974 | Noise Holes | 把 simplex noise 转成“彩色纸层洞”的 2D s... | 2/教程/88 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdyXz3-Noise_Holes.md) |

### 读 ShaderToy 工程、拆函数与调试（5）

建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 91 | [SH17C] Raymarching tutorial | 完全用 Shadertoy 实现的 raymarching 交互教程 | 3/教程/100 | UI_游戏_教学/教程_技法图鉴 | 11 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 152 | Raymarching in Raymarching | 把 raymarching 过程本身 raymarch 出来的... | 3/教程/95 | 抽象与图案/几何阵列 | 2 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlSGWy-Raymarching_in_Raymarching.md) |
| 395 | SDF Tracing Visualization | 用于解释 SDF sphere tracing 的可视化 sh... | 3/教程/96 | 抽象与图案/几何阵列 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXD8-SDF_Tracing_Visualization.md) |
| 646 | [SH17C] Let's Make A Ray Marcher | 交互式 raymarching 教程 shader | 3/教程/97 | UI_游戏_教学/教程_技法图鉴 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 711 | 2D Vector Field Flow | 矢量场/速度场可视化工具 | 2/教程/91 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s23DG-2D_Vector_Field_Flow.md) |

## 2. 程序几何：射线、SDF、高度场、体素与空间折叠（234）

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

### 相机射线与解析几何求交（18）

掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 12 | Cube lines | 可配置的发光线条立方体 shader | 3/核心/88 | 抽象与图案/流线_场线 | 9 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NslGRN-Cube_lines.md) |
| 148 | Starry planes | CC0 的星形平面隧道 | 2/教程/87 | 宇宙与科幻/星空_星系 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MfjyWK-Starry_planes.md) |
| 314 | Ray Tracing - Primitives | ray-primitive intersection 函数库加... | 5/参考/96 | UI_游戏_教学/教程_技法图鉴 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 382 | Da Rasterizer | 手写极简 rasterizer shader | 2/教程/89 | 抽象与图案/几何阵列 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsjSzz-Da_Rasterizer.md) |
| 391 | Rasterizer - Object | 片元着色器实现的软件三角形光栅器 | 4/参考/92 | 材质与物体/金属_PBR 材质 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slGzn-Rasterizer_-_Object.md) |
| 536 | Sphere - antialias | 解析球体抗锯齿 demo | 4/教程/93 | 图像后处理/像素_ASCII_低保真 | 8 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsSSWV-Sphere_-_antialias.md) |
| 608 | sphere intersect pub | 解析球体交点加 procedural 热流纹理的 shader | 3/案例/88 | 宇宙与科幻/能量场_激光_等离子 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfBRH-sphere_intersect_pub.md) |
| 629 | Sphere - projection | 解析投影教学 shader | 3/教程/94 | 图像后处理/像素_ASCII_低保真 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdBGzd-Sphere_-_projection.md) |
| 654 | Annotated Ray Tracing | 带大量注释的基础 ray tracing 教学 shader | 2/教程/95 | 抽象与图案/几何阵列 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ljGRd-Annotated_Ray_Tracing.md) |
| 712 | Repelling | 解析球体渲染和简易碰撞排斥案例 | 3/核心/91 | 抽象与图案/噪声纹理 | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdjXWK-Repelling.md) |
| 732 | Traced Minkowski Tube | 解析求交的圆角方形 tunnel shader | 3/教程/92 | 图像后处理/水彩_素描_风格化 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lSXzh-Traced_Minkowski_Tube.md) |
| 755 | CoordSys - intersection | 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 2/教程/95 | 图像后处理/Bloom_Glow | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsfGDB-CoordSys_-_intersection.md) |
| 824 | Stop Motion Fox | “shader 内嵌低模网格 + buffer 顶点动画 +... | 5/参考/95 | 自然与环境/地形/雪地_冰面 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dXGWB-Stop_Motion_Fox.md) |
| 835 | Robotic Arm Hunting Lights | 解析 ray tracer 版的 Shadertoy 机械臂场景 | 5/参考/94 | 材质与物体/机械_装置_显示设备 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 874 | Curved Surface Reflection | 交互式 2D 曲面反射模拟 shader | 4/核心/90 | UI_游戏_教学/图标_界面 | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msjXDR-Curved_Surface_Reflection.md) |
| 881 | Stateless Fight | 无历史状态的多球碰撞渲染案例 | 3/核心/88 | 图像后处理/模糊_景深_散景 | 12 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tslGz7-Stateless_Fight.md) |
| 918 | Raytraced Swept BSpline Surfaces | 解析求交的 B-spline 旋转曲面器皿案例 | 5/参考/95 | 材质与物体/液体_黏液_凝胶 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 921 | Raytraced Quartic Surface | 解析四次曲面 ray tracing shader | 5/参考/96 | 材质与物体/建筑_城市_室内 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsGyDh-Raytraced_Quartic_Surface.md) |

### SDF 基元、布尔组合与 Raymarching（91）

理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 2 | Raymarching - Primitives | SDF/raymarching 基元图鉴 | 2/参考/100 | UI_游戏_教学/教程_技法图鉴 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xds3zN-Raymarching_-_Primitives.md) |
| 13 | Happy Jumping | 用 SDF 搭出的软体卡通角色动画 | 3/案例/82 | 自然与环境/地形/山脉_峡谷 | 6 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3lsSzf-Happy_Jumping.md) |
| 49 | 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | 4/案例/86 | 材质与物体/建筑_城市_室内 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cs2GWD-20221105_inercia_intended_one.md) |
| 84 | CineShader Lava | 简洁的 CineShader raymarch 模板 | 2/核心/89 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sySRK-CineShader_Lava.md) |
| 88 | Abstract Corridor | 抽象破碎隧道 raymarch | 3/核心/89 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlXSWX-Abstract_Corridor.md) |
| 104 | Warped Extruded Skewed Grid | 扭曲的挤出网格飞行通道 | 3/核心/88 | 材质与物体/建筑_城市_室内 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 120 | Neural Stanford Bunny (5 kb) | 用隐式神经网络压缩的 Stanford Bunny | 4/进阶/88 | 材质与物体/金属_PBR 材质 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 138 | Neon Lit Hexagons | 实时 raymarch 的霓虹六边形科幻地面 | 4/核心/88 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsVfz1-Neon_Lit_Hexagons.md) |
| 143 | HOWTO: Ray Marching | ray marching 入门教学 shader | 3/教程/98 | UI_游戏_教学/教程_技法图鉴 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XllGW4-HOWTO_Ray_Marching.md) |
| 145 | h e e e l i x | 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | 4/核心/89 | 图像后处理/水彩_素描_风格化 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sVczV-h_e_e_e_l_i_x.md) |
| 170 | Fish swimming | 用骨架式 SDF 建模的游鱼 shader | 4/核心/90 | 生物与角色/动物_怪物 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldj3Dm-Fish_swimming.md) |
| 171 | Trippy Triangle | 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | 3/案例/87 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fslcDS-Trippy_Triangle.md) |
| 172 | Full Spectrum Cyber | 赛博蜂巢隧道 shader | 4/核心/88 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XcXXzS-Full_Spectrum_Cyber.md) |
| 185 | Dolphin | 无模型的程序化海豚 shader | 4/核心/91 | 材质与物体/液体_黏液_凝胶 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sS3zG-Dolphin.md) |
| 195 | ED-209 | 用 SDF 手工建模的 ED-209 机器人 shader | 5/进阶/91 | 材质与物体/机械_装置_显示设备 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsGczG-ED-209.md) |
| 222 | Robin | 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | 4/核心/90 | UI_游戏_教学/图标_界面 | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tl3RM-Robin_.md) |
| 225 | Just another cube | 极简但完整的发光圆角立方体 raymarch shader | 2/核心/87 | 图像后处理/Bloom_Glow | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3XdXRr-Just_another_cube.md) |
| 228 | Spiraled Layers | 用 SDF 生成卷曲层片阵列的 raymarch shader | 3/核心/88 | 抽象与图案/几何阵列 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ns3XWf-Spiraled_Layers.md) |
| 236 | Tentacle Object | 基于 spherical Fibonacci 点分布的有机触须... | 4/进阶/90 | 材质与物体/蜡质_皮肤_次表面散射 | 11 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tXXRn-Tentacle_Object.md) |
| 247 | Kirby Jump | 纯代码建模的 Kirby 角色 SDF shader | 3/核心/90 | 抽象与图案/几何阵列 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt2fD3-Kirby_Jump.md) |
| 261 | Danger Noodle | 纯 SDF 建模的近景蛇头 shader | 4/进阶/91 | 材质与物体/蜡质_皮肤_次表面散射 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlVSDK-Danger_Noodle.md) |
| 273 | Neon World | 重复 SDF 构建的霓虹通道 shader | 4/核心/89 | 宇宙与科幻/能量场_激光_等离子 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlscDj-Neon_World.md) |
| 293 | Ray Marching: Part 1 | SDF ray marching 入门教程 shader | 1/教程/98 | UI_游戏_教学/教程_技法图鉴 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llt3R4-Ray_Marching_Part_1.md) |
| 320 | sincos 3d | 极简 3D sine/cosine 霓虹曲线 shader | 2/案例/86 | 自然与环境/水体/海面_海浪 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XfXGz4-sincos_3d.md) |
| 334 | Worms | 程序化 SDF 蠕虫/软管场景 | 3/核心/88 | 生物与角色/细胞_血管_有机结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsjXR1-Worms.md) |
| 340 | Bender | 教育用途的 SDF 卡通角色建模示例 | 4/核心/91 | 材质与物体/金属_PBR 材质 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slSWf-Bender.md) |
| 342 | Truchet Tentacles | 3D Truchet 管道场景 | 4/核心/90 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfGWn-Truchet_Tentacles.md) |
| 345 | [SH18] Woman | 固定视角的程序人体雕塑 shader | 5/进阶/91 | 生物与角色/人物_人脸 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tdcWS-_SH18_Woman.md) |
| 349 | Echeveria II | 程序化多肉莲座花 | 4/核心/90 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtGXWm-Echeveria_II.md) |
| 350 | Hologram Boxes | 全息沙盘式 raymarch 场景 | 3/核心/87 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tX3R4-Hologram_Boxes.md) |
| 351 | Dual 3D Truchet Tiles | 高密度 3D Truchet 管道迷宫 | 4/进阶/91 | 材质与物体/机械_装置_显示设备 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| 367 | Wait.. what? CyberTruck! | 手工 SDF 建模的 Cybertruck 霓虹展示 | 5/进阶/91 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdGXzK-Wait.._what_CyberTruck_.md) |
| 368 | Whack-A-Mole Pistons | CC0 的程序化活塞阵列 | 4/核心/89 | 材质与物体/机械_装置_显示设备 | 12 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtXcWB-Whack-A-Mole_Pistons.md) |
| 370 | Insect | 固定输入纹理驱动的程序化昆虫动画 | 5/进阶/90 | 生物与角色/动物_怪物 | 12 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mss3zM-Insect.md) |
| 377 | Sculpture III | 单 pass 的抽象程序雕塑 shader | 4/核心/89 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtjSDK-Sculpture_III.md) |
| 390 | Cellular Tiled Tunnel | 以廉价 3D cellular tile 近似二阶 Voron... | 4/核心/89 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MscSDB-Cellular_Tiled_Tunnel.md) |
| 392 | Sphere FBM | 用 sphere fields 构造 FBM 距离场的 SDF 示例 | 4/核心/89 | 抽象与图案/分形 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ws3XWl-Sphere_FBM.md) |
| 397 | Raymarching Antialiasing | raymarched 软管场景，用来展示距离场抗锯齿 | 4/参考/92 | 图像后处理/像素_ASCII_低保真 | 5 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llXGR4-Raymarching_Antialiasing.md) |
| 408 | Steel Lattice | raymarched 钢铁晶格通道 | 4/核心/89 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tlSWl-Steel_Lattice.md) |
| 439 | MetaHexaBalls | 早期 metaball/hexa-ball raymarch... | 3/核心/88 | 抽象与图案/平铺_Truchet_Voronoi | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mss3WN-MetaHexaBalls.md) |
| 451 | DULL SKULL - Prometheus | 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 5/参考/92 | 生物与角色/骨骼_动作_程序角色 | 9 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 460 | DULL SKULL - Prologue | SDF 骷髅头解剖练习 | 4/教程/91 | 生物与角色/骨骼_动作_程序角色 | 5 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 461 | Raymarching Basic | 极简 raymarching 基础示例 | 2/教程/95 | UI_游戏_教学/教程_技法图鉴 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ml2XRD-Raymarching_Basic.md) |
| 473 | Saturday weirdness | 极简的旋转 superquadric raymarch 练习 | 3/案例/88 | 抽象与图案/发光抽象_霓虹 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/43jXWt-Saturday_weirdness.md) |
| 482 | Ray Marching: Part 6 | ray marching 教程第六部分的 CSG 示例 | 3/教程/94 | UI_游戏_教学/教程_技法图鉴 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tcGDr-Ray_Marching_Part_6.md) |
| 484 | tardigrade | 多 pass 的程序化水熊虫模型 | 5/参考/92 | 图像后处理/模糊_景深_散景 | 13 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldcyW4-tardigrade.md) |
| 490 | Metaballs - Quintic | 演示 quintic falloff 的 metaballs... | 4/教程/92 | 图像后处理/模糊_景深_散景 | 10 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld2GRz-Metaballs_-_Quintic.md) |
| 507 | Structures | 极简 SDF 结构实验 | 2/核心/88 | 材质与物体/建筑_城市_室内 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms2SDc-Structures.md) |
| 519 | Maze Lattice | 迷宫 lattice 的表面化版本 | 4/核心/91 | 抽象与图案/平铺_Truchet_Voronoi | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llGGzh-Maze_Lattice.md) |
| 533 | Echeveria | SDF 多肉植物生成器 | 4/核心/91 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlVGRz-Echeveria.md) |
| 542 | Inside the torus | 从 torus 内壁观察的 gyroid raymarch | 3/核心/89 | 抽象与图案/几何阵列 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XcS3zK-Inside_the_torus.md) |
| 549 | Puffy | SDF 河豚角色 shader | 5/核心/91 | 抽象与图案/分形 | 13 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltdyDl-Puffy.md) |
| 566 | Splitting DNA | 原子级 DNA 双螺旋 SDF shader | 5/参考/93 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4d2cWd-Splitting_DNA.md) |
| 603 | 大龙猫 - Tunnel Cable | 分段随机路径隧道 runner | 3/核心/88 | 生物与角色/动物_怪物 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MfVfz3-_-_Tunnel_Cable.md) |
| 639 | Bacterium | 显微镜风格 SDF 细菌场景 | 4/核心/90 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdBSDt-Bacterium.md) |
| 641 | Cubic Dispersal | 动态递归细分立方阵列 shader | 4/核心/91 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fldXWS-Cubic_Dispersal.md) |
| 642 | Random Subdivision Traversal | 随机细分透光方块 traversal shader | 5/参考/92 | 材质与物体/蜡质_皮肤_次表面散射 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/W3VXWc-Random_Subdivision_Traversal.md) |
| 647 | Entangled Vines | Log-bisection 藤蔓穿行 shader | 4/核心/90 | 自然与环境/天空与大气/日出日落 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlBSDW-Entangled_Vines.md) |
| 648 | Meditation for dummies | SDF 人头角色建模 shader | 5/参考/92 | 材质与物体/蜡质_皮肤_次表面散射 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md3GR4-Meditation_for_dummies.md) |
| 659 | Extruded Truchet Pattern | 挤出式 Truchet SDF shader | 3/核心/90 | UI_游戏_教学/教程_技法图鉴 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttVBzd-Extruded_Truchet_Pattern.md) |
| 672 | Ray Marching: Part 2 | ray marching 教程 shader | 2/教程/96 | UI_游戏_教学/教程_技法图鉴 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt33z7-Ray_Marching_Part_2.md) |
| 690 | Phyllotaxes | Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | 5/参考/93 | 生物与角色/细胞_血管_有机结构 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wllczX-Phyllotaxes.md) |
| 693 | SDF Tutorial 1 : box & balloon | 这是一个非常适合人类学习的 SDF 教程条目 | 2/教程/98 | UI_游戏_教学/教程_技法图鉴 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 696 | Moebius Ants | Moebius Ants 是纯程序 SDF 场景 | 5/参考/93 | 生物与角色/动物_怪物 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XssczX-Moebius_Ants.md) |
| 702 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ | 重建模量的 SDF 人物/雕塑 shader | 5/参考/93 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtf3RM-_s_.md) |
| 708 | Mike | 高质量的 SDF 角色建模案例 | 5/参考/94 | 抽象与图案/几何阵列 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXGWr-Mike.md) |
| 744 | Flying Centipede | 单 pass 程序生物 shader | 5/参考/94 | 生物与角色/动物_怪物 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttlGR4-Flying_Centipede.md) |
| 756 | Quadratic Bezier - distance | 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 4/教程/95 | 抽象与图案/噪声纹理 | 10 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 774 | Extruded Bauhaus Truchet Pattern | 完整的程序材质/几何构图样本 | 5/参考/95 | 生物与角色/细胞_血管_有机结构 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 783 | GCLH [Commented] | 注释友好的 SDF 地砖 + DNA helix raymar... | 4/教程/90 | 抽象与图案/平铺_Truchet_Voronoi | 9 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mt33W2-GCLH_Commented_.md) |
| 788 | Endless living creature | 极简有机体 raymarch shader | 2/案例/86 | 材质与物体/液体_黏液_凝胶 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tljXWy-Endless_living_creature.md) |
| 803 | The road to Hell | 周期 tube/hole 布尔隧道 shader | 2/案例/85 | 材质与物体/机械_装置_显示设备 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mds3Rn-The_road_to_Hell.md) |
| 804 | RayMarching starting point | 结构清晰的 SDF raymarch 入门骨架 | 1/教程/98 | UI_游戏_教学/教程_技法图鉴 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtGXDD-RayMarching_starting_point.md) |
| 822 | SH - visualizer | MIT 许可的 spherical harmonics 教学可视化 | 3/教程/95 | 抽象与图案/发光抽象_霓虹 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsfXWH-SH_-_visualizer.md) |
| 825 | [SH18] Rabbit Character | 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4/核心/93 | 生物与角色/骨骼_动作_程序角色 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlccWH-_SH18_Rabbit_Character.md) |
| 834 | UV Mapping Truchet Tiles | 重点研究 Truchet 管段 UV mapping 的 ra... | 4/教程/94 | 材质与物体/布料_织物_软体 | 13 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 847 | Shadering Chameleon V2.0 | 很完整的 SDF 角色小场景 | 5/参考/94 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 848 | Arlo | Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 5/参考/95 | 材质与物体/液体_黏液_凝胶 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dtGWM-Arlo.md) |
| 866 | Abandoned Construction | 程序化 herringbone 建筑场景 shader | 5/参考/93 | UI_游戏_教学/小游戏 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdVGD3-Abandoned_Construction.md) |
| 870 | Crypt Roots | 程序根系洞穴 raymarch | 3/核心/88 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdXSWn-Crypt_Roots.md) |
| 897 | Neon Tunnel | 以 SDF 路径和 glow accumulation 为核心... | 2/案例/86 | 图像后处理/水彩_素描_风格化 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wl2SRK-Neon_Tunnel.md) |
| 909 | Page Curl Effect on Ball | 把 2D 卷页算法嵌入 3D SDF 球体的 shader | 3/核心/89 | 材质与物体/玻璃_水晶_宝石 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 914 | yoke 枷锁 - mouse | yoke 枷锁 - mouse 是一个交互式多面体编织链 SD... | 3/核心/88 | 材质与物体/蜡质_皮肤_次表面散射 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/X3GGW3-yoke_-_mouse.md) |
| 919 | Ray Marching Experiment 43 | 纹理位移的反射/折射球壳 raymarch 实验 | 2/案例/86 | 材质与物体/液体_黏液_凝胶 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lstXRl-Ray_Marching_Experiment_43.md) |
| 924 | Simple Greeble - Split4 | 用 Split4 shape grammar 生成科幻 gre... | 5/参考/95 | 宇宙与科幻/飞船_太空结构 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tXcRl-Simple_Greeble_-_Split4.md) |
| 962 | Are Gee Be | 软融合 RGB SDF 球体的 raymarch 光照实验 | 4/核心/93 | 生物与角色/细胞_血管_有机结构 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlSXzG-Are_Gee_Be.md) |
| 976 | Oldschool Tube | 圆柱映射的旧派隧道 shader | 3/核心/89 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mly3WV-Oldschool_Tube.md) |
| 978 | Torus Hive | 蓝紫色的环形蜂巢/扭结结构 | 2/案例/86 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NsdXzf-Torus_Hive.md) |
| 980 | Pistons with Motion Blur | 程序机械 SDF + 真实时间采样运动模糊 + sound p... | 4/参考/93 | 材质与物体/机械_装置_显示设备 | 16 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7lsGRf-Pistons_with_Motion_Blur.md) |
| 982 | Decorated Christmas Spiral | 阿基米德螺旋装饰 SDF shader | 3/核心/88 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dVfDc-Decorated_Christmas_Spiral.md) |
| 984 | cables2 | 极坐标多股线束 raymarch | 2/案例/85 | 抽象与图案/几何阵列 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlKXWc-cables2.md) |

### 空间重复、镜像、折叠与分形距离估计（92）

学习少量公式如何通过坐标变换放大成复杂结构。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 10 | Fractal Land | 卡通化分形飞行场景 | 4/进阶/84 | 抽象与图案/分形 | 10 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsBXWt-Fractal_Land.md) |
| 28 | fractal pyramid | 短小的分形 raymarch shader | 3/核心/82 | 材质与物体/建筑_城市_室内 | 6 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsXBzS-fractal_pyramid.md) |
| 53 | Octagrams | 短小的 octagram/arabesque 风格 rayma... | 3/核心/89 | 图像后处理/Bloom_Glow | 7 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlVGDt-Octagrams.md) |
| 64 | Geodesic tiling | 基于二十面体折叠的球面测地线铺砖 shader | 4/进阶/84 | 抽象与图案/平铺_Truchet_Voronoi | 8 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llVXRd-Geodesic_tiling.md) |
| 66 | Taste of Noise 7 | 有机噪声形态实验 | 4/进阶/86 | 宇宙与科幻/能量场_激光_等离子 | 9 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NddSWs-Taste_of_Noise_7.md) |
| 79 | Phantom Star for CineShader | IFS box 体积幻影 shader | 4/进阶/86 | 宇宙与科幻/能量场_激光_等离子 | 6 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttKGDt-Phantom_Star_for_CineShader.md) |
| 80 | Remnant X | 带音乐的分形机械飞行场景 | 5/进阶/89 | 宇宙与科幻/能量场_激光_等离子 | 12 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sjSW1-Remnant_X.md) |
| 103 | Generators | 抽象科幻发生器场景 | 4/进阶/87 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xtf3Rn-Generators.md) |
| 131 | Trailing the Twinkling Tunnel .. | 极简 gyroid 隧道 audiovis shader | 3/案例/86 | 图像后处理/水彩_素描_风格化 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |
| 132 | Mandelbrot Pattern Decoration | 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 4/进阶/88 | 抽象与图案/分形 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttscWn-Mandelbrot_Pattern_Decoration.md) |
| 134 | Inside the mandelbulb II | CC0 的玻璃 Mandelbulb 内外边界渲染 | 5/进阶/89 | 抽象与图案/分形 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtScRc-Inside_the_mandelbulb_II.md) |
| 135 | Bubble rings | 用 stereographic projection 渲染 4... | 4/进阶/87 | 抽象与图案/拓扑_高维几何 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdB3Dw-Bubble_rings.md) |
| 159 | Sphere Gears | 高度优化的球面齿轮 SDF shader | 4/进阶/89 | 材质与物体/机械_装置_显示设备 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tt2XzG-Sphere_Gears.md) |
| 162 | Fractal Flythrough | 程序分形建筑飞行 shader | 4/核心/89 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3SRN-Fractal_Flythrough.md) |
| 175 | Exit the Matrix | Matrix 风格的 KIFS 体积空间 shader | 4/核心/88 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NlsXDH-Exit_the_Matrix.md) |
| 178 | mandelbulb_ | 经典 power-8 Mandelbulb shader | 4/核心/91 | 材质与物体/机械_装置_显示设备 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXSWn-mandelbulb_.md) |
| 180 | Tribute to Marc-Antoine Mathieu | 用 SDF 构造的黑白建筑悖论 shader | 4/进阶/88 | 材质与物体/建筑_城市_室内 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
| 188 | Truchet + Kaleidoscope FTW | 把 Truchet tile 和万花筒折叠结合的装饰 shader | 3/核心/89 | 抽象与图案/万花筒_镜像 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7lKSWW-Truchet_Kaleidoscope_FTW.md) |
| 191 | fractal trees gif | 绿色有机分形树 shader | 3/案例/86 | 抽象与图案/分形 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llXfRr-fractal_trees_gif.md) |
| 196 | Menger Journey | 经典 Menger/KIFS 分形飞行 shader | 4/核心/90 | 抽象与图案/分形 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdf3z7-Menger_Journey.md) |
| 200 | Circuits | 短小的 2D 分形线路 shader | 3/案例/87 | 材质与物体/机械_装置_显示设备 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlX3Rj-Circuits.md) |
| 203 | Undulating Urchin | 彩色极坐标管束 shader | 3/核心/87 | 材质与物体/机械_装置_显示设备 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/332XWd-Undulating_Urchin.md) |
| 205 | Apollonian | 经典 Apollonian/Kleinian 分形 rayma... | 4/核心/91 | 抽象与图案/分形 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ds3zn-Apollonian.md) |
| 237 | Flux Core | CC0 的科幻能量核心 raymarch shader | 4/核心/89 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltlSWf-Flux_Core.md) |
| 241 | Simplicity | 极简分形场 shader | 3/案例/87 | 自然与环境/天空与大气/云层_云海 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslGWr-Simplicity.md) |
| 259 | Clearly a bug | 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 3/案例/86 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/33cGDj-Clearly_a_bug.md) |
| 281 | Liberation of the True Self | 反射式分形结构 raymarch shader | 4/进阶/88 | 材质与物体/机械_装置_显示设备 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlGfzd-Liberation_of_the_True_Self.md) |
| 282 | The Inversion Machine | 带程序化声音的空间反演机器 shader | 3/案例/87 | 材质与物体/机械_装置_显示设备 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dsGD7-The_Inversion_Machine.md) |
| 287 | Apollian with a twist | CC0 的 2D Apollonian 分形发光图 | 3/核心/88 | 抽象与图案/分形 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wl3fzM-Apollian_with_a_twist.md) |
| 301 | Colored lines | 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 4/核心/89 | 图像后处理/模糊_景深_散景 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsBSWD-Colored_lines.md) |
| 318 | Monster | 受限授权的有机分形角色/雕塑 shader | 4/进阶/88 | 生物与角色/动物_怪物 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sX3R2-Monster.md) |
| 322 | Julia - Quaternion 1 | 四元数 Julia 集 raymarch shader | 5/进阶/91 | 材质与物体/金属_PBR 材质 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsfGRr-Julia_-_Quaternion_1.md) |
| 357 | mandelbrot orbit trap periods | Mandelbrot orbit trap 周期可视化 | 3/核心/88 | 抽象与图案/分形 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| 372 | Shaderdough fairy | 二十面体折叠和扭曲生成的霓虹抽象体 | 4/核心/89 | 生物与角色/人物_人脸 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lGyW1-Shaderdough_fairy.md) |
| 387 | Ethereal | 短代码的体积分形渲染 | 3/案例/86 | 宇宙与科幻/星云 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltB3DG-Ethereal.md) |
| 411 | Mandelbrot - distance | Mandelbrot distance estimation 示例 | 3/教程/92 | 抽象与图案/分形 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsX3W4-Mandelbrot_-_distance.md) |
| 432 | Planet Fall | 基于球面 Fibonacci 分布的有机星球 raymarch... | 4/核心/91 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lltBWB-Planet_Fall.md) |
| 434 | Plants growing from nowhere | 用 log-spherical 映射生成螺旋植物的单 pass... | 4/核心/91 | 材质与物体/机械_装置_显示设备 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cdVXDK-Plants_growing_from_nowhere.md) |
| 438 | Portal 1 | 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 5/进阶/93 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tl3GW2-Portal_1.md) |
| 444 | Winding Menger Tunnel | 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 4/核心/91 | 材质与物体/机械_装置_显示设备 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4scXzn-Winding_Menger_Tunnel.md) |
| 446 | Hyperbolic Group Limit Set | 把 hyperbolic Coxeter group limi... | 4/进阶/90 | 材质与物体/金属_PBR 材质 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NstSDs-Hyperbolic_Group_Limit_Set.md) |
| 455 | Warp speed | 极简的 warp speed shader | 2/案例/88 | 宇宙与科幻/星云 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msl3WH-Warp_speed.md) |
| 481 | Angels | 用重复折叠 SDF 制作的群体飞翔场景 | 4/进阶/90 | 自然与环境/天空与大气/雾_烟霾 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lssGRM-Angels.md) |
| 483 | It's a Question of Time | 用 Descartes configuration 生成 Ap... | 3/核心/90 | 抽象与图案/分形 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lljfRD-It_s_a_Question_of_Time.md) |
| 506 | Shaderdough | 展示 icosahedron folding 和拓扑扭曲的 S... | 4/核心/91 | 图像后处理/色彩校正_Tone Mapping | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tc3WB-Shaderdough.md) |
| 521 | Path to the colorful infinity | 极简分形层叠飞行 shader | 2/案例/88 | 抽象与图案/分形 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtjyzR-Path_to_the_colorful_infinity.md) |
| 525 | Spherical polyhedra | 球面正多面体投影 demo | 3/教程/89 | 抽象与图案/平铺_Truchet_Voronoi | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dBXWD-Spherical_polyhedra.md) |
| 564 | Alexander horned sphere zoom | 递归拓扑几何的无限缩放 shader | 5/参考/94 | 图像后处理/模糊_景深_散景 | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 | 带时间重投影的四元数 Julia path tracing s... | 5/参考/94 | 抽象与图案/分形 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tsyzl-Julia_-_Quaternion_3.md) |
| 567 | Escher's prentententoonstelling | Escher Droste 画廊 shader | 5/进阶/93 | 材质与物体/建筑_城市_室内 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 570 | Simplex Truchet Tubing | 四面体 simplex Truchet 管道 shader | 4/核心/92 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsffWj-Simplex_Truchet_Tubing.md) |
| 574 | Linear To Hilbert | Hilbert 曲线重排可视化 shader | 3/教程/92 | 抽象与图案/几何阵列 | 3 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llGcDm-Linear_To_Hilbert.md) |
| 576 | Tilings | 白底黑线的圆盘 tiling | 4/教程/92 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sf3zX-Tilings.md) |
| 582 | Mobius Object | 莫比乌斯拓扑装置的 SDF 场景 | 4/核心/91 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XldSDs-Mobius_Object.md) |
| 588 | tm gyroid 2 | 双 gyroid 周期曲面 raymarch shader | 3/核心/89 | 抽象与图案/几何阵列 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tXtyW8-tm_gyroid_2.md) |
| 605 | Poincare Disc Animation | 基于圆反演的 Poincare disc 平铺动画 | 4/教程/92 | 生物与角色/骨骼_动作_程序角色 | 8 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mlGfzV-Poincare_Disc_Animation.md) |
| 606 | Icosahedron twist | “按最近 icosahedron 顶点扭曲空间”的 SDF demo | 3/教程/90 | 抽象与图案/几何阵列 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mtc3RX-Icosahedron_twist.md) |
| 614 | Larval | KIFS 外星分形发光体 | 4/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldB3Rz-Larval.md) |
| 617 | Lindenmayer Systems | 2D L-system 分形树 shader | 3/教程/92 | 自然与环境/地形/山脉_峡谷 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtyGzh-Lindenmayer_Systems.md) |
| 636 | Weaved 3D Truchet | 三维交织 Truchet 管线 shader | 4/核心/91 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lSBzm-Weaved_3D_Truchet.md) |
| 655 | Radiolarian #3 | 二十面体折叠的放射虫 SDF shader | 4/核心/91 | 抽象与图案/几何阵列 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sdGzs-Radiolarian_3.md) |
| 664 | Hyperbolic Poincare Weave | Poincare 圆盘里的双曲 Truchet 织纹 | 4/核心/92 | 图像后处理/水彩_素描_风格化 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 669 | Menger Sponge Variation | 木纹化的 Menger 分形走廊 | 4/核心/90 | UI_游戏_教学/小游戏 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldyGWm-Menger_Sponge_Variation.md) |
| 674 | Root Sanctum | 沿弯曲路径飞行的分形根系洞穴 | 4/核心/90 | 抽象与图案/分形 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3c2fz1-Root_Sanctum.md) |
| 691 | Impossible Ring | 极简不可能环 raymarch shader | 3/案例/89 | 抽象与图案/几何阵列 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WslyzX-Impossible_Ring.md) |
| 695 | Rhodium Fractalscape | 4k intro 移植的 KIFS 水晶分形场景 | 5/参考/90 | 材质与物体/玻璃_水晶_宝石 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltKGzc-Rhodium_Fractalscape.md) |
| 698 | Polyhedral Gears | Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 5/参考/94 | 材质与物体/玻璃_水晶_宝石 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt3cz7-Polyhedral_Gears.md) |
| 709 | Mandelbrot - smooth | 用于讲解 Mandelbrot 平滑迭代计数的基础 shader | 2/教程/90 | 抽象与图案/分形 | 5 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4df3Rn-Mandelbrot_-_smooth.md) |
| 713 | Fractal Explorer | 交互式分形空间漫游器 | 5/参考/92 | 抽象与图案/分形 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3GW2-Fractal_Explorer.md) |
| 718 | HexaGold 2 | 结构清晰的六边形 SDF 隧道 | 4/核心/91 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sltSR2-HexaGold_2.md) |
| 728 | Quadtree Truchet | 多尺度 quadtree Truchet 图案 shader | 4/核心/90 | 材质与物体/布料_织物_软体 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t3BW4-Quadtree_Truchet.md) |
| 739 | Britney's Spaceship | video texture 驱动的分形飞船 raymarch... | 4/核心/91 | 抽象与图案/分形 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tX3Rj-Britney_s_Spaceship.md) |
| 750 | Menger Sponge | 标准、清晰、可复用的 Menger Sponge raymar... | 3/教程/95 | UI_游戏_教学/小游戏 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sX3Rn-Menger_Sponge.md) |
| 758 | [Inércia 2022] Energetic Flyby | livecoded 分形飞行隧道 | 3/案例/88 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 778 | The cubitree | 分形方块树 raymarch | 4/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dXSzn-The_cubitree.md) |
| 789 | Math Zoo - Alien Orb | 高质量 gyroid 形体展示样本 | 4/核心/92 | 材质与物体/蜡质_皮肤_次表面散射 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 795 | kali-traps d | 以 Kali-set surface trap 为主体的体积穿行样本 | 4/核心/90 | 生物与角色/细胞_血管_有机结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lX3RB-kali-traps_d.md) |
| 818 | Iterations - trigonometric | Pickover popcorn 风格的三角迭代场 shader | 2/案例/88 | 材质与物体/液体_黏液_凝胶 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdl3RH-Iterations_-_trigonometric.md) |
| 828 | String theory | 极短的 2D 迭代线网 shader | 1/案例/84 | UI_游戏_教学/字体_文字 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdSSz1-String_theory.md) |
| 845 | Rotating Structure | 高质量 distance field 空间变形样本 | 4/参考/92 | 材质与物体/机械_装置_显示设备 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtSGDK-Rotating_Structure.md) |
| 846 | Mandelbulb - derivative | 经典 Mandelbulb 分形 distance estim... | 5/参考/96 | 抽象与图案/分形 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltfSWn-Mandelbulb_-_derivative.md) |
| 857 | Server Room | 无贴图的分形科幻通道 shader | 3/核心/88 | 抽象与图案/分形 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdySzc-Server_Room.md) |
| 873 | Flying into digital tunnel | 清楚的程序化数字隧道 | 4/核心/91 | 图像后处理/Bloom_Glow | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsGSRz-Flying_into_digital_tunnel.md) |
| 875 | Kleinian Seahorse | 带路径追踪积累的 Kleinian 分形海马 | 5/参考/94 | 抽象与图案/分形 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ns2fzy-Kleinian_Seahorse.md) |
| 880 | fractal pulse | 灰度 KIFS/Julia 风格分形 raymarch | 3/案例/88 | 抽象与图案/分形 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlsfR4-fractal_pulse.md) |
| 893 | kaleidoscopic iterative function | 极简 KIFS 分形 raymarch shader | 3/核心/88 | 自然与环境/地形/山脉_峡谷 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdKyRw-kaleidoscopic_iterative_function.md) |
| 908 | Ancient Temple | “分形距离估计伪装成古代神庙长廊”的 shader | 3/核心/88 | 抽象与图案/分形 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lX3Rj-Ancient_Temple.md) |
| 910 | Iterations - inversion 2 | 纯 2D 螺旋反演迭代 shader | 2/案例/86 | UI_游戏_教学/交互演示 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t3SzN-Iterations_-_inversion_2.md) |
| 915 | HardSurface Sphere [2] | 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader | 5/参考/94 | 材质与物体/金属_PBR 材质 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdGfW1-HardSurface_Sphere_2_.md) |
| 939 | Mycorrhizae [294] | code-golf 风格的菌丝隧道密度 shader | 2/案例/86 | 自然与环境/天空与大气/雾_烟霾 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/33VGzW-Mycorrhizae_294_.md) |
| 950 | Möbius balls | 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra... | 3/核心/89 | 材质与物体/金属_PBR 材质 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldl3zr-M_bius_balls.md) |
| 953 | More Fractal Ropes | 分形绳索 raymarch shader | 3/核心/88 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7sscW4-More_Fractal_Ropes.md) |

### 高度场追踪：海面、地形与单值表面（5）

掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 248 | Precalculated Voronoi Heightmap | 把多尺度 Voronoi 预计算成 heightmap 再 r... | 4/核心/91 | 抽象与图案/平铺_Truchet_Voronoi | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 343 | Abstract Plane | 随机 3D tile 抽象地表 shader | 4/核心/89 | 自然与环境/地形/山脉_峡谷 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sGSRV-Abstract_Plane.md) |
| 540 | sin_wave | 黑白正弦高度场切片 shader | 2/教程/88 | 自然与环境/水体/海面_海浪 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsKSzR-sin_wave.md) |
| 737 | Triangulated Heightfield Trick | 针对规则高度场三角网格的 ray traversal 技巧演示 | 4/教程/95 | 自然与环境/地形/山脉_峡谷 | 9 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 743 | Triangulated Heightfield Trick 2 | 三角网格高度场 ray tracing 技巧演示 | 5/教程/96 | 生物与角色/细胞_血管_有机结构 | 11 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlXSzB-Triangulated_Heightfield_Trick_2.md) |

### 体素、网格遍历与离散空间（28）

理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 20 | Voxel Edges | 体素边缘检测 shader | 3/核心/84 | 材质与物体/建筑_城市_室内 | 10 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dfGzs-Voxel_Edges.md) |
| 58 | Cubescape | 音乐响应的圆角方块地景 shader | 4/进阶/88 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msl3Rr-Cubescape.md) |
| 157 | Hybrid SDF-Voxel Traversal | 混合 SDF 与体素 DDA 的遍历实验 | 5/进阶/91 | 自然与环境/地形/山脉_峡谷 | 15 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 194 | Hexagonal Grid Traversal - 3D | 展示 3D 六边形网格 ray traversal 的 shader | 4/进阶/93 | 生物与角色/细胞_血管_有机结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 238 | Grid of Cylinders | 用 2D regular grid 作为加速结构的无限圆柱地形... | 4/进阶/92 | 材质与物体/建筑_城市_室内 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dSGW1-Grid_of_Cylinders.md) |
| 244 | Wolfenstein 3D | 纯程序贴图的 Wolfenstein 3D raycaster | 3/核心/91 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGWX-Wolfenstein_3D.md) |
| 265 | Descent 3D | 基于 grid marching 的程序化霓虹城市俯冲 shader | 4/核心/91 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdfGW4-Descent_3D.md) |
| 401 | Branchless Voxel Raycasting | branchless DDA 体素 raycaster | 3/核心/92 | 材质与物体/建筑_城市_室内 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 469 | Volumetric Stanford Bunny | 把 32 立方 Stanford Bunny 体素硬编码进 s... | 4/核心/92 | 自然与环境/天空与大气/雾_烟霾 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdlyDs-Volumetric_Stanford_Bunny.md) |
| 553 | A lot of spheres | 用规则网格加速的动态球体光线追踪 shader | 4/核心/92 | 抽象与图案/几何阵列 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsX3WH-A_lot_of_spheres.md) |
| 554 | Minecraft | 完整的程序化 Minecraft 体素渲染器 | 5/参考/96 | 自然与环境/地形/山脉_峡谷 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ds3WS-Minecraft.md) |
| 568 | Rounded Voxels | 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 5/参考/95 | 生物与角色/细胞_血管_有机结构 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4djGWR-Rounded_Voxels.md) |
| 600 | Inside the Matrix | 真正 3D 的 Matrix 数字雨 shader | 4/核心/91 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t3BWl-Inside_the_Matrix.md) |
| 720 | Voxel Terrain Minmax Traversal | 把高度场压进 cubemap | 5/参考/96 | 自然与环境/地形/山脉_峡谷 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 748 | Outline #1: Voxel tunnel | live-coding 风格的体素隧道 shader | 2/案例/87 | 图像后处理/Bloom_Glow | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MscBRs-Outline_1_Voxel_tunnel.md) |
| 793 | Sphere of cubes | 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 3/教程/93 | UI_游戏_教学/教程_技法图鉴 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7ds3zB-Sphere_of_cubes.md) |
| 797 | Voxel Corridor | 体素化隧道走廊 shader | 4/核心/90 | 材质与物体/建筑_城市_室内 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdVSDh-Voxel_Corridor.md) |
| 816 | Asteroid Debris | 用 cubemap face 预计算 3D 距离场 | 5/参考/96 | 宇宙与科幻/行星_卫星 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsGXWm-Asteroid_Debris.md) |
| 837 | Voxel Cone Tracing | 把 SDF 场景离散成体素 mipmap | 5/参考/97 | 材质与物体/建筑_城市_室内 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdlyWs-Voxel_Cone_Tracing.md) |
| 839 | Lanterns | 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 4/核心/93 | 材质与物体/机械_装置_显示设备 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sB3D1-Lanterns.md) |
| 843 | Voxel Pac-Man | 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 4/核心/93 | UI_游戏_教学/小游戏 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlfGR4-Voxel_Pac-Man.md) |
| 867 | Geometric Cellular Surfaces | 非常有工程价值的 cubemap 体数据打包样本 | 5/参考/96 | 生物与角色/细胞_血管_有机结构 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 894 | 2D SDF Quadtree Prisms | quadtree 方格棱柱 raymarch shader | 4/教程/95 | 生物与角色/细胞_血管_有机结构 | 10 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 896 | Cube Castle | 程序化体素城堡生成器 | 5/参考/97 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtBGzt-Cube_Castle.md) |
| 940 | Isosurface with SSS | 把 128^3 密度场和光穿透结果打包进 cubemap page | 5/参考/98 | 材质与物体/蜡质_皮肤_次表面散射 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdjfDG-Isosurface_with_SSS.md) |
| 946 | Sparse grid marching | 稀疏重复网格 marching 技术示例 | 3/教程/93 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlfGDs-Sparse_grid_marching.md) |
| 969 | Polar Grid Raymarch Traversal | 极坐标网格 traversal 与 SDF raymarch... | 5/参考/96 | 材质与物体/机械_装置_显示设备 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 999 | Snub Polygon Raymarch Traversal | 基于 snub polygon 镶嵌的 raymarch 城市场景 | 5/参考/96 | 图像后处理/水彩_素描_风格化 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |

## 3. 材质与画面可信度：光照、透明、PBR 与后处理（138）

理解画面从“有形体”变成“可信且好看”的关键公式。

### 法线、阴影、AO 与基础光照（15）

掌握估算法线、漫反射、镜面、软阴影、环境遮蔽和补光。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 75 | Wet stone | 程序化湿石材质/形体 shader | 3/核心/90 | 抽象与图案/噪声纹理 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldSSzV-Wet_stone.md) |
| 198 | Screen Space Horizon GI | 基于屏幕空间 horizon integral 的多反弹 GI... | 5/参考/94 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dsGBzW-Screen_Space_Horizon_GI.md) |
| 209 | Bumped Sinusoidal Warp | 正弦反馈 warp 的 bump mapped 平面 shader | 2/核心/88 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4l2XWK-Bumped_Sinusoidal_Warp.md) |
| 220 | Radiance Cascades 3D | 把 Radiance Cascades 思路扩展到 3D 的实... | 5/参考/94 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/X3XfRM-Radiance_Cascades_3D.md) |
| 250 | Path traced GI | 多 buffer path traced GI 实验 | 5/参考/94 | 抽象与图案/分形 | 15 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt3XRX-Path_traced_GI.md) |
| 263 | Soft Shadow Variation | raymarch 软阴影算法对照 shader | 3/教程/95 | 抽象与图案/几何阵列 | 5 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKcDD-Soft_Shadow_Variation.md) |
| 310 | Basic Montecarlo | 渐进式 Monte Carlo/path tracing 教学... | 4/教程/94 | UI_游戏_教学/教程_技法图鉴 | 13 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsdGzl-Basic_Montecarlo.md) |
| 407 | More spheres | 简单但完整的彩球 path tracer | 4/核心/91 | 图像后处理/模糊_景深_散景 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsX3DH-More_spheres.md) |
| 426 | GLSL smallpt | GLSL 版 smallpt path tracer | 4/教程/95 | 自然与环境/水体/焦散_水光 | 11 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGDB-GLSL_smallpt.md) |
| 430 | Shiny sphere lights | 解析几何灯光 demo | 4/核心/91 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltjGDd-Shiny_sphere_lights.md) |
| 475 | stochastic path tracer v1 | 教学型随机路径追踪器 | 5/参考/94 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ddcRn-stochastic_path_tracer_v1.md) |
| 620 | Raytraced Rolling Ball | 实时伪路径追踪走廊场景 | 5/参考/93 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DstcWn-Raytraced_Rolling_Ball.md) |
| 799 | Analytic Direct Lighting | 2D 解析直接光照和软阴影 demo | 5/教程/96 | 材质与物体/建筑_城市_室内 | 9 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dlcXR4-Analytic_Direct_Lighting.md) |
| 823 | Sphere - occlusion | 解析球体环境遮蔽教学 shader | 2/教程/94 | 抽象与图案/几何阵列 | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4djSDy-Sphere_-_occlusion.md) |
| 888 | Cheap curvature | 用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 sh... | 3/教程/94 | 抽象与图案/几何阵列 | 8 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xts3WM-Cheap_curvature.md) |

### 反射、折射、Fresnel 与玻璃/水/晶体（41）

学习透明介质和水体的视觉来源：视角、折射、反射、色散和环境。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 8 | Heartfelt | 屏幕空间雨窗 shader | 3/核心/93 | 材质与物体/玻璃_水晶_宝石 | 12 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltffzl-Heartfelt.md) |
| 16 | Playing marble | 玻璃弹珠/大理石球 shader | 3/核心/86 | 抽象与图案/分形 | 9 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtX3Ws-Playing_marble.md) |
| 23 | Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | 4/案例/82 | 材质与物体/液体_黏液_凝胶 | 11 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llK3Dy-Rhodium_liquid_carbon.md) |
| 39 | Perspex Web Lattice | 二阶 Voronoi 高度场晶格 shader | 3/核心/87 | 抽象与图案/平铺_Truchet_Voronoi | 9 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mld3Rn-Perspex_Web_Lattice.md) |
| 70 | Let's self reflect | 多面体镜盒 shader | 5/进阶/88 | 图像后处理/Bloom_Glow | 10 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XfyXRV-Let_s_self_reflect.md) |
| 114 | Abstract Glassy Field | 发热玻璃 blob 通道 | 4/进阶/88 | 材质与物体/液体_黏液_凝胶 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ttGDH-Abstract_Glassy_Field.md) |
| 149 | Spout | 折射水柱 raymarch 实验 | 4/核心/91 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXGzH-Spout.md) |
| 189 | Refractive Polyhedron | 以折射多面体为主体的玻璃感 shader | 4/核心/90 | 材质与物体/玻璃_水晶_宝石 | 13 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtjSWh-Refractive_Polyhedron.md) |
| 193 | Traced Tunnel | 粗糙反射方形隧道 shader | 4/进阶/90 | 图像后处理/模糊_景深_散景 | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdjfDR-Traced_Tunnel.md) |
| 197 | Fractured Orb | 碎裂透明球体 shader | 5/进阶/91 | 材质与物体/玻璃_水晶_宝石 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttycWW-Fractured_Orb.md) |
| 207 | Corridor Travel | 低采样路径追踪风格的赛博走廊 shader | 4/案例/90 | 材质与物体/建筑_城市_室内 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sXyRN-Corridor_Travel.md) |
| 224 | Displacement with Dispersion | 由反馈动力系统驱动的色散位移 shader | 4/进阶/91 | 抽象与图案/噪声纹理 | 13 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGDB-Displacement_with_Dispersion.md) |
| 239 | prism liquid | 透明棱镜与液滴的 raymarch 小品 | 4/核心/90 | 材质与物体/液体_黏液_凝胶 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtSBzh-prism_liquid.md) |
| 254 | Protophore | 摄影棚布光的反射分形物体 | 4/核心/90 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XljGDz-Protophore.md) |
| 269 | Bidirectional Laser Tracer | 带相机控制的双向激光路径追踪 shader | 5/参考/92 | 宇宙与科幻/能量场_激光_等离子 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tjSDh-Bidirectional_Laser_Tracer.md) |
| 285 | Ray Marching Experiment n°35 | 贴图位移球体 raymarch 实验 | 3/核心/89 | 抽象与图案/几何阵列 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t2SWW-Ray_Marching_Experiment_n_35.md) |
| 290 | IcePrimitives | 可调参数的 SDF 冰材质基元展示 | 5/参考/94 | UI_游戏_教学/教程_技法图鉴 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MscXzn-IcePrimitives.md) |
| 307 | [SH18] The Eye | 程序化眼部特写 | 5/封顶/94 | 材质与物体/蜡质_皮肤_次表面散射 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsKBDG-_SH18_The_Eye.md) |
| 321 | Fast Thin-Film Interference | 快速薄膜干涉和色散模拟 shader | 5/进阶/93 | 抽象与图案/几何阵列 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3SDl-Fast_Thin-Film_Interference.md) |
| 366 | Raymarched Reflections | 清晰的 raymarch 反射教学场景 | 3/教程/92 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dt3zn-Raymarched_Reflections.md) |
| 402 | marble | 玻璃弹珠 raymarch shader | 4/核心/91 | 材质与物体/玻璃_水晶_宝石 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsSGDh-marble.md) |
| 454 | Liquid in glass | 把玻璃容器、液体晃动和折射整合在单个反馈 buffer 里的... | 5/参考/94 | 材质与物体/液体_黏液_凝胶 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tfcRS-Liquid_in_glass.md) |
| 459 | Shuffle box | 透明盒体色散实验 | 5/进阶/93 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7t3SW8-Shuffle_box.md) |
| 464 | Desire Crystal | 短代码透明晶体 raymarcher | 4/案例/90 | 材质与物体/玻璃_水晶_宝石 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/flfyRS-Desire_Crystal.md) |
| 492 | a study of glass | 多阶段玻璃折射研究 shader | 5/进阶/94 | 材质与物体/玻璃_水晶_宝石 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lttBzN-a_study_of_glass.md) |
| 512 | Refraction + post proc | 实时 SDF 折射和后处理示例 | 4/核心/92 | 图像后处理/Bloom_Glow | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/flGyDd-Refraction_post_proc.md) |
| 607 | Multiple Transparency | 手动 ray stack 的多透明物体实验 | 5/参考/95 | 材质与物体/玻璃_水晶_宝石 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtyGWD-Multiple_Transparency.md) |
| 609 | 2015/12/12 | 折射实验：透明 icosahedron 外壳先折射视线，折射... | 4/核心/91 | 图像后处理/色彩校正_Tone Mapping | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4d3GW7-2015_12_12.md) |
| 663 | Cloudy crystal | CC0 云晶体 shader | 4/核心/92 | 材质与物体/玻璃_水晶_宝石 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdlSDl-Cloudy_crystal.md) |
| 668 | Crystal Drops | 多 pass 透明液滴光学 shader | 5/参考/94 | 材质与物体/液体_黏液_凝胶 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlSBRW-Crystal_Drops.md) |
| 676 | Cosmic Marble | 透明 marble blob 的 raymarch 示例 | 4/核心/91 | 宇宙与科幻/星空_星系 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llSSWW-Cosmic_Marble.md) |
| 686 | Rain Screen | Rain Screen 可作为“背景纹理折射类雨窗”的最小实现 | 2/教程/91 | 材质与物体/建筑_城市_室内 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ljXDy-Rain_Screen.md) |
| 704 | Refractive Index | “先追激光路径，再从相机看折射场”的小型 multipass... | 4/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fljGWV-Refractive_Index.md) |
| 833 | CURIOUS CRYSTAL | 透明晶体里的体积散射案例 | 5/参考/95 | 材质与物体/玻璃_水晶_宝石 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/slccDX-CURIOUS_CRYSTAL.md) |
| 856 | Bubble Buckey Balls | 重复 buckyball SDF 场景 | 4/核心/92 | 材质与物体/金属_PBR 材质 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslSRf-Bubble_Buckey_Balls.md) |
| 892 | Creation Stone | 透明蓝色宝石/水晶 shader | 4/参考/96 | 材质与物体/玻璃_水晶_宝石 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcyDM-Creation_Stone.md) |
| 905 | Water | 2D 水波折射 shader | 2/教程/88 | 自然与环境/水体/海面_海浪 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slGRM-Water.md) |
| 932 | A lonely diamond... | raymarch 透明钻石 shader | 3/核心/90 | 材质与物体/玻璃_水晶_宝石 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltfXDM-A_lonely_diamond.md) |
| 936 | simple refraction test | SDF 透明折射路径测试 | 3/教程/91 | 材质与物体/玻璃_水晶_宝石 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/flcSW2-simple_refraction_test.md) |
| 963 | Reflect Refract TIR Fresnel RayT | 透明玻璃材质的反射折射与菲涅耳教学案例 | 4/教程/96 | 材质与物体/玻璃_水晶_宝石 | 15 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md) |
| 975 | DragonBall | 极简透明橙色球 SDF shader | 2/案例/86 | 材质与物体/玻璃_水晶_宝石 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mtd3DB-DragonBall_.md) |

### PBR、BRDF、粗糙度与金属度（20）

理解 microfacet、GGX、Schlick Fresnel、roughness/metallic 和 IBL 的结构。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 36 | [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | 3/教程/100 | UI_游戏_教学/教程_技法图鉴 | 15 | P2:人工分类理由偏薄；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| 174 | Old watch (IBL) | 多 pass 的 PBR 怀表静物 shader | 5/封顶/94 | 图像后处理/水彩_素描_风格化 | 11 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lscBW4-Old_watch_IBL_.md) |
| 313 | Image Based PBR Material | Shadertoy 版 image based PBR 材质实验 | 5/参考/95 | UI_游戏_教学/小游戏 | 13 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3SRr-Image_Based_PBR_Material.md) |
| 316 | Physically-based SDF | 极简 SDF 场景上的 PBR 管线示例 | 4/参考/95 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlKSDR-Physically-based_SDF.md) |
| 339 | Cook-Torrance | Cook-Torrance 材质教学 ray tracer | 4/教程/93 | 材质与物体/建筑_城市_室内 | 12 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsXXDB-Cook-Torrance.md) |
| 389 | Geomechanical | 工程化的距离场六边形柱阵 | 4/参考/91 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdcXzn-Geomechanical.md) |
| 477 | Path Tracer MIS (progressive) | 本地截图是黑屏，只显示画布边框和预览遮罩 | 5/参考/96 | UI_游戏_教学/教程_技法图鉴 | 15 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXfz4-Path_Tracer_MIS_progressive_.md) |
| 515 | Spectral Path Tracer Test | Shadertoy 上的光谱路径追踪实验 | 5/参考/97 | 材质与物体/玻璃_水晶_宝石 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3cRr-Spectral_Path_Tracer_Test.md) |
| 550 | Fake glints | 伪 glints 材质 demo | 4/核心/92 | 抽象与图案/几何阵列 | 11 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md2Xzm-Fake_glints.md) |
| 640 | Path tracing cornellbox with MIS | Cornell Box MIS 路径追踪 shader | 4/教程/96 | 材质与物体/建筑_城市_室内 | 11 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lfcDr-Path_tracing_cornellbox_with_MIS.md) |
| 656 | Path Tracing (Disney BSDF) | Disney BSDF 茶具 path tracing shader | 5/参考/97 | 材质与物体/建筑_城市_室内 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Dtl3WS-Path_Tracing_Disney_BSDF_.md) |
| 700 | Pseudo Realtime Path Tracing | Pseudo Realtime Path Tracing 可作... | 5/参考/94 | 抽象与图案/平铺_Truchet_Voronoi | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ssycDR-Pseudo_Realtime_Path_Tracing.md) |
| 714 | Veach 1997 Fig 9.4 | MIS 教学实验 shader | 5/教程/97 | 宇宙与科幻/行星_卫星 | 14 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsV3zV-Veach_1997_Fig_9.4.md) |
| 745 | PBR + IBL | 在 Shadertoy 中实现完整 PBR/image-bas... | 5/参考/98 | 材质与物体/金属_PBR 材质 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tlBW7-PBR_IBL.md) |
| 781 | Fractal Cave | Fractal Cave 是 iq 的分形洞穴 path tr... | 5/参考/94 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xtt3Wn-Fractal_Cave.md) |
| 794 | Direct Light using MIS | 在 shader 内实现的直接光 MIS 教学 renderer | 5/教程/98 | UI_游戏_教学/教程_技法图鉴 | 12 | P2:教程角色与难度冲突；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSXWt-Direct_Light_using_MIS.md) |
| 829 | Simple path tracer | 教学型单 pass path tracer | 4/教程/96 | 材质与物体/建筑_城市_室内 | 13 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tl3z4-Simple_path_tracer.md) |
| 937 | RiverScape | 水体峡湾 progressive path tracer | 5/参考/96 | 材质与物体/金属_PBR 材质 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dlSGWD-RiverScape.md) |
| 972 | Area lights | raymarched 场景中的面积光和 glossy refl... | 3/教程/92 | 材质与物体/金属_PBR 材质 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfGWs-Area_lights.md) |
| 997 | Path Tracing (Disney BRDF) | 教育向 PBR 路径追踪 shader | 5/参考/98 | 材质与物体/金属_PBR 材质 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cll3R4-Path_Tracing_Disney_BRDF_.md) |

### 半透明、次表面散射与有机材质（16）

学习皮肤、蜗牛、黏液、蜡质和玉石类材质如何用厚度、背光和散射近似表达。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 15 | Snail | 高度完整的程序化微距自然场景 | 5/封顶/92 | 材质与物体/蜡质_皮肤_次表面散射 | 13 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3Gz2-Snail.md) |
| 51 | Goo | 半透明黏液材质 shader | 4/核心/92 | 材质与物体/液体_黏液_凝胶 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lllBDM-Goo.md) |
| 92 | furball | raymarched 毛球 | 4/进阶/85 | 生物与角色/动物_怪物 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGWN-furball.md) |
| 98 | Luminescence | 程序深海水母群渲染器 | 4/案例/86 | 自然与环境/水体/海面_海浪 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sXBRn-Luminescence.md) |
| 251 | Sea Creature | 递归 SDF 海洋生物 shader | 4/进阶/90 | 材质与物体/蜡质_皮肤_次表面散射 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csB3zy-Sea_Creature.md) |
| 309 | Transparent Cube Field | 低成本透明立方体体积场 | 3/核心/88 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ll2SRy-Transparent_Cube_Field.md) |
| 355 | Biomine | gyroid 驱动的有机矿洞 raymarch | 4/进阶/90 | 生物与角色/细胞_血管_有机结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lyGzR-Biomine.md) |
| 422 | Subsurface lattice | 体积纹理驱动的 SDF lattice 材质实验 | 4/核心/91 | 材质与物体/蜡质_皮肤_次表面散射 | 14 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wljSz1-Subsurface_lattice.md) |
| 425 | enlightened dark cloud | 解析薄层散射实验 | 3/教程/91 | 自然与环境/天空与大气/云层_云海 | 12 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slGWM-enlightened_dark_cloud.md) |
| 546 | protoplasm | 透明壳层原生质 shader | 3/核心/88 | 材质与物体/液体_黏液_凝胶 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lllSWr-protoplasm.md) |
| 615 | [SH18] BabyToy | 胎儿羊膜 SDF 有机体 shader | 5/参考/93 | 材质与物体/蜡质_皮肤_次表面散射 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lldyWn-_SH18_BabyToy.md) |
| 627 | Realistic Eye | 眼球材质 R&D shader | 5/参考/94 | UI_游戏_教学/小游戏 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGWj-Realistic_Eye.md) |
| 635 | Alien cocoons | 外星生物茧 raymarch shader | 4/核心/91 | 材质与物体/蜡质_皮肤_次表面散射 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsdGz2-Alien_cocoons.md) |
| 752 | Transparent Lattice | 透明晶格体积累积 shader | 4/核心/92 | 抽象与图案/几何阵列 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd3SDs-Transparent_Lattice.md) |
| 877 | Wax (fake subsurface) | SDF 蜡质材质演示 | 4/教程/94 | 材质与物体/蜡质_皮肤_次表面散射 | 15 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXRj-Wax_fake_subsurface_.md) |
| 900 | subsurface lighting model | SSS 近似材质测试 shader | 3/教程/97 | 材质与物体/蜡质_皮肤_次表面散射 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dltGWl-subsurface_lighting_model.md) |

### Bloom、景深、运动模糊、色调映射与风格化后期（46）

理解最终画面如何通过后处理获得摄影感、复古感或插画感。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 17 | The Drive Home | 雨夜驾驶镜头 shader | 3/案例/89 | 材质与物体/玻璃_水晶_宝石 | 8 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdfBRX-The_Drive_Home.md) |
| 44 | Hex Glitch | 复杂的六边形故障/干扰 shader | 4/进阶/89 | 抽象与图案/拓扑_高维几何 | 11 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lfscD7-Hex_Glitch.md) |
| 109 | Glitch transform | 物体驱动的 glitch 变形 shader | 3/核心/86 | 图像后处理/CRT_VHS_故障艺术 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtyXzW-Glitch_transform.md) |
| 147 | Analytic Motionblur 2D | 解析 2D 运动模糊示例 | 3/教程/91 | 图像后处理/模糊_景深_散景 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSGDm-Analytic_Motionblur_2D.md) |
| 206 | Noise blur | 沿噪声方向场做积分模糊的 2D shader | 3/核心/88 | 图像后处理/模糊_景深_散景 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dlGDN-Noise_blur.md) |
| 211 | Bokeh disc | 圆盘 bokeh 后处理 shader | 3/教程/91 | 图像后处理/模糊_景深_散景 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4d2Xzw-Bokeh_disc.md) |
| 218 | Lens Flare Example | 可复用的程序化镜头光斑 shader | 2/参考/90 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sX3Rs-Lens_Flare_Example.md) |
| 267 | Anisotropic Blur Image Warp | 由向量场驱动的各向异性图像模糊/扭曲 shader | 4/进阶/91 | 图像后处理/模糊_景深_散景 | 13 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldcSDB-Anisotropic_Blur_Image_Warp.md) |
| 302 | Palette Dithering Test | C64 调色板抖动实验 | 3/核心/91 | 材质与物体/机械_装置_显示设备 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtjGRd-Palette_Dithering_Test.md) |
| 333 | FixingPixelArt | 公共领域 CRT 像素艺术后处理 shader | 3/参考/93 | 材质与物体/机械_装置_显示设备 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsjSzR-FixingPixelArt.md) |
| 381 | Bokeh blur | 解析式 bokeh blur 实验 | 4/进阶/89 | 图像后处理/模糊_景深_散景 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldf3RN-Bokeh_blur.md) |
| 427 | Motion Blur Visualization | 极简 motion blur 教学 shader | 2/教程/92 | 图像后处理/模糊_景深_散景 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdXXz4-Motion_Blur_Visualization.md) |
| 435 | Playing around shader | 实验性 buffer 光斑/分形后处理 shader | 4/案例/87 | 抽象与图案/分形 | 12 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NdscDf-Playing_around_shader.md) |
| 449 | dithering: Color Banding Removal | 专门展示色带消除方法的诊断 shader | 3/教程/95 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MslGR8-dithering_Color_Banding_Removal.md) |
| 462 | Full Scene Radial Blur | 展示全场景径向模糊/god rays 后处理的 shader | 4/教程/92 | 图像后处理/模糊_景深_散景 | 9 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsKGRW-Full_Scene_Radial_Blur.md) |
| 505 | [SH16B]Escape | 高速隧道逃离场景 | 4/核心/90 | 材质与物体/建筑_城市_室内 | 14 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lcGWr-_SH16B_Escape.md) |
| 513 | edge glow | 视频后处理边缘发光 shader | 2/教程/89 | 图像后处理/Bloom_Glow | 8 | P3:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdf3zr-edge_glow.md) |
| 514 | mpeg artifacts | 视频故障后处理 shader | 2/核心/88 | 图像后处理/CRT_VHS_故障艺术 | 10 | P3:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md2GDw-mpeg_artifacts.md) |
| 559 | Three Pass DOF Example | 多 pass 景深示例 | 4/教程/93 | 图像后处理/模糊_景深_散景 | 9 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsG3Dz-Three_Pass_DOF_Example.md) |
| 561 | when voxels wed pixels | 把 SDF、体素 DDA 和图像排线结合的 shader | 5/核心/92 | 图像后处理/水彩_素描_风格化 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsKfRw-when_voxels_wed_pixels.md) |
| 580 | Distorted TV | 电视故障后处理 shader | 2/核心/89 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldXGW4-Distorted_TV.md) |
| 581 | Single-pass gaussian blur - fast | 单 pass 大半径高斯模糊优化 shader | 3/教程/93 | 材质与物体/建筑_城市_室内 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltScRG-Single-pass_gaussian_blur_-_fast.md) |
| 590 | GLOW TUTORIAL | 极简 glow 教学 shader | 1/教程/95 | UI_游戏_教学/教程_技法图鉴 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3s3GDn-GLOW_TUTORIAL.md) |
| 591 | Buffer pass bloom | buffer atlas 版 bloom pipeline | 3/教程/94 | 图像后处理/模糊_景深_散景 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsBfRc-Buffer_pass_bloom.md) |
| 599 | Fast edge detection | 基于 raymarch 步进历史的快速描边技术 demo | 3/教程/93 | 抽象与图案/几何阵列 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s2XRd-Fast_edge_detection.md) |
| 618 | One Sample Blur | 利用硬件双线性过滤做 2x2 box blur 的教学 shader | 2/教程/95 | 图像后处理/模糊_景深_散景 | 9 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsdGD2-One_Sample_Blur.md) |
| 628 | Photoshop blends | GLSL 图层混合公式库 | 3/参考/95 | 抽象与图案/万花筒_镜像 | 3 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdS3RW-Photoshop_blends.md) |
| 638 | Camera Obsession #1 | 相机景深与衍射星芒粒子 shader | 3/教程/91 | 宇宙与科幻/星空_星系 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MssXDn-Camera_Obsession_1.md) |
| 677 | tripney spears | tripney spears 是“视频亮度高度图 + 程序版画... | 4/核心/90 | 材质与物体/金属_PBR 材质 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ssBWS-tripney_spears.md) |
| 679 | Analytical Motionblur 3D | Analytical Motionblur 3D 可作为“无需... | 3/教程/93 | 图像后处理/模糊_景深_散景 | 13 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdB3Dw-Analytical_Motionblur_3D.md) |
| 680 | Radial Blur | 经典径向模糊 shader | 2/教程/90 | 宇宙与科幻/能量场_激光_等离子 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGRn-Radial_Blur.md) |
| 710 | Gaussian Blur | 单 pass 视频高斯模糊示例 | 2/教程/92 | 图像后处理/模糊_景深_散景 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdfGDH-Gaussian_Blur.md) |
| 724 | Unstable Universe | 多 pass 后处理链条示例 | 4/核心/92 | 图像后处理/模糊_景深_散景 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtlfz8-Unstable_Universe.md) |
| 729 | Blurry Spheres | 紧凑的单 pass 景深示例 | 3/教程/92 | 图像后处理/模糊_景深_散景 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4scBW8-Blurry_Spheres.md) |
| 782 | Circle & Polygon Lens Flare | 纯 screen-space 程序镜头光晕 shader | 2/案例/88 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xlc3D2-Circle_Polygon_Lens_Flare_.md) |
| 800 | watercolor | 视频水彩风格化 shader | 3/核心/92 | 图像后处理/水彩_素描_风格化 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltyGRV-watercolor.md) |
| 801 | Light rays | 非常干净的 2D light rays 函数样本 | 2/教程/90 | 自然与环境/天空与大气/云层_云海 | 2 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lljGDt-Light_rays.md) |
| 820 | VCR distortion | 单 pass 老录像带劣化滤镜 | 3/核心/92 | 图像后处理/水彩_素描_风格化 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldjGzV-VCR_distortion.md) |
| 832 | GM Shaders: CRT | 结构清楚的 CRT 后处理教程 | 3/教程/93 | 材质与物体/机械_装置_显示设备 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtscRf-GM_Shaders_CRT.md) |
| 842 | The Eye | 极坐标重复盒子加时间采样模糊的 2D shader | 2/案例/87 | 自然与环境/水体/海面_海浪 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd2XDm-The_Eye.md) |
| 860 | Video Glitch | 经典视频故障后处理 shader | 3/核心/91 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtK3W3-Video_Glitch.md) |
| 862 | liquid warp | 基于多层 domain warping 的液态抽象纹理 shader | 2/核心/88 | 材质与物体/液体_黏液_凝胶 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtXXD2-liquid_warp.md) |
| 899 | Pixel Art Aesthetics | 把 3D 解析几何转译成手绘像素艺术的多 pass shader | 4/核心/91 | 材质与物体/机械_装置_显示设备 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tt3yR2-Pixel_Art_Aesthetics.md) |
| 933 | post: bokeh blur, octagon 4pass | 四 buffer 的八边形 bokeh blur 后处理 | 3/教程/92 | 图像后处理/模糊_景深_散景 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lst3Df-post_bokeh_blur_octagon_4pass.md) |
| 941 | oklab - optimized color mix | OKLab 感知混色优化演示 | 1/教程/94 | 宇宙与科幻/能量场_激光_等离子 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttcyRS-oklab_-_optimized_color_mix.md) |
| 995 | Simpler dither godrays | 单 pass、无 buffer 的屏幕空间 god rays 示例 | 3/教程/91 | 图像后处理/模糊_景深_散景 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltsyWl-Simpler_dither_godrays.md) |

## 4. 自然与能量现象：水、地形、云、火焰、宇宙（196）

把前面的几何、噪声和材质组合成可识别的自然/宇宙效果。

### 水体与海面（37）

学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 1 | Seascape | 完全程序生成的海面 shader | 3/核心/98 | 自然与环境/水体/海面_海浪 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms2SD1-Seascape.md) |
| 27 | Very fast procedural ocean | 追求速度的程序海面 shader | 3/核心/91 | 自然与环境/水体/海面_海浪 | 10 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXyzX-Very_fast_procedural_ocean.md) |
| 56 | Tileable Water Caustic | 极简可平铺水下焦散 shader | 2/核心/91 | 抽象与图案/平铺_Truchet_Voronoi | 4 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdlXz8-Tileable_Water_Caustic.md) |
| 96 | Where the River Goes | 河流地形与水流渲染器 | 4/核心/91 | 自然与环境/地形/山脉_峡谷 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xl2XRW-Where_the_River_Goes.md) |
| 102 | Buoy | 浮标与程序海面的交互渲染器 | 4/核心/89 | 自然与环境/水体/海面_海浪 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdsGDB-Buoy.md) |
| 139 | Oceanic | 早期 Shadertoy 程序海洋场景 | 4/核心/92 | 自然与环境/水体/海面_海浪 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sXGRM-Oceanic.md) |
| 167 | Rainier mood | 用哈希网格生成雨滴涟漪的折射 shader | 3/核心/91 | 图像后处理/模糊_景深_散景 | 12 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfyzl-Rainier_mood.md) |
| 177 | Misty Lake | 湖面晨雾风景 shader | 4/核心/92 | 自然与环境/地形/山脉_峡谷 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsB3WR-Misty_Lake.md) |
| 277 | OCEAN ELEMENTAL | MIT 许可的水元素实体 shader | 5/封顶/94 | 材质与物体/液体_黏液_凝胶 | 15 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NdS3zK-OCEAN_ELEMENTAL.md) |
| 303 | Outrun The Rain | 雨中 synthwave 驾驶场景 | 4/核心/91 | 自然与环境/水体/海面_海浪 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltccRl-Outrun_The_Rain.md) |
| 337 | Lonely Waters | 轻量程序海洋 shader | 3/核心/90 | 自然与环境/水体/海面_海浪 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NlKGWK-Lonely_Waters.md) |
| 413 | Stockholms Ström | 水流高度场 shader | 4/核心/91 | 自然与环境/水体/海面_海浪 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dd3Rl-Stockholms_Str_m.md) |
| 467 | Kelp Forest | 程序化水下生态 raymarch 场景 | 5/参考/92 | 材质与物体/蜡质_皮肤_次表面散射 | 12 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llcSz8-Kelp_Forest.md) |
| 489 | Frozen Lake | 平面冰湖 shader | 4/核心/91 | 自然与环境/地形/雪地_冰面 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXyzN-Frozen_Lake.md) |
| 509 | Waterworld | 完整的程序化海岸地形 shader | 5/参考/93 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsBSWm-Waterworld.md) |
| 589 | Malmousque | 多 pass 海岸 raymarch shader | 5/参考/94 | 材质与物体/玻璃_水晶_宝石 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fldSRB-Malmousque.md) |
| 594 | Cross-Galactic Ocean | 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 4/核心/90 | 生物与角色/细胞_血管_有机结构 | 11 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4l2XWh-Cross-Galactic_Ocean.md) |
| 623 | Moana Water Shader | 可交互的体积水体 shader | 5/参考/95 | 材质与物体/液体_黏液_凝胶 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlsyzH-Moana_Water_Shader.md) |
| 624 | Castaway | 海滩与浅海完整场景 shader | 5/参考/95 | UI_游戏_教学/小游戏 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wt3XDj-Castaway.md) |
| 649 | La calanque | 峡湾浅海 raymarch shader | 4/核心/91 | 自然与环境/地形/山脉_峡谷 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mst3Wr-La_calanque.md) |
| 660 | Day at the Lake | Nimitz 风格 cyclic noise 湖景 shader | 5/参考/94 | 自然与环境/天空与大气/云层_云海 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wl3czN-Day_at_the_Lake.md) |
| 661 | International Shipping | CC0 折纸船水面 heightmap shader | 5/参考/94 | 自然与环境/水体/海面_海浪 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlXyzr-International_Shipping.md) |
| 701 | Sea the Night | 夜色海面摄影感 shader | 4/核心/92 | 宇宙与科幻/行星_卫星 | 9 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ssG3Wt-Sea_the_Night.md) |
| 715 | Foamy water | 低成本 2D 水面泡沫纹理 | 2/教程/89 | 材质与物体/液体_黏液_凝胶 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llcXW7-Foamy_water.md) |
| 731 | Elevated coast | 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 3/核心/92 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4l23Rh-Elevated_coast.md) |
| 754 | Xor - Cool Lake | 短小的水面折射/反射参考 | 3/核心/91 | 自然与环境/水体/河流_湖泊 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlXGWf-Xor_-_Cool_Lake.md) |
| 775 | Underwater Sun Rays | 水下仰视场景 shader | 3/核心/90 | 自然与环境/水体/海面_海浪 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdlXDM-Underwater_Sun_Rays.md) |
| 849 | A river | 短小的 3D 高度场河流 shader | 2/核心/88 | 材质与物体/玻璃_水晶_宝石 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsSGWK-A_river.md) |
| 850 | Noise animation - Watery | 域旋转 ridged fbm 动画 shader | 1/案例/84 | 材质与物体/液体_黏液_凝胶 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MssSRS-Noise_animation_-_Watery.md) |
| 858 | Beneath the Sea | 海底高度场场景 shader | 3/核心/90 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ljXWh-Beneath_the_Sea.md) |
| 895 | Rough Seas Porthole | 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4/参考/95 | 材质与物体/金属_PBR 材质 | 10 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtBGWW-Rough_Seas_Porthole.md) |
| 898 | Even faster procedural ocean | 追求速度的单 pass 程序海面 | 3/教程/95 | 自然与环境/水体/海面_海浪 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3scfD7-Even_faster_procedural_ocean.md) |
| 907 | Wind Waker Ocean | Wind Waker 风格的程序海面 shader | 2/核心/91 | UI_游戏_教学/小游戏 | 7 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltfGD7-Wind_Waker_Ocean.md) |
| 911 | Where the River Goes (+ PostFX) | 程序化河流漫游场景 | 5/参考/97 | 材质与物体/玻璃_水晶_宝石 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| 977 | Submerge | 水下氛围 shader | 4/参考/94 | 自然与环境/水体/海面_海浪 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NdBBzm-Submerge.md) |
| 981 | Storm in a teacup | 单 pass 微缩 SDF 场景 | 3/核心/89 | 宇宙与科幻/能量场_激光_等离子 | 9 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsVcWt-Storm_in_a_teacup.md) |
| 983 | anime water splash FX | 动漫风格水花构造案例 | 4/核心/91 | 自然与环境/水体/海面_海浪 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wldcW2-anime_water_splash_FX.md) |

### 地形、山谷、沙漠与自然场景（33）

学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 18 | Elevated | 程序化山地飞行场景 | 4/核心/93 | 自然与环境/地形/山脉_峡谷 | 11 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdX3Rr-Elevated.md) |
| 37 | Sirenian Dawn | 程序化外星黎明地形 shader | 4/核心/88 | 自然与环境/天空与大气/大气散射 | 14 | P3:人工分类理由偏薄；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsyGWV-Sirenian_Dawn.md) |
| 55 | Volcanic | 外星火山地形 shader | 5/封顶/93 | 宇宙与科幻/能量场_激光_等离子 | 13 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsX3RB-Volcanic.md) |
| 82 | Himalayas | 雪山与实时体积云综合场景 | 5/封顶/94 | 自然与环境/天空与大气/大气散射 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdGfzh-Himalayas.md) |
| 93 | Cloudy Terrain | 体积树林和云层的地形飞行场景 | 5/封顶/91 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdlGW7-Cloudy_Terrain.md) |
| 107 | Frozen wasteland | 寒冷荒原 raymarch 场景 | 4/核心/89 | 自然与环境/地形/雪地_冰面 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xls3D2-Frozen_wasteland.md) |
| 146 | Canyon | IQ 的程序峡谷地形 shader | 4/核心/93 | 自然与环境/地形/山脉_峡谷 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdBGzG-Canyon.md) |
| 150 | Mountains | 程序山脉/森林海岸地形 shader | 4/核心/93 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slGD4-Mountains.md) |
| 163 | Desert Canyon | 沿正弦路径挖出的程序沙岩峡谷 shader | 4/核心/91 | 自然与环境/地形/山脉_峡谷 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs33Df-Desert_Canyon.md) |
| 253 | Mouse-Paint Eroded Mountains | 可鼠标绘制的实时侵蚀山地 shader | 5/进阶/94 | 图像后处理/水彩_素描_风格化 | 11 | P2:高优先级但运行能力受限；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| 272 | Frozen Barrens | 多 pass 科幻冰原 shader | 5/封顶/92 | 材质与物体/玻璃_水晶_宝石 | 15 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XltGRX-Frozen_Barrens.md) |
| 276 | Swiss Alps | 多 pass 阿尔卑斯山体与体积云 shader | 5/封顶/94 | 自然与环境/地形/山脉_峡谷 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttcSD8-Swiss_Alps.md) |
| 312 | Neptune Racing | 带声音的外星地形竞速飞行 shader | 4/核心/90 | 宇宙与科幻/行星_卫星 | 15 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtX3Rr-Neptune_Racing.md) |
| 362 | Rolling hills | 低机位草坡 raymarch 场景 | 4/核心/90 | 图像后处理/模糊_景深_散景 | 8 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsf3zX-Rolling_hills.md) |
| 393 | Terrain Erosion Noise | 多 pass 地形侵蚀噪声示例 | 4/核心/92 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7ljcRW-Terrain_Erosion_Noise.md) |
| 457 | Desert Passage | 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 4/核心/90 | 自然与环境/地形/山脉_峡谷 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtyGzc-Desert_Passage.md) |
| 470 | Woods | 程序化森林 SDF 场景 | 5/核心/91 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGD4-Woods.md) |
| 476 | Underground Passageway | 路径同步的地下通道 raymarch 场景 | 4/核心/90 | 材质与物体/金属_PBR 材质 | 10 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcfDf-Underground_Passageway.md) |
| 516 | Desert Sand | 程序化沙漠地形 shader | 4/核心/92 | 自然与环境/地形/山脉_峡谷 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3BzM-Desert_Sand.md) |
| 571 | RME4 - Crater | 程序化陨石坑地貌 shader | 3/核心/90 | 自然与环境/地形/山脉_峡谷 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlSBDt-RME4_-_Crater.md) |
| 626 | Bridge | 单 pass raymarch 雪地桥梁场景 | 4/核心/90 | 自然与环境/地形/雪地_冰面 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mds3z2-Bridge.md) |
| 687 | Advanced Terrain Erosion Filter | 程序地形侵蚀滤镜 | 5/参考/94 | 自然与环境/地形/山脉_峡谷 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| 688 | Sphere FBM Terrain | Sphere FBM Terrain 的核心不是“噪声高度地形” | 5/参考/94 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dGSWR-Sphere_FBM_Terrain.md) |
| 727 | The Cave | 程序洞穴 raymarch 与三平面纹理材质结合的 shader | 3/核心/88 | UI_游戏_教学/小游戏 | 7 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsX3RH-The_Cave.md) |
| 751 | [SH16B] valley flight | 山谷飞行 raymarch | 4/核心/92 | 自然与环境/地形/山脉_峡谷 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XldGR7-_SH16B_valley_flight.md) |
| 773 | grass field with blades | SDF 独立草叶草场 | 5/参考/95 | 生物与角色/细胞_血管_有机结构 | 12 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dd2cWh-grass_field_with_blades.md) |
| 779 | Dry Rocky Gorge | 单 pass 的峡谷飞行 terrain shader | 4/核心/92 | 自然与环境/地形/山脉_峡谷 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslfRN-Dry_Rocky_Gorge.md) |
| 810 | Terrain Tubes | “高度场地形 + SDF 管道”的完整场景 shader | 4/核心/90 | 自然与环境/地形/山脉_峡谷 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sjXzG-Terrain_Tubes.md) |
| 859 | Eroded Terrain Noise | 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 4/教程/94 | 自然与环境/地形/山脉_峡谷 | 11 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtGcWh-Eroded_Terrain_Noise.md) |
| 913 | desert | 轻量沙丘高度场 shader | 2/核心/88 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltcGDl-desert.md) |
| 920 | Foggy Mountains 2 | 短代码雾山 raycast shader | 2/核心/89 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msf3zX-Foggy_Mountains_2.md) |
| 922 | Terrian | 程序雪山峡谷与水面场景 | 4/核心/94 | 材质与物体/玻璃_水晶_宝石 | 14 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd3fR7-Terrian.md) |
| 966 | Paroi Jaune | 黄色岩壁/地貌特写 shader | 5/参考/95 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdycWG-Paroi_Jaune.md) |

### 云、雾、烟与体积积分（49）

掌握沿射线累积密度、透射率、散射、步长和体积光照。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 3 | Clouds | 基于 fbm 密度场的体积云 raymarcher | 3/核心/94 | 自然与环境/天空与大气/云层_云海 | 11 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XslGRr-Clouds.md) |
| 4 | Protean clouds | 完全程序化的三维体积云/星云 shader | 4/进阶/91 | 宇宙与科幻/能量场_激光_等离子 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3l23Rh-Protean_clouds.md) |
| 42 | Cloud Ten | 低空穿越云海的体积云 shader | 4/核心/90 | 图像后处理/水彩_素描_风格化 | 9 | P2:人工分类理由偏薄；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtS3DD-Cloud_Ten.md) |
| 47 | VolumetricIntegration | 参与介质体积积分教学 shader | 3/教程/96 | 宇宙与科幻/能量场_激光_等离子 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlBSRz-VolumetricIntegration.md) |
| 62 | Ether | 极简体积距离场练习 | 3/案例/84 | 宇宙与科幻/能量场_激光_等离子 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsjSW3-Ether.md) |
| 74 | Xyptonjtroz | 外星尘雾地表场景 | 4/案例/87 | 自然与环境/地形/沙漠_荒原 | 10 | P3:视觉主分类低置信度；P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ts3z2-Xyptonjtroz.md) |
| 87 | Volumetric lighting | 体积数据光照实验 | 5/进阶/86 | 宇宙与科幻/星云 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdjBR1-Volumetric_lighting.md) |
| 112 | Magnetismic | 扭曲磁场感的体积云 shader | 4/进阶/89 | 抽象与图案/流线_场线 | 11 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlB3zV-Magnetismic.md) |
| 121 | Atmospheric Scattering Sample | 大气散射教学样本 | 4/教程/94 | 自然与环境/天空与大气/大气散射 | 4 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXDr-Atmospheric_Scattering_Sample.md) |
| 130 | STELLAR CLOUDS | 这是一个高质量体积星云 raymarch 案例 | 5/进阶/92 | 宇宙与科幻/星云 | 16 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DtdSz7-STELLAR_CLOUDS.md) |
| 164 | jetstream | 圆柱壳体积云隧道 shader | 4/核心/89 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlsGRs-jetstream.md) |
| 219 | Storm | 基于体积 raymarch 的风暴云 shader | 4/核心/91 | 抽象与图案/几何阵列 | 9 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd23zh-Storm.md) |
| 243 | attic | 阁楼体积光场景 shader | 4/核心/91 | 材质与物体/建筑_城市_室内 | 8 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mdl3Rr-attic.md) |
| 245 | textured ellipsoids | 当前截图是渐变天空中的一团柔软灰白椭球云状物 | 3/教程/90 | 自然与环境/天空与大气/云层_云海 | 12 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfXW8-textured_ellipsoids.md) |
| 268 | doski canady | 球形大气散射和反射云海 shader | 4/核心/92 | 自然与环境/天空与大气/云层_云海 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldS3Wm-doski_canady.md) |
| 275 | The sun, the sky and the clouds | 天空现象混合实验 shader | 4/参考/91 | 自然与环境/天空与大气/大气散射 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdSXzD-The_sun_the_sky_and_the_clouds.md) |
| 284 | [SH17A] Tiny Clouds | 极短体积云 shader | 3/案例/88 | 自然与环境/天空与大气/云层_云海 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsBfDz-_SH17A_Tiny_Clouds.md) |
| 315 | Structured Vol Sampling | 体积云采样算法演示 | 4/参考/93 | 宇宙与科幻/星空_星系 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mt3GWs-Structured_Vol_Sampling.md) |
| 317 | Cloudy Shapes | 程序化体积云形态实验 | 4/核心/90 | 自然与环境/天空与大气/云层_云海 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdXGRj-Cloudy_Shapes.md) |
| 338 | Cheap Cloud Flythrough | 低成本云层穿飞 shader | 3/核心/89 | 自然与环境/天空与大气/云层_云海 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsc3R4-Cheap_Cloud_Flythrough.md) |
| 354 | Weather | 快速海上天气 shader | 4/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dsXWn-Weather.md) |
| 386 | Chill Smoke Orb | 短小的单 pass 体积烟雾球 | 2/案例/86 | 自然与环境/天空与大气/云层_云海 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tflBDM-Chill_Smoke_Orb.md) |
| 396 | Atmosphere system test | 真实尺度参数的大气散射测试 | 4/教程/94 | 自然与环境/天空与大气/大气散射 | 5 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtBXDz-Atmosphere_system_test.md) |
| 409 | Cloudy spikeball | 云状 spikeball 体积 shader | 3/核心/88 | 自然与环境/天空与大气/云层_云海 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MljXDw-Cloudy_spikeball.md) |
| 445 | Photoreal Clouds | 用随机路径追踪思路渲染云体多次散射的 shader | 5/参考/96 | 自然与环境/天空与大气/云层_云海 | 13 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlcSzs-Photoreal_Clouds.md) |
| 468 | Cloud raymarching | 教学型体积云 marcher | 2/教程/96 | 自然与环境/天空与大气/云层_云海 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WslGWl-Cloud_raymarching.md) |
| 495 | Above the clouds | 经典体积云海 shader | 3/核心/93 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ll2SWd-Above_the_clouds.md) |
| 532 | STARRY NIGHT | 月光星空体积云 shader | 5/参考/95 | 自然与环境/天空与大气/云层_云海 | 14 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dlfWs-STARRY_NIGHT.md) |
| 551 | Volume raycasting | 基础体积 raycasting 示例 | 2/教程/95 | 自然与环境/天空与大气/云层_云海 | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lss3zr-Volume_raycasting.md) |
| 583 | Horizon Clouds | 地平线体积云 raymarch shader | 3/教程/92 | 自然与环境/天空与大气/云层_云海 | 13 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtBXDw-Horizon_Clouds.md) |
| 612 | Postcard | 动态云层明信片风景 | 4/核心/91 | 自然与环境/地形/山脉_峡谷 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdBSWd-Postcard.md) |
| 633 | Single Scattering | 均匀介质单次散射教学 shader | 4/教程/94 | 材质与物体/金属_PBR 材质 | 13 | P2:教程角色与难度冲突；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltj3zW-Single_Scattering.md) |
| 644 | Atmospheric scattering explained | MIT 许可的大气散射教学 shader | 4/教程/96 | 自然与环境/天空与大气/大气散射 | 6 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlBXWK-Atmospheric_scattering_explained.md) |
| 651 | smoke columns | 体积烟柱 raymarch shader | 3/核心/90 | 自然与环境/天空与大气/雾_烟霾 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdjGWc-smoke_columns.md) |
| 658 | Volumetric Raymarching Sample | 多点光体积 raymarch 教学 shader | 4/教程/94 | 抽象与图案/噪声纹理 | 8 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsScDG-Volumetric_Raymarching_Sample.md) |
| 662 | Production Sky Rendering | Hillaire 2020 风格生产天空 LUT shader | 5/参考/96 | 自然与环境/天空与大气/大气散射 | 7 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/slSXRW-Production_Sky_Rendering.md) |
| 689 | Overcast Cloud | Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 5/封顶/96 | 自然与环境/天空与大气/大气散射 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tl33Rn-Overcast_Cloud.md) |
| 707 | Real time PBR Volumetric Clouds | 实时体积云学习案例 | 4/教程/95 | 自然与环境/天空与大气/云层_云海 | 14 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MstBWs-Real_time_PBR_Volumetric_Clouds.md) |
| 735 | Another Cloudy Tunnel 2 | 基于噪声纹理的体积云隧道样本 | 3/核心/90 | 自然与环境/天空与大气/云层_云海 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlSSzV-Another_Cloudy_Tunnel_2.md) |
| 759 | Fast Atmosphere | 面向实时用途的半物理大气散射 shader | 5/参考/98 | 自然与环境/天空与大气/大气散射 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcfSRl-Fast_Atmosphere.md) |
| 770 | VOLUMETRIC CLOUD | 教学价值很高的体积云实现 | 5/教程/97 | 自然与环境/天空与大气/云层_云海 | 15 | P3:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sffzj-VOLUMETRIC_CLOUD.md) |
| 796 | hypertexture - trabeculum 2 | 纯程序 hypertexture 体积 shader | 3/核心/91 | 材质与物体/布料_织物_软体 | 10 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlB3Wt-hypertexture_-_trabeculum_2.md) |
| 807 | Equi-Angular Sampling | 参与介质重要性采样教学 shader | 4/教程/96 | UI_游戏_教学/教程_技法图鉴 | 14 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xdf3zB-Equi-Angular_Sampling.md) |
| 812 | Volumetric Overcast Clouds | 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 4/教程/94 | 自然与环境/天空与大气/云层_云海 | 8 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xttcz2-Volumetric_Overcast_Clouds.md) |
| 887 | Fur Distance Field | SDF 表面毛发壳 shader | 3/核心/89 | 自然与环境/天空与大气/雾_烟霾 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfSR8-Fur_Distance_Field.md) |
| 889 | Sky001 | 单 pass 体积云入门 shader | 3/核心/90 | 自然与环境/地形/山脉_峡谷 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsVGz3-Sky001_.md) |
| 912 | Volumetric cloud | 球形包围体内的体积云 raymarch shader | 4/教程/96 | 自然与环境/天空与大气/云层_云海 | 10 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGRf-Volumetric_cloud.md) |
| 991 | Fur Space 3 | 用重复横截面和半透明累积构造的空间光丝 shader | 1/案例/82 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ddSDS-Fur_Space_3.md) |
| 1000 | Nox | 单 pass 短代码月夜云雾 shader | 3/教程/92 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WfKGRD-Nox.md) |

### 火焰、极光、闪电、等离子与能量线（40）

学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 14 | Flame | 简洁的距离场火焰 shader | 2/核心/87 | 自然与环境/火焰_烟火 | 8 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdX3zr-Flame.md) |
| 21 | Plasma Globe | 程序化等离子球 shader | 3/核心/85 | 宇宙与科幻/能量场_激光_等离子 | 12 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsjXRm-Plasma_Globe.md) |
| 24 | Auroras | 全程序极光 shader | 3/核心/90 | 自然与环境/天空与大气/大气散射 | 6 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtGGRt-Auroras.md) |
| 46 | Volumetric explosion | 球形体积爆炸 shader | 4/核心/88 | 宇宙与科幻/能量场_激光_等离子 | 12 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsySzd-Volumetric_explosion.md) |
| 57 | Hell | 体积地狱/火焰云 shader | 4/进阶/88 | 宇宙与科幻/能量场_激光_等离子 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdfGRX-Hell.md) |
| 61 | Main Sequence Star | 音乐响应的程序化恒星 | 3/核心/87 | 抽象与图案/噪声纹理 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dXGR4-Main_Sequence_Star.md) |
| 69 | Sparks drifting | 无粒子数组的火星漂浮效果 | 3/核心/87 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlKSWm-Sparks_drifting.md) |
| 90 | Demo - Volumetric Lines | 音乐同步的体积线 demo | 4/进阶/86 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slGz4-Demo_-_Volumetric_Lines.md) |
| 97 | Fires | 二维程序火焰对照实验 | 2/教程/94 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsXSWS-Fires.md) |
| 136 | Hot Shower | 短小的热流冲刷行星 shader | 3/案例/87 | 宇宙与科幻/行星_卫星 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lf3Rj-Hot_Shower.md) |
| 176 | Sun surface | 太阳表面体积 raymarch shader | 4/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlSSzK-Sun_surface.md) |
| 181 | Campfire at night | 高完成度的夜间篝火 shader | 5/封顶/94 | 自然与环境/火焰_烟火 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wtc3W2-Campfire_at_night.md) |
| 231 | Alien Core | 小而有效的异形核心 raymarch shader | 3/核心/87 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tcXRr-Alien_Core.md) |
| 266 | Combustible Voronoi | 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 3/核心/89 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tlSzl-Combustible_Voronoi.md) |
| 271 | Flames | 空间反演和体积噪声结合的火焰 shader | 4/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXGRf-Flames.md) |
| 288 | 3D Fire [340] | 340 字符级 3D 火焰 raymarch | 3/案例/88 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3XXSWS-3D_Fire_340_.md) |
| 299 | Chain Spell | 魔法链环 raymarch 草图 | 4/案例/88 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms2BRz-Chain_Spell.md) |
| 330 | Ball Of Fire | 紧凑的程序火球/日冕 shader | 2/核心/88 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsf3RH-Ball_Of_Fire.md) |
| 331 | Lightsaber Duel | 程序动画光剑对决 shader | 5/封顶/91 | 宇宙与科幻/能量场_激光_等离子 | 8 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsVXRh-Lightsaber_Duel.md) |
| 361 | electron | 球体内的电子云/等离子体体积效果 | 3/核心/88 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MslGRn-electron.md) |
| 384 | 301's Fire Shader - Remix 3 | 短小的 plasma-fire remix shader | 2/核心/86 | 材质与物体/建筑_城市_室内 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ttGWM-301_s_Fire_Shader_-_Remix_3.md) |
| 394 | Torus_Thingy_8 | raymarched 发光 torus/knot 小品 | 3/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt2fDz-Torus_Thingy_8.md) |
| 420 | Fire!Fire! | 三 buffer 假流体火焰 shader | 4/进阶/92 | 宇宙与科幻/能量场_激光_等离子 | 12 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sdGBzt-Fire_Fire_.md) |
| 433 | Topologica | CC0 的低频噪声密度场可视化 | 2/案例/86 | 图像后处理/Bloom_Glow | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4djXzz-Topologica.md) |
| 437 | Sparks from fire | 纯 2D 火星素材生成 shader | 3/核心/89 | 自然与环境/火焰_烟火 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wl2Gzc-Sparks_from_fire.md) |
| 450 | Flaring | 用 ridged/domain-warped FBM 生成程序... | 3/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsSGzy-Flaring.md) |
| 503 | Rainbow Laser Beam | 屏幕空间彩虹激光特效 | 1/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtBXW3-Rainbow_Laser_Beam.md) |
| 517 | Plasma Waves | 纯 2D 的发光曲线壁纸 shader | 2/核心/88 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltXczj-Plasma_Waves.md) |
| 538 | LIGHTNING | 雷暴体积云 shader | 5/参考/94 | 宇宙与科幻/能量场_激光_等离子 | 16 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WscyWB-LIGHTNING.md) |
| 579 | AI not included | CC0 的霓虹心形 shader | 3/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ctd3Rl-AI_not_included.md) |
| 601 | Blue Red Shiny 2 | 极简霓虹隧道 raymarch shader | 3/核心/88 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7cjGRR-Blue_Red_Shiny_2.md) |
| 632 | Electro | 横向电弧 glow shader | 2/教程/90 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4scGWj-Electro.md) |
| 719 | Electric Eel Universe | 圆柱坐标电弧光轨 shader | 2/案例/87 | 抽象与图案/流线_场线 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cdV3DW-Electric_Eel_Universe.md) |
| 768 | Flame in the wind | 低成本程序火焰 shader | 2/案例/88 | 宇宙与科幻/能量场_激光_等离子 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tXXRn-Flame_in_the_wind.md) |
| 798 | Disco Sun Vortex | 暖色抽象太阳涡旋 | 3/案例/88 | 图像后处理/Bloom_Glow | 5 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7cfGzn-Disco_Sun_Vortex.md) |
| 864 | pyroclastic explosion | pyroclastic noise 爆炸表面 shader | 3/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdfGz8-pyroclastic_explosion.md) |
| 876 | Bim Boom Bam | 程序爆炸 atlas generator | 2/案例/86 | 材质与物体/液体_黏液_凝胶 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcKGRc-Bim_Boom_Bam.md) |
| 882 | Promethean | 无状态体积火焰/粒子感 shader | 3/核心/90 | 自然与环境/火焰_烟火 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tB3zV-Promethean.md) |
| 904 | Re-entry | 单 pass 的重返大气体积火球 | 4/核心/92 | 自然与环境/火焰_烟火 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dGyRh-Re-entry.md) |
| 971 | Anatomy of an explosion | 体积爆炸入门 shader | 3/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xss3DS-Anatomy_of_an_explosion.md) |

### 星空、星云、行星与宇宙尺度（37）

学习星点、分形星云、球面行星、大气边缘和空间构图。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 7 | Star Nest | 体积化的 kaliset 分形星云 shader | 3/核心/90 | 宇宙与科幻/星云 | 8 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlfGRj-Star_Nest.md) |
| 31 | [NV15] Space Curvature | 空间弯曲主题的科幻 shader | 4/案例/88 | 宇宙与科幻/行星_卫星 | 13 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llj3Rz-_NV15_Space_Curvature.md) |
| 38 | Simplicity Galaxy | 音乐响应的分形星云 shader | 3/核心/84 | 宇宙与科幻/星云 | 9 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MslGWN-Simplicity_Galaxy.md) |
| 59 | Gargantua With HDR Bloom | 四 pass 的 Gargantua 黑洞复刻 shader | 5/封顶/91 | 宇宙与科幻/黑洞_引力 | 14 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lstSRS-Gargantua_With_HDR_Bloom.md) |
| 81 | galaxy3 | 二维程序化旋涡星系 | 3/核心/88 | 宇宙与科幻/星空_星系 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsl3zX-galaxy3.md) |
| 86 | Tiny Planet: Earth | 小型地球隐式表面渲染器 | 4/核心/91 | 自然与环境/天空与大气/大气散射 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt3XDM-Tiny_Planet_Earth.md) |
| 100 | Interstellar | 高效的星场穿越效果 | 2/核心/91 | 宇宙与科幻/星空_星系 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xdl3D2-Interstellar.md) |
| 113 | Supernova remnant | 超新星残骸体积云渲染器 | 4/核心/89 | 宇宙与科幻/能量场_激光_等离子 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdKXzc-Supernova_remnant.md) |
| 158 | Tiny Planet Clouds | 球面地形与体积云结合的 tiny planet shader | 4/核心/92 | 宇宙与科幻/行星_卫星 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldyXRw-Tiny_Planet_Clouds.md) |
| 160 | Galaxy of Universes | 极简的分形星系 shader | 3/案例/88 | 抽象与图案/流线_场线 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXSzS-Galaxy_of_Universes.md) |
| 199 | Dusty nebula 4 | 体积星云 shader | 4/核心/91 | 宇宙与科幻/星云 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsVXWW-Dusty_nebula_4.md) |
| 234 | Pegasus Galaxy | 4k intro 风格的银河生成 shader | 4/核心/90 | 宇宙与科幻/星云 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lty3Rt-Pegasus_Galaxy.md) |
| 240 | Kerr Newman Black Hole | 以 Kerr-Newman 时空为核心的实时黑洞渲染器 | 5/封顶/96 | 宇宙与科幻/星空_星系 | 13 | P3:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXdfzj-Kerr_Newman_Black_Hole.md) |
| 289 | Star Nursery | 基于 IQ Clouds 的星云育星区 shader | 4/核心/91 | 宇宙与科幻/星云 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGzH-Star_Nursery.md) |
| 346 | Sunrise on saturn | CC0 的环状行星日出 shader | 4/核心/90 | 宇宙与科幻/行星_卫星 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DldXDX-Sunrise_on_saturn.md) |
| 365 | Jupiter and Io | billboard 行星渲染示例 | 4/核心/91 | 宇宙与科幻/行星_卫星 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XXjSRc-Jupiter_and_Io.md) |
| 371 | [NV15] Impact | 包含自生成音频的行星撞击短片 | 4/封顶/91 | 宇宙与科幻/行星_卫星 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltj3zR-_NV15_Impact.md) |
| 373 | Stars and galaxy | CC0 的程序星空与银河背景 shader | 3/核心/90 | 宇宙与科幻/星云 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/stBcW1-Stars_and_galaxy.md) |
| 443 | Protoplanetary disk | 圆柱包围内的体积尘埃盘 renderer | 4/核心/90 | 宇宙与科幻/行星_卫星 | 13 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdtGRl-Protoplanetary_disk.md) |
| 472 | Nebula Explained | 极短的反馈式体积星云 shader | 3/案例/89 | 宇宙与科幻/星云 | 12 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DlySDD-Nebula_Explained.md) |
| 494 | Gas Giant! | 解析球体加程序化大气条带的 gas giant shader | 3/核心/91 | 宇宙与科幻/行星_卫星 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llj3zV-Gas_Giant_.md) |
| 527 | Cartoon Galaxy | 可调参数的体积卡通星系 | 4/核心/91 | 宇宙与科幻/星空_星系 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lGGRG-Cartoon_Galaxy.md) |
| 544 | Black hole with accretion disk | 近似黑洞透镜 shader | 4/核心/91 | 宇宙与科幻/星云 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsBXW3-Black_hole_with_accretion_disk.md) |
| 555 | Awesome star | 程序化恒星 shader | 3/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lfSzS-Awesome_star.md) |
| 572 | Dying Universe | 解析星点和反射地面的宇宙粒子 shader | 3/案例/88 | 宇宙与科幻/星空_星系 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MllSDX-Dying_Universe.md) |
| 685 | No Man's Starfield | 程序化星图飞行 shader | 4/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtcGDf-No_Man_s_Starfield.md) |
| 697 | Type 2 Supernova | 单 pass 超新星残骸体积渲染 | 4/核心/91 | 宇宙与科幻/能量场_激光_等离子 | 13 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsyXDK-Type_2_Supernova.md) |
| 733 | Warp Speed 2 | 单 pass 短代码 warp/starfield shader | 2/案例/86 | 宇宙与科幻/星云 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tjSDt-Warp_Speed_2.md) |
| 749 | Protoplanet | 程序 crater 行星 | 4/核心/93 | 宇宙与科幻/行星_卫星 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsGBDt-Protoplanet.md) |
| 814 | Orbital Flights | 单 Image pass 的地球轨道飞行 shader | 5/参考/95 | 自然与环境/天空与大气/大气散射 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4lVGRy-Orbital_Flights.md) |
| 821 | Kepler 256o | 解析球体行星渲染样本 | 4/核心/92 | 宇宙与科幻/行星_卫星 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsjGRd-Kepler_256o.md) |
| 831 | Space Orb | 2D 风格化行星 renderer | 4/核心/91 | 宇宙与科幻/行星_卫星 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4fsXDj-Space_Orb.md) |
| 853 | Starship_reentry | 屏幕空间高速光轨 shader | 2/案例/85 | 宇宙与科幻/飞船_太空结构 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XX3fDH-Starship_reentry.md) |
| 916 | Night's Backbone | 纯程序化银河生成样本 | 3/核心/93 | 生物与角色/骨骼_动作_程序角色 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdyfDm-Night_s_Backbone.md) |
| 929 | BlackHole | 朴素黑洞引力弯曲 shader | 2/案例/86 | 宇宙与科幻/黑洞_引力 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdjXDy-BlackHole.md) |
| 935 | in space | 极坐标线场与行星地平线合成的太空图形 shader | 2/核心/87 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sldGDf-in_space.md) |
| 965 | galaxy spirals: ellipmod +Perlin | 这是一个程序化星系旋臂/密度波 shader | 3/核心/89 | 宇宙与科幻/星空_星系 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms3czX-galaxy_spirals_ellipmod_Perlin.md) |

## 5. 状态系统：多 Pass、反馈、模拟、音频与交互（175）

理解 shader 不只是单帧公式，也可以变成小型实时系统。

### 多 Pass 管线、反馈 Buffer 与时间累积（11）

掌握 Buffer A/B/C/D、上一帧反馈、历史累积、重投影和 pass 分工。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 76 | Liquid Toy | 这是一个“假流体高度场”范例 | 4/进阶/86 | 材质与物体/液体_黏液_凝胶 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fljBWc-Liquid_Toy.md) |
| 404 | LEGO Denoising | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | 5/封顶/94 | 材质与物体/建筑_城市_室内 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msG3zG-LEGO_Denoising.md) |
| 421 | Radiance Cascades | 这是一个把 Radiance Cascades 论文思路压进... | 5/参考/96 | 图像后处理/水彩_素描_风格化 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtlBzX-Radiance_Cascades.md) |
| 423 | Light Propagation Volume | Shadertoy 版 32^3 Light Propagat... | 5/参考/96 | 自然与环境/天空与大气/雾_烟霾 | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdtSRn-Light_Propagation_Volume.md) |
| 518 | Fractal Explorer Multi-res. | 可交互的 Mandalay 分形浏览器 | 5/参考/94 | 抽象与图案/分形 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdV3Wz-Fractal_Explorer_Multi-res.md) |
| 539 | Face Generator | 把小型 FFHQ 生成器完整写进 GLSL 的 shader | 5/参考/93 | 生物与角色/人物_人脸 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtXfDs-Face_Generator_.md) |
| 562 | Sinking | 反馈驱动的蓝绿色星云/下沉空间 shader | 3/核心/89 | 图像后处理/水彩_素描_风格化 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsVfWy-Sinking.md) |
| 683 | Jump Flooding | 多 buffer 的 2D 距离场生成演示 | 4/教程/95 | 生物与角色/动物_怪物 | 11 | P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4syGWK-Jump_Flooding.md) |
| 692 | Desert Passage II | 把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 r... | 5/参考/94 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdGcDt-Desert_Passage_II.md) |
| 827 | ♫ Neuron proximitors | 音频驱动的 GPU 点状态网络 | 4/核心/89 | 抽象与图案/几何阵列 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlsBDj-_Neuron_proximitors_.md) |
| 942 | Reservoir sampling | 神庙廊柱场景中的储层采样环境遮蔽案例 | 5/参考/96 | 图像后处理/像素_ASCII_低保真 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/stVfWc-Reservoir_sampling.md) |

### 流体、粒子、反应扩散与元胞自动机（60）

学习如何把状态压进纹理，在 GPU 上推进动态系统。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 11 | expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | 4/进阶/86 | 抽象与图案/模拟场可视化 | 13 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dcGW2-expansive_reaction-diffusion.md) |
| 26 | Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | 5/进阶/86 | 材质与物体/液体_黏液_凝胶 | 10 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsKXR3-Multiscale_MIP_Fluid.md) |
| 33 | spilled | 用反馈纹理做出的快速黏稠流体 shader | 4/进阶/86 | 材质与物体/液体_黏液_凝胶 | 14 | P3:人工分类理由偏薄；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsGSRd-spilled.md) |
| 35 | Paint streams | 像素粒子追踪的保守颜料流 shader | 4/进阶/83 | 抽象与图案/流线_场线 | 12 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtfyDj-Paint_streams.md) |
| 54 | Lover 2 | 多 buffer 的生成式一笔画曲线 shader | 4/进阶/84 | 图像后处理/水彩_素描_风格化 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ssjyWc-Lover_2.md) |
| 60 | Chimera's Breath | 带 vorticity confinement 的实时 2D... | 5/进阶/92 | 自然与环境/天空与大气/雾_烟霾 | 5 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tGfDW-Chimera_s_Breath.md) |
| 65 | Dry ice 2 | 完整的干冰雾模拟和渲染 demo | 5/封顶/91 | 自然与环境/天空与大气/雾_烟霾 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WlVyRV-Dry_ice_2.md) |
| 67 | molten bismuth | 自反馈的金属流体表面 shader | 4/进阶/86 | 抽象与图案/噪声纹理 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdVXWy-molten_bismuth.md) |
| 99 | Rock-Paper-Scissor-4D | 四通道循环反应扩散反馈系统 | 5/进阶/90 | 抽象与图案/模拟场可视化 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sK3RD-Rock-Paper-Scissor-4D.md) |
| 108 | Suture Fluid | 二维反馈状态场的假流体系统 | 4/进阶/88 | 材质与物体/液体_黏液_凝胶 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XddSRX-Suture_Fluid.md) |
| 140 | curtain and ball | 多 buffer 布料物理实验 | 5/进阶/90 | 材质与物体/布料_织物_软体 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MldXWX-curtain_and_ball.md) |
| 151 | Sinuous | 用粒子和反馈伪装流体的多 pass shader | 4/核心/90 | 抽象与图案/流线_场线 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sGSDw-Sinuous.md) |
| 156 | Synaptic | 3D 粒子反馈光轨 shader | 4/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdG3Dd-Synaptic.md) |
| 190 | Interactive Shoal of fish | 交互式二维鱼群 shader | 4/核心/92 | 生物与角色/动物_怪物 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldd3DB-Interactive_Shoal_of_fish.md) |
| 192 | Lattice Boltzmann | 基于格子 Boltzmann 思路的二维流体 shader | 5/进阶/94 | 抽象与图案/模拟场可视化 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdyGzy-Lattice_Boltzmann_.md) |
| 202 | Viscous Fingering | 流体感连续元胞自动机 shader | 4/核心/92 | 抽象与图案/模拟场可视化 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xst3Dj-Viscous_Fingering.md) |
| 215 | Multistep Fluid Simulation | 多步二维不可压流体模拟 shader | 5/进阶/95 | 抽象与图案/发光抽象_霓虹 | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSczK-Multistep_Fluid_Simulation.md) |
| 232 | Global Wind Circulation | 基于海陆图和简化气压模型的全球风场 shader | 5/参考/93 | 抽象与图案/流线_场线 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdGBWG-Global_Wind_Circulation.md) |
| 264 | Fluid Mosaic | 流体驱动的自修复 Voronoi 粒子 shader | 5/进阶/93 | 抽象与图案/流线_场线 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlVfDR-Fluid_Mosaic.md) |
| 294 | strange fluid | 反馈采样式“怪流体” shader | 3/核心/88 | 抽象与图案/噪声纹理 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcGW2-strange_fluid.md) |
| 304 | Wave Propagation Effect | 经典二维水波传播示例 | 3/教程/96 | UI_游戏_教学/小游戏 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsd3DB-Wave_Propagation_Effect.md) |
| 336 | Sand Rain | 反馈 buffer 粒子雨 shader | 4/核心/90 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdGSzw-Sand_Rain.md) |
| 347 | physics engine | 在 Shadertoy buffer 中实现的刚体方块物理引擎 | 5/参考/94 | 图像后处理/像素_ASCII_低保真 | 10 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXBD8-physics_engine.md) |
| 348 | Emergence of life | 粒子-流体-黏菌混合的多 buffer 生命涌现模拟 | 5/进阶/94 | 抽象与图案/模拟场可视化 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt2BR1-Emergence_of_life.md) |
| 356 | Branching Paths | 多 buffer 反馈式分叉路径模拟 | 4/进阶/91 | 图像后处理/水彩_素描_风格化 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ts33DS-Branching_Paths.md) |
| 360 | 2D Cloth | 极简 2D Verlet 布料模拟 | 3/教程/92 | 抽象与图案/流线_场线 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dG3R1-2D_Cloth.md) |
| 379 | Crowdy waves 2 | 多 buffer 的 Voronoi 粒子追踪 shader | 5/进阶/91 | 自然与环境/水体/海面_海浪 | 11 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3ty3Dy-Crowdy_waves_2.md) |
| 383 | single pass CFD | 这是一个单 buffer 的二维流体近似 | 4/进阶/89 | 抽象与图案/噪声纹理 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdKXRy-single_pass_CFD.md) |
| 414 | Reaction Diffusion - 2 Pass | 两 pass 自反馈反应扩散 shader | 4/核心/91 | 抽象与图案/模拟场可视化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsG3z1-Reaction_Diffusion_-_2_Pass.md) |
| 458 | SmoothLife(L) | SmoothLife 连续细胞自动机实现 | 4/教程/95 | 生物与角色/细胞_血管_有机结构 | 15 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtdSDn-SmoothLife_L_.md) |
| 463 | Lover | 用反馈 buffer 模拟纸面曲线被心形场约束的情人节 shader | 5/进阶/92 | 图像后处理/像素_ASCII_低保真 | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fsjyR3-Lover.md) |
| 493 | maze worms / graffitis 3c | 极简 feedback automata shader | 3/核心/90 | 生物与角色/细胞_血管_有机结构 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2cRD-maze_worms_graffitis_3c.md) |
| 541 | Curling Smoke | curl noise 反馈烟雾 shader | 4/核心/92 | 抽象与图案/流线_场线 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cl23Wt-Curling_Smoke.md) |
| 548 | Satin Flow | 多 buffer 曲率驱动流动纹理 | 5/参考/94 | 材质与物体/布料_织物_软体 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mstczn-Satin_Flow.md) |
| 573 | Magic Particles Multi-Pass | feedback motion blur 的魔法粒子 shader | 3/核心/90 | 宇宙与科幻/星空_星系 | 8 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ld3GWS-Magic_Particles_Multi-Pass.md) |
| 585 | Waving particle surface | 多 pass 粒子波面 shader | 4/核心/90 | 自然与环境/水体/海面_海浪 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttB3Rt-Waving_particle_surface.md) |
| 621 | Anisotropic surface reconstruct | SPH 粒子各向异性液体重建 shader | 5/参考/96 | 材质与物体/液体_黏液_凝胶 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/csdfD2-Anisotropic_surface_reconstruct.md) |
| 670 | Bloody | Bloody 可以作为“外部媒体驱动的 2D 波动方程 | 5/参考/91 | 材质与物体/液体_黏液_凝胶 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sKGWw-Bloody.md) |
| 675 | FFT Fluid | 在 Shadertoy 多 buffer 中实现的频域流体模拟 | 5/参考/90 | 抽象与图案/噪声纹理 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdBGWG-FFT_Fluid.md) |
| 682 | Interactive Fluid Simulation | Interactive Fluid Simulation 可作... | 5/参考/96 | UI_游戏_教学/小游戏 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtGcDK-Interactive_Fluid_Simulation.md) |
| 684 | Raymarched reaction-diffusion | Raymarched reaction-diffusion 可... | 4/核心/92 | 抽象与图案/模拟场可视化 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MstXWS-Raymarched_reaction-diffusion.md) |
| 717 | Volumetric 3D fluid | 用 cubemap 保存 128^3 体素场的 3D 流体模拟... | 5/参考/95 | 宇宙与科幻/能量场_激光_等离子 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wlG3RW-Volumetric_3D_fluid.md) |
| 722 | Biological Particles | 高度压缩的多缓冲生态模拟 | 5/参考/96 | 自然与环境/天空与大气/雾_烟霾 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tBGzh-Biological_Particles.md) |
| 740 | Squishy balls | 把简化物理状态写进 feedback buffer | 4/核心/93 | 材质与物体/玻璃_水晶_宝石 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltjBzK-Squishy_balls.md) |
| 742 | Lava blaster | Voronoi particle tracking 驱动的熔岩... | 5/参考/92 | 宇宙与科幻/能量场_激光_等离子 | 11 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdtXzs-Lava_blaster.md) |
| 753 | Everything's A Caustic | “流体场驱动焦散”的多 pass shader | 5/参考/95 | 生物与角色/骨骼_动作_程序角色 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdBGDm-Everything_s_A_Caustic.md) |
| 767 | Fluid solver | 压缩到单 buffer 的流体模拟参考 | 3/教程/94 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlsBDf-Fluid_solver.md) |
| 769 | Gravitational waves | 把水波反馈用于引力波视觉化的 shader | 4/核心/92 | 材质与物体/玻璃_水晶_宝石 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldy3zK-Gravitational_waves.md) |
| 771 | Mountains & Lakes | “可看见边界的水文模拟 diorama” | 5/参考/96 | 材质与物体/液体_黏液_凝胶 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7tSSDD-Mountains_Lakes.md) |
| 777 | Vein Melter | self-feedback 脉络/枝晶动力系统 | 4/核心/91 | 抽象与图案/模拟场可视化 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mtc3Dj-Vein_Melter.md) |
| 786 | Everflow | 保守粒子重积分 / SPH-like 流体案例 | 5/参考/92 | 材质与物体/液体_黏液_凝胶 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttBcWm-Everflow.md) |
| 787 | My virtual slime molds | 二维黏菌反馈系统 | 5/参考/95 | 材质与物体/液体_黏液_凝胶 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtBcDG-My_virtual_slime_molds.md) |
| 805 | Lattice Reaction | 短代码但结构清晰的多 pass 反应扩散样本 | 5/参考/95 | 抽象与图案/模拟场可视化 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tlX3zs-Lattice_Reaction.md) |
| 855 | The Chaos Factory | GPU 多 buffer 2D 刚体物理引擎案例 | 5/参考/96 | UI_游戏_教学/图标_界面 | 15 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XfdyRX-The_Chaos_Factory.md) |
| 917 | 3D Water Box | 3D SPH 水箱流体模拟 | 5/参考/97 | 材质与物体/液体_黏液_凝胶 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dscfRf-3D_Water_Box.md) |
| 923 | Towers of Life | 把 Conway's Game of Life 历史堆叠成三维... | 5/教程/96 | UI_游戏_教学/小游戏 | 12 | P2:高优先级但运行能力受限；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXfRH-Towers_of_Life.md) |
| 925 | [SH18] Humanity | 全球尺度生态/气候叙事模拟 | 5/封顶/98 | 宇宙与科幻/行星_卫星 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XttcWn-_SH18_Humanity.md) |
| 945 | Drippy Room | 早期 multipass 水面房间示例 | 4/教程/94 | 材质与物体/建筑_城市_室内 | 14 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MstGWX-Drippy_Room.md) |
| 958 | Dynamical Flame | 用非线性反馈场做出来的火焰动态系统 | 4/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lld3z8-Dynamical_Flame.md) |
| 964 | Viscous Fingering vs Dual Vortex | 带鼠标双涡旋扰动的连续元胞自动机 | 4/教程/94 | 抽象与图案/模拟场可视化 | 14 | P2:教程角色与难度冲突；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsscD4-Viscous_Fingering_vs_Dual_Vortex.md) |

### 音频、鼠标、键盘与交互控制（28）

学习 FFT、Sound pass、iMouse、键盘纹理和交互状态如何影响 shader。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 30 | The Universe Within | 音乐响应的抽象网络飞行 shader | 3/核心/86 | 生物与角色/细胞_血管_有机结构 | 14 | P3:人工分类理由偏薄；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lscczl-The_Universe_Within.md) |
| 50 | Music - Pirates | 以程序音乐为核心的 shader | 4/案例/90 | 自然与环境/水体/海面_海浪 | 10 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldXXDj-Music_-_Pirates.md) |
| 123 | oilArt | 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成... | 5/进阶/86 | 图像后处理/水彩_素描_风格化 | 9 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKGDW-oilArt.md) |
| 129 | sound - acid jam | 完整的 Shadertoy Sound pass acid t... | 4/核心/93 | UI_游戏_教学/图标_界面 | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldfSW2-sound_-_acid_jam.md) |
| 212 | [SH16B] WIP: Warp Tunnel | 音乐驱动的太空 warp tunnel shader | 4/核心/90 | 宇宙与科幻/行星_卫星 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) |
| 305 | Input - Sound | Shadertoy 声音输入教学 shader | 1/教程/98 | 自然与环境/水体/海面_海浪 | 7 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xds3Rr-Input_-_Sound.md) |
| 319 | pixelScreen | LED 屏幕音频可视化与 bloom 管线 | 5/进阶/93 | 材质与物体/机械_装置_显示设备 | 14 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdG3Wc-pixelScreen.md) |
| 388 | Hexagone | 音乐语境的六角线网 shader | 3/核心/89 | 生物与角色/细胞_血管_有机结构 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsl3WB-Hexagone.md) |
| 405 | 4D Beats | 音频同步的 4D 网格发光 shader | 4/进阶/90 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tfK3Dy-4D_Beats.md) |
| 417 | Techno Song (sound) | GPU techno song + 可视化界面 | 5/参考/94 | UI_游戏_教学/图标_界面 | 6 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sls3WM-Techno_Song_sound_.md) |
| 418 | Starleidoscope | 音乐驱动的星空万花筒 | 3/核心/89 | UI_游戏_教学/教程_技法图鉴 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ftt3R7-Starleidoscope.md) |
| 440 | ♫ Sailing Beyond - Hyper Tunnel | demoscene 风格的音乐隧道 shader | 4/核心/90 | 自然与环境/地形/山脉_峡谷 | 12 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.md) |
| 480 | Abandoned base | 带程序化音频的废弃基地走廊 | 5/参考/92 | 材质与物体/建筑_城市_室内 | 12 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsSSRW-Abandoned_base.md) |
| 501 | I/O | 音频响应的抽象 I/O 可视化 | 2/核心/88 | 抽象与图案/几何阵列 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGDS-I_O.md) |
| 569 | Waves Remix | 音频响应版发光波形 shader | 2/核心/88 | 自然与环境/水体/海面_海浪 | 8 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ljGD1-Waves_Remix.md) |
| 584 | @Party Concert Visuals 2020 | CC0 的演出 VJ raymarch shader | 4/案例/90 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtscW4-_Party_Concert_Visuals_2020.md) |
| 602 | Synthwave song (sound) | 完整 GPU synthwave 音画 demo | 5/参考/96 | 材质与物体/机械_装置_显示设备 | 6 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/NddSzl-Synthwave_song_sound_.md) |
| 616 | Homecomputer | SoundCloud 音乐可视化 shader | 4/参考/93 | 自然与环境/水体/海面_海浪 | 12 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdVGWt-Homecomputer.md) |
| 760 | Music - Always With Me | Music - Always With Me 的价值在两个方向 | 5/参考/95 | 图像后处理/水彩_素描_风格化 | 7 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/t3cfWf-Music_-_Always_With_Me.md) |
| 766 | The Sanctuary | “氛围音乐驱动视觉”的代表样本 | 5/参考/94 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ddfWX-The_Sanctuary.md) |
| 806 | Ribbons | 音乐 FFT 驱动的 SDF ribbon 可视化 | 4/核心/92 | 抽象与图案/发光抽象_霓虹 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lds3zr-Ribbons.md) |
| 863 | 3D Audio Visualizer | 真正依赖 musicstream FFT 的 3D 音频可视化... | 4/核心/92 | 宇宙与科幻/能量场_激光_等离子 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dtl3Dr-3D_Audio_Visualizer.md) |
| 884 | Gameboy | 复古 Game Boy 屏幕风格的音频可视化 shader | 2/案例/88 | UI_游戏_教学/小游戏 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdlGzr-Gameboy_.md) |
| 928 | Cell | 受音乐频段驱动的有机细胞管线 shader | 4/核心/94 | 材质与物体/蜡质_皮肤_次表面散射 | 14 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xdl3R4-Cell.md) |
| 949 | My First Shader Sound | 完整的 shader sound 示例 | 4/教程/96 | 抽象与图案/平铺_Truchet_Voronoi | 7 | P2:视觉主分类低置信度；P2:教程角色与难度冲突 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtGSWc-My_First_Shader_Sound.md) |
| 973 | Audio Eclipse | 最小化的音频日食可视化 | 1/案例/84 | UI_游戏_教学/教程_技法图鉴 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdsXWM-Audio_Eclipse.md) |
| 993 | Fractal Audio 01 | 麦克风驱动的三次 Julia 分形 | 2/案例/86 | 抽象与图案/分形 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llB3W1-Fractal_Audio_01.md) |
| 996 | Inercia Royaliptic | 依赖外部 musicstream 的抽象音频反应 raymarch | 4/核心/92 | 自然与环境/水体/河流_湖泊 | 15 | P3:技术标签过载；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/md2GDD-Inercia_Royaliptic.md) |

### 纹理、Cubemap、视频与外部媒体（17）

理解纯程序 shader 和资源驱动 shader 的边界，以及纹理如何当作输入、状态或环境。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 186 | [SH18] Human Document | 把动作捕捉数据压缩并渲染成纸上人体的多 pass shader | 5/进阶/90 | 图像后处理/水彩_素描_风格化 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtcyW4-_SH18_Human_Document.md) |
| 214 | Tissue | 把二维纹理堆叠成组织隧道的 shader | 3/核心/87 | 图像后处理/色彩校正_Tone Mapping | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdBSzd-Tissue.md) |
| 226 | Texture - Better Filtering | 单次纹理采样的改进滤波演示 | 2/教程/94 | 图像后处理/模糊_景深_散景 | 4 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsfGDn-Texture_-_Better_Filtering.md) |
| 274 | Reprojection | 2D 图像到 3D proxy 场景的重投影 demo | 3/核心/89 | 材质与物体/建筑_城市_室内 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdlGzH-Reprojection.md) |
| 296 | Copper / Flesh | 用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验 | 5/进阶/92 | 抽象与图案/噪声纹理 | 15 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WljSWz-Copper_Flesh.md) |
| 363 | Filtering procedurals | 程序纹理抗锯齿教学 shader | 4/参考/93 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdjGR1-Filtering_procedurals.md) |
| 374 | Reprojection II | cubemap 重投影实验 | 4/核心/90 | 材质与物体/建筑_城市_室内 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msf3z4-Reprojection_II.md) |
| 376 | Twisted Columns | 2D 纹理扭曲/柱阵旋涡 shader | 2/案例/85 | 材质与物体/建筑_城市_室内 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xl2GRc-Twisted_Columns.md) |
| 488 | Asymmetric Hexagon Landscape | 预计算 cubemap 距离场驱动的非对称六边形地景 | 5/参考/93 | 生物与角色/细胞_血管_有机结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdtyDs-Asymmetric_Hexagon_Landscape.md) |
| 502 | Texture Repetition V | iq 的纹理去重复示例 | 2/教程/94 | 抽象与图案/平铺_Truchet_Voronoi | 6 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xtl3zf-Texture_Repetition_V.md) |
| 504 | Load Custom Textures | 自定义纹理加载示例和地球渲染 demo | 3/教程/90 | 宇宙与科幻/行星_卫星 | 8 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsGGDd-Load_Custom_Textures.md) |
| 528 | Gaussian Splatting 3 | 2D 各向异性 Gaussian splat 图像重构 demo | 4/参考/92 | 生物与角色/人物_人脸 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dtSfDD-Gaussian_Splatting_3.md) |
| 563 | Extruded Video Image | 把视频亮度转成 3D 挤出像素柱的 raymarch shader | 4/核心/91 | 自然与环境/火焰_烟火 | 10 | P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsdXDB-Extruded_Video_Image.md) |
| 578 | Fractal Texturing | 多尺度纹理采样教学 shader | 3/教程/94 | 抽象与图案/分形 | 5 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mds3R4-Fractal_Texturing.md) |
| 604 | Fidget Cube | 环境光驱动的 SDF 折叠玩具 | 5/参考/92 | 抽象与图案/几何阵列 | 15 | P2:视觉主分类低置信度；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/M3sXDS-Fidget_Cube.md) |
| 988 | Raymarched Surface Displacement | raymarched 纹理位移表面示例 | 3/教程/91 | 抽象与图案/几何阵列 | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dj3Dw-Raymarched_Surface_Displacement.md) |
| 989 | Texture Repetition I | 用 Voronoi cell 随机偏移打散小纹理平铺感的采样函数 | 2/教程/94 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tsGzf-Texture_Repetition_I.md) |

### Shader 内应用、小游戏、GUI 与文字系统（59）

学习 shader 如何实现完整界面、文本、小游戏、课件和状态机。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 71 | Bricks Game | 完整的 Shadertoy 打砖块游戏 | 5/封顶/88 | UI_游戏_教学/小游戏 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MddGzf-Bricks_Game.md) |
| 116 | iResolution, iMouse, iDate, etc | Shadertoy 调试与工具面板 | 3/参考/92 | UI_游戏_教学/字体_文字 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llySRh-iResolution_iMouse_iDate_etc.md) |
| 118 | Oblivion radar | 纯 2D 科幻雷达界面 | 2/核心/88 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s2SRt-Oblivion_radar.md) |
| 125 | Wythoff explorer | Wythoff 构造交互探索器 | 5/参考/91 | UI_游戏_教学/交互演示 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Md3yRB-Wythoff_explorer.md) |
| 137 | Pacman Game | 在 Shadertoy 多 pass 中实现的完整 Pacma... | 5/封顶/94 | UI_游戏_教学/小游戏 | 9 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms3XWN-Pacman_Game.md) |
| 142 | Voxel game Evolution | 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | 5/封顶/94 | UI_游戏_教学/小游戏 | 11 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsByWV-Voxel_game_Evolution.md) |
| 154 | Interactive thinks | 带内置滑杆的交互式体积噪声 shader | 4/参考/89 | 图像后处理/水彩_素描_风格化 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xt3SR4-Interactive_thinks.md) |
| 166 | UI noise halo | UI 风格的噪声发光环 | 2/核心/88 | 宇宙与科幻/能量场_激光_等离子 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3tBGRm-UI_noise_halo.md) |
| 168 | [SH16C] Voxel Game | 在 Shadertoy 多 pass 中运行的微型 Minec... | 5/封顶/95 | 宇宙与科幻/行星_卫星 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtcGDH-_SH16C_Voxel_Game.md) |
| 183 | Handwritten Digit Recognizer CNN | 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | 5/参考/92 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msVXWD-Handwritten_Digit_Recognizer_CNN.md) |
| 187 | vt220 coding at night edition | 复古 VT220 夜间编码 shader | 4/参考/91 | UI_游戏_教学/字体_文字 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdtfzX-vt220_coding_at_night_edition.md) |
| 201 | Clickable Starfield | 可点击的程序化星场/宇宙浏览 shader | 5/参考/92 | 宇宙与科幻/能量场_激光_等离子 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcSDr-Clickable_Starfield.md) |
| 213 | Shader Rally | 完整的 shader 车辆物理/拉力驾驶 demo | 5/封顶/95 | 材质与物体/机械_装置_显示设备 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdcGWS-Shader_Rally.md) |
| 229 | UI Test 5 | 科幻 HUD 组件实验 shader | 4/参考/92 | UI_游戏_教学/小游戏 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Dsf3WH-UI_Test_5.md) |
| 255 | [SH17B] Pixel Shader Dungeon | 这是一个完整的 shader 回合制地牢游戏 | 5/封顶/95 | UI_游戏_教学/小游戏 | 10 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) |
| 291 | glyphspinner | 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | 4/参考/90 | UI_游戏_教学/字体_文字 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsVcDy-glyphspinner.md) |
| 295 | synthetic aperture | 合成孔径/相控阵干涉可视化 shader | 3/参考/88 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldlSzX-synthetic_aperture.md) |
| 326 | Sunset Drive Unlimited | Shadertoy 内的可玩 synthwave endles... | 5/封顶/95 | 材质与物体/机械_装置_显示设备 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wtS3W3-Sunset_Drive_Unlimited.md) |
| 335 | quadtree 3 | 极短的 quadtree 可视化 shader | 2/教程/88 | 生物与角色/细胞_血管_有机结构 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lljSDy-quadtree_3.md) |
| 359 | Super Shader GUI 98 | 在 Shadertoy 内实现的 Win98 风格 GUI 框架 | 5/参考/96 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs2cR1-Super_Shader_GUI_98.md) |
| 378 | Marble Marcher: SE | 把 Marble Marcher 移植到 Shadertoy... | 5/封顶/95 | UI_游戏_教学/小游戏 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3lKyDR-Marble_Marcher_SE.md) |
| 398 | [SH16C] Contra | 这是一个把 Contra 横版动作游戏压进 Shadertoy... | 5/封顶/95 | 材质与物体/机械_装置_显示设备 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XltGDr-_SH16C_Contra.md) |
| 447 | Crossy Penguin [MIGJRV] | 这是一个把 Crossy Road 类型玩法改写成 Shade... | 5/封顶/94 | 自然与环境/地形/雪地_冰面 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dKXDG-Crossy_Penguin_MIGJRV_.md) |
| 456 | Fractal Explorer DOF | 交互式分形浏览器 | 5/参考/93 | 抽象与图案/分形 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdyGRW-Fractal_Explorer_DOF.md) |
| 466 | Futuristic 3D circle | 多 pass 未来 HUD 圆环效果 | 4/核心/91 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsG3D3-Futuristic_3D_circle.md) |
| 510 | Candy Crush | 把完整 Candy Crush 式消除游戏塞进 Shadert... | 5/封顶/95 | UI_游戏_教学/小游戏 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdtSDH-Candy_Crush.md) |
| 520 | A quine | 在黑底左上角显示一大块细小灰白文字 | 3/案例/88 | UI_游戏_教学/字体_文字 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llcyD2-A_quine.md) |
| 523 | TextCandy | 文字特效 shader | 4/核心/90 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sfGRH-TextCandy.md) |
| 556 | [SH16C] Doom | 这是一个把 Doom 式 2.5D 关卡、sector/sid... | 5/封顶/97 | UI_游戏_教学/小游戏 | 12 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lldGDr-_SH16C_Doom.md) |
| 597 | Ascii Art | 经典 bitmap-to-ASCII shader | 2/教程/90 | 图像后处理/像素_ASCII_低保真 | 9 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lssGDj-Ascii_Art.md) |
| 630 | 2D Vector Graphics Library | Cairo 风格 GLSL 2D 矢量绘图库 | 5/参考/94 | UI_游戏_教学/小游戏 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lslXW8-2D_Vector_Graphics_Library.md) |
| 643 | GLSL Auto Tetris | GPU framebuffer Tetris 状态机 shader | 5/封顶/94 | UI_游戏_教学/小游戏 | 8 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dlSzs-GLSL_Auto_Tetris.md) |
| 650 | Relentless | 科幻高速 UI/场景 shader | 3/核心/89 | UI_游戏_教学/小游戏 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lss3WS-Relentless.md) |
| 666 | The Typist | 紧凑的字符散景 shader | 3/案例/88 | UI_游戏_教学/字体_文字 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/sd3czM-The_Typist.md) |
| 705 | GRIS Pause Menu | 键盘驱动的极简暂停菜单 | 3/教程/92 | UI_游戏_教学/小游戏 | 8 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dl3RH-GRIS_Pause_Menu.md) |
| 723 | Procedural Swords | 完整的像素剑生成管线 | 5/参考/94 | 抽象与图案/平铺_Truchet_Voronoi | 9 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/slBXWc-Procedural_Swords.md) |
| 761 | Rubik's Ball | “魔方移动序列 + SDF 球壳建模 + 程序敲击声”的动画样本 | 5/参考/94 | 生物与角色/骨骼_动作_程序角色 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tslfWs-Rubik_s_Ball.md) |
| 765 | 96-bit 8x12 Font | 无纹理 8x12 位图字体 shader | 3/教程/92 | 材质与物体/机械_装置_显示设备 | 3 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mt2GWD-96-bit_8x12_Font.md) |
| 772 | UI Test 4 | 纯 GLSL 的科幻 HUD 组件库式 shader | 4/核心/92 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7t3fzs-UI_Test_4.md) |
| 776 | Commodore 64 | 在 Shadertoy buffer 中实现的简化 Commo... | 5/参考/96 | UI_游戏_教学/教程_技法图鉴 | 6 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xs3XW4-Commodore_64.md) |
| 809 | runes | 程序符文生成 shader | 2/案例/88 | 材质与物体/金属_PBR 材质 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsXSRn-runes.md) |
| 817 | Input - Time | 用 ShaderToy iDate.w 绘制真实模拟钟表的输入教程 | 1/教程/88 | UI_游戏_教学/教程_技法图鉴 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXGz8-Input_-_Time.md) |
| 819 | Input - Mouse | 最小 Shadertoy 鼠标输入语义教程 | 1/教程/89 | UI_游戏_教学/教程_技法图鉴 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Mss3zH-Input_-_Mouse.md) |
| 838 | Input - Keyboard | Shadertoy 键盘输入纹理的最小可视化示例 | 1/教程/92 | UI_游戏_教学/图标_界面 | 7 | P2:视觉主分类低置信度；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXGzf-Input_-_Keyboard.md) |
| 840 | Matrix Rain Shader | 视频驱动的绿色数字雨叠加效果 | 3/核心/91 | UI_游戏_教学/字体_文字 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsXSDn-Matrix_Rain_Shader.md) |
| 886 | Pangram | 无纹理的程序线段字体 shader | 2/教程/89 | UI_游戏_教学/字体_文字 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdXGRB-Pangram.md) |
| 890 | Shadertext proportional spacing | 无纹理比例间距 SDF 字体 shader | 3/参考/90 | UI_游戏_教学/字体_文字 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s3XDn-Shadertext_proportional_spacing.md) |
| 891 | [SH18] Humanimation | 用硬编码动作采样点驱动的 SDF 人形舞蹈 shader | 5/参考/97 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltdcW7-_SH18_Humanimation_.md) |
| 903 | Digital Rain | 最小 Matrix 数字雨 shader | 1/案例/84 | UI_游戏_教学/字体_文字 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldccW4-Digital_Rain.md) |
| 931 | Aurora Explorer [re] | 交互式体积分形探索 shader | 4/进阶/91 | UI_游戏_教学/交互演示 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dtSzX-Aurora_Explorer_re_.md) |
| 948 | font morph | SDF 字体 morph 小品 | 1/案例/85 | UI_游戏_教学/字体_文字 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltcXzs-font_morph.md) |
| 952 | Hangman+Alphabet Recognizer CNN | Shadertoy 内的吊人游戏与手写字母识别器 | 5/参考/96 | 材质与物体/机械_装置_显示设备 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mtKGDw-Hangman_Alphabet_Recognizer_CNN.md) |
| 954 | BattleShips | 在 Shadertoy 里实现完整 Battleship 玩法... | 5/封顶/98 | UI_游戏_教学/小游戏 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7dscD2-BattleShips.md) |
| 955 | Decodering | 透视字体图集数据墙 shader | 1/案例/84 | UI_游戏_教学/字体_文字 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cdKBWG-Decodering.md) |
| 968 | Basic Color Picker | Shadertoy 内可复用 HSV 取色器 | 3/教程/92 | UI_游戏_教学/教程_技法图鉴 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4cjBDc-Basic_Color_Picker.md) |
| 985 | SDF Texture Font | 高价值的 SDF 字体参考 | 3/教程/96 | UI_游戏_教学/字体_文字 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llcXRl-SDF_Texture_Font.md) |
| 986 | Numbers | 无贴图数字打印和调试图表 shader | 2/教程/90 | UI_游戏_教学/字体_文字 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sf3RN-Numbers.md) |
| 994 | Sprite Sheet" Text Rendering | 面向大块文本的编码式 SDF 字体渲染 shader | 1/教程/90 | UI_游戏_教学/教程_技法图鉴 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| 998 | Easy Text in Shaders | 面向 shader 调试和 UI 的宏式文本框架 | 2/教程/91 | UI_游戏_教学/字体_文字 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dsGXDt-Easy_Text_in_Shaders.md) |

## 6. 完整作品：风格、工程组织、性能与改写（137）

把单项技术整理成完整可读、可改、可复用的作品结构。

### 风格化插画、海报、笔触与非真实感渲染（40）

学习如何用有限形状、线条、色板和后期构成明确风格。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 40 | Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | 3/核心/89 | 图像后处理/水彩_素描_风格化 | 5 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fstyD4-Coastal_Landscape.md) |
| 45 | notebook drawings | 视频到手绘笔记本风格的后处理 shader | 3/案例/88 | 图像后处理/水彩_素描_风格化 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtVGD1-notebook_drawings.md) |
| 48 | up in the cloud sea | 分层插画云海 shader | 2/核心/90 | 自然与环境/水体/海面_海浪 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ndc3zl-up_in_the_cloud_sea.md) |
| 72 | Cyber Fuji 2020 | 2D SDF 复古富士山海报 | 2/核心/90 | 自然与环境/水体/海面_海浪 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wt33Wf-Cyber_Fuji_2020.md) |
| 124 | Noise Contour | 多 pass 非真实感轮廓渲染 | 4/核心/89 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MscSzf-Noise_Contour.md) |
| 127 | Brush Experiment 3 | 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 3/核心/90 | 抽象与图案/几何阵列 | 7 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltj3Wc-Brush_Experiment_3.md) |
| 169 | Hand-drawn Sketch | 把简单 SDF 静物渲染成铅笔素描的 shader | 3/核心/90 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MsSGD1-Hand-drawn_Sketch.md) |
| 217 | Power (Chainsaw Man) | 用 2D SDF 分层绘制的 Power 角色肖像 shader | 4/核心/91 | 材质与物体/液体_黏液_凝胶 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cljGR3-Power_Chainsaw_Man_.md) |
| 242 | ballpoint sketch | 粒子笔尖驱动的圆珠笔速写 shader | 4/核心/90 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldtcWS-ballpoint_sketch.md) |
| 262 | another synthwave sunset thing | 程序化 synthwave 日落 shader | 3/核心/88 | 自然与环境/地形/山脉_峡谷 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsScRK-another_synthwave_sunset_thing.md) |
| 278 | generative art deco 4 | 2D 迭代 art deco 图案 shader | 3/核心/88 | 材质与物体/金属_PBR 材质 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mds3DX-generative_art_deco_4.md) |
| 298 | Miracle Snowflakes | 带静音 sound 草稿遗留的雪花场景 shader | 4/核心/89 | 自然与环境/地形/雪地_冰面 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xsd3zf-Miracle_Snowflakes.md) |
| 308 | Giant Ventifacts Of Calientis V | 一幅程序化科幻沙漠插画 | 4/核心/89 | 宇宙与科幻/飞船_太空结构 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |
| 352 | Blueprint of the Architekt | 音乐驱动的蓝图风 raymarch | 4/核心/90 | 宇宙与科幻/飞船_太空结构 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tySDW-Blueprint_of_the_Architekt.md) |
| 416 | [TWITCH] Sous l'ocean | Voronoi stained-glass 海底图 | 3/核心/88 | 材质与物体/玻璃_水晶_宝石 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsfXDS-_TWITCH_Sous_l_ocean.md) |
| 452 | Waterfall - Procedural GFX | 用 SDF 和渐进采样重现 Escher《Waterfall》... | 5/封顶/93 | 图像后处理/水彩_素描_风格化 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 465 | Painting with Code Demo | 纯 2D 程序绘画 demo | 3/教程/92 | 图像后处理/水彩_素描_风格化 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/dtSfzR-Painting_with_Code_Demo.md) |
| 499 | Toon Cloud | 纯 2D 卡通云 shader | 2/教程/88 | 自然与环境/天空与大气/云层_云海 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t23RR-Toon_Cloud.md) |
| 530 | For the neon style enjoyers | 程序化 synthwave 霓虹场景 | 4/核心/90 | 材质与物体/玻璃_水晶_宝石 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ddcGW8-For_the_neon_style_enjoyers.md) |
| 543 | Balatro Background Shaders | Balatro 风格的程序化旋涡背景 | 2/核心/89 | 材质与物体/液体_黏液_凝胶 | 2 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XXtBRr-Balatro_Background_Shaders.md) |
| 547 | Umbrellar | 2D SDF 雨伞插画 | 2/教程/89 | 抽象与图案/几何阵列 | 9 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4t2SRh-Umbrellar.md) |
| 577 | KITTIES!! | 完全程序化的 2D 小猫贴纸 shader | 3/核心/90 | 生物与角色/动物_怪物 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7lcyz8-KITTIES_.md) |
| 610 | Over the Moon | 纯 2D 月夜冬林 shader | 2/核心/88 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4s33zf-Over_the_Moon.md) |
| 716 | Paper scroll | 纸片剪贴风 2D 视差插画 shader | 3/案例/88 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtjGRc-Paper_scroll.md) |
| 762 | Industry II (sound) | “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 4/核心/92 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xd2GW3-Industry_II_sound_.md) |
| 763 | Creepy Mountains | 很适合学习 2D 氛围剪影的样本 | 3/核心/90 | 宇宙与科幻/行星_卫星 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xlf3Rj-Creepy_Mountains.md) |
| 780 | deadly_halftones | “SDF 主体 -> halftone 后处理 -> audi... | 5/参考/90 | 图像后处理/水彩_素描_风格化 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MddcRr-deadly_halftones.md) |
| 784 | Brush Experiment 2 | 2D 程序笔刷实验 | 2/案例/88 | 图像后处理/像素_ASCII_低保真 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lt23D3-Brush_Experiment_2.md) |
| 785 | Industry | 纯程序 2D 工业场景 | 3/核心/90 | 材质与物体/机械_装置_显示设备 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Msf3D7-Industry.md) |
| 851 | Ohanami Stipple | “程序樱花树 + 点描绘画后处理”的多 pass shader | 3/核心/90 | 图像后处理/水彩_素描_风格化 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tVcWR-Ohanami_Stipple.md) |
| 868 | Cube Circle Sketch | 纯 2D 的等轴测立方体环素描 shader | 4/核心/90 | 图像后处理/水彩_素描_风格化 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3dtBWX-Cube_Circle_Sketch.md) |
| 872 | Seigaiha Mandala | 纯程序 Seigaiha / mandala 极坐标纹样 sh... | 3/核心/88 | 材质与物体/布料_织物_软体 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdtGWf-Seigaiha_Mandala.md) |
| 926 | [SH18] Ink Drawing | SDF 肖像转墨水画的 NPR shader | 3/核心/90 | 图像后处理/水彩_素描_风格化 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MltcDB-_SH18_Ink_Drawing.md) |
| 944 | Snowy | 纯程序 2D 雪景 shader | 2/案例/86 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dl3R4-Snowy.md) |
| 947 | Windows 95 | 纯 2D 程序图形 shader | 1/案例/84 | 自然与环境/水体/海面_海浪 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XstXR2-Windows_95.md) |
| 956 | Haunted Forest | 2D 树剪影加程序大气的月夜森林 shader | 3/核心/89 | 宇宙与科幻/行星_卫星 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dl3z7-Haunted_Forest.md) |
| 957 | 80's raymarching | 经典 synthwave 网格日落 raymarch shader | 4/核心/91 | 图像后处理/水彩_素描_风格化 | 16 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsVSRt-80_s_raymarching.md) |
| 961 | Paper-cut Light Box | 多层纸雕灯箱森林的 shader 工程案例 | 5/参考/95 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tsfGW4-Paper-cut_Light_Box.md) |
| 987 | Just snow | 纯程序多层视差降雪 shader | 1/案例/83 | 宇宙与科幻/行星_卫星 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldsGDn-Just_snow.md) |
| 990 | [twitch] Ink & Silver | livecoded 黑墨球体与银色 cage 的反射 raym... | 2/案例/85 | 材质与物体/液体_黏液_凝胶 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wsB3Rz-_twitch_Ink_Silver.md) |

### 大型场景组织、材质 ID、模块化与镜头（47）

学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

> 分类审计提示：本章样本数超过 45，后续需要继续按技术簇和学习梯度拆细。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 6 | Rainforest | 程序化山地雨林渲染器 | 5/封顶/96 | 自然与环境/地形/山脉_峡谷 | 12 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ttSWf-Rainforest.md) |
| 19 | Tribute - Journey! | Journey 风格的程序化沙漠场景 | 5/封顶/91 | UI_游戏_教学/小游戏 | 8 | P2:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldlcRf-Tribute_-_Journey_.md) |
| 29 | Selfie Girl | 复杂的程序化角色 SDF shader | 5/封顶/90 | 自然与环境/地形/雪地_冰面 | 16 | P2:人工分类理由偏薄；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsSBzh-Selfie_Girl.md) |
| 63 | Planet Shadertoy | 程序化行星飞行 demo | 5/封顶/94 | 自然与环境/天空与大气/大气散射 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tjGRh-Planet_Shadertoy.md) |
| 83 | Enscape Cube | 海面体积云与漂浮立方体的综合渲染器 | 5/封顶/88 | 自然与环境/水体/海面_海浪 | 16 | P3:人工分类理由偏薄；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dSBDt-Enscape_Cube.md) |
| 85 | Skyline | 程序化 SDF 城市生成器 | 4/案例/90 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtsSWs-Skyline.md) |
| 95 | Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | 5/封顶/92 | 材质与物体/机械_装置_显示设备 | 16 | P2:人工分类理由偏薄；P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dlyWX-Meta_CRT.md) |
| 101 | Tree in the wind | 全程序的风中枫树场景 | 5/封顶/90 | 自然与环境/地形/山脉_峡谷 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tdjyzz-Tree_in_the_wind.md) |
| 115 | Greek Temple | 程序希腊神庙场景 | 5/封顶/92 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldScDh-Greek_Temple.md) |
| 119 | English Lane | 无限英式乡间小路场景系统 | 5/封顶/91 | 自然与环境/天空与大气/云层_云海 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fsXXzX-English_Lane.md) |
| 128 | Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | 5/封顶/92 | 宇宙与科幻/行星_卫星 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WlKXzm-Orbital_Megastructure.md) |
| 155 | Ladybug | 高度手工建模的 IQ 微距 SDF 场景 | 5/封顶/94 | 图像后处理/模糊_景深_散景 | 11 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4tByz3-Ladybug.md) |
| 182 | Red Crash - Procedural GFX | 程序化科幻坠毁场景 | 5/封顶/91 | 宇宙与科幻/飞船_太空结构 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 208 | Tokyo | 雨夜东京街景 shader | 5/封顶/92 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xtf3zn-Tokyo.md) |
| 230 | Abstract Terrain Objects | 抽象科幻地形装置 shader | 4/核心/90 | 材质与物体/机械_装置_显示设备 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttXGWH-Abstract_Terrain_Objects.md) |
| 256 | Turn n' Burn | 多 pass 飞行演示 shader | 5/封顶/93 | 宇宙与科幻/能量场_激光_等离子 | 14 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlscWX-Turn_n_Burn.md) |
| 257 | Homeward | 多 pass 峡谷飞行短片 shader | 5/封顶/92 | 自然与环境/地形/山脉_峡谷 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Xllfzl-Homeward.md) |
| 327 | Morning Commute | 清晨列车通勤场景 | 5/封顶/92 | 材质与物体/建筑_城市_室内 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdKBz1-Morning_Commute.md) |
| 332 | Columns and Lights | 程序化地下柱廊 raymarch | 4/核心/90 | 材质与物体/建筑_城市_室内 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsf3zr-Columns_and_Lights.md) |
| 353 | Surfer Boy | 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 5/封顶/90 | 材质与物体/蜡质_皮肤_次表面散射 | 12 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldd3DX-Surfer_Boy.md) |
| 358 | Alien corridor | 多 pass 异星有机走廊 | 4/核心/90 | 宇宙与科幻/飞船_太空结构 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4slyRs-Alien_corridor.md) |
| 436 | Green Field Diorama | 多 pass 的 stylized SDF diorama | 5/参考/94 | 自然与环境/植被/草地 | 12 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7dSGW1-Green_Field_Diorama.md) |
| 496 | Imposter Syndrome | 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 5/参考/94 | 自然与环境/天空与大气/大气散射 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cdlyWr-Imposter_Syndrome.md) |
| 498 | Ishigami Kouko | 大型程序化漫画角色 shader | 5/封顶/95 | 图像后处理/水彩_素描_风格化 | 14 | P2:高优先级但运行能力受限；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcV3Dt-Ishigami_Kouko.md) |
| 500 | Venice | 夜间运河城市 SDF 场景 | 5/参考/93 | 材质与物体/建筑_城市_室内 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdXGW2-Venice.md) |
| 524 | The Popular Shader | demoscene 风格的机器人舞台 shader | 5/参考/92 | 材质与物体/建筑_城市_室内 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdB3Dw-The_Popular_Shader.md) |
| 537 | Industrial Complex | 重复工业走廊 raymarch 场景 | 4/核心/90 | 材质与物体/建筑_城市_室内 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MtdSWS-Industrial_Complex.md) |
| 545 | M-O (from Wall-E) | 无贴图 SDF 角色场景 | 5/核心/92 | 材质与物体/建筑_城市_室内 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WdVfRc-M-O_from_Wall-E_.md) |
| 595 | Elephant | 复杂的 procedural SDF 象群场景 | 5/封顶/96 | 生物与角色/动物_怪物 | 14 | P2:仍在质量队列中；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4dKGWm-Elephant.md) |
| 596 | Infinite City | 用 2D Voronoi 快速生成无限城市等值面的 shader | 4/核心/90 | 生物与角色/细胞_血管_有机结构 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4df3DS-Infinite_City.md) |
| 619 | Shuto Highway 83 | 单 pass 程序化城市/高速道路 shader | 5/封顶/96 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdyyDV-Shuto_Highway_83.md) |
| 665 | On the salt lake | 单 pass SDF 人物步行动画 | 5/参考/94 | 图像后处理/水彩_素描_风格化 | 9 | P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fsXcR8-On_the_salt_lake.md) |
| 673 | Matroshka! | 复杂程序化俄罗斯套娃 SDF 角色/物件 shader | 5/参考/90 | 生物与角色/动物_怪物 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlcSzM-Matroshka_.md) |
| 678 | Piano | 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | 5/参考/91 | 抽象与图案/几何阵列 | 10 | P2:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ldl3zN-Piano.md) |
| 726 | ValleyRace | 面向速度感的多 pass 程序场景 | 5/参考/94 | 宇宙与科幻/飞船_太空结构 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MlKGWK-ValleyRace.md) |
| 757 | Alien Space Jockey | 单 pass 高复杂度 SDF 电影场景 | 5/参考/94 | 材质与物体/蜡质_皮肤_次表面散射 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/mdB3Rh-Alien_Space_Jockey.md) |
| 811 | Space Glider 2020 VR | 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程 | 5/封顶/96 | 自然与环境/天空与大气/大气散射 | 16 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdGfDG-Space_Glider_2020_VR.md) |
| 830 | Wonderland | 单 pass SDF 童话 diorama | 5/封顶/95 | 材质与物体/建筑_城市_室内 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/W3fBR7-Wonderland.md) |
| 836 | You Are Here | 程序化沙发静物场景 | 5/参考/94 | 材质与物体/布料_织物_软体 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdSGRy-You_Are_Here.md) |
| 852 | Glow City | 基于 grid DDA 的程序城市夜景 shader | 3/核心/89 | 图像后处理/Bloom_Glow | 8 | P3:视觉主分类低置信度；P2:学习主类与视觉主类需要复核 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlsyWB-Glow_City.md) |
| 865 | Rainy London | 单 pass 雨夜伦敦街景 shader | 4/核心/90 | 材质与物体/建筑_城市_室内 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XdSGDc-Rainy_London.md) |
| 871 | Non-Euclidean world | 以 face traversal 和 portal trans... | 5/参考/96 | 宇宙与科幻/能量场_激光_等离子 | 10 | P2:高优先级但运行能力受限 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WsXcWn-Non-Euclidean_world.md) |
| 878 | Morning city | 无 SDF、无贴图的程序城市 shader | 4/核心/89 | 材质与物体/机械_装置_显示设备 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsBSRG-Morning_city.md) |
| 879 | Space Race | 大型单 pass 太空赛车 raymarch shader | 5/参考/94 | 宇宙与科幻/行星_卫星 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtfGzj-Space_Race.md) |
| 883 | [SIG15] Eve Arrives | 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 5/参考/94 | 自然与环境/地形/山脉_峡谷 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llsXRX-_SIG15_Eve_Arrives.md) |
| 960 | I've seen... | Blade Runner 氛围的外星前哨/体素城市场景 | 5/参考/94 | 宇宙与科幻/能量场_激光_等离子 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ll3fz4-I_ve_seen.md) |
| 992 | [SH16B] Mach 1 | 超音速车音画短片 shader | 5/封顶/98 | 材质与物体/机械_装置_显示设备 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MttGz4-_SH16B_Mach_1.md) |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（38）

学习短代码、高性价比近似、循环预算和视觉错觉。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 5 | Creation by Silexars | 极简 demoscene 风格的抽象光学 shader | 4/案例/68 | 抽象与图案/万花筒_镜像 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsXXDn-Creation_by_Silexars.md) |
| 32 | Zippy Zaps [394 Chars] | 394 字符级别的压缩闪电 shader | 4/案例/80 | 宇宙与科幻/能量场_激光_等离子 | 4 | P3:人工分类理由偏薄 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 73 | [2TC 15] Mystery Mountains | 极限压缩的程序化山脉 shader | 4/案例/82 | 自然与环境/地形/山脉_峡谷 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/llsGW7-_2TC_15_Mystery_Mountains.md) |
| 89 | Starship [320] | 320/512 字符风格的飞船残骸发光轨迹 shader | 2/案例/82 | 宇宙与科幻/飞船_太空结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/l3cfW4-Starship_320_.md) |
| 105 | Singularity [381] | 极短公式写成的旋转黑洞视觉 | 2/案例/86 | 宇宙与科幻/黑洞_引力 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3csSWB-Singularity_381_.md) |
| 161 | Dust [417 Chars] | 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 4/案例/86 | 材质与物体/建筑_城市_室内 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cdG3Wd-Dust_417_Chars_.md) |
| 184 | Then and Before - PC4k by Altair | PC 4k intro 式的灰阶多场景 madtracing... | 5/封顶/89 | 自然与环境/地形/山脉_峡谷 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 246 | Sunset [280] | 极短代码的日落云带 raymarch shader | 2/案例/86 | 自然与环境/天空与大气/云层_云海 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wXjSRt-Sunset_280_.md) |
| 249 | Accretion [312] | 312 字符短码风格的吸积盘 shader | 2/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WcKXDV-Accretion_312_.md) |
| 252 | Cosmic [256 Chars] | 256 字符级别的彩色宇宙轨道 shader | 1/案例/84 | 宇宙与科幻/星空_星系 | 4 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/msjXRK-Cosmic_256_Chars_.md) |
| 260 | Origami [318] | 318 字符级别的软阴影纸片 shader | 2/案例/86 | 图像后处理/色彩校正_Tone Mapping | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ctGyWK-Origami_318_.md) |
| 270 | in my crawl space | 4k intro 移植的灰度通道 raymarch shader | 5/封顶/89 | 材质与物体/建筑_城市_室内 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ttlXRf-in_my_crawl_space.md) |
| 297 | Reclaim the streets | live-coded 正交城市 morph shader | 5/封顶/89 | 生物与角色/细胞_血管_有机结构 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/fdSGWw-Reclaim_the_streets.md) |
| 328 | 20210930_CLUB-CAVE-09 | 现场 live-coded 的反馈路径追踪洞穴 | 4/案例/88 | 自然与环境/地形/洞穴_岩壁 | 12 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 380 | [TWITCH] Mandelbox Sweeper | Twitch live coding 产物的 Mandelbo... | 4/案例/88 | 材质与物体/金属_PBR 材质 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 399 | [4k] Sync Cord - Revision 2020 | 音乐同步的 4k intro 风格 buffered rayt... | 5/封顶/90 | 自然与环境/水体/河流_湖泊 | 13 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 406 | glowingMarblingBlack | 极短的黑白 marbling 片元 shader | 1/案例/84 | 抽象与图案/流线_场线 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WtdXR8-glowingMarblingBlack.md) |
| 419 | [Inércia 2022] Glowing Fibers | live coding 风格的发光纤维 raycasting... | 4/案例/88 | 图像后处理/模糊_景深_散景 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 485 | Shield [284] | 极短的科幻 hex shield shader | 2/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cltfRf-Shield_284_.md) |
| 497 | Dark Transit | 极短的低步数隧道 raymarch | 2/案例/86 | 抽象与图案/发光抽象_霓虹 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WcdczB-Dark_Transit.md) |
| 508 | [SH17B] HellCarting | 4k/比赛风格的地狱隧道飞行 shader | 4/案例/89 | 抽象与图案/几何阵列 | 10 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Ms2fWW-_SH17B_HellCarting.md) |
| 529 | Enter The Matrix [399 chars] | 399 字符 Matrix 隧道 | 3/案例/88 | UI_游戏_教学/字体_文字 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 531 | Rocaille [200] | 200 字符级别的抽象光流 shader | 1/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WXyczK-Rocaille_200_.md) |
| 557 | MountainBytes: PPPP 4KiB Windows | 4KiB intro 风格的紫色霓虹山脉飞行 shader | 5/参考/93 | 宇宙与科幻/行星_卫星 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 575 | Mist by Ohno! - part2 | 4KB demo 风格的时间编排 raymarch shader | 4/案例/89 | 抽象与图案/分形 | 11 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 592 | Gabor^2 | 用 128 个 Gabor 基函数重建人像的 shader | 3/案例/90 | 自然与环境/水体/海面_海浪 | 4 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ljSRR-Gabor_2.md) |
| 598 | AsciiArt Teapot -  1117ch | code-golf 风格 Utah teapot SDF | 4/案例/88 | 图像后处理/像素_ASCII_低保真 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
| 622 | Plasma [238] | 短代码 plasma 能量球案例 | 1/案例/86 | 宇宙与科幻/能量场_激光_等离子 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WfS3Dd-Plasma_238_.md) |
| 645 | [4k] Fantasy Escape | Pico-8 风格 4k intro 时间轴 shader | 5/参考/92 | UI_游戏_教学/字体_文字 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/7lcczj-_4k_Fantasy_Escape.md) |
| 667 | Waveform [315] | 极短的霓虹波形 raymarch | 2/案例/86 | 自然与环境/水体/海面_海浪 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/Wcc3z2-Waveform_315_.md) |
| 721 | Primitive Portrait | 用少量多面体和路径追踪阴影生成肖像的 executable g... | 4/参考/92 | 生物与角色/人物_人脸 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ts2cWm-Primitive_Portrait.md) |
| 725 | kbmarcher genuary14 2024 | 997B 级别的 gyroid 标量场 marching sh... | 2/案例/85 | 抽象与图案/几何阵列 | 6 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lcfXD8-kbmarcher_genuary14_2024.md) |
| 746 | One Way Trip | 单 pass 4k intro / demoscene 分形旅... | 5/参考/91 | 抽象与图案/分形 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WlSSWV-One_Way_Trip.md) |
| 792 | Aurora [399 chars] | 极短 volumetric godray 参考 | 2/案例/88 | 自然与环境/天空与大气/极光 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/M3dSzs-Aurora_399_chars_.md) |
| 815 | Stormy Torus [527] | code golf 风格的体积环面风暴样本 | 3/案例/89 | 自然与环境/天空与大气/云层_云海 | 7 | P3:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/tcccRl-Stormy_Torus_527_.md) |
| 869 | [4k] The vanishing of Ashlar | PC 4k intro 风格的路径追踪/解析几何演出案例 | 5/参考/91 | 图像后处理/Bloom_Glow | 11 | P2:视觉主分类低置信度 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 902 | Microraymarcher (156 chars) | code-golf 版微型 raymarcher | 2/案例/87 | 图像后处理/水彩_素描_风格化 | 5 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/DlBcz1-Microraymarcher_156_chars_.md) |
| 970 | Phosphor 2 [318] | code-golf 风格的发光体积 raymarch | 2/案例/85 | 宇宙与科幻/能量场_激光_等离子 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/WXKGRd-Phosphor_2_318_.md) |

### 复刻、致敬、完整 demo 与工程案例（12）

学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |
|---:|---|---|---|---|---:|---|---|
| 52 | [SIG15] Mario World 1-1 | 完整的单 shader NES Mario 1-1 复刻 | 5/封顶/92 | UI_游戏_教学/小游戏 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 144 | Quake / Introduction | 在 Shadertoy 中重建 Quake 起始区的完整 We... | 5/封顶/96 | UI_游戏_教学/小游戏 | 15 | P2:高优先级但运行能力受限；P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsKfWd-Quake_Introduction.md) |
| 280 | [SH16B] Speed Drive 80 | 复古未来高速驾驶 demo shader | 5/封顶/94 | 材质与物体/机械_装置_显示设备 | 15 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 300 | starDust | 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 4/封顶/90 | UI_游戏_教学/字体_文字 | 8 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/4sSSWz-starDust.md) |
| 375 | E1M1 - Hangar | 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 5/封顶/94 | UI_游戏_教学/小游戏 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lsSXzD-E1M1_-_Hangar.md) |
| 471 | [SIG15] Oblivion | 时间轴驱动的程序化科幻短片 shader | 5/封顶/94 | 材质与物体/机械_装置_显示设备 | 9 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XtfXDN-_SIG15_Oblivion.md) |
| 526 | Terminator | 图像压缩和 FM 音乐合成组合 shader | 5/参考/93 | 图像后处理/CRT_VHS_故障艺术 | 9 | P2:视觉主分类低置信度；P2:仍在质量队列中 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/MdSXzG-Terminator.md) |
| 534 | Unreal Intro | ShaderToy 版 Unreal 1998 intro 复刻 | 5/封顶/94 | UI_游戏_教学/小游戏 | 7 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ls2SDD-Unreal_Intro.md) |
| 593 | SHTOY128 | 音画同步的 ZX Spectrum loader 模拟器 | 5/参考/94 | 材质与物体/机械_装置_显示设备 | 6 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/XlBGz3-SHTOY128.md) |
| 631 | [SIG15] Fight Club End Scene | Fight Club 结尾音画场景 shader | 5/封顶/94 | 材质与物体/建筑_城市_室内 | 11 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 699 | 20240331_Brainfiller | 4k intro 级的程序化路径追踪音画 shader | 5/封顶/94 | 生物与角色/细胞_血管_有机结构 | 14 | P3:技术标签过载 | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/lctGRB-20240331_Brainfiller.md) |
| 901 | The Exorcist | 电影海报复刻 shader | 4/参考/90 | 材质与物体/建筑_城市_室内 | 10 |  | [doc](../../curation/01-%E6%B7%B1%E8%AF%BB%E6%BA%90%E6%96%87%E6%A1%A3/%E9%80%90%E7%AF%87%E5%88%86%E6%9E%90/ftGSDV-The_Exorcist.md) |

