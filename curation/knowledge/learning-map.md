# Shader Learning Map

这份学习地图由 `npm run knowledge:build` 从深读文档自动生成。它按学习顺序组织主题，方便人类从基础概念逐步走到复杂系统。

## Overview

- Indexed shaders: 1000
- Topic pages: 18
- Source documents: `curation/deep-generated/shaders/`
- AI index: `curation/knowledge/generated/shader-index.jsonl`

## 1. 读懂基础 shader：坐标、颜色、噪声

先掌握 fragCoord 到 UV 的转换、时间驱动、调色和最常见的噪声/fBM。

Topics: `shader-fundamentals`, `procedural-noise`, `postprocessing`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass... |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEA... |
| Voxel Edges | 体素边缘检测 shader | `4dfGzs` | iq | 772 | [doc](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合... |
| Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | `fstyD4` | bitless | 594 | [doc](../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 |
| Warping - procedural 2 | IQ 的 domain warping 教学型 shader | `lsl3RH` | iq | 585 | [doc](../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 |
| Hex Glitch | 复杂的六边形故障/干扰 shader | `lfscD7` | igneus | 573 | [doc](../deep-generated/shaders/lfscD7-Hex_Glitch.md) | 一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间... |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| Tileable Water Caustic | 极简可平铺水下焦散 shader | `MdlXz8` | Dave_Hoskins | 505 | [doc](../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 |
| Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | `4dlyWX` | P_Malin | 400 | [doc](../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并... |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为... |
| Interstellar | 高效的星场穿越效果 | `Xdl3D2` | TekF | 383 | [doc](../deep-generated/shaders/Xdl3D2-Interstellar.md) | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 |

## 2. 进入程序几何：Raymarching 与 SDF

围绕 map、march loop、normal、lighting 拆解距离场作品。

Topics: `raymarching-sdf`, `patterns-geometry`, `lighting-materials`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Raymarching - Primitives | SDF/raymarching 基元图鉴 | `Xds3zN` | iq | 1671 | [doc](../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarchin... |
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| Voxel Edges | 体素边缘检测 shader | `4dfGzs` | iq | 772 | [doc](../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体... |
| GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | `Md23DV` | vug | 622 | [doc](../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、sp... |
| Perspex Web Lattice | 二阶 Voronoi 高度场晶格 shader | `Mld3Rn` | Shane | 602 | [doc](../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) | 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi... |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | `cs2GWD` | 0b5vr | 559 | [doc](../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) | 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF... |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../deep-generated/shaders/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow rayma... |

## 3. 自然场景：水、地形、云和大气

把噪声、法线、反射、雾和体积积分组合成完整自然画面。

Topics: `water-terrain-nature`, `volumetric-clouds`, `space-energy`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Auroras | 全程序极光 shader | `XtGGRt` | nimitz | 723 | [doc](../deep-generated/shaders/XtGGRt-Auroras.md) | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
| Himalayas | 雪山与实时体积云综合场景 | `MdGfzh` | reinder | 433 | [doc](../deep-generated/shaders/MdGfzh-Himalayas.md) | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间... |
| Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | `WlKXzm` | otaviogood | 337 | [doc](../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 |

## 4. 真实感与风格化：材质、路径追踪、后处理

学习画面可信度和完成度来自哪里，包括 Fresnel、AO、bloom、tonemap 和多次 bounce。

Topics: `lighting-materials`, `path-tracing`, `postprocessing`, `texture-media`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Traced Tunnel | 粗糙反射方形隧道 shader | `tdjfDR` | Shane | 271 | [doc](../deep-generated/shaders/tdjfDR-Traced_Tunnel.md) | 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 |
| Path traced GI | 多 buffer path traced GI 实验 | `Wt3XRX` | loicvdb | 237 | [doc](../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reproje... |
| Bidirectional Laser Tracer | 带相机控制的双向激光路径追踪 shader | `7tjSDh` | michael0884 | 231 | [doc](../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 |
| Image Based PBR Material | Shadertoy 版 image based PBR 材质实验 | `ld3SRr` | Bers | 218 | [doc](../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 impor... |
| Radiance Cascades | 这是一个把 Radiance Cascades 论文思路压进... | `mtlBzX` | fad | 184 | [doc](../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) | 这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级... |
| Path Tracer MIS (progressive) | 本地截图是黑屏，只显示画布边框和 preview overlay | `MsXfz4` | koiava | 174 | [doc](../deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算... |
| Spectral Path Tracer Test | Shadertoy 上的光谱路径追踪实验 | `4s3cRr` | P_Malin | 165 | [doc](../deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。 |
| Multiple Transparency | 手动 ray stack 的多透明物体实验 | `XtyGWD` | P_Malin | 152 | [doc](../deep-generated/shaders/XtyGWD-Multiple_Transparency.md) | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 |
| Raytraced Rolling Ball | 实时伪路径追踪走廊场景 | `DstcWn` | Shane | 151 | [doc](../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) | Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头... |
| Single Scattering | 均匀介质单次散射教学 shader | `ltj3zW` | koiava | 149 | [doc](../deep-generated/shaders/ltj3zW-Single_Scattering.md) | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运... |
| Path Tracing (Disney BSDF) | Disney BSDF 茶具 path tracing shader | `Dtl3WS` | XT95 | 147 | [doc](../deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) | Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffe... |

## 5. 状态系统：多 pass、反馈、模拟和音频

理解 shader 从单帧函数升级为有状态系统后的组织方式。

Topics: `multi-pass-feedback`, `simulation-fluid`, `audio-sound`, `interaction-game-ui`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Fluid Mosaic | 流体驱动的自修复 Voronoi 粒子 shader | `MlVfDR` | wyatt | 232 | [doc](../deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) | 一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色... |
| Everything's A Caustic | “流体场驱动焦散”的多 pass shader | `WdBGDm` | wyatt | 137 | [doc](../deep-generated/shaders/WdBGDm-Everything_s_A_Caustic.md) | Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound p... |
| Seascape | 完全程序生成的海面 shader | `Ms2SD1` | TDM | 2218 | [doc](../deep-generated/shaders/Ms2SD1-Seascape.md) | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或... |
| expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | `4dcGW2` | Flexi | 954 | [doc](../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着... |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明... |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer... |
| spilled | 用反馈纹理做出的快速黏稠流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../deep-generated/shaders/MsGSRd-spilled.md) | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形... |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../deep-generated/shaders/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学... |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Chimera's Breath | 带 vorticity confinement 的实时 2D... | `4tGfDW` | nimitz | 489 | [doc](../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。... |
| Dry ice 2 | 完整的干冰雾模拟和渲染 demo | `WlVyRV` | xjorma | 476 | [doc](../deep-generated/shaders/WlVyRV-Dry_ice_2.md) | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 |
| molten bismuth | 自反馈的金属流体表面 shader | `WdVXWy` | flockaroo | 469 | [doc](../deep-generated/shaders/WdVXWy-molten_bismuth.md) | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 |

## Topic Counts

| Topic | Count | Page |
|---|---:|---|
| Shader 基础与坐标系统 | 663 | [open](topics/shader-fundamentals.md) |
| Raymarching / SDF | 781 | [open](topics/raymarching-sdf.md) |
| Procedural Noise / fBM | 558 | [open](topics/procedural-noise.md) |
| Fractal / Folding | 203 | [open](topics/fractal-folding.md) |
| Volumetric / Clouds / Atmosphere | 421 | [open](topics/volumetric-clouds.md) |
| Water / Terrain / Nature | 265 | [open](topics/water-terrain-nature.md) |
| Lighting / Materials | 777 | [open](topics/lighting-materials.md) |
| Path Tracing / Ray Tracing | 78 | [open](topics/path-tracing.md) |
| Postprocess / Image Filter | 442 | [open](topics/postprocessing.md) |
| Multi-pass / Feedback | 350 | [open](topics/multi-pass-feedback.md) |
| Simulation / Fluid State | 221 | [open](topics/simulation-fluid.md) |
| Patterns / Geometry / Tiling | 449 | [open](topics/patterns-geometry.md) |
| Space / Fire / Energy | 347 | [open](topics/space-energy.md) |
| Audio / Sound | 102 | [open](topics/audio-sound.md) |
| Interaction / Game / UI | 392 | [open](topics/interaction-game-ui.md) |
| Texture / Media Sampling | 492 | [open](topics/texture-media.md) |
| Optimization / Code Golf | 150 | [open](topics/optimization-code-golf.md) |
| Visual Composition / Style | 696 | [open](topics/visual-composition.md) |
