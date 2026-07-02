# Simulation / Fluid State

- Topic ID: `simulation-fluid`
- Indexed shaders: 234
- Query: `npm run knowledge:query -- --topic=simulation-fluid --limit=12`

## Learning Use

学习 shader 如何把纹理当状态缓存，做出动态系统。

## Scope

流体、reaction-diffusion、粒子、速度场、压力场、CA 和迭代状态模拟。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Seascape | 完全程序生成的海面 shader | `Ms2SD1` | TDM | 2218 | [doc](../../deep-generated/shaders/Ms2SD1-Seascape.md) | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 |
| Clouds | 基于 fbm 密度场的体积云 raymarcher | `XslGRr` | iq | 1613 | [doc](../../deep-generated/shaders/XslGRr-Clouds.md) | 一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。 |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用多层 hash 驱动的水滴场模拟静态小水珠、滑落大水滴和拖尾，再用这些水滴产生的法线扰动去折射模糊背景纹理。视觉重点是玻璃上的雨滴、雾化背景和悲伤音乐氛围；技术重点是 2D 程序水滴、折射采样和后处理。 |
| expansive reaction-diffusion | 多 buffer 反应扩散系统 | `4dcGW2` | Flexi | 954 | [doc](../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 一个多 buffer 反应扩散系统。它把扩散拆成水平和垂直两个 Gaussian blur pass，再在主反馈 pass 中读取模糊场梯度，用形态扩张和差分反应更新多个通道，最后在 Image pass 中根据梯度和状态场做着色。它的价值在于“反馈模拟管线”，不是静态纹理生成。 |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| Flame | 简洁的距离场火焰 shader | `MdX3zr` | XT95 | 868 | [doc](../../deep-generated/shaders/MdX3zr-Flame.md) | 一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。 |
| The Drive Home | 雨夜驾驶镜头 shader | `MdfBRX` | BigWings | 789 | [doc](../../deep-generated/shaders/MdfBRX-The_Drive_Home.md) | 一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。 |
| Plasma Globe | 程序化等离子球 shader | `XsjXRm` | nimitz | 765 | [doc](../../deep-generated/shaders/XsjXRm-Plasma_Globe.md) | 一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。 |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它用噪声扰动的薄片状 SDF 形成起伏物质表面，结合折射、软阴影、红橙内部发光、颗粒噪声和基于深度的后处理 DOF，做出像碎裂金属液体流动的视觉。适合学习小代码材质幻觉、深度后处理和发光/折射混合。 |
| Auroras | 全程序极光 shader | `XtGGRt` | nimitz | 723 | [doc](../../deep-generated/shaders/XtGGRt-Auroras.md) | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| Multiscale MIP Fluid | 实验性多尺度流体模拟 shader | `tsKXR3` | cornusammonis | 698 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 一个实验性多尺度流体模拟 shader。它用 mipmap 金字塔近似不同空间尺度上的湍流、curl、vorticity confinement 和 Poisson 压力修正，再把结果反馈到主速度场中进行 advection。最终图像把压力场当作可着色的液面高度，产生涡旋、水波和高光。适合研究... |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 |
| spilled | 快速反馈式流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../../deep-generated/shaders/MsGSRd-spilled.md) | 一个快速反馈式流体 shader。它不求解完整 Navier-Stokes，而是通过多尺度局部旋度估计和随机采样做自旋转 advection，产生类似墨水/液体泼洒的湍流纹理；最终 Image pass 把标量场梯度当作法线做凹凸着色。适合研究轻量 CFD 近似、旋度驱动流动和反馈初始化问题。 |
| GLSL 2D Tutorials | 早期 Shadertoy GLSL 2D 入门教程合集 | `Md23DV` | vug | 622 | [doc](../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基... |
| Paint streams | 像素粒子追踪的保守流体/颜料流 shader | `WtfyDj` | michael0884 | 621 | [doc](../../deep-generated/shaders/WtfyDj-Paint_streams.md) | 一个像素粒子追踪的保守流体/颜料流 shader。每个像素存一个虚拟粒子的位置、速度和质量颜色，通过邻域 reintegration 与 simulation 在反馈 buffer 中推进，再把密度场着色成橙蓝颜料流。适合学习 GPU 上的粒子元胞自动机、状态打包、守恒式 advection... |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Simplicity Galaxy | 音乐响应的分形星云 shader | `MslGWN` | CBS | 603 | [doc](../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) | 一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。 |
| Warping - procedural 2 | IQ 的 domain warping 教学型 shader | `lsl3RH` | iq | 585 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Volumetric explosion | 球形体积爆炸 shader | `lsySzd` | Duke | 569 | [doc](../../deep-generated/shaders/lsySzd-Volumetric_explosion.md) | 一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。 |
| Music - Pirates | 以程序音乐为核心的 shader | `ldXXDj` | iq | 558 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../../deep-generated/shaders/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Tileable Water Caustic | 极简可平铺水下焦散 shader | `MdlXz8` | Dave_Hoskins | 505 | [doc](../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md) | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 |
| Hell | 体积地狱/火焰云 shader | `MdfGRX` | iq | 501 | [doc](../../deep-generated/shaders/MdfGRX-Hell.md) | 一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。 |
| Chimera's Breath | 带 vorticity confinement 的实时 2D... | `4tGfDW` | nimitz | 489 | [doc](../../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vor... |
| Main Sequence Star | 音乐响应的程序化恒星 | `4dXGR4` | flight404 | 482 | [doc](../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。 |
| Dry ice 2 | 完整的干冰雾模拟和渲染 demo | `WlVyRV` | xjorma | 476 | [doc](../../deep-generated/shaders/WlVyRV-Dry_ice_2.md) | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 |
| molten bismuth | 自反馈的金属流体表面 shader | `WdVXWy` | flockaroo | 469 | [doc](../../deep-generated/shaders/WdVXWy-molten_bismuth.md) | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 |
| Noise animation - Electric | 二维电场噪声动画 | `ldlXRS` | nimitz | 466 | [doc](../../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) | 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 |
| Sparks drifting | 无粒子数组的火星漂浮效果 | `MlKSWm` | Sjeiti | 465 | [doc](../../deep-generated/shaders/MlKSWm-Sparks_drifting.md) | 一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。 |
| Cyber Fuji 2020 | 2D SDF 复古富士山海报 | `Wt33Wf` | kaiware007 | 460 | [doc](../../deep-generated/shaders/Wt33Wf-Cyber_Fuji_2020.md) | 一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。 |
| Liquid Toy | 反馈式假液体高度场 | `fljBWc` | leon | 449 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) | 一个反馈式假液体高度场。它在 buffer 中保存会衰减的灰度“液体表面”，用鼠标/自动轨迹注入圆形扰动，再用高度梯度和噪声流场推进上一帧；最终把灰度差分成法线，渲染出油膜、液体、颜料一样的高光和彩色边缘。 |
| galaxy3 | 二维程序化旋涡星系 | `Xsl3zX` | FabriceNeyret2 | 437 | [doc](../../deep-generated/shaders/Xsl3zX-galaxy3.md) | 一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。 |
| Himalayas | 雪山与实时体积云综合场景 | `MdGfzh` | reinder | 433 | [doc](../../deep-generated/shaders/MdGfzh-Himalayas.md) | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 |
| Enscape Cube | 海面体积云与漂浮立方体的综合渲染器 | `4dSBDt` | ThomasSchander | 432 | [doc](../../deep-generated/shaders/4dSBDt-Enscape_Cube.md) | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、GGX/菲涅尔水面、SDF 立方体、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。 |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Volumetric lighting | 体积数据光照实验 | `tdjBR1` | tmst | 415 | [doc](../../deep-generated/shaders/tdjBR1-Volumetric_lighting.md) | 一个体积数据光照实验。它先在 cubemap 中缓存三维体素密度，再为每个 voxel 预计算沿光源方向的透射光，最终相机 raymarch 时直接读取密度和 light amount 进行体积合成，适合研究体积烟雾/星云的分步光照管线。 |
| Starship [320] | 320/512 字符风格的飞船残骸发光轨迹 shader | `l3cfW4` | Xor | 408 | [doc](../../deep-generated/shaders/l3cfW4-Starship_320_.md) | 一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。 |
| [SH17C] Raymarching tutorial | 完全用 Shadertoy 实现的 raymarching 交互教程 | `4dSfRc` | reinder | 403 | [doc](../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 |
| Cloudy Terrain | 体积树林和云层的地形飞行场景 | `MdlGW7` | iq | 401 | [doc](../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) | 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 |
| Meta CRT | 把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shader... | `4dlyWX` | P_Malin | 400 | [doc](../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shadertoy 里的工程样本。它先模拟文本屏幕和 BASIC 状态，再把屏幕贴到三维 CRT 电视上，通过 scanline、RGB 子像素、干扰噪声、景深、运动模糊和 TAA 表现真实老式显示器质感。 |
| Where the River Goes | 河流地形与水流渲染器 | `Xl2XRW` | P_Malin | 399 | [doc](../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) | 一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。 |
| Fires | 二维程序火焰对照实验 | `XsXSWS` | xbe | 390 | [doc](../../deep-generated/shaders/XsXSWS-Fires.md) | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用距离场构造伞体、触须和重复个体，再用体积采样、表面纹理、半透明累积和蓝绿色水体背景表现水母在深海中发光漂浮的效果。 |
