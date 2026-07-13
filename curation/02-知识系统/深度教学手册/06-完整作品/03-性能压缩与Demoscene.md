# 6.3 性能、压缩表达、Code Golf 与 Demoscene 技巧

[返回教学手册目录](../说明.md)

所属阶段：完整作品：风格、工程组织、性能与改写

学习短代码、高性价比近似、循环预算和视觉错觉。

## 学习定位

### 要掌握的概念

- code golf
- loop budget
- cheap approximation
- macro
- demoscene
- visual illusion

### 练习目标

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

### 读法

先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。

### 短代码与可读版分层读法

短代码 shader 的学习目标不是照抄，而是把压缩表达恢复成可迁移结构：

| 类型 | 代表案例 | 学习重点 |
|---|---|---|
| 4K intro 时间轴 | #557 MountainBytes、#645 Fantasy Escape、#184 Then and Before | 少量函数如何复用到多个场景，音乐/时间轴如何驱动镜头和场景切换。 |
| 发光体积短式 | #970 Phosphor 2、#1000 Nox、#792 Aurora | 距离反比累积、短循环扰动、`tanh` tone map 和中心/边缘亮度控制。 |
| 短码能量线 | #419 Glowing Fibers、#531 Rocaille、#161 Dust | 重复空间、细线阈值、glow accumulation 和色散如何在很少代码中成立。 |
| 压缩几何/材质 | #721 Primitive Portrait、#270 in my crawl space、#508 HellCarting | 少量 primitive、固定镜头、雾和遮挡如何隐藏几何简化。 |
| 需要展开重读的样本 | #746 One Way Trip、#869 The vanishing of Ashlar | 自动摘要容易只给大类标签，应回到源码恢复变量语义、循环和时间段。 |

#970 Phosphor 2 和 #1000 Nox 可以作为一对短代码体积案例：前者偏金色发光体积，后者偏灰白月夜雾洞；共同骨架都是基础距离/扰动、沿 ray 累积亮度、最后用 tone map 压缩高动态范围。学习时先写展开版，再考虑压缩。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc0） | 一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。 | [doc](../../../01-深读源文档/逐篇分析/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md) |
| #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_timeline_intro） | Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demosc… | [doc](../../../01-深读源文档/逐篇分析/7lcczj-_4k_Fantasy_Escape.md) |
| #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input） | Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedro… | [doc](../../../01-深读源文档/逐篇分析/ts2cWm-Primitive_Portrait.md) |
| #20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | [4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 box、frontocta、octaedge… | [doc](../../../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md) |
| #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅... | 已深读，已有二次复查记录（reviewed_visual_and_code） | One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 de 结合 pitpath、Mandelbox/Amazing Surface 风格 folding 和缩放生… | [doc](../../../01-深读源文档/逐篇分析/WlSSWV-One_Way_Trip.md) |
| #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。 | [doc](../../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md) |
| #773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 | [doc](../../../01-深读源文档/逐篇分析/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md) |
| #6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 已深读，已有二次复查记录（reviewed_visual_and_code_pc4k_timeline_madtracing_deep） | 一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 … | [doc](../../../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) |

### 横向比较顺序

- SDF 基元、布尔组合与 Raymarching：7 个。先读 #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 火焰、极光、闪电、等离子与能量线：7 个。先读 #462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#231 Shield [284] / 极短的科幻 hex shield shader、#726 Waveform [315] / 极短的霓虹波形 raymarch，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- 2D 形状函数、mask 与抗锯齿：4 个。先读 #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader、#238 Origami [318] / 318 字符级别的软阴影纸片 shader、#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader，比较局部坐标、距离函数、填充/描边、`fwidth` 或解析过滤，以及图案如何扩展成动画或材质。
- 云、雾、烟与体积积分：4 个。先读 #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本、#457 Aurora [399 chars] / 极短 volumetric godray 参考、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。
- 星空、星云、行星与宇宙尺度：4 个。先读 #5 Singularity [381] / 极短公式写成的旋转黑洞视觉、#728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch，比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa） | 一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。 | [doc](../../../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md) |

本章学习目标：学习短代码、高性价比近似、循环预算和视觉错觉。

## 本章技术分布

- Shader 数量：38
- 难度范围：1-5
- 角色结构：案例 29，参考 5，封顶 4
- 预览能力：完整可预览 38
- 整理质量：初次深读 38，二次复查 37，二次审计候选 32

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 38 |
| 技术实现/几何生成/SDF_Raymarching | 31 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 22 |
| 技术实现/渲染与材质/体积渲染 | 21 |
| 技术实现/渲染与材质/法线_阴影_AO | 18 |
| 技术实现/运行能力/依赖外部媒体 | 17 |
| 技术实现/程序信号/分形_空间折叠 | 15 |
| 技术实现/后处理/Bloom_Glow | 14 |
| 技术实现/程序信号/Hash_随机 | 13 |
| 技术实现/状态与模拟/反馈 Buffer | 13 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 11 |
| 技术实现/音视频与输入/纹理采样 | 10 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 基元、布尔组合与 Raymarching（7）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g... | 4 | 参考 | 用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。；把多个光照方向或采样类别暂存在 RGB 通道，最终 pa… |
| #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader | 4 | 案例 | 路径函数可以从噪声纹理采样，快速得到比纯三角函数更不规则的轨道。；对隧道飞行效果，重复单元加沿 ray 累计颜色比完整建模更省代码。；music stream 即使只做轻量调制，… |
| #716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader | 5 | 封顶 | demoscene 风格可以用少量 SDF 基元加时间阈值制造多个镜头段落。；墙面 pattern 和几何 map 放在同一距离场里，能让纹理随空间稳定附着。；灰度调色配合强顶灯… |
| #945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF | 4 | 案例 | 旋转体对象可以用二维轮廓距离生成，大幅减少建模数据量。；整数打包控制点适合 shader toy/code golf，但需要额外文档说明编码。；命中后只做有限差分法线和少量阴影迭… |
| #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher | 2 | 案例 | code-golf 可以用输出颜色变量暂存 raymarch 状态。；f.x-- > 0. 这种写法能把坐标变成循环计数器。；隐式场不一定必须是严格 SDF，也能通过迭代制造空间… |
| #727 Dark Transit / 极短的低步数隧道 raymarch | 2 | 案例 | 用路径函数 P(z) 同时驱动相机和场景中心，可以很便宜地做飞行隧道。；距离场不一定要精确，abs(s) 加小底步也能稳定推进短步数场景。；1/s 与 1/max(e,...) … |

### 火焰、极光、闪电、等离子与能量线（7）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/后处理/色调映射、技术实现/几何生成/曲线_线段距离。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting... | 4 | 案例 | 纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。；把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。；用… |
| #231 Shield [284] / 极短的科幻 hex shield shader | 2 | 案例 | code-golf 光效常用多层累积替代显式体积 raymarch。；sqrt(1-dot(p,p)) 可快速给 2D 屏幕图案加球面感。；六边形网格可以通过 staggered… |
| #726 Waveform [315] / 极短的霓虹波形 raymarch | 2 | 案例 | 用倍频正弦叠加快速生成音频波形或电流线感的曲线。；镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。；cos(vec4 phase) 调色适合生成连续循环的多色霓虹。；若要… |
| #752 Plasma [238] / 短代码 plasma 能量球案例 | 1 | 案例 | 用 dot(p,p) 构造径向权重，可以快速得到球形或环形的视觉约束。；坐标反馈不一定要用 noise，三角函数互相喂入也能生成 fluid-like 的流动纹理。；abs(f.… |
| #819 Rocaille [200] / 200 字符级别的抽象光流 shader | 1 | 案例 | v += sin(v.yx*f + phase)/f 是很紧凑的二维湍流写法。；多层颜色可以直接用 cos(i + channelOffset) 得到相位错开的 RGB。；tan… |
| #286 Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader | 2 | 案例 | 无状态粒子可以只靠 index + time + 屏幕坐标生成。；点光 falloff 加方向缩放能在极短代码里做出拖尾。；颜色相位使用不同 RGB 频率，会比固定橙色更活。 |

### 2D 形状函数、mask 与抗锯齿（4）

合并读法：这一组从局部坐标和距离函数开始读，再看填充、描边、导数抗锯齿和图案重复如何让二维形状成为稳定工具。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/程序信号/分形_空间折叠、技术实现/程序信号/Domain Warping。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader | 3 | 案例 | Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的… |
| #238 Origami [318] / 318 字符级别的软阴影纸片 shader | 2 | 案例 | mat2(cos(angle + vec4(...))) 是极短的 2D 旋转写法。；用 clamp 到盒子边界再取长度，可以快速构造圆角方形 SDF。；短代码里可用同一个距离量… |
| #795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader | 1 | 案例 | 短代码 marbling 可以不用噪声表，直接用三角函数反馈坐标。；高对比黑白输出适合先验证流线结构，再替换彩色调色。；用少量循环迭代能在低代码量下制造复杂感。；这种条目适合作为… |
| #956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 4 | 案例 | 用 length、sin/cos 和坐标折叠做中心对称结构。；RGB 通道轻微偏移可以制造色散/棱镜感。；黑底 + 高亮小面积发光是低成本提升视觉冲击力的办法。 |

### 云、雾、烟与体积积分（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 3 | 案例 | 对 torus 距离和噪声形态取 max()，可以把云状纹理限制在环面结构附近。；tanh() 是 compact shader 常用 tone mapping，能压住高亮累积。… |
| #457 Aurora [399 chars] / 极短 volumetric godray 参考 | 2 | 案例 | Blue noise 可直接参与步进扰动，减少短循环体积光的条带感。；彩色光束可用距离相位 cos(R*freq + channelPhase) 生成，不一定需要调色板纹理。；代… |
| #222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 4 | 案例 | 在极简 shader 里，宏可以把 mainImage、resolution、texture sample 全部缩成短符号。；用 mod 和 abs 重复折叠空间，可以用很少代码… |
| #817 Sunset [280] / 极短代码的日落云带 raymarch shader | 2 | 案例 | 通过让目标区域步长变小，可以在短 raymarch 中自然增加局部密度。；多频正弦扰动是短码 shader 替代噪声函数的常见办法。；cos(vec4 phase) 能用极少代码… |

### 星空、星云、行星与宇宙尺度（4）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/渲染与材质/体积渲染。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #5 Singularity [381] / 极短公式写成的旋转黑洞视觉 | 2 | 案例 | 对数半径 + 时间旋转很适合做吸积盘、旋涡和能量环。；多次正弦扰动可在很少代码里制造复杂波纹。；指数形式的色彩映射能让亮区迅速聚焦，适合 code-golf 发光效果。 |
| #728 Accretion [312] / 312 字符短码风格的吸积盘 shader | 2 | 案例 | 极坐标变换是短码吸积盘/旋涡类效果的核心。；把 raymarch 迭代号混入扰动相位，可以制造随深度变化的折射感。；余弦向量距离场能用很少代码生成亮环和条纹。；短码 shader… |
| #818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch | 2 | 案例 | 短 shader 可以用 for 语句尾部做颜色累加，但教学文档应拆开解释。；球壳距离加上湍流项，是生成撕裂发光云团的有效套路。；多层 sine + 通道置换可以替代显式 noi… |
| #578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader | 1 | 案例 | 同心环可用 abs(length(coord)*scale；index) 做便宜衰减。；角度余弦裁剪能把完整 ring 变成分段 arc。；矩阵预变换比复杂相机更适合短码制造倾斜… |

### 音频、鼠标、键盘与交互控制（3）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/运行能力/依赖外部媒体。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader | 5 | 参考 | 字体可压成整数 bit mask，适合小体积 shader 或 intro 风格 UI。；先在低分辨率 fuv 空间构图，再按需要切回连续 uv，可以快速获得复古像素控制感。；用… |
| #20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例 | 5 | 参考 | 用极少的解析 primitive 组合出可反复重构的空间，适合 4k intro 和短代码演出。；Buffer A 负责高成本 path tracing，Image pass 只… |
| #773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt... | 5 | 封顶 | 小型 demo 可把随机函数和时间同步放 Common，主 pass 专注场景。；用 buffer 累积多 sample 可以在低代码量下模拟 DOF、反射和噪声质感。；音频驱动… |

