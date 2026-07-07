# 4.4 火焰、极光、闪电、等离子与能量线

[返回教学手册目录](../README.md)

所属阶段：自然与能量现象：水、地形、云、火焰、宇宙

学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

## 学习定位

### 要掌握的概念

- emissive volume
- blackbody palette
- curve distance
- aurora curtain
- plasma
- lightning

### 练习目标

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #97 Fires / 二维程序火焰对照实验 | 已深读，可直接学习（reviewed_visual_and_code） | 一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。 | [doc](../../../deep-generated/shaders/XsXSWS-Fires.md) |
| #181 Campfire at night / 高完成度的夜间篝火 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。 | [doc](../../../deep-generated/shaders/Wtc3W2-Campfire_at_night.md) |
| #904 Re-entry / 单 pass 的重返大气体积火球 | 已深读，可直接学习（reviewed_visual_and_code_reentry_volume_cc_by_nc_sa） | 一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。 | [doc](../../../deep-generated/shaders/4dGyRh-Re-entry.md) |
| #176 Sun surface / 太阳表面体积 raymarch shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。 | [doc](../../../deep-generated/shaders/XlSSzK-Sun_surface.md) |
| #271 Flames / 空间反演和体积噪声结合的火焰 shader | 已深读，可直接学习（reviewed_visual_and_code_restricted_source） | 一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。 | [doc](../../../deep-generated/shaders/MsXGRf-Flames.md) |
| #24 Auroras / 全程序极光 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。 | [doc](../../../deep-generated/shaders/XtGGRt-Auroras.md) |
| #450 Flaring / 用 ridged/domain-warped FBM 生成程序... | 已深读，可直接学习（reviewed_visual_and_code） | 一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮… | [doc](../../../deep-generated/shaders/lsSGzy-Flaring.md) |
| #579 AI not included / CC0 的霓虹心形 shader | 已深读，可直接学习（reviewed_visual_and_code_cc0） | 一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。 | [doc](../../../deep-generated/shaders/ctd3Rl-AI_not_included.md) |

### 横向比较顺序

- 云、雾、烟与体积积分：12 个。先读 #181 Campfire at night / 高完成度的夜间篝火 shader、#538 LIGHTNING / 雷暴体积云 shader、#904 Re-entry / 单 pass 的重返大气体积火球，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：12 个。先读 #97 Fires / 二维程序火焰对照实验、#450 Flaring / 用 ridged/domain-warped FBM 生成程序...、#632 Electro / 横向电弧 glow shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：5 个。先读 #331 Lightsaber Duel / 程序动画光剑对决 shader、#299 Chain Spell / 魔法链环 raymarch 草图、#601 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 2D 形状函数、mask 与抗锯齿：3 个。先读 #579 AI not included / CC0 的霓虹心形 shader、#517 Plasma Waves / 纯 2D 的发光曲线壁纸 shader、#503 Rainbow Laser Beam / 屏幕空间彩虹激光特效，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 星空、星云、行星与宇宙尺度：2 个。先读 #176 Sun surface / 太阳表面体积 raymarch shader、#136 Hot Shower / 短小的热流冲刷行星 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #538 LIGHTNING / 雷暴体积云 shader | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。 | [doc](../../../deep-generated/shaders/WscyWB-LIGHTNING.md) |
| #420 Fire!Fire! / 三 buffer 假流体火焰 shader | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火… | [doc](../../../deep-generated/shaders/sdGBzt-Fire_Fire_.md) |
| #331 Lightsaber Duel / 程序动画光剑对决 shader | 生成记录，待确认深度（reviewed_code_preview_failed） | 一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。 | [doc](../../../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md) |
| #971 Anatomy of an explosion / 太空、星云或天体视觉效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Anatomy of an explosion 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance f… | [doc](../../../deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md) |
| #864 pyroclastic explosion / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | pyroclastic explosion 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distan… | [doc](../../../deep-generated/shaders/XdfGz8-pyroclastic_explosion.md) |
| #882 Promethean / 火焰、能量或发光体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Promethean 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedura… | [doc](../../../deep-generated/shaders/4tB3zV-Promethean.md) |

本章学习目标：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

## 本章技术分布

- Shader 数量：39
- 难度范围：1-5
- 角色结构：核心 21，案例 10，进阶 3，封顶 2，教程 2，参考 1
- 预览能力：完整可预览 38，视觉可预览 1
- 整理质量：已深读 30，结构化草稿 6，其他生成/未知 3

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 38 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 32 |
| 技术实现/渲染与材质/体积渲染 | 28 |
| 技术实现/几何生成/SDF_Raymarching | 26 |
| 技术实现/程序信号/Hash_随机 | 20 |
| 技术实现/后处理/Bloom_Glow | 20 |
| 技术实现/程序信号/fBM_多层噪声 | 19 |
| 技术实现/运行能力/依赖 Volume 资源 | 19 |
| 技术实现/运行能力/依赖外部媒体 | 18 |
| 技术实现/音视频与输入/纹理采样 | 17 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 10 |
| 技术实现/状态与模拟/粒子系统 | 10 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 云、雾、烟与体积积分（12）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览。 本章目标仍然是：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #181 Campfire at night / 高完成度的夜间篝火 shader | 5 | 封顶 | 火焰可以看成有密度的发光体积，而不是屏幕空间粒子。；木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。；体积光照和实体 SDF 共用 march … |
| #538 LIGHTNING / 雷暴体积云 shader | 5 | 参考 | 闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。；体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局… |
| #904 Re-entry / 单 pass 的重返大气体积火球 | 4 | 核心 | 几何核心和体积尾焰可以共享同一射线，先求几何距离，再限定体积 marching 的终点。；三角噪声 triNoise3d() 比普通 value noise 更锐利，适合火焰、等… |
| #271 Flames / 空间反演和体积噪声结合的火焰 shader | 4 | 核心 | 空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构。；固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰。；噪声沿一个方向持续平移，可以快速表现… |
| #971 Anatomy of an explosion / 太空、星云或天体视觉效果 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把外部纹… |
| #24 Auroras / 全程序极光 shader | 3 | 核心 | 极光要保持薄帘幕感，不能按普通烟云团处理。；大范围 volume 可以先用低频结构确定形状，再叠细节。；水面反射和星空能显著强化场景完整度。 |

### Hash、随机、噪声与 fBM（12）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览、技术实现/程序信号/fBM_多层噪声。 本章目标仍然是：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #97 Fires / 二维程序火焰对照实验 | 2 | 教程 | 把同一公式横向分栏展示，是调参和教学型 shader 的好方法。；火焰可以先做单通道强度场，再用不同幂次映射成红橙黄层次。；噪声时间轴向上偏移即可形成火焰上升感，不一定需要反馈 … |
| #450 Flaring / 用 ridged/domain-warped FBM 生成程序... | 3 | 核心 | flare 不一定需要光线几何，径向坐标加 domain-warped FBM 就能形成射线感。；把几套视觉风格写成宏参数，是调 procedural effect 的有效方式。… |
| #632 Electro / 横向电弧 glow shader | 2 | 教程 | 先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。；abs(noiseOffset + uv.y) 可以快速得到到曲线的距离。；横向 envelope 控制扰动强度… |
| #266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader | 3 | 核心 | Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。；火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。；对方向向量做噪声采样可生成全… |
| #437 Sparks from fire / 纯 2D 火星素材生成 shader | 3 | 核心 | 真实火星可以按 Voronoi cell 放置，避免每帧维护粒子状态 buffer。；核心 spark 与 bloom 分开算两个椭圆 SDF，形状更可控。；多层 scale/a… |
| #330 Ball Of Fire / 紧凑的程序火球/日冕 shader | 2 | 核心 | 对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到环绕火焰感。；用同一标量亮度的 1/2/3 次幂映射 RGB，是快速生成火焰色阶的老派技巧。；… |

### SDF 基元、布尔组合与 Raymarching（5）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览。 本章目标仍然是：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #331 Lightsaber Duel / 程序动画光剑对决 shader | 5 | 封顶 | 复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。；光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体… |
| #299 Chain Spell / 魔法链环 raymarch 草图 | 4 | 案例 | 链条可由 torus 沿圆周重复并交替旋转构造。；能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。；中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。；在文… |
| #601 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader | 3 | 核心 | 沿 z 定义路径函数 P(z)，相机和场景中心可共享同一轨迹。；在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。；反射方向再 m… |
| #231 Alien Core / 小而有效的异形核心 raymarch shader | 3 | 核心 | 有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。；Raymarch 循环中按距离累积颜色，能得到半体积发光感。；smin 适合把球体、管状连接和条带揉成软连接。；鼠标旋转对这… |
| #394 Torus_Thingy_8 / raymarched 发光 torus/knot 小品 | 3 | 案例 | vec2(length(p.xy)-R, p.z) 是 torus 类 SDF 的核心截面变换。；对截面坐标做旋转和 fract，可以把普通环面变成缠绕线束。；黑体色函数适合给能… |

### 2D 形状函数、mask 与抗锯齿（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/后处理/Bloom_Glow、技术实现/运行能力/可完整预览、技术实现/后处理/抗锯齿。 本章目标仍然是：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #579 AI not included / CC0 的霓虹心形 shader | 3 | 核心 | 2D SDF 可以转换成 height field，再用差分法线做立体徽章。；将距离场作为 lightning offset，可让电弧自然贴合轮廓。；tanh 近似能把距离到高度… |
| #517 Plasma Waves / 纯 2D 的发光曲线壁纸 shader | 2 | 核心 | 用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。；线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。；边缘 fade 先乘背景再乘… |
| #503 Rainbow Laser Beam / 屏幕空间彩虹激光特效 | 1 | 案例 | 用 1-abs(y-center) 可以快速把曲线中心线变成亮度场。；每条光带改变频率/速度/幅度，叠加后会比单条正弦丰富很多。；发射口用极角调制长度和颜色，成本低但动态强。；g… |

