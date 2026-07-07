# 6.1 风格化插画、海报、笔触与非真实感渲染

[返回教学手册目录](../README.md)

所属阶段：完整作品：风格、工程组织、性能与改写

学习如何用有限形状、线条、色板和后期构成明确风格。

## 学习定位

### 要掌握的概念

- stylization
- palette design
- brush stroke
- NPR
- silhouette
- composition

### 练习目标

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #452 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 已深读，可直接学习（reviewed_visual_and_code） | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自… | [doc](../../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| #465 Painting with Code Demo / 纯 2D 程序绘画 demo | 已深读，可直接学习（reviewed_visual_and_code） | 一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。 | [doc](../../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| #762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 已深读，可直接学习（reviewed_visual_and_code_sound） | Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合… | [doc](../../../deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| #217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 | [doc](../../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| #957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | 已深读，可直接学习（reviewed_visual_and_code_80s_raymarch_music_limited） | 80's raymarching 是一个 synthwave 网格地面和粉色落日的 raymarch 场景。Buffer A 用 SDF 平面、网格线、山脊 displacement、雾和粒子生成主画面，Image pass 再加 RGB… | [doc](../../../deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| #48 up in the cloud sea / 分层插画云海 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer c… | [doc](../../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| #72 Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 已深读，可直接学习（reviewed_visual_and_code） | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 | [doc](../../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| #127 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 已深读，可直接学习（reviewed_visual_and_code） | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 | [doc](../../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |

### 横向比较顺序

- 2D 形状函数、mask 与抗锯齿：20 个。先读 #465 Painting with Code Demo / 纯 2D 程序绘画 demo、#217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#72 Cyber Fuji 2020 / 2D SDF 复古富士山海报，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 地形、山谷、沙漠与自然场景：4 个。先读 #763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#851 Ohanami Stipple / 程序化自然地形或植被场景、#308 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：4 个。先读 #169 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#780 deadly_halftones / 以程序几何为核心的三维 shader、#926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的...，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Bloom、景深、运动模糊、色调映射与风格化后期：3 个。先读 #957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#124 Noise Contour / 多 pass 非真实感轮廓渲染、#45 notebook drawings / 视频到手绘笔记本风格的后处理 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：2 个。先读 #961 Paper-cut Light Box / 程序化自然地形或植被场景、#452 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #961 Paper-cut Light Box / 程序化自然地形或植被场景 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Paper-cut Light Box 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / d… | [doc](../../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| #868 Cube Circle Sketch / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Cube Circle Sketch 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 SDF / distance field、procedural noise / fbm、fra… | [doc](../../../deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |
| #851 Ohanami Stipple / 程序化自然地形或植被场景 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Ohanami Stipple 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、proced… | [doc](../../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| #926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | [SH18] Ink Drawing 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural nois… | [doc](../../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| #45 notebook drawings / 视频到手绘笔记本风格的后处理 shader | 生成记录，待确认深度（reviewed_code_render_input_limited） | 一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认… | [doc](../../../deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| #784 Brush Experiment 2 / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Brush Experiment 2 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm、… | [doc](../../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |

本章学习目标：学习如何用有限形状、线条、色板和后期构成明确风格。

## 本章技术分布

- Shader 数量：38
- 难度范围：1-5
- 角色结构：核心 26，案例 6，教程 3，参考 2，封顶 1
- 预览能力：完整可预览 30，媒体缺失 8
- 整理质量：已深读 29，结构化草稿 8，其他生成/未知 1

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/几何生成/SDF_Raymarching | 31 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 30 |
| 技术实现/运行能力/可完整预览 | 30 |
| 技术实现/程序信号/Hash_随机 | 23 |
| 技术实现/运行能力/依赖外部媒体 | 17 |
| 技术实现/音视频与输入/纹理采样 | 14 |
| 技术实现/渲染与材质/法线_阴影_AO | 12 |
| 技术实现/音视频与输入/音乐 FFT | 12 |
| 技术实现/音视频与输入/鼠标 | 11 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 11 |
| 技术实现/运行能力/依赖音频 | 11 |
| 技术实现/程序信号/fBM_多层噪声 | 10 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D 形状函数、mask 与抗锯齿（20）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #465 Painting with Code Demo / 纯 2D 程序绘画 demo | 3 | 教程 | 程序绘画适合按画面层级组织函数，而不是按物理对象组织。；花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。；远近花田用多组 tiling/offset/scale 叠加，比单层… |
| #217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 4 | 核心 | 用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。；复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/B… |
| #72 Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 2 | 核心 | 复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。；海报式场景适合用多个简单 SDF 图形分层组合。；大色块 + glow 线条比复杂噪声更适合 synthwave 主… |
| #127 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 3 | 核心 | 把线段/圆弧统一展开成 uvLine，笔刷质感就可以复用在不同几何路径上。；用多尺度噪声调制笔画 alpha，比单纯 SDF 边缘更像刷毛和墨水。；笔画衰减曲线由鼠标 X 控制，… |
| #577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 3 | 核心 | 角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。；Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。；毛色斑纹不需要纹理，局部 SDF m… |
| #785 Industry / 纯程序 2D 工业场景 | 3 | 核心 | 复杂 2D 场景可以由许多小型 shape 函数组成，不一定需要贴图。；hash(floor(row)) 适合让每条机械层有稳定但不同的配置。；带阻尼振荡的 mechstep()… |

### 地形、山谷、沙漠与自然场景（4）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 3 | 核心 | 2D scene mask 经过多尺度重复采样，可以模拟廉价体积光。；树枝可用 abs folding、重复单元和旋转矩阵生成，不必画独立几何。；bird/bat 小剪影可以用时… |
| #851 Ohanami Stipple / 程序化自然地形或植被场景 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；风格化插画、海报、笔触与非真实感渲染：学习如何… |
| #308 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | 4 | 核心 | 复杂科幻画面不一定要 3D，2D SDF 图层加纹理也能形成完整叙事场景。；给 shader 写故事背景有助于理解为什么要有行星、飞船、岩柱和周期滤镜。；地貌可拆成高度线、材质线… |
| #262 another synthwave sunset thing / 程序化 synthwave 日落 shader | 3 | 核心 | 三角噪声边缘可以替代真实网格模型，快速得到低多边形山体。；地面透视网格与中心太阳是复古未来风格的高识别组合。；条纹太阳可用圆形 SDF 加周期遮罩实现。；音频幅度只需少量参数，就… |

### SDF 基元、布尔组合与 Raymarching（4）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #169 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 3 | 核心 | 手绘排线可以从屏幕空间正弦条纹开始，再用光照亮度控制阈值。；raymarch 中检测“接近后远离”的距离变化，可以得到廉价轮廓线。；时间量化加微小坐标抖动，能让静态图形带手绘动画… |
| #780 deadly_halftones / 以程序几何为核心的三维 shader | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放… |
| #926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的... | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；风格化插画、海报、笔触与非真实感渲染：学习如何… |
| #990 [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为... | 2 | 案例 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/… |

### Bloom、景深、运动模糊、色调映射与风格化后期（3）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/音视频与输入/纹理采样、技术实现/运行能力/可完整预览。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景 | 4 | 核心 | 网格地面可以直接由世界坐标 mod() 和 fwidth() 抗锯齿生成。；粉色太阳、雾和蓝紫网格是 synthwave 场景的核心配色结构。；主场景和 CRT/旧屏幕后处理拆成… |
| #124 Noise Contour / 多 pass 非真实感轮廓渲染 | 4 | 核心 | NPR 轮廓最好从 normal/depth buffer 检测，而不是只看颜色差。；边缘线采样时加入多相位 UV 抖动，可以得到手绘不稳定感。；简单 SDF 场景也能作为后处理… |
| #45 notebook drawings / 视频到手绘笔记本风格的后处理 shader | 3 | 案例 | 多方向梯度采样可以把照片/视频边缘转成笔触。；随机纹理半调能让线条更像纸面墨迹。；单独考虑输入视频宽高比，避免 webcam 被拉伸。；纸张网格可作为最终乘色层，成本很低。 |

### 多 Pass 管线、反馈 Buffer 与时间累积（2）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #961 Paper-cut Light Box / 程序化自然地形或植被场景 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定… |
| #452 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 5 | 封顶 | 复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。；不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。；手绘/版画质感可以在照明值后加三向… |

