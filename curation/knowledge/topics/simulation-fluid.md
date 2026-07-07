# Simulation / Fluid State

- Topic ID: `simulation-fluid`
- Indexed shaders: 199
- Query: `npm run knowledge:query -- --topic=simulation-fluid --limit=12`

## Learning Use

学习 shader 如何把纹理当状态缓存，做出动态系统。

## Scope

流体、reaction-diffusion、粒子、速度场、压力场、CA 和迭代状态模拟。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模... |
| expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | `4dcGW2` | Flexi | 954 | [doc](../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜... |
| Cube lines | 可配置的发光线条立方体 shader | `NslGRN` | morimea | 929 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 |
| Flame | 简洁的距离场火焰 shader | `MdX3zr` | XT95 | 868 | [doc](../../deep-generated/shaders/MdX3zr-Flame.md) | 一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。 |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学... |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressu... |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| spilled | 用反馈纹理做出的快速黏稠流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../../deep-generated/shaders/MsGSRd-spilled.md) | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合... |
| Paint streams | 像素粒子追踪的保守颜料流 shader | `WtfyDj` | michael0884 | 621 | [doc](../../deep-generated/shaders/WtfyDj-Paint_streams.md) | 一个像素粒子追踪的保守颜料流 shader。它把每个像素当作一个 virtual particle 的存储槽，用 encode / decode 在 RGBA buffer 里保存粒子局部位置、速度、质量和颜色身份；Buffer A 通过邻域 reintegration 把移动后的粒子贡献重新... |
| Simplicity Galaxy | 音乐响应的分形星云 shader | `MslGWN` | CBS | 603 | [doc](../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) | 一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。 |
| Warping - procedural 2 | IQ 的 domain warping 教学型 shader | `lsl3RH` | iq | 585 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Volumetric explosion | 球形体积爆炸 shader | `lsySzd` | Duke | 569 | [doc](../../deep-generated/shaders/lsySzd-Volumetric_explosion.md) | 一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。 |
| Music - Pirates | 以程序音乐为核心的 shader | `ldXXDj` | iq | 558 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 |
| Lover 2 | 多 buffer 的生成式一笔画曲线 shader | `ssjyWc` | FabriceNeyret2 | 513 | [doc](../../deep-generated/shaders/ssjyWc-Lover_2.md) | 一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。 |
| Hell | 体积地狱/火焰云 shader | `MdfGRX` | iq | 501 | [doc](../../deep-generated/shaders/MdfGRX-Hell.md) | 一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。 |
| Chimera's Breath | 带 vorticity confinement 的实时 2D... | `4tGfDW` | nimitz | 489 | [doc](../../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vor... |
| Dry ice 2 | 完整的干冰雾模拟和渲染 demo | `WlVyRV` | xjorma | 476 | [doc](../../deep-generated/shaders/WlVyRV-Dry_ice_2.md) | 一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。 |
| molten bismuth | 自反馈的金属流体表面 shader | `WdVXWy` | flockaroo | 469 | [doc](../../deep-generated/shaders/WdVXWy-molten_bismuth.md) | 一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。 |
| Sparks drifting | 无粒子数组的火星漂浮效果 | `MlKSWm` | Sjeiti | 465 | [doc](../../deep-generated/shaders/MlKSWm-Sparks_drifting.md) | 一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。 |
| Liquid Toy | 这是一个“假流体高度场”范例 | `fljBWc` | leon | 449 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习... |
| Starship [320] | 320/512 字符风格的飞船残骸发光轨迹 shader | `l3cfW4` | Xor | 408 | [doc](../../deep-generated/shaders/l3cfW4-Starship_320_.md) | 一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。 |
| Demo - Volumetric Lines | 音乐同步的体积线 demo | `4slGz4` | iq | 406 | [doc](../../deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) | 一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“... |
| Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | `4dlyWX` | P_Malin | 400 | [doc](../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB... |
| Where the River Goes | 河流地形与水流渲染器 | `Xl2XRW` | P_Malin | 399 | [doc](../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) | 一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。 |
| Fires | 二维程序火焰对照实验 | `XsXSWS` | xbe | 390 | [doc](../../deep-generated/shaders/XsXSWS-Fires.md) | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通... |
| Rock-Paper-Scissor-4D | 四通道循环反应扩散反馈系统 | `4sK3RD` | Flexi | 385 | [doc](../../deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 |
| Buoy | 浮标与程序海面的交互渲染器 | `XdsGDB` | TekF | 373 | [doc](../../deep-generated/shaders/XdsGDB-Buoy.md) | 一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。 |
| Suture Fluid | 二维反馈状态场的假流体系统 | `XddSRX` | cornusammonis | 363 | [doc](../../deep-generated/shaders/XddSRX-Suture_Fluid.md) | 一个二维反馈状态场的假流体系统。它在 Buffer A 中保存方向和散度，反向平流历史状态，并用 laplacian、curl、divergence、旋转和自放大规则让边界持续卷曲、分叉和缝合；最终 Image pass 将状态向量映射成蓝橙色的粘性指进图案。 |
| Bubbles | 极简二维气泡动画 | `4dl3zn` | iq | 360 | [doc](../../deep-generated/shaders/4dl3zn-Bubbles.md) | 一个极简二维气泡动画。它用循环索引生成伪随机大小、颜色、横向位置和上升相位，再用圆形距离与球面厚度近似做半透明叠色，得到一组不断上浮、互相重叠的彩色气泡。 |
| Magnetismic | 扭曲磁场感的体积云 shader | `XlB3zV` | nimitz | 359 | [doc](../../deep-generated/shaders/XlB3zV-Magnetismic.md) | 一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。 |
| Abstract Glassy Field | 发热玻璃 blob 通道 | `4ttGDH` | Shane | 357 | [doc](../../deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) | 一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。 |
| Warping - procedural 1 | 经典二维域扭曲纹理 | `4s23zz` | iq | 355 | [doc](../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 |
| STELLAR CLOUDS | 这是一个高质量体积星云 raymarch 案例 | `DtdSz7` | alro | 336 | [doc](../../deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md) | 这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累... |
| Hot Shower | 短小的热流冲刷行星 shader | `4lf3Rj` | Kali | 328 | [doc](../../deep-generated/shaders/4lf3Rj-Hot_Shower.md) | 一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。 |
| curtain and ball | 多 buffer 布料物理实验 | `MldXWX` | archee | 324 | [doc](../../deep-generated/shaders/MldXWX-curtain_and_ball.md) | 一个多 buffer 布料物理实验。它在纹理中保存 128x64 布点的位置和速度，通过弹簧/阻尼/重力/风和球体碰撞逐帧更新，再用过采样体素式 raycast 把布点云渲染成一张被红球挤压的悬挂帘布。 |
| Quake / Introduction | 在 Shadertoy 中重建 Quake 起始区的完整 We... | `lsKfWd` | adx | 314 | [doc](../../deep-generated/shaders/lsKfWd-Quake_Introduction.md) | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界... |
| Analytic Motionblur 2D | 解析 2D 运动模糊示例 | `MdSGDm` | iq | 307 | [doc](../../deep-generated/shaders/MdSGDm-Analytic_Motionblur_2D.md) | 一个解析 2D 运动模糊示例。它不靠多次时间采样，而是把线性移动圆盘对像素的扫掠覆盖写成二次方程，直接求出一帧快门内该像素被圆盘覆盖的时间比例，并用这个比例混合出平滑的运动拖影。 |
| Spout | 折射水柱 raymarch 实验 | `lsXGzH` | P_Malin | 305 | [doc](../../deep-generated/shaders/lsXGzH-Spout.md) | 一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。 |
| Sinuous | 用粒子和反馈伪装流体的多 pass shader | `4sGSDw` | nimitz | 304 | [doc](../../deep-generated/shaders/4sGSDw-Sinuous.md) | 一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。 |
| Synaptic | 3D 粒子反馈光轨 shader | `MdG3Dd` | nimitz | 298 | [doc](../../deep-generated/shaders/MdG3Dd-Synaptic.md) | 一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。 |
| jetstream | 圆柱壳体积云隧道 shader | `XlsGRs` | srtuss | 292 | [doc](../../deep-generated/shaders/XlsGRs-jetstream.md) | 一个圆柱壳体积云隧道 shader。它把射线与多层圆柱截面相交，在每层采样 fBM 云密度并累积体积光，再叠加屏幕空间水滴扰动和随机电弧，形成向旋涡核心飞行的紫蓝色 jetstream。 |
| Rainier mood | 用哈希网格生成雨滴涟漪的折射 shader | `ldfyzl` | Zavie | 290 | [doc](../../deep-generated/shaders/ldfyzl-Rainier_mood.md) | 一个用哈希网格生成雨滴涟漪的折射 shader。每个网格单元随机产生扩散圆波，代码用中心差分而不是屏幕导数估计涟漪坡度，把累积坡度转成法线后偏移底图采样，从而得到雨滴玻璃般的折射和高光。 |
| Campfire at night | 高完成度的夜间篝火 shader | `Wtc3W2` | Maurogik | 280 | [doc](../../deep-generated/shaders/Wtc3W2-Campfire_at_night.md) | 一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。 |
| Handwritten Digit Recognizer CNN | 把手写数字识别 CNN 搬进 Shadertoy 的交互 sh... | `msVXWD` | kishimisu | 277 | [doc](../../deep-generated/shaders/msVXWD-Handwritten_Digit_Recognizer_CNN.md) | 一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，Buffer D 把 80 个特征接入 10 类全连接输... |
| Then and Before - PC4k by Altair | PC 4k intro 式的灰阶多场景 madtracing... | `3ddGzn` | KK | 275 | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | 一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marchi... |
