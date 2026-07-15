# 11.6 性能预算、压缩表达与 Demoscene

[返回教学手册目录](../说明.md)

所属阶段：11 随机积分、优化与完整作品

理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。

## 学习定位

### 要掌握的概念

- 性能预算、压缩表达与 Demoscene
- 理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。

### 练习目标

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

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
| #269 Reclaim the streets / live-coded 正交城市 morph shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。 | [doc](../../../01-深读源文档/逐篇分析/fdSGWw-Reclaim_the_streets.md) |
| #569 Foggy Mountains 2 / 短代码雾山 raycast shader | 已深读，已有二次复查记录（reviewed_visual_and_code_foggy_mountains_noise_raycast_deep） | 一个短代码雾山 raycast shader。它用 2D 噪声纹理切片构造 3D noise，用多层噪声生成山体高度和云雾密度；相机沿山脊前进并贴合地形高度；raymarch 时同时寻找地形和累积云雾，最终按距离和雾量在地面、天空、云色之… | [doc](../../../01-深读源文档/逐篇分析/Msf3zX-Foggy_Mountains_2.md) |
| #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa） | 一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。 | [doc](../../../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md) |
| #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher | 已深读，已有二次复查记录（reviewed_visual_and_code_micro_raymarch_codegolf_deep） | 一个 code-golf 版微型 raymarcher。它只使用 mainImage 的两个输入输出变量：p 同时充当颜色、位置和迭代状态，f.x 同时充当屏幕坐标和循环次数。空间函数由三角函数组合构成，循环中不断对状态做收缩和乘法调制，… | [doc](../../../01-深读源文档/逐篇分析/DlBcz1-Microraymarcher_156_chars_.md) |
| #222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_dust_volume_deep） | 一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass… | [doc](../../../01-深读源文档/逐篇分析/cdG3Wd-Dust_417_Chars_.md) |
| #752 Plasma [238] / 短代码 plasma 能量球案例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 tanh/exp 调色，在单 pass 中生成红蓝双色的流动亮带。适合作为“少量代码生成强风格抽象能量效果”的学习样… | [doc](../../../01-深读源文档/逐篇分析/WfS3Dd-Plasma_238_.md) |
| #817 Sunset [280] / 极短代码的日落云带 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。 | [doc](../../../01-深读源文档/逐篇分析/wXjSRt-Sunset_280_.md) |
| #288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh... | 已深读，已有二次复查记录（reviewed_visual_and_code_kilobyte_gyroid_field_march_deep） | kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 gyr 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场… | [doc](../../../01-深读源文档/逐篇分析/lcfXD8-kbmarcher_genuary14_2024.md) |

### 横向比较顺序

- 性能预算、短代码与 Demoscene：4 个。先读 #752 Plasma [238] / 短代码 plasma 能量球案例、#288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh...、#669 Stormy Torus [527] / code golf 风格的体积环面风暴样本，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。
- SDF 表面查询与光线步进：3 个。先读 #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#269 Reclaim the streets / live-coded 正交城市 morph shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 高度场求根与单值表面：1 个。先读 #569 Foggy Mountains 2 / 短代码雾山 raycast shader，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- Hash、噪声与多频程序信号：1 个。先读 #817 Sunset [280] / 极短代码的日落云带 raymarch shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 坐标、时间与直接着色：1 个。先读 #818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa） | 一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。 | [doc](../../../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md) |

本章学习目标：理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。

## 本章技术分布

- Shader 数量：10
- 难度范围：1-5
- 角色结构：案例 8，封顶 1，核心 1
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 9，二次审计候选 8

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 闪电、极光、霓虹与发光能量线 | 5 |
| 火焰、等离子与燃烧密度场 | 4 |
| 体积受光、阴影密度与发光载荷 | 4 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 2 |
| fBM、Ridged 与多频分形信号 | 2 |
| 程序地形、LOD 与大尺度景观 | 1 |
| 高度场步进、割线与单值表面求根 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 模块化 SDF 场景、材质 ID 与镜头组织 | 1 |
| 云、烟、雾的多尺度密度场 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 性能预算、短代码与 Demoscene（4）

