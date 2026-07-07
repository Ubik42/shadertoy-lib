# Postprocess / Image Filter

- Topic ID: `postprocessing`
- Indexed shaders: 409
- Query: `npm run knowledge:query -- --topic=postprocessing --limit=12`

## Learning Use

适合把最终画面从“能看”推进到“有风格”。

## Scope

bloom、blur、bokeh、edge、tonemap、色彩校正、CRT、glitch 等屏幕空间效果。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Creation by Silexars | 极简 demoscene 风格的抽象光学 shader | `XsXXDn` | Danguafer | 1351 | [doc](../../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 |
| Rainforest | 程序化山地雨林渲染器 | `4ttSWf` | iq | 1336 | [doc](../../deep-generated/shaders/4ttSWf-Rainforest.md) | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 |
| Heartfelt | 屏幕空间雨窗 shader | `ltffzl` | BigWings | 1086 | [doc](../../deep-generated/shaders/ltffzl-Heartfelt.md) | 一个屏幕空间雨窗 shader。它用 hash 网格生成静态小水珠，用带随机相位和竖向形波的 DropLayer2 生成滑落大水滴和拖尾，再把合成出的水滴高度场转成法线，扰动背景纹理采样坐标，并用 textureLod 控制雾化玻璃的焦距。HAS_HEART 分支进一步用程序心形场控制雨量、模... |
| Fractal Land | 卡通化分形飞行场景 | `XsBXWt` | Kali | 1067 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) | 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 |
| expansive reaction-diffusion | 这是一个“扩张式反应扩散”案例 | `4dcGW2` | Flexi | 954 | [doc](../../deep-generated/shaders/4dcGW2-expansive_reaction-diffusion.md) | 这是一个“扩张式反应扩散”案例。它用 Buffer A 保存并更新红通道状态，用 B/C 做可分离 Gaussian diffusion，再让主反馈根据模糊场梯度偏移采样位置，产生边界膨胀和细胞挤压感。Image pass 将红通道梯度转成位移、蓝紫重着色和暖色高光，最终形成类似细胞泡沫、油膜... |
| The Drive Home | 雨夜驾驶镜头 shader | `MdfBRX` | BigWings | 789 | [doc](../../deep-generated/shaders/MdfBRX-The_Drive_Home.md) | 一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。 |
| Elevated | 程序化山地飞行场景 | `MdX3Rr` | iq | 787 | [doc](../../deep-generated/shaders/MdX3Rr-Elevated.md) | 一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。 |
| Tribute - Journey! | Journey 风格的程序化沙漠场景 | `ldlcRf` | Shakemayster | 773 | [doc](../../deep-generated/shaders/ldlcRf-Tribute_-_Journey_.md) | 一个 Journey 风格的程序化沙漠场景。它用大量 SDF 模块分别构造旅人、披风、长围巾、沙丘、云层、远山、墓碑和飞行风筝，再通过材质 ID、阴影、rim light、沙面高光和雾化组合出强烈的金色逆光画面。适合学习大型单 pass 场景如何组织对象、材质和风格化构图。 |
| Voxel Edges | 体素边缘检测 shader | `4dfGzs` | iq | 772 | [doc](../../deep-generated/shaders/4dfGzs-Voxel_Edges.md) | 一个体素边缘检测 shader。它用 DDA 风格 raycast 穿过程序体素地形，并在命中体素后判断局部位置是否处在边/角附近，从而给体素块描出稳定的橙色发光轮廓。适合学习 voxel traversal、体素 AO 和非后处理式边缘检测。 |
| Rhodium liquid carbon | demoscene 风格的液态碳/熔融金属 shader | `llK3Dy` | Virgill | 729 | [doc](../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md) | 一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学... |
| Multiscale MIP Fluid | 这是一个实验性多尺度流体模拟 | `tsKXR3` | cornusammonis | 698 | [doc](../../deep-generated/shaders/tsKXR3-Multiscale_MIP_Fluid.md) | 这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressu... |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| fractal pyramid | 短小的分形 raymarch shader | `tsXBzS` | bradjamesgrant | 668 | [doc](../../deep-generated/shaders/tsXBzS-fractal_pyramid.md) | 一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| Perspex Web Lattice | 二阶 Voronoi 高度场晶格 shader | `Mld3Rn` | Shane | 602 | [doc](../../deep-generated/shaders/Mld3Rn-Perspex_Web_Lattice.md) | 一个二阶 Voronoi 高度场晶格 shader。它把 Voronoi 变形为起伏的网状 web lattice，通过 raymarch 命中高度表面，再用差分法线、边缘遮蔽、三平面纹理和假环境映射做出红蓝透明塑料/玻璃质感。适合学习 Voronoi 图案立体化、height-map ray... |
| Coastal Landscape | 完全程序绘制的梵高风海岸景观 shader | `fstyD4` | bitless | 594 | [doc](../../deep-generated/shaders/fstyD4-Coastal_Landscape.md) | 一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。 |
| Warping - procedural 2 | IQ 的 domain warping 教学型 shader | `lsl3RH` | iq | 585 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 |
| Cloud Ten | 低空穿越云海的体积云 shader | `XtS3DD` | nimitz | 584 | [doc](../../deep-generated/shaders/XtS3DD-Cloud_Ten.md) | 一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。 |
| Hex Glitch | 复杂的六边形故障/干扰 shader | `lfscD7` | igneus | 573 | [doc](../../deep-generated/shaders/lfscD7-Hex_Glitch.md) | 一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障... |
| notebook drawings | 视频到手绘笔记本风格的后处理 shader | `XtVGD1` | flockaroo | 572 | [doc](../../deep-generated/shaders/XtVGD1-notebook_drawings.md) | 一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认纸张和算法结构。 |
| up in the cloud sea | 分层插画云海 shader | `Ndc3zl` | mdb | 561 | [doc](../../deep-generated/shaders/Ndc3zl-up_in_the_cloud_sea.md) | 一个分层插画云海 shader。它用 fbm 生成多条水平云轮廓，通过阈值分层填色做出橙红云海，再用简单 box 几何画桥和列车，并以前景雾层制造视差和运动感。适合学习非写实云层、程序插画、有限形状绘制和 parallax layer compositing。 |
| Goo | 半透明黏液材质 shader | `lllBDM` | noby | 551 | [doc](../../deep-generated/shaders/lllBDM-Goo.md) | 一个半透明黏液材质 shader。它用噪声 SDF raymarch 出软体形状，再结合 GGX 高光、次表面散射估计、后期模糊、色差和 filmic Reinhard tone mapping，得到柔软、透亮、浅绿色的 goo/slime 质感。适合学习 SSS 风格材质和软体 SDF 着色。 |
| [SIG15] Mario World 1-1 | 完整的单 shader NES Mario 1-1 复刻 | `XtlSD7` | knarkowicz | 536 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 |
| Hell | 体积地狱/火焰云 shader | `MdfGRX` | iq | 501 | [doc](../../deep-generated/shaders/MdfGRX-Hell.md) | 一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。 |
| Gargantua With HDR Bloom | 四 pass 的 Gargantua 黑洞复刻 shader | `lstSRS` | sonicether | 489 | [doc](../../deep-generated/shaders/lstSRS-Gargantua_With_HDR_Bloom.md) | 一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass... |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Let's self reflect | 多面体镜盒 shader | `XfyXRV` | mrange | 461 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) | 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 |
| Liquid Toy | 这是一个“假流体高度场”范例 | `fljBWc` | leon | 449 | [doc](../../deep-generated/shaders/fljBWc-Liquid_Toy.md) | 这是一个“假流体高度场”范例。它没有解 Navier-Stokes，也没有速度场、压力投影或不可压约束，而是把单通道灰度当成液体厚度：每帧向高度图注入一个圆，用上一帧高度梯度推挤采样坐标，再叠加噪声流场和时间衰减。最后通过差分法线、高光、背光和薄膜彩边，把灰度反馈图伪装成一团油墨状液体。 学习... |
| Remnant X | 带音乐的分形机械飞行场景 | `4sjSW1` | Dave_Hoskins | 438 | [doc](../../deep-generated/shaders/4sjSW1-Remnant_X.md) | 一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。 |
| Enscape Cube | 海面体积云与漂浮立方体的综合渲染器 | `4dSBDt` | ThomasSchander | 432 | [doc](../../deep-generated/shaders/4dSBDt-Enscape_Cube.md) | 一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外... |
| Tiny Planet: Earth | 小型地球隐式表面渲染器 | `lt3XDM` | morgan3d | 422 | [doc](../../deep-generated/shaders/lt3XDM-Tiny_Planet_Earth.md) | 一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。 |
| Starship [320] | 320/512 字符风格的飞船残骸发光轨迹 shader | `l3cfW4` | Xor | 408 | [doc](../../deep-generated/shaders/l3cfW4-Starship_320_.md) | 一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。 |
| Cloudy Terrain | 体积树林和云层的地形飞行场景 | `MdlGW7` | iq | 401 | [doc](../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md) | 一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。 |
| Meta CRT | 把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 S... | `4dlyWX` | P_Malin | 400 | [doc](../../deep-generated/shaders/4dlyWX-Meta_CRT.md) | 一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB... |
| Luminescence | 程序深海水母群渲染器 | `4sXBRn` | BigWIngs | 385 | [doc](../../deep-generated/shaders/4sXBRn-Luminescence.md) | 一个程序深海水母群渲染器。它用重复网格组织大量水母，用 sphere SDF 布尔构造伞体，用极坐标重复和线段距离场生成触须，再用局部体积采样、表面放射纹、菲涅尔反射、蓝绿色水体雾和光束背景表现半透明发光生物在深海中漂浮的效果。 在学习地图里，它适合作为“半透明生物材质”的核心案例。它比普通... |
| Rock-Paper-Scissor-4D | 四通道循环反应扩散反馈系统 | `4sK3RD` | Flexi | 385 | [doc](../../deep-generated/shaders/4sK3RD-Rock-Paper-Scissor-4D.md) | 一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。 |
| Interstellar | 高效的星场穿越效果 | `Xdl3D2` | TekF | 383 | [doc](../../deep-generated/shaders/Xdl3D2-Interstellar.md) | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。 在学习地图里，它... |
| Generators | 抽象科幻发生器场景 | `Xtf3Rn` | Kali | 373 | [doc](../../deep-generated/shaders/Xtf3Rn-Generators.md) | 一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。 |
| Glitch transform | 物体驱动的 glitch 变形 shader | `XtyXzW` | tdhooper | 363 | [doc](../../deep-generated/shaders/XtyXzW-Glitch_transform.md) | 一个物体驱动的 glitch 变形 shader。它用 SDF 在十二面体和二十面体之间分层 morph，并把 glitch 概率绑定到模型命中结果，让块状位移、局部时间冻结和条纹高亮随模型一起运动。 |
| Magnetismic | 扭曲磁场感的体积云 shader | `XlB3zV` | nimitz | 359 | [doc](../../deep-generated/shaders/XlB3zV-Magnetismic.md) | 一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。 |
| Supernova remnant | 超新星残骸体积云渲染器 | `MdKXzc` | Duke | 358 | [doc](../../deep-generated/shaders/MdKXzc-Supernova_remnant.md) | 一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。 |
| Abstract Glassy Field | 发热玻璃 blob 通道 | `4ttGDH` | Shane | 357 | [doc](../../deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) | 一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| English Lane | 无限英式乡间小路场景系统 | `fsXXzX` | blackjero | 353 | [doc](../../deep-generated/shaders/fsXXzX-English_Lane.md) | 一个无限英式乡间小路场景系统。它用可导的蜿蜒 lane 曲线生成道路和地块边界，在路径周围程序放置草、树篱、灌木、松树和墙体，并通过行走到飞行的相机循环、球壳云层、阴影和多帧重投影合成出可漫游的乡村景观。 |
| Noise Contour | 多 pass 非真实感轮廓渲染 | `MscSzf` | candycat | 348 | [doc](../../deep-generated/shaders/MscSzf-Noise_Contour.md) | 一个多 pass 非真实感轮廓渲染。它先 raymarch SDF 场景并输出法线、深度和漫反射，再用法线/深度差做边缘检测，最后通过噪声和三角波扰动采样轮廓，生成卡通铅笔线和块面阴影。 |
| Trailing the Twinkling Tunnel .. | 极简 gyroid 隧道 audiovis shader | `WfcGWj` | mrange | 335 | [doc](../../deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) | 一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。 |
| Raymarched Hexagonal Truchet | 把六边形 Truchet 图案 raymarch 成浮雕表面的... | `4td3zj` | Shane | 332 | [doc](../../deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) | 一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。 |
| Inside the mandelbulb II | CC0 的玻璃 Mandelbulb 内外边界渲染 | `mtScRc` | mrange | 330 | [doc](../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) | 一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pas... |
| Pacman Game | 在 Shadertoy 多 pass 中实现的完整 Pacma... | `Ms3XWN` | iq | 327 | [doc](../../deep-generated/shaders/Ms3XWN-Pacman_Game.md) | 一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。 |
