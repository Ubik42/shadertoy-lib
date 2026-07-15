# 7.2 体积受光、阴影密度与发光载荷

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

在主射线样本上估计光向密度、散射和程序载荷。

## 学习定位

### 要掌握的概念

- 体积受光、阴影密度与发光载荷
- 在主射线样本上估计光向密度、散射和程序载荷。

### 练习目标

- 在源码中定位“体积受光、阴影密度与发光载荷”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #339 Above the clouds / 经典体积云海 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典体积云海 shader。它用 spiral noise 和纹理噪声构造三维云密度，沿相机射线做短步 raymarch，并用单次太阳方向采样模拟云内透光。 | [doc](../../../01-深读源文档/逐篇分析/ll2SWd-Above_the_clouds.md) |
| #615 Structured Vol Sampling / 体积云采样算法演示 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。 | [doc](../../../01-深读源文档/逐篇分析/Mt3GWs-Structured_Vol_Sampling.md) |
| #727 Dark Transit / 极短的低步数隧道 raymarch | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极短的低步数隧道 raymarch。它沿参数曲线路径前进，用正弦噪声扰动管道距离，并把一个小 orb 的距离场转化成冷色高光。 | [doc](../../../01-深读源文档/逐篇分析/WcdczB-Dark_Transit.md) |

### 横向比较顺序

- 密度场采样与体积积分：2 个。先读 #339 Above the clouds / 经典体积云海 shader、#615 Structured Vol Sampling / 体积云采样算法演示，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- SDF 表面查询与光线步进：1 个。先读 #727 Dark Transit / 极短的低步数隧道 raymarch，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：在主射线样本上估计光向密度、散射和程序载荷。

## 本章技术分布

- Shader 数量：3
- 难度范围：2-4
- 角色结构：案例 1，参考 1，核心 1
- 预览能力：完整可预览 3
- 整理质量：初次深读 3，二次复查 3，二次审计候选 3

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 火焰、等离子与燃烧密度场 | 3 |
| 云、烟、雾的多尺度密度场 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| Dithering、量化与抗色带噪声 | 1 |
| SDF 基元与距离函数语义 | 1 |
| Sphere Tracing、命中条件与法线估计 | 1 |
| Value、Gradient、Perlin 与 Simplex Noise | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 密度场采样与体积积分（2）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 火焰、等离子与燃烧密度场、云、烟、雾的多尺度密度场、Dithering、量化与抗色带噪声。 本章目标仍然是：在主射线样本上估计光向密度、散射和程序载荷。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #339 Above the clouds / 经典体积云海 shader | 3 | 核心 | d<阈值 后再积累密度，比全程固定步长积分更便宜。；用 pos+sundir*小距离 的密度差可以得到低成本云自阴影。；步长 dither 能同时降低条带和增加云边颗粒感。；云色… |
| #615 Structured Vol Sampling / 体积云采样算法演示 | 4 | 参考 | 相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。；给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。；云体本身可普通，真正… |

## 案例详解

### #339 Above the clouds / 经典体积云海 shader

- 原站：https://www.shadertoy.com/view/ll2SWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/ll2SWd-Above_the_clouds.md)
- 学习位置：07 体积场与自然现象 / 体积受光、阴影密度与发光载荷
- 难度与角色：3 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、火焰、等离子与燃烧密度场、Dithering、量化与抗色带噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个经典体积云海 shader。它用 spiral noise 和纹理噪声构造三维云密度，沿相机射线做短步 raymarch，并用单次太阳方向采样模拟云内透光。

**做法拆解**

### 当前代码阅读 单 Image pass，噪声纹理作为 IQ 风格 noise 的查表来源。Clouds 把 p.y+4.5 作为基础高度，再叠加 SpiralNoiseC(p.zxy*0.123+100)*3 和 SpiralNoise3D(p) 形成大尺度云体。map 对坐标做固定旋转和随时间的水平旋转，然后返回云密度场加高频 fpn。 主循环从 ro=(0,0,-11) 向前 raymarch 64 步。若 d<0.4，用 ld=0.1-d 算局部密度；开启 IQLIGHT 时会采样 pos+0.3*sundir 做简化透光/自阴影。颜色用 IQ 云色混合白/灰，随距离用 exp(-0.0004*t*t) 混到背景天色，再按 alpha front-to-back 累积。DITHERING 在步长里加入随机扰动，减少 banding 并让云边更毛。 ### 教学拆解建议 - 标签建议：体积云海、SpiralNoise、front-to-back alpha、IQLIGHT、dithering、云自阴影。 - 手册中应画出 density threshold -> local lighting -> bg fog -> alpha accumulate。 - 可与基础 Cloud raymarching 区分：本条更重视画面氛围和噪声造型。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个经典体积云…

**独特亮点**

d<阈值 后再积累密度，比全程固定步长积分更便宜。；用 pos+sundir*小距离 的密度差可以得到低成本云自阴影。；步长 dither 能同时降低条带和增加云边颗粒感。；云色先按局部密度上色，再按距离混回天空，能保持远处云层空气感。

**学习动作**

- 在源码中定位“体积受光、阴影密度与发光载荷”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#615 Structured Vol Sampling / 体积云采样算法演示、#727 Dark Transit / 极短的低步数隧道 raymarch

