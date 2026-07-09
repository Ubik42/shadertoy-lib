# Fractal / Folding

- Topic ID: `fractal-folding`
- Indexed shaders: 215
- Query: `npm run knowledge:query -- --topic=fractal-folding --limit=12`

## Learning Use

适合学习少量公式如何通过迭代和折叠生成复杂形体。

## Scope

Mandelbulb、Julia、Menger、Apollonian、IFS、空间折叠和迭代构型。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Raymarching - Primitives | SDF/raymarching 基元图鉴 | `Xds3zN` | iq | 1671 | [doc](../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 |
| Creation by Silexars | 极简 demoscene 风格的抽象光学 shader | `XsXXDn` | Danguafer | 1351 | [doc](../../deep-generated/shaders/XsXXDn-Creation_by_Silexars.md) | 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 |
| Star Nest | 体积化的 kaliset 分形星云 shader | `XlfGRj` | Kali | 1172 | [doc](../../deep-generated/shaders/XlfGRj-Star_Nest.md) | 一个体积化的 kaliset 分形星云 shader。它沿视线多步采样，每个采样点再做多次折叠迭代，把迭代变化量累积为星尘密度和亮点强度。视觉上接近深空星团照片：大量微小星点、暗尘埃和蓝白高亮云核。适合学习“分形公式如何变成体积星云”。 |
| Shader Art Coding Introduction | shader art 入门型发光图案 | `mtyGWy` | kishimisu | 1070 | [doc](../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 |
| Fractal Land | 卡通化分形飞行场景 | `XsBXWt` | Kali | 1067 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) | 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 |
| Playing marble | 玻璃弹珠/大理石球 shader | `MtX3Ws` | guil | 794 | [doc](../../deep-generated/shaders/MtX3Ws-Playing_marble.md) | 一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。 |
| 2D Clouds | 轻量 2D 程序云 shader | `4tdSWr` | drift | 721 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) | 一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。 |
| fractal pyramid | 短小的分形 raymarch shader | `tsXBzS` | bradjamesgrant | 668 | [doc](../../deep-generated/shaders/tsXBzS-fractal_pyramid.md) | 一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。 |
| Zippy Zaps [394 Chars] | 394 字符级别的压缩闪电 shader | `XXyGzh` | SnoopethDuckDuck | 638 | [doc](../../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) | 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 |
| Simplicity Galaxy | 音乐响应的分形星云 shader | `MslGWN` | CBS | 603 | [doc](../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) | 一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。 |
| Palettes | 余弦调色板公式演示 shader | `ll2GD3` | iq | 584 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 |
| Octagrams | 短小的 octagram/arabesque 风格 rayma... | `tlVGDt` | whisky_shusuky | 535 | [doc](../../deep-generated/shaders/tlVGDt-Octagrams.md) | 一个短小的 octagram/arabesque 风格 raymarch shader。它在重复空间中组合旋转 SDF box，形成对称八角星和方块阵列，并沿射线按距离指数累积蓝紫色发光。适合学习重复空间、SDF 图案组合和非表面式 glow raymarch。 |
| Geodesic tiling | 基于二十面体折叠的球面测地线铺砖 shader | `llVXRd` | tdhooper | 481 | [doc](../../deep-generated/shaders/llVXRd-Geodesic_tiling.md) | 一个基于二十面体折叠的球面测地线铺砖 shader。它把球面先分解到二十面体对称域，在局部三角面上生成 tile，再投影成均匀的球面网格，并用 SDF 光照和 glow 做成发光几何壳。 |
| Taste of Noise 7 | 有机噪声形态实验 | `NddSWs` | leon | 474 | [doc](../../deep-generated/shaders/NddSWs-Taste_of_Noise_7.md) | 一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。 |
| Let's self reflect | 多面体镜盒 shader | `XfyXRV` | mrange | 461 | [doc](../../deep-generated/shaders/XfyXRV-Let_s_self_reflect.md) | 一个多面体镜盒 shader。它用多面体域折叠生成对称外壳，再在外壳和内部球之间做多次反射/折射 raymarch，叠加边缘 glow、Beer 衰减和 ACES 调色，形成透明几何内部自我反射的视觉。 |
| [2TC 15] Mystery Mountains | 极限压缩的程序化山脉 shader | `llsGW7` | Dave_Hoskins | 458 | [doc](../../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md) | 一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。 |
| Phantom Star for CineShader | IFS box 体积幻影 shader | `ttKGDt` | kasari39 | 440 | [doc](../../deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) | 一个 IFS box 体积幻影 shader。它把周期空间、极角重复和反复折叠盒子组合成星形分形，再沿视线累积距离场附近的指数亮度，得到像冰晶、幻星或万花筒能量体一样的半透明画面。 |
| Remnant X | 带音乐的分形机械飞行场景 | `4sjSW1` | Dave_Hoskins | 438 | [doc](../../deep-generated/shaders/4sjSW1-Remnant_X.md) | 一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。 |
| Generators | 抽象科幻发生器场景 | `Xtf3Rn` | Kali | 373 | [doc](../../deep-generated/shaders/Xtf3Rn-Generators.md) | 一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。 |
| Digital Brain | Voronoi 科技网络纹理 | `4sl3Dr` | srtuss | 367 | [doc](../../deep-generated/shaders/4sl3Dr-Digital_Brain.md) | 一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。 |
| Neural Stanford Bunny (5 kb) | 用隐式神经网络压缩的 Stanford Bunny | `wtVyWK` | blackle | 350 | [doc](../../deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) | 一个用隐式神经网络压缩的 Stanford Bunny。它把 bunny 的 SDF 权重直接写成 GLSL 中的 mat4 和 sin 层，用 sphere tracing 命中隐式表面，再通过差分法线、反射和程序高光渲染出 5KB 级别的兔子模型。 |
| Wythoff explorer | Wythoff 构造交互探索器 | `Md3yRB` | mattz | 345 | [doc](../../deep-generated/shaders/Md3yRB-Wythoff_explorer.md) | 一个 Wythoff 构造交互探索器。它用 p/q/r 球面三角和反射折叠生成对称多面体，把顶点、边、面和球杆/面片距离函数组合成可 raymarch 的模型，并用多 pass 状态纹理实现可点击 GUI、参数调节和球面图示。 |
| Brush Experiment 3 | 把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验 | `ltj3Wc` | 104 | 340 | [doc](../../deep-generated/shaders/ltj3Wc-Brush_Experiment_3.md) | 一个把书法笔刷拆成“路径距离场 + 局部笔刷纹理”的 2D 实验。直线和圆弧都被映射到统一的笔画坐标，沿笔画方向用噪声纤维、鼠标可调的衰减曲线、纸面渗墨和随机污点混合颜色，生成带纸张质感的红黑水墨痕迹。 |
| Orbital Megastructure | 用单个 GLSL shader 程序化建模的轨道环形城市 | `WlKXzm` | otaviogood | 337 | [doc](../../deep-generated/shaders/WlKXzm-Orbital_Megastructure.md) | 一个用单个 GLSL shader 程序化建模的轨道环形城市。它通过 SDF raymarch 构造 8 公里级旋转环、中心舱、桁架、太阳能板、天线和随机城市块，再用程序化地球/大气环境和电影式光照强调尺度感。 |
| Mandelbrot Pattern Decoration | 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | `ttscWn` | Shane | 334 | [doc](../../deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) | 一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 z 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。 |
| Raymarched Hexagonal Truchet | 把六边形 Truchet 图案 raymarch 成浮雕表面的... | `4td3zj` | Shane | 332 | [doc](../../deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) | 一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。 |
| Inside the mandelbulb II | CC0 的玻璃 Mandelbulb 内外边界渲染 | `mtScRc` | mrange | 330 | [doc](../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) | 一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pas... |
| Hot Shower | 短小的热流冲刷行星 shader | `4lf3Rj` | Kali | 328 | [doc](../../deep-generated/shaders/4lf3Rj-Hot_Shower.md) | 一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。 |
| Oceanic | 早期 Shadertoy 程序海洋场景 | `4sXGRM` | frankenburgh | 324 | [doc](../../deep-generated/shaders/4sXGRM-Oceanic.md) | 一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。 |
| h e e e l i x | 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | `4sVczV` | tdhooper | 313 | [doc](../../deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md) | 一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。 |
| Mountains | 程序山脉/森林海岸地形 shader | `4slGD4` | Dave_Hoskins | 304 | [doc](../../deep-generated/shaders/4slGD4-Mountains.md) | 一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。 |
| Sphere Gears | 高度优化的球面齿轮 SDF shader | `tt2XzG` | iq | 295 | [doc](../../deep-generated/shaders/tt2XzG-Sphere_Gears.md) | 一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。 |
| Galaxy of Universes | 极简的分形星系 shader | `MdXSzS` | Dave_Hoskins | 294 | [doc](../../deep-generated/shaders/MdXSzS-Galaxy_of_Universes.md) | 一个极简的分形星系 shader：它沿屏幕伪深度模拟 90 层采样，在每层反复执行绝对值折叠和球面反演式公式，把空间拉成密集星尘，再用径向加速旋转、三通道能量累积和中心 smoothstep 亮核塑造旋涡星系。它适合学习短代码分形纹理如何被组织成可辨识宇宙景观。 |
| Dust [417 Chars] | 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | `cdG3Wd` | Xor | 294 | [doc](../../deep-generated/shaders/cdG3Wd-Dust_417_Chars_.md) | 一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass 只显示反馈结果。最终画面像一张高噪点、高对比的体积光废... |
| Fractal Flythrough | 程序分形建筑飞行 shader | `4s3SRN` | Shane | 293 | [doc](../../deep-generated/shaders/4s3SRN-Fractal_Flythrough.md) | 一个程序分形建筑飞行 shader：它用多尺度 fract 折叠空间，在网格中生成管网、面板和金属条，再用对象 ID 选择不同材质。raymarch 命中阈值随距离放宽，反射单独低步数追踪，最终形成高速穿越金属/木质分形隧道的画面。 |
| Full Spectrum Cyber | 赛博蜂巢隧道 shader | `XcXXzS` | Kali | 286 | [doc](../../deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md) | 一个赛博蜂巢隧道 shader：沿路径构造六边形墙面，并在中心放置一个带二十面体球面映射线框的反射物体。主射线与反射射线各 raymarch 一次，叠加 KIFS 折叠纹理、发光格线和粉紫色调，形成高亮的科幻空间。 |
| Exit the Matrix | Matrix 风格的 KIFS 体积空间 shader | `NlsXDH` | Kali | 283 | [doc](../../deep-generated/shaders/NlsXDH-Exit_the_Matrix.md) | 一个 Matrix 风格的 KIFS 体积空间 shader。背景通过路径局部坐标、镜像折叠和旋转生成绿色电路分形，中央放置一个旋转透明立方体；raymarch 过程中持续累积绿色/橙色 glow，而不是只在命中表面时着色。 |
| mandelbulb_ | 经典 power-8 Mandelbulb shader | `MdXSWn` | EvilRyu | 281 | [doc](../../deep-generated/shaders/MdXSWn-mandelbulb_.md) | 一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。 |
| Tribute to Marc-Antoine Mathieu | 用 SDF 构造的黑白建筑悖论 shader | `XlfBR7` | leon | 280 | [doc](../../deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) | 一个用 SDF 构造的黑白建筑悖论 shader。它把空间弯成环形墙体，再用重复、角向折叠和窗框 SDF 生成密集楼层和窗口，最终以高对比黑白渲染出 Marc-Antoine Mathieu 式的空间迷宫。 |
| Truchet + Kaleidoscope FTW | 把 Truchet tile 和万花筒折叠结合的装饰 shader | `7lKSWW` | mrange | 273 | [doc](../../deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) | 一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。 |
| fractal trees gif | 绿色有机分形树 shader | `llXfRr` | macbooktall | 272 | [doc](../../deep-generated/shaders/llXfRr-fractal_trees_gif.md) | 一个绿色有机分形树 shader。它用空间折叠和重复生成枝叶状距离场，再根据距离引入旋转变化，使分形结构在动画中形成层级错动；raymarch 和体积累积把它渲染成亮白天空下的植物云。 |
| ED-209 | 用 SDF 手工建模的 ED-209 机器人 shader | `wsGczG` | dean_the_coder | 271 | [doc](../../deep-generated/shaders/wsGczG-ED-209.md) | 一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。 |
| Menger Journey | 经典 Menger/KIFS 分形飞行 shader | `Mdf3z7` | Syntopia | 269 | [doc](../../deep-generated/shaders/Mdf3z7-Menger_Journey.md) | 一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。 |
| Circuits | 短小的 2D 分形线路 shader | `XlX3Rj` | Kali | 264 | [doc](../../deep-generated/shaders/XlX3Rj-Circuits.md) | 一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。 |
| Undulating Urchin | 彩色极坐标管束 shader | `332XWd` | ChunderFPV | 264 | [doc](../../deep-generated/shaders/332XWd-Undulating_Urchin.md) | 一个彩色极坐标管束 shader。它把空间转成角度和半径，按半径层生成随时间波动和旋转的细管，再用 raymarch 与彩虹相位着色渲染成发光、旋转、像海胆一样的有机刺球。 |
| Apollonian | 经典 Apollonian/Kleinian 分形 rayma... | `4ds3zn` | iq | 263 | [doc](../../deep-generated/shaders/4ds3zn-Apollonian.md) | 一个经典 Apollonian/Kleinian 分形 raymarch shader。它通过重复空间折叠和球反演生成无限多孔结构，用 orbit trap 控制金色材质和遮蔽，再用高步数距离估计和简单光照渲染出金属蜂窝般的分形空间。 |
| Spiraled Layers | 用 SDF 生成卷曲层片阵列的 raymarch shader | `Ns3XWf` | Tater | 250 | [doc](../../deep-generated/shaders/Ns3XWf-Spiraled_Layers.md) | 一个用 SDF 生成卷曲层片阵列的 raymarch shader。它把二维螺旋截面扩展成带厚度的 3D 卷层，通过坐标限制和重复铺满平台，再用柔和光照与 pastel 配色形成纸卷/螺旋地貌般的场景。 |
| Flux Core | CC0 的科幻能量核心 raymarch shader | `ltlSWf` | otaviogood | 243 | [doc](../../deep-generated/shaders/ltlSWf-Flux_Core.md) | 一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。 |
| Simplicity | 极简分形场 shader | `lslGWr` | JoshP | 240 | [doc](../../deep-generated/shaders/lslGWr-Simplicity.md) | 一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。 |
| Path traced GI | 多 buffer path traced GI 实验 | `Wt3XRX` | loicvdb | 237 | [doc](../../deep-generated/shaders/Wt3XRX-Path_traced_GI.md) | 一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与... |
