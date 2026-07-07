# Path Tracing / Ray Tracing

- Topic ID: `path-tracing`
- Indexed shaders: 101
- Query: `npm run knowledge:query -- --topic=path-tracing --limit=12`

## Learning Use

用于理解 Shadertoy 里如何在极小代码里模拟离线渲染管线。

## Scope

多次 bounce、Monte Carlo 采样、重要性采样、渐进累积和真实感渲染。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Let's self reflect | 多面体镜盒 shader | `XfyXRV` | mrange | 461 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) | 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| Inside the mandelbulb II | CC0 的玻璃 Mandelbulb 内外边界渲染 | `mtScRc` | mrange | 330 | [doc](../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) | 一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pas... |
| Red Crash - Procedural GFX | 程序化科幻坠毁场景 | `ssBGRG` | NuSan | 278 | [doc](../../deep-generated/shaders/ssBGRG-Red_Crash_-_Procedural_GFX.md) | 一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。 |
| Then and Before - PC4k by Altair | PC 4k intro 式的灰阶多场景 madtracing... | `3ddGzn` | KK | 275 | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | 一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marchi... |
| Traced Tunnel | 粗糙反射方形隧道 shader | `tdjfDR` | Shane | 271 | [doc](../../deep-generated/shaders/tdjfDR-Traced_Tunnel.md) | 一个粗糙反射方形隧道 shader。它用四个平面构成无限方管，给墙面做方形极坐标纹理和发光格子，再用多次反射 bounce、随机散射、运动模糊和景深制造出类似 path tracing 的玻璃砖隧道。 |
| Fractured Orb | 碎裂透明球体 shader | `ttycWW` | tdhooper | 268 | [doc](../../deep-generated/shaders/ttycWW-Fractured_Orb.md) | 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 |
| Screen Space Horizon GI | 基于屏幕空间 horizon integral 的多反弹 GI... | `dsGBzW` | Mathis | 268 | [doc](../../deep-generated/shaders/dsGBzW-Screen_Space_Horizon_GI.md) | 一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何... |
| Corridor Travel | 低采样路径追踪风格的赛博走廊 shader | `3sXyRN` | NuSan | 262 | [doc](../../deep-generated/shaders/3sXyRN-Corridor_Travel.md) | 一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。 |
| Radiance Cascades 3D | 把 Radiance Cascades 思路扩展到 3D 的实... | `X3XfRM` | Mathis | 255 | [doc](../../deep-generated/shaders/X3XfRM-Radiance_Cascades_3D.md) | 一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。 |
| Grid of Cylinders | 用 2D regular grid 作为加速结构的无限圆柱地形... | `4dSGW1` | iq | 241 | [doc](../../deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) | 一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。 |
| Path traced GI | 多 buffer path traced GI 实验 | `Wt3XRX` | loicvdb | 237 | [doc](../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与... |
| DVD Bounce | 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | `wtcSzN` | tdhooper | 235 | [doc](../../deep-generated/shaders/wtcSzN-DVD_Bounce.md) | 一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。 |
| Origami [318] | 318 字符级别的软阴影纸片 shader | `ctGyWK` | Xor | 235 | [doc](../../deep-generated/shaders/ctGyWK-Origami_318_.md) | 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。 |
| Bidirectional Laser Tracer | 带相机控制的双向激光路径追踪 shader | `7tjSDh` | michael0884 | 231 | [doc](../../deep-generated/shaders/7tjSDh-Bidirectional_Laser_Tracer.md) | 一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。 |
| in my crawl space | 4k intro 移植的灰度通道 raymarch shader | `ttlXRf` | Virgill | 231 | [doc](../../deep-generated/shaders/ttlXRf-in_my_crawl_space.md) | 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 |
| Basic Montecarlo | 渐进式 Monte Carlo/path tracing 教学... | `MsdGzl` | iq | 218 | [doc](../../deep-generated/shaders/MsdGzl-Basic_Montecarlo.md) | 一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。 |
| Image Based PBR Material | Shadertoy 版 image based PBR 材质实验 | `ld3SRr` | Bers | 218 | [doc](../../deep-generated/shaders/ld3SRr-Image_Based_PBR_Material.md) | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属... |
| Ray Tracing - Primitives | ray-primitive intersection 函数库加... | `tl23Rm` | reinder | 218 | [doc](../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。 |
| 20210930_CLUB-CAVE-09 | 现场 live-coded 的反馈路径追踪洞穴 | `ss3SD8` | 0b5vr | 212 | [doc](../../deep-generated/shaders/ss3SD8-20210930_CLUB-CAVE-09.md) | 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。 |
| Cook-Torrance | Cook-Torrance 材质教学 ray tracer | `XsXXDB` | xbe | 208 | [doc](../../deep-generated/shaders/XsXXDB-Cook-Torrance.md) | 一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。 |
| Surfer Boy | 为固定镜头精心建模的多 pass SDF 卡通人物场景 | `ldd3DX` | iq | 205 | [doc](../../deep-generated/shaders/ldd3DX-Surfer_Boy.md) | 一个为固定镜头精心建模的多 pass SDF 卡通人物场景。背景、模糊、人物主体、手和冲浪板被拆成多个 pass 以降低编译与渲染压力，材质上用皮肤/板/指甲的定制 SDF、软阴影、AO 和暖冷补光做出动画电影式海滩肖像。 |
| Marble Marcher: SE | 把 Marble Marcher 移植到 Shadertoy... | `3lKyDR` | michael0884 | 195 | [doc](../../deep-generated/shaders/3lKyDR-Marble_Marcher_SE.md) | 一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。 |
| [4k] Sync Cord - Revision 2020 | 音乐同步的 4k intro 风格 buffered rayt... | `Ws2cDD` | NuSan | 189 | [doc](../../deep-generated/shaders/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) | 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 |
| LEGO Denoising | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | `msG3zG` | Mathis | 188 | [doc](../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计... |
| More spheres | 简单但完整的彩球 path tracer | `lsX3DH` | reinder | 187 | [doc](../../deep-generated/shaders/lsX3DH-More_spheres.md) | 一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。 |
| Radiance Cascades | 这是一个把 Radiance Cascades 论文思路压进... | `mtlBzX` | fad | 184 | [doc](../../deep-generated/shaders/mtlBzX-Radiance_Cascades.md) | 这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interv... |
| Light Propagation Volume | Shadertoy 版 32^3 Light Propagat... | `XdtSRn` | paniq | 184 | [doc](../../deep-generated/shaders/XdtSRn-Light_Propagation_Volume.md) | 一个 Shadertoy 版 32^3 Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样... |
| GLSL smallpt | GLSL 版 smallpt path tracer | `4sfGDB` | Zavie | 184 | [doc](../../deep-generated/shaders/4sfGDB-GLSL_smallpt.md) | 一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。 |
| Shiny sphere lights | 解析几何灯光 demo | `ltjGDd` | shaderology | 184 | [doc](../../deep-generated/shaders/ltjGDd-Shiny_sphere_lights.md) | 一个解析几何灯光 demo。它用 27 个球构成阵列，每秒选一个球作为发光球，结合解析相交、面积阴影、环境遮蔽和一次反射，展示球面光源在简单几何场景中的柔和阴影与高光。 |
| Photoreal Clouds | 用随机路径追踪思路渲染云体多次散射的 shader | `tlcSzs` | TekF | 181 | [doc](../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。 |
| Waterfall - Procedural GFX | 用 SDF 和渐进采样重现 Escher《Waterfall》... | `ts2cWD` | NuSan | 180 | [doc](../../deep-generated/shaders/ts2cWD-Waterfall_-_Procedural_GFX.md) | 一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intr... |
| Shuffle box | 透明盒体色散实验 | `7t3SW8` | tdhooper | 178 | [doc](../../deep-generated/shaders/7t3SW8-Shuffle_box.md) | 一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。 |
| stochastic path tracer v1 | 教学型随机路径追踪器 | `4ddcRn` | otaviogood | 174 | [doc](../../deep-generated/shaders/4ddcRn-stochastic_path_tracer_v1.md) | 一个教学型随机路径追踪器。它把解析球体和 SDF 水面放在同一场景里，支持反射、折射、滤色、简单体散射和环境贴图，并通过 Buffer A progressive accumulation 降噪。 |
| Path Tracer MIS (progressive) | 本地截图是黑屏，只显示画布边框和 preview overlay | `MsXfz4` | koiava | 174 | [doc](../../deep-generated/shaders/MsXfz4-Path_Tracer_MIS_progressive_.md) | 一个 progressive MIS path tracer。它在 Buffer A 中维护相机状态和累积颜色，使用 sphere/plane/cylinder/AABB 场景、纹理材质、GGX BRDF、球光采样和 BSDF 采样的 MIS 组合来计算直接光与多次反弹。 |
| a study of glass | 多阶段玻璃折射研究 shader | `lttBzN` | mrange | 170 | [doc](../../deep-generated/shaders/lttBzN-a_study_of_glass.md) | 一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。 |
| Refraction + post proc | 实时 SDF 折射和后处理示例 | `flGyDd` | mrange | 166 | [doc](../../deep-generated/shaders/flGyDd-Refraction_post_proc.md) | 一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。 |
| Spectral Path Tracer Test | Shadertoy 上的光谱路径追踪实验 | `4s3cRr` | P_Malin | 165 | [doc](../../deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md) | 一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程。 |
| M-O (from Wall-E) | 无贴图 SDF 角色场景 | `WdVfRc` | dean_the_coder | 161 | [doc](../../deep-generated/shaders/WdVfRc-M-O_from_Wall-E_.md) | 一个无贴图 SDF 角色场景。它用圆角盒、球、圆柱和 taper 形状拼出 M-O 机器人，再通过地面程序纹理、墙灯 glow、阴影、AO 和一次反射完成 Pixar 风格的小场景。 |
| A lot of spheres | 用规则网格加速的动态球体光线追踪 shader | `lsX3WH` | reinder | 160 | [doc](../../deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) | 一个用规则网格加速的动态球体光线追踪 shader。它在每个空间格里用 hash 生成静态球和跳动的发光球，射线用 DDA 穿格，只解析测试经过格子的球体，再叠加点光、阴影和一次反射。 |
| Julia - Quaternion 3 | 带时间重投影的四元数 Julia path tracing s... | `3tsyzl` | iq | 158 | [doc](../../deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) | 一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。 |
| Rounded Voxels | 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | `4djGWR` | iq | 158 | [doc](../../deep-generated/shaders/4djGWR-Rounded_Voxels.md) | 一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。 |
| Dying Universe | 解析星点和反射地面的宇宙粒子 shader | `MllSDX` | BigWIngs | 157 | [doc](../../deep-generated/shaders/MllSDX-Dying_Universe.md) | 一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。 |
| tm gyroid 2 | 双 gyroid 周期曲面 raymarch shader | `tXtyW8` | tubeman | 155 | [doc](../../deep-generated/shaders/tXtyW8-tm_gyroid_2.md) | 一个双 gyroid 周期曲面 raymarch shader。它在原点和 z+PI 两套 gyroid 中取最近层作为材质 id，叠加高频 normal bump、AO、彩色光照、一次反射和 fresnel，形成紫橙色管状空间。 |
| Multiple Transparency | 手动 ray stack 的多透明物体实验 | `XtyGWD` | P_Malin | 152 | [doc](../../deep-generated/shaders/XtyGWD-Multiple_Transparency.md) | 一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。 |
| Raytraced Rolling Ball | 实时伪路径追踪走廊场景 | `DstcWn` | Shane | 151 | [doc](../../deep-generated/shaders/DstcWn-Raytraced_Rolling_Ball.md) | Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path traci... |
| Single Scattering | 均匀介质单次散射教学 shader | `ltj3zW` | koiava | 149 | [doc](../../deep-generated/shaders/ltj3zW-Single_Scattering.md) | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散... |
| Path tracing cornellbox with MIS | Cornell Box MIS 路径追踪 shader | `4lfcDr` | cschied | 149 | [doc](../../deep-generated/shaders/4lfcDr-Path_tracing_cornellbox_with_MIS.md) | Cornell Box MIS 路径追踪 shader。它在单个 image pass 中手写几何求交、TEA 随机数、余弦半球采样、面积光 next event estimation 和 BRDF/light 双策略 MIS，是学习小型 GLSL path tracer 的高密度参考。 |
| Random Subdivision Traversal | 随机细分透光方块 traversal shader | `W3VXWc` | Shane | 149 | [doc](../../deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md) | 随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。 |