合并读法：这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。 共享技术主要是 火焰、等离子与燃烧密度场、实体玻璃、内部追踪、Beer 吸收与色散、CRT、Glitch、像素化与显示设备模拟。 本章目标仍然是：理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #752 Plasma [238] / 短代码 plasma 能量球案例 | 1 | 案例 | 用 dot(p,p) 构造径向权重，可以快速得到球形或环形的视觉约束。；坐标反馈不一定要用 noise，三角函数互相喂入也能生成 fluid-like 的流动纹理。；abs(f.… |
| #288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh... | 2 | 案例 | kilobyte shader 可以把“距离场正确性”让位给“标量场视觉密度”。；gyroid 是低代码量生成复杂管状空间的强力基元。；黑白输出并不低级，关键在于梯度、频率和距离… |
| #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本 | 3 | 案例 | 对 torus 距离和噪声形态取 max()，可以把云状纹理限制在环面结构附近。；tanh() 是 compact shader 常用 tone mapping，能压住高亮累积。… |
| #956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader | 4 | 案例 | 用 length、sin/cos 和坐标折叠做中心对称结构。；RGB 通道轻微偏移可以制造色散/棱镜感。；黑底 + 高亮小面积发光是低成本提升视觉冲击力的办法。 |

### SDF 表面查询与光线步进（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场。 本章目标仍然是：理解循环预算、分支、采样数、精度、未初始化状态和短代码取舍。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher | 2 | 案例 | code-golf 可以用输出颜色变量暂存 raymarch 状态。；f.x-- > 0. 这种写法能把坐标变成循环计数器。；隐式场不一定必须是严格 SDF，也能通过迭代制造空间… |
| #222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh... | 4 | 案例 | 在极简 shader 里，宏可以把 mainImage、resolution、texture sample 全部缩成短符号。；用 mod 和 abs 重复折叠空间，可以用很少代码… |
| #269 Reclaim the streets / live-coded 正交城市 morph shader | 5 | 封顶 | livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。；正交相机和左右镜像能让有限几何显得更宏大。；城市到自然的 morph 可以通过同一 S… |

## 案例详解

### #269 Reclaim the streets / live-coded 正交城市 morph shader

