# Path Tracing / Ray Tracing

- Topic ID: `path-tracing`
- Indexed shaders: 81
- Query: `npm run knowledge:query -- --topic=path-tracing --limit=12`

## Learning Use

用于理解 Shadertoy 里如何在极小代码里模拟离线渲染管线。

## Scope

多次 bounce、Monte Carlo 采样、重要性采样、渐进累积和真实感渲染。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 |
| Cubescape | 音乐响应的圆角方块地景 shader | `Msl3Rr` | iq | 497 | [doc](../../deep-generated/shaders/Msl3Rr-Cubescape.md) | 一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动... |
| Let's self reflect | 多面体镜盒 shader | `XfyXRV` | mrange | 461 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) | 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 |
| Skyline | 程序化 SDF 城市生成器 | `XtsSWs` | otaviogood | 424 | [doc](../../deep-generated/shaders/XtsSWs-Skyline.md) | 一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Cloudy Terrain | 体积树林和云层的地形飞行场景 | `MdlGW7` | iq | 401 | [doc](../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) | 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 |
| Buoy | 浮标与程序海面的交互渲染器 | `XdsGDB` | TekF | 373 | [doc](../../deep-generated/shaders/XdsGDB-Buoy.md) | 一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。 |
| Frozen wasteland | 寒冷荒原 raymarch 场景 | `Xls3D2` | Dave_Hoskins | 365 | [doc](../../deep-generated/shaders/Xls3D2-Frozen_wasteland.md) | 一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | `WlKXzm` | otaviogood | 337 | [doc](../../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 |
| Inside the mandelbulb II | CC0 的玻璃 Mandelbulb 内外边界渲染 | `mtScRc` | mrange | 330 | [doc](../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) | 一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pas... |
| curtain and ball | 多 buffer 布料物理实验 | `MldXWX` | archee | 324 | [doc](../../deep-generated/shaders/MldXWX-curtain_and_ball.md) | 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 |
| Quake / Introduction | 在 Shadertoy 中重建 Quake 起始区的完整 We... | `lsKfWd` | adx | 314 | [doc](../../deep-generated/shaders/lsKfWd-Quake_Introduction.md) | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它没有传统贴图资源，而是在多个 buffer 中生成纹理、序列化地图、处理输入/碰撞、烘焙 lightmap、ray trace brush 几何、ray march 实体与粒子，最后用 Image... |
| Hybrid SDF-Voxel Traversal | 混合 SDF 与体素 DDA 的遍历实验 | `dtVSzw` | gelami | 297 | [doc](../../deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) | 一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。 |
| Red Crash - Procedural GFX | 程序化科幻坠毁场景 | `ssBGRG` | NuSan | 278 | [doc](../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 |
| Then and Before - PC4k by Altair | PC 4k intro 式的程序化废墟城市 shader | `3ddGzn` | KK | 275 | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | 一个 PC 4k intro 式的程序化废墟城市 shader。它用压缩的距离场函数生成灰阶城市、悬浮核心和破损细节，并把音乐/时间作为镜头推进的一部分；本地单帧偏暗，但源码和缩略图显示其目标是叙事型 demo 场景。 |
| Traced Tunnel | 粗糙反射方形隧道 shader | `tdjfDR` | Shane | 271 | [doc](../../deep-generated/shaders/tdjfDR-Traced_Tunnel.md) | 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 |
| Fractured Orb | 碎裂透明球体 shader | `ttycWW` | tdhooper | 268 | [doc](../../deep-generated/shaders/ttycWW-Fractured_Orb.md) | 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 |
| Screen Space Horizon GI | 基于屏幕空间 horizon integral 的多反弹 GI... | `dsGBzW` | Mathis | 268 | [doc](../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。 |
| Corridor Travel | 低采样路径追踪风格的赛博走廊 shader | `3sXyRN` | NuSan | 262 | [doc](../../deep-generated/shaders/3sXyRN-Corridor_Travel.md) | 一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。 |
| Radiance Cascades 3D | 把 Radiance Cascades 思路扩展到 3D 的实... | `X3XfRM` | Mathis | 255 | [doc](../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) | 一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 |
| Flux Core | CC0 的科幻能量核心 raymarch shader | `ltlSWf` | otaviogood | 243 | [doc](../../deep-generated/shaders/ltlSWf-Flux_Core.md) | 一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。 |
| Grid of Cylinders | 用 2D regular grid 作为加速结构的无限圆柱地形... | `4dSGW1` | iq | 241 | [doc](../../deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) | 一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。 |
| Path traced GI | 多 buffer path traced GI 实验 | `Wt3XRX` | loicvdb | 237 | [doc](../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。 |
| Turn n' Burn | 多 pass 飞行演示 shader | `MlscWX` | ingagard | 236 | [doc](../../deep-generated/shaders/MlscWX-Turn_n_Burn.md) | 一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。 |
| DVD Bounce | 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | `wtcSzN` | tdhooper | 235 | [doc](../../deep-generated/shaders/wtcSzN-DVD_Bounce.md) | 一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。 |
| Origami [318] | 318 字符级别的软阴影纸片 shader | `ctGyWK` | Xor | 235 | [doc](../../deep-generated/shaders/ctGyWK-Origami_318_.md) | 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。 |
| Bidirectional Laser Tracer | 带相机控制的双向激光路径追踪 shader | `7tjSDh` | michael0884 | 231 | [doc](../../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 |
| in my crawl space | 4k intro 移植的灰度通道 raymarch shader | `ttlXRf` | Virgill | 231 | [doc](../../deep-generated/shaders/ttlXRf-in_my_crawl_space.md) | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 |
| Noise - value - 3D | MIT 许可的 3D value noise 教程 shader | `4sfGzS` | iq | 227 | [doc](../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。 |
| Star Nursery | 基于 IQ Clouds 的星云育星区 shader | `XsfGzH` | Dave_Hoskins | 224 | [doc](../../deep-generated/shaders/XsfGzH-Star_Nursery.md) | 一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。 |
| Basic Montecarlo | 渐进式 Monte Carlo/path tracing 教学... | `MsdGzl` | iq | 218 | [doc](../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) | 一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。 |
| Image Based PBR Material | Shadertoy 版 image based PBR 材质实验 | `ld3SRr` | Bers | 218 | [doc](../../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属... |
| Ray Tracing - Primitives | ray-primitive intersection 函数库加... | `tl23Rm` | reinder | 218 | [doc](../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。 |
| 20210930_CLUB-CAVE-09 | 现场 live-coded 的反馈路径追踪洞穴 | `ss3SD8` | 0b5vr | 212 | [doc](../../deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) | 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。 |
| Cook-Torrance | Cook-Torrance 材质教学 ray tracer | `XsXXDB` | xbe | 208 | [doc](../../deep-generated/shaders/XsXXDB-Cook-Torrance.md) | 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 |
| Surfer Boy | 为固定镜头精心建模的多 pass SDF 卡通人物场景 | `ldd3DX` | iq | 205 | [doc](../../deep-generated/shaders/ldd3DX-Surfer_Boy.md) | 一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。 |
| Filtering procedurals | 程序纹理抗锯齿教学 shader | `MdjGR1` | iq | 199 | [doc](../../deep-generated/shaders/MdjGR1-Filtering_procedurals.md) | 一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。 |
| Reprojection II | cubemap 重投影实验 | `Msf3z4` | P_Malin | 195 | [doc](../../deep-generated/shaders/Msf3z4-Reprojection_II.md) | 一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。 |
| Marble Marcher: SE | 把 Marble Marcher 移植到 Shadertoy... | `3lKyDR` | michael0884 | 195 | [doc](../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 |
| Ethereal | 短代码的体积分形渲染 | `ltB3DG` | Kali | 192 | [doc](../../deep-generated/shaders/ltB3DG-Ethereal.md) | 一个短代码的体积分形渲染。它用 kaliset 迭代生成密度，把许多球形切片沿视线累积，并通过时间/鼠标旋转获得柔和漂浮的星云质感。 |
| [4k] Sync Cord - Revision 2020 | 音乐同步的 4k intro 风格 buffered rayt... | `Ws2cDD` | NuSan | 189 | [doc](../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) | 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 |
| LEGO Denoising | 大型 LEGO 场景 denoising pipeline | `msG3zG` | Mathis | 188 | [doc](../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) | 一个大型 LEGO 场景 denoising pipeline。它用 SDF volume 表达积木几何，主 buffer 生成 noisy path tracing/GI/反射/阴影数据，再通过 SVGF 和专门的反射、软阴影滤波 pass 逐步清理，最终做 ACES 输出；当前本地预览未成... |
| More spheres | 简单但完整的彩球 path tracer | `lsX3DH` | reinder | 187 | [doc](../../deep-generated/shaders/lsX3DH-More_spheres.md) | 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。 |
| Radiance Cascades | 把 Radiance Cascades 论文思路塞进 Shad... | `mtlBzX` | fad | 184 | [doc](../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) | 一个把 Radiance Cascades 论文思路塞进 Shadertoy 的交互式 2D GI demo。它用 buffer 存储用户绘制的 SDF/发光信息，用 cubemap 当作 cascade 数据纹理，在多个 cascade 层之间传播方向辐射，最后把 cascade 0 的 f... |
| Light Propagation Volume | Shadertoy 版 32^3 Light Propagat... | `XdtSRn` | paniq | 184 | [doc](../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为遮蔽和反照率，再逐帧在体素邻居之间传播球谐表示的光通量，最终 raymarch 场景时从 LPV 中采样间接光。 |
| GLSL smallpt | GLSL 版 smallpt path tracer | `4sfGDB` | Zavie | 184 | [doc](../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md) | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 |
| Shiny sphere lights | 解析几何灯光 demo | `ltjGDd` | shaderology | 184 | [doc](../../deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) | 一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。 |
| Photoreal Clouds | 用随机路径追踪思路渲染云体多次散射的 shader | `tlcSzs` | TekF | 181 | [doc](../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。 |
| Waterfall - Procedural GFX | 用 SDF 和渐进采样重现 Escher《Waterfall》... | `ts2cWD` | NuSan | 180 | [doc](../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intr... |
