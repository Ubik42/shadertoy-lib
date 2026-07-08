# Raymarching / SDF

- Topic ID: `raymarching-sdf`
- Indexed shaders: 775
- Query: `npm run knowledge:query -- --topic=raymarching-sdf --limit=12`

## Learning Use

学习程序几何的核心路径，适合从 primitive、map、normal、lighting 四件套开始拆解。

## Scope

距离场建模、sphere tracing、normal 估计、布尔组合和 raymarch 主循环。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Seascape | 完全程序生成的海面 shader | `Ms2SD1` | TDM | 2218 | [doc](../../deep-generated/shaders/Ms2SD1-Seascape.md) | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 |
| Raymarching - Primitives | SDF/raymarching 基元图鉴 | `Xds3zN` | iq | 1671 | [doc](../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 |
| Clouds | 基于 fbm 密度场的体积云 raymarcher | `XslGRr` | iq | 1613 | [doc](../../deep-generated/shaders/XslGRr-Clouds.md) | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 |
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 |
| Star Nest | 体积化的 kaliset 分形星云 shader | `XlfGRj` | Kali | 1172 | [doc](../../deep-generated/shaders/XlfGRj-Star_Nest.md) | 一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。 |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模... |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| Fractal Land | 卡通化分形飞行场景 | `XsBXWt` | Kali | 1067 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) | 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| Happy Jumping | 用 SDF 搭出的软体卡通角色动画 | `3lsSzf` | iq | 911 | [doc](../../deep-generated/shaders/3lsSzf-Happy_Jumping.md) | 一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。 |
| Flame | 简洁的距离场火焰 shader | `MdX3zr` | XT95 | 868 | [doc](../../deep-generated/shaders/MdX3zr-Flame.md) | 一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。 |
| Snail | 高度完整的程序化微距自然场景 | `ld3Gz2` | iq | 798 | [doc](../../deep-generated/shaders/ld3Gz2-Snail.md) | 一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。 |
| Playing marble | 玻璃弹珠/大理石球 shader | `MtX3Ws` | guil | 794 | [doc](../../deep-generated/shaders/MtX3Ws-Playing_marble.md) | 一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。 |
| Elevated | 程序化山地飞行场景 | `MdX3Rr` | iq | 787 | [doc](../../deep-generated/shaders/MdX3Rr-Elevated.md) | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 |
| Tribute - Journey! | Journey 风格的程序化沙漠场景 | `ldlcRf` | Shakemayster | 773 | [doc](../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) | 一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。 |
| Voxel Edges | 体素边缘检测 shader | `4dfGzs` | iq | 772 | [doc](../../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 |
| Plasma Globe | 程序化等离子球 shader | `XsjXRm` | nimitz | 765 | [doc](../../deep-generated/shaders/XsjXRm-Plasma_Globe.md) | 一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。 |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学... |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| fractal pyramid | 短小的分形 raymarch shader | `tsXBzS` | bradjamesgrant | 668 | [doc](../../deep-generated/shaders/tsXBzS-fractal_pyramid.md) | 一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 |
| GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | `Md23DV` | vug | 622 | [doc](../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、... |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Perspex Web Lattice | 二阶 Voronoi 高度场晶格 shader | `Mld3Rn` | Shane | 602 | [doc](../../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) | 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map ray... |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Volumetric explosion | 球形体积爆炸 shader | `lsySzd` | Duke | 569 | [doc](../../deep-generated/shaders/lsySzd-Volumetric_explosion.md) | 一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。 |
| VolumetricIntegration | 参与介质体积积分教学 shader | `XlBSRz` | SebH | 564 | [doc](../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴... |
| 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | `cs2GWD` | 0b5vr | 559 | [doc](../../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) | 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。 |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../../deep-generated/shaders/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Hell | 体积地狱/火焰云 shader | `MdfGRX` | iq | 501 | [doc](../../deep-generated/shaders/MdfGRX-Hell.md) | 一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。 |
| Cubescape | 音乐响应的圆角方块地景 shader | `Msl3Rr` | iq | 497 | [doc](../../deep-generated/shaders/Msl3Rr-Cubescape.md) | 一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动... |
| Gargantua With HDR Bloom | 四 pass 的 Gargantua 黑洞复刻 shader | `lstSRS` | sonicether | 489 | [doc](../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass... |
| Main Sequence Star | 音乐响应的程序化恒星 | `4dXGR4` | flight404 | 482 | [doc](../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。 |
| Ether | 极简体积距离场练习 | `MsjSW3` | nimitz | 481 | [doc](../../deep-generated/shaders/MsjSW3-Ether.md) | 一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。 |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Geodesic tiling | 基于二十面体折叠的球面测地线铺砖 shader | `llVXRd` | tdhooper | 481 | [doc](../../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | 一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。 |
| Taste of Noise 7 | 有机噪声形态实验 | `NddSWs` | leon | 474 | [doc](../../deep-generated/shaders/NddSWs-Taste_of_Noise_7.md) | 一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。 |
| Noise animation - Electric | 二维电场噪声动画 | `ldlXRS` | nimitz | 466 | [doc](../../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) | 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 |
| Let's self reflect | 多面体镜盒 shader | `XfyXRV` | mrange | 461 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) | 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 |
| Bricks Game | 完整的 Shadertoy 打砖块游戏 | `MddGzf` | iq | 460 | [doc](../../deep-generated/shaders/MddGzf-Bricks_Game.md) | 一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体... |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