### 星空、星云、行星与宇宙尺度（2）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染。 本章目标仍然是：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #176 Sun surface / 太阳表面体积 raymarch shader | 4 | 核心 | 炽热表面适合用“距离阈值内密度累积”而不是普通 diffuse shading。；低频高度 + 高频 fBM 能产生太阳表面的翻滚颗粒感。；torus 与高度场 smooth m… |
| #136 Hot Shower / 短小的热流冲刷行星 shader | 3 | 案例 | p=abs(p)/dot(p,p)-c 这类分形迭代很适合生成火花、热风、粒子流。；在障碍物附近按距离扭曲体积坐标，可以让流场看起来被球体“绕开”。；体积值用 v, v^2, v… |

## 案例详解

### #97 Fires / 二维程序火焰对照实验

- 原站：https://www.shadertoy.com/view/XsXSWS
- 深读：[doc](../../../deep-generated/shaders/XsXSWS-Fires.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、读 ShaderToy 工程、拆函数与调试、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、可完整预览、反馈 Buffer、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个二维程序火焰对照实验。它用向上滚动的 fbm 噪声扰动基础火焰轮廓，并在同一画面里展示从低扰动烛火到高扰动火舌的五种强度，适合学习火焰形状、噪声位移和强度到颜色的映射。

**做法拆解**

单 Image pass。核心是一个二维火焰形状函数，而不是真实燃烧模拟。hash/noise/fbm 生成向上滚动的噪声，mainImage 把屏幕横向切成五个栏目，并用 strength = floor(q.x + 1.0) 给每个栏目不同扰动尺度。 每个火焰先用 q.y、pow(q.x, 2.0) 和一个 fbm 位移得到火舌轮廓，再用 c/c1 两个强度量控制透明衰减和内部亮芯。颜色不是调色板采样，而是把火焰强度做幂次映射：红色覆盖更宽，绿色/黄色集中在内核，蓝色基本为零。

**独特亮点**

把同一公式横向分栏展示，是调参和教学型 shader 的好方法。；火焰可以先做单通道强度场，再用不同幂次映射成红橙黄层次。；噪声时间轴向上偏移即可形成火焰上升感，不一定需要反馈 pass。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#14 Flame / 简洁的距离场火焰 shader、#632 Electro / 横向电弧 glow shader、#538 LIGHTNING / 雷暴体积云 shader、#69 Sparks drifting / 无粒子数组的火星漂浮效果

**边界与注意**

- 没有烟、热扰动、光照或粒子，属于二维形状近似。
- 火焰没有与物体或空气场交互，不能表达真实燃烧动力学。
- 五组火焰共享同一公式，变化主要来自扰动强度。

### #181 Campfire at night / 高完成度的夜间篝火 shader

- 原站：https://www.shadertoy.com/view/Wtc3W2
- 深读：[doc](../../../deep-generated/shaders/Wtc3W2-Campfire_at_night.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Cubemap、鼠标、纹理采样
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 2，cubemap 1；预览 完整可预览

**为什么读它**

一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。

**做法拆解**

这个 shader 的主体在 Buffer A，Image pass 主要做最后的显示和积累。场景几何由多个 SDF 组合：fCampfireLogs 负责木柴，fCampfireRocks 负责火坑石块，fCoals 做煤炭和火源，fSDF 汇总整个距离场。木柴不是一个个手建模型，而是用一组局部变换和圆柱/扰动 SDF 生成。 火焰的关键不是透明贴图，而是 displacementFire 和体积积分。代码在重复空间里用椭球洞、噪声位移和 smooth boolean 修改火焰形状，再通过 computeVolumetricTransmittance 与 computeVolumetricLighting 在 raymarch 过程中累积吸收、发光和阴影。march 同时处理实体 SDF 与体积介质，因此火焰可以照亮木柴、被石块遮挡，也能形成柔和的厚度。

**独特亮点**

火焰可以看成有密度的发光体积，而不是屏幕空间粒子。；木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。；体积光照和实体 SDF 共用 march 流程，可以让火焰自然投光和被遮挡。；对长时间动画可以在材质或火焰强度中加入生命期参数，例如这个作品里的火会随时间燃尽。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#538 LIGHTNING / 雷暴体积云 shader、#904 Re-entry / 单 pass 的重返大气体积火球、#331 Lightsaber Duel / 程序动画光剑对决 shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果

**边界与注意**

- 体积积分和多次 SDF 查询成本较高，适合作为离线/展示型 shader。
- 场景围绕固定火坑构图，不是通用火焰模拟器。
- 真实感主要来自手调的 SDF、噪声和光照参数，迁移到其他尺度需要重新调参。

### #538 LIGHTNING / 雷暴体积云 shader

- 原站：https://www.shadertoy.com/view/WscyWB
- 深读：[doc](../../../deep-generated/shaders/WscyWB-LIGHTNING.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：5 / 参考，优先级 94
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、纹理采样、抗锯齿、Bloom_Glow
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

两 pass。Common 只放 MIT license。Buffer A 在前四个像素存鼠标方向、相机位置、分辨率变化和鼠标按下状态；默认相机距离 CAMERA_DIST=65，朝向云层中心 (0,20,0)。 Image pass 由两部分组成：雷电 SDF/glow 和体积云。雷电部分把闪电建模成随噪声弯曲的 capped cylinder。getSDF(p) 最多生成 3 条 bolt，每条按 hash 判断是否在当前 strike 周期中出现，再随机选择 xz 落点。progress 控制闪电从云层向下推进，半径在接触瞬间短暂变粗；x/z 偏移由沿 y 的 fbm 产生。 distanceToScene 对雷电 SDF raymarch 32 步。因为 cylinder 被噪声扭曲，步长用距离的一半保守推进，同时沿路累积 getGlow(dist,.01,.8)*boltColour。函数还把若干 bolt 的 xz 位置写到全局变量，供云内闪光使用。 云层用 AABB 限定在 y=20..40、横向约 20 的盒体内。clouds(p) 通过上下半球形密度、按高度 round 的 top/bottom、粗细 Perlin 噪声削减，形成 anvil cloud。lightRay 朝太阳方向采样 6 步，用 Beer-Lambert 和 powder term 估计入射光。 mainRay 沿视线采样 24 步体积云。如果密度大于 0，就叠加太阳散射、按高度变化的环境光，以及来自随机内部光源和 bolt exit point 的蓝白闪光。主函数先计算背景天空和太阳，再决定 lightning glow 在云前还是云后叠加，最后 ACES/gamma。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术…

**独特亮点**

闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。；体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局部衰减即可产生闪光感。；蓝噪声加时间 golden-ratio offset 能降低低步数体积采样的条带。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#181 Campfire at night / 高完成度的夜间篝火 shader、#14 Flame / 简洁的距离场火焰 shader、#176 Sun surface / 太阳表面体积 raymarch shader、#46 Volumetric explosion / 球形体积爆炸 shader

**边界与注意**

- 本地预览过曝/白屏，当前样本不能证明最终视觉。
- 雷击是强时间窗口事件，截图时刻和 buffer 初始化都会显著影响能否看到主体。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #420 Fire!Fire! / 三 buffer 假流体火焰 shader

- 原站：https://www.shadertoy.com/view/sdGBzt
- 深读：[doc](../../../deep-generated/shaders/sdGBzt-Fire_Fire_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、鼠标、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6，volume 3；预览 完整可预览

**为什么读它**

一个三 buffer 假流体火焰 shader。它不解 Navier-Stokes，而是用噪声、mask、邻域平均、回采样 advection 和力场旋转制造火焰运动；最终以 force magnitude 和 glow mask 生成火焰颜色。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

Common 只放 EncodeForce、DecodeForce、旋转矩阵和 linearStep。Buffer A 是初始化/注入力场：采样 volume noise，根据鼠标或自动移动圆形 mask 产生径向 force、随机扰动和向上浮力，并把 force 编码到 0-1。 Buffer B 是移动阶段：读取 source 和上一帧 force，加入 gravity 后用 uv - force 回采样，相当于简化 advection。Buffer C 是更新阶段：在 5x5 邻域里按 force magnitude 加权平均，施加 damping，再用 volume noise 给总力场旋转出 turbulence。Image pass 读取两个 buffer，把 force 长度映射到冷暗到白热的 gradient，叠加 source 的 glow，并用 force 构造伪 normal 做光照。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

对视觉火焰，force field 可以比真实速度/密度方程更容易控制。；Encode/Decode force 能把有符号向量安全塞进普通 RG 通道。；初始化、移动、更新、显示拆成独立 pass，便于替换某一阶段。；用 force 当伪 normal 可以给 2D 火焰增加局部光照起伏。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#181 Campfire at night / 高完成度的夜间篝火 shader、#538 LIGHTNING / 雷暴体积云 shader、#57 Hell / 体积地狱/火焰云 shader、#90 Demo - Volumetric Lines / 音乐同步的体积线 demo

**边界与注意**

- 当前本地预览黑屏，需修复 volume texture 适配后再补视觉截图。
- 这是 fake fluid，缺少压力投影、不可压缩约束和真实密度传输。
- 效果依赖 Shadertoy volume noise 输入，离线运行要先补齐相同资源。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/音视频与输入/鼠标、技术实现/后处理/Bloom_Glow、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #904 Re-entry / 单 pass 的重返大气体积火球

- 原站：https://www.shadertoy.com/view/4dGyRh
- 深读：[doc](../../../deep-generated/shaders/4dGyRh-Re-entry.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_reentry_volume_cc_by_nc_sa）
- 技术标签：云、雾、烟与体积积分、星空、星云、行星与宇宙尺度、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、鼠标、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 的重返大气体积火球。它把可 raymarch 的燃烧核心、主尾焰体积、粒子体积和星空背景叠在同一条射线路径上，适合学习“几何命中距离如何限制体积合成”的写法。

**做法拆解**

这是单 Image pass。源码声明 CC BY-NC-SA 3.0，内部使用了 Dave Hoskins 的 MIT hash。 实体核心由 map() 定义：把点送入 objmov() 做随时间旋转，再以球体距离 length(p)-1 为基础，叠加 trids(p*1.2)*.7 的三角格噪声凹凸，形成燃烧核心表面。march() 对这个几何体做最多 ITR=35 步的 raymarch，normal() 和 curv() 用距离场差分求法线与曲率，用于强调发热边缘。 体积层有两套。mapVol() 是主火球/尾焰体积，使用 triNoise3d()、gradm() 和 y/xz 的形状窗口控制密度；marchVol() 沿射线 25 步前向合成，颜色在橙红和蓝白之间根据局部梯度变化，并用几何 hit distance mt 做遮挡。mapVol2()/marchVol2() 是粒子/碎屑层，密度更尖、更短，增强尾部颗粒感。 stars() 用多尺度 hash 在远处生成星点。mainImage() 固定鼠标视角，先 march 几何，再按几何距离决定体积最大步进范围；如果击中核心，会用 normal、curvature、friction-like dot 和 triNoise 给核心着色，再叠加主火焰与粒子体积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

几何核心和体积尾焰可以共享同一射线，先求几何距离，再限定体积 marching 的终点。；三角噪声 triNoise3d() 比普通 value noise 更锐利，适合火焰、等离子、碎屑尾迹。；用曲率 curv() 调亮几何边缘，可以强化炽热外壳。；多层体积可拆成主火焰和粒子层，颜色、密度和步长分别控制。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#181 Campfire at night / 高完成度的夜间篝火 shader、#864 pyroclastic explosion / 以程序几何为核心的三维 shader

**边界与注意**

- 单 pass 中体积和几何都较重，低端设备可能无法稳定 60fps。
- 视角在源码里基本固定，鼠标输入被常量覆盖，交互性有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### #176 Sun surface / 太阳表面体积 raymarch shader

- 原站：https://www.shadertoy.com/view/XlSSzK
- 深读：[doc](../../../deep-generated/shaders/XlSSzK-Sun_surface.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、云、雾、烟与体积积分、Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、纹理采样、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个太阳表面体积 raymarch shader。它用噪声高度场和周期 torus 结构构造喷发起伏，再在射线接近表面时按密度累积颜色，最后用火焰/黑体色板把密度映射为高亮等离子体。

**做法拆解**

单 Image pass。SunSurface 先用多层 cosNoise 生成高度 h，把 pos.y - h 当作基础表面距离。随后构造周期性 torus/ring 结构，让表面出现喷发或磁环形状，再用 smooth min 把平面高度和环结构融合。 map 对坐标做旋转，并把高频 fBM 加到距离场上，形成抖动的炽热表面。主循环不是传统硬表面 shading，而是体积式累积：当距离 d 小于阈值 h 时，把局部密度 ld=(h-d) 累积到总密度 td 和颜色 tc，同时用随机扰动减少 banding。最后 firePalette 用黑体辐射近似把累积强度映射到红黄白火焰色。

**独特亮点**

炽热表面适合用“距离阈值内密度累积”而不是普通 diffuse shading。；低频高度 + 高频 fBM 能产生太阳表面的翻滚颗粒感。；torus 与高度场 smooth min，可以做日珥或磁环形喷发。；黑体/火焰 palette 比手调 RGB 更容易得到红黄白高温层次。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#14 Flame / 简洁的距离场火焰 shader、#538 LIGHTNING / 雷暴体积云 shader、#136 Hot Shower / 短小的热流冲刷行星 shader

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 不是物理太阳模拟，主要是视觉上的等离子体表面。
- 曝光强，细节容易在亮部丢失，作为训练资料需要配合源码理解。

### #271 Flames / 空间反演和体积噪声结合的火焰 shader

- 原站：https://www.shadertoy.com/view/MsXGRf
- 深读：[doc](../../../deep-generated/shaders/MsXGRf-Flames.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted_source）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。

**做法拆解**

map(p) 先保存原始位置 r，再把空间做反演 p = -4.0*p/dot(p,p)，这会把远近和曲率大幅扭曲。接着根据时间、半径和高度对 p.xz 做旋转扭曲，并加入 3D noise 位移。主体密度来自多 octave 噪声 f，这些噪声沿 y 方向随时间上移，形成火焰上涌的纹理。 密度 den 由原始高度和噪声共同决定，颜色先在暖白和暗紫之间按密度混合，再叠加三维条纹和局部热点，底部/低处额外混入红橙色。主循环不是 SDF 命中，而是固定 128 步体积积分，每步读取 map 的颜色和 alpha，用前向 alpha compositing 累积，并用 dithering 减轻步进条纹。

**独特亮点**

空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构。；固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰。；噪声沿一个方向持续平移，可以快速表现火焰/烟雾上涌。；颜色同时按密度、高度和条纹热点调制，能避免单调渐变。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#46 Volumetric explosion / 球形体积爆炸 shader、#14 Flame / 简洁的距离场火焰 shader、#57 Hell / 体积地狱/火焰云 shader、#176 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 源码明确声明：不能托管、展示、分发、商用或非商用使用，不能 mint NFT，不能用于训练 AI 模型；只能作为教育材料链接 URL、注明归属并使用未修改截图。
- 本地整理只用于理解记录，不应把代码或派生结果纳入可训练/可再分发素材。
- 分类时应标记 restricted source / educational reference only。

### #331 Lightsaber Duel / 程序动画光剑对决 shader

- 原站：https://www.shadertoy.com/view/lsVXRh
- 深读：[doc](../../../deep-generated/shaders/lsVXRh-Lightsaber_Duel.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：生成记录，待确认深度（reviewed_code_preview_failed）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、大型场景组织、材质 ID、模块化与镜头、SDF_Raymarching、纹理采样、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是单 Image pass，但源码规模很大。前半部分定义质量档位、体积雾、光剑颜色、SDF primitive、旋转/对齐矩阵和 StickmanData。角色由 egg/sphere/capsule/hex prism 等 SDF 组成，手脚、眼睛、嘴和光剑都有独立 deform/rotation。animateJedi、animateSith 用一系列 pose/hit/parry/whirling/forward 动作片段构成 9.5 秒循环，并通过简化 inverse kinematics 把手、身体和光剑方向对齐。 后半部分 colorDistanceField 把角色、地面和重复 hex 柱体放到场景里；rmAtmosphere 同时 sphere trace 表面和积分体积雾。每一步都会计算两把光剑到当前采样点的距离，距离越近发光越强；两把光剑接近时还有 contact light 增强。体积部分参考 Seb Hillaire 风格的 volumetric light integration，表面部分用光剑方向做局部照明。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/渲染与材质/体积渲染 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。；光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体积散射。；预览失败时要区分本地 WebGL/volume 支持问题和源码本身的技术价值。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#181 Campfire at night / 高完成度的夜间篝火 shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#904 Re-entry / 单 pass 的重返大气体积火球

**边界与注意**

- 历史 preview 对 volume texture/textureLod 支持不足，当前截图为失败样本；需在现有 volume 支持下重跑。
- 作品包含 Star Wars/lightsaber 语境和外部 IP 指涉；适合作个人学习理解，不应进入训练素材池。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/纹理采样、技术实现/渲染与材质/体积渲染 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #971 Anatomy of an explosion / 太空、星云或天体视觉效果

- 原站：https://www.shadertoy.com/view/Xss3DS
- 深读：[doc](../../../deep-generated/shaders/Xss3DS-Anatomy_of_an_explosion.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Anatomy of an explosion 是一个太空、星云或天体视觉效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 computeColour、computePixelRay、densityFn、iSphere、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：203 - GLSL 字节数：5580 - 主要函数名：computeColour, computePixelRay, densityFn, iSphere, mainImage, noise, raymarch - bufferReads: 0 - textureSamples: 2 - loops: 1 - noiseMentions: 9 - raymarchMentions: 2 - sdfMentions: 1 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 compute…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#882 Promethean / 火焰、能量或发光体效果、#864 pyroclastic explosion / 以程序几何为核心的三维 shader、#231 Alien Core / 小而有效的异形核心 raymarch shader、#904 Re-entry / 单 pass 的重返大气体积火球

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-Xss3DS-Anatomy_of_an_explosion/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 computeColour、computePixelRay、densityFn、iSphere、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #24 Auroras / 全程序极光 shader

- 原站：https://www.shadertoy.com/view/XtGGRt
- 深读：[doc](../../../deep-generated/shaders/XtGGRt-Auroras.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、水体与海面、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、体积渲染、可完整预览、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个全程序极光 shader。它用三角波噪声和沿视线的廉价体积累积生成大范围绿色光幕，再叠加星空、暗地平线和水面反射，形成北极光夜景。它的重点是大尺度半透明光幕的低成本建模，而不是云式密度体积或物理等离子模拟。

**做法拆解**

单 Image pass，无外部输入。源码注释指出难点：极光需要大体积范围，但又不能像云一样受限在紧密 volume。作者的方案是让极光计算先产生低分辨率/低噪声基础，再把其他细节建立在这个低频结构上。 核心函数： - aurora 沿视线积累极光帘幕。 - triNoise2d / tri 生成流动的条带噪声。 - bg 和 stars 构造夜空、地平线和星点。

**独特亮点**

极光要保持薄帘幕感，不能按普通烟云团处理。；大范围 volume 可以先用低频结构确定形状，再叠细节。；水面反射和星空能显著强化场景完整度。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#14 Flame / 简洁的距离场火焰 shader、#904 Re-entry / 单 pass 的重返大气体积火球、#971 Anatomy of an explosion / 太空、星云或天体视觉效果

**边界与注意**

- 非物理模拟，颜色和形态主要靠风格化参数。
- 适合远景天空，不适合近距离体积穿行。

### #450 Flaring / 用 ridged/domain-warped FBM 生成程序...

- 原站：https://www.shadertoy.com/view/lsSGzy
- 深读：[doc](../../../deep-generated/shaders/lsSGzy-Flaring.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、纹理采样、Bloom_Glow、色调映射、Domain Warping、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮能量团。

**做法拆解**

单 Image pass。顶部 TYPE 宏切换五套参数，控制 brightness、ray brightness、gamma、spot brightness、ray density、curvature、RGB 权重和噪声类型。noise 默认从 iChannel0 纹理采样，也可以打开 PROCEDURAL_NOISE 使用 sin hash。fbm 有三种模式：ridged、sin(noise) 和普通 FBM。 mainImage 把屏幕坐标居中并按 curvature 缩放，计算半径 r 和沿两个固定方向的投影 x/y。启用 YO_DAWG 时，先用两次 fbm 互相扰动 x/y，相当于 domain warping。最终 val = fbm(vec2(r + y*ray_density, r + x*ray_density - y))，经过 smoothstep、sqrt、颜色反相、中心 spot 混合和 gamma 后得到 flare。

**独特亮点**

flare 不一定需要光线几何，径向坐标加 domain-warped FBM 就能形成射线感。；把几套视觉风格写成宏参数，是调 procedural effect 的有效方式。；ridged noise 更适合高对比裂纹/射线，sin-noise 更适合波纹状条带。；最后阶段的反相、clamp 和 pow 决定“发亮”观感，应该和噪声生成分开调。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#632 Electro / 横向电弧 glow shader、#719 Electric Eel Universe / 火焰、能量或发光体效果、#176 Sun surface / 太阳表面体积 raymarch shader、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader

**边界与注意**

- 默认依赖纹理噪声；缺失纹理时视觉会明显变化。
- 参数都是编译期宏，不能在运行时平滑切换风格。
- 它是屏幕空间 flare，不包含真实光源遮挡、镜头模型或 HDR bloom。

### #579 AI not included / CC0 的霓虹心形 shader

- 原站：https://www.shadertoy.com/view/ctd3Rl
- 深读：[doc](../../../deep-generated/shaders/ctd3Rl-AI_not_included.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0）
- 技术标签：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期、高度场追踪、SDF_Raymarching、2D SDF 图形、抗锯齿、Bloom_Glow
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。

**做法拆解**

单 Image pass，源码标注 CC0。主体心形来自 IQ 的 2D heart SDF，df(p) 把坐标缩放和平移后调用 heart，hf(p) 则把距离转换成高度：h=tanh_approx(-20*d)，再按中心距离压低并用 pmin(h,0) 做平滑截断。nf(p) 对 height field 做差分，得到用于 2.5D 心形照明的法线。 effect(p,pp) 是最终合成。它计算心形距离、height、normal、固定 light position 和 eye ray，得到漫反射色 dbcol、specular sbcol。心形内部用 smoothstep(0,-aa,d) 从背景电弧混入实体心形材质，边缘用 abs(d+0.01)-0.01 混入更亮的 fbcol，形成描边发光。 电弧由 lightning(pos, pp, offset) 生成。函数用 simplex noise/fbm 构造两套随时间移动的标量场，然后通过 offset*glow/divf(...) 的倒数距离形式产生亮线。offset 来自心形 SDF 距离，因此电弧会贴近心形边缘。三次循环叠加不同相位颜色，形成彩色闪电。 最后通过 aces_approx tone mapping 和 sqrt gamma 输出，防止电弧过曝完全裁白。

**独特亮点**

2D SDF 可以转换成 height field，再用差分法线做立体徽章。；将距离场作为 lightning offset，可让电弧自然贴合轮廓。；tanh 近似能把距离到高度的映射压在稳定范围。；强发光图案建议加 tone mapping，再做 gamma。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#719 Electric Eel Universe / 火焰、能量或发光体效果、#437 Sparks from fire / 纯 2D 火星素材生成 shader、#450 Flaring / 用 ridged/domain-warped FBM 生成程序...、#632 Electro / 横向电弧 glow shader

**边界与注意**

- 心形只是 2.5D height field，不是真正可旋转 3D 模型。
- 闪电来自噪声等值线，缺少真实分叉拓扑控制。
- 作者自嘲式标题不是功能标记，分类时应按 2D SDF / neon lightning 处理。

### #632 Electro / 横向电弧 glow shader

- 原站：https://www.shadertoy.com/view/4scGWj
- 深读：[doc](../../../deep-generated/shaders/4scGWj-Electro.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、曲线_线段距离、Bloom_Glow、Blur_Gaussian_Bokeh、fBM_多层噪声、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Electro 是一个横向电弧 glow shader。它用 3D simplex fBM 生成随时间变化的线条扰动，把像素到噪声中心线的距离转成 glow falloff，再用高次颜色压缩得到紫色电流高光。适合学习闪电、电流、能量束和 UI 能量线的低成本做法。

**做法拆解**

单 Image pass，无外部输入。源码包含 3D simplex noise 实现和一个四层加权 noise(vec3)，第三维使用 iTime*0.4 让电弧沿时间变化。 mainImage 先把屏幕坐标归一化到 uv 和 p。p3 = vec3(p, iTime*0.4) 进入噪声，intensity = noise(p3*12.0+12.0) 作为电弧位移。t = clamp((uv.x * -uv.x * 0.16) + 0.15, 0., 1.) 给画面中心附近一个横向 envelope，y = abs(intensity * -t + uv.y) 计算当前像素到被噪声扰动后的电弧中心线距离。 g = pow(y, 0.2) 把距离压成很宽的 falloff，随后用紫白色 col 做 col = col * -g + col，再连续平方两次。这会让中心线变得非常亮，远处快速变暗，同时保留柔和辉光。

**独特亮点**

先定义一条基准线，再用噪声扰动线的位置，比直接画整屏噪声更可控。；abs(noiseOffset + uv.y) 可以快速得到到曲线的距离。；横向 envelope 控制扰动强度，能让电弧中心更活跃、两端更平稳。；对颜色连续平方能制造强中心高光和柔和 glow，但要注意过曝。；旧 fixed-function/ARB fragment demo 可以翻译成现代 GLSL，保留“turbulence + glow falloff”的结构。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#450 Flaring / 用 ridged/domain-warped FBM 生成程序...、#719 Electric Eel Universe / 火焰、能量或发光体效果、#97 Fires / 二维程序火焰对照实验、#538 LIGHTNING / 雷暴体积云 shader

**边界与注意**

- 电弧只有一条主线，没有分叉、打击点或场景交互。
- 使用的 simplex noise 片段带 CC BY-NC-SA 3.0 限制，后续复用要保留 attribution 并注意非商业/同协议要求。
- 亮度控制偏经验化，不是物理发光或 bloom pipeline。

### #864 pyroclastic explosion / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/XdfGz8
- 深读：[doc](../../../deep-generated/shaders/XdfGz8-pyroclastic_explosion.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

pyroclastic explosion 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 distanceFunc、fbm、hash、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading。 - GLSL 行数：248 - GLSL 字节数：6392 - 主要函数名：distanceFunc, fbm, hash, mainImage, noise, sphereDist - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 21 - raymarchMentions: 5 - sdfMentions: 3 - lightingMentions: 1 - derivativeMentions: 5 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 distanceFunc、fbm、hash、mainImage、noise、sphereDist 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#231 Alien Core / 小而有效的异形核心 raymarch shader、#904 Re-entry / 单 pass 的重返大气体积火球

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000124-XdfGz8-pyroclastic_explosion/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 distanceFunc、fbm、hash、mainImage、noise、sphereDist 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #882 Promethean / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/4tB3zV
- 深读：[doc](../../../deep-generated/shaders/4tB3zV-Promethean.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Promethean 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 dsph、fbm、hash21、mainImage、map 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：128 - GLSL 字节数：3192 - 主要函数名：dsph, fbm, hash21, mainImage, map, noise, rot, vmarch - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 dsph、fbm、hash21、mainImage、map、noise 的职责…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#864 pyroclastic explosion / 以程序几何为核心的三维 shader、#231 Alien Core / 小而有效的异形核心 raymarch shader、#904 Re-entry / 单 pass 的重返大气体积火球

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-4tB3zV-Promethean/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 dsph、fbm、hash21、mainImage、map、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader

- 原站：https://www.shadertoy.com/view/4tlSzl
- 深读：[doc](../../../deep-generated/shaders/4tlSzl-Combustible_Voronoi.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、Voronoi_Cellular、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。

**做法拆解**

作者在描述里说效果本身是 moving 3D Voronoi layering，真正可复用的是火焰调色。voronoi 是 3D Voronoi 距离函数，noiseLayers 以 fBm 的方式叠加多层 Voronoi，但每层的空间频率和时间频率变化不同，所以细胞结构不会只是同步缩放，而会产生燃烧烟雾那种内外错动。 firePalette 用温度范围和 RGB 波长近似黑体火焰颜色，来自 Hugo Elias 火焰文章的思路。主函数把屏幕射线方向送入 noiseLayers 得到标量场，再加一点 hash dust，最后用火焰 palette 与 vignette 做成中心燃烧、外圈冷烟的色彩。

**独特亮点**

Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。；火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。；对方向向量做噪声采样可生成全屏空间感纹理，无需真正体积 march。；轻微随机 dust 能打散过于干净的噪声层。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#46 Volumetric explosion / 球形体积爆炸 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 这是视觉化燃烧纹理，不是物理火焰模拟。
- 分类时应标为 Voronoi fire palette / procedural smoke，而不是一般云雾。

### #437 Sparks from fire / 纯 2D 火星素材生成 shader

- 原站：https://www.shadertoy.com/view/wl2Gzc
- 深读：[doc](../../../deep-generated/shaders/wl2Gzc-Sparks_from_fire.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、云、雾、烟与体积积分、曲线_线段距离、SDF_Raymarching、视频输入、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 火星素材生成 shader。它用多层 Voronoi cell 粒子模拟上升火星，用分层噪声生成烟雾和遮挡，再通过暖色 bloom 与 vignette 得到接近视频素材的火堆火星画面。

**做法拆解**

Image + Common。Common 提供 hash1_2、hash2_2、noise1_2、noise2_2，都是 2D hash/noise 基础函数。Image pass 定义了粒子尺寸、颜色、运动方向和层数。 fireParticles 在当前 Voronoi cell 中取一个旋转随机点作为火星中心，用两个椭圆 SDF 分别生成核心 spark 和 bloom，并用上下两条随机 smoothstep 曲线控制出现/消失。layeredParticles 叠加 15 层不同 scale/alpha/offset 的粒子，模拟景深和空间厚度。烟雾由 layeredNoise1_2 叠多层噪声，并再用一层噪声挖洞，最后与火星和 vignette 合成。

**独特亮点**

真实火星可以按 Voronoi cell 放置，避免每帧维护粒子状态 buffer。；核心 spark 与 bloom 分开算两个椭圆 SDF，形状更可控。；多层 scale/alpha/offset 叠加能模拟 2D 粒子的空间深度。；烟雾噪声再乘一层噪声挖洞，会比单层雾更自然。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#46 Volumetric explosion / 球形体积爆炸 shader、#271 Flames / 空间反演和体积噪声结合的火焰 shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果

**边界与注意**

- 没有粒子状态反馈，火星轨迹是程序场近似，不是物理粒子模拟。
- 视角固定为素材式 2D 平面，不能直接放进 3D 场景。
- 原作声明 CC BY 3.0，公开复用需要署名。

### #46 Volumetric explosion / 球形体积爆炸 shader

- 原站：https://www.shadertoy.com/view/lsySzd
- 深读：[doc](../../../deep-generated/shaders/lsySzd-Volumetric_explosion.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、SDF_Raymarching、键盘、麦克风_摄像头、纹理采样、Bloom_Glow
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个球形体积爆炸 shader。它在包围球内 raymarch，用球体距离、fbm 和 spiral noise 生成翻滚的烟火密度，再按密度和半径映射到黑烟、红焰和黄白高温区。适合学习体积爆炸、包围体求交、spiral noise 和高动态范围 tone mapping。

**做法拆解**

单 Image pass，输入噪声纹理和 keyboard。VolumetricExplosion 从 Sphere(p,4.) 开始，把球体距离与多层 noise、fbm 和 SpiralNoiseC 叠加，形成凹凸、旋涡和破碎的云团密度。RaySphereIntersect 先求射线与包围球的进入/退出距离，避免对整个空间积分。 主循环沿球内射线步进，采样 map 得到密度，再用 computeColor(density, radius) 将高密度/半径映射成黑烟、红色和黄色高温。代码有 DITHERING、可切换质量和键盘 1/2/3 缩放。最后用 Filmic tone mapping 控制高亮。

**独特亮点**

先与包围球求交，可以显著减少体积步进范围。；Spiral noise 很适合模拟翻滚、卷曲的爆炸边缘。；颜色按 density 和 radius 双变量映射，比单纯按密度更有层次。；dithering 能减少体积步进条带。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#271 Flames / 空间反演和体积噪声结合的火焰 shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader

**边界与注意**

- 爆炸不是物理流体模拟，没有压力波或真实燃烧化学。
- 形状主要受噪声函数控制，难以精确导演烟团位置。
- 键盘缩放在自动截图中没有覆盖。

### #57 Hell / 体积地狱/火焰云 shader

- 原站：https://www.shadertoy.com/view/MdfGRX
- 深读：[doc](../../../deep-generated/shaders/MdfGRX-Hell.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、纹理采样、Bloom_Glow、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体积地狱/火焰云 shader。它通过空间反演、扭转和多层 3D 噪声构造不断翻卷的橙红烟云，再用前向 alpha 累积 raymarch 出下坠般的体积深度。适合学习空间变换体积、固定步长 raymarch、dithering 和火焰云配色。

**做法拆解**

单 Image pass，输入噪声纹理。map 先用 den = 0.2 - p.y 形成垂直密度趋势，然后做一次空间反演 p = -7*p/dot(p,p)，再按 den 和时间扭转 xz 平面。随后多层 texture noise 沿 y 方向随时间上移，累积成烟云密度。 raymarch 固定 150 步，从抖动起点开始前进，若 col.w > 0 就按 front-to-back alpha compositing 累积颜色。颜色从白热、橙红到灰色烟雾混合，最后用 color grade 和 vignette 强化深处感。

**独特亮点**

空间反演能把普通噪声场变成向中心坠落的深度结构。；den 与高度绑定，可以给体积一个明确方向感。；前向 alpha 累积适合烟、云、火等半透明介质。；ray 起点抖动能减轻固定步长 banding。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#271 Flames / 空间反演和体积噪声结合的火焰 shader、#136 Hot Shower / 短小的热流冲刷行星 shader、#181 Campfire at night / 高完成度的夜间篝火 shader、#538 LIGHTNING / 雷暴体积云 shader

**边界与注意**

- 作者有严格版权限制注释，文档仅做本地理解。
- 没有物理燃烧或流体状态。
- 体积颜色高度风格化，换主题需要重调密度和调色。

### #288 3D Fire [340] / 340 字符级 3D 火焰 raymarch

- 原站：https://www.shadertoy.com/view/3XXSWS
- 深读：[doc](../../../deep-generated/shaders/3XXSWS-3D_Fire_340_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM、SDF_Raymarching、Bloom_Glow、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度相关旋转、向上扩展和多频 cosine turbulence，再按距离倒数累积暖色 glow，生成一束卷曲的金色火柱。

**做法拆解**

这是 Xor 的短代码 3D turbulence fire。主循环 raymarch 50 次，每次根据当前深度 z 得到采样点 p，先让 p.xz 随 p.y 旋转并按高度向上扩展。随后内部 turbulence loop 从频率 d=2 到 15，不断加上 cos((p.yzx - vec3(t/.1,t,d))*d)/d，用多频波扰动采样点。 距离/密度最终用于 O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d 的发光累积。颜色随深度相位变化，形成黄、橙、红的火焰层次。短短几十行里同时完成了射线步进、3D 扭曲湍流、上升扩展和 glow 累积。

**独特亮点**

高度相关的 xz 旋转能让火焰自然扭转。；多频 cosine turbulence 是短代码里替代噪声纹理的有效办法。；按距离倒数累积发光适合短小火焰和能量柱。；与 2D flow noise 火焰对照时，它展示了同类视觉如何迁移到 3D raymarch。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#271 Flames / 空间反演和体积噪声结合的火焰 shader、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果

**边界与注意**

- 源码中未看到明确许可声明。
- 短代码重可读性较低，不适合作为工程模板直接复用。
- 没有物理燃烧、温度或烟雾模拟，重点是视觉近似。

### #299 Chain Spell / 魔法链环 raymarch 草图

- 原站：https://www.shadertoy.com/view/Ms2BRz
- 深读：[doc](../../../deep-generated/shaders/Ms2BRz-Chain_Spell.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计、SDF_Raymarching、鼠标、体积渲染、可完整预览、依赖键盘_鼠标交互、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

**做法拆解**

mapSpell 负责三组旋转 spell/能量带，mapChain 通过 posChain 把 torus 链环沿圆周重复并错开，形成断裂链条。mapCore 生成中心球内的重复 torus/扰动结构，注释也说它是 storm trapped in a sphere。getLocalWave 与 getWorldWave 给环和链条添加波动动画。 主 march 循环每步同时查询 mapSpell、mapCore 和 mapChain，使用 volume collision 阈值让能量带和链条都可半透明累积。鼠标可控制相机。源码注释说明使用了 IQ、Mercury、LJ、Koltes、Duke 的代码片段。

**独特亮点**

链条可由 torus 沿圆周重复并交替旋转构造。；能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。；中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。；在文档中记录借用代码来源，比只看最终图更重要。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#181 Campfire at night / 高完成度的夜间篝火 shader、#904 Re-entry / 单 pass 的重返大气体积火球、#136 Hot Shower / 短小的热流冲刷行星 shader、#57 Hell / 体积地狱/火焰云 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 作者说明使用了多位 shader 作者代码片段，后续复用需追踪来源。
- 当前截图是灰度版本，可能没有覆盖动态相机和粒子变化。

### #330 Ball Of Fire / 紧凑的程序火球/日冕 shader

- 原站：https://www.shadertoy.com/view/lsf3RH
- 深读：[doc](../../../deep-generated/shaders/lsf3RH-Ball_Of_Fire.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、坐标系统、时间驱动与调色、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个紧凑的程序火球/日冕 shader。它把屏幕坐标转换成角度和半径，用多 octave 值噪声扰动径向亮度，再通过不同幂次映射到 RGB，形成黑底上的高亮橙红火球。

**做法拆解**

这是单 pass 纯公式火球。snoise(vec3 uv, float res) 并不是完整 Perlin，而是把三维坐标量化到网格，通过 fract(sin(...)) 生成格点随机值，再对 xyz 做三线性平滑插值，返回 -1 到 1 的值噪声。主函数把屏幕坐标转为以中心为原点的平面坐标，用半径生成基础亮度 3.0 - 3.0*length(2*p)，再把二维平面映射成 (angle, radius, constant) 的 3D 噪声坐标。 循环叠加 7 个 octave，频率每层翻倍、幅度递减，噪声沿半径/时间方向缓慢流动。最终颜色不是调色板，而是把同一个 color 分别取一次、平方、立方放进 RGB，因此中心会爆白，边缘呈现红橙衰减。

**独特亮点**

对圆形物体，把噪声坐标设为 angle + radius，比直接用 xy 更容易得到环绕火焰感。；用同一标量亮度的 1/2/3 次幂映射 RGB，是快速生成火焰色阶的老派技巧。；这种火球没有体积 raymarch，成本极低，适合做远景、sprite 或教学样例。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#14 Flame / 简洁的距离场火焰 shader、#69 Sparks drifting / 无粒子数组的火星漂浮效果

**边界与注意**

- 没有真实体积吸收、散射或表面几何，近看会暴露为 2D 径向噪声。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #361 electron / 球体内的电子云/等离子体体积效果

- 原站：https://www.shadertoy.com/view/MslGRn
- 深读：[doc](../../../deep-generated/shaders/MslGRn-electron.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、解析几何求交、鼠标、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球体内的电子云/等离子体体积效果。它先计算射线穿过球体的区间，再在球内分层采样 fbm 密度，用距离中心的 falloff 决定蓝到青的颜色梯度，累加出发光、丝状、粒子化的能量团。

**做法拆解**

这是单 pass 体积效果。代码先用 intersectSphere 求相机射线与半径 0.5 球体的进入/离开距离，然后沿球内走 SLICES 次采样。每个采样点用到中心距离算一个球形 falloff s，再叠三层 fbm：每层把 fbm(5.0*curpos*b + time/b) 映射到接近奇异的 1/abs(...) 形式，制造细亮丝状密度。 颜色由 gradient(s) 决定，中心偏蓝，外缘偏青绿；采样结果直接累加到 col.rgb，没有透明排序或吸收模型，所以画面更像 additive particle cloud。鼠标 x 旋转相机，鼠标 y 控制缩放。

**独特亮点**

简单球体体积可以先做解析球相交，只在球内采样，避免全屏无效 marching。；1/abs(noise) 类密度能快速生成电弧、等离子丝和高能粒子云。；用球心距离驱动颜色梯度，比固定颜色更容易表现中心和外壳层次。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#46 Volumetric explosion / 球形体积爆炸 shader、#271 Flames / 空间反演和体积噪声结合的火焰 shader、#437 Sparks from fire / 纯 2D 火星素材生成 shader、#14 Flame / 简洁的距离场火焰 shader

**边界与注意**

- 不是物理电子轨道模拟，而是视觉化噪声体积。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #517 Plasma Waves / 纯 2D 的发光曲线壁纸 shader

- 原站：https://www.shadertoy.com/view/ltXczj
- 深读：[doc](../../../deep-generated/shaders/ltXczj-Plasma_Waves.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、坐标系统、时间驱动与调色、曲线_线段距离、音乐 FFT、抗锯齿、Bloom_Glow、Hash_随机、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯 2D 的发光曲线壁纸 shader。它用余弦叠加当平滑随机源，驱动多条不同宽度的曲线、空间扭曲和移动亮点，得到流动的 plasma wave 效果。

**做法拆解**

单 Image pass。代码先把屏幕转成 space 坐标，并用 horizontalFade、verticalFade 控制边缘淡出。random(t) 不是随机表，而是三个余弦频率叠加，作为平滑的 Fourier 风格伪随机函数。 space 先经过两次非线性扰动：y 方向按 x 和时间扭曲，x 方向再按 y 和时间扭曲，形成风/湍流感。随后循环 linesPerGroup=16 条线，每条线用不同的 offset、宽度和 getPlasmaY 曲线位置。drawSmoothLine 负责宽的柔和能量带，drawCrispLine 负责中心亮线，小圆点沿曲线移动增加粒子感。 背景是两种蓝色横向渐变再乘以垂直淡出，最后把所有线按随机强度叠加到背景上。注释中保留了网格调试函数，但最终没有启用。

**独特亮点**

用少量余弦叠加可以得到连续、可动画的伪随机控制量，适合线条和波形。；线束效果可以拆成柔和宽线加中心锐线，比单一 smoothstep 更有发光层次。；边缘 fade 先乘背景再乘曲线强度，能让壁纸类画面自然收进暗部。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#330 Ball Of Fire / 紧凑的程序火球/日冕 shader、#394 Torus_Thingy_8 / raymarched 发光 torus/knot 小品、#503 Rainbow Laser Beam / 屏幕空间彩虹激光特效、#579 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 这是屏幕空间曲线合成，不适合表达真实流体或三维能量场。
- 颜色和构图比较单一，主要价值在低成本动态线束的实现。

### #601 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader

- 原站：https://www.shadertoy.com/view/7cjGRR
- 深读：[doc](../../../deep-generated/shaders/7cjGRR-Blue_Red_Shiny_2.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、曲线_线段距离、SDF_Raymarching、Bloom_Glow、法线_阴影_AO、反射_折射_Fresnel、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成强烈红蓝高光。

**做法拆解**

单 Image pass。P(z) 定义沿 z 方向前进的相机路径和隧道中心线，x/y 由多组 cos 组成。map 同时评估三类结构：boxen 生成周期盒状背景，tun 限制出隧道墙面，两条 sin(p.z) 变化的红/蓝曲线作为发光电缆。全局 lights 在距离红蓝线很近时累加强光。 主循环 march 100 步，按 map(p)*.8 前进，并把 lights + 1/max(s,.01) 加到输出中，形成强烈体积发光感。命中后用四面体差分算 normal，再按 dot(n,-D) 做视线方向漫反射。随后再沿反射方向 march 50 步，把第二轮发光叠回原色，制造高反射金属隧道效果。 最终用 tanh 和随距离增长的指数颜色权重压缩超高亮度，红通道和蓝通道被拉开，形成标题里的 blue/red shiny。

**独特亮点**

沿 z 定义路径函数 P(z)，相机和场景中心可共享同一轨迹。；在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。；反射方向再 march 一次，能用很少代码增加金属隧道质感。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#904 Re-entry / 单 pass 的重返大气体积火球、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#864 pyroclastic explosion / 以程序几何为核心的三维 shader

**边界与注意**

- lights 是全局副作用，法线采样和反射 march 会重复改写，扩展时要小心。
- 亮度主要靠经验公式和 tanh，不具备物理能量守恒。
- 隧道结构是视觉幻觉式的重复场，几何尺度和曝光绑定很紧。

### #768 Flame in the wind / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/4tXXRn
- 深读：[doc](../../../deep-generated/shaders/4tXXRn-Flame_in_the_wind.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 案例，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Flame in the wind 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、mainImage、rand、rotz 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：90 - GLSL 字节数：2560 - 主要函数名：fbm, mainImage, rand, rotz - bufferReads: 0 - textureSamples: 3 - loops: 0 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、rand、rotz 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；火焰、极光、闪电、等离子与能量线：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#876 Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果、#719 Electric Eel Universe / 火焰、能量或发光体效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000135-4tXXRn-Flame_in_the_wind/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、rand、rotz 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #798 Disco Sun Vortex / 暖色抽象太阳涡旋

- 原站：https://www.shadertoy.com/view/7cfGzn
- 深读：[doc](../../../deep-generated/shaders/7cfGzn-Disco_Sun_Vortex.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_abstract_vortex_restricted）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期、风格化插画、海报、笔触与非真实感渲染、SDF_Raymarching、麦克风_摄像头、Bloom_Glow、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个暖色抽象太阳涡旋。它用短步数 raymarch 在旋转圆柱场中累积 glow，再用 cosine palette、点阵干涉、中心光晕、暗角和 tanh 压缩做出 demo 风格的 disco sun tunnel。

**做法拆解**

这是单 Image pass 的抽象 raymarch。源码用 R(a) 宏构造近似旋转矩阵，palette() 使用 IQ 连续 cosine palette 生成暖色循环调色。 mainImage() 先构造屏幕 ray direction，p.z = t 提供随时间推进的深度。循环 20 步中，p.xy 根据深度和时间持续旋转，形成 corkscrew tunnel；步长 s 先设为 0.6，再用 max(s, 4*(-length(p.xy)+10)) 形成圆柱约束，又叠加 sin(t - p.x*.5) 的有机变形。每步按 1/(s*.2) 累积 glow，步长小的区域更亮。循环后根据 length(p) 选择 palette。 后处理部分用 smoothstep() 和 sin(uv*200) 叠加 time-gated 点阵/干涉层，再做亮度归一、暗角、中心 glow palette mix 和 tanh() 高光压缩。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

抽象 tunnel 不一定需要精确 SDF；步长场和 glow 累积即可形成强烈空间感。；深度相关旋转是 corkscrew/vortex 效果的核心。；连续 cosine palette 很适合随距离或时间做周期色彩。；tanh() 是简单有效的高光压缩，适合霓虹/太阳类抽象效果。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#136 Hot Shower / 短小的热流冲刷行星 shader、#719 Electric Eel Universe / 火焰、能量或发光体效果、#57 Hell / 体积地狱/火焰云 shader、#181 Campfire at night / 高完成度的夜间篝火 shader

**边界与注意**

- 许可为 CC BY-NC-SA-4.0，复用时要注意非商业与相同方式共享。
- 几何含义较弱，主要是视觉公式，不适合当精确 raymarch 教学基础。
- 高频点阵层在低分辨率或截图压缩下可能产生摩尔纹。

### #14 Flame / 简洁的距离场火焰 shader

- 原站：https://www.shadertoy.com/view/MdX3zr
- 深读：[doc](../../../deep-generated/shaders/MdX3zr-Flame.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、流体模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的距离场火焰 shader。它用球/柱状包围体定义火焰范围，用随时间上升的三维噪声扰动距离场，再在 raymarch 中按命中/密度累积蓝色底焰、暗烟和橙色高光。适合学习低代码体积火焰的基础结构。

**做法拆解**

单 Image pass，无外部输入。代码很短：noise 生成三维扰动，flame 定义一个随高度变化的距离/密度场，scene 把火焰场和包围体结合，raymarch 沿视线采样并累积颜色。 它用距离场形式控制火焰大形，再用噪声随时间向上滚动，形成火焰运动。

**独特亮点**

火焰可以先用一个简单 SDF 限定轮廓，再用噪声破坏边缘。；颜色沿高度和密度变化，底部冷色、上部暖色会增加可信度。；黑底能隐藏低成本体积采样的缺陷。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#538 LIGHTNING / 雷暴体积云 shader

**边界与注意**

- 没有真实流体、燃料或烟雾模拟。
- 单个火焰柱效果好，扩展到场景照明需要额外光照模型。

### #69 Sparks drifting / 无粒子数组的火星漂浮效果

- 原站：https://www.shadertoy.com/view/MlKSWm
- 深读：[doc](../../../deep-generated/shaders/MlKSWm-Sparks_drifting.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、Value_Perlin_Simplex 噪声、可完整预览、反馈 Buffer、流体模拟、粒子系统
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无粒子数组的火星漂浮效果。它用屏幕高度定义燃料和衰减，用 simplex noise 堆叠生成上升流场，再通过扭曲噪声、阈值和暖色调色制造底部火线、烟雾和少量漂浮火星。

**做法拆解**

单 Image pass。前半段包含 Ashima simplex noise，后面定义 prng、noiseStack 和 noiseStackUV。主函数按屏幕高度算 ypartClipped，让底部燃料强、上方衰减；再构造随时间上升的 flow 和 timing，让噪声向上漂。 火焰主体来自多层 simplex noise：先用 noiseStackUV 生成位移，再采样另一个噪声坐标得到 noise，通过高度衰减和横向燃料函数形成火舌。火星和烟感来自同一套空间坐标/噪声分布的阈值化与颜色映射，而不是独立对象。

**独特亮点**

火焰/烟雾可以用高度衰减 + 上升噪声流完成，不一定需要模拟粒子。；noiseStackUV 先生成二维位移，再采样主体噪声，能让火焰不显得球形或网格化。；用横向 xfuel 控制中心燃料，可以自然得到中间亮、两侧弱的火线。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#437 Sparks from fire / 纯 2D 火星素材生成 shader、#46 Volumetric explosion / 球形体积爆炸 shader

**边界与注意**

- 本地截图火星数量较少，可能需要更长时间或不同时间点才能看到更丰富漂浮效果。
- 没有真实流体反馈，烟雾只是噪声动画。
- 代码前半是通用 simplex noise，理解时要跳到后半主逻辑。

### #136 Hot Shower / 短小的热流冲刷行星 shader

- 原站：https://www.shadertoy.com/view/4lf3Rj
- 深读：[doc](../../../deep-generated/shaders/4lf3Rj-Hot_Shower.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、Bloom_Glow、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个短小的热流冲刷行星 shader。它用 tile-folded kaliset 分形作为体积流场，在球体附近按距离扭曲和增强密度，再沿视线积分出红色高温粒子流、热雾和被照亮的行星边缘。

**做法拆解**

单 Image pass，只有 63 行但效果集中。wind 是核心体积密度函数：先根据采样点到球体的距离算出扰动/辉光范围 d，在球体附近把流场坐标向外球形扰动，再加上 iTime*windspeed 让体积向一个方向流动。随后对坐标做 tile folding，并反复应用 p = abs(p)/dot(p,p)-fractparam，也就是 Kali 常用的 kaliset 迭代，生成热粒子状细节。 mainImage 沿相机 ray 做约 110 步体积累积。球体外部累积 wind(p)，越远越淡；第一次进入球体时记录基于法线方向和纹理扰动的行星表面亮度。最终颜色用 vec3(v, v*v, v*v*v) 把体积密度映射成红热色，再加上球体底色和暗角。

**独特亮点**

p=abs(p)/dot(p,p)-c 这类分形迭代很适合生成火花、热风、粒子流。；在障碍物附近按距离扭曲体积坐标，可以让流场看起来被球体“绕开”。；体积值用 v, v^2, v^3 分别控制 RGB，能快速得到热色非线性。；单 pass 体积累积不一定需要 SDF 命中，只要密度函数和遮挡/球体判断清晰。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#176 Sun surface / 太阳表面体积 raymarch shader、#57 Hell / 体积地狱/火焰云 shader、#904 Re-entry / 单 pass 的重返大气体积火球、#271 Flames / 空间反演和体积噪声结合的火焰 shader

**边界与注意**

- 物理上不是流体模拟，流动只是坐标滚动和分形密度。
- 颜色和镜头固定，作为通用“热风/太阳风”模块要暴露更多参数。
- 依赖噪声纹理通道做 dither/表面扰动，离线预览器要保证纹理加载正确。

### #231 Alien Core / 小而有效的异形核心 raymarch shader

- 原站：https://www.shadertoy.com/view/4tcXRr
- 深读：[doc](../../../deep-generated/shaders/4tcXRr-Alien_Core.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、纹理采样、Value_Perlin_Simplex 噪声、体积渲染
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。

**做法拆解**

map(p) 先用噪声扰动两个球壳距离，再用多条 max(abs(...)-s, abs(...)-thin) 的条带结构通过 smin 平滑并入主体，形成连接/触须状 ribs。鼠标可以控制整体旋转；即使不点击，物体也会按时间旋转和摆动。 主循环从屏幕 uv 发射射线，最多步进 99 次。它不是只在命中时着色，而是在接近表面时不断累计蓝青色光，密度由 noise(p)、距离和 mask 控制；真正接近表面后再加颜色函数和高光。因此画面有“内部发光的云状实体”而不是单纯硬壳。

**独特亮点**

有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。；Raymarch 循环中按距离累积颜色，能得到半体积发光感。；smin 适合把球体、管状连接和条带揉成软连接。；鼠标旋转对这类中心对称物体很有展示价值。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#864 pyroclastic explosion / 以程序几何为核心的三维 shader、#882 Promethean / 火焰、能量或发光体效果、#176 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 只有单 pass，小巧但可控性有限。
- 形体参数写死，想得到不同生物结构需要重新设计条带组合。
- 未在源码中看到明确许可声明，公开复用前需要确认原页面。

### #719 Electric Eel Universe / 火焰、能量或发光体效果

- 原站：https://www.shadertoy.com/view/cdV3DW
- 深读：[doc](../../../deep-generated/shaders/cdV3DW-Electric_Eel_Universe.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 案例，优先级 87
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Bloom_Glow、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Electric Eel Universe 是一个火焰、能量或发光体效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 aces_approx、color、dfcos、effect、hash 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：176 - GLSL 字节数：5381 - 主要函数名：aces_approx, color, dfcos, effect, hash, hsv2rgb, mainImage, mod1, rayCylinder, sRGB, skyColor - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 aces_approx、color、dfcos、effect、hash、hsv2rgb 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；火焰、极光、闪电、等离子与能量线：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#538 LIGHTNING / 雷暴体积云 shader、#450 Flaring / 用 ridged/domain-warped FBM 生成程序...、#632 Electro / 横向电弧 glow shader、#579 AI not included / CC0 的霓虹心形 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000141-cdV3DW-Electric_Eel_Universe/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 aces_approx、color、dfcos、effect、hash、hsv2rgb 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #90 Demo - Volumetric Lines / 音乐同步的体积线 demo

- 原站：https://www.shadertoy.com/view/4slGz4
- 深读：[doc](../../../deep-generated/shaders/4slGz4-Demo_-_Volumetric_Lines.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_volumetric_lines_restricted）
- 技术标签：音频、鼠标、键盘与交互控制、相机射线与解析几何求交、曲线_线段距离、音乐 FFT、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、次表面散射
- Pass/Input：pass image 1；input music 1；预览 完整可预览

**为什么读它**

一个音乐同步的体积线 demo。它用一维噪声在三维空间生成连续折线，逐段计算视线到线段的解析距离，并用指数衰减把“离 ray 越近越亮”的关系累积成发光体积线。音乐 FFT 控制线宽、亮度和半径，iChannelTime[0] 的时间线开关控制相机速度、线条速度、曲率和淡入淡出。学习价值在于“用解析几何制造体积感”和“把音频时间线组织成 demo switchboard”。

**做法拆解**

这是单 Image pass，但结构很集中。hash3 和 snoise3 根据一维参数生成空间点，连续点之间构成一条由 128 段组成的折线。usqdLineSegment(ro, rd, v0, v1) 计算相机 ray 到某一段 3D 线段的最小平方距离，以及最近点在线段上的位置参数 h。这就是体积线渲染的核心：不需要 mesh，也不需要真正沿 ray 做密集体积步进，只要知道 ray 距离每段发光线有多近。 castRay 遍历 128 段折线。每一段根据段内位置生成颜色 lcol，从 music texture 读取局部能量 m，再用两层指数衰减 exp(-k * width * distance) 累积光线亮度。宽度不是常量，它会根据线段中部/端部位置、频谱和时间线变化；因此线条看起来有亮点、粗细变化和爆发感。 mainImage 先读取 16 个频段到 freqs[16]，然后用 iChannelTime[0] 的多个阈值切换速度、beat、相机速度、线条速度、画面曲率和淡入淡出。比如某些时间段 isFast 打开，相机速度从 1 变到 40，beat 又会让时间跳变；linesSpeed 控制折线噪声随音乐段落快速流动；curve 在特定段落扰动 ray 方向，造成屏幕弯曲感。 源码头部带有非常严格的作者使用限制。知识库可以把它作为 educational reference 来分析原理和链接原作，但不应把源码或改版效果当作可复用素材。

**独特亮点**

视线到线段的解析距离是体积线渲染的核心。；多段折线可以当作发光体积，不必建 mesh。；发光线可分成窄 core 和宽 glow 两层指数衰减，画面会更有厚度。；音乐同步可以不只驱动颜色，还能驱动相机速度、线宽、半径和画面曲率。；音频 demo 应记录关键时间点，否则知识库预览无法表达作品真正节奏。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#57 Hell / 体积地狱/火焰云 shader、#181 Campfire at night / 高完成度的夜间篝火 shader、#14 Flame / 简洁的距离场火焰 shader、#21 Plasma Globe / 程序化等离子球 shader

**边界与注意**

- 源码包含非常严格的作者使用限制；知识库只做教学分析和原作链接，不把它当作可复用素材。
- 当前本地截图失败，需要带真实 music timeline 复核。
- 这类 demo 强依赖音乐段落，静态截图很难完整表达。

### #384 301's Fire Shader - Remix 3 / 短小的 plasma-fire remix shader

- 原站：https://www.shadertoy.com/view/4ttGWM
- 深读：[doc](../../../deep-generated/shaders/4ttGWM-301_s_Fire_Shader_-_Remix_3.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 核心，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、曲线_线段距离、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短小的 plasma-fire remix shader。它用纹理采样和 fbm 噪声生成从底部升起的火焰密度，再用白黄到暗红的颜色梯度叠到城市背景上，适合作为快速火焰/热浪效果的基础模板。

**做法拆解**

单 pass 代码很短，核心函数是 rand、noise、fbm。它采样一张纹理作为背景或扰动来源，再用多层噪声沿垂直方向叠出火焰密度，最后按高度和密度映射到白黄橙红的火焰色带。 作为 remix，它的价值在于传统 plasma-fire 技法：少量 noise/fbm 加颜色曲线就能得到可用火焰，背景贴图让火焰更有场景感。

**独特亮点**

垂直坐标加 fbm 扰动是火焰上升感的核心。；白色高亮底部和暗红烟雾顶部能建立温度层次。；背景图即使很暗，也能让程序火焰有空间归属。；短 shader 更适合当素材效果模块，而不是完整场景。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#768 Flame in the wind / 火焰、能量或发光体效果、#176 Sun surface / 太阳表面体积 raymarch shader

**边界与注意**

- 火焰是二维屏幕效果，不包含真实体积遮挡。
- 依赖一张背景/噪声纹理，纯程序复用时要替换输入。
- 作为 remix 作品，后续公开或训练用途要额外追踪原始作者链路。

### #394 Torus_Thingy_8 / raymarched 发光 torus/knot 小品

- 原站：https://www.shadertoy.com/view/lt2fDz
- 深读：[doc](../../../deep-generated/shaders/lt2fDz-Torus_Thingy_8.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、坐标系统、时间驱动与调色、曲线_线段距离、SDF_Raymarching、Bloom_Glow、体积渲染、可完整预览、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

**做法拆解**

单 Image pass，无外部资源。scene 先旋转三维点，再用 vec2 q = vec2(length(p.xy)-6., p.z) 得到 torus 截面坐标；随后对 q 做多次旋转和 fract 周期扰动，得到扭曲的 knot/stripe 距离。march 沿相机射线推进并累积命中信息。 blackbody 函数把温度映射到暖色发光，camera 构造视线，最终颜色由 march 过程中的距离接近程度和 ret_col 累积出来。代码规模不大，但通过旋转截面坐标制造了复杂曲线感。

**独特亮点**

vec2(length(p.xy)-R, p.z) 是 torus 类 SDF 的核心截面变换。；对截面坐标做旋转和 fract，可以把普通环面变成缠绕线束。；黑体色函数适合给能量、火焰、热金属类距离场做自然暖色。；近距离累积比硬命中更适合表现 glow/volumetric trail。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#181 Campfire at night / 高完成度的夜间篝火 shader、#330 Ball Of Fire / 紧凑的程序火球/日冕 shader、#299 Chain Spell / 魔法链环 raymarch 草图、#331 Lightsaber Duel / 程序动画光剑对决 shader

**边界与注意**

- 几何语义不清，参数调节更像探索式试错。
- 过曝区域较大，换背景或分辨率时需要重新调曝光。
- 单 pass 没有后处理 bloom，亮边主要靠内部累积模拟。

### #433 Topologica / CC0 的低频噪声密度场可视化

- 原站：https://www.shadertoy.com/view/4djXzz
- 深读：[doc](../../../deep-generated/shaders/4djXzz-Topologica.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、鼠标、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。

**做法拆解**

单 Image pass，源码标注 CC0。Hash3d、mixP 和 noise 实现了一个简单 3D value noise。Density 采两次低频噪声：主值和偏移后的 other 都先中心化，再用 0.1 / abs(final*final*other) 形成尖锐的 1/x 式脉冲，最后缩小到很低密度。 mainImage 用鼠标和时间控制相机绕原点远距离旋转，然后沿视线固定步进 37 次。每步调用 Density，并用 inc = 1.9 + temp*0.05 让高密度区域略微改变步长，累积后只用蓝色通道系的 emissive color 输出。没有真实散射、法线或表面命中，画面来自密度场投影。

**独特亮点**

1 / abs(noise^2 * noise2) 能把平滑噪声变成尖锐发光脊线。；不需要完整 volume renderer 时，固定步数密度累积足以生成抽象能量场。；用变量 ZERO_TRICK 阻止编译器展开循环，可改善某些老 shader 的编译时间。；CC0 条目适合后续作为可复用代码片段候选单独标注。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#266 Combustible Voronoi / 用多层 3D Voronoi 噪声生成的燃烧烟云 shader、#437 Sparks from fire / 纯 2D 火星素材生成 shader

**边界与注意**

- 密度公式包含奇异点，亮度高度依赖 clamp 和步长。
- 没有物理透射或遮挡，不能当作通用体积光模型。
- 视觉复杂度来自参数巧合，作者也说明后续 tweak 不完全可解释。

### #503 Rainbow Laser Beam / 屏幕空间彩虹激光特效

- 原站：https://www.shadertoy.com/view/XtBXW3
- 深读：[doc](../../../deep-generated/shaders/XtBXW3-Rainbow_Laser_Beam.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染、曲线_线段距离、Bloom_Glow、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个屏幕空间彩虹激光特效。它把多条不同相位和颜色的正弦光带叠加，再在右侧添加径向闪烁的发射口。

**做法拆解**

单 Image pass。Strand 生成一条彩色正弦曲线：根据 fragCoord.x*hscale + iTime*timescale + hoffset 算中心 y，curve=1-abs(fragCoord.y-center) 转成中心线亮度，再用 glow=0.06*iResolution.y 给线条加外发光。主函数调用 6 次 Strand，每条颜色、水平频率、垂直幅度和速度略不同，并且 hoffset 都被 sin(iTime)*30 共同调制，让光束整体扭动。 Muzzle 在屏幕右侧生成发射口。它以右边缘附近为中心计算极角 theta，用 sin(theta*20+floor(iTime*20)*-35) 改变放射长度，再用不同频率的 sin/cos 给 RGB 三通道做闪烁。最终颜色是多条 strand 加上 clamp 后的 muzzle。

**独特亮点**

用 1-abs(y-center) 可以快速把曲线中心线变成亮度场。；每条光带改变频率/速度/幅度，叠加后会比单条正弦丰富很多。；发射口用极角调制长度和颜色，成本低但动态强。；glow 尺度绑定 iResolution.y，不同分辨率下线宽相对稳定。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#798 Disco Sun Vortex / 暖色抽象太阳涡旋、#517 Plasma Waves / 纯 2D 的发光曲线壁纸 shader、#136 Hot Shower / 短小的热流冲刷行星 shader、#394 Torus_Thingy_8 / raymarched 发光 torus/knot 小品

**边界与注意**

- 光束完全是 2D 屏幕空间，没有遮挡、深度或真实体积散射。
- 亮度直接累加，局部容易过曝。
- floor(iTime*20) 会带来刻意的跳帧闪烁，平滑动画需求下要调整。

### #876 Bim Boom Bam / Bim Boom Bam 相关的程序视觉效果

- 原站：https://www.shadertoy.com/view/lcKGRc
- 深读：[doc](../../../deep-generated/shaders/lcKGRc-Bim_Boom_Bam.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、体素_网格遍历、音乐 FFT、纹理采样、视频输入、抗锯齿
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Bim Boom Bam 是一个Bim Boom Bam 相关的程序视觉效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、gyroid、hash12、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：84 - GLSL 字节数：2141 - 主要函数名：fbm, gyroid, hash12, mainImage - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 7 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 3 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、gyroid、hash12、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；火焰、极光、闪电、等离子与能量线：学习发光介质、曲线路径、强高光、黑体色和抽象能量效果。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#768 Flame in the wind / 火焰、能量或发光体效果、#971 Anatomy of an explosion / 太空、星云或天体视觉效果、#882 Promethean / 火焰、能量或发光体效果、#719 Electric Eel Universe / 火焰、能量或发光体效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、gyroid、hash12、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/体素_网格遍历、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #21 Plasma Globe / 程序化等离子球 shader

- 原站：https://www.shadertoy.com/view/XsjXRm
- 深读：[doc](../../../deep-generated/shaders/XsjXRm-Plasma_Globe.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线
- 难度与角色：3 / 核心，优先级 85
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、相机射线与解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、纹理采样、Bloom_Glow、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。

**做法拆解**

单 Image pass，采样一张噪声纹理。核心是两套 march： - march 找到电弧路径附近的距离。 - vmarch 做体积发光累积。 - path 为每条电弧生成从中心到球壳的弯曲路径。 - iSphere2 求射线穿过单位球的进入/退出距离。 NUM_RAYS 控制电弧数量，VOLUMETRIC_STEPS 控制体积采样。它不是真实电场模拟，而是多条程序曲线的体积发光。

**独特亮点**

电弧可以建模为“到动态曲线的距离”，不必模拟电磁。；先用球体求交限制体积，再在球内 march，能节省计算。；端点亮斑能显著增强“电弧打到玻璃壳”的感觉。

**学习动作**

- 做一个体积火焰
- 用曲线距离生成电弧
- 写一个极光帘幕

**对照阅读**

#601 Blue Red Shiny 2 / 极简霓虹隧道 raymarch shader、#46 Volumetric explosion / 球形体积爆炸 shader、#90 Demo - Volumetric Lines / 音乐同步的体积线 demo、#904 Re-entry / 单 pass 的重返大气体积火球

**边界与注意**

- 真实物理性弱，主要是视觉拟态。
- 电弧数量增加很快变贵。
