# 6. 完整作品：风格、工程组织、性能与改写

[返回总目录](../shader-learning-book.md)

把单项技术整理成完整可读、可改、可复用的作品结构。

## 6.1 风格化插画、海报、笔触与非真实感渲染

学习如何用有限形状、线条、色板和后期构成明确风格。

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

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 961 | Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例 | 5 | reference | 多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通过 ray-parallelogram intersection、alpha 混合和暖色光照得到有视差的纸雕森林。 | [doc](../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 452 | Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 5 | capstone | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。 | [doc](../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 465 | Painting with Code Demo / 纯 2D 程序绘画 demo | 3 | tutorial | 一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。 | [doc](../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 4 | core | Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。 | [doc](../../deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 4 | core | 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 | [doc](../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 957 | 80's raymarching / 经典 synthwave 网格日落 raymarch shader | 4 | core | 一个经典 synthwave 网格日落 raymarch shader。它用单个 displaced plane、skydome 太阳、世界坐标网格线和距离雾生成主场景，再用 RGB shift、扫描线和噪声塑造旧 CRT 屏幕质感；music 输入存在但影响很弱。适合学习复古未来主义配色、网格地面、低成本 raymarch 场景和后处理风格化。 | [doc](../../deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 2 | core | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 | [doc](../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 72 | Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 2 | core | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 3 | core | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 | [doc](../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 3 | core | 一个把简单 SDF 静物渲染成铅笔素描的 shader。几何由基础 SDF primitive 组合，raymarch 阶段额外检测轮廓，后处理阶段用两组斜向正弦排线按漫反射亮度控制密度，再叠加纸色、抖动和边缘暗线形成手绘效果。 | [doc](../../deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 3 | core | 一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。 | [doc](../../deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 3 | core | 一个很适合学习 2D 氛围剪影的样本。它不用真实体积光，而是多次缩放采样剪影场，把遮挡图案积累成逆光雾效；树、鸟和山脊都由小函数程序化生成。 | [doc](../../deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 785 | Industry / 纯程序 2D 工业场景 | 3 | core | 一个纯程序 2D 工业场景。它用 hash/Voronoi 安排机械层，用齿轮、风扇、小车等距离函数生成剪影，再通过多层视差和时间推进做出复杂机器持续运转的感觉。 | [doc](../../deep-generated/shaders/Msf3D7-Industry.md) |
| 851 | Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader | 3 | core | Ohanami Stipple 是一个“程序樱花树 + 点描绘画后处理”的多 pass shader。Buffer A 用 SDF/raymarch 生成树、地面和基础光照；Image pass 读取这张底图，再用随机圆点、亮度驱动半透明混合、边缘暗化和纸面噪声把它重绘成樱花点描画。它的独特亮点是把 3D 场景生成和 2D 绘画风格化分成两层处理。 | [doc](../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 926 | [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader | 3 | core | 一个 SDF 肖像转墨水画的 NPR shader。它用平滑球体、椭球、切割和重复扇区构建女性半身像，把头发、眉眼、睫毛等墨色区域通过 colorVariation 从距离函数内部带出来；渲染阶段用纸张 fbm、march 轮廓记录、噪声扰动、简化高光和阴影，把 3D 雕塑压成蓝黑墨线插画。 在学习地图里，它是“角色 SDF 与非真实感渲染结合”的案例。它… | [doc](../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 4 | core | 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 | [doc](../../deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 4 | core | 一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。 | [doc](../../deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 4 | core | 一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。 | [doc](../../deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 961 | Paper-cut Light Box / 多层纸雕灯箱森林的 shader 工程案例 | 风格化插画、海报、笔触与非真实感渲染 | 5 | reference | 95 | [doc](../../deep-generated/shaders/tsfGW4-Paper-cut_Light_Box.md) |
| 452 | Waterfall - Procedural GFX / 用 SDF 和渐进采样重现 Escher《Waterfall》... | 风格化插画、海报、笔触与非真实感渲染 | 5 | capstone | 93 | [doc](../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) |
| 465 | Painting with Code Demo / 纯 2D 程序绘画 demo | 风格化插画、海报、笔触与非真实感渲染 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/dtSfzR-Painting_with_Code_Demo.md) |
| 762 | Industry II (sound) / “分层 2D 剪影 + 程序工业音景”的 audiovis 样本 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 92 | [doc](../../deep-generated/shaders/Xd2GW3-Industry_II_sound_.md) |
| 217 | Power (Chainsaw Man) / 用 2D SDF 分层绘制的 Power 角色肖像 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) |
| 957 | 80's raymarching / 经典 synthwave 网格日落 raymarch shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 91 | [doc](../../deep-generated/shaders/lsVSRt-80_s_raymarching.md) |
| 48 | up in the cloud sea / 分层插画云海 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) |
| 72 | Cyber Fuji 2020 / 2D SDF 复古富士山海报 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 90 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) |
| 127 | Brush Experiment 3 / 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) |
| 169 | Hand-drawn Sketch / 把简单 SDF 静物渲染成铅笔素描的 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/MsSGD1-Hand-drawn_Sketch.md) |
| 577 | KITTIES!! / 完全程序化的 2D 小猫贴纸 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/7lcyz8-KITTIES_.md) |
| 763 | Creepy Mountains / 很适合学习 2D 氛围剪影的样本 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/Xlf3Rj-Creepy_Mountains.md) |
| 785 | Industry / 纯程序 2D 工业场景 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/Msf3D7-Industry.md) |
| 851 | Ohanami Stipple / “程序樱花树 + 点描绘画后处理”的多 pass shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/4tVcWR-Ohanami_Stipple.md) |
| 926 | [SH18] Ink Drawing / SDF 肖像转墨水画的 NPR shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 90 | [doc](../../deep-generated/shaders/MltcDB-_SH18_Ink_Drawing.md) |
| 242 | ballpoint sketch / 粒子笔尖驱动的圆珠笔速写 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../../deep-generated/shaders/ldtcWS-ballpoint_sketch.md) |
| 352 | Blueprint of the Architekt / 音乐驱动的蓝图风 raymarch | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../../deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) |
| 530 | For the neon style enjoyers / 程序化 synthwave 霓虹场景 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../../deep-generated/shaders/ddcGW8-For_the_neon_style_enjoyers.md) |
| 868 | Cube Circle Sketch / 纯 2D 的等轴测立方体环素描 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 90 | [doc](../../deep-generated/shaders/3dtBWX-Cube_Circle_Sketch.md) |
| 780 | deadly_halftones / “SDF 主体 -> halftone 后处理 -> audi... | 风格化插画、海报、笔触与非真实感渲染 | 5 | reference | 90 | [doc](../../deep-generated/shaders/MddcRr-deadly_halftones.md) |
| 543 | Balatro Background Shaders / Balatro 风格的程序化旋涡背景 | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 89 | [doc](../../deep-generated/shaders/XXtBRr-Balatro_Background_Shaders.md) |
| 547 | Umbrellar / 2D SDF 雨伞插画 | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/4t2SRh-Umbrellar.md) |
| 40 | Coastal Landscape / 完全程序绘制的梵高风海岸景观 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 89 | [doc](../../deep-generated/shaders/fstyD4-Coastal_Landscape.md) |
| 124 | Noise Contour / 多 pass 非真实感轮廓渲染 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../../deep-generated/shaders/MscSzf-Noise_Contour.md) |
| 298 | Miracle Snowflakes / 带静音 sound 草稿遗留的雪花场景 shader | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../../deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md) |
| 308 | Giant Ventifacts Of Calientis V / 一幅程序化科幻沙漠插画 | 风格化插画、海报、笔触与非真实感渲染 | 4 | core | 89 | [doc](../../deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) |
| 499 | Toon Cloud / 纯 2D 卡通云 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | tutorial | 88 | [doc](../../deep-generated/shaders/4t23RR-Toon_Cloud.md) |
| 610 | Over the Moon / 纯 2D 月夜冬林 shader | 风格化插画、海报、笔触与非真实感渲染 | 2 | core | 88 | [doc](../../deep-generated/shaders/4s33zf-Over_the_Moon.md) |
| 784 | Brush Experiment 2 / 2D 程序笔刷实验 | 风格化插画、海报、笔触与非真实感渲染 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/lt23D3-Brush_Experiment_2.md) |
| 45 | notebook drawings / 视频到手绘笔记本风格的后处理 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/XtVGD1-notebook_drawings.md) |
| 262 | another synthwave sunset thing / 程序化 synthwave 日落 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../../deep-generated/shaders/tsScRK-another_synthwave_sunset_thing.md) |
| 278 | generative art deco 4 / 2D 迭代 art deco 图案 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../../deep-generated/shaders/mds3DX-generative_art_deco_4.md) |
| 416 | [TWITCH] Sous l'ocean / Voronoi stained-glass 海底图 | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../../deep-generated/shaders/wsfXDS-_TWITCH_Sous_l_ocean.md) |
| 716 | Paper scroll / 纸片剪贴风 2D 视差插画 shader | 风格化插画、海报、笔触与非真实感渲染 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/WtjGRc-Paper_scroll.md) |
| 872 | Seigaiha Mandala / 纯程序 Seigaiha / mandala 极坐标纹样 sh... | 风格化插画、海报、笔触与非真实感渲染 | 3 | core | 88 | [doc](../../deep-generated/shaders/WdtGWf-Seigaiha_Mandala.md) |
| 990 | [twitch] Ink & Silver / livecoded 黑墨球体与银色 cage 的反射 raym... | 风格化插画、海报、笔触与非真实感渲染 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/wsB3Rz-_twitch_Ink_Silver.md) |
| 947 | Windows 95 / 纯 2D 程序图形 shader | 风格化插画、海报、笔触与非真实感渲染 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/XstXR2-Windows_95.md) |
| 987 | Just snow / 纯程序多层视差降雪 shader | 风格化插画、海报、笔触与非真实感渲染 | 1 | case-study | 83 | [doc](../../deep-generated/shaders/ldsGDn-Just_snow.md) |