- 原站：https://www.shadertoy.com/view/fdSGWw
- 深读：[doc](../../../01-深读源文档/逐篇分析/fdSGWw-Reclaim_the_streets.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：5 / 封顶，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：模块化 SDF 场景、材质 ID 与镜头组织、距离场重复、格元实例化与局部坐标、闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结构侵入/重塑的 demoscene 转场。

**做法拆解**

### 当前代码阅读 源码开头说明这是 Revision 2021 Shader Showdown 半决赛现场 25 分钟 live coding 的获胜 shader。代码高度压缩，bo 是 box 距离，fb 生成环形/柱状/路灯/有机结构片段，mp 是主距离/材质场，会在循环中对空间做旋转、折叠、缩放和重复，逐层生成街道与有机管线的混合。 tr 是 raymarch 函数，固定正交方向向前 march；主函数计算法线、AO/soft shadow 宏，并用时间 tt=mod(iTime,62.82)+8. 驱动转场和形态变化。标题里的 reclaim 体现在城市几何和自然/有机结构的 morph。 ### 教学拆解建议 - 教学书中和 Descent 3D 对照：一个是网格 DDA 城市，一个是 live-coded SDF 城市 morph。 - 可补 live coding 读法：先找距离场角色，再理解压缩变量。 - 前端标签建议补 livecoding-sdf、urban-organic-morph、orthographic-demoscene、revision-2021。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：大型场景组织、材质 ID、模块化与镜头、空间重复、镜像、折叠与分形距离估计。难度 5，定位：综合案例。 学习说明： 一个 live-coded 正交城市 morph shader。它用压缩的 SDF box、环形和折叠重复结构构造街道、路灯、建筑与有机藤蔓，并用时间驱动城市被自然结…

**独特亮点**

livecoding shader 往往用少数短函数承担多种形态，读时要按距离场角色拆解。；正交相机和左右镜像能让有限几何显得更宏大。；城市到自然的 morph 可以通过同一 SDF 中的 mix/时间参数实现。；现场作品的注释是重要元数据，应记录比赛、时间和创作上下文。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher

**边界与注意**

- 源码中未看到明确许可声明。
- 代码为现场压缩写法，可读性和可维护性不高。
- 本地截图只是一帧，无法覆盖 62 秒转场。

### #569 Foggy Mountains 2 / 短代码雾山 raycast shader

- 原站：https://www.shadertoy.com/view/Msf3zX
- 深读：[doc](../../../01-深读源文档/逐篇分析/Msf3zX-Foggy_Mountains_2.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_foggy_mountains_noise_raycast_deep）
- 技术标签：高度场步进、割线与单值表面求根、扭曲、弯曲、位移与非严格距离场、程序地形、LOD 与大尺度景观
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短代码雾山 raycast shader。它用 2D 噪声纹理切片构造 3D noise，用多层噪声生成山体高度和云雾密度；相机沿山脊前进并贴合地形高度；raymarch 时同时寻找地形和累积云雾，最终按距离和雾量在地面、天空、云色之间混合。画面重点是延时云海和山体被雾吞没的氛围。 在学习地图里，它是“地形和雾可以共用一次 march”的案例。它适合对比那些把地形、云、体积雾拆成多个昂贵 pass 的方案，展示短代码自然场景如何靠一致的噪声空间完成。

**做法拆解**

### 当前代码阅读 noise(vec3 x) 用 2D 纹理模拟 3D noise。它把 z 方向乘 64，取相邻两个 z slice 对应的 2D uv，再按 z 小数部分插值： 这是一种常见折中：没有真正 3D 噪声纹理时，用 2D 纹理切片加偏移构造连续三维噪声。 noises(vec3 p) 叠加 5 层 noise，每层频率翻倍、权重约为 1/i，并用上一层结果轻微扰动 p 的 y/z，制造更自然的云山纹理。base(p) 给出大尺度地形基底，ground(p) 则把基底、高频噪声和 p.y 合成一个隐式高度函数： 当 ground(p) 接近 0，就表示射线接近山体表面。这里不是标准 SDF，但可以作为地形 raycast 的步进依据。 clouds(p) 和地形共用噪声。它先取 base(p)，再把 p.y 根据地形基底和高度做偏移： 这会让云雾贴近山体高度，并随 time+iMouse.y 快速平移，形成延时云层。 主函数里的时间很特别： 它既连续快速推进，又每隔一段时间加一个大跳变，增强 timelapse 感。相机位置沿 z 方向前进，y 值跟随 base(campos) 调整，让镜头始终贴近地形上方。 raymarch 循环最多 49 步： test 同时作为到地形的粗距离和步长。min(test,i*i*0.5) 限制早期步长，避免跨过地形。雾量在同一循环里累积，clouds(p1) 决定当前点的云密度。循环结束后，如果距离很远，就更多混天空；如果雾量高，就更多混云色。 光照很简化。light 来自 ray 和 sun 的点积变化，amb 通过在命中点上方和太阳方向偏移后再次调用 gro…

**独特亮点**

2D 噪声纹理可以通过 z 切片偏移插值变成 3D noise。；地形和云雾共享噪声空间，会让自然场景更统一。；相机高度跟随地形基底，可以快速得到贴地飞行视角。；在地形 raymarch 中同步累积云雾，能节省结构复杂度。；远景混天空、近景混云色，是雾山氛围的主要控制杆。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#752 Plasma [238] / 短代码 plasma 能量球案例、#817 Sunset [280] / 极短代码的日落云带 raymarch shader

**边界与注意**

- ground 不是严格 SDF，步进靠经验参数，可能跨过细节。
- 云雾是密度近似，没有真实体积散射和阴影。
- 山体材质很简化，缺少明确岩石、植被或雪线层次。

### #669 Stormy Torus [527] / code golf 风格的体积环面风暴样本

- 原站：https://www.shadertoy.com/view/tcccRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/tcccRl-Stormy_Torus_527_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：3 / 案例，优先级 89
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。

**做法拆解**

### 当前代码阅读 这是单 Image pass，无外部输入。所有逻辑都在 mainImage() 内，并提供一份 “Not so golfed version” 注释，便于理解。 主循环最多 100 步，用 d 表示沿视线累积距离，k = vec3((I+I-r.xy)/r.y*d, d-10.) 生成当前采样点。k.xz 随时间旋转；当 k.y < -6.3 时做一次折返并降低最终亮度 m，形成镜面/下半部变化。 内层循环用 p.yz += cos(...) - abs(dot(sin(...), ...)) 迭代扰动点位，制造风暴湍流。距离估计混合两类形态：sin(length(ceil(4.*k.z)+k)) 的格状/云状纹理，以及 sin(length(p)-1.) 的球形扰动，再与 torus 距离 sqrt(dot(k,k)+16.-8.*length(k.xy))-1.5 做 max()。颜色每步用 1.3/w * sin(vec4(1,2,3,1)+i*.5) 累积，最后 tanh(O*O/1e6)*m tone map。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 前端主题补充 code-golf, storm-torus, volumetric-turbulence, cc-by-nc-sa。 - 与其它 compact volumetric 和 torus raymar…

**独特亮点**

对 torus 距离和噪声形态取 max()，可以把云状纹理限制在环面结构附近。；tanh() 是 compact shader 常用 tone mapping，能压住高亮累积。；注释中的未压缩版本可作为理解 golfed 主体的桥梁。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh...、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch

**边界与注意**

- 代码高度压缩，变量复用多，不适合直接作为工程模板。
- 距离场和体积密度都是经验混合，不能按严格 SDF 或物理体积解释。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

### #242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher

- 原站：https://www.shadertoy.com/view/DlBcz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/DlBcz1-Microraymarcher_156_chars_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：2 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_micro_raymarch_codegolf_deep）
- 技术标签：闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 版微型 raymarcher。它只使用 mainImage 的两个输入输出变量：p 同时充当颜色、位置和迭代状态，f.x 同时充当屏幕坐标和循环次数。空间函数由三角函数组合构成，循环中不断对状态做收缩和乘法调制，最终得到有空间遮挡、霓虹色块和动态流动感的抽象 3D 图。 在学习地图里，它不是“照抄模板”，而是“拆解 raymarch 最小语法”的案例。先学正常 SDF raymarch，再看这个 shader，会更容易理解哪些变量只是工程清晰度，哪些步骤才是算法骨架。

**做法拆解**

### 当前代码阅读 完整核心只有一个 mainImage： 这里最重要的 code-golf 技巧是变量复用。p 名义上是输出颜色 fragColor，但在循环里也被当作 raymarch 状态；f 名义上是 fragCoord，但 f.x-->0. 被用成循环计数器。表达式 f.x-- > 0. 每次检查当前 x 坐标是否大于 0，然后后减一，因此屏幕越靠右，循环次数越多。 初始化阶段： 它把屏幕坐标放进 p.xy，把 p.z 设成约 0.4，把 p.w 设成 -0.6。这个 p 同时承载了位置、深度、颜色中间值。正常 raymarcher 会有 ro、rd、t、pos、dist，这里全部被塞进一个 vec4。 循环体和递推表达式配合形成“伪 raymarch”。循环体： 把当前状态向 z 分量收缩并混合，最终也把状态压到颜色范围。for 的第三段： 是隐式场和步进因子的合体。cos 组合提供周期性空间结构，length(...) 产生随位置变化的标量，iTime 让结构流动，.9 + .1*... 控制每步放大或收缩。它不是严格的 signed distance field，也没有常规的命中阈值；但它保留了 raymarch 的核心味道：反复用空间函数更新沿射线传播的状态。 源码注释里还给出了作者的推导路线：从 p += f(p)*rd 的常规 SDF raymarch，逐步观察到如果射线方向可以近似成归一化位置，步进和位置可以因式合并，最后变成 p *= 1 + f(p)*step 一类的乘法递推。156 字符版就是把这个递推压缩后的结果。 ### 教学拆解 建议按五步读： 1. 先把它改写成多行格式，确认…

**独特亮点**

code-golf 可以用输出颜色变量暂存 raymarch 状态。；f.x-- > 0. 这种写法能把坐标变成循环计数器。；隐式场不一定必须是严格 SDF，也能通过迭代制造空间感。；把复杂递推压缩成乘法形式，是微型 shader 常见策略。；读极简 shader 时，先还原成正常写法，比逐字符猜更有效。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#269 Reclaim the streets / live-coded 正交城市 morph shader

**边界与注意**

- 它不是可维护模板，变量语义高度混杂。
- 没有明确 SDF、法线、材质、阴影或相机控制。
- 屏幕 x 坐标参与循环次数，画面和性能都与分辨率/位置绑定。

### #222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...

- 原站：https://www.shadertoy.com/view/cdG3Wd
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdG3Wd-Dust_417_Chars_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：4 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_dust_volume_deep）
- 技术标签：SDF 基元与距离函数语义、实体玻璃、内部追踪、Beer 吸收与色散、Buffer 管线、反馈初始化与状态生命周期、闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass 只显示反馈结果。最终画面像一张高噪点、高对比的体积光废墟照片。

**做法拆解**

### 当前代码阅读 这个 shader 的重点是极限压缩。Common 定义了旋转矩阵宏 R、缩写版 mainImage 宏 M 和贴图读取宏 T，把常用样板代码压到很短。Image pass 只负责 O = T，也就是把 Buffer A 的结果显示出来；真正的体积效果全在 Buffer A。 Buffer A 的相机也写得很短：d = vec3(I+I,r)-r 从屏幕坐标和分辨率构造朝向，p = iTime/r/.3-6. 同时作为相机位置/起点，随后用 d.yz *= R-.3 把镜头向下俯一点。这里的代码不追求清晰变量名，而是用最短表达式完成相机、时间推进和旋转。 主体 raymarch 外层约 100 次。每步把 p 沿 d 前进，再进入一个内层分形距离估计：i 从 100 逐级乘 .4 缩小，mod(v,i+i)-i 把空间折进重复 cell，abs 让盒体对称，min/max 组合出重复盒子/建筑残骸状的距离。这个距离场不是精确建筑模型，但足够提供废墟轮廓和遮挡节奏。 最有意思的是作者注释里的 dust trick：在 100 次正常 raymarch 后，把 ray 位置随机拉回到“相机与交点之间”的某个点，随机量来自 iChannel1 噪声纹理；然后把 ray direction 设成 vec3(1,1,1) 继续 march。这样最终深度/亮度不只来自表面命中，也来自沿相机到命中点之间随机抽到的尘埃位置，于是出现了颗粒状体积光。 最后 O.rg = T.gb 把上一帧/当前 buffer 的通道错开，形成基本色差。Image pass 读取 Buffer A；metadata 里的 mus…

**独特亮点**

在极简 shader 里，宏可以把 mainImage、resolution、texture sample 全部缩成短符号。；用 mod 和 abs 重复折叠空间，可以用很少代码生成复杂建筑/盒体结构。；第一次 march 中用随机贴图把点拉回相机方向，是一种低成本的尘埃体积分布技巧。；反馈 buffer 可以承接主要渲染结果，Image pass 只做显示和轻量后处理。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#269 Reclaim the streets / live-coded 正交城市 morph shader、#956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader

**边界与注意**

- 为了字符数牺牲了可读性，很多变量语义只能靠执行路径和注释反推。
- 画面是高度风格化的噪声/体积光，不适合需要稳定几何语义的场景。
- 本地截图有强烈低清颗粒感，这是作品风格的一部分，不是渲染错误。

### #752 Plasma [238] / 短代码 plasma 能量球案例

- 原站：https://www.shadertoy.com/view/WfS3Dd
- 深读：[doc](../../../01-深读源文档/逐篇分析/WfS3Dd-Plasma_238_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 tanh/exp 调色，在单 pass 中生成红蓝双色的流动亮带。适合作为“少量代码生成强风格抽象能量效果”的学习样本。

**做法拆解**

### 当前代码阅读 单 Image pass，无纹理和 buffer。mainImage 里把屏幕坐标中心化并按高度校正宽高比，z 用 4.0 - 4.0*abs(0.7-dot(p,p)) 形成类似球体截面的深度权重，越接近指定半径越容易产生亮边。 变量 f 是流动坐标，初始值来自 p*z。循环 8 次，每次把 (sin(f)+1).xyyx * abs(f.x-f.y) 累加进颜色，同时用 cos(f.yx*i.y+i+iTime)/i.y + 0.7 改写 f。这里没有显式噪声函数，流动感来自正弦/余弦的相互反馈、迭代次数和时间项。 最后用 tanh(7.0*exp(...)/O) 做强压缩调色和边缘衰减。这个写法会把累积颜色的倒数关系转成高亮曲线，所以亮带集中在坐标扭曲产生强梯度的位置。 ### 教学拆解建议 - 写一个变量语义展开版，用于教学手册解释 code-golf shader。 - 和 70s Melt 对比：两者都是迭代坐标反馈，但一个直接调色，一个用径向 mask 和 HDR 压缩成能量球。 - 进一步复查 tanh/exp 调色如何影响红蓝亮带位置。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 tanh/exp 调色，在单 pass 中生成红蓝双色的流动…

**独特亮点**

用 dot(p,p) 构造径向权重，可以快速得到球形或环形的视觉约束。；坐标反馈不一定要用 noise，三角函数互相喂入也能生成 fluid-like 的流动纹理。；abs(f.x-f.y) 可以把两个坐标分量的差异转成亮线或能量脊。；tanh 适合压缩高动态范围，让短代码产生类似 tone mapping 的柔和高光。；code-golf shader 可读性弱，整理知识库时要把变量语义重新展开。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#269 Reclaim the streets / live-coded 正交城市 morph shader、#569 Foggy Mountains 2 / 短代码雾山 raycast shader

**边界与注意**

- 代码高度压缩，变量复用多，不适合作为工程结构模板。
- 没有真实体积、粒子或流体状态，不能按物理模拟理解。
- 没有明确的源码许可证标记，作为改写参考时应保留来源链接并避免直接复制表达式。

### #817 Sunset [280] / 极短代码的日落云带 raymarch shader

- 原站：https://www.shadertoy.com/view/wXjSRt
- 深读：[doc](../../../01-深读源文档/逐篇分析/wXjSRt-Sunset_280_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、fBM、Ridged 与多频分形信号、闪电、极光、霓虹与发光能量线、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。

**做法拆解**

### 当前代码阅读 这是 Xor 的 280 字符风格展开版。mainImage 做 100 步 raymarch，每步用屏幕方向得到采样点 p，再在小循环里用多频 sin(p.yzx*d - .2*t)/d 做 turbulence。距离项由 s=.3-abs(p.y) 控制：接近水平云带时步长变小，因此积累更多颜色。 颜色直接用 cos(s/.07+p.x+.5*t-vec4(3,4,5,0)) 生成相位错开的 RGB，并用 exp(s/.1)/d 按云深和步距增亮。最后 tanh(O*O/4e8) 做强压缩 tonemap，得到高亮但不过曝的夕阳带。 ### 教学拆解建议 - 教学书中和 Singularity [381] 放在短码公式章节，比较“主题暗示靠哪些变量完成”。 - 可补“step size controls density”的短码 raymarch 图解。 - 前端标签建议补 code-golf-sunset、sine-turbulence、formula-atmosphere。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。 学习说明： 一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。 学习要点： - 通过让目标区域步长变小，可以在短 ra…

**独特亮点**

通过让目标区域步长变小，可以在短 raymarch 中自然增加局部密度。；多频正弦扰动是短码 shader 替代噪声函数的常见办法。；cos(vec4 phase) 能用极少代码得到多通道调色。；tanh tonemap 很适合压缩高亮累积。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#269 Reclaim the streets / live-coded 正交城市 morph shader、#752 Plasma [238] / 短代码 plasma 能量球案例

**边界与注意**

- 未在源码中看到明确许可声明。
- 代码为短码艺术，语义和参数都高度压缩。
- 效果是抽象云带，不提供真实天空/地形模型。

### #288 kbmarcher genuary14 2024 / 997B 级别的 gyroid 标量场 marching sh...

- 原站：https://www.shadertoy.com/view/lcfXD8
- 深读：[doc](../../../01-深读源文档/逐篇分析/lcfXD8-kbmarcher_genuary14_2024.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_kilobyte_gyroid_field_march_deep）
- 技术标签：CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 gyr 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场，并把有限差分梯度直接转成明暗。它的学习价值在于理解 kilobyte shader 的取舍：少写材质、少写结构，但把一个高信息密度的隐式场推到最大视觉产出。

**做法拆解**

### 当前代码阅读 这是 single image pass，无纹理输入。代码只有约 1KB，牺牲了可读性、材质层和严格 SDF 语义，换取极高的信息密度。 - GLSL 行数：38 - GLSL 字节数：1059 - 主要函数名：mainImage, map, norm - 关键技术：kilobyte shader、gyroid 标量场、伪 raymarch、有限差分法线、黑白明暗输出 ### gyroid 标量场 gyr(p) 定义为： - dot(sin(p.xyz), cos(p.zxy)) 它是很多 Shadertoy 抽象体积里常见的 gyroid 基元。map(p) 不返回干净距离，而是把多个项相乘和相加： - 高频 y 方向条纹：1. + .2*sin(p.y*600.) - 嵌套 gyroid：gyr(p*10. + .8*gyr(p*8.)) - 随距离和时间起伏的脉冲：1.+sin(T+length(p.xy)*10.) - z 方向推进的第二组高频 gyroid 因此它更像一个 animated density/isosurface field。把它当 SDF 使用会有风险，但在 1KB 审美里，这种“不完全正确”反而带来粗粝、闪烁、扫描线式的质感。 ### marching 写法 mainImage 从 p = vec3(0.,0.,T/4.) 出发，ray 方向为 normalize(vec3(uvc.xy,1.))。循环最多 90 步： - d += dd - p += rd*d - dd = map(p)*.02 这里不是标准 p = ro + rd*d，而是持续累积 p += r…

**独特亮点**

kilobyte shader 可以把“距离场正确性”让位给“标量场视觉密度”。；gyroid 是低代码量生成复杂管状空间的强力基元。；黑白输出并不低级，关键在于梯度、频率和距离衰减是否组织得好。；不完整 normalize 的梯度也能作为风格化明暗，而不是物理法线。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#669 Stormy Torus [527] / code golf 风格的体积环面风暴样本

**边界与注意**

- map 不是可靠 SDF，直接复用到需要精确碰撞或干净表面的项目会出问题。
- 参数高度压缩，缺少语义命名，教学时需要先解压成“场、march、梯度、输出”四层来读。
- 画面稳定性依赖时间和分辨率，容易出现闪烁或 aliasing。

### #818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch

- 原站：https://www.shadertoy.com/view/WXKGRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/WXKGRd-Phosphor_2_318_.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_codegolf_phosphor_ring_raymarch_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、闪电、极光、霓虹与发光能量线、fBM、Ridged 与多频分形信号、体积受光、阴影密度与发光载荷、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 code-golf 风格的发光体积 raymarch。它沿屏幕射线推进 z，在每个采样点用动态轴变换和多层 sine 湍流扭曲坐标，再以球壳距离和湍流 y 分量共同决定步长；颜色按距离反比累积，并用相位错开的 cosine 生成金蓝色调，最后通过 tanh 压缩成磷光高亮。 在学习地图里，它是“短代码如何压缩复杂体积视觉”的案例。读它的重点不是模仿变量命名，而是理解：球壳吸引、正弦湍流、距离反比发光和 tone map 四件事如何叠出能量体。

**做法拆解**

### 当前代码阅读 主函数只声明几个浮点变量：t 是时间，z 是沿射线的深度，d 是当前步长，s 是中间距离/标量，i 是循环计数。外层循环： 这里把清屏、循环条件和颜色累加都写在 for 语句里。O*=i 在初始时把输出清零；每次循环末尾用 cos(s+phase) 生成 RGB 色相，并除以 d、乘以 z 进行亮度累积。距离越小，贡献越强，这就是体积/边缘发光的来源。 采样点来自： I+I - iResolution.xyy 把像素坐标转成以屏幕中心为原点的射线方向，z 控制当前采样深度，p.z += 5 相当于把相机后移或把物体放到前方。 a 先是一个随时间和步长变化的旋转轴： 这不是标准完整旋转矩阵，但它把点 p 投到/绕一个动态轴进行混合变换，制造出随时间翻卷的坐标。随后内层湍流循环： 这是分形式扰动。每层用不同频率 d 的 sin 改写 a，并以 1/d 衰减。.yzx 通道置换让三个轴互相耦合，形成卷曲、粒状的能量结构。 步长更新： 它把两项相加：一项是到半径 3 球壳的距离，另一项是扰动后坐标的 y 分量绝对值。也就是说，采样会被吸引到一个球壳/环带附近，同时 a.y 的湍流把壳面撕裂成褶皱。颜色累加中的 s 也来自 a.y，所以几何扰动和颜色相位绑定在一起。 最后： 用 tanh 做压缩 tone map，把巨大累积亮度压回 0..1，同时保留高光柔和饱和的 phosphor 感。 ### 教学拆解 建议按五步读： 1. 先把 for 循环拆开，分清初始化、条件、颜色累加和主体。 2. 再读 p = z * normalize(...)。这是最小 raymarch 射线构造。 3. 再读动态轴 …

**独特亮点**

短 shader 可以用 for 语句尾部做颜色累加，但教学文档应拆开解释。；球壳距离加上湍流项，是生成撕裂发光云团的有效套路。；多层 sine + 通道置换可以替代显式 noise/fbm。；距离反比累积会快速产生发光边缘和亮核。；tanh 是短代码里常见的柔和 tone map。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#817 Sunset [280] / 极短代码的日落云带 raymarch shader、#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#269 Reclaim the streets / live-coded 正交城市 morph shader、#569 Foggy Mountains 2 / 短代码雾山 raycast shader

**边界与注意**

- code-golf 写法可读性低，工程复用前应重构变量和阶段。
- 距离估计不严格，不能当作稳定几何 SDF。
- 没有真实光照、阴影或体积散射模型，主要是视觉公式。

### #956 Creation by Silexars / 极简 demoscene 风格的抽象光学 shader

- 原站：https://www.shadertoy.com/view/XsXXDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXXDn-Creation_by_Silexars.md)
- 学习位置：11 随机积分、优化与完整作品 / 性能预算、压缩表达与 Demoscene
- 难度与角色：4 / 案例，优先级 68
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_1k_optical_demoscene_quality）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。

**做法拆解**

### 当前代码阅读 单 Image pass，只有一个 mainImage。它的特色不是函数架构，而是高度压缩的表达式：通过坐标归一化、时间、三角函数、长度场和颜色通道偏移生成对称光斑。代码结构符合 1k intro 的写法：少函数、少命名、把效果压在一个片元表达里。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：案例样本。 学习说明： 一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。 学习要点： - 这篇要按 demoscene/code-golf 阅读：少变量、少函数、高密度表达，学习目标是把压缩公式展开成可解释的坐标场。 - length(p) 提供中心半径，p/l 提供径向方向，二者组合能做环形推拉、中心爆点和透镜呼吸。 - mod(uv, 1.0) - 0.5 把变形后的坐标折回重复单元，反比距离项把单元中心变成高亮光斑阵列。 - R/G/B 三个通道使用轻微不同的相位或坐标，会自然产生色散、棱镜和镜头错觉。 - 它不是正式 lens flare 后处理；没有输入亮区、遮挡和 bloom，只是直接从坐标场生成抽象光学图案。 练习方向： - 把原始短代码转写成 centered…

**独特亮点**

用 length、sin/cos 和坐标折叠做中心对称结构。；RGB 通道轻微偏移可以制造色散/棱镜感。；黑底 + 高亮小面积发光是低成本提升视觉冲击力的办法。

**学习动作**

- 在源码中定位“性能预算、压缩表达与 Demoscene”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#222 Dust [417 Chars] / 把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 sh...、#242 Microraymarcher (156 chars) / code-golf 版微型 raymarcher、#818 Phosphor 2 [318] / code-golf 风格的发光体积 raymarch、#752 Plasma [238] / 短代码 plasma 能量球案例

**边界与注意**

- 几乎没有可读结构，教学价值更多在“效果观察”，不在模块化代码。
- 这种压缩写法不适合直接作为可维护 shader 模板。
