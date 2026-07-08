# Audio / Sound

- Topic ID: `audio-sound`
- Indexed shaders: 105
- Query: `npm run knowledge:query -- --topic=audio-sound --limit=12`

## Learning Use

适合研究 Shadertoy 把音频也当 shader 生成或驱动画面的方式。

## Scope

Sound pass、GPU 合成音乐、频谱输入和音画同步。

## Recommended Entries

| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |
|---|---|---|---|---:|---|---|
| Fractal Land | 卡通化分形飞行场景 | `XsBXWt` | Kali | 1067 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) | 一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。 |
| Hash without Sine | 跨平台 hash 函数工具 shader | `4djSRW` | Dave_Hoskins | 746 | [doc](../../deep-generated/shaders/4djSRW-Hash_without_Sine.md) | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。 |
| The Universe Within | 音乐响应的抽象网络飞行 shader | `lscczl` | BigWIngs | 645 | [doc](../../deep-generated/shaders/lscczl-The_Universe_Within.md) | 一个音乐响应的抽象网络飞行 shader。它在多层缩放网格中为每个 cell 生成漂移节点，连接邻近节点形成发光线网，再通过层级缩放和淡入淡出制造穿越神经网络/星际图谱的感觉。适合学习程序节点图、线段距离绘制、多层视差和音频驱动 glow。 |
| [NV15] Space Curvature | 空间弯曲主题的科幻 shader | `llj3Rz` | iq | 642 | [doc](../../deep-generated/shaders/llj3Rz-_NV15_Space_Curvature.md) | 一个空间弯曲主题的科幻 shader。它解析追踪中央行星，raymarch 一个被球体质量压弯的网格平面，并用程序星云、星点、表面噪声和分析大气辉光组合出“引力弯曲空间”的可视化。适合学习解析 raytrace 与 raymarch 混合、程序星空、球体大气边缘和 VR 入口。 |
| Simplicity Galaxy | 音乐响应的分形星云 shader | `MslGWN` | CBS | 603 | [doc](../../deep-generated/shaders/MslGWN-Simplicity_Galaxy.md) | 一个音乐响应的分形星云 shader。它用反复 abs(p)/r^2 的分形迭代生成两层可视差滚动的星云密度，再用随机哈希撒星点，音频频段参与颜色和亮度。适合学习简单分形星云、视差层叠和音频驱动宇宙背景。 |
| 20221105_inercia intended one | livecoding/音乐主题的程序化电子控制台 shader | `cs2GWD` | 0b5vr | 559 | [doc](../../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) | 一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。 |
| Music - Pirates | 以程序音乐为核心的 shader | `ldXXDj` | iq | 558 | [doc](../../deep-generated/shaders/ldXXDj-Music_-_Pirates.md) | 一个以程序音乐为核心的 shader。图像部分绘制月夜海面作为背景，声音部分用紧凑的 duration 宏和两个多声音轨合成 Pirates 风格旋律。适合学习 Shadertoy Sound pass、紧凑乐谱编码、多声部程序编曲和音乐可视背景搭配。 |
| [SIG15] Mario World 1-1 | 完整的单 shader NES Mario 1-1 复刻 | `XtlSD7` | knarkowicz | 536 | [doc](../../deep-generated/shaders/XtlSD7-_SIG15_Mario_World_1-1.md) | 一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。 |
| Cubescape | 音乐响应的圆角方块地景 shader | `Msl3Rr` | iq | 497 | [doc](../../deep-generated/shaders/Msl3Rr-Cubescape.md) | 一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动... |
| Main Sequence Star | 音乐响应的程序化恒星 | `4dXGR4` | flight404 | 482 | [doc](../../deep-generated/shaders/4dXGR4-Main_Sequence_Star.md) | 一个音乐响应的程序化恒星。它不做真实体积或球体求交，而是在屏幕空间用极坐标噪声生成日冕，用纹理扰动填充星体表面，再把音乐频段映射到亮度和半径上，形成一颗会随声音轻微呼吸的主序星。 |
| Planet Shadertoy | 程序化行星飞行 demo | `4tjGRh` | reinder | 481 | [doc](../../deep-generated/shaders/4tjGRh-Planet_Shadertoy.md) | 一个程序化行星飞行 demo。它把球体相交、体积大气散射、程序化海面、IQ 地形高度场、环带小行星、星空和风声音效组合在一起，让相机从太空视角逐渐接近行星表面。它适合作为“复杂 shader 场景如何分模块组织”的案例。 |
| Xyptonjtroz | 外星尘雾地表场景 | `4ts3z2` | nimitz | 453 | [doc](../../deep-generated/shaders/4ts3z2-Xyptonjtroz.md) | 一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。 |
| Remnant X | 带音乐的分形机械飞行场景 | `4sjSW1` | Dave_Hoskins | 438 | [doc](../../deep-generated/shaders/4sjSW1-Remnant_X.md) | 一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。 |
| Demo - Volumetric Lines | 音乐同步的体积线 demo | `4slGz4` | iq | 406 | [doc](../../deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md) | 一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“... |
| Tree in the wind | 全程序的风中枫树场景 | `tdjyzz` | Maurogik | 378 | [doc](../../deep-generated/shaders/tdjyzz-Tree_in_the_wind.md) | 一个全程序的风中枫树场景。它用 SDF 和空间重复构造树干、枝条、枫叶树冠、飘落叶片和地面落叶，再用太阳阴影图、体积雾、昼夜循环、材质分支光照和 TAA 表现一棵被风和时间影响的树。适合学习程序植物、自然场景多 pass 组织和“几何 + 光照 + 时间”如何一起建立风景感。 在学习地图里，它... |
| Frozen wasteland | 寒冷荒原 raymarch 场景 | `Xls3D2` | Dave_Hoskins | 365 | [doc](../../deep-generated/shaders/Xls3D2-Frozen_wasteland.md) | 一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。 |
| iResolution, iMouse, iDate, etc | Shadertoy 调试与工具面板 | `llySRh` | FabriceNeyret2 | 356 | [doc](../../deep-generated/shaders/llySRh-iResolution_iMouse_iDate_etc.md) | 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 |
| oilArt | 把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成... | `lsKGDW` | and | 349 | [doc](../../deep-generated/shaders/lsKGDW-oilArt.md) | 一个把图像藏进 mp3 音频流、再在 Shadertoy 中恢复成油画画面的工程实验。Buffer A/B 从两路音频流中做 pilot 采样率检测、windowed-sinc 重采样、频带相位解码和 DCT packet 定位；Buffer C 选择更可靠的解码结果并做 JPEG-like... |
| sound - acid jam | 完整的 Shadertoy Sound pass acid t... | `ldfSW2` | srtuss | 336 | [doc](../../deep-generated/shaders/ldfSW2-sound_-_acid_jam.md) | 一个完整的 Shadertoy Sound pass acid techno 小合成器。Sound 端用纯 GLSL 生成 303 风格低音线、909 倾向底鼓、开镲、噪声特效和带 echo 的高音线；Image 端用 SDF 按钮、旋钮、电路线和点阵示波器画出同步的硬件面板。它展示了 Sha... |
| Trailing the Twinkling Tunnel .. | 极简 gyroid 隧道 audiovis shader | `WfcGWj` | mrange | 335 | [doc](../../deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) | 一个极简 gyroid 隧道 audiovis shader。Image pass 用紧凑的距离函数 raymarch 周期性曲面，并通过深度扭转、镜像反射、暖色调光照和雾化做出发光洞穴隧道；Sound pass 用短小表达式补上同步音轨。 |
| Sphere Gears | 高度优化的球面齿轮 SDF shader | `tt2XzG` | iq | 295 | [doc](../../deep-generated/shaders/tt2XzG-Sphere_Gears.md) | 一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。 |
| [SH16C] Voxel Game | 在 Shadertoy 多 pass 中运行的微型 Minec... | `MtcGDH` | fb39ca4 | 289 | [doc](../../deep-generated/shaders/MtcGDH-_SH16C_Voxel_Game.md) | 一个在 Shadertoy 多 pass 中运行的微型 Minecraft-like 体素引擎。Buffer A 保存玩家输入、物理和选择状态，Buffer B 在二维反馈纹理里生成和维护三维 voxel 世界与光照，Buffer C 生成方块纹理图集，Buffer D 用 DDA rayca... |
| Then and Before - PC4k by Altair | PC 4k intro 式的灰阶多场景 madtracing... | `3ddGzn` | KK | 275 | [doc](../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | 一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marchi... |
| Circuits | 短小的 2D 分形线路 shader | `XlX3Rj` | Kali | 264 | [doc](../../deep-generated/shaders/XlX3Rj-Circuits.md) | 一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。 |
| [SH16B] WIP: Warp Tunnel | 音乐驱动的太空 warp tunnel shader | `XtdGR7` | stubbe | 259 | [doc](../../deep-generated/shaders/XtdGR7-_SH16B_WIP_Warp_Tunnel.md) | 一个音乐驱动的太空 warp tunnel shader。它用随 z 摆动的隧道中心和音频 FFT 调制半径，把三臂角向波纹渲染成紫金色液态管壁，并叠加星云背景、行星反射和镜头 flare。 |
| Power (Chainsaw Man) | 用 2D SDF 分层绘制的 Power 角色肖像 shader | `cljGR3` | panna_pudi | 257 | [doc](../../deep-generated/shaders/cljGR3-Power_Chainsaw_Man_.md) | 一个用 2D SDF 分层绘制的 Power 角色肖像 shader。它把动漫头像拆成头发、脸、嘴、牙齿、身体和液滴等矢量层，通过 Bezier 距离场、遮罩和 alpha 合成还原粗黑描边的手绘插画效果。 |
| Robin | 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | `4tl3RM` | Dave_Hoskins | 254 | [doc](../../deep-generated/shaders/4tl3RM-Robin_.md) | 一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。 |
| Pegasus Galaxy | 4k intro 风格的银河生成 shader | `lty3Rt` | frankenburgh | 244 | [doc](../../deep-generated/shaders/lty3Rt-Pegasus_Galaxy.md) | 一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。 |
| prism liquid | 透明棱镜与液滴的 raymarch 小品 | `WtSBzh` | louis_C | 241 | [doc](../../deep-generated/shaders/WtSBzh-prism_liquid.md) | 一个透明棱镜与液滴的 raymarch 小品。它用角向重复、球/胶囊 smooth min 生成液态玻璃形体，再在命中时翻转内外侧并折射射线，配合天空反射、景深感和声音 pass，形成柔和的 prism liquid 画面。 |
| [SH17B] Pixel Shader Dungeon | 这是一个完整的 shader 回合制地牢游戏 | `Xs2fWD` | knarkowicz | 236 | [doc](../../deep-generated/shaders/Xs2fWD-_SH17B_Pixel_Shader_Dungeon.md) | 这是一个完整的 shader 回合制地牢游戏。它把游戏状态编码进反馈 buffer 的少量 texel，用 Buffer A 更新规则和敌人回合，用 Buffer B 保存可变化地图，用 Buffer C/D 绘制背景和前景 sprite，最后在 Image pass 合成 fog-of-wa... |
| Homeward | 多 pass 峡谷飞行短片 shader | `Xllfzl` | Dave_Hoskins | 235 | [doc](../../deep-generated/shaders/Xllfzl-Homeward.md) | 一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。 |
| Danger Noodle | 纯 SDF 建模的近景蛇头 shader | `wlVSDK` | BigWIngs | 233 | [doc](../../deep-generated/shaders/wlVSDK-Danger_Noodle.md) | 一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。 |
| Fluid Mosaic | 流体驱动的自修复 Voronoi 粒子 shader | `MlVfDR` | wyatt | 232 | [doc](../../deep-generated/shaders/MlVfDR-Fluid_Mosaic.md) | 一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生... |
| [SH16B] Speed Drive 80 | 复古未来高速驾驶 demo shader | `4ldGz4` | knarkowicz | 228 | [doc](../../deep-generated/shaders/4ldGz4-_SH16B_Speed_Drive_80.md) | 一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。 |
| The Inversion Machine | 带程序化声音的空间反演机器 shader | `4dsGD7` | Kali | 227 | [doc](../../deep-generated/shaders/4dsGD7-The_Inversion_Machine.md) | 一个带程序化声音的空间反演机器 shader。它用 p/dot(p,p) 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。 |
| [SH17A] Tiny Clouds | 极短体积云 shader | `lsBfDz` | stubbe | 227 | [doc](../../deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md) | 一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。 |
| Star Nursery | 基于 IQ Clouds 的星云育星区 shader | `XsfGzH` | Dave_Hoskins | 224 | [doc](../../deep-generated/shaders/XsfGzH-Star_Nursery.md) | 一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。 |
| Miracle Snowflakes | 带静音 sound 草稿遗留的雪花场景 shader | `Xsd3zf` | foxes | 222 | [doc](../../deep-generated/shaders/Xsd3zf-Miracle_Snowflakes.md) | 一个带静音 sound 草稿遗留的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中；sound pass 保留了歌曲改编和合成器结构，但当前版本实际未输出音乐。 |
| starDust | 很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 AN... | `4sSSWz` | and | 221 | [doc](../../deep-generated/shaders/4sSSWz-starDust.md) | 一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。 |
| Input - Sound | Shadertoy 声音输入教学 shader | `Xds3Rr` | iq | 219 | [doc](../../deep-generated/shaders/Xds3Rr-Input_-_Sound.md) | 一个 Shadertoy 声音输入教学 shader。它读取 512x2 音频纹理的第一行作为 FFT 频谱、第二行作为 waveform，并把频谱转成彩色竖条，把 waveform 叠成白色曲线。适合学习 Shadertoy 音频输入契约、texelFetch 离散采样和最小音频可视化结构。 |
| Giant Ventifacts Of Calientis V | 一幅程序化科幻沙漠插画 | `7dGfWW` | msm01 | 219 | [doc](../../deep-generated/shaders/7dGfWW-Giant_Ventifacts_Of_Calientis_V.md) | 一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。 |
| Neptune Racing | 带声音的外星地形竞速飞行 shader | `XtX3Rr` | Dave_Hoskins | 218 | [doc](../../deep-generated/shaders/XtX3Rr-Neptune_Racing.md) | 一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。 |
| pixelScreen | LED 屏幕音频可视化与 bloom 管线 | `XdG3Wc` | and | 216 | [doc](../../deep-generated/shaders/XdG3Wc-pixelScreen.md) | 一个 LED 屏幕音频可视化与 bloom 管线。shader 把音乐频谱沿 Hilbert curve 映射成像素屏内容，再通过多级降采样生成 bloom 和 anamorphic flare，最终叠加色差、噪声、logo 和 tone mapping。 |
| Sunset Drive Unlimited | Shadertoy 内的可玩 synthwave endles... | `wtS3W3` | spolsh | 212 | [doc](../../deep-generated/shaders/wtS3W3-Sunset_Drive_Unlimited.md) | 一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。 |
| Morning Commute | 清晨列车通勤场景 | `wdKBz1` | XT95 | 212 | [doc](../../deep-generated/shaders/wdKBz1-Morning_Commute.md) | 一个清晨列车通勤场景。shader 用 SDF/raymarch 搭出车厢、窗外城市和电车线，再用独立 buffer 计算穿窗 godrays、远景模糊、色差与调色，形成坐在车厢里看日出的氛围。 |
| Blueprint of the Architekt | 音乐驱动的蓝图风 raymarch | `4tySDW` | s23b | 205 | [doc](../../deep-generated/shaders/4tySDW-Blueprint_of_the_Architekt.md) | 一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。 |
| Weather | 快速海上天气 shader | `4dsXWn` | Dave_Hoskins | 204 | [doc](../../deep-generated/shaders/4dsXWn-Weather.md) | 一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。 |
| [NV15] Impact | 包含自生成音频的行星撞击短片 | `ltj3zR` | cabbibo | 196 | [doc](../../deep-generated/shaders/ltj3zR-_NV15_Impact.md) | 一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。 |
| E1M1 - Hangar | 用 GLSL 复刻 Doom E1M1 起始房间的 shader | `lsSXzD` | P_Malin | 195 | [doc](../../deep-generated/shaders/lsSXzD-E1M1_-_Hangar.md) | 一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。 |
| Hexagone | 音频反应的六角线网 shader | `wsl3WB` | BigWIngs | 192 | [doc](../../deep-generated/shaders/wsl3WB-Hexagone.md) | 一个音频反应的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过 XOR 组合多组邻近六角，再把音频和时间映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。 |
