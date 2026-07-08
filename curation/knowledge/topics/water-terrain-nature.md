# Water / Terrain / Nature

- Topic ID: `water-terrain-nature`
- Indexed shaders: 263
- Query: `npm run knowledge:query -- --topic=water-terrain-nature --limit=12`

## Learning Use

按视觉对象学习 shader，把噪声、法线、反射和雾效组合成完整自然场景。

## Scope

海面、水体、地形、山脉、森林、草地和自然景观构图。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Seascape | 完全程序生成的海面 shader | `Ms2SD1` | TDM | 2218 | [doc](../../deep-generated/shaders/Ms2SD1-Seascape.md) | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 |
| Clouds | 基于 fbm 密度场的体积云 raymarcher | `XslGRr` | iq | 1613 | [doc](../../deep-generated/shaders/XslGRr-Clouds.md) | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 |
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模... |
| Fractal Land | 卡通化分形飞行场景 | `XsBXWt` | Kali | 1067 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) | 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 |
| Snail | 高度完整的程序化微距自然场景 | `ld3Gz2` | iq | 798 | [doc](../../deep-generated/shaders/ld3Gz2-Snail.md) | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 |
| Playing marble | 玻璃弹珠/大理石球 shader | `MtX3Ws` | guil | 794 | [doc](../../deep-generated/shaders/MtX3Ws-Playing_marble.md) | 一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。 |
| Elevated | 程序化山地飞行场景 | `MdX3Rr` | iq | 787 | [doc](../../deep-generated/shaders/MdX3Rr-Elevated.md) | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 |
| Tribute - Journey! | Journey 风格的程序化沙漠场景 | `ldlcRf` | Shakemayster | 773 | [doc](../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) | 一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。 |
| Voxel Edges | 体素边缘检测 shader | `4dfGzs` | iq | 772 | [doc](../../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 |
| Auroras | 全程序极光 shader | `XtGGRt` | nimitz | 723 | [doc](../../deep-generated/shaders/XtGGRt-Auroras.md) | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressu... |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | `fstyD4` | bitless | 594 | [doc](../../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| VolumetricIntegration | 参与介质体积积分教学 shader | `XlBSRz` | SebH | 564 | [doc](../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴... |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| Music - Pirates | 以程序音乐为核心的 shader | `ldXXDj` | iq | 558 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 |
| [SIG15] Mario World 1-1 | 完整的单 shader NES Mario 1-1 复刻 | `XtlSD7` | knarkowicz | 536 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Tileable Water Caustic | 极简可平铺水下焦散 shader | `MdlXz8` | Dave_Hoskins | 505 | [doc](../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
| [2TC 15] Mystery Mountains | 极限压缩的程序化山脉 shader | `llsGW7` | Dave_Hoskins | 458 | [doc](../../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) | 一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。 |
| Liquid Toy | 这是一个“假流体高度场”范例 | `fljBWc` | leon | 449 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习... |
| Himalayas | 雪山与实时体积云综合场景 | `MdGfzh` | reinder | 433 | [doc](../../deep-generated/shaders/MdGfzh-Himalayas.md) | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 |
| Enscape Cube | 海面体积云与漂浮立方体的综合渲染器 | `4dSBDt` | ThomasSchander | 432 | [doc](../../deep-generated/shaders/4dSBDt-Enscape_Cube.md) | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外... |
| CineShader Lava | 简洁的 CineShader raymarch 模板 | `3sySRK` | edankwan | 430 | [doc](../../deep-generated/shaders/3sySRK-CineShader_Lava.md) | 一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Cloudy Terrain | 体积树林和云层的地形飞行场景 | `MdlGW7` | iq | 401 | [doc](../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) | 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 |
| Where the River Goes | 河流地形与水流渲染器 | `Xl2XRW` | P_Malin | 399 | [doc](../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) | 一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。 |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通... |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。 在学习地图里，它... |
| Buoy | 浮标与程序海面的交互渲染器 | `XdsGDB` | TekF | 373 | [doc](../../deep-generated/shaders/XdsGDB-Buoy.md) | 一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。 |
| Generators | 抽象科幻发生器场景 | `Xtf3Rn` | Kali | 373 | [doc](../../deep-generated/shaders/Xtf3Rn-Generators.md) | 一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。 |
| Frozen wasteland | 寒冷荒原 raymarch 场景 | `Xls3D2` | Dave_Hoskins | 365 | [doc](../../deep-generated/shaders/Xls3D2-Frozen_wasteland.md) | 一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。 |
| Triangle Grid Contouring | 三角网格等值线绘制实验 | `WtfGDX` | Shane | 362 | [doc](../../deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md) | 一个三角网格等值线绘制实验。它在 simplex 三角格上采样噪声函数，用 marching-triangles 方式按 isovalue 插值轮廓线，再给每个区域填充地形色、三角纹理、黑色边界和白色控制点，形成地图式等高线图案。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Warping - procedural 1 | 经典二维域扭曲纹理 | `4s23zz` | iq | 355 | [doc](../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 |
| English Lane | 无限英式乡间小路场景系统 | `fsXXzX` | blackjero | 353 | [doc](../../deep-generated/shaders/fsXXzX-English_Lane.md) | 一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。 |
| Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | `WlKXzm` | otaviogood | 337 | [doc](../../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 |
| Trailing the Twinkling Tunnel .. | 极简 gyroid 隧道 audiovis shader | `WfcGWj` | mrange | 335 | [doc](../../deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) | 一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。 |
| Oceanic | 早期 Shadertoy 程序海洋场景 | `4sXGRM` | frankenburgh | 324 | [doc](../../deep-generated/shaders/4sXGRM-Oceanic.md) | 一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。 |
| curtain and ball | 多 buffer 布料物理实验 | `MldXWX` | archee | 324 | [doc](../../deep-generated/shaders/MldXWX-curtain_and_ball.md) | 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 |
| Voxel game Evolution | 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例 | `wsByWV` | kastorp | 323 | [doc](../../deep-generated/shaders/wsByWV-Voxel_game_Evolution.md) | 这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment... |
