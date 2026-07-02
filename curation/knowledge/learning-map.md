# Shader Learning Map

这份学习地图由 `npm run knowledge:build` 从深读文档自动生成。它按学习顺序组织主题，方便人类从基础概念逐步走到复杂系统。

## Overview

- Indexed shaders: 663
- Topic pages: 18
- Source documents: `curation/deep-generated/shaders/`
- AI index: `curation/knowledge/generated/shader-index.jsonl`

## 1. 读懂基础 shader：坐标、颜色、噪声

先掌握 fragCoord 到 UV 的转换、时间驱动、调色和最常见的噪声/fBM。

Topics: `shader-fundamentals`, `procedural-noise`, `postprocessing`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass... |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用多层 hash 驱动的水滴场模拟静态小水珠、滑落大水滴和拖尾，再用这些水滴产生的法线扰动去折射模糊背景纹理。视觉重点是玻璃上的雨滴、雾化背景和悲伤音乐氛围；技术重点是 2D 程序水滴、折射采样和后处理。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合... |
| Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | `fstyD4` | bitless | 594 | [doc](../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| Meta CRT | 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | `4dlyWX` | P_Malin | 400 | [doc](../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shadertoy 里的工程样本。它先模拟文本屏幕和 BASIC 状态，再把屏幕贴到三维 CRT 电视上，通过 scanline、RGB 子像素、干扰噪声、景深、运动模糊和 TAA 表现真实老式显示器质感。 |
| Magnetismic | 扭曲磁场感的体积云 shader | `XlB3zV` | nimitz | 359 | [doc](../deep-generated/shaders/XlB3zV-Magnetismic.md) | 一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Noise Contour | 多 pass 非真实感轮廓渲染 | `MscSzf` | candycat | 348 | [doc](../deep-generated/shaders/MscSzf-Noise_Contour.md) | 一个多 pass 非真实感轮廓渲染。它先 raymarch SDF 场景并输出法线、深度和漫反射，再用法线/深度差做边缘检测，最后通过噪声和三角波扰动采样轮廓，生成卡通铅笔线和块面阴影。 |
| Quake / Introduction | 在 Shadertoy 中重建 Quake 起始区的完整 We... | `lsKfWd` | adx | 314 | [doc](../deep-generated/shaders/lsKfWd-Quake_Introduction.md) | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它没有传统贴图资源，而是在多个 buffer 中生成纹理、序列化地图、处理输入/碰撞、烘焙 lightmap、ray trace brush 几何、ray m... |
| Red Crash - Procedural GFX | 程序化科幻坠毁场景 | `ssBGRG` | NuSan | 278 | [doc](../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 |
| Dusty nebula 4 | 体积星云 shader | `MsVXWW` | Duke | 265 | [doc](../deep-generated/shaders/MsVXWW-Dusty_nebula_4.md) | 一个体积星云 shader。它用多层 spiral noise 和 ridged noise 生成尘埃丝状密度场，在球形体积内沿射线积分发光和吸收，并用橙红色调、中心高亮、黑色裂隙和星空背景模拟天文照片里的 dusty nebula。 |

## 2. 进入程序几何：Raymarching 与 SDF

围绕 map、march loop、normal、lighting 拆解距离场作品。

Topics: `raymarching-sdf`, `patterns-geometry`, `lighting-materials`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体... |
| GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | `Md23DV` | vug | 622 | [doc](../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、sp... |
| Perspex Web Lattice | 二阶 Voronoi 高度场晶格 shader | `Mld3Rn` | Shane | 602 | [doc](../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) | 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi... |
| 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | `cs2GWD` | 0b5vr | 559 | [doc](../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) | 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF... |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../deep-generated/shaders/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow rayma... |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Cubescape | 音乐响应的圆角方块地景 shader | `Msl3Rr` | iq | 497 | [doc](../deep-generated/shaders/Msl3Rr-Cubescape.md) | 一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA... |
| Geodesic tiling | 基于二十面体折叠的球面测地线铺砖 shader | `llVXRd` | tdhooper | 481 | [doc](../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | 一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。 |

## 3. 自然场景：水、地形、云和大气

把噪声、法线、反射、雾和体积积分组合成完整自然画面。

Topics: `water-terrain-nature`, `volumetric-clouds`, `space-energy`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Auroras | 全程序极光 shader | `XtGGRt` | nimitz | 723 | [doc](../deep-generated/shaders/XtGGRt-Auroras.md) | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
| Himalayas | 雪山与实时体积云综合场景 | `MdGfzh` | reinder | 433 | [doc](../deep-generated/shaders/MdGfzh-Himalayas.md) | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Tree in the wind | 全程序的风中树场景 | `tdjyzz` | Maurogik | 378 | [doc](../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中树场景。它不使用外部模型，而是在距离场中构造树干、枝条、枫叶树冠、飘落叶片和地面，再用阴影 pass、主场景 pass、TAA 和后处理表现一棵随风摆动、昼夜变化中的树。 |
| Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | `WlKXzm` | otaviogood | 337 | [doc](../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 |
| Tiny Planet Clouds | 球面地形与体积云结合的 tiny planet shader | `ldyXRw` | valentingalea | 296 | [doc](../deep-generated/shaders/ldyXRw-Tiny_Planet_Clouds.md) | 一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。 |
| Sun surface | 太阳表面体积 raymarch shader | `XlSSzK` | Duke | 282 | [doc](../deep-generated/shaders/XlSSzK-Sun_surface.md) | 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 |

## 4. 真实感与风格化：材质、路径追踪、后处理

学习画面可信度和完成度来自哪里，包括 Fresnel、AO、bloom、tonemap 和多次 bounce。

Topics: `lighting-materials`, `path-tracing`, `postprocessing`, `texture-media`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Quake / Introduction | 在 Shadertoy 中重建 Quake 起始区的完整 We... | `lsKfWd` | adx | 314 | [doc](../deep-generated/shaders/lsKfWd-Quake_Introduction.md) | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它没有传统贴图资源，而是在多个 buffer 中生成纹理、序列化地图、处理输入/碰撞、烘焙 lightmap、ray trace brush 几何、ray m... |
| Red Crash - Procedural GFX | 程序化科幻坠毁场景 | `ssBGRG` | NuSan | 278 | [doc](../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 |
| Traced Tunnel | 粗糙反射方形隧道 shader | `tdjfDR` | Shane | 271 | [doc](../deep-generated/shaders/tdjfDR-Traced_Tunnel.md) | 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 |
| Fractured Orb | 碎裂透明球体 shader | `ttycWW` | tdhooper | 268 | [doc](../deep-generated/shaders/ttycWW-Fractured_Orb.md) | 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 |
| Screen Space Horizon GI | 基于屏幕空间 horizon integral 的多反弹 GI... | `dsGBzW` | Mathis | 268 | [doc](../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。 |
| Path traced GI | 多 buffer path traced GI 实验 | `Wt3XRX` | loicvdb | 237 | [doc](../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。 |
| Bidirectional Laser Tracer | 带相机控制的双向激光路径追踪 shader | `7tjSDh` | michael0884 | 231 | [doc](../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 |
| in my crawl space | 4k intro 移植的灰度通道 raymarch shader | `ttlXRf` | Virgill | 231 | [doc](../deep-generated/shaders/ttlXRf-in_my_crawl_space.md) | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 |
| Image Based PBR Material | Shadertoy 版 image based PBR 材质实验 | `ld3SRr` | Bers | 218 | [doc](../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 impor... |
| Surfer Boy | 为固定镜头精心建模的多 pass SDF 卡通人物场景 | `ldd3DX` | iq | 205 | [doc](../deep-generated/shaders/ldd3DX-Surfer_Boy.md) | 一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。 |

## 5. 状态系统：多 pass、反馈、模拟和音频

理解 shader 从单帧函数升级为有状态系统后的组织方式。

Topics: `multi-pass-feedback`, `simulation-fluid`, `audio-sound`, `interaction-game-ui`

| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |
|---|---|---|---|---:|---|---|
| Meta CRT | 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | `4dlyWX` | P_Malin | 400 | [doc](../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shadertoy 里的工程样本。它先模拟文本屏幕和 BASIC 状态，再把屏幕贴到三维 CRT 电视上，通过 scanline、RGB 子像素、干扰噪声、景深、运动模糊和 TAA 表现真实老式显示器质感。 |
| Outrun The Rain | 雨中 synthwave 驾驶场景 | `ltccRl` | irwatts | 220 | [doc](../deep-generated/shaders/ltccRl-Outrun_The_Rain.md) | 一个雨中 synthwave 驾驶场景。Buffer A 用少量 texel 维护 64 个风吹雨滴和屏幕水痕反馈，Image pass 渲染霓虹网格地面与条纹太阳，再用水痕法线折射画面，得到挡风玻璃上雨线拖曳的效果。 |
| Candy Crush | 把完整消除游戏塞进 Shadertoy 多 pass 的例子 | `XdtSDH` | ciberxtrem | 166 | [doc](../deep-generated/shaders/XdtSDH-Candy_Crush.md) | 一个把完整消除游戏塞进 Shadertoy 多 pass 的例子。它展示了如何用 buffer 像素当内存，保存棋盘状态、鼠标输入、动画和匹配检测，再由 Image pass 画出游戏界面。 |
| Fractal Explorer Multi-res. | 可交互的 Mandalay 分形浏览器 | `MdV3Wz` | Dave_Hoskins | 165 | [doc](../deep-generated/shaders/MdV3Wz-Fractal_Explorer_Multi-res.md) | 一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。 |
| Anisotropic surface reconstruct | SPH 粒子各向异性液体重建 shader | `csdfD2` | michael0884 | 151 | [doc](../deep-generated/shaders/csdfD2-Anisotropic_surface_reconstruct.md) | SPH 粒子各向异性液体重建 shader。它用多 buffer 保存粒子、密度、力和协方差，把每个粒子重建成沿局部协方差拉伸的椭球，再通过密度法线、折射、吸收和 cubemap 反射得到透明液体表面。 |
| Moana Water Shader | 可交互的体积水体 shader | `wlsyzH` | suyoku | 150 | [doc](../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) | Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。 |
| Castaway | 海滩与浅海完整场景 shader | `wt3XDj` | P_Malin | 150 | [doc](../deep-generated/shaders/wt3XDj-Castaway.md) | Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。 |
| Multiscale MIP Fluid | 实验性多尺度流体模拟 shader | `tsKXR3` | cornusammonis | 698 | [doc](../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 一个实验性多尺度流体模拟 shader。它用 mipmap 金字塔近似不同空间尺度上的湍流、curl、vorticity confinement 和 Poisson 压力修正，再把结果反馈到主速度场中进行 advection。最终图像把压力场当作可着色的... |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| spilled | 快速反馈式流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../deep-generated/shaders/MsGSRd-spilled.md) | 一个快速反馈式流体 shader。它不求解完整 Navier-Stokes，而是通过多尺度局部旋度估计和随机采样做自旋转 advection，产生类似墨水/液体泼洒的湍流纹理；最终 Image pass 把标量场梯度当作法线做凹凸着色。适合研究轻量 CF... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、sp... |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |

## Topic Counts

| Topic | Count | Page |
|---|---:|---|
| Shader 基础与坐标系统 | 346 | [open](topics/shader-fundamentals.md) |
| Raymarching / SDF | 470 | [open](topics/raymarching-sdf.md) |
| Procedural Noise / fBM | 323 | [open](topics/procedural-noise.md) |
| Fractal / Folding | 114 | [open](topics/fractal-folding.md) |
| Volumetric / Clouds / Atmosphere | 255 | [open](topics/volumetric-clouds.md) |
| Water / Terrain / Nature | 151 | [open](topics/water-terrain-nature.md) |
| Lighting / Materials | 449 | [open](topics/lighting-materials.md) |
| Path Tracing / Ray Tracing | 55 | [open](topics/path-tracing.md) |
| Postprocess / Image Filter | 234 | [open](topics/postprocessing.md) |
| Multi-pass / Feedback | 197 | [open](topics/multi-pass-feedback.md) |
| Simulation / Fluid State | 128 | [open](topics/simulation-fluid.md) |
| Patterns / Geometry / Tiling | 251 | [open](topics/patterns-geometry.md) |
| Space / Fire / Energy | 218 | [open](topics/space-energy.md) |
| Audio / Sound | 135 | [open](topics/audio-sound.md) |
| Interaction / Game / UI | 220 | [open](topics/interaction-game-ui.md) |
| Texture / Media Sampling | 470 | [open](topics/texture-media.md) |
| Optimization / Code Golf | 80 | [open](topics/optimization-code-golf.md) |
| Visual Composition / Style | 412 | [open](topics/visual-composition.md) |
