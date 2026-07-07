# Shader 基础与坐标系统

- Topic ID: `shader-fundamentals`
- Indexed shaders: 596
- Query: `npm run knowledge:query -- --topic=shader-fundamentals --limit=12`

## Learning Use

作为读懂任意 Shadertoy 作品的入口，重点看坐标归一化、时间驱动和颜色输出。

## Scope

fragCoord、iResolution、UV、调色、基础 2D/3D 坐标变换和入门教学类条目。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Creation by Silexars | 极简 demoscene 风格的抽象光学 shader | `XsXXDn` | Danguafer | 1351 | [doc](../../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 |
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模... |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | `4dcGW2` | Flexi | 954 | [doc](../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜... |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| The Drive Home | 雨夜驾驶镜头 shader | `MdfBRX` | BigWings | 789 | [doc](../../deep-generated/shaders/MdfBRX-The_Drive_Home.md) | 一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。 |
| Hash without Sine | 跨平台 hash 函数工具 shader | `4djSRW` | Dave_Hoskins | 746 | [doc](../../deep-generated/shaders/4djSRW-Hash_without_Sine.md) | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。 |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressu... |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 |
| Zippy Zaps [394 Chars] | 394 字符级别的压缩闪电 shader | `XXyGzh` | SnoopethDuckDuck | 638 | [doc](../../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) | 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 |
| GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | `Md23DV` | vug | 622 | [doc](../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、... |
| Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | `fstyD4` | bitless | 594 | [doc](../../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 |
| Warping - procedural 2 | IQ 的 domain warping 教学型 shader | `lsl3RH` | iq | 585 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 |
| Hex Glitch | 复杂的六边形故障/干扰 shader | `lfscD7` | igneus | 573 | [doc](../../deep-generated/shaders/lfscD7-Hex_Glitch.md) | 一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障... |
| VolumetricIntegration | 参与介质体积积分教学 shader | `XlBSRz` | SebH | 564 | [doc](../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴... |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | `cs2GWD` | 0b5vr | 559 | [doc](../../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) | 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。 |
| [SIG15] Mario World 1-1 | 完整的单 shader NES Mario 1-1 复刻 | `XtlSD7` | knarkowicz | 536 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../../deep-generated/shaders/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Tileable Water Caustic | 极简可平铺水下焦散 shader | `MdlXz8` | Dave_Hoskins | 505 | [doc](../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 |
| Gargantua With HDR Bloom | 四 pass 的 Gargantua 黑洞复刻 shader | `lstSRS` | sonicether | 489 | [doc](../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass... |
| Main Sequence Star | 音乐响应的程序化恒星 | `4dXGR4` | flight404 | 482 | [doc](../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。 |
| Geodesic tiling | 基于二十面体折叠的球面测地线铺砖 shader | `llVXRd` | tdhooper | 481 | [doc](../../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | 一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。 |
| Dry ice 2 | 完整的干冰雾模拟和渲染 demo | `WlVyRV` | xjorma | 476 | [doc](../../deep-generated/shaders/WlVyRV-Dry_ice_2.md) | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 |
| molten bismuth | 自反馈的金属流体表面 shader | `WdVXWy` | flockaroo | 469 | [doc](../../deep-generated/shaders/WdVXWy-molten_bismuth.md) | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 |
| Noise animation - Electric | 二维电场噪声动画 | `ldlXRS` | nimitz | 466 | [doc](../../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) | 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 |
| Sparks drifting | 无粒子数组的火星漂浮效果 | `MlKSWm` | Sjeiti | 465 | [doc](../../deep-generated/shaders/MlKSWm-Sparks_drifting.md) | 一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。 |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
| Liquid Toy | 这是一个“假流体高度场”范例 | `fljBWc` | leon | 449 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习... |
| 2d signed distance functions | 2D SDF 教程型 shader | `4dfXDn` | Maarten | 440 | [doc](../../deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 |
| galaxy3 | 二维程序化旋涡星系 | `Xsl3zX` | FabriceNeyret2 | 437 | [doc](../../deep-generated/shaders/Xsl3zX-galaxy3.md) | 一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。 |
| CineShader Lava | 简洁的 CineShader raymarch 模板 | `3sySRK` | edankwan | 430 | [doc](../../deep-generated/shaders/3sySRK-CineShader_Lava.md) | 一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。 |
| Skyline | 程序化 SDF 城市生成器 | `XtsSWs` | otaviogood | 424 | [doc](../../deep-generated/shaders/XtsSWs-Skyline.md) | 一个程序化 SDF 城市生成器。它把平面重复街区和 per-block hash 结合，生成不同高度、立面和窗格的楼群，再加入道路、车辆、天空雾和 cubemap 环境反射，形成可飞行观察的真实感城市天际线。 |
| Volumetric lighting | 体积数据光照实验 | `tdjBR1` | tmst | 415 | [doc](../../deep-generated/shaders/tdjBR1-Volumetric_lighting.md) | 一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Sh... |
| Starship [320] | 320/512 字符风格的飞船残骸发光轨迹 shader | `l3cfW4` | Xor | 408 | [doc](../../deep-generated/shaders/l3cfW4-Starship_320_.md) | 一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。 |
| [SH17C] Raymarching tutorial | 完全用 Shadertoy 实现的 raymarching 交互教程 | `4dSfRc` | reinder | 403 | [doc](../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 |
| furball | raymarched 毛球 | `XsfGWN` | simesgreen | 401 | [doc](../../deep-generated/shaders/XsfGWN-furball.md) | 一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。 |
| Base warp fBM | domain-warped fBM 基础纹理 | `tdG3Rd` | trinketMage | 401 | [doc](../../deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) | 一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。 |
| Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | `4dlyWX` | P_Malin | 400 | [doc](../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB... |
| Fires | 二维程序火焰对照实验 | `XsXSWS` | xbe | 390 | [doc](../../deep-generated/shaders/XsXSWS-Fires.md) | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通... |
| Rock-Paper-Scissor-4D | 四通道循环反应扩散反馈系统 | `4sK3RD` | Flexi | 385 | [doc](../../deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 |
| Interstellar | 高效的星场穿越效果 | `Xdl3D2` | TekF | 383 | [doc](../../deep-generated/shaders/Xdl3D2-Interstellar.md) | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 |