**边界与注意**

- 体积 lighting 只有一次近邻采样，不是多重散射。
- 若关闭 IQLIGHT 性能更好，但云层立体感会下降。
- map 的相机/鼠标控制很手调，换构图需要重调旋转和高度范围。

### #615 Structured Vol Sampling / 体积云采样算法演示

- 原站：https://www.shadertoy.com/view/Mt3GWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mt3GWs-Structured_Vol_Sampling.md)
- 学习位置：07 体积场与自然现象 / 体积受光、阴影密度与发光载荷
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、火焰、等离子与燃烧密度场、Value、Gradient、Perlin 与 Simplex Noise
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。

**做法拆解**

### 当前代码阅读 注释说明这是 camera-in-volume 的结构化体积采样算法，来源关联 huwb/volsample。SetupSampling 是关键：它不是沿 ray 做固定步长采样，而是计算当前 ray 与两组世界空间采样平面的交点，得到两套 start offset、step delta 和 blend weight。这样相机移动时采样点锁在世界平面上，减少体积内部穿行时的条纹和 temporal aliasing。 raymarch 使用 SAMPLE_COUNT 40，先调用 SetupSampling，再在两套采样序列之间加权混合。云密度来自 LUT texture 的 3D value noise/fbm，最后根据 alpha 和 sky(rd) 混合。鼠标点击可切回 naive raymarching，用来对比结构化采样的稳定性。 ### 教学拆解建议 - 标签建议：结构化体积采样、camera-in-volume、世界空间采样平面、temporal aliasing、云海、CC BY-NC-SA。 - 教学中应把“采样点绑定世界”作为主结论，避免把它写成普通云 shader。 - 可与固定步长 raymarch、blue-noise jitter、froxel/volume 纹理 采样放在同一技术谱系里。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。 学习说明： 一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相…

**独特亮点**

相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。；给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。；云体本身可普通，真正的知识点在采样分布和权重混合。

**学习动作**

- 在源码中定位“体积受光、阴影密度与发光载荷”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#339 Above the clouds / 经典体积云海 shader、#727 Dark Transit / 极短的低步数隧道 raymarch

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 注释说明场景混合参考了 Clouds 和 Cloud Ten，整理时应保留来源。

### #727 Dark Transit / 极短的低步数隧道 raymarch

- 原站：https://www.shadertoy.com/view/WcdczB
- 深读：[doc](../../../01-深读源文档/逐篇分析/WcdczB-Dark_Transit.md)
- 学习位置：07 体积场与自然现象 / 体积受光、阴影密度与发光载荷
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：闪电、极光、霓虹与发光能量线、火焰、等离子与燃烧密度场、SDF 基元与距离函数语义、扭曲、弯曲、位移与非严格距离场、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极短的低步数隧道 raymarch。它沿参数曲线路径前进，用正弦噪声扰动管道距离，并把一个小 orb 的距离场转化成冷色高光。

**做法拆解**

### 当前代码阅读 单 Image pass，主体是 code-golf 风格的 28 步 raymarch。P(z)=vec3(12*cos(z*vec2(.1,.12)),z) 定义沿 z 前进的弯曲路径；相机位置为 P(T)，看向 P(T+4)。Z/X/D 构造沿路径前进的视线，屏幕上下超出 abs(u.y)>.375 时直接黑掉形成 cinema bars。 循环里 p += D*s 前进，X=P(p.z) 得到当前路径中心。s 是隧道距离近似：基础半径由 cos(p.z*.6)*2+4 调制，再减去到路径/偏移管道的距离，并加上两个 A(F,H,K)=abs(dot(sin(F*p*K),H))/K 形式的正弦噪声层。e 是随时间偏移的微小 orb 距离。实际步长取 min(e,.01+.3*abs(s))，颜色累加 1/s 和 vec3(1,2,5)/max(e,.6)，最后 c*c/1e6 抬亮和增饱和。 ### 教学拆解建议 - 标签建议：code-golf、路径隧道、非严格距离场、glow accumulation、cinema bars、orb。 - 手册中应展开 P(z)、s、e、d += min(...) 的关系。 - 可与完整 tunnel SDF 区分：本条重点是短代码视觉近似。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 2，定位：案例样本。 学习说明： 一个极短的低步数隧道 rayma…

**独特亮点**

用路径函数 P(z) 同时驱动相机和场景中心，可以很便宜地做飞行隧道。；距离场不一定要精确，abs(s) 加小底步也能稳定推进短步数场景。；1/s 与 1/max(e,...) 的累加是 code-golf glow 的常见近似。；先做宽银幕裁切可以隐藏高畸变区域并强化电影感。

**学习动作**

- 在源码中定位“体积受光、阴影密度与发光载荷”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#339 Above the clouds / 经典体积云海 shader、#615 Structured Vol Sampling / 体积云采样算法演示

**边界与注意**

- 不是严格 SDF，步长和亮度高度耦合，容易在参数变化时爆亮或穿透。
- 注释里保留了多版 golf 历史，阅读时要以文件最上方实际代码为准。
- 场景材质全部来自距离累积，没有法线、阴影或真实表面 shading。
