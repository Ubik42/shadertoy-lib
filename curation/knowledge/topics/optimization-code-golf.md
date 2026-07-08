# Optimization / Code Golf

- Topic ID: `optimization-code-golf`
- Indexed shaders: 142
- Query: `npm run knowledge:query -- --topic=optimization-code-golf --limit=12`

## Learning Use

适合学习 Shadertoy 里常见的压缩表达和性能技巧。

## Scope

短代码、分支优化、循环预算、近似公式和性能取舍。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Raymarching - Primitives | SDF/raymarching 基元图鉴 | `Xds3zN` | iq | 1671 | [doc](../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 |
| Protean clouds | 完全程序化的三维体积云/星云 shader | `3l23Rh` | nimitz | 1578 | [doc](../../deep-generated/shaders/3l23Rh-Protean_clouds.md) | 一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。 |
| Creation by Silexars | 极简 demoscene 风格的抽象光学 shader | `XsXXDn` | Danguafer | 1351 | [doc](../../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 |
| Very fast procedural ocean | 追求速度的程序海面 shader | `MdXyzX` | afl_ext | 685 | [doc](../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md) | 一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。 |
| Selfie Girl | 复杂的程序化角色 SDF shader | `WsSBzh` | iq | 649 | [doc](../../deep-generated/shaders/WsSBzh-Selfie_Girl.md) | 一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动... |
| Zippy Zaps [394 Chars] | 394 字符级别的压缩闪电 shader | `XXyGzh` | SnoopethDuckDuck | 638 | [doc](../../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) | 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 |
| spilled | 用反馈纹理做出的快速黏稠流体 shader | `MsGSRd` | flockaroo | 623 | [doc](../../deep-generated/shaders/MsGSRd-spilled.md) | 一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合... |
| [SH17C] Physically Based Shading | 完整的 PBR 教学 shader/课件 | `4sSfzK` | knarkowicz | 618 | [doc](../../deep-generated/shaders/4sSfzK-_SH17C_Physically_Based_Shading.md) | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、... |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Chimera's Breath | 带 vorticity confinement 的实时 2D... | `4tGfDW` | nimitz | 489 | [doc](../../deep-generated/shaders/4tGfDW-Chimera_s_Breath.md) | 一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vor... |
| Ether | 极简体积距离场练习 | `MsjSW3` | nimitz | 481 | [doc](../../deep-generated/shaders/MsjSW3-Ether.md) | 一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。 |
| [2TC 15] Mystery Mountains | 极限压缩的程序化山脉 shader | `llsGW7` | Dave_Hoskins | 458 | [doc](../../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) | 一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。 |
| Demo - Volumetric Lines | 音乐同步的体积线 demo | `4slGz4` | iq | 406 | [doc](../../deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) | 一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“... |
| Where the River Goes | 河流地形与水流渲染器 | `Xl2XRW` | P_Malin | 399 | [doc](../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md) | 一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。 |
| Interstellar | 高效的星场穿越效果 | `Xdl3D2` | TekF | 383 | [doc](../../deep-generated/shaders/Xdl3D2-Interstellar.md) | 一个高效的星场穿越效果。它把空间压成二维网格，每个网格单元用噪声决定一颗星在 z 方向的位置，再沿视线步进这些格子，让星点随时间向镜头滚动，形成类似穿越星际隧道的速度感。 |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。 在学习地图里，它... |
| Singularity [381] | 极短公式写成的旋转黑洞视觉 | `3csSWB` | Xor | 370 | [doc](../../deep-generated/shaders/3csSWB-Singularity_381_.md) | 一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。 |
| Supernova remnant | 超新星残骸体积云渲染器 | `MdKXzc` | Duke | 358 | [doc](../../deep-generated/shaders/MdKXzc-Supernova_remnant.md) | 一个超新星残骸体积云渲染器。它在球形体积内叠加盘状密度、fbm 和螺旋噪声，沿射线累积橙红色发光尘埃与亮核，再通过半径调色和 filmic tone mapping 表现爆炸后残留的丝状星云。 |
| Greek Temple | 程序希腊神庙场景 | `ldScDh` | iq | 357 | [doc](../../deep-generated/shaders/ldScDh-Greek_Temple.md) | 一个程序希腊神庙场景。它用 SDF 重复柱廊、台阶、屋顶和石块，用纹理地形和 false perspective 构造远处海岛，再通过手工调制的太阳、AO、反弹光、阴影和天空雾把建筑合成到暖色山海景观中。 |
| iResolution, iMouse, iDate, etc | Shadertoy 调试与工具面板 | `llySRh` | FabriceNeyret2 | 356 | [doc](../../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) | 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 |
| Neural Stanford Bunny (5 kb) | 用隐式神经网络压缩的 Stanford Bunny | `wtVyWK` | blackle | 350 | [doc](../../deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) | 一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。 |
| Brush Experiment 3 | 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | `ltj3Wc` | 104 | 340 | [doc](../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 |
| Hot Shower | 短小的热流冲刷行星 shader | `4lf3Rj` | Kali | 328 | [doc](../../deep-generated/shaders/4lf3Rj-Hot_Shower.md) | 一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。 |
| Neon Lit Hexagons | 实时 raymarch 的霓虹六边形科幻地面 | `MsVfz1` | Shane | 325 | [doc](../../deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md) | 一个实时 raymarch 的霓虹六边形科幻地面。它用重复 hex cell 生成不同高度的金属柱体和嵌入式发光薄层，在主 raymarch 中累积发光距离场，再用软阴影、AO、纹理 bump、环境光和雾化做出低视角的赛博地面镜头。 |
| Sphere Gears | 高度优化的球面齿轮 SDF shader | `tt2XzG` | iq | 295 | [doc](../../deep-generated/shaders/tt2XzG-Sphere_Gears.md) | 一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。 |
| Dust [417 Chars] | 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | `cdG3Wd` | Xor | 294 | [doc](../../deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) | 一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass 只显示反馈结果。最终画面像一张高噪点、高对比的体积光废... |
| Fractured Orb | 碎裂透明球体 shader | `ttycWW` | tdhooper | 268 | [doc](../../deep-generated/shaders/ttycWW-Fractured_Orb.md) | 一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。 |
| Viscous Fingering | 流体感连续元胞自动机 shader | `Xst3Dj` | cornusammonis | 264 | [doc](../../deep-generated/shaders/Xst3Dj-Viscous_Fingering.md) | 一个流体感连续元胞自动机 shader。它在反馈缓冲中用 3x3 邻域计算 laplacian、curl 和 divergence，再把局部状态旋转和扩散，最终把状态法线的 z 分量显示成黑白 viscous fingering 图案。 |
| Just another cube | 极简但完整的发光圆角立方体 raymarch shader | `3XdXRr` | mrange | 252 | [doc](../../deep-generated/shaders/3XdXRr-Just_another_cube.md) | 一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。 |
| ballpoint sketch | 粒子笔尖驱动的圆珠笔速写 shader | `ldtcWS` | flockaroo | 240 | [doc](../../deep-generated/shaders/ldtcWS-ballpoint_sketch.md) | 一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。 |
| Sunset [280] | 极短代码的日落云带 raymarch shader | `wXjSRt` | Xor | 239 | [doc](../../deep-generated/shaders/wXjSRt-Sunset_280_.md) | 一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。 |
| Cosmic [256 Chars] | 256 字符级别的彩色宇宙轨道 shader | `msjXRK` | Xor | 237 | [doc](../../deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) | 一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。 |
| Mouse-Paint Eroded Mountains | 可鼠标绘制的实时侵蚀山地 shader | `sf23W1` | runevision | 237 | [doc](../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) | 一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。 |
| Turn n' Burn | 多 pass 飞行演示 shader | `MlscWX` | ingagard | 236 | [doc](../../deep-generated/shaders/MlscWX-Turn_n_Burn.md) | 一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。 |
| Descent 3D | 基于 grid marching 的程序化霓虹城市俯冲 shader | `wdfGW4` | mhnewman | 232 | [doc](../../deep-generated/shaders/wdfGW4-Descent_3D.md) | 一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城市格子求交，再叠加紫蓝雾和水平光束，形成高速下降穿楼群的赛博夜景。 |
| Noise - value - 3D | MIT 许可的 3D value noise 教程 shader | `4sfGzS` | iq | 227 | [doc](../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。 |
| [SH17A] Tiny Clouds | 极短体积云 shader | `lsBfDz` | stubbe | 227 | [doc](../../deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) | 一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。 |
| glyphspinner | 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | `XsVcDy` | mattz | 224 | [doc](../../deep-generated/shaders/XsVcDy-glyphspinner.md) | 一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。 |
| [SH18] The Eye | 程序化眼部特写 | `MsKBDG` | knarkowicz | 219 | [doc](../../deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) | 一个程序化眼部特写。它用 SDF 拼出脸部和眼球结构，用折射 raymarch 找虹膜位置，再叠加虹膜噪声、血丝、皮肤 bump、环境反射、眨眼动画和后期色差，形成接近写实的单眼近景。 |
| 1D, 2D & 3D Value Noise | value noise 教学 shader | `4dS3Wd` | morgan3d | 218 | [doc](../../deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) | 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 |
| Physically-based SDF | 极简 SDF 场景上的 PBR 管线示例 | `XlKSDR` | romainguy | 217 | [doc](../../deep-generated/shaders/XlKSDR-Physically-based_SDF.md) | 一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。 |
| Fast Thin-Film Interference | 快速薄膜干涉和色散模拟 shader | `ld3SDl` | cornusammonis | 214 | [doc](../../deep-generated/shaders/ld3SDl-Fast_Thin-Film_Interference.md) | 一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。 |
| Weird Truchet / New Keyboard | log-polar Truchet 图案练习 | `4ccfRn` | byt3_m3chanic | 213 | [doc](../../deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) | 一个 log-polar Truchet 图案练习。作者把随机旋转的 2D tile、黑色描边和多层色相叠加送进极坐标/对数坐标变换，生成像彩色拼块隧道一样向中心卷入的键盘练习 shader。 |
| Lonely Waters | 轻量程序海洋 shader | `NlKGWK` | Tater | 209 | [doc](../../deep-generated/shaders/NlKGWK-Lonely_Waters.md) | 一个轻量程序海洋 shader。它用多方向 choppy 波高度场做水面，用导数近似法线，再把天空反射、Fresnel、夸张的太阳透射高光和距离雾混合，形成粉紫落日下的快速海面场景。 |
| [SH18] Woman | 固定视角的程序人体雕塑 shader | `4tdcWS` | reinder | 207 | [doc](../../deep-generated/shaders/4tdcWS-_SH18_Woman.md) | 一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。 |
| Dual 3D Truchet Tiles | 高密度 3D Truchet 管道迷宫 | `4l2cD3` | Shane | 205 | [doc](../../deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md) | 一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。 |
| Stars and galaxy | CC0 的程序星空与银河背景 shader | `stBcW1` | mrange | 196 | [doc](../../deep-generated/shaders/stBcW1-Stars_and_galaxy.md) | 一个 CC0 的程序星空与银河背景 shader。它用球面天空坐标、hash 星点、fbm 星云和 ACES 调色组合出带经纬网格、星团和大气渐变的天文视觉，可作为无贴图太空背景和星图式 UI 的参考。 |
| Sphere FBM | 用 sphere fields 构造 FBM 距离场的 SDF 示例 | `Ws3XWl` | iq | 192 | [doc](../../deep-generated/shaders/Ws3XWl-Sphere_FBM.md) | 一个用 sphere fields 构造 FBM 距离场的 SDF 示例。它不是对实体表面做噪声 displacement，而是把多尺度球场作为有界距离场逐层雕刻，因此孔洞细节仍可被 raymarch 和阴影正确处理。 |
| Branchless Voxel Raycasting | branchless DDA 体素 raycaster | `4dX3zl` | fb39ca4 | 188 | [doc](../../deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) | 一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。 |
| LEGO Denoising | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”... | `msG3zG` | Mathis | 188 | [doc](../../deep-generated/shaders/msG3zG-LEGO_Denoising.md) | 这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计... |