## 6.2 大型场景组织、材质 ID、模块化与镜头

学习复杂 shader 如何拆分对象、材质、相机、后期和调试开关。

### 要掌握的概念

- scene graph in code
- material id
- module function
- camera path
- debug layer
- pass budget

### 练习目标

- 给一个大型 shader 画模块图
- 把材质 ID 改成调试色
- 抽出相机路径模板

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 992 | [SH16B] Mach 1 / 超音速车音画短片 shader | 5 | capstone | 一个超音速车音画短片 shader。它用 cubemap、四个 buffer、image 后期和 Sound pass 组织 Thrust SSC 风格车辆、沙漠跑道、镜头时间轴、尾尘、景深、运动模糊、bloom 和程序合成音，展示 shader 内完成短片级音画工程的做法。 | [doc](../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 6 | Rainforest / 程序化山地雨林渲染器 | 5 | capstone | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 5 | capstone | 一个复杂的 procedural SDF 象群场景。它把作品拆成背景/重投影、前景大象细节和景深 gather 三层，用大量 ellipsoid/Bezier/segment 组合动物形体，再用材质 id、ray differentials 和多种光照项完成写实渲染。 | [doc](../../deep-generated/shaders/4dKGWm-Elephant.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 5 | capstone | Shuto Highway 83 是一个单 pass 程序化城市/高速道路 shader。它把城市拆成规则网格 DDA、建筑包围盒 raytrace、建筑内部 SDF、全局高速路 SDF、手写天空和多机位调度，最终在一个 Image pass 里形成可持续飞行的日本都市 cine shader。适合学习大型 shader 的空间加速、场景分层和程序化道路/… | [doc](../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 811 | Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程 | 5 | capstone | Space Glider 2020 VR 是一个把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程。Common 定义飞行器、行星、轨道、大气和地形数据结构；Buffer A 维护飞行/输入/状态逻辑；后续 buffer 缓存地形、大气和云层采样；Image pass 合成地形、海面、天体、座舱、夜视和 VR 视角。它适合作为“复杂 sha… | [doc](../../deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 5 | reference | Non-Euclidean world 是一个以 face traversal 和 portal transition 构建的非欧几里得走廊场景。Buffer A 在多个 face 之间追踪射线和相机路径，生成柱体、拱门、地形、水面、激光和光照；Image pass 再加 SSAO、outline、glow 与键盘调试层。适合作为“非欧空间”“传送门拓扑”… | [doc](../../deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 5 | capstone | 一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。 | [doc](../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | 5 | capstone | 一个单 pass SDF 童话 diorama。它用大量对象级 SDF 函数搭建 Alice/Wonderland 场景，通过 portal plane 在前景世界和传送门世界之间切换，并用 bounding-box bitmask、材质分支、soft shadow、AO、fresnel 和 glow 维持复杂画面。 | [doc](../../deep-generated/shaders/W3fBR7-Wonderland.md) |
| 63 | Planet Shadertoy / 程序化行星飞行 demo | 5 | capstone | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 5 | capstone | 一个高度手工建模的 IQ 微距 SDF 场景。它用 ellipsoid、capsule/line、smooth boolean 和实例化草叶构建瓢虫、蘑菇、苔藓和草地，Buffer A 完成 raymarch、材质和光照，Image pass 再按深度做大光圈景深，得到自然摄影感的瓢虫蘑菇画面。 | [doc](../../deep-generated/shaders/4tByz3-Ladybug.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 5 | reference | 一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。 | [doc](../../deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 5 | reference | 一个把多个 Shadertoy 天气/天空/海面技巧拼成单 pass 的环境系统。当前画面是海面日出，但代码内部实际包含大气散射、云层、海面反射、月亮、星空、极光、彩虹、雨雪和烟花等模块。 | [doc](../../deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | 5 | reference | On the salt lake 是一个单 pass SDF 人物步行动画。它把关键帧骨架、胶囊肢体、椭球头身、背包道具和程序盐湖地面全部写在 GLSL 中，通过关节点插值和局部坐标系完成步态与装备随动。适合学习 SDF 角色如何用少量骨骼点和基础形体搭出可读的人物动画。 | [doc](../../deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 5 | reference | ValleyRace 是一个面向速度感的多 pass 程序场景。它把峡谷地形、UFO SDF、相机追逐路径和 motion blur 拆成主渲染/模糊/后处理三层。相比“单张峡谷图”，它更值得学习的是镜头编排和后处理如何放大飞行速度。 | [doc](../../deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 5 | reference | 一个单 pass 高复杂度 SDF 电影场景。它用大量基础距离体组合出 Alien 风格驾驶舱、座椅和机械管线，通过 bounding early return 控制成本，再用雾、AO、shadow、SSS 近似、颗粒和相机动画塑造暗色科幻氛围。 | [doc](../../deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 5 | reference | You Are Here 是一个程序化沙发静物场景，用 SDF 搭出橙色沙发和木平台，再用风格化云背景和多 bounce 累积渲染得到 4k executable graphics 的成片质感。知识库中它适合作为“复杂 SDF 家具建模”“程序布料皱褶”“小型 path traced still life”的参考，而不是简单云或抽象纹理条目。 | [doc](../../deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 5 | reference | 一个大型单 pass 太空赛车 raymarch shader。它用 path() 驱动赛道和相机，用 SDF/DE 写出车体、分形赛道、隧道和发光管，并在 raymarch() 中叠加一次反射、glow trap、星空、行星和 HUD，是学习复杂实时程序场景组织方式的参考。 | [doc](../../deep-generated/shaders/XtfGzj-Space_Race.md) |
| 883 | [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 5 | reference | 一个把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader。它用椭球、球、胶囊和圆角盒组合机器人身体、头部面罩和远处残骸，用两套 raymarch 分别处理角色与地形，再通过暖雾、遮幅、闪烁和相机运动把场景统一成带叙事感的画面。适合学习 SDF 角色塑形、局部空间动画和 shader 镜头包装。 | [doc](../../deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 992 | [SH16B] Mach 1 / 超音速车音画短片 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 98 | [doc](../../deep-generated/shaders/MttGz4-_SH16B_Mach_1.md) |
| 6 | Rainforest / 程序化山地雨林渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) |
| 595 | Elephant / 复杂的 procedural SDF 象群场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/4dKGWm-Elephant.md) |
| 619 | Shuto Highway 83 / 单 pass 程序化城市/高速道路 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/XdyyDV-Shuto_Highway_83.md) |
| 811 | Space Glider 2020 VR / 把 Shadertoy 当小型飞行模拟器和行星渲染器使用的大型工程 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/MdGfDG-Space_Glider_2020_VR.md) |
| 871 | Non-Euclidean world / 以 face traversal 和 portal trans... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 96 | [doc](../../deep-generated/shaders/WsXcWn-Non-Euclidean_world.md) |
| 498 | Ishigami Kouko / 大型程序化漫画角色 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/lcV3Dt-Ishigami_Kouko.md) |
| 830 | Wonderland / 单 pass SDF 童话 diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 95 | [doc](../../deep-generated/shaders/W3fBR7-Wonderland.md) |
| 63 | Planet Shadertoy / 程序化行星飞行 demo | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) |
| 155 | Ladybug / 高度手工建模的 IQ 微距 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/4tByz3-Ladybug.md) |
| 436 | Green Field Diorama / 多 pass 的 stylized SDF diorama | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/7dSGW1-Green_Field_Diorama.md) |
| 496 | Imposter Syndrome / 把多个 Shadertoy 天气/天空/海面技巧拼成单 pas... | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/cdlyWr-Imposter_Syndrome.md) |
| 665 | On the salt lake / 单 pass SDF 人物步行动画 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/fsXcR8-On_the_salt_lake.md) |
| 726 | ValleyRace / 面向速度感的多 pass 程序场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/MlKGWK-ValleyRace.md) |
| 757 | Alien Space Jockey / 单 pass 高复杂度 SDF 电影场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/mdB3Rh-Alien_Space_Jockey.md) |
| 836 | You Are Here / 程序化沙发静物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/fdSGRy-You_Are_Here.md) |
| 879 | Space Race / 大型单 pass 太空赛车 raymarch shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/XtfGzj-Space_Race.md) |
| 883 | [SIG15] Eve Arrives / 把 Eve 风格 SDF 角色放进程序荒地镜头的电影化 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/llsXRX-_SIG15_Eve_Arrives.md) |
| 960 | I've seen... / Blade Runner 氛围的外星前哨/体素城市场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 94 | [doc](../../deep-generated/shaders/ll3fz4-I_ve_seen.md) |
| 256 | Turn n' Burn / 多 pass 飞行演示 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 93 | [doc](../../deep-generated/shaders/MlscWX-Turn_n_Burn.md) |
| 500 | Venice / 夜间运河城市 SDF 场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 93 | [doc](../../deep-generated/shaders/MdXGW2-Venice.md) |
| 95 | Meta CRT / 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/4dlyWX-Meta_CRT.md) |
| 115 | Greek Temple / 程序希腊神庙场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) |
| 128 | Orbital Megastructure / 用单个 GLSL shader 程序化建模的轨道环形城市 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) |
| 208 | Tokyo / 雨夜东京街景 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/Xtf3zn-Tokyo.md) |
| 257 | Homeward / 多 pass 峡谷飞行短片 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/Xllfzl-Homeward.md) |
| 327 | Morning Commute / 清晨列车通勤场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/wdKBz1-Morning_Commute.md) |
| 524 | The Popular Shader / demoscene 风格的机器人舞台 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 92 | [doc](../../deep-generated/shaders/XdB3Dw-The_Popular_Shader.md) |
| 545 | M-O (from Wall-E) / 无贴图 SDF 角色场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | core | 92 | [doc](../../deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md) |
| 19 | Tribute - Journey! / Journey 风格的程序化沙漠场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) |
| 119 | English Lane / 无限英式乡间小路场景系统 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/fsXXzX-English_Lane.md) |
| 182 | Red Crash - Procedural GFX / 程序化科幻坠毁场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 91 | [doc](../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) |
| 678 | Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 91 | [doc](../../deep-generated/shaders/ldl3zN-Piano.md) |
| 85 | Skyline / 程序化 SDF 城市生成器 | 大型场景组织、材质 ID、模块化与镜头 | 4 | case-study | 90 | [doc](../../deep-generated/shaders/XtsSWs-Skyline.md) |
| 230 | Abstract Terrain Objects / 抽象科幻地形装置 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/ttXGWH-Abstract_Terrain_Objects.md) |
| 332 | Columns and Lights / 程序化地下柱廊 raymarch | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/lsf3zr-Columns_and_Lights.md) |
| 358 | Alien corridor / 多 pass 异星有机走廊 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/4slyRs-Alien_corridor.md) |
| 537 | Industrial Complex / 重复工业走廊 raymarch 场景 | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/MtdSWS-Industrial_Complex.md) |
| 596 | Infinite City / 用 2D Voronoi 快速生成无限城市等值面的 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/4df3DS-Infinite_City.md) |
| 865 | Rainy London / 单 pass 雨夜伦敦街景 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 90 | [doc](../../deep-generated/shaders/XdSGDc-Rainy_London.md) |
| 29 | Selfie Girl / 复杂的程序化角色 SDF shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) |
| 101 | Tree in the wind / 全程序的风中枫树场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) |
| 353 | Surfer Boy / 为固定镜头精心建模的多 pass SDF 卡通人物场景 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 90 | [doc](../../deep-generated/shaders/ldd3DX-Surfer_Boy.md) |
| 673 | Matroshka! / 复杂程序化俄罗斯套娃 SDF 角色/物件 shader | 大型场景组织、材质 ID、模块化与镜头 | 5 | reference | 90 | [doc](../../deep-generated/shaders/XlcSzM-Matroshka_.md) |
| 852 | Glow City / 基于 grid DDA 的程序城市夜景 shader | 大型场景组织、材质 ID、模块化与镜头 | 3 | core | 89 | [doc](../../deep-generated/shaders/XlsyWB-Glow_City.md) |
| 878 | Morning city / 无 SDF、无贴图的程序城市 shader | 大型场景组织、材质 ID、模块化与镜头 | 4 | core | 89 | [doc](../../deep-generated/shaders/XsBSRG-Morning_city.md) |
| 83 | Enscape Cube / 海面体积云与漂浮立方体的综合渲染器 | 大型场景组织、材质 ID、模块化与镜头 | 5 | capstone | 88 | [doc](../../deep-generated/shaders/4dSBDt-Enscape_Cube.md) |

