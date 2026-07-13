# 多 Pass / 反馈

- 主题 ID：`multi-pass-feedback`
- 已索引 shader：480
- 查询命令：`npm run knowledge:query -- --topic=multi-pass-feedback --limit=12`

## 学习用途

理解从单帧公式到有状态系统的升级方式。

## 范围

Buffer A-D、上一帧反馈、历史累积、ping-pong 状态和多 pass 管线。

## 推荐条目

| Shader | 中文副标题 | ID | 作者 | 点赞 | 文档 | 摘要 |
|---|---|---|---|---:|---|---|
| Seascape | 完全程序生成的海面 shader | `Ms2SD1` | TDM | 2218 | [doc](../../01-深读源文档/逐篇分析/Ms2SD1-Seascape.md) | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。 |
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../../01-深读源文档/逐篇分析/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../../01-深读源文档/逐篇分析/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | `4dcGW2` | Flexi | 954 | [doc](../../01-深读源文档/逐篇分析/4dcGW2-expansive_reaction-diffusion.md) | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜... |
| Elevated | 程序化山地飞行场景 | `MdX3Rr` | iq | 787 | [doc](../../01-深读源文档/逐篇分析/MdX3Rr-Elevated.md) | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../../01-深读源文档/逐篇分析/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学... |
| Auroras | 全程序极光 shader | `XtGGRt` | nimitz | 723 | [doc](../../01-深读源文档/逐篇分析/XtGGRt-Auroras.md) | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../../01-深读源文档/逐篇分析/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressu... |
| fractal pyramid | 短小的分形 raymarch shader | `tsXBzS` | bradjamesgrant | 668 | [doc](../../01-深读源文档/逐篇分析/tsXBzS-fractal_pyramid.md) | 一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../01-深读源文档/逐篇分析/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../01-深读源文档/逐篇分析/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| Zippy Zaps [394 Chars] | 394 字符级别的压缩闪电 shader | `XXyGzh` | SnoopethDuckDuck | 638 | [doc](../../01-深读源文档/逐篇分析/XXyGzh-Zippy_Zaps_394_Chars_.md) | 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 |
| spilled | 用反馈纹理做出的快速黏稠流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../../01-深读源文档/逐篇分析/MsGSRd-spilled.md) | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合... |
| Paint streams | 像素粒子追踪的保守颜料流 shader | `WtfyDj` | michael0884 | 621 | [doc](../../01-深读源文档/逐篇分析/WtfyDj-Paint_streams.md) | 一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、... |
| Sirenian Dawn | 程序化外星黎明地形 shader | `XsyGWV` | nimitz | 612 | [doc](../../01-深读源文档/逐篇分析/XsyGWV-Sirenian_Dawn.md) | 一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。 |
| Hex Glitch | 复杂的六边形故障/干扰 shader | `lfscD7` | igneus | 573 | [doc](../../01-深读源文档/逐篇分析/lfscD7-Hex_Glitch.md) | 一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障... |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../../01-深读源文档/逐篇分析/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| Music - Pirates | 以程序音乐为核心的 shader | `ldXXDj` | iq | 558 | [doc](../../01-深读源文档/逐篇分析/ldXXDj-Music_-_Pirates.md) | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../../01-深读源文档/逐篇分析/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../../01-深读源文档/逐篇分析/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../../01-深读源文档/逐篇分析/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Volcanic | 外星火山地形 shader | `XsX3RB` | iq | 511 | [doc](../../01-深读源文档/逐篇分析/XsX3RB-Volcanic.md) | 一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。 |
| Chimera's Breath | 带 vorticity confinement 的实时 2D... | `4tGfDW` | nimitz | 489 | [doc](../../01-深读源文档/逐篇分析/4tGfDW-Chimera_s_Breath.md) | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vor... |
| Gargantua With HDR Bloom | 四 pass 的 Gargantua 黑洞复刻 shader | `lstSRS` | sonicether | 489 | [doc](../../01-深读源文档/逐篇分析/lstSRS-Gargantua_With_HDR_Bloom.md) | 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass... |
| Dry ice 2 | 完整的干冰雾模拟和渲染 demo | `WlVyRV` | xjorma | 476 | [doc](../../01-深读源文档/逐篇分析/WlVyRV-Dry_ice_2.md) | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 |
| Taste of Noise 7 | 有机噪声形态实验 | `NddSWs` | leon | 474 | [doc](../../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md) | 一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。 |
| molten bismuth | 自反馈的金属流体表面 shader | `WdVXWy` | flockaroo | 469 | [doc](../../01-深读源文档/逐篇分析/WdVXWy-molten_bismuth.md) | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 |
| Noise animation - Electric | 二维电场噪声动画 | `ldlXRS` | nimitz | 466 | [doc](../../01-深读源文档/逐篇分析/ldlXRS-Noise_animation_-_Electric.md) | 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 |
| Bricks Game | 完整的 Shadertoy 打砖块游戏 | `MddGzf` | iq | 460 | [doc](../../01-深读源文档/逐篇分析/MddGzf-Bricks_Game.md) | 一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体... |
| Liquid Toy | 这是一个“假流体高度场”范例 | `fljBWc` | leon | 449 | [doc](../../01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md) | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习... |
| Phantom Star for CineShader | IFS box 体积幻影 shader | `ttKGDt` | kasari39 | 440 | [doc](../../01-深读源文档/逐篇分析/ttKGDt-Phantom_Star_for_CineShader.md) | 一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。 |
| Himalayas | 雪山与实时体积云综合场景 | `MdGfzh` | reinder | 433 | [doc](../../01-深读源文档/逐篇分析/MdGfzh-Himalayas.md) | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 |
| Enscape Cube | 海面体积云与漂浮立方体的综合渲染器 | `4dSBDt` | ThomasSchander | 432 | [doc](../../01-深读源文档/逐篇分析/4dSBDt-Enscape_Cube.md) | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外... |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../01-深读源文档/逐篇分析/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Volumetric lighting | 体积数据光照实验 | `tdjBR1` | tmst | 415 | [doc](../../01-深读源文档/逐篇分析/tdjBR1-Volumetric_lighting.md) | 一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Sh... |
| Demo - Volumetric Lines | 音乐同步的体积线 demo | `4slGz4` | iq | 406 | [doc](../../01-深读源文档/逐篇分析/4slGz4-Demo_-_Volumetric_Lines.md) | 一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“... |
| [SH17C] Raymarching tutorial | 完全用 Shadertoy 实现的 raymarching 交互教程 | `4dSfRc` | reinder | 403 | [doc](../../01-深读源文档/逐篇分析/4dSfRc-_SH17C_Raymarching_tutorial.md) | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 |
| Cloudy Terrain | 体积树林和云层的地形飞行场景 | `MdlGW7` | iq | 401 | [doc](../../01-深读源文档/逐篇分析/MdlGW7-Cloudy_Terrain.md) | 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 |
| Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | `4dlyWX` | P_Malin | 400 | [doc](../../01-深读源文档/逐篇分析/4dlyWX-Meta_CRT.md) | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB... |
| Fires | 二维程序火焰对照实验 | `XsXSWS` | xbe | 390 | [doc](../../01-深读源文档/逐篇分析/XsXSWS-Fires.md) | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 |
| Rock-Paper-Scissor-4D | 四通道循环反应扩散反馈系统 | `4sK3RD` | Flexi | 385 | [doc](../../01-深读源文档/逐篇分析/4sK3RD-Rock-Paper-Scissor-4D.md) | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../../01-深读源文档/逐篇分析/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。 在学习地图里，它... |
| Singularity [381] | 极短公式写成的旋转黑洞视觉 | `3csSWB` | Xor | 370 | [doc](../../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md) | 一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。 |
| Frozen wasteland | 寒冷荒原 raymarch 场景 | `Xls3D2` | Dave_Hoskins | 365 | [doc](../../01-深读源文档/逐篇分析/Xls3D2-Frozen_wasteland.md) | 一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。 |
| Suture Fluid | 二维反馈状态场的假流体系统 | `XddSRX` | cornusammonis | 363 | [doc](../../01-深读源文档/逐篇分析/XddSRX-Suture_Fluid.md) | 一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。 |
| Abstract Glassy Field | 发热玻璃 blob 通道 | `4ttGDH` | Shane | 357 | [doc](../../01-深读源文档/逐篇分析/4ttGDH-Abstract_Glassy_Field.md) | 一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../01-深读源文档/逐篇分析/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| iResolution, iMouse, iDate, etc | Shadertoy 调试与工具面板 | `llySRh` | FabriceNeyret2 | 356 | [doc](../../01-深读源文档/逐篇分析/llySRh-iResolution_iMouse_iDate_etc.md) | 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 |
| Warping - procedural 1 | 经典二维域扭曲纹理 | `4s23zz` | iq | 355 | [doc](../../01-深读源文档/逐篇分析/4s23zz-Warping_-_procedural_1.md) | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 |