### 空间重复、镜像、折叠与分形距离估计（3）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/分形_空间折叠、技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅... | 5 | 参考 | de() 将 path、folding 和缩放合在一起，是短代码分形旅程的核心入口。；campath 可以把固定镜头、速度感和段落切换绑在同一条时间轴上。；logo / 片头片尾… |
| #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader | 4 | 案例 | demo shader 可用绝对时间戳控制结构变化，接近音乐时间线思路。；glow 可以在距离函数内部累积，和 raymarch 主循环同步获得体积感。；max(abs(d),e… |
| #18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo... | 4 | 案例 | Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。；短函数 live coding 风格能快速探索视觉，但后续整理要重命名。；逆光和高亮核心可以给复杂分形场景建立视… |

### 地形、山谷、沙漠与自然场景（2）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/高度场追踪。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader | 5 | 参考 | 把昂贵 fbm 预渲染到 buffer，可为主 pass 留出更多预算做场景合成。；高/低分辨率噪声缓存可以分别承担细节法线和大尺度内部结构。；4k intro 的时间线可直接用… |
| #360 [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader | 4 | 案例 | 多频纹理高度可以快速伪造连绵山脊。；步进深度天然可转成雾化和远近明暗。；极短 shader 适合学习“最小可行视觉结构”，不适合直接扩展维护。 |

### 大型场景组织、材质 ID、模块化与镜头（2）

合并读法：这一组先拆工程结构：场景模块、材质 ID、相机路径、包围体/裁剪和后处理如何把多个技术组织成一个完整作品。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/程序信号/分形_空间折叠。 本章目标仍然是：学习短代码、高性价比近似、循环预算和视觉错觉。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing... | 5 | 封顶 | 复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。；map 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态… |
| #269 Reclaim the streets / live-coded 正交城市 morph shader | 5 | 封顶 | livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。；正交相机和左右镜像能让有限几何显得更宏大。；城市到自然的 morph 可以通过同一 S… |

## 案例详解

### #456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