## 6.3 性能、压缩表达、Code Golf 与 Demoscene 技巧

学习短代码、高性价比近似、循环预算和视觉错觉。

### 要掌握的概念

- code golf
- loop budget
- cheap approximation
- macro
- demoscene
- visual illusion

### 练习目标

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 5 | reference | 一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。 | [doc](../../deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 4 | reference | Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码… | [doc](../../deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 5 | reference | Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。 | [doc](../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 746 | One Way Trip / 单 pass 4k intro / demoscene 分形旅... | 5 | reference | One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 de 结合 pitpath、Mandelbox/Amazing Surface 风格 folding 和缩放生成隧道空间，march/normal/ao/shadow/shade 提供可见性和材质，campath 与 logo 组… | [doc](../../deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 869 | [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 5 | reference | [4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 box、frontocta、octaedge、insidedist 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为… | [doc](../../deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 5 | capstone | 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 | [doc](../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 3 | case-study | 一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。 | [doc](../../deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 4 | case-study | 一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。 | [doc](../../deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 4 | case-study | 一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。 | [doc](../../deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 5 | capstone | 一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demos… | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 5 | capstone | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 | [doc](../../deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 5 | capstone | 一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。 | [doc](../../deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | 2 | case-study | 一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。 | [doc](../../deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | 3 | case-study | 一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。 | [doc](../../deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 4 | case-study | 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。 | [doc](../../deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 4 | case-study | 一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。 | [doc](../../deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 4 | case-study | 一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。 | [doc](../../deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 4 | case-study | 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 | [doc](../../deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 557 | MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 93 | [doc](../../deep-generated/shaders/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| 721 | Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | reference | 92 | [doc](../../deep-generated/shaders/ts2cWm-Primitive_Portrait.md) |
| 645 | [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 92 | [doc](../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md) |
| 746 | One Way Trip / 单 pass 4k intro / demoscene 分形旅... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../../deep-generated/shaders/WlSSWV-One_Way_Trip.md) |
| 869 | [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | reference | 91 | [doc](../../deep-generated/shaders/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| 399 | [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 90 | [doc](../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| 815 | Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 89 | [doc](../../deep-generated/shaders/tcccRl-Stormy_Torus_527_.md) |
| 508 | [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../../deep-generated/shaders/Ms2fWW-_SH17B_HellCarting.md) |
| 575 | Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 89 | [doc](../../deep-generated/shaders/wdBGWD-Mist_by_Ohno_-_part2.md) |
| 184 | Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |
| 270 | in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../../deep-generated/shaders/ttlXRf-in_my_crawl_space.md) |
| 297 | Reclaim the streets / live-coded 正交城市 morph shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 5 | capstone | 89 | [doc](../../deep-generated/shaders/fdSGWw-Reclaim_the_streets.md) |
| 792 | Aurora [399 chars] / 极短 volumetric godray 参考 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/M3dSzs-Aurora_399_chars_.md) |
| 529 | Enter The Matrix [399 chars] / 399 字符 Matrix 隧道 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/cl3XRX-Enter_The_Matrix_399_chars_.md) |
| 328 | 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) |
| 380 | [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/3lyXDm-_TWITCH_Mandelbox_Sweeper.md) |
| 419 | [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/md2GWW-_In_rcia_2022_Glowing_Fibers.md) |
| 598 | AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 88 | [doc](../../deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) |
| 902 | Microraymarcher (156 chars) / code-golf 版微型 raymarcher | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 87 | [doc](../../deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) |
| 531 | Rocaille [200] / 200 字符级别的抽象光流 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../../deep-generated/shaders/WXyczK-Rocaille_200_.md) |
| 622 | Plasma [238] / 短代码 plasma 能量球案例 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 86 | [doc](../../deep-generated/shaders/WfS3Dd-Plasma_238_.md) |
| 105 | Singularity [381] / 极短公式写成的旋转黑洞视觉 | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/3csSWB-Singularity_381_.md) |
| 246 | Sunset [280] / 极短代码的日落云带 raymarch shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/wXjSRt-Sunset_280_.md) |
| 249 | Accretion [312] / 312 字符短码风格的吸积盘 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/WcKXDV-Accretion_312_.md) |
| 260 | Origami [318] / 318 字符级别的软阴影纸片 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/ctGyWK-Origami_318_.md) |
| 485 | Shield [284] / 极短的科幻 hex shield shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/cltfRf-Shield_284_.md) |
| 497 | Dark Transit / 极短的低步数隧道 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/WcdczB-Dark_Transit.md) |
| 667 | Waveform [315] / 极短的霓虹波形 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/Wcc3z2-Waveform_315_.md) |
| 161 | Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 86 | [doc](../../deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) |
| 725 | kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh... | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md) |
| 970 | Phosphor 2 [318] / code-golf 风格的发光体积 raymarch | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/WXKGRd-Phosphor_2_318_.md) |
| 252 | Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) |
| 406 | glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/WtdXR8-glowingMarblingBlack.md) |
| 89 | Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 2 | case-study | 82 | [doc](../../deep-generated/shaders/l3cfW4-Starship_320_.md) |
| 73 | [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 82 | [doc](../../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) |
| 32 | Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 80 | [doc](../../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) |
| 5 | Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 性能、压缩表达、Code Golf 与 Demoscene 技巧 | 4 | case-study | 68 | [doc](../../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) |

## 6.4 复刻、致敬、完整 demo 与工程案例

学习 Shadertoy 如何承载完整游戏场景、音乐 demo、复古系统和大型叙事画面。

### 要掌握的概念

- remake
- tribute
- timeline
- compressed asset
- procedural scene
- demo production

### 练习目标

- 拆一个复刻 shader 的数据编码
- 识别哪些部分是可学习结构
- 写一份改写边界说明

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 5 | capstone | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积… | [doc](../../deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 5 | capstone | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 | [doc](../../deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 5 | capstone | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 | [doc](../../deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 471 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 5 | capstone | 一个时间轴驱动的程序化科幻短片 shader。它用 SDF 建模无人机，用 cue 系统编排飞入、威胁、扫描和飞离镜头，并用多层 stack raymarch 处理复杂金属外壳与发光部件。 | [doc](../../deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 5 | capstone | 一个 ShaderToy 版 Unreal 1998 intro 复刻。它把城堡关卡 brush 转成大规模 SDF/CSG，配合程序化砖墙、旗帜、火焰、云层和手写飞行镜头，重建复古游戏开场。 | [doc](../../deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 5 | reference | 一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。 | [doc](../../deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 5 | capstone | Fight Club 结尾音画场景 shader。它把室内 SDF、窗外 2D 城市、程序爆炸、人物剪影、字幕、画面震动和程序音轨组合在一个时间轴里，形成完整电影片段式 shader。 | [doc](../../deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 699 | 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | 5 | capstone | 一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压… | [doc](../../deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 5 | reference | 一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。 | [doc](../../deep-generated/shaders/MdSXzG-Terminator.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 5 | capstone | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 4 | capstone | 一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。 | [doc](../../deep-generated/shaders/4sSSWz-starDust.md) |
| 901 | The Exorcist / 电影海报复刻 shader | 4 | reference | 一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用屏幕空间 2D SDF 画成黑色剪影。最终通过暗角、噪声和 gamma 得到接近黑白电影海报的构图。 在学习地图里，它是… | [doc](../../deep-generated/shaders/ftGSDV-The_Exorcist.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 144 | Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 96 | [doc](../../deep-generated/shaders/lsKfWd-Quake_Introduction.md) |
| 280 | [SH16B] Speed Drive 80 / 复古未来高速驾驶 demo shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) |
| 375 | E1M1 - Hangar / 用 GLSL 复刻 Doom E1M1 起始房间的 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) |
| 471 | [SIG15] Oblivion / 时间轴驱动的程序化科幻短片 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/XtfXDN-_SIG15_Oblivion.md) |
| 534 | Unreal Intro / ShaderToy 版 Unreal 1998 intro 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/ls2SDD-Unreal_Intro.md) |
| 593 | SHTOY128 / 音画同步的 ZX Spectrum loader 模拟器 | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 94 | [doc](../../deep-generated/shaders/XlBGz3-SHTOY128.md) |
| 631 | [SIG15] Fight Club End Scene / Fight Club 结尾音画场景 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/ltlXzl-_SIG15_Fight_Club_End_Scene.md) |
| 699 | 20240331_Brainfiller / 4k intro 级的程序化路径追踪音画 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 94 | [doc](../../deep-generated/shaders/lctGRB-20240331_Brainfiller.md) |
| 526 | Terminator / 图像压缩和 FM 音乐合成组合 shader | 复刻、致敬、完整 demo 与工程案例 | 5 | reference | 93 | [doc](../../deep-generated/shaders/MdSXzG-Terminator.md) |
| 52 | [SIG15] Mario World 1-1 / 完整的单 shader NES Mario 1-1 复刻 | 复刻、致敬、完整 demo 与工程案例 | 5 | capstone | 92 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) |
| 300 | starDust / 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | 复刻、致敬、完整 demo 与工程案例 | 4 | capstone | 90 | [doc](../../deep-generated/shaders/4sSSWz-starDust.md) |
| 901 | The Exorcist / 电影海报复刻 shader | 复刻、致敬、完整 demo 与工程案例 | 4 | reference | 90 | [doc](../../deep-generated/shaders/ftGSDV-The_Exorcist.md) |