### 音频、鼠标、键盘与交互控制（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/运行能力/依赖音频。 本章目标仍然是：学习如何用有限形状、线条、色板和后期构成明确风格。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 4 | 核心 | 多个固定深度平面加 2D SDF mask，可以低成本做出类 3D 的 parallax 场景。；人物/机械步态可由旋转矩形和简单 IK 拼出，不需要骨骼系统或模型资源。；灰度层… |
| #352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 4 | 核心 | 音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。；raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗… |

## 案例详解

### #961 Paper-cut Light Box / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/tsfGW4
- 深读：[doc](../../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：5 / 参考，优先级 95
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、体素_网格遍历、纹理采样、抗锯齿
- Pass/Input：pass buffer 4，image 1；input buffer 10，texture 2；预览 完整可预览

**为什么读它**

Paper-cut Light Box 是一个程序化自然地形或植被场景。代码结构属于 multi-buffer feedback renderer，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 AddBranch、CalcNumSegments、Cursor、DistToLine、DrawSegment 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 multi-buffer feedback renderer，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1482 - GLSL 字节数：43282 - 主要函数名：AddBranch, CalcNumSegments, Cursor, DistToLine, DrawSegment, Factorial, GroundIntersectMin, LineTaper, Noise, ParallelogramIntersect, ParallelogramIntersectMin, PlaneIntersect, Push, Rotate, Sharpen, StepValue, Tree, anim_col, anim_col2, anim_col3, bborders, bborders2, bluenoise, calcColorg, calcColorg1, calcColorg2, calcColortb, calcColortx, calcFinalColor, gen_grass, getUV, grass, hash11, init_globals, …

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#452 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...、#851 Ohanami Stipple / 程序化自然地形或植被场景、#780 deadly_halftones / 以程序几何为核心的三维 shader、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 AddBranch、CalcNumSegments、Cursor、DistToLine、DrawSegment、Factorial 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #452 Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》...

- 原站：https://www.shadertoy.com/view/ts2cWD
- 深读：[doc](../../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、鼠标、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

**做法拆解**

两 pass：Buffer A 做渐进采样并自反馈，Image pass 只读取 buffer 并做 value.xyz / value.w 的平均输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，保存累积颜色和 sample count；鼠标点击或分辨率变化会清空累积。 几何是大型 SDF 组合。pathpart、path、waterpath、pathtop 组成反复旋转的水渠；hou1 造近处/远处房屋，wheel 造水车，water 造瀑布和水流，stair、back、fore 补背景和前景结构。map 把这些模块组合成 Escher 式不可能建筑。trace 做 sphere tracing，normal 用 6 次采样近似法线，shadow 做硬阴影。主循环最多 4 次反射 bounce，并用随机扰动、rough reflection、edge mask 和 samp 的噪声笔触函数把结果转成版画线稿。

**独特亮点**

复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。；不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。；手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。；Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#961 Paper-cut Light Box / 程序化自然地形或植被场景、#780 deadly_halftones / 以程序几何为核心的三维 shader、#124 Noise Contour / 多 pass 非真实感轮廓渲染、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader

**边界与注意**

- 构图与固定相机强绑定，移动相机后不可能几何会露馅。
- SDF 参数大量手调，模块复用成本高。
- 渐进 tile 渲染意味着短时间预览会有噪声和未收敛区域。

### #465 Painting with Code Demo / 纯 2D 程序绘画 demo

- 原站：https://www.shadertoy.com/view/dtSfzR
- 深读：[doc](../../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

**做法拆解**

单 Image pass，输入一张纹理用于给天空、山、花和田地添加纸面/噪声质感。代码像演示课件，前半部分定义绘画 primitive：线段、半向量 stroke、茎叶、花瓣、向日葵、云层、山脉和花田。 DrawSunFlower 先画茎和两片叶，再把局部坐标转成极坐标，用 DrawPetals 画两层花瓣，最后用几个半径 smoothstep 混出花盘颜色。DrawSunFlowerField 对横向 UV 做 fract/floor repetition，用 seed 随机偏移和缩放每朵花。mainImage 从 sky gradient 开始，叠加多层云、多层三角波山脉、field base color，再以不同 tiling 和 offset 调用多次 DrawSunFlowerField，形成从远到近的花田密度。

**独特亮点**

程序绘画适合按画面层级组织函数，而不是按物理对象组织。；花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。；远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。；外部噪声纹理少量混入每一层，可以统一画面质感。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#499 Toon Cloud / 纯 2D 卡通云 shader、#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

**边界与注意**

- 构图固定，主要服务演示和插画，不适合自由相机。
- 函数名清晰但参数很多，艺术调参仍然是手工过程。
- 依赖纹理输入提供颗粒感；缺失纹理时画面会更平。

### #762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本

- 原站：https://www.shadertoy.com/view/Xd2GW3
- 深读：[doc](../../../deep-generated/shaders/Xd2GW3-Industry_II_sound_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sound）
- 技术标签：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、2D SDF 图形、麦克风_摄像头、音乐 FFT、Sound Pass 合成声音
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。

**做法拆解**

代码结构为 Image + Sound，复杂度为 medium/high。Image 用多个 2D SDF/距离函数组成不同深度的平面剪影层，再用简单相机投影把这些层叠在一起；Sound 用噪声振荡器、相位包络和多 tap echo 生成机械节奏。 主要技术归类为：2D SDF silhouettes、parallax layer composition、inverse kinematics walk cycle、procedural pipes/gears/mech、Voronoi masking、procedural sound synthesis、noise percussion、echo delay。 - GLSL 行数：654 - GLSL 字节数：15237 - 主要函数名：circuit, echo, engine1, f1, gear, guy, hash, invk, layerA, layerB, layerC, layerD, mainImage, mainSound, mech, nse, phase, pip1, pip2, pip3, pipeset, plane, rand11, rand22, res, rotate, s, sig, tri, voronoi, walkw, wf2, wlk - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMention…

**独特亮点**

多个固定深度平面加 2D SDF mask，可以低成本做出类 3D 的 parallax 场景。；人物/机械步态可由旋转矩形和简单 IK 拼出，不需要骨骼系统或模型资源。；灰度层级比真实光照更适合剪影漫画风格：近景黑、远景浅灰即可建立空间。；程序音频中可用噪声、指数包络和周期 thump 快速塑造机械/工业质感。；echo 通过左右声道交替和多 tap delay 能显著增强空间感。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader、#217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader、#716 Paper scroll / 文字、UI 或交互游戏类 shader

**边界与注意**

- Image 和 Sound 没有共享状态；画面节奏和声音只是风格一致，不是严格音画同步。
- 所有物体都是 2D mask 叠层，无法自由改变视角或做真实遮挡排序。
- Sound pass 需要本地 viewer 的 WebAudio/离线音频生成支持；静态截图只能验证视觉。

### #217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader

- 原站：https://www.shadertoy.com/view/cljGR3
- 深读：[doc](../../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、曲线_线段距离、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样、fBM_多层噪声
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。

**做法拆解**

Common pass 提供了一套 2D SDF 插画工具箱，包括圆、盒、线段、二次 Bezier、描边、遮罩和 alpha 合成。Image pass 再按“身体、后发、头部、嘴、牙齿、前发、血液/液滴、背景”的顺序分层绘制，每层先生成局部距离场，再用填充色、描边色和 mask 合成。 角色五官和头发不是模型数据。嘴部由 Bezier 曲线和三角形牙齿距离场组合，头发由大量圆形、胶囊和遮罩切出卷曲形状，血滴则由细线段与圆端点生成。背景使用 fbm 噪声扰动，让绿色底色和角色轮廓有一点手绘式不稳定。

**独特亮点**

用 Common pass 封装 2D SDF 图形 primitives，可以把 shader 当作矢量插画系统使用。；复杂角色不一定需要纹理或模型，可由局部坐标、圆/胶囊/Bezier/mask 分层拼出。；黑色描边可通过同一距离场的 fill 区和 stroke 区分别着色实现。；fbm 用在背景和坐标微扰上，能让硬边插画少一点机械感。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader、#716 Paper scroll / 文字、UI 或交互游戏类 shader

**边界与注意**

- 这是对既有动漫角色的 fan art，本地理解可以，公开复用需注意角色 IP。
- 源码标注 CC BY-NC-SA 3.0，不能当作可商用训练素材处理。
- 技法偏 2D 插画构图，不是通用角色动画或骨骼系统。

### #957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景

- 原站：https://www.shadertoy.com/view/lsVSRt
- 深读：[doc](../../../deep-generated/shaders/lsVSRt-80_s_raymarching.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_80s_raymarch_music_limited）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、音乐 FFT、纹理采样
- Pass/Input：pass buffer 1，image 1；input texture 2，buffer 1，music 1；预览 完整可预览

**为什么读它**

80's raymarching 是一个 synthwave 网格地面和粉色落日的 raymarch 场景。Buffer A 用 SDF 平面、网格线、山脊 displacement、雾和粒子生成主画面，Image pass 再加 RGB shift、扫描线和噪声。它含 music 输入，但音频只轻微影响天空采样，主要价值是 80s 复古视觉和后处理组合。

**做法拆解**

结构是 Buffer A + Image。Buffer A 是主场景 raymarch，Image 是旧屏幕后处理。Buffer A 输入 ch2 是 mp3 music，ch0/ch1 是纹理；Image 只采样 Buffer A。 Buffer A 定义了 Scene()、MR()、Shade() 等典型 SDF/raymarch 路径。场景主体是带 displacement 的平面和 skydome：sdPlane() 通过 displace() 让地面/山脊产生起伏，MR() 最多 96 步前进，命中后根据 id 选择 sky 或 floor shading。地面用 mod(hit.position.xy, GRID_SIZE) 生成网格线，远处用 distance fog 混入粉色雾。太阳通过 ray direction 与 SUN_DIRECTION 的 dot 做 smoothstep。 相机默认自动倾斜，也支持鼠标拖拽旋转。orig.x += iTime*SPEED 让镜头沿网格高速前进。后段 particles 逻辑按角度和半径生成向前飞的亮点，增强 80s 飞行感。 Image pass 用 rgbShift() 分别偏移 r/g/b 通道，再叠加 oldScreenLines 和随机噪声，最后整体放大亮度。这个 pass 是画面复古感的关键。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: buffer 4dXGR8 | 0: 4…

**独特亮点**

网格地面可以直接由世界坐标 mod() 和 fwidth() 抗锯齿生成。；粉色太阳、雾和蓝紫网格是 synthwave 场景的核心配色结构。；主场景和 CRT/旧屏幕后处理拆成两 pass，方便替换风格。；鼠标相机和自动模式并存，既能展示也能交互观察。；对音频输入要读源码确认采样位置，不能只看 pass 类型判断反应强度。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch、#780 deadly_halftones / 以程序几何为核心的三维 shader、#851 Ohanami Stipple / 程序化自然地形或植被场景、#872 Seigaiha Mandala / 太空、星云或天体视觉效果

**边界与注意**

- 音乐输入不是主要驱动源，不能作为强音乐可视化样本。
- 地面和山体几何较简化，主要靠配色、雾和后处理成立。
- Dither 宏默认未启用，色彩位深模拟只保留为可选代码。

### #48 up in the cloud sea / 分层插画云海 shader

- 原站：https://www.shadertoy.com/view/Ndc3zl
- 深读：[doc](../../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。

**做法拆解**

Buffer A 负责完整绘制，Image 只是输出。noise、fbm 和 fbm2 生成云层边界；layer(dh,v) 宏把同一条云轮廓按不同高度阈值填成多层颜色，形成插画块面。background 画多组远景云层，颜色从深红到浅橙；foreground 画近景雾云。 主函数先取背景，再用多次时间偏移平均前景，实现一种廉价 motion blur/柔化。随后用 box 画桥、车厢、烟囱和列车元素，最后再叠前景雾。标题里的 parallax 来自背景/前景使用不同 uv、时间和层级偏移，而不是相机穿行。

**独特亮点**

同一 fbm 高度轮廓用多个阈值填色，可以快速得到插画块面。；背景、前景分开时间偏移，能制造云海视差。；简单矩形组合足够画远景桥梁和列车剪影。；多次采样前景层平均，可以得到柔和雾/运动模糊。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#40 Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader、#499 Toon Cloud / 纯 2D 卡通云 shader、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本

**边界与注意**

- 不是体积云，云层只有 2D 轮廓和分层颜色。
- 列车/桥梁是硬编码图形，不能自由换模型。
- 画面依赖固定横向构图和橙红配色。

### #72 Cyber Fuji 2020 / 2D SDF 复古富士山海报

- 原站：https://www.shadertoy.com/view/Wt33Wf
- 深读：[doc](../../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、SDF_Raymarching、2D SDF 图形、鼠标、Bloom_Glow、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。

**做法拆解**

单 Image pass。下半屏先把 uv.y 反比变换成透视网格坐标，grid 函数画出向地平线收敛的粉色网格和雾。上半屏分别用 sun 画横向切条太阳，用 sdTrapezoid/sdLine/sdBox/opSmoothUnion 组合富士山轮廓、雪顶和云线。 变量 battery 在代码里固定为 1.0，但注释显示原本可用鼠标控制构图强度。整体调色靠大面积黑蓝底、粉紫网格和白色雪顶形成复古电子感。

**独特亮点**

复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。；海报式场景适合用多个简单 SDF 图形分层组合。；大色块 + glow 线条比复杂噪声更适合 synthwave 主题。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#499 Toon Cloud / 纯 2D 卡通云 shader、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#610 Over the Moon / 纯 2D 月夜冬林 shader

**边界与注意**

- 主要是图形设计，不包含真实山体或体积光照。
- 构图固定，作为素材更适合“风格/海报/图标化场景”分类。
- 若用于生成任务，需要把“富士山、落日、霓虹网格、复古色彩”拆成可控语义。

### #127 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验

- 原站：https://www.shadertoy.com/view/ltj3Wc
- 深读：[doc](../../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、2D SDF 图形、鼠标、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。

**做法拆解**

单 Image pass。代码先定义大量 2D SDF、噪声和随机工具，然后把“几何路径”和“笔刷上色”拆开：colorBrushStroke 接收已经变换到笔刷局部坐标的 uvLine、纸面坐标、线宽/线长、几何距离场和颜色，在局部坐标里按笔画方向计算衰减。 直线笔画由 colorBrushStrokeLine 完成：它把任意两点线段旋到轴对齐矩形，给横向位置加入低频波动和噪声，再把距离场交给同一个笔刷函数。圆形笔画由 colorBrushStrokeDonut 完成：它把圆周角度和半径差映射成一条展开的直线坐标，再用 humanizeBrushStrokeDonut 扰动半径和局部坐标，做出像手腕转动时产生的粗细变化。最后叠加 fractal blotch、签名方框、纸纹随机噪声和暗角。

**独特亮点**

把线段/圆弧统一展开成 uvLine，笔刷质感就可以复用在不同几何路径上。；用多尺度噪声调制笔画 alpha，比单纯 SDF 边缘更像刷毛和墨水。；笔画衰减曲线由鼠标 X 控制，是一个很适合做交互式笔刷调参的结构。；纸面污点、签章和暗角都在同一 pass 中完成，适合轻量级生成式水墨背景。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#784 Brush Experiment 2 / 以程序几何为核心的三维 shader

**边界与注意**

- 代码目标是解释思路，作者也说明没有优化，作为实时绘画笔刷还需要整理状态管理和性能。
- 圆弧笔画的 sweepAmt 注释里还没有真正实现，当前更像固定半圆/圆弧示例。
- 没有实际笔迹累积 buffer，不能像画布那样保存用户连续绘制的路径。

### #169 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader

- 原站：https://www.shadertoy.com/view/MsSGD1
- 深读：[doc](../../../deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、纹理采样、Hash_随机、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。

**做法拆解**

单 Image pass。distf 用球、圆角盒、torus、capsule 等 primitive 组合出一个小静物场景。raymarch 除了返回距离和是否命中，还记录了一个 edge 值：当距离场曾经很近又开始变远时，就认为走过了轮廓边缘，后面用来加深线稿。 真正的手绘风格在 getPixel。它先根据法线和光线算一个简化 diffuse，再把 diffuse 转成排线阈值：两组不同方向、不同频率的 sin(p.x * ... + p.y * ...) 被 clamp 后叠加，亮部线条稀疏，暗部线条密集。mainImage 还把时间量化到 16fps，并给屏幕坐标加入三角波和随机偏移，模拟手绘线条的抖动。

**独特亮点**

手绘排线可以从屏幕空间正弦条纹开始，再用光照亮度控制阈值。；raymarch 中检测“接近后远离”的距离变化，可以得到廉价轮廓线。；时间量化加微小坐标抖动，能让静态图形带手绘动画质感。；SDF 场景和风格化后处理解耦，换几何也能保留素描风格。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#124 Noise Contour / 多 pass 非真实感轮廓渲染、#780 deadly_halftones / 以程序几何为核心的三维 shader、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch

**边界与注意**

- 物体是示范用静物组合，不是自动把任意场景变成素描。
- 阴影逻辑在源码里被关闭，画面主要靠 diffuse 和排线表现明暗。
- 排线是屏幕空间效果，极端视角或缩放下不一定像真实铅笔纹理。

### #242 ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader

- 原站：https://www.shadertoy.com/view/ldtcWS
- 深读：[doc](../../../deep-generated/shaders/ldtcWS-ballpoint_sketch.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 5；预览 完整可预览

**为什么读它**

一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。

**做法拆解**

Common 定义 Particle，每个粒子存位置、速度和编号。Buffer B 是笔尖模拟：propagate 从源图像取亮度梯度 getGrad，加入随机扰动，让速度趋向梯度、法线方向和左右偏转；每隔若干帧会重置部分粒子到随机位置。 Buffer A 读取当前粒子和上一批粒子位置，用 sdLine/segDist 把前后位置画成短线段；Buffer C 把这些线段随时间累积并慢慢衰减。Image pass 再把累积墨迹反相、加纸张噪声和暗角，形成圆珠笔纸面效果。

**独特亮点**

用粒子状态保存“当前笔尖”和“上一笔尖”，能自然生成连续手绘线。；沿图像梯度和梯度法线混合移动，可以让线条贴合轮廓又保留乱笔触。；墨迹累积 buffer 需要缓慢衰减，否则线会越画越满。；最终纸张噪声和 vignette 对“像手画”非常重要。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#961 Paper-cut Light Box / 程序化自然地形或植被场景、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#851 Ohanami Stipple / 程序化自然地形或植被场景、#124 Noise Contour / 多 pass 非真实感轮廓渲染

**边界与注意**

- 源码标注 CC BY-NC-SA 3.0。
- 全屏高粒子数不算快，作者也提示高 PNUM 时性能较重。
- 依赖输入图片/纹理，换源图后效果语义会完全变化。

### #352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch

- 原站：https://www.shadertoy.com/view/4tySDW
- 深读：[doc](../../../deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、音乐 FFT、色调映射、分形_空间折叠
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 媒体缺失

**为什么读它**

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

**做法拆解**

Buffer A 的任务很窄，只是把外部 musicstream 音频 FFT 做时间平滑。新的频谱值上升时混合较快，下降时混合较慢，所以视觉不会因为音频瞬态突然跳动。 Image pass 才是主渲染。map 先根据时间打开/关闭 house、boat、spaceship、atmosphere 几个 SDF 小物体，然后再叠加一个 4 层 KIFS box 分形。KIFS 的旋转角和 offset 从平滑后的音频纹理读取，因此音频会改变分形构造。渲染时 trace 不只返回距离，也记录步数和最近距离，用来做线稿式 outline。最终颜色不是写实光照，而是蓝色网格背景、几何边缘、march 步数、AO、高光和斜向 hatch strokes 混合出的 blueprint 风格。

**独特亮点**

音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。；raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗。；SDF 小物体和 KIFS 分形混合，能做出“可识别物体被抽象结构吞并”的视觉。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#780 deadly_halftones / 以程序几何为核心的三维 shader、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#716 Paper scroll / 文字、UI 或交互游戏类 shader

**边界与注意**

- 它是音乐可视化，静态截图只能看到某个时间点，无法完整体现音频驱动节奏。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #530 For the neon style enjoyers / 程序化 synthwave 霓虹场景

- 原站：https://www.shadertoy.com/view/ddcGW8
- 深读：[doc](../../../deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0）
- 技术标签：火焰、极光、闪电、等离子与能量线、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、曲线_线段距离、SDF_Raymarching、2D SDF 图形、音乐 FFT
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

**做法拆解**

单 Image pass。虽然 metadata 有 musicstream 输入，当前源码没有实际采样音频通道，画面主要由程序化 SDF、噪声和反射组合出来。 基础工具很完整：包含 HSV/RGB、ACES、sRGB、mod1/mod2、ray-plane、ray-sphere、三角形/盒子/线段 2D SDF、hash 和 value noise。skyRender 负责背景渐变、太阳方向 glow 和远景平面光晕。 远处的行星由 outerSkyRender 生成。它先对大球求交，再用 cityOfKali 在球面坐标上做 Kali fractal 风格的 2D 迭代，得到类似霓虹城市纹理的表面；环带则通过另一个平面求交补充。 中间的三角框来自 triRender：射线与 z=2 的平面相交后，用等边三角形 SDF 判断边缘距离。三角内部调用 sphereEffect，球体材质带 Fresnel、反射和双光源高光，边缘再叠加强烈的霓虹 glow。 地面由 groundRender 处理，mod2 生成网格单元，随后沿反射方向重新采样天空、山脉和三角区域，形成湿润或镜面地面的 synthwave 效果。mountainRender 用低频和高频 fbm 组合山脊线，再用线段距离做粉色边光。

**独特亮点**

霓虹风格可以先用几何 SDF 定义轮廓，再用距离场反向生成 glow。；平面反射不一定要物理准确，重复调用远景渲染函数就能得到足够可信的镜面地面。；Kali fractal 适合做“远看像城市灯光”的高密度发光纹理。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#262 another synthwave sunset thing / 程序化 synthwave 日落 shader、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#851 Ohanami Stipple / 程序化自然地形或植被场景、#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader

**边界与注意**

- 音频输入没有在当前代码路径中使用，实际不是音频响应 shader。
- 场景由多个 2D/解析求交拼接，缺少统一的真实 3D 遮挡体系。

### #577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

- 原站：https://www.shadertoy.com/view/7lcyz8
- 深读：[doc](../../../deep-generated/shaders/7lcyz8-KITTIES_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、2D SDF 图形、鼠标、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。

**做法拆解**

单 Image pass，核心是一个程序化猫生成器。Cat 结构缓存每只猫的体型、旋转、毛色、眼色、肚皮色、随机值、斑纹开关和类型。GetCat(uv) 先按 floor(uv*2) 把画面分成猫咪格子，再用 FBMRandom(cUV) 选择 5 套基色、眼睛、旋转角、身体高度、屁股宽度、深色脸、心形标记、斑点和 tabby 条纹。 几何全部由 2D SDF 组成：身体是 UnevenCapsule，头部是 Egg，耳朵也是旋转后的 egg，鼻子/嘴部用 Isosceles 与圆形组合，眼睛用圆形、瞳孔和高光构成。HeadMarkings 用心形、顶部斑纹、脸部斑块和 tabby mark 叠加毛色；BackPattern 在身体上画三角斑点或条纹。 尾巴由三次 Bezier 风格的 interpolate(a,b,c,d,p) 采样成 20 段线段，再用 Spline 到线段距离的 min 形成连续曲线 SDF。DoOutline 对负距离区域按厚度混入 outline color，因此身体、头、尾巴和须线都有统一描边。 SceneSDF 先在重复格内绘制身体和肚皮，再把头部、尾巴、阴影依次叠上。主函数让全局坐标随时间向 x 方向滚动，形成不断经过屏幕的猫咪阵列。

**独特亮点**

角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。；Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。；毛色斑纹不需要纹理，局部 SDF mask 就能生成 heart、spots 和 tabby stripes。；floor 分格加 hash 可快速做无限角色阵列。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#784 Brush Experiment 2 / 以程序几何为核心的三维 shader、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#127 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验

**边界与注意**

- 画面受原设计参考影响，复用时要注意素材风格来源。
- SDF 部件按绘制顺序混色，不是真正分层矢量图系统。
- 随机种子依赖鼠标值参与 FBMRandom，交互状态会改变猫咪分布。

### #763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本

- 原站：https://www.shadertoy.com/view/Xlf3Rj
- 深读：[doc](../../../deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_creepy_mountains_2d）
- 技术标签：地形、山谷、沙漠与自然场景、云、雾、烟与体积积分、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、纹理采样、抗锯齿、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。

**做法拆解**

这是单 Image pass，iChannel0 是噪声纹理：_media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png。noise(p) 直接从该纹理读取，fnoise() 做四层纹理噪声叠加。 terrain(x) 用正弦和递减振幅迭代生成山脊高度。tree(p, tx) 是程序树剪影：先把 x 方向按树间距重复，再用多轮 abs folding、缩放、旋转和矩形距离近似生成分叉结构。bird(p) 用周期性折叠和抛物线翅膀形状生成小飞鸟剪影。 scene(p) 把地形、随机树和 bird 合成成 0/1 剪影；aascene() 用 4 次偏移采样做简单抗锯齿。mainImage() 的关键是 50 次循环：它用逐渐增大的 scale 对同一个 scene(p+c) 采样，并按中心亮斑权重累积 v，形成从光源向外扩散的体积光/雾感。最终再叠加云雾 clo 和远山层，输出单通道灰度。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | - |

**独特亮点**

2D scene mask 经过多尺度重复采样，可以模拟廉价体积光。；树枝可用 abs folding、重复单元和旋转矩阵生成，不必画独立几何。；bird/bat 小剪影可以用时间相位和抛物线翅膀快速生成。；单通道灰度加开场 fade 能强化阴森氛围，不需要复杂材质。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#499 Toon Cloud / 纯 2D 卡通云 shader、#851 Ohanami Stipple / 程序化自然地形或植被场景、#872 Seigaiha Mandala / 太空、星云或天体视觉效果

**边界与注意**

- 依赖外部噪声纹理，缺纹理时山雾和树形随机性会变化。
- 所有元素都是 2D mask，无法自由移动相机或产生真实深度遮挡。
- 体积光是经验累积，光源位置和遮挡关系不能按物理解释。

### #780 deadly_halftones / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/MddcRr
- 深读：[doc](../../../deep-generated/shaders/MddcRr-deadly_halftones.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：5 / 参考，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、视频输入、Bloom_Glow、CRT_Glitch_扫描线
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，musicstream 1；预览 媒体缺失

**为什么读它**

deadly_halftones 是一个以程序几何为核心的三维 shader。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：500 - GLSL 字节数：15129 - 主要函数名：calcNormal, castRay, get_tex, hash, hash2, mainImage, make_dot, map, noise, rem, render, sdBox, sdSkull, sdSphere, setCamera, smax, smin - bufferReads: 2 - textureSamples: 4 - loops: 1 - noiseMentions: 15 - raymarchMentions: 3 - sdfMentions: 61 - lightingMentions: 0 - derivativeMentions: 0 …

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#961 Paper-cut Light Box / 程序化自然地形或植被场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-MddcRr-deadly_halftones/thumbnail.jpg

### #785 Industry / 纯程序 2D 工业场景

- 原站：https://www.shadertoy.com/view/Msf3D7
- 深读：[doc](../../../deep-generated/shaders/Msf3D7-Industry.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_2d_industrial_voronoi）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、大型场景组织、材质 ID、模块化与镜头、纹理采样、Hash_随机、Voronoi_Cellular、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序 2D 工业场景。它用 hash/Voronoi 安排机械层，用齿轮、风扇、小车等距离函数生成剪影，再通过多层视差和时间推进做出复杂机器持续运转的感觉。

**做法拆解**

这是单 Image pass 的程序 2D 机械场景。hash() 和 voronoi() 用来给每一层、每一段结构生成伪随机布局。fan()、gear()、car() 都是纯 2D 距离/step 形状函数，输出二值遮罩。 layerA() 主要生成风扇、支架和 Voronoi 结构；layerB() 生成小车、齿轮和更多横向机械层。mechstep() 用带衰减振荡的函数模拟低通滤波/机械弹跳，让某些齿轮旋转或小车运动有机械顿挫感。mainImage() 把坐标随时间向上推进，用 5 层循环叠加不同 z 值的 layerA/layerB，通过 mix() 和指数权重形成灰度深浅与视差。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

复杂 2D 场景可以由许多小型 shape 函数组成，不一定需要贴图。；hash(floor(row)) 适合让每条机械层有稳定但不同的配置。；带阻尼振荡的 mechstep() 可以模拟机械启动、回弹和顿挫。；多层 z/parallax 叠加能让黑白剪影场景显得很丰富。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#416 [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图

**边界与注意**

- 视觉是二值/灰度剪影，没有材质、光照或真实遮挡。
- 结构由随机规则生成，具体机械语义不可控。
- 代码里有一些预留变量和注释掉的 quake 逻辑，后续整理可再瘦身。

### #851 Ohanami Stipple / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/4tVcWR
- 深读：[doc](../../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、fBM_多层噪声、分形_空间折叠、Hash_随机
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

Ohanami Stipple 是一个程序化自然地形或植被场景。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 f、hash、mainImage、noise、rand 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：220 - GLSL 字节数：6082 - 主要函数名：f, hash, mainImage, noise, rand, samp, valnoise - bufferReads: 0 - textureSamples: 2 - loops: 7 - noiseMentions: 8 - raymarchMentions: 1 - sdfMentions: 2 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 | | Common | common | common.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#961 Paper-cut Light Box / 程序化自然地形或植被场景、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-4tVcWR-Ohanami_Stipple/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 f、hash、mainImage、noise、rand、samp 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/程序信号/fBM_多层噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #868 Cube Circle Sketch / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/3dtBWX
- 深读：[doc](../../../deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、Bloom_Glow、色调映射、fBM_多层噪声、分形_空间折叠
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Cube Circle Sketch 是一个以程序几何为核心的三维 shader。代码结构属于 image + common，主要技术线索包括 SDF / distance field、procedural noise / fbm、fractal iteration / folding、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 distLine、fbm、hash21、lBox、lBoxHV 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 image + common，复杂度为 medium。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。 - GLSL 行数：534 - GLSL 字节数：20107 - 主要函数名：distLine, fbm, hash21, lBox, lBoxHV, line, mainImage, n2D, pencil, rot2, sBox, sBoxS, sdHexagon, sdPoly4 - bufferReads: 0 - textureSamples: 0 - loops: 3 - noiseMentions: 17 - raymarchMentions: 0 - sdfMentions: 9 - lightingMentions: 6 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | | Common | common | common.glsl | - | - | 补…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#780 deadly_halftones / 以程序几何为核心的三维 shader、#926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的...、#784 Brush Experiment 2 / 以程序几何为核心的三维 shader、#851 Ohanami Stipple / 程序化自然地形或植被场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-3dtBWX-Cube_Circle_Sketch/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 distLine、fbm、hash21、lBox、lBoxHV、line 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的...

- 原站：https://www.shadertoy.com/view/MltcDB
- 深读：[doc](../../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

[SH18] Ink Drawing 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 distEllipsoid、distScene、fbm2、fbm3、getNormal 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading。 - GLSL 行数：356 - GLSL 字节数：10778 - 主要函数名：distEllipsoid, distScene, fbm2, fbm3, getNormal, getShadow, hash2, hash3, mainImage, noise2, noise3, render, rot, smoothabs, smoothmax, smoothmin - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 0 - lightingMentions: 15 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 distEllipsoid、distScene、fbm2、fbm3、getNormal、getShadow 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#851 Ohanami Stipple / 程序化自然地形或植被场景、#990 [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为...、#784 Brush Experiment 2 / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000119-MltcDB-_SH18_Ink_Drawing/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 distEllipsoid、distScene、fbm2、fbm3、getNormal、getShadow 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #40 Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader

- 原站：https://www.shadertoy.com/view/fstyD4
- 深读：[doc](../../../deep-generated/shaders/fstyD4-Coastal_Landscape.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、抗锯齿、色散_RGB Shift、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。

**做法拆解**

单 Image pass，无外部输入。它不是后处理滤镜，而是直接用程序笔触绘制整个场景。代码用 IQ 的 cosine palette 宏生成天空和 hue；hash12/hash22/noise 为笔触数量、偏移、方向和颜色提供随机变化；rotate2D 控制太阳周围的环形笔触。 场景按图层写死：先画天空和云，再画水面反光条，接着画草地、树干、树冠。每个区域都把 uv 映射成局部网格，随机决定一排笔触的横向偏移、长度、颜色和抗锯齿 mask。树冠和草叶还有随时间的风摆动。

**独特亮点**

风格化画面可以直接生成笔触，而不是先渲染再做滤镜。；每个图层独立局部坐标，便于控制笔触方向和密度。；hash 决定笔触偏移/长度/色差，可以避免机械重复。；palette 宏适合统一整张画的色彩关系。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#416 [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图

**边界与注意**

- 场景布局高度手工固定，不是通用风格迁移。
- 只有 2D 图层，没有深度和真实光照。
- 换构图需要重新设计各层笔触规则。

### #124 Noise Contour / 多 pass 非真实感轮廓渲染

- 原站：https://www.shadertoy.com/view/MscSzf
- 深读：[doc](../../../deep-generated/shaders/MscSzf-Noise_Contour.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、纹理采样、视频输入、色散_RGB Shift
- Pass/Input：pass buffer 2，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个多 pass 非真实感轮廓渲染。它先 raymarch SDF 场景并输出法线、深度和漫反射，再用法线/深度差做边缘检测，最后通过噪声和三角波扰动采样轮廓，生成卡通铅笔线和块面阴影。

**做法拆解**

三 pass。Buffer A raymarch 一个由球、圆角盒、圆环、胶囊等 SDF 组合出的简单 3D 场景，并把结果打包成 G-buffer：z 存深度，xy 存相机空间法线，w 存 diffuse/阴影。 Buffer B 是边缘检测 pass。checkSame 比较邻近像素的法线差和深度差，若差异过大就输出边缘。Image pass 再用三组带时间扰动的 UV 采样边缘图，把小的抖动、纹理噪声和三角波误差加入轮廓，最后按 diffuse 阈值给背景和明暗面上色。这样边缘不是机械像素线，而是有铅笔/手绘抖动。

**独特亮点**

NPR 轮廓最好从 normal/depth buffer 检测，而不是只看颜色差。；边缘线采样时加入多相位 UV 抖动，可以得到手绘不稳定感。；简单 SDF 场景也能作为后处理轮廓算法的测试基准。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#169 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#961 Paper-cut Light Box / 程序化自然地形或植被场景、#780 deadly_halftones / 以程序几何为核心的三维 shader

**边界与注意**

- 场景几何只是示例物体，重点是轮廓处理。
- 轮廓参数与分辨率相关，换画幅需要调 Sensitivity。
- 当前没有材质纹理，手绘感主要来自边缘扰动和明暗分区。

### #298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader

- 原站：https://www.shadertoy.com/view/Xsd3zf
- 深读：[doc](../../../deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Sound Pass 合成声音、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个带程序化音乐的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中，同时用长 sound pass 合成节日感音乐。

**做法拆解**

Image pass 用噪声和 raymarch/raycast 混合生成多层雪花。map(vec2 rad) 负责生成单个雪花的二维径向/六角纹理，distObj 根据位置、射线和随机 seed 找到雪花距离/交点，filterFlake 对当前雪花做法线、光照和透明叠加。主函数在多个空间层中旋转、平移、缩放雪花，让近大远小的冰晶填满画面。 Sound pass 非常长，注释开头写了 Katy Perry - Firework，后面有音符常量、FM/operator 合成器、filter、pattern 和多个 instrument 函数。它不是简单音效，而是程序化重建/改编一段音乐结构。

**独特亮点**

单个雪花可由径向坐标、噪声和六角对称组合生成。；多层随机 seed、旋转和深度排序能把少量雪花函数扩展成丰富雪景。；透明叠加时保留远近 blur/亮度差异，能增强空间感。；sound pass 的乐器/pattern 结构可以作为程序化音乐架构样例。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#716 Paper scroll / 文字、UI 或交互游戏类 shader、#217 Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader

**边界与注意**

- 源码中未看到明确许可声明。
- Sound pass 明确引用 Katy Perry
- Firework，存在歌曲/旋律版权语境，不能当作无约束音乐素材。

### #308 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画

- 原站：https://www.shadertoy.com/view/7dGfWW
- 深读：[doc](../../../deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input texture 3，musicstream 1；预览 媒体缺失

**为什么读它**

一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。

**做法拆解**

作者在注释里写了完整的“Episode 457”科幻段落，还注明音乐 A Defender Rises by Skaven252，Creative Commons 3.0。代码主要是单 image pass 2D composition：sdCircle 画行星和月亮，sdTriangle 画飞船、车辆和轨迹，metaDiamond 画星点/闪光，drawAtmoGradient 做大气背景。 地形部分由 fbm 和 GetMesaMaxHeight 控制。MesaLine 生成风蚀岩柱高度，SandLine 生成沙丘轮廓，再采样多张纹理叠出岩层、沙面和垂直风化。TimeVar 推动屏幕波动、太阳遮罩、飞船位置、车辆尾迹和周期性滤镜。音乐流输入存在，但截图里主要验证的是视觉端。

**独特亮点**

复杂科幻画面不一定要 3D，2D SDF 图层加纹理也能形成完整叙事场景。；给 shader 写故事背景有助于理解为什么要有行星、飞船、岩柱和周期滤镜。；地貌可拆成高度线、材质线、阴影线三层，而不是一次性写成大函数。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#262 another synthwave sunset thing / 程序化 synthwave 日落 shader、#530 For the neon style enjoyers / 程序化 synthwave 霓虹场景、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景

**边界与注意**

- 依赖多张纹理和 musicstream；本地截图只验证视觉，未验证音乐同步。
- 代码注释提到音乐来源和 Creative Commons 3.0，使用时应单独核对音频授权。

### #543 Balatro Background Shaders / Balatro 风格的程序化旋涡背景

- 原站：https://www.shadertoy.com/view/XXtBRr
- 深读：[doc](../../../deep-generated/shaders/XXtBRr-Balatro_Background_Shaders.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、Value_Perlin_Simplex 噪声、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Balatro 风格的程序化旋涡背景。它先像素化屏幕坐标，再用半径相关角度扭曲和多次正弦域变形制造流动感，最后按变形后半径混合红蓝黑三色。

**做法拆解**

单 Image pass。注释说明原始效果来自 localthunk 的 Balatro。代码把所有外观参数集中在宏里：旋转方向、速度、三组颜色、对比度、亮度、旋涡强度、像素滤波密度和是否整体旋转。 effect(screenSize, screen_coords) 先根据 PIXEL_FILTER 计算 pixel_size，用 floor 把屏幕坐标量化，所以背景会有轻微像素格感。坐标转到屏幕中心后，用半径 uv_len 和角度 atan 做一次全局旋转扭曲，SPIN_AMOUNT 控制越靠中心或边缘的角度偏移。 随后 uv *= 30. 放大局部空间，并进行 5 次迭代。每次让 uv2 累加 sin(max(uv.x,uv.y))+uv，再用 cos/sin 组合扰动 uv，形成类似流体搅拌的二维域变形。 颜色阶段只看变形后 length(uv)。paint_res 被映射到三段权重 c1p/c2p/c3p，分别混合红色、蓝色和深色，再按高权重区域加入 light。最终画面不是模拟流体，而是“像素化坐标扭曲 + 径向颜色分段”的高效背景 shader。

**独特亮点**

像素化坐标应在所有扭曲之前做，这样后续流动也保留统一颗粒感。；UI/游戏背景可把主色、对比度、速度集中成宏，方便做主题变体。；用变形后长度做颜色分段，比直接噪声调色更容易保持品牌色块。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#947 Windows 95 / 程序化水体或海面效果、#72 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#127 Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验

**边界与注意**

- IS_ROTATE 默认 false，全局旋转项只作为配置保留。
- 效果复刻的是背景视觉，不包含 Balatro 的游戏逻辑或交互。

### #547 Umbrellar / 2D SDF 雨伞插画

- 原站：https://www.shadertoy.com/view/4t2SRh
- 深读：[doc](../../../deep-generated/shaders/4t2SRh-Umbrellar.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、解析几何求交、曲线_线段距离、SDF_Raymarching、2D SDF 图形、抗锯齿、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D SDF 雨伞插画。它用椭圆相交做伞盖、椭圆差集做动态波纹条、线段和圆环做伞柄，最后用 fwidth 保持干净抗锯齿。

**做法拆解**

单 Image pass，完全是 2D SDF 插画。基础函数包括圆、椭圆、线段距离，以及 union/difference/intersection 三种布尔操作。render(d,color,stroke) 用 fwidth(d) 做抗锯齿，并可绘制深色描边。 伞面由两个椭圆相交得到：一个控制上部弧形，一个控制下边界，结果形成半圆伞盖。layer1 使用青绿色，并带描边。 条纹层在循环中绘制 10 条黄色带。代码先构造 sinuv，让 y 坐标随 x 的高频正弦轻微波动。每条带用两个椭圆做 difference 得到环形条，再与伞面 b 相交。t=mod(iTime+0.3*i,3.0)*0.2 让条纹随时间移动，形成伞面波纹动画。 伞柄由圆环差集、竖直线段和小圆端点 union 组成。最后背景用位置和 vignette 生成暖色渐变，按 layer alpha 依次混合手柄、伞面和条纹，并做 gamma 校正。

**独特亮点**

复杂扁平插画可以拆成 SDF 图层，再按 alpha 从后往前混合。；对坐标做轻微正弦扰动，可以让规则条纹变得柔和、手绘。；fwidth 描边函数能让 2D SDF 在不同分辨率下保持边缘稳定。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#499 Toon Cloud / 纯 2D 卡通云 shader、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader

**边界与注意**

- 只是正交 2D 插画，没有真实伞面厚度、阴影或材质。
- 条纹动画是装饰性位移，不模拟布料或雨水。

### #45 notebook drawings / 视频到手绘笔记本风格的后处理 shader

- 原站：https://www.shadertoy.com/view/XtVGD1
- 深读：[doc](../../../deep-generated/shaders/XtVGD1-notebook_drawings.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 案例，优先级 88
- 整理质量：生成记录，待确认深度（reviewed_code_render_input_limited）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、麦克风_摄像头、纹理采样、视频输入、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1，video 1；预览 完整可预览

**为什么读它**

一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认纸张和算法结构。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

单 Image pass，输入一个 video 和一个随机纹理。目标是把视频/摄像头画面转成手绘铅笔效果。getCol 按宽高比从视频采样颜色，并把高亮区域压向灰色；getVal 取灰度，getGrad 计算亮度梯度。 主循环有 3 个方向 AngleNum，每个方向采 16 个样本 SampNum。它沿方向及其垂直方向偏移，比较梯度在笔触方向上的投影，把边缘梯度转成线条强度 col；同时用随机纹理 getColHT 做半调/纸面颗粒。最后乘上 karo 网格纸纹和 vignette，形成“视频轮廓被铅笔线扫出来”的效果。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

多方向梯度采样可以把照片/视频边缘转成笔触。；随机纹理半调能让线条更像纸面墨迹。；单独考虑输入视频宽高比，避免 webcam 被拉伸。；纸张网格可作为最终乘色层，成本很低。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#352 Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch、#716 Paper scroll / 文字、UI 或交互游戏类 shader、#961 Paper-cut Light Box / 程序化自然地形或植被场景

**边界与注意**

- 没有有效视频/摄像头画面时，自动截图几乎没有主体内容；当前工程已有 video texture 支持，需重跑代表帧。
- 效果质量强依赖输入对比度和分辨率。
- 这是后处理风格化，不会理解画面语义。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/麦克风_摄像头、技术实现/音视频与输入/纹理采样、技术实现/音视频与输入/视频输入 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #262 another synthwave sunset thing / 程序化 synthwave 日落 shader

- 原站：https://www.shadertoy.com/view/tsScRK
- 深读：[doc](../../../deep-generated/shaders/tsScRK-another_synthwave_sunset_thing.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、音乐 FFT、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 synthwave 日落 shader。它用三角剖分感噪声生成线框山脉，用 raymarch/高度查询绘制远景地形，再叠加透视霓虹网格、星空和条纹太阳，并可接入音频幅度做音乐可视化。

**做法拆解**

作者的核心实验是 pseudo tessellation noise。trinoise 和 edgeMin 生成三角形/剖分感噪声，map 用它构造山地高度和边缘距离，intersect 则沿视线 march 到地形。天空由 gsky、starnoise 和 addsun 生成，太阳的横向条纹来自对圆盘区域的周期性遮挡。 地面网格和山地线框并不是模型数据，而是坐标空间中的周期线和三角噪声边缘。源码还保留了音频输入逻辑：amp/audio_vibration_amplitude 可从声道读取幅度，让地形或视觉强度随音乐变化。因此它属于“程序化 synthwave 地形 + 可选音乐可视化”。

**独特亮点**

三角噪声边缘可以替代真实网格模型，快速得到低多边形山体。；地面透视网格与中心太阳是复古未来风格的高识别组合。；条纹太阳可用圆形 SDF 加周期遮罩实现。；音频幅度只需少量参数，就能让静态场景变成 visualizer。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#308 Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画、#530 For the neon style enjoyers / 程序化 synthwave 霓虹场景

**边界与注意**

- 源码中未看到明确许可声明。
- 这是风格化视觉，不追求真实地形或真实光照。
- 自动标签不能只写 sunset，还应包括 synthwave、wireframe terrain、music visualizer。

### #278 generative art deco 4 / 2D 迭代 art deco 图案 shader

- 原站：https://www.shadertoy.com/view/mds3DX
- 深读：[doc](../../../deep-generated/shaders/mds3DX-generative_art_deco_4.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted_source）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、Blur_Gaussian_Bokeh、色散_RGB Shift、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移色差叠加，得到类似玻璃花窗/装饰金属的放射状抽象图案。

**做法拆解**

getColorComponent 在局部重复坐标 modSt 里根据半径、角度和正弦形状生成单通道形状遮罩。主循环进行 10 次迭代，每次移动中心、采样可能的音频/纹理幅值，然后分别对 RGB 使用 center - st*CHROMATIC_ABBERATION、center、center + st*CHROMATIC_ABBERATION，制造色散边缘。每轮还缩放和旋转 st，让形状向中心堆叠成放射花形。 后半段用极坐标距离混合上下两套 color grading，并用 vignette 压暗外缘。这个 shader 的几何不来自 SDF raymarch，而是 2D 迭代形状遮罩和色差采样形成的装饰图案。

**独特亮点**

对 RGB 三通道使用微小坐标偏移，是快速制造玻璃/镜头像差的办法。；迭代缩放旋转的 2D shape mask 能产生类似景深堆叠的中心结构。；以原始极径混合两套调色，可以让中心和边缘色彩分区更自然。；版权声明本身也应作为元数据保存，因为它决定后续使用边界。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景、#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#872 Seigaiha Mandala / 太空、星云或天体视觉效果

**边界与注意**

- 源码明确声明不能托管、展示、分发，不能用于商业或非商业项目，不能销售或 mint NFT；作者只允许作为教育材料链接 URL、注明归属并使用未修改截图。
- 未看到明确 AI 训练条款，但它仍不应进入可复用素材/代码池。
- 分类时应标记 restricted source / educational reference only / 2D decorative generative art。

### #416 [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图

- 原站：https://www.shadertoy.com/view/wsfXDS
- 深读：[doc](../../../deep-generated/shaders/wsfXDS-_TWITCH_Sous_l_ocean.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Voronoi stained-glass 海底图。它用 Voronoi line 函数生成黑色玻璃铅线，再用多个 mask 把天空、海底、海草和太阳分区，每个区域套不同颜色的 cellular grid。

**做法拆解**

单 Image pass，无外部资源。voro 基于 Book of Shaders 与 IQ Voronoi lines 思路，先在邻域 cell 中找最近点，再在更大邻域计算边界线距离。blue_grid、green_grid、red_grid、magenta_grid 分别把 Voronoi 线和随机色映射到不同区域。 ground_mask1/2、seaweed_mask、sun_mask 定义场景形状，ground、seaweed、sky、sun 组合不同颜色网格，framed 输出完整画面。moda 用于太阳的径向重复/装饰。

**独特亮点**

Voronoi line 不只适合噪声，也适合彩色玻璃、马赛克和地图分区。；复杂 2D 插画可用 mask 先分层，再给每层套不同程序纹理。；颜色函数按区域拆分，比一个通用 palette 更容易控制画面叙事。；moda/径向重复可用于太阳、花朵、装饰纹样。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#784 Brush Experiment 2 / 以程序几何为核心的三维 shader、#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader

**边界与注意**

- 代码作者自述 messy，函数分层虽清晰但参数比较手工。
- 没有真实光照/折射，水下感完全来自配色和构图。
- 黑色线框很粗，缩小显示时细节会糊成块。

### #499 Toon Cloud / 纯 2D 卡通云 shader

- 原站：https://www.shadertoy.com/view/4t23RR
- 深读：[doc](../../../deep-generated/shaders/4t23RR-Toon_Cloud.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 教程，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、云、雾、烟与体积积分、曲线_线段距离、SDF_Raymarching、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 卡通云 shader。它用正弦曲线和重复圆盘构造云边界，再叠加多层不同速度和颜色的云带，得到平面动画云海。

**做法拆解**

单 Image pass。Func(pX) 用三组不同频率的 sin 生成每层云的中心曲线；FuncR(pX) 用 sin(mod(40*pX,TAU)) 给每个圆盘一个变化半径。Layer(pQ,pT) 把坐标放大并随时间平移，先用 step(Qt.y,Func(Qt.x)) 得到基础云带，再检查当前、前一个、后一个 cell 的圆盘距离，取最小距离作为这一层云的形状。 主函数循环 J=0..1，步长 0.2，共 6 层。每层根据 J 计算不同速度、垂直偏移和 blur 宽度，用 smoothstep 把距离场转成 alpha，再把 CloudColor 混到白色的层色覆盖到当前颜色上。近处层更白、形状更大，远处层更蓝。

**独特亮点**

圆盘只检查当前/相邻 cell，就能保证平铺云边连续。；多层云按速度和颜色分级，是简单有效的视差动画。；距离场加 smoothstep blur 可以直接控制卡通边缘软硬。；不需要 noise 也能做稳定、风格化的云。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#72 Cyber Fuji 2020 / 2D SDF 复古富士山海报

**边界与注意**

- 这是 2D 图案，没有透视、体积厚度或真实光照。
- 云形由几组正弦控制，长时间观看会暴露周期性。
- 层数和 blur 都是固定调参，适配不同画幅时需重看构图。

### #610 Over the Moon / 纯 2D 月夜冬林 shader

- 原站：https://www.shadertoy.com/view/4s33zf
- 深读：[doc](../../../deep-generated/shaders/4s33zf-Over_the_Moon.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度、SDF_Raymarching、2D SDF 图形、音乐 FFT、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。

**做法拆解**

单 Image pass，外部有 SoundCloud musicstream 输入但图像逻辑不依赖采样。画面完全由 2D SDF/shape composition 构成。skewbox 用四条 smoothstep 组成倾斜矩形，pine 叠多个 skewbox 画松树树冠和树干，并额外画几段 shadow。 landscape 是层级森林生成器。它用 getheight 的多频 sin 得到地平线高度，再按 x 分段 hash 生成树的位置和高度，在每一层中把地形 silhouette 与松树 alpha 合成。主函数循环 10 层，从远到近逐步改变 dist 和 height，每层颜色按月光和深度混合，形成雪林纵深。 背景由 gradient、moon、moonglow 和 stars 组成。月亮用两个圆相减做缺口，星星用高次 hash 亮点和 twinkle。最后加前景大 silhouettes，把月夜场景压出景深。

**独特亮点**

2D 树可由几层 skewed box 构成，比贴图更轻。；多层 landscape 从远到近 alpha 合成，是快速做森林纵深的有效方式。；月亮缺口可以通过两个圆形 mask 相减完成。；星星用高幂 hash 值能得到稀疏亮点。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#716 Paper scroll / 文字、UI 或交互游戏类 shader、#72 Cyber Fuji 2020 / 2D SDF 复古富士山海报、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本

**边界与注意**

- 树和山都是平面剪影，没有真实透视或体积。
- 音乐输入只作为作品附带素材，图像没有音频响应。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用外部音乐，复用需核对两类授权。

### #716 Paper scroll / 文字、UI 或交互游戏类 shader

- 原站：https://www.shadertoy.com/view/WtjGRc
- 深读：[doc](../../../deep-generated/shaders/WtjGRc-Paper_scroll.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Bloom_Glow
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

Paper scroll 是一个文字、UI 或交互游戏类 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、lighting / material shading、postprocess / screen filter、audio / sound reactive。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：147 - GLSL 字节数：5878 - 主要函数名：cloud, ground, mainImage, sdLine - bufferReads: 0 - textureSamples: 2 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:musicstream https://soundcloud.com/ja…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-WtjGRc-Paper_scroll/thumbnail.jpg

### #784 Brush Experiment 2 / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/lt23D3
- 深读：[doc](../../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、鼠标、Bloom_Glow、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Brush Experiment 2 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 SDF / distance field、procedural noise / fbm、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 colorAxisAlignedBrushStroke、colorBrushStroke、dtoa、hash、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；postprocess: postprocess / screen filter。 - GLSL 行数：178 - GLSL 字节数：5803 - 主要函数名：colorAxisAlignedBrushStroke, colorBrushStroke, dtoa, hash, mainImage, ncos, noise, noise01, nsin, opS, rand, rot2D, saturate, sdAxisAlignedRect, smoothstep4 - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 10 - raymarchMentions: 0 - sdfMentions: 3 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 colorAxisAlignedBrushStroke、colorBrushStroke、dtoa、hash、mainImage、ncos 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#868 Cube Circle Sketch / 以程序几何为核心的三维 shader、#465 Painting with Code Demo / 纯 2D 程序绘画 demo、#577 KITTIES!! / 完全程序化的 2D 小猫贴纸 shader、#716 Paper scroll / 文字、UI 或交互游戏类 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000133-lt23D3-Brush_Experiment_2/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 colorAxisAlignedBrushStroke、colorBrushStroke、dtoa、hash、mainImage、ncos 的职责；确认 技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #872 Seigaiha Mandala / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/WdtGWf
- 深读：[doc](../../../deep-generated/shaders/WdtGWf-Seigaiha_Mandala.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、视频输入、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

Seigaiha Mandala 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、postprocess / screen filter。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：172 - GLSL 字节数：5415 - 主要函数名：autoRing, dblRing, fullImage, mainImage, noise21, premulMix, ring, roundPattern - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 3 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://soundcloud.com/alvydasm/the-heart-of-reiki-1 | 0:4dfGRr |

**独特亮点**

把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#298 Miracle Snowflakes / 带程序化音乐的雪花场景 shader、#716 Paper scroll / 文字、UI 或交互游戏类 shader、#762 Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本、#957 80's raymarching / synthwave 网格地面和粉色落日的 raymarch 场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-WdtGWf-Seigaiha_Mandala/thumbnail.jpg

### #990 [twitch] Ink & Silver / [twitch] Ink & Silver 是一个以程序几何为...

- 原站：https://www.shadertoy.com/view/wsB3Rz
- 深读：[doc](../../../deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：2 / 案例，优先级 85
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、视频输入、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

[twitch] Ink & Silver 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 bettersign、cage、field、field2、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading。 - GLSL 行数：179 - GLSL 字节数：3702 - 主要函数名：bettersign, cage, field, field2, mainImage, outershape, rotate, scene, smin, tick, trace - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 bettersign、cage、field、field2、mainImage、outershape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/视频输入、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/视频输入

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#926 [SH18] Ink Drawing / [SH18] Ink Drawing 是一个以程序几何为核心的...、#169 Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader、#961 Paper-cut Light Box / 程序化自然地形或植被场景、#780 deadly_halftones / 以程序几何为核心的三维 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-wsB3Rz-_twitch_Ink_Silver/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 bettersign、cage、field、field2、mainImage、outershape 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/视频输入、技术实现/程序信号/Value_Perlin_Simplex 噪声 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #947 Windows 95 / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/XstXR2
- 深读：[doc](../../../deep-generated/shaders/XstXR2-Windows_95.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Windows 95 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 frame、logo、mainImage、square、trail 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：113 - GLSL 字节数：3620 - 主要函数名：frame, logo, mainImage, square, trail, trail_piece, wave_phase - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 frame、logo、mainImage、square、trail、trail_piece 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#987 Just snow / 程序化水体或海面效果、#872 Seigaiha Mandala / 太空、星云或天体视觉效果、#716 Paper scroll / 文字、UI 或交互游戏类 shader、#72 Cyber Fuji 2020 / 2D SDF 复古富士山海报

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000117-XstXR2-Windows_95/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 frame、logo、mainImage、square、trail、trail_piece 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #987 Just snow / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/ldsGDn
- 深读：[doc](../../../deep-generated/shaders/ldsGDn-Just_snow.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染
- 难度与角色：1 / 案例，优先级 83
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：2D 形状函数、mask 与抗锯齿、云、雾、烟与体积积分、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Just snow 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：46 - GLSL 字节数：1608 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；风格化插画、海报、笔触与非真实感渲染：学习如何用有限形状、线条、色板和后期构成明确风格。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/鼠标

**学习动作**

- 做一个程序海报
- 把 3D 场景转成卡通描边
- 用有限色板重画自然场景

**对照阅读**

#499 Toon Cloud / 纯 2D 卡通云 shader、#763 Creepy Mountains / 很适合学习 2D 氛围剪影的样本、#947 Windows 95 / 程序化水体或海面效果、#716 Paper scroll / 文字、UI 或交互游戏类 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000114-ldsGDn-Just_snow/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/后处理/Blur_Gaussian_Bokeh 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