- 原站：https://www.shadertoy.com/view/lX2GzD
- 深读：[doc](../../../01-深读源文档/逐篇分析/lX2GzD-MountainBytes_PPPP_4KiB_Windows.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc0）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、高度场追踪、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、Bloom_Glow
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 4KiB intro 风格的紫色霓虹山脉飞行 shader。它先在两个 buffer 中缓存不同尺度的 fbm，再在 Image pass 里按音乐时间线渲染高度场山脉、网格地面、太阳、行星、城市和内侧发光山体。

**做法拆解**

### 当前代码阅读 这是多 pass 4KiB intro 移植。Common 提供旋转、hash、value noise 和 fbm。Buffer A 输出高分辨率 fbm，用于山体高度和法线；Buffer B 输出低分辨率 fbm，用于雪线、内侧发光山体和较粗尺度的折射/透明效果。Image pass 读取两张 fbm 缓存，完成场景时间线和最终合成。 Image 中有明确音乐/part 时间结构：ibpm、per、g_part、g_beat 控制 intro 段落。cam_path(z) 给相机沿 z 方向的路径，导数用于朝向和倾斜。hf(sampler,p) 是高度函数，会根据相机偏移和当前 part 从 fbm 纹理取样，并通过翻转/平铺让有限缓存表现为连续山脉。 地形渲染用 rayMarch 对高度场前进，并在命中附近回退/缩步。skyRender 生成条纹太阳、城市地平线、巨大行星和后段出现的火箭；groundRender 生成霓虹网格、道路、高光和 bike flash。sceneRender 把天空反射、地面、山体、雪线和内侧发光混合到一起。 山体最有意思的部分是透明/内发光处理：外层高分辨率山体给结构和法线，低分辨率 fbm 负责内部山脉的 glow 和吸收色，通过 exp(absorbCol) 近似带颜色的透射/吸收。最后用 tanh/sqrt、fade 和可选 flash 做 demo-scene 风格的强对比输出。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：地形、山谷、沙漠与自…

**独特亮点**

把昂贵 fbm 预渲染到 buffer，可为主 pass 留出更多预算做场景合成。；高/低分辨率噪声缓存可以分别承担细节法线和大尺度内部结构。；4k intro 的时间线可直接用 part/beat 变量驱动画面段落。；高度场 raymarch 加天空/地面反射，是 synthwave 山地飞行的高效架构。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

**边界与注意**

- 画面强依赖作者调好的时间线和配色，拆出来单独复用需要重调。
- 高度场渲染适合山脉，不适合任意封闭几何。
- 本地预览没有音乐同步，只验证了视觉帧和源码结构。

### #210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader

- 原站：https://www.shadertoy.com/view/7lcczj
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lcczj-_4k_Fantasy_Escape.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_timeline_intro）
- 技术标签：音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、CRT_Glitch_扫描线、分形_空间折叠、Hash_随机、体积渲染
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Pico-8 风格 4k intro 时间轴 shader。它用整数编码像素字体和 16 色调色板做 intro/outro，用节拍变量驱动 glitch、wave、palette 量化和 KIFS/SDF 盒子场景，是学习 demoscene 时间轴编排与极简代码压缩的参考。

**做法拆解**

### 当前代码阅读 这是 single image pass 的 demoscene 时间轴 shader，外部 musicstream 主要用于原始 Shadertoy/音乐同步环境；源码没有采样音频通道，本地缺少 SoundCloud 可解码音频不影响画面按 iTime 推进。 关键路径： - Letters[] 和 String6() 用整数 bit mask 编码 3x5 像素字体，最多一次打印 6 个字符。 - Pal[16] 是 Pico-8 调色板，intro、outro 和 palette quantization 都围绕它组织。 - time/beat/beatid/mesureid 把整段 intro 拆成音乐小节和节拍状态，控制文本、wave、glitch、几何转场。 - map() 是压缩的 SDF 几何：前段是 start box，后段用 KIFS 风格的 abs(p)-... 迭代盒子和少量圆环。 - cam() 用时间和小节随机数旋转相机。 - mainImage() 先构造低分辨率 fuv 像素空间，再进行 raymarch、背景、palette quantization、intro/outro 字幕和 letterbox。 这个样本更适合归为 4k intro / timeline composition：它不是单一静态效果，而是把文本模式、Pico-8 调色、SDF 几何和音乐节拍组织成完整演出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image …

**独特亮点**

字体可压成整数 bit mask，适合小体积 shader 或 intro 风格 UI。；先在低分辨率 fuv 空间构图，再按需要切回连续 uv，可以快速获得复古像素控制感。；用 beatid / mesureid 分段比到处写裸 iTime 更容易维护演出时间轴。；Palette quantization 可以把任意连续颜色压回固定调色板，形成统一风格。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader、#768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

**边界与注意**

- SoundCloud musicstream 没有本地音频镜像，但源码未采样该通道；当前预览能按时间推进画面，不能验证原曲同步。
- 截图只覆盖 intro 文本阶段，未抽取中后段几何和 outro 画面。
- 4k intro 代码为压缩/竞赛导向，可读性不适合直接作为普通工程模板。

### #693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

- 原站：https://www.shadertoy.com/view/ts2cWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ts2cWm-Primitive_Portrait.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、鼠标、纹理采样、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码图像”的案例，而不是普通后处理或滤镜。

**做法拆解**

### 当前代码阅读 代码结构为 self-feedback buffer + image，复杂度为 medium。Buffer A 做低样本路径追踪/时间积累，Image 把累积结果转为灰度肖像并叠加暗角、曝光、gamma 和小 logo。 主要技术归类应收敛为：SDF primitives、path traced shadows、temporal accumulation、executable graphics minified scene、procedural portrait、plaster wall texture、postprocess tonemapping。 - GLSL 行数：384 - GLSL 字节数：9100 - 主要函数名：bokeh, getConeSample, getSampleBiased, hash2, mainImage, ortho, primTransform, rotate, scene, sdDodecahedron, sdIcosahedron, sdOctahedron, sdRect, sdf, sky, trace2, trace5 - bufferReads: 2 - textureSamples: 2 - loops: 5 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 15 - lightingMentions: 2 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---…

**独特亮点**

用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。；把多个光照方向或采样类别暂存在 RGB 通道，最终 pass 再按权重合成目标单色画面。；Buffer feedback 可用于渐进式 path tracing：每帧只加一个有抖动的低成本样本，长时间积累后得到柔和阴影。；墙面只需要非常弱的纹理扰动，就能让纯灰背景获得真实材料感。；最终灰度合成、暗角和黑位提升对“墙面肖像”观感很关键，可作为类似视觉的后处理模板。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...

**边界与注意**

- 它强依赖硬编码的 primitive 布局，换一个肖像就需要重新优化几何体参数，不能直接泛化成通用图像转换器。
- 画面需要时间积累；低帧数或刚重置时会有采样噪声。
- 视觉效果来自光影错觉，复用时要同时控制几何体、相机、墙面位置和光源方向。

### #20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例

- 原站：https://www.shadertoy.com/view/3sBBRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sBBRK-_4k_The_vanishing_of_Ashlar.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、PBR、BRDF、粗糙度与金属度、解析几何求交、SDF_Raymarching、音乐 FFT、Bloom_Glow、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 box、frontocta、octaedge、insidedist 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

**做法拆解**

### 当前代码阅读 代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：426 - GLSL 字节数：12764 - 主要函数名：box, frontocta, insidedist, mainImage, octaedge, rnd, rnd23, rnd31, rnd33, rot, sat - bufferReads: 0 - textureSamples: 2 - loops: 4 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer…

**独特亮点**

用极少的解析 primitive 组合出可反复重构的空间，适合 4k intro 和短代码演出。；Buffer A 负责高成本 path tracing，Image pass 只做 bloom、调色和淡入淡出，pass 分工清晰。；多次 bounce 不一定要完整通用材质系统，固定几何和固定演出镜头可以大幅压缩代码。；SoundCloud 在在线版本里主要承担配乐/同步，学习时应把几何与时间轴先拆出来。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...

- 原站：https://www.shadertoy.com/view/WlSSWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/WlSSWV-One_Way_Trip.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、音频、鼠标、键盘与交互控制、星空、星云、行星与宇宙尺度、SDF_Raymarching、音乐 FFT、分形_空间折叠、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

One Way Trip 是一个单 pass 4k intro / demoscene 分形旅程 shader。核心距离估计器 de 结合 pitpath、Mandelbox/Amazing Surface 风格 folding 和缩放生成隧道空间，march/normal/ao/shadow/shade 提供可见性和材质，campath 与 logo 组织镜头路径和片头片尾段落。它适合学习短代码分形、演出时间轴和配乐同步。

**做法拆解**

### 当前代码阅读 代码结构初判为 single image pass，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive。 - GLSL 行数：356 - GLSL 字节数：13467 - 主要函数名：ao, campath, de, logo, lookat, mainImage, march, normal, pitpath, rect, rot2D, rot2Ddeg, shade, shadow, tri - bufferReads: 0 - textureSamples: 0 - loops: 6 - noiseMentions: 0 - raymarchMentions: 2 - sdfMentions: 4 - lightingMentions: 16 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | …

**独特亮点**

de() 将 path、folding 和缩放合在一起，是短代码分形旅程的核心入口。；campath 可以把固定镜头、速度感和段落切换绑在同一条时间轴上。；logo / 片头片尾逻辑适合学习 demoscene 中“效果段落”如何服务演出结构。；单 pass 4k intro 代码高度压缩，复用前应先展开 distance estimator、march、shading 和 timeline。；musicstream 更像配乐或同步线索，不是 FFT 驱动的视觉输入。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader、#210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch

**边界与注意**

- 本地预览需要正确处理 musicstream 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### #105 Gabor^2 / 用 128 个 Gabor 基函数重建人像的 shader

- 原站：https://www.shadertoy.com/view/4ljSRR
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljSRR-Gabor_2.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：3 / 案例，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成灰度图。

**做法拆解**

### 当前代码阅读 单 Image pass。核心函数 gabor(p, q) 把一个 vec4 常量解码成 8 个参数：中心坐标、方向、相位、波长、两轴宽度和振幅。解码方式是把 q 通过 floor(q * 1/512) 和 mod(q, 512) 分成两组，再乘 scl 恢复到实际范围。 每个 Gabor 基函数先旋转/平移坐标，再计算椭圆高斯包络乘余弦波。主函数把 128 个离线拟合出来的 vec4 常量逐个累加，得到灰度值 k。全局 cnt 用来让每个基函数按时间顺序出现，smoothstep(cnt, cnt+0.5, iTime*32.0) 会形成逐步绘制人像的动画。 高分辨率下还叠加 Dave Hoskins 风格 hash speckles，模拟照片颗粒。最终输出 0.5*k + 0.5，把正负叠加值映射到灰度。 ### 教学拆解建议 - 补一节“Gabor 基函数是什么”，用一张椭圆高斯乘余弦的示意图解释。 - 标注离线拟合与运行时渲染的边界，避免把它误解为实时 AI 或通用滤镜。 - 后续可和 ASCII teapot、压缩字体 shader 放在“数据打包与重建”同一学习单元。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 3，定位：案例样本。 学习说明： 一个用 128 个 Gabor 基函数重建人像的 shader。视觉不是实时识别或采样照片，而是把离线拟合出的参数常量塞进 GLSL，在片元阶段求和生成…

**独特亮点**

Gabor 函数适合表达局部方向纹理，可用于压缩/重建具有明确边缘方向的图像。；多个参数可以打包进少量浮点常量，再用 floor/mod 解码，适合 shader 常量预算紧张的场景。；用全局计数配合时间门控，可以把静态基函数集合变成逐步显影动画。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#752 Plasma [238] / 短代码 plasma 能量球案例、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 关键内容来自离线优化出的 128 组常量，不是通用照片转换器。
- 参数拟合成本在 shader 外部，代码本身只负责重放结果。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需保留非商业和相同方式共享限制。

### #773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...

- 原站：https://www.shadertoy.com/view/Ws2cDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1，musicstream 1；预览 完整可预览

**为什么读它**

一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。

**做法拆解**

### 当前代码阅读 结构为 Common、Buffer A、Image。Common 只放音乐同步偏移和随机函数。Buffer A 是主渲染：box、cyl、plane 在全局 trace 状态里不断更新最近命中，trace 组合线缆、盒体和柱状结构；主循环使用多 sample、随机镜头偏移和反射递归来做 DOF 与路径追踪式光照。 Image pass 从 Buffer A 读取结果，并用 25 次附近采样做后期扩散/模糊。音乐流用于 BPM/section timing，让相机、灯光和随机段落与音频同步。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 学习要点： - 这篇要按 4k intro 的时间轴来读：ttime、bpm、section 先决定当前段落，后面的相机、灯光、roughness 和场景分支都围绕节拍变化。 - Buffer A 不是标准 SDF，而是 box、cyl、plane 按最近命中更新的解析 ray tracer；线缆、盒体和柱体都用过程式求交组织。 - 40 sample、m…

**独特亮点**

小型 demo 可把随机函数和时间同步放 Common，主 pass 专注场景。；用 buffer 累积多 sample 可以在低代码量下模拟 DOF、反射和噪声质感。；音频驱动最好同时记录无音频预览状态，方便离线知识库复查。；box/cyl/plane 以过程式命中更新组织，比完整 SDF map 更贴近简化 ray tracer。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#20 [4k] The vanishing of Ashlar / PC 4k intro 风格的路径追踪/解析几何演出案例

**边界与注意**

- musicstream 会影响最终节奏，本地静态截图不能代表完整 demo。
- 画面依赖采样积累，短 settle 时间下噪声偏高。
- 4k intro 写法压缩较强，变量语义需要人工整理后才适合教学。

### #6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...

- 原站：https://www.shadertoy.com/view/3ddGzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pc4k_timeline_madtracing_deep）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、地形、山谷、沙漠与自然场景、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 map 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demoscene 时间线压缩、多场景 SDF 复用、单 buffer 渐进渲染，以及“音乐时间线作品为什么不能只看一张随机截图”。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image。Image pass 只是显示 Buffer A；Common 放场景时间表、噪声、Voronoi、lattice、重复和 vines；Buffer A 用这些工具渲染压缩的多场景 intro。理解它时不要按“一个场景一个 shader”想，而要按 demoscene 的压缩思路想：一套可复用 map 函数，被几十个 bitmask 组合成森林、城市、岩石、水面、毁灭和黑色核心。 - Common 顶部用 bitmask 注释定义场景控制位。低两位控制相机距离，DC 位控制 scenery 类型，后续位控制 glowing/solid、城市毁灭、黑球、水面、暗场、sharp in/out、shape particles 等。这个 bitmask 就是作品的导演表。 - SCENES 是作品的剪辑表。每个 SCENE(n,d,b) 记录段落编号、持续时间和 bitmask，分为 intro、forest+rocks、city、destruction、outro-water、black sphere 等部分。 - Buffer A 中的 cb(n) 从 seq_code 取某一位，所有场景逻辑都通过这些 bit 查询打开/关闭。这是 4k intro 压缩结构的核心：一套 map 函数通过 bitmask 复用成很多镜头。 - map 返回 vec3(distance, materialOrLight, colorBias)，不是单纯距离。dmin 在更新最近距离时同时更新材质/发光信息。 - 地面/水面/岩石用多尺度 noise 组合；c…

**独特亮点**

复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。；map 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态。；lattice(rep(q,r)) 是压缩城市/楼体网格的有效写法，适合表达破损结构。；Voronoi 距离差可用作毁灭边界、裂解半径或材质切换 mask。；多段 sampling loop 能在少量代码里混合 raymarch、体积感和粗糙反射，但需要时间反馈稳定噪声。；对音乐时间线 shader，知识库应记录“推荐抽帧时间点”，否则前端预览容易误导学习者。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

**边界与注意**

- musicstream 没有本地化时，无法完整验证原音乐时间线与 Shadertoy 播放体验。
- 本地样张偏暗，不能代表全部片段；需要按 SCENES 分段抽帧才公平。
- 代码为 PC 4k intro 压缩风格，变量短、bitmask 多，直接复用成本高。

### #269 Reclaim the streets / live-coded 正交城市 morph shader

- 原站：https://www.shadertoy.com/view/fdSGWw
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdSGWw-Reclaim_the_streets.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、体素_网格遍历、Bloom_Glow、分形_空间折叠、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。

**做法拆解**

### 当前代码阅读 源码开头说明这是 Revision 2021 Shader Showdown 半决赛现场 25 分钟 live coding 的获胜 shader。代码高度压缩，bo 是 box 距离，fb 生成环形/柱状/路灯/有机结构片段，mp 是主距离/材质场，会在循环中对空间做旋转、折叠、缩放和重复，逐层生成街道与有机管线的混合。 tr 是 raymarch 函数，固定正交方向向前 march；主函数计算法线、AO/soft shadow 宏，并用时间 tt=mod(iTime,62.82)+8. 驱动转场和形态变化。标题里的 reclaim 体现在城市几何和自然/有机结构的 morph。 ### 教学拆解建议 - 教学书中和 Descent 3D 对照：一个是网格 DDA 城市，一个是 live-coded SDF 城市 morph。 - 可补 live coding 读法：先找距离场角色，再理解压缩变量。 - 前端标签建议补 livecoding-sdf、urban-organic-morph、orthographic-demoscene、revision-2021。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：大型场景组织、材质 ID、模块化与镜头、空间重复、镜像、折叠与分形距离估计。难度 5，定位：综合案例。 学习说明： 一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结…

**独特亮点**

livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。；正交相机和左右镜像能让有限几何显得更宏大。；城市到自然的 morph 可以通过同一 SDF 中的 mix/时间参数实现。；现场作品的注释是重要元数据，应记录比赛、时间和创作上下文。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader、#768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...、#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader

**边界与注意**

- 源码中未看到明确许可声明。
- 代码为现场压缩写法，可读性和可维护性不高。
- 本地截图只是一帧，无法覆盖 62 秒转场。

### #550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader

- 原站：https://www.shadertoy.com/view/Ms2fWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ms2fWW-_SH17B_HellCarting.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、Cubemap、音乐 FFT、纹理采样、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input cubemap 1，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。

**做法拆解**

### 当前代码阅读 单 Image pass，输入包括 cubemap、噪声纹理和 music stream。Path(x) 从纹理里采样得到路径偏移，宏 S(x) 把 z 位置映射成隧道中心的横向摆动。主函数里 p.z += iTime*8，相当于相机不断向前推进。 核心循环从 i=1.5 递减，每次根据当前点的 z 和纹理噪声调整木梁间隔，再用 abs(mod(c=p+S(p.z),8)-4) 得到重复隧道单元。r 标记梁柱区域，s 从 cubemap/纹理采样出粗糙明暗，距离项 x=min(t.x+f,t.y)-s.x*(1-r)-r*.8 同时描述洞壁和横梁。随后沿视线 p -= d*x*.5 推进并累计红橙色。 它不是严格的长距离 SDF 物理渲染，更像压缩体积步进：用重复结构和颜色权重在循环中堆出高速穿行的隧道。 ### 教学拆解建议 - 可补“压缩隧道 shader 变量解包”短页。 - 本地预览应优先录制动图或短视频，静帧不足以体现速度感。 - 前端源码重点跳转 Path()、S 宏、主循环距离项 x 和输出公式。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 4，定位：案例样本。 学习说明： 一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。 学习要点： - 这类压缩 shader 要先解包坐标系：P…

**独特亮点**

路径函数可以从噪声纹理采样，快速得到比纯三角函数更不规则的轨道。；对隧道飞行效果，重复单元加沿 ray 累计颜色比完整建模更省代码。；music stream 即使只做轻量调制，也能给比赛 shader 增加现场反馈入口。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader

**边界与注意**

- 代码高度压缩，变量语义弱，不适合作为清晰工程模板直接复用。
- 场景主要靠颜色和重复节奏成立，几何细节在静态截图里不如运动中明显。

### #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本

- 原站：https://www.shadertoy.com/view/tcccRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa）
- 技术标签：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、色调映射、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。所有逻辑都在 mainImage() 内，并提供一份 “Not so golfed version” 注释，便于理解。 主循环最多 100 步，用 d 表示沿视线累积距离，k = vec3((I+I-r.xy)/r.y*d, d-10.) 生成当前采样点。k.xz 随时间旋转；当 k.y < -6.3 时做一次折返并降低最终亮度 m，形成镜面/下半部变化。 内层循环用 p.yz += cos(...) - abs(dot(sin(...), ...)) 迭代扰动点位，制造风暴湍流。距离估计混合两类形态：sin(length(ceil(4.*k.z)+k)) 的格状/云状纹理，以及 sin(length(p)-1.) 的球形扰动，再与 torus 距离 sqrt(dot(k,k)+16.-8.*length(k.xy))-1.5 做 max()。颜色每步用 1.3/w * sin(vec4(1,2,3,1)+i*.5) 累积，最后 tanh(O*O/1e6)*m tone map。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 前端主题补充 code-golf, storm-torus, volumetric-turbulence, cc-by-nc-sa。 - 与其它 compact volumetric 和 torus raymar…

**独特亮点**

对 torus 距离和噪声形态取 max()，可以把云状纹理限制在环面结构附近。；tanh() 是 compact shader 常用 tone mapping，能压住高亮累积。；注释中的未压缩版本可作为理解 golfed 主体的桥梁。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

**边界与注意**

- 代码高度压缩，变量复用多，不适合直接作为工程模板。
- 距离场和体积密度都是经验混合，不能按严格 SDF 或物理体积解释。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

### #716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader

- 原站：https://www.shadertoy.com/view/ttlXRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttlXRf-in_my_crawl_space.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、SDF_Raymarching、Blur_Gaussian_Bokeh、分形_空间折叠、法线_阴影_AO、路径追踪
- Pass/Input：pass buffer 1，image 1；input buffer 2，musicstream 1；预览 完整可预览

**为什么读它**

一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。

**做法拆解**

### 当前代码阅读 这是 Windows 4k intro 的 Shadertoy 移植。Image pass 很薄，主要读取 Buffer A 的结果并做显示/合成；Buffer A 里才是真正的场景 raymarch。map 根据时间分段构造通道、墙体、灯箱、旋转圆角盒、柱子和后续变体，sdRoundBox 是主要几何基元之一。pattern 给墙面/地面生成重复纹理，vines 通过折叠和旋转坐标生成沿空间蔓延的细长结构。 normal 从 map 取差分法线，主循环按时间 iTime 推进镜头和场景事件。由于原作来自 4k intro，代码非常压缩，很多视觉变化由时间阈值和少量函数复用控制，而不是清晰的对象系统。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。 学习说明： 一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。 学习要点： - 这篇是 4k intro 式 timeline-driven SDF 走廊，不是音频响应案例。 - Buffer A 承担主渲染、时间线、feedback 混合和反射/散射累积，Image pass 基本只显示 Buffer A。 - map 由时间阈值驱动走廊、墙体、灯箱、圆角盒、柱子和后续变体，少…

**独特亮点**

demoscene 风格可以用少量 SDF 基元加时间阈值制造多个镜头段落。；墙面 pattern 和几何 map 放在同一距离场里，能让纹理随空间稳定附着。；灰度调色配合强顶灯，很适合突出体积雾和通道深度。；Shadertoy 移植时可以把复杂渲染集中在 Buffer A，Image pass 保持简单。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader

**边界与注意**

- 源码中未看到明确许可声明，但描述指出它是已有 4k intro 的移植，带有原作上下文。
- 当前截图只是其中一个时间片，不能代表完整 intro 的镜头变化。
- 代码高度压缩，后续自动分析应标为 demoscene port / procedural corridor / timeline-driven SDF。

### #731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader

- 原站：https://www.shadertoy.com/view/wdBGWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdBGWD-Mist_by_Ohno_-_part2.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、SDF_Raymarching、音乐 FFT、Bloom_Glow、CRT_Glitch_扫描线、分形_空间折叠
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 4KB demo 风格的时间编排 raymarch shader。它用极坐标重复、镜像折叠、cube-cross 差集和扭转管道构成抽象几何，并在距离函数里累积 glow，再用 glitch 段落和暗色 vignette 形成 mist demo 片段。

**做法拆解**

### 当前代码阅读 单 Image pass，作者说明这是 4KB demo Mist 的第二部分 Shadertoy port。代码围绕时间段落编排，mainImage 先把 iTime 映射到 demo 内部时间：time=mod(iTime,43+10.4)+45，并跳过某段时间窗口；后面所有几何变化都由具体时间戳的 smoothstep 或 if(time>...) 触发。 核心距离函数是 de(p)。它大量使用极坐标重复 amod2、镜像排序 mo、旋转 r2d 和周期重复 re。先按时间对 p.xy 做旋转、镜像、角向重复和半径偏移，再构造两个几何层：一个是由 cube 与 signed cross sc 相减形成的 fractal primitive，另一个是 prim(q) 生成的扭转圆柱/管状结构。二者取 union 后返回距离。 全局变量 g 在 de 中累积 glow：距离越小，g += constant/(epsilon+d*d) 越大。raymarch_lsdlive 只跑 50 次左右，为了避免 banding，用屏幕随机 dither 轻微扰动步长；还用 d=max(abs(d),0.002) 做 phantom mode，使薄结构和雾状表面更稳定。最终颜色由 uv、迭代位置和 glow 混合，红通道再根据 p.z 加少量变化。 glitch 函数在指定时间段对 uv 做像素化和横向/纵向 splitter 位移，模拟 demo 转场。主函数只在两个内部时间区间渲染 raymarch，其余时间保持黑色，再叠 vignette。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程…

**独特亮点**

demo shader 可用绝对时间戳控制结构变化，接近音乐时间线思路。；glow 可以在距离函数内部累积，和 raymarch 主循环同步获得体积感。；max(abs(d),epsilon) 的 phantom mode 适合做幽灵状/雾状结构。；极坐标重复与镜像折叠组合能用少量代码产生复杂放射结构。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader、#768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...

**边界与注意**

- 画面强依赖时间段，单帧可能非常暗。
- 全局 glow 在距离函数中累加，理解和调参都比纯 SDF 更绕。
- 这是 demo part 移植，缺少原始音乐同步时节奏感会弱很多。

### #18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

- 原站：https://www.shadertoy.com/view/3lyXDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/3lyXDm-_TWITCH_Mandelbox_Sweeper.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Bloom_Glow、分形_空间折叠、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

**做法拆解**

### 当前代码阅读 代码行数不多但高度压缩，函数名如 mp、tr、fb、bo 带有 live coding 风格。核心是 Mandelbox/mandelbulb 类分形距离场或密度场，tr 负责沿射线推进，fb 之类函数叠加发光、雾和后处理。标签中的 particles/beam/glow/starfield 与截图中的金色发光通道相符。 它的重点不是可维护架构，而是现场编码时用短函数快速搭出分形空间、体积发光和镜头速度感。 ### 教学拆解建议 - 标签建议：Mandelbox、live coding、分形飞行、glow accumulation、material id、demoscene、压缩代码。 - 教学中应重命名讲解 mp/tr/fb/bo 的角色，避免学生直接模仿命名。 - 可与更清晰的 Mandelbox/Julia/fractal corridor 案例形成“效果强但可维护性低”的对照。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：案例样本。 学习说明： 一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。 学习要点： - Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间，尤其适合高速飞行镜头。 - 短函数 liv…

**独特亮点**

Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。；短函数 live coding 风格能快速探索视觉，但后续整理要重命名。；逆光和高亮核心可以给复杂分形场景建立视觉焦点。；黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 代码压缩明显，可读性低于教学型 shader。
- 视觉高度依赖镜头和曝光，静态截图只能覆盖一个片段。
- 语义类别混合了地形、分形、粒子和能量，不适合单标签归类。

### #228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道

- 原站：https://www.shadertoy.com/view/cl3XRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/cl3XRX-Enter_The_Matrix_399_chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、2D SDF 图形、纹理采样、分形_空间折叠、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是极短代码压缩。片元坐标先经旋转矩阵和时间驱动的正弦角度变换成射线方向，p.z += T 让采样空间持续向前推进，p.y = abs(abs(p.y)-1.) 把空间折叠成上下对称的通道。 主循环 R++ < 66. 负责沿射线累积颜色。每一步用 ceil(p*4.) 取得离散格点，再通过 fract(dot(..., sin(...)) + X) 构造伪随机值。X.g += 4. 把颜色压到绿色字符主题上。 字符形状来自纹理 alpha：texture(iChannel0, (p.xz+ceil(T+X.x))/4.).a 被 smoothstep 和高次幂放大成 glyph mask。变量 M 同时影响距离步进和亮度分母；当采样点靠近字符笔画时，I += ... / M/M / exp(A*.1) 会产生强烈的荧光累积。 原作注释里还保留了 499 字符的展开版，方便看出它是随机格点、纹理字符、指数雾化和短 raymarch 的组合，而不是复杂场景建模。 ### 教学拆解建议 - 标签建议：code golf、Matrix tunnel、glyph texture、discrete grid、short raymarch、emissive accumulation。 - 手册中建议把 399 字符版和注释中的 499 字符展开版一起讲。 - 前端可标注“依赖 iChannel0 字符纹理”，用于解释本地预览差异。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助…

**独特亮点**

短代码 shader 可以用 ceil 离散空间，再用 hash 为每个格点分配字符和颜色。；字体或符号类视觉可以直接复用纹理 alpha，不必在 shader 中手写字形。；把步进距离、遮罩和亮度绑定在同一个变量上，可以用很少代码得到“越靠近字符越亮”的体积感。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#457 Aurora [399 chars] / 极短 volumetric godray 参考、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 可读性为压缩让路，变量复用较重，不适合作为工程代码模板。
- 字符细节依赖输入纹理，本地渲染如果缺少对应纹理会退化成抽象网格光效。

### #457 Aurora [399 chars] / 极短 volumetric godray 参考

- 原站：https://www.shadertoy.com/view/M3dSzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/M3dSzs-Aurora_399_chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_aurora_blue_noise_cc_by_nc_sa）
- 技术标签：云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、抗锯齿、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。

**做法拆解**

### 当前代码阅读 这是单 Image pass，iChannel3 是 blue noise 纹理：_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png。源码刻意压缩成 399 字符风格，所有逻辑都在 mainImage() 中。 主循环执行 44 次。每步用当前距离 R 生成射线点 p = R * normalize(vec3(F+F-A.xy, A.y))，将 p.z 前移并按距离归一化，再对 p.xz 做随时间旋转。步进量 o 取 min(r - .3, texture(iChannel3, F/1024.).r*.1) + .1，blue noise 给步进和光束边缘提供抖动。 颜色累积来自三部分：1/(.4+o) 控制近亮远暗，三角函数组合的 smoothstep() 形成条带状体积结构，1. + cos(R*3. + vec4(0,1,2,0)) 生成彩虹相位。smoothstep(5., 0., r) 把远处渐隐，最终得到中心爆发式光束。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 3:texture _media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr | ### 教学拆解建议 - 前…

**独特亮点**

Blue noise 可直接参与步进扰动，减少短循环体积光的条带感。；彩色光束可用距离相位 cos(R*freq + channelPhase) 生成，不一定需要调色板纹理。；代码 golf 风格适合展示紧凑思路，但改写时建议先拆出 ray setup、step、density 和 color。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#727 Dark Transit / 极短的低步数隧道 raymarch、#817 Sunset [280] / 极短代码的日落云带 raymarch shader

**边界与注意**

- 源码高度压缩，变量语义不明显，不适合作为教学模板直接复制。
- 体积光是视觉近似，没有真实散射、遮挡体或能量守恒。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

### #462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

- 原站：https://www.shadertoy.com/view/md2GWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/md2GWW-_In_rcia_2022_Glowing_Fibers.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、曲线_线段距离、SDF_Raymarching、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass common 1，image 1；input music 1；预览 完整可预览

**为什么读它**

一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发光丝束。

**做法拆解**

### 当前代码阅读 Image pass 引入 music 输入，但主图像代码主要使用 iTime、BPM 修正时间和随机种子驱动，没有直接采样音频频谱。hash12、perlin1d、stepNoise 和 fiberShape 负责生成纤维沿长度方向的周期性弯曲轮廓。 核心循环分两层：外层 nS 次采样用于 motion blur 和 DOF，内层最多 50 次把空间切成一系列纤维平面并做 raycasting。命中后根据 fiberShape 的梯度调整法线，用视线、伪光照、随机 ID 和沿线滚动的亮点叠加强发光。common.glsl 中保留了相近的 live coding 版本，image.glsl 是整理后的主实现。 ### 教学拆解建议 - 标签建议：live coding、平面求交、光纤、motion blur、DOF、BPM 时间、非频谱音乐语境。 - 手册中应说明“音频元数据存在”和“代码未直接 FFT 响应”的区别。 - 可补一张截面图，说明平面交点如何被 fiberShape 转成弯曲细管。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个 live coding 风格的发光纤维 raycasting shader。它把空间中的许多局部平面当作纤维截面，沿时间函数弯曲纤维曲线，并用多次时间/焦距采样制造运动模糊和景深，最终得到灰阶发…

**独特亮点**

纤维/管线不一定要建真实圆柱，可以用“平面命中 + 曲线截面”近似。；把 motion blur 与 DOF 放在同一个外层采样循环里，适合 demoscene 快速出效果。；用曲线函数差分得到局部梯度，可为非 SDF 形状补一个可用法线。；live coding 作品整理时应区分 common 中的草稿/备份和 image 中的最终主逻辑。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#231 Shield [284] / 极短的科幻 hex shield shader、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader

**边界与注意**

- 50 个平面乘多次采样成本较高，画质强依赖采样数。
- 图像 pass 虽有 music 输入元数据，但当前源码没有明确 FFT 驱动，不能当作音频响应 shader 归类。
- 灰阶强噪声是风格的一部分，批量截图的单帧不一定代表动效最佳时刻。

### #660 20210930_CLUB-CAVE-09 / 现场 live-coded 的反馈路径追踪洞穴

- 原站：https://www.shadertoy.com/view/ss3SD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/ss3SD8-20210930_CLUB-CAVE-09.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、路径追踪
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富的俱乐部视觉场景。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的反馈式路径追踪。Image pass 基本只显示 Buffer A；真正逻辑在 Buffer A。源码使用短宏和 live-coding 风格函数：tbox 做盒体相交，qt 在射线方向上构造类似 quadtree/subdivision 的格子结构，时间偏移让洞穴块体不断变化。主循环大约 200 步，在红、白、蓝等材料间选择 emission/反射/漫反射贡献，并把当前采样与上一帧 buffer 混合，靠时间累积降低噪声。 作者描述这是 CLUB CAVE 现场 45 分钟写出的 live coding session，所以代码刻意短促、直接、带 improvisation 痕迹。它的价值在于展示如何用少量结构和反馈累积制造可演出的视觉强度。 ### 教学拆解建议 - 可作为“实时演出 shader”章节样本，和结构化 demo 分开讲。 - 后续若前端支持时间累积预览，应提供几秒稳定后的截图，而不只展示第一帧附近。 - 教学时重点提炼 qt 空间切分、path loop 和 feedback accumulation 三个模块。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：案例样本。 学习说明： 一个现场 live-coded 的反馈路径追踪洞穴。它用盒体相交和递归式空间切分生成块状隧道，再用红白发光材质、随机反射和上一帧反馈累积，形成噪点丰富…

**独特亮点**

Live coding 场景可以牺牲可读性，优先用短函数和反馈累积快速获得复杂画面。；块状空间的视觉强度来自格子切分、孔洞、强色 emission 和相机运动。；Path tracing 噪声在演出视觉中不一定是缺陷，配合反馈会成为风格。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...

**边界与注意**

- 源码可维护性较低，变量名和宏明显服务于现场速度。
- 依赖纹理与上一帧反馈；单帧截图不能完整体现时间累积后的稳定效果。

### #945 AsciiArt Teapot -  1117ch / code-golf 风格 Utah teapot SDF

- 原站：https://www.shadertoy.com/view/XsSGzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsSGzG-AsciiArt_Teapot_-_1117ch.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、曲线_线段距离、SDF_Raymarching、鼠标、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。

**做法拆解**

### 当前代码阅读 这是高度压缩的单 Image pass。源码用宏把控制点和几何计算挤在一起，T 数组存储轮廓/控制点数据，A(i) 从整数中解码二维点。B(i) 根据相邻控制点计算一段二次曲线/轮廓到当前点的距离，并把最近参数写入全局 K。 M(p) 是主距离函数：先平移缩放，再用多段 B(i) 组合壶身轮廓、口沿、盖子和把手，局部还通过旋转/归一化让二维轮廓绕轴形成三维 teapot。主函数设置相机，支持用鼠标控制竖直视角，raymarch 最多 99 步。命中后用四点差分估算法线，再做一轮简化软阴影和高光。 最终颜色通过背景灰、漫反射和镜面项混合，形成红色茶壶。代码目标明显是用很少字符表达完整模型，因此牺牲了可读性。 ### 教学拆解建议 - 尝试把 A/B/M 还原成带语义变量的教学版伪代码。 - 和真正 ASCII 后处理案例分开，避免标题误导分类。 - 补一节“旋转体 SDF 如何从 2D 轮廓生成 3D 对象”。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 4，定位：案例样本。 学习说明： 一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。 学习要点： - 这篇不是 ASCII 后处理，而是 code-golf 风格 SDF 建模：控制点、距离函数、raymarch 和材质都被压缩进…

**独特亮点**

旋转体对象可以用二维轮廓距离生成，大幅减少建模数据量。；整数打包控制点适合 shader toy/code golf，但需要额外文档说明编码。；命中后只做有限差分法线和少量阴影迭代，就能得到可读的产品轮廓。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#550 [SH17B] HellCarting / 4k/比赛风格的地狱隧道飞行 shader、#727 Dark Transit / 极短的低步数隧道 raymarch、#210 [4k] Fantasy Escape / Pico-8 风格 4k intro 时间轴 shader

**边界与注意**

- 源码极度压缩，变量语义弱，不适合作为可维护工程模板。
- 模型为固定茶壶，控制点数据没有通用编辑接口。
- 注释标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需核对授权。

### #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher

- 原站：https://www.shadertoy.com/view/DlBcz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/DlBcz1-Microraymarcher_156_chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_micro_raymarch_codegolf_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、SDF_Raymarching、分形_空间折叠、法线_阴影_AO、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 版微型 raymarcher。它只使用 mainImage 的两个输入输出变量：p 同时充当颜色、位置和迭代状态，f.x 同时充当屏幕坐标和循环次数。空间函数由三角函数组合构成，循环中不断对状态做收缩和乘法调制，最终得到有空间遮挡、霓虹色块和动态流动感的抽象 3D 图。 在学习地图里，它不是“照抄模板”，而是“拆解 raymarch 最小语法”的案例。先学正常 SDF raymarch，再看这个 shader，会更容易理解哪些变量只是工程清晰度，哪些步骤才是算法骨架。

**做法拆解**

### 当前代码阅读 完整核心只有一个 mainImage： 这里最重要的 code-golf 技巧是变量复用。p 名义上是输出颜色 fragColor，但在循环里也被当作 raymarch 状态；f 名义上是 fragCoord，但 f.x-->0. 被用成循环计数器。表达式 f.x-- > 0. 每次检查当前 x 坐标是否大于 0，然后后减一，因此屏幕越靠右，循环次数越多。 初始化阶段： 它把屏幕坐标放进 p.xy，把 p.z 设成约 0.4，把 p.w 设成 -0.6。这个 p 同时承载了位置、深度、颜色中间值。正常 raymarcher 会有 ro、rd、t、pos、dist，这里全部被塞进一个 vec4。 循环体和递推表达式配合形成“伪 raymarch”。循环体： 把当前状态向 z 分量收缩并混合，最终也把状态压到颜色范围。for 的第三段： 是隐式场和步进因子的合体。cos 组合提供周期性空间结构，length(...) 产生随位置变化的标量，iTime 让结构流动，.9 + .1*... 控制每步放大或收缩。它不是严格的 signed distance field，也没有常规的命中阈值；但它保留了 raymarch 的核心味道：反复用空间函数更新沿射线传播的状态。 源码注释里还给出了作者的推导路线：从 p += f(p)*rd 的常规 SDF raymarch，逐步观察到如果射线方向可以近似成归一化位置，步进和位置可以因式合并，最后变成 p *= 1 + f(p)*step 一类的乘法递推。156 字符版就是把这个递推压缩后的结果。 ### 教学拆解 建议按五步读： 1. 先把它改写成多行格式，确认…

**独特亮点**

code-golf 可以用输出颜色变量暂存 raymarch 状态。；f.x-- > 0. 这种写法能把坐标变成循环计数器。；隐式场不一定必须是严格 SDF，也能通过迭代制造空间感。；把复杂递推压缩成乘法形式，是微型 shader 常见策略。；读极简 shader 时，先还原成正常写法，比逐字符猜更有效。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#727 Dark Transit / 极短的低步数隧道 raymarch、#288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh...

**边界与注意**

- 它不是可维护模板，变量语义高度混杂。
- 没有明确 SDF、法线、材质、阴影或相机控制。
- 屏幕 x 坐标参与循环次数，画面和性能都与分辨率/位置绑定。

### #5 Singularity [381] / 极短公式写成的旋转黑洞视觉

- 原站：https://www.shadertoy.com/view/3csSWB
- 深读：[doc](../../../01-深读源文档/逐篇分析/3csSWB-Singularity_381_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_log_polar_blackhole_formula_quality）
- 技术标签：星空、星云、行星与宇宙尺度、坐标系统、时间驱动与调色、SDF_Raymarching、路径追踪、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。

**做法拆解**

### 当前代码阅读 单 Image pass，属于 code-golf 公式 shader。代码把屏幕坐标中心化后，用一个对角向量和 dot(b,b) 构造透视/引力式扭曲，再用 log(a)、时间和旋转矩阵把坐标变成螺旋空间。 循环 9 次对 v 做正弦扰动并累计 w，相当于生成一组旋转波纹。最终颜色用指数嵌套表达：c.x 控制红蓝梯度，w 控制波纹明暗，吸积盘半径项强化亮环，1.0 / a 让中心变暗，abs(length(p)-0.7) 生成外圈 rim highlight。它是数学视觉近似，不做真实广义相对论光线追踪。 ### 教学拆解建议 - 教学书中需要单独列出“公式黑洞 vs 物理黑洞/透镜追踪”的差异。 - 可把本条和 Interstellar、Dying Universe 放在太空主题下的三个层级：点星场、公式吸积盘、场景化宇宙。 - 前端副标题可补“381 字符 code-golf 黑洞公式”，帮助用户预期它的可维护性。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、坐标系统、时间驱动与调色。难度 2，定位：案例样本。 学习说明： 一个极短公式写成的旋转黑洞视觉。它用屏幕坐标扭曲、对数螺旋、正弦波累积和指数调色，在单 pass 中制造黑色中心、彩色吸积盘和透镜式亮环。 学习要点： - 这篇是公式黑洞意象，不是物理黑洞模拟；教学时应把“坐标扭曲造成的视觉隐喻”和“光线弯曲积分”分开。 - log(radius) 进入角度或旋转矩阵后，会把径向变化转成螺旋相位，非…

**独特亮点**

对数半径 + 时间旋转很适合做吸积盘、旋涡和能量环。；多次正弦扰动可在很少代码里制造复杂波纹。；指数形式的色彩映射能让亮区迅速聚焦，适合 code-golf 发光效果。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader、#728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道

**边界与注意**

- 不是物理黑洞模拟，也没有真实光线弯曲积分。
- 代码高度压缩，可读性和可控性低。
- 适合当“公式灵感”学习，不适合作为可维护场景框架。

### #222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...

- 原站：https://www.shadertoy.com/view/cdG3Wd
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdG3Wd-Dust_417_Chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_dust_volume_deep）
- 技术标签：云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、纹理采样、色散_RGB Shift、分形_空间折叠、Hash_随机
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass 只显示反馈结果。最终画面像一张高噪点、高对比的体积光废墟照片。

**做法拆解**

### 当前代码阅读 这个 shader 的重点是极限压缩。Common 定义了旋转矩阵宏 R、缩写版 mainImage 宏 M 和贴图读取宏 T，把常用样板代码压到很短。Image pass 只负责 O = T，也就是把 Buffer A 的结果显示出来；真正的体积效果全在 Buffer A。 Buffer A 的相机也写得很短：d = vec3(I+I,r)-r 从屏幕坐标和分辨率构造朝向，p = iTime/r/.3-6. 同时作为相机位置/起点，随后用 d.yz *= R-.3 把镜头向下俯一点。这里的代码不追求清晰变量名，而是用最短表达式完成相机、时间推进和旋转。 主体 raymarch 外层约 100 次。每步把 p 沿 d 前进，再进入一个内层分形距离估计：i 从 100 逐级乘 .4 缩小，mod(v,i+i)-i 把空间折进重复 cell，abs 让盒体对称，min/max 组合出重复盒子/建筑残骸状的距离。这个距离场不是精确建筑模型，但足够提供废墟轮廓和遮挡节奏。 最有意思的是作者注释里的 dust trick：在 100 次正常 raymarch 后，把 ray 位置随机拉回到“相机与交点之间”的某个点，随机量来自 iChannel1 噪声纹理；然后把 ray direction 设成 vec3(1,1,1) 继续 march。这样最终深度/亮度不只来自表面命中，也来自沿相机到命中点之间随机抽到的尘埃位置，于是出现了颗粒状体积光。 最后 O.rg = T.gb 把上一帧/当前 buffer 的通道错开，形成基本色差。Image pass 读取 Buffer A；metadata 里的 mus…

**独特亮点**

在极简 shader 里，宏可以把 mainImage、resolution、texture sample 全部缩成短符号。；用 mod 和 abs 重复折叠空间，可以用很少代码生成复杂建筑/盒体结构。；第一次 march 中用随机贴图把点拉回相机方向，是一种低成本的尘埃体积分布技巧。；反馈 buffer 可以承接主要渲染结果，Image pass 只做显示和轻量后处理。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#731 Mist by Ohno! - part2 / 4KB demo 风格的时间编排 raymarch shader、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

**边界与注意**

- 为了字符数牺牲了可读性，很多变量语义只能靠执行路径和注释反推。
- 画面是高度风格化的噪声/体积光，不适合需要稳定几何语义的场景。
- 本地截图有强烈低清颗粒感，这是作品风格的一部分，不是渲染错误。

### #231 Shield [284] / 极短的科幻 hex shield shader

- 原站：https://www.shadertoy.com/view/cltfRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/cltfRf-Shield_284_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、抗锯齿、色调映射、Domain Warping、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入，主体是 284 字符左右的 code-golf 写法。循环 i 从 0 到 1，步长 .01，相当于 100 层累积。屏幕坐标 p 先按层级 i 缩放，再用 sqrt(max(1-dot(p,p),0)) 近似球面深度 z，并用它对 p 做球面扭曲。 随后 p.x = p.x/.9 + t，p.y += fract(ceil(p.x)*.5)+t*.2 让行错位，v=abs(fract(p)-.5) 得到重复 cell 局部坐标。亮度分母 abs(max(v.x*1.5+v, v+v).y-1.)+.1-i*.09 是六边形边界距离的紧凑近似。每层把 vec4(2,3,5,1)/2e3*z/d 累加，最后 tanh(O*O) 做压缩和发光。 ### 教学拆解建议 - 标签建议：code-golf、hex shield、球面 warp、多层累积、tanh tonemap、科幻护盾。 - 手册中应提供展开版伪代码，帮助读者从短表达式恢复结构。 - 可与正式 VFX shield 区分：本条是极短视觉技巧，不是可维护特效系统。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： 一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。 …

**独特亮点**

code-golf 光效常用多层累积替代显式体积 raymarch。；sqrt(1-dot(p,p)) 可快速给 2D 屏幕图案加球面感。；六边形网格可以通过 staggered rows 加 max 距离近似压到很短。；tanh(col*col) 是短代码里常见的高光压缩和饱和处理。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#819 Rocaille [200] / 200 字符级别的抽象光流 shader、#726 Waveform [315] / 极短的霓虹波形 raymarch、#752 Plasma [238] / 短代码 plasma 能量球案例、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...

**边界与注意**

- 可读性低，很多表达式同时承担坐标、距离和亮度功能。
- 没有独立的材质、相机和几何层，扩展到复杂盾牌交互需要重写。
- 字符数优化牺牲了抗锯齿和参数命名。

### #238 Origami [318] / 318 字符级别的软阴影纸片 shader

- 原站：https://www.shadertoy.com/view/ctGyWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/ctGyWK-Origami_318_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、2D SDF 图形、抗锯齿、分形_空间折叠、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。

**做法拆解**

### 当前代码阅读 这是 Xor 的短代码折纸/纸片实验。宏 R 用 mat2(cos(a/4.+vec4(0,11,33,0))) 生成旋转矩阵，循环从外到内绘制多个圆角方形层。每层先用 a-=sin(a-=sin(...)) 让角度以接近四分之一转的方式平滑变化，再把坐标缩放居中，并用 clamp(u*R,-i,i) 计算圆角方形 SDF。 颜色 h 来自 sin(i+a/3.+vec4(1,3,5,0))，alpha A 使用 SDF 与分辨率做抗锯齿。最后的乘法 (l + h + .5*A*u.y/L)/L 把距离、颜色和垂直方向混在一起，产生类似纸面阴影和局部反弹光的软 shading。它没有真实光照模型，却用非常短的表达式模拟出了堆叠纸片的体积感。 ### 教学拆解建议 - 教学书中和其他 short-code 图形条目合并，讲“短代码里的 SDF 与调色压缩”。 - 可补一个圆角方形 SDF 的图解，说明 clamp 如何把平面坐标变成盒体边缘距离。 - 前端标签建议补 code-golf-2d-sdf、layered-rounded-square、soft-paper-shading。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：案例样本。 学习说明： 一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层…

**独特亮点**

mat2(cos(angle + vec4(...))) 是极短的 2D 旋转写法。；用 clamp 到盒子边界再取长度，可以快速构造圆角方形 SDF。；短代码里可用同一个距离量同时控制 alpha、阴影和亮度。；分层循环加轻微旋转能在 2D 中模拟堆叠深度。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#726 Waveform [315] / 极短的霓虹波形 raymarch、#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch

**边界与注意**

- 源码没有看到明确许可声明。
- 这是短代码视觉技巧，不是物理折纸模拟。
- 分类时应标为 short-code 2D SDF / layered paper shading。

### #726 Waveform [315] / 极短的霓虹波形 raymarch

- 原站：https://www.shadertoy.com/view/Wcc3z2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wcc3z2-Waveform_315_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_waveform）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、纹理采样、Bloom_Glow、分形_空间折叠、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的霓虹波形 raymarch。它不读取真实音频，而是用多频正弦在三维采样点上扰动 y 坐标，再通过镜像折叠和调色衰减做出发光声波与倒影。

**做法拆解**

### 当前代码阅读 这是一个单 Image pass 的代码高尔夫式 raymarch shader。mainImage 用 90 步循环沿视线前进，p = z * normalize(...) 构造当前采样点，随后把 p.y 做镜像折叠来得到倒影区域。 核心形状来自内部正弦倍频循环：d 从 1 开始不断翻倍，累加 cos(p*d + 2.*iTime*cos(d) + z).x / d 到 p.y 上，形成多层横向波纹。步进距离由波线附近距离、倒影柔化项和深度裁剪共同决定；颜色使用 cos(z*.5 + iTime + vec4(...)) 生成相位错开的霓虹调色，并按 1/d/z 衰减。最后 tanh(O/9e2) 做高光压缩。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 做一个音频输入版本，对比程序波形和真实频谱驱动差异。 - 拆出“波形函数、倒影距离、霓虹调色”三个独立片段，便于前端效果库调用。 - 记录它与其他 audio visualizer 条目的差异：本条是 audio-like，不是 audio-reactive。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。 学习说明： …

**独特亮点**

用倍频正弦叠加快速生成音频波形或电流线感的曲线。；镜像折叠坐标后改变步长权重，可以用很少代码做出倒影柔化。；cos(vec4 phase) 调色适合生成连续循环的多色霓虹。；若要改成真音频响应，可把源码中注释的 texture(iChannel0, ...) 思路接到 music/musicstream 输入。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#752 Plasma [238] / 短代码 plasma 能量球案例、#819 Rocaille [200] / 200 字符级别的抽象光流 shader

**边界与注意**

- 当前没有实际音频输入，不能随音乐变化。
- 代码高尔夫写法变量复用很重，可读性差，适合拆解后再复用。
- 视觉主体只有一组波线，扩展成完整 UI 需要额外叠加网格、刻度或频谱层。

### #727 Dark Transit / 极短的低步数隧道 raymarch

- 原站：https://www.shadertoy.com/view/WcdczB
- 深读：[doc](../../../01-深读源文档/逐篇分析/WcdczB-Dark_Transit.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线、曲线_线段距离、SDF_Raymarching、Bloom_Glow、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的低步数隧道 raymarch。它沿参数曲线路径前进，用正弦噪声扰动管道距离，并把一个小 orb 的距离场转化成冷色高光。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是 code-golf 风格的 28 步 raymarch。P(z)=vec3(12*cos(z*vec2(.1,.12)),z) 定义沿 z 前进的弯曲路径；相机位置为 P(T)，看向 P(T+4)。Z/X/D 构造沿路径前进的视线，屏幕上下超出 abs(u.y)>.375 时直接黑掉形成 cinema bars。 循环里 p += D*s 前进，X=P(p.z) 得到当前路径中心。s 是隧道距离近似：基础半径由 cos(p.z*.6)*2+4 调制，再减去到路径/偏移管道的距离，并加上两个 A(F,H,K)=abs(dot(sin(F*p*K),H))/K 形式的正弦噪声层。e 是随时间偏移的微小 orb 距离。实际步长取 min(e,.01+.3*abs(s))，颜色累加 1/s 和 vec3(1,2,5)/max(e,.6)，最后 c*c/1e6 抬亮和增饱和。 ### 教学拆解建议 - 标签建议：code-golf、路径隧道、非严格距离场、glow accumulation、cinema bars、orb。 - 手册中应展开 P(z)、s、e、d += min(...) 的关系。 - 可与完整 tunnel SDF 区分：本条重点是短代码视觉近似。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 2，定位：案例样本。 学习说明： 一个极短的低步数隧道 rayma…

**独特亮点**

用路径函数 P(z) 同时驱动相机和场景中心，可以很便宜地做飞行隧道。；距离场不一定要精确，abs(s) 加小底步也能稳定推进短步数场景。；1/s 与 1/max(e,...) 的累加是 code-golf glow 的常见近似。；先做宽银幕裁切可以隐藏高畸变区域并强化电影感。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

**边界与注意**

- 不是严格 SDF，步长和亮度高度耦合，容易在参数变化时爆亮或穿透。
- 注释里保留了多版 golf 历史，阅读时要以文件最上方实际代码为准。
- 场景材质全部来自距离累积，没有法线、阴影或真实表面 shading。

### #728 Accretion [312] / 312 字符短码风格的吸积盘 shader

- 原站：https://www.shadertoy.com/view/WcKXDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/WcKXDV-Accretion_312_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、火焰、极光、闪电、等离子与能量线、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。

**做法拆解**

### 当前代码阅读 mainImage 只有 20 步主循环。每步从屏幕方向得到采样点 p，再把它转成极坐标空间：角度、深度和半径偏移共同组成新的 p。内部 7 次 turbulence 循环把 sin(p.yzx*d+iTime+.3*i)/d 加到 p，这里把主 raymarch 迭代号 i 加入扰动相位，作者称这是产生折射感的关键。 距离项 length(vec4(.4*cos(p)-.4, p.z)) 把三通道余弦波和 z 组合成管状/环状场，颜色用 cos(p.x+i*.4+z+vec4(...)) 按角度、步数和深度调色。最终 tanh(O*O/4e2) 压缩亮度。 ### 教学拆解建议 - 教学书中建立“公式吸积盘 vs 物理吸积盘”的对照小节。 - 可补“把迭代号加入 turbulence 为何产生折射感”的文字示意。 - 前端标签建议补 code-golf-accretion、polar-ring-formula、iteration-phase-refraction。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、火焰、极光、闪电、等离子与能量线。难度 2，定位：案例样本。 学习说明： 一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。 学习要点： - 这是公式化短码吸积盘，不包含光线弯曲、温度盘或真实引力透镜，学习重点是空间错觉公式…

**独特亮点**

极坐标变换是短码吸积盘/旋涡类效果的核心。；把 raymarch 迭代号混入扰动相位，可以制造随深度变化的折射感。；余弦向量距离场能用很少代码生成亮环和条纹。；短码 shader 仍然值得记录具体公式，否则只剩视觉标签。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 未在源码中看到明确许可声明。
- 这是艺术化短码效果，不是物理准确吸积盘。
- 参数高度压缩，微小改动可能显著改变画面。

### #752 Plasma [238] / 短代码 plasma 能量球案例

- 原站：https://www.shadertoy.com/view/WfS3Dd
- 深读：[doc](../../../01-深读源文档/逐篇分析/WfS3Dd-Plasma_238_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、曲线_线段距离、色调映射、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 tanh/exp 调色，在单 pass 中生成红蓝双色的流动亮带。适合作为“少量代码生成强风格抽象能量效果”的学习样本。

**做法拆解**

### 当前代码阅读 单 Image pass，无纹理和 buffer。mainImage 里把屏幕坐标中心化并按高度校正宽高比，z 用 4.0 - 4.0*abs(0.7-dot(p,p)) 形成类似球体截面的深度权重，越接近指定半径越容易产生亮边。 变量 f 是流动坐标，初始值来自 p*z。循环 8 次，每次把 (sin(f)+1).xyyx * abs(f.x-f.y) 累加进颜色，同时用 cos(f.yx*i.y+i+iTime)/i.y + 0.7 改写 f。这里没有显式噪声函数，流动感来自正弦/余弦的相互反馈、迭代次数和时间项。 最后用 tanh(7.0*exp(...)/O) 做强压缩调色和边缘衰减。这个写法会把累积颜色的倒数关系转成高亮曲线，所以亮带集中在坐标扭曲产生强梯度的位置。 ### 教学拆解建议 - 写一个变量语义展开版，用于教学手册解释 code-golf shader。 - 和 70s Melt 对比：两者都是迭代坐标反馈，但一个直接调色，一个用径向 mask 和 HDR 压缩成能量球。 - 进一步复查 tanh/exp 调色如何影响红蓝亮带位置。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 tanh/exp 调色，在单 pass 中生成红蓝双色的流动…

**独特亮点**

用 dot(p,p) 构造径向权重，可以快速得到球形或环形的视觉约束。；坐标反馈不一定要用 noise，三角函数互相喂入也能生成 fluid-like 的流动纹理。；abs(f.x-f.y) 可以把两个坐标分量的差异转成亮线或能量脊。；tanh 适合压缩高动态范围，让短代码产生类似 tone mapping 的柔和高光。；code-golf shader 可读性弱，整理知识库时要把变量语义重新展开。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#819 Rocaille [200] / 200 字符级别的抽象光流 shader、#578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader、#286 Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader

**边界与注意**

- 代码高度压缩，变量复用多，不适合作为工程结构模板。
- 没有真实体积、粒子或流体状态，不能按物理模拟理解。
- 没有明确的源码许可证标记，作为改写参考时应保留来源链接并避免直接复制表达式。

### #817 Sunset [280] / 极短代码的日落云带 raymarch shader

- 原站：https://www.shadertoy.com/view/wXjSRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/wXjSRt-Sunset_280_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。

**做法拆解**

### 当前代码阅读 这是 Xor 的 280 字符风格展开版。mainImage 做 100 步 raymarch，每步用屏幕方向得到采样点 p，再在小循环里用多频 sin(p.yzx*d - .2*t)/d 做 turbulence。距离项由 s=.3-abs(p.y) 控制：接近水平云带时步长变小，因此积累更多颜色。 颜色直接用 cos(s/.07+p.x+.5*t-vec4(3,4,5,0)) 生成相位错开的 RGB，并用 exp(s/.1)/d 按云深和步距增亮。最后 tanh(O*O/4e8) 做强压缩 tonemap，得到高亮但不过曝的夕阳带。 ### 教学拆解建议 - 教学书中和 Singularity [381] 放在短码公式章节，比较“主题暗示靠哪些变量完成”。 - 可补“step size controls density”的短码 raymarch 图解。 - 前端标签建议补 code-golf-sunset、sine-turbulence、formula-atmosphere。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。 学习说明： 一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。 学习要点： - 通过让目标区域步长变小，可以在短 ra…

**独特亮点**

通过让目标区域步长变小，可以在短 raymarch 中自然增加局部密度。；多频正弦扰动是短码 shader 替代噪声函数的常见办法。；cos(vec4 phase) 能用极少代码得到多通道调色。；tanh tonemap 很适合压缩高亮累积。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#716 in my crawl space / 4k intro 移植的灰度通道 raymarch shader、#457 Aurora [399 chars] / 极短 volumetric godray 参考

**边界与注意**

- 未在源码中看到明确许可声明。
- 代码为短码艺术，语义和参数都高度压缩。
- 效果是抽象云带，不提供真实天空/地形模型。

### #819 Rocaille [200] / 200 字符级别的抽象光流 shader

- 原站：https://www.shadertoy.com/view/WXyczK
- 深读：[doc](../../../01-深读源文档/逐篇分析/WXyczK-Rocaille_200_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿、曲线_线段距离、Bloom_Glow、色调映射、可完整预览、反馈 Buffer、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。

**做法拆解**

### 当前代码阅读 单 Image pass，代码极短。坐标 p=(I+I-v)/v.y/.3 把像素居中，并按屏幕高度归一化到较大的局部空间。 外层循环 9 次，每一层把一个颜色相位 (cos(i+vec4(0,1,2,3))+1.)/6. 加到输出。真正的形变来自内层循环：for(v=p,f=0.; f++<9.; v += sin(v.yx*f+i+iTime)/f);。它不断用交换后的 v.yx 乘以频率，再叠加随时间变化的正弦扰动，形成多尺度的折流。 每一层的贡献按 1.0/length(v) 衰减，所以被内层扰动压近原点或曲线骨架的位置会发亮。最后 O = tanh(O*O) 做软截断和提亮，使高亮区域不过曝太多，同时保留鲜艳色彩。 ### 教学拆解建议 - 标签建议：code golf、2D field、sine warp、inverse length glow、phase color、tanh tonemap。 - 手册中建议把内层循环逐步迭代可视化，帮助理解弯曲场如何形成。 - 可与 Rococo/贝壳类真实几何区分：本条只是抽象场纹理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： 一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。 学习要点： - 这类 200 字符级抽象场要先拆成四件事：坐标归一化、内层坐标反…

**独特亮点**

v += sin(v.yx*f + phase)/f 是很紧凑的二维湍流写法。；多层颜色可以直接用 cos(i + channelOffset) 得到相位错开的 RGB。；tanh(color*color) 是短代码 shader 中常见的软 tonemap。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#752 Plasma [238] / 短代码 plasma 能量球案例、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader

**边界与注意**

- 画面是纯 2D 场函数，没有明确几何、光照或物理含义。
- 极短代码依赖经验参数，局部调参会明显改变整体图案。

### #288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh...

- 原站：https://www.shadertoy.com/view/lcfXD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcfXD8-kbmarcher_genuary14_2024.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kilobyte_gyroid_field_march_deep）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、SDF_Raymarching、CRT_Glitch_扫描线、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 gyr 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场，并把有限差分梯度直接转成明暗。它的学习价值在于理解 kilobyte shader 的取舍：少写材质、少写结构，但把一个高信息密度的隐式场推到最大视觉产出。

**做法拆解**

### 当前代码阅读 这是 single image pass，无纹理输入。代码只有约 1KB，牺牲了可读性、材质层和严格 SDF 语义，换取极高的信息密度。 - GLSL 行数：38 - GLSL 字节数：1059 - 主要函数名：mainImage, map, norm - 关键技术：kilobyte shader、gyroid 标量场、伪 raymarch、有限差分法线、黑白明暗输出 ### gyroid 标量场 gyr(p) 定义为： - dot(sin(p.xyz), cos(p.zxy)) 它是很多 Shadertoy 抽象体积里常见的 gyroid 基元。map(p) 不返回干净距离，而是把多个项相乘和相加： - 高频 y 方向条纹：1. + .2*sin(p.y*600.) - 嵌套 gyroid：gyr(p*10. + .8*gyr(p*8.)) - 随距离和时间起伏的脉冲：1.+sin(T+length(p.xy)*10.) - z 方向推进的第二组高频 gyroid 因此它更像一个 animated density/isosurface field。把它当 SDF 使用会有风险，但在 1KB 审美里，这种“不完全正确”反而带来粗粝、闪烁、扫描线式的质感。 ### marching 写法 mainImage 从 p = vec3(0.,0.,T/4.) 出发，ray 方向为 normalize(vec3(uvc.xy,1.))。循环最多 90 步： - d += dd - p += rd*d - dd = map(p)*.02 这里不是标准 p = ro + rd*d，而是持续累积 p += r…

**独特亮点**

kilobyte shader 可以把“距离场正确性”让位给“标量场视觉密度”。；gyroid 是低代码量生成复杂管状空间的强力基元。；黑白输出并不低级，关键在于梯度、频率和距离衰减是否组织得好。；不完整 normalize 的梯度也能作为风格化明暗，而不是物理法线。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#669 Stormy Torus [527] / code golf 风格的体积环面风暴样本、#242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher、#727 Dark Transit / 极短的低步数隧道 raymarch、#693 Primitive Portrait / 用少量多面体和路径追踪阴影生成肖像的 executable g...

**边界与注意**

- map 不是可靠 SDF，直接复用到需要精确碰撞或干净表面的项目会出问题。
- 参数高度压缩，缺少语义命名，教学时需要先解压成“场、march、梯度、输出”四层来读。
- 画面稳定性依赖时间和分辨率，容易出现闪烁或 aliasing。

### #818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch

- 原站：https://www.shadertoy.com/view/WXKGRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/WXKGRd-Phosphor_2_318_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_phosphor_ring_raymarch_deep）
- 技术标签：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Bloom_Glow、色调映射、fBM_多层噪声、分形_空间折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 风格的发光体积 raymarch。它沿屏幕射线推进 z，在每个采样点用动态轴变换和多层 sine 湍流扭曲坐标，再以球壳距离和湍流 y 分量共同决定步长；颜色按距离反比累积，并用相位错开的 cosine 生成金蓝色调，最后通过 tanh 压缩成磷光高亮。 在学习地图里，它是“短代码如何压缩复杂体积视觉”的案例。读它的重点不是模仿变量命名，而是理解：球壳吸引、正弦湍流、距离反比发光和 tone map 四件事如何叠出能量体。

**做法拆解**

### 当前代码阅读 主函数只声明几个浮点变量：t 是时间，z 是沿射线的深度，d 是当前步长，s 是中间距离/标量，i 是循环计数。外层循环： 这里把清屏、循环条件和颜色累加都写在 for 语句里。O*=i 在初始时把输出清零；每次循环末尾用 cos(s+phase) 生成 RGB 色相，并除以 d、乘以 z 进行亮度累积。距离越小，贡献越强，这就是体积/边缘发光的来源。 采样点来自： I+I - iResolution.xyy 把像素坐标转成以屏幕中心为原点的射线方向，z 控制当前采样深度，p.z += 5 相当于把相机后移或把物体放到前方。 a 先是一个随时间和步长变化的旋转轴： 这不是标准完整旋转矩阵，但它把点 p 投到/绕一个动态轴进行混合变换，制造出随时间翻卷的坐标。随后内层湍流循环： 这是分形式扰动。每层用不同频率 d 的 sin 改写 a，并以 1/d 衰减。.yzx 通道置换让三个轴互相耦合，形成卷曲、粒状的能量结构。 步长更新： 它把两项相加：一项是到半径 3 球壳的距离，另一项是扰动后坐标的 y 分量绝对值。也就是说，采样会被吸引到一个球壳/环带附近，同时 a.y 的湍流把壳面撕裂成褶皱。颜色累加中的 s 也来自 a.y，所以几何扰动和颜色相位绑定在一起。 最后： 用 tanh 做压缩 tone map，把巨大累积亮度压回 0..1，同时保留高光柔和饱和的 phosphor 感。 ### 教学拆解 建议按五步读： 1. 先把 for 循环拆开，分清初始化、条件、颜色累加和主体。 2. 再读 p = z * normalize(...)。这是最小 raymarch 射线构造。 3. 再读动态轴 …

**独特亮点**

短 shader 可以用 for 语句尾部做颜色累加，但教学文档应拆开解释。；球壳距离加上湍流项，是生成撕裂发光云团的有效套路。；多层 sine + 通道置换可以替代显式 noise/fbm。；距离反比累积会快速产生发光边缘和亮核。；tanh 是短代码里常见的柔和 tone map。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#768 One Way Trip / 单 pass 4k intro / demoscene 分形旅...、#817 Sunset [280] / 极短代码的日落云带 raymarch shader

**边界与注意**

- code-golf 写法可读性低，工程复用前应重构变量和阶段。
- 距离估计不严格，不能当作稳定几何 SDF。
- 没有真实光照、阴影或体积散射模型，主要是视觉公式。

### #578 Cosmic [256 Chars] / 256 字符级别的彩色宇宙轨道 shader

- 原站：https://www.shadertoy.com/view/msjXRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/msjXRK-Cosmic_256_Chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、Bloom_Glow、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。

**做法拆解**

### 当前代码阅读 这个 shader 是 Xor 的短码发光圆盘实验。它把像素坐标先中心化，再乘一个 mat2(1,-1,2,2) 做倾斜/拉伸变换。循环 30 次，每次把变换后的坐标除以与屏幕尺寸和位置相关的量，得到新的局部坐标 I，然后用 abs(length(I)*80 - i) 生成同心 ring attenuation。 弧线不是完整圆：clamp(cos(atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i),0,.6) 只保留角度余弦为正的一段段 arc。颜色来自同一角度相位 cos(a-i+vec4(0,1,2,0))+1，不同通道错相形成彩色轨道。 ### 教学拆解建议 - 教学书中和 Accretion、Sunset、Singularity 放入短码公式分支。 - 可补“ring attenuation + angular arc clipping”的最小公式说明。 - 前端标签建议补 code-golf-arcs、orbital-disc-formula、cosine-palette。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： 一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。 学习要点： - 这是 c…

**独特亮点**

同心环可用 abs(length(coord)*scale；index) 做便宜衰减。；角度余弦裁剪能把完整 ring 变成分段 arc。；矩阵预变换比复杂相机更适合短码制造倾斜透视。；用同一个角度变量驱动遮罩和颜色，相位一致性会更强。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#728 Accretion [312] / 312 字符短码风格的吸积盘 shader、#752 Plasma [238] / 短代码 plasma 能量球案例、#5 Singularity [381] / 极短公式写成的旋转黑洞视觉、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 未在源码中看到明确许可声明。
- 短码压缩牺牲了可读性和精细控制。
- 画面是抽象轨道盘，不包含真实星体或物理运动。

### #795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader

- 原站：https://www.shadertoy.com/view/WtdXR8
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtdXR8-glowingMarblingBlack.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、抗锯齿、Bloom_Glow、Domain Warping、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。

**做法拆解**

### 当前代码阅读 单 Image pass，源码只有 13 行。mainImage 将像素坐标归一化后，在 for(float i=1.0; i<10.0; i++) 中反复用三角函数和时间扰动坐标/颜色。最终颜色来自迭代后的标量对比，形成黑白流线。 这是典型短代码 shader：没有显式 noise 函数，但重复的 sin/cos 坐标反馈等价于廉价的 domain warp。 ### 教学拆解建议 - 标签建议：trig warp、短代码、黑白 marbling、坐标反馈、高对比发光线。 - 可与 Warping - procedural 4 对比：本条极短但不可控，IQ warping 更系统。 - 后续练习可让读者给亮线加 smoothstep 限幅，观察抗锯齿和曝光变化。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 1，定位：案例样本。 学习说明： 一个极短的黑白 marbling 片元 shader。它用几轮正弦/余弦坐标扰动制造流动纹理，再以高对比灰阶输出发光大理石般的黑白涡线。 学习要点： - 这篇只有十几行，核心是 trig-feedback：每轮用当前 uv.y 推动 uv.x，再用更新后的 uv.x 推动 uv.y。 - 扰动幅度按 0.6/i 衰减，少量循环就能形成类似 domain warp 的黑白流线。 - 最终 0.1/abs(sin(iTime-uv.y-uv.x)) 让正弦分母接…

**独特亮点**

短代码 marbling 可以不用噪声表，直接用三角函数反馈坐标。；高对比黑白输出适合先验证流线结构，再替换彩色调色。；用少量循环迭代能在低代码量下制造复杂感。；这种条目适合作为“trig warp 最小模板”收进知识库。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#231 Shield [284] / 极短的科幻 hex shield shader、#819 Rocaille [200] / 200 字符级别的抽象光流 shader、#956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...

**边界与注意**

- 结构控制弱，难以指定具体裂纹或流向。
- 没有抗锯齿和频率控制，细线在缩放时可能闪烁。
- 代码过短，教学时需要额外解释每个扰动项的视觉作用。

### #286 Starship [320] / 320/512 字符风格的飞船残骸发光轨迹 shader

- 原站：https://www.shadertoy.com/view/l3cfW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/l3cfW4-Starship_320_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：2 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_stateless_light_trails_quality）
- 技术标签：火焰、极光、闪电、等离子与能量线、坐标系统、时间驱动与调色、纹理采样、色调映射、Value_Perlin_Simplex 噪声、可完整预览、依赖外部媒体、粒子系统
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。

**做法拆解**

### 当前代码阅读 这是代码高尔夫风格的单 pass。mainImage 中循环 50 个粒子，每个粒子用 index 的正弦值生成颜色相位和闪烁频率。位置也通过短公式随时间和 p 变化，亮度使用类似点光 falloff 的分母，并把正负方向拉伸成拖尾。 整个效果没有真实粒子状态，所有轨迹都是由时间、像素坐标和循环 index 直接算出。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、坐标系统、时间驱动与调色。难度 2，定位：案例样本。 学习说明： 一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。 学习要点： - 这是无状态屏幕粒子，不是飞船物理碎片；每个光迹都由循环 index、时间和当前像素即时算出。 - 坐标旋转和缩放先决定整体斜向运动构图，后续粒子公式只是在这个坐标系里叠加光迹。 - 点光 falloff 叠加各向异性缩放，可以在一个距离公式里同时得到亮核、长拖尾和侧向 glare。 - 通过 index 的正弦值给颜色、闪烁和相位制造差异，是 code-golf 粒子常用的身份生成方式。 - tanh tone mapping 能把许多高亮粒子叠加后的过曝压回可显示范围，保留火光冲击力。 练习方向： - 先写 10 个无状态光点：每个点用 index hash 生成位置、颜色、相位和闪烁，不使用 buffer；确认任意一帧都能从时间…

**独特亮点**

无状态粒子可以只靠 index + time + 屏幕坐标生成。；点光 falloff 加方向缩放能在极短代码里做出拖尾。；颜色相位使用不同 RGB 频率，会比固定橙色更活。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#752 Plasma [238] / 短代码 plasma 能量球案例、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#457 Aurora [399 chars] / 极短 volumetric godray 参考

**边界与注意**

- 代码为压缩表达，可维护性低。
- 没有真实物理或碰撞，只是视觉轨迹。
- 标题含现实事件灵感，后续分类应按“高尔夫粒子/再入轨迹/发光碎片”记录。

### #360 [2TC 15] Mystery Mountains / 极限压缩的程序化山脉 shader

- 原站：https://www.shadertoy.com/view/llsGW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/llsGW7-_2TC_15_Mystery_Mountains.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tiny_texture_heightfield_mountain_quality）
- 技术标签：地形、山谷、沙漠与自然场景、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。

**做法拆解**

### 当前代码阅读 这是 259 字符挑战风格的极短 shader。核心宏 F 对同一张纹理做不同频率/幅度采样，循环里不断推进 p += d，把纹理高度层当作山体高度。t = F F F F F F 把 6 层频率叠起来，if(t.x > p.y*.007+1.3) break 相当于沿视线撞到高度场。 颜色也被压缩在循环中：c = 1. + d.x - t*i; c.z -= .1，随着步进深度 i 变化得到远近层次和蓝色通道差异。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：地形、山谷、沙漠与自然场景。难度 4，定位：案例样本。 学习说明： 一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。 学习要点： - 这类极短 shader 的第一步不是照抄压缩写法，而是把宏展开成“采样高度、沿射线推进、判断命中、根据深度调色”四个清晰动作。 - 多频纹理高度能快速给出山脊起伏，视觉上像高度场；它不需要真实岩石材质，也能靠剪影和层叠关系成立。 - 固定步进里的循环索引天然提供远近信息，颜色可以直接随步数变浅、变蓝或变雾，从而形成山水式空间层次。 - 这种作品证明“山脉效果”的最低结构是轮廓、深度雾和色彩梯度，不是完整地形法线、材质和光照。 - 纹理输入是视觉必需资源；缺它时应把案例归为纹理高度场压缩技巧，而不是纯数学地形生成。 练习方向： - 第一阶段展开压缩宏。把原始宏改写成 sampleHeight、march…

**独特亮点**

多频纹理高度可以快速伪造连绵山脊。；步进深度天然可转成雾化和远近明暗。；极短 shader 适合学习“最小可行视觉结构”，不适合直接扩展维护。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#6 Then and Before - PC4k by Altair / PC 4k intro 式的灰阶多场景 madtracing...、#456 MountainBytes: PPPP 4KiB Windows / 4KiB intro 风格的紫色霓虹山脉飞行 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...

**边界与注意**

- 几乎没有可读命名，真正理解要把宏展开看。
- 依赖纹理输入，不是纯数学山体。
- 没有地表材质、相机控制或真实光照。

### #1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader

- 原站：https://www.shadertoy.com/view/XXyGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XXyGzh-Zippy_Zaps_394_Chars_.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 80
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_singular_energy_field_quality）
- 技术标签：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期、分形_空间折叠、可完整预览、反馈 Buffer、时间累积
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。

**做法拆解**

### 当前代码阅读 Image pass 只有一个高度压缩的 mainImage，Common 只提供一个安全版 stanh，当前主代码实际使用内建 tanh。它的主体是 19 次循环，每次根据当前 uv、时间和累积颜色 o 更新坐标，再把 (1 + cos(z+t)) / length(...) 加到颜色中。 这个写法有几个关键点： - 坐标先归一到以屏幕中心为原点的小范围。 - 循环中不断用旋转矩阵、tanh(dot(u,u)*cos(...)) 和指数/余弦项扭曲 uv。 - 分母里有 length(sin(...))，当场函数接近零时亮度爆发，形成细电弧。 - 最后用一个有理式压缩 o，避免亮度无限爆掉，同时保留高光。 它是 code-golf/压缩 shader 风格，理解时不能按传统“几何、材质、灯光”拆，而要按“迭代坐标变形 + 奇异亮度场”看。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个 394 字符级别的压缩闪电 shader。它在短循环中反复扭曲屏幕坐标，并在三角函数场接近奇异点的位置累积高亮，形成蓝白粉色电弧和发光云雾。适合学习 code golf shader、迭代域变形和用数学奇异性制造能量线条。 学习要点： - 亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。 - 累积颜色参与下一步坐标扰动，会让画面更有反馈感。 - 最后做亮度压缩，能让强高…

**独特亮点**

亮线不一定要显式画线，可以来自距离/三角函数分母的尖峰。；累积颜色参与下一步坐标扰动，会让画面更有反馈感。；最后做亮度压缩，能让强高光和雾化背景同时存在。；短 shader 的变量命名和控制流高度压缩，适合单独转写成可读版本再学习。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#18 [TWITCH] Mandelbox Sweeper / Twitch live coding 产物的 Mandelbo...、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道

**边界与注意**

- 可读性很低，不适合作为教学源码直接扩展。
- 没有可控的几何对象，参数微调可能导致整体风格突变。
- 视觉主题靠数学场涌现，难以精确指定电弧位置。

### #956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader

- 原站：https://www.shadertoy.com/view/XsXXDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXXDn-Creation_by_Silexars.md)
- 学习位置：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧
- 难度与角色：4 / 案例，优先级 68
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_1k_optical_demoscene_quality）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、Bloom_Glow、色散_RGB Shift、Domain Warping、分形_空间折叠、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。

**做法拆解**

### 当前代码阅读 单 Image pass，只有一个 mainImage。它的特色不是函数架构，而是高度压缩的表达式：通过坐标归一化、时间、三角函数、长度场和颜色通道偏移生成对称光斑。代码结构符合 1k intro 的写法：少函数、少命名、把效果压在一个片元表达里。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 学习要点： - 这篇要按 demoscene/code-golf 阅读：少变量、少函数、高密度表达，学习目标是把压缩公式展开成可解释的坐标场。 - length(p) 提供中心半径，p/l 提供径向方向，二者组合能做环形推拉、中心爆点和透镜呼吸。 - mod(uv, 1.0) - 0.5 把变形后的坐标折回重复单元，反比距离项把单元中心变成高亮光斑阵列。 - R/G/B 三个通道使用轻微不同的相位或坐标，会自然产生色散、棱镜和镜头错觉。 - 它不是正式 lens flare 后处理；没有输入亮区、遮挡和 bloom，只是直接从坐标场生成抽象光学图案。 练习方向： - 把原始短代码转写成 centered…

**独特亮点**

用 length、sin/cos 和坐标折叠做中心对称结构。；RGB 通道轻微偏移可以制造色散/棱镜感。；黑底 + 高亮小面积发光是低成本提升视觉冲击力的办法。

**学习动作**

- 把一个效果转写成可读版
- 比较快版和高质量版
- 记录一个可复用近似

**对照阅读**

#795 glowingMarblingBlack / 极短的黑白 marbling 片元 shader、#462 [Inércia 2022] Glowing Fibers / live coding 风格的发光纤维 raycasting...、#1000 Zippy Zaps [394 Chars] / 394 字符级别的压缩闪电 shader、#231 Shield [284] / 极短的科幻 hex shield shader

**边界与注意**

- 几乎没有可读结构，教学价值更多在“效果观察”，不在模块化代码。
- 这种压缩写法不适合直接作为可维护 shader 模板。
