# 2.4 Domain Warp、湍流与嵌套噪声

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

用噪声驱动采样域，构造流动、侵蚀和复杂自然纹理。

## 学习定位

### 要掌握的概念

- Domain Warp、湍流与嵌套噪声
- 用噪声驱动采样域，构造流动、侵蚀和复杂自然纹理。

### 练习目标

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #116 Warping - procedural 1 / 经典二维域扭曲纹理 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_domain_warp_fbm_foundation_quality） | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 | [doc](../../../01-深读源文档/逐篇分析/4s23zz-Warping_-_procedural_1.md) |
| #388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_domain_warping_texture_quality） | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 | [doc](../../../01-深读源文档/逐篇分析/lsl3RH-Warping_-_procedural_2.md) |
| #507 Warping - procedural 4 / 经典 2D FBM domain warping 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。 | [doc](../../../01-深读源文档/逐篇分析/MdSXzz-Warping_-_procedural_4.md) |
| #322 Noise animation - Electric / 二维电场噪声动画 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_domain_warp_electric_noise_quality） | 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 | [doc](../../../01-深读源文档/逐篇分析/ldlXRS-Noise_animation_-_Electric.md) |
| #495 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。 | [doc](../../../01-深读源文档/逐篇分析/MdlXRS-Noise_animation_-_Flow.md) |
| #496 Tileable Water Caustic / 极简可平铺水下焦散 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_tileable_caustic_texture_quality） | 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 | [doc](../../../01-深读源文档/逐篇分析/MdlXz8-Tileable_Water_Caustic.md) |
| #814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader | 已深读，建议二次审计（reviewed_visual_and_code_domain_warp_fbm_liquid_deep） | 一个基于多层 domain warping 的液态抽象纹理 shader。它用纹理 value noise 构造 fbm，再用 q、r、g 三层 fbm 向量场逐级扭曲输入坐标，最终生成卷曲的主噪声；颜色由主噪声和中间 warp 场共同控… | [doc](../../../01-深读源文档/逐篇分析/wtXXD2-liquid_warp.md) |
| #819 Rocaille [200] / 200 字符级别的抽象光流 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。 | [doc](../../../01-深读源文档/逐篇分析/WXyczK-Rocaille_200_.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：9 个。先读 #30 crumpledWave / 极简坐标反馈 shader、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 性能预算、短代码与 Demoscene：1 个。先读 #819 Rocaille [200] / 200 字符级别的抽象光流 shader，先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader | 已深读，建议二次审计（reviewed_visual_and_code_domain_warp_fbm_liquid_deep） | 一个基于多层 domain warping 的液态抽象纹理 shader。它用纹理 value noise 构造 fbm，再用 q、r、g 三层 fbm 向量场逐级扭曲输入坐标，最终生成卷曲的主噪声；颜色由主噪声和中间 warp 场共同控… | [doc](../../../01-深读源文档/逐篇分析/wtXXD2-liquid_warp.md) |

本章学习目标：用噪声驱动采样域，构造流动、侵蚀和复杂自然纹理。

## 本章技术分布

- Shader 数量：10
- 难度范围：1-3
- 角色结构：教程 4，案例 3，核心 3
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 9，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 8 |
| fBM、Ridged 与多频分形信号 | 6 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 3 |
| 性能预算、压缩表达与 Demoscene | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 火焰、等离子与燃烧密度场 | 1 |
| 距离倒数、Glow 与二维发光轮廓 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| 显式图层、插画构图与 NPR 合成 | 1 |
| 云、烟、雾的多尺度密度场 | 1 |
| 字形寻址、位图数据与 Shader 排版 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（9）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、fBM、Ridged 与多频分形信号、差分凹凸、Triplanar 与无 UV 纹理投影。 本章目标仍然是：用噪声驱动采样域，构造流动、侵蚀和复杂自然纹理。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #30 crumpledWave / 极简坐标反馈 shader | 1 | 案例 | 在循环中直接改写坐标，可以用很少代码制造非线性褶皱。；频率按 i*i 增长时，图案会快速获得细节密度。；用同一个标量驱动 RGB 三个偏移，可以快速得到统一色调的抽象图案。；对水… |
| #496 Tileable Water Caustic / 极简可平铺水下焦散 shader | 2 | 核心 | 周期域 mod(uv*TAU, TAU) 是做无缝动画纹理的关键。；少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。；高次幂压暗底色、突出亮线，非常适合焦散。；加 ti… |
| #953 70s Melt / 正弦迭代 warp 的迷幻色场 | 2 | 案例 | 递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色… |
| #814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader | 2 | 核心 | domain warping 的核心是用噪声结果偏移下一次噪声采样坐标。；多层 warp 场可以分别控制大尺度流向、中尺度卷曲和小尺度细节。；中间场 q/r/g 不只可用于坐标，… |
| #507 Warping - procedural 4 / 经典 2D FBM domain warping 示例 | 3 | 教程 | 嵌套 fbm2 是生成复杂有机纹理的核心模板。；只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。；调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、… |
| #322 Noise animation - Electric / 二维电场噪声动画 | 3 | 核心 | 双 fbm 位移是生成电流、云纹、能量场的高性价比方法。；对半径取 log 再周期化，可以做无限靠近中心的环形重复。；用 color / field 的倒数式调色能快速制造亮裂缝。 |

## 案例详解

### #116 Warping - procedural 1 / 经典二维域扭曲纹理

- 原站：https://www.shadertoy.com/view/4s23zz
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s23zz-Warping_-_procedural_1.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_domain_warp_fbm_foundation_quality）
- 技术标签：fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 把像素坐标转换到等比例二维空间；高性能配置下，每个像素再拆成 2 x 2 子像素。 2. hash -> noise -> fBM 先生成连续标量噪声，两次错开常量的 fBM 组成二维位移向量。 3. 第一层四 octave 位移 o 决定大范围流向；第二层六 octave 位移 n 只读取 4*o，把第一层流向继续折成细褶。 4. 最终在 q + 2*n + 1 上重采样四层 fBM，再用 n.x 和规则正弦网格压出局部对比，得到最终标量场 f。 5. 调色同时读取 f、o.y、dot(n,n) 与 |n.x|+|n.y|，因此颜色能够区分大形流向、位移强度和尖锐折皱。 6. 对相邻坐标重新执行同一标量函数，差分出伪法线；固定方向光照、反相平方、子像素平均和边缘压暗共同形成浅色大理石浮雕。 这是单 Image pass，无纹理输入和跨帧状态。时间只改变当前帧函数参数，所有像素都能独立重算。 ### 关键算法 **1. 多频标量组成二维位移场。** 伪代码中的 [1] 同时复用多频信号叠加和多级域扭曲。fbm4_2 与 fbm6_2 分别对同一 fBM 使用两组常量偏移： 两个分量若采同一位置，就只会得到 (a,a)，位移始终沿对角线；错开输入后，横纵分量相关但不相等，才形成二维流向。每个 octave 的频率约乘 2，振幅依次为 1/2, 1/4, 1/8...，旋转矩阵 mtx 打散不同层的轴向网格。四层版本保留较清楚的大形，六层版本补充更细的位移变化。 **2. q -> o -> n -> p -> f 二级域扭曲。** 伪代码中的 [2] 对应 func 的…

**独特亮点**

domain warping 的关键是“用噪声坐标去采样另一个噪声”，而不是简单叠加噪声值。；输出 offset o 和二级位移 n 都可参与调色，能显著提升层次。；对 2D 强度场做差分法线，可以让平面纹理有浮雕光照感。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#507 Warping - procedural 4 / 经典 2D FBM domain warping 示例、#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader

**边界与注意**

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 不是反馈流体，所有流动感都来自坐标扭曲和时间扰动。
- 作为教程条目很强，但语义对象很弱，分类时应归入 procedural texture/domain warping。

### #388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader

- 原站：https://www.shadertoy.com/view/lsl3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsl3RH-Warping_-_procedural_2.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_domain_warping_texture_quality）
- 技术标签：fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、差分凹凸、Triplanar 与无 UV 纹理投影、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 先把像素转换到等比例二维坐标，整个效果在单个 Image pass 内完成。 2. 最基础的信号只是 sin(x)*sin(y)；旋转坐标、倍频并衰减叠加后，它才成为四层或六层连续多频场。 3. 两次错相位采样把标量场组成二维向量：四层向量 o 控制大尺度流向，六层向量 n 在 3*o 上生成更细的褶皱。 4. 最终场在 1.8*q + 6*n 上采样，较大的 6 让等值线比 Warping 1 更强烈地拉伸和卷曲。 5. o 与 n 被一起保留到四通道中，最终颜色读取它们的分量和长度，不只读取最终标量 f。 6. 相邻位置重新执行完整扭曲函数得到伪法线，再用斜向光、反相和平方把抽象纹理塑造成柔软纸面或液态大理石。 ### 关键算法 **1. 极简周期信号也能构成复杂 fBM。** 伪代码中的 [1] 复用多频信号叠加。本例的单层函数没有 hash 或随机梯度： 单独看它只是规则方格波，但每层先用矩阵 m 旋转，再把频率约乘 2、振幅减半；多个不同方向和尺度的周期叠加后，原始网格不再对齐。这个变体相对锚点 Warping - procedural 1 的教学价值，是证明复杂纹理不依赖高级随机函数，域扭曲链本身就能制造大量非线性结构。 **2. 更强的二级位移。** 伪代码中的 [2] 复用多级域扭曲。源码链路是： 与 Warping 1 的 q+2*n+1 相比，这里保留 1.8*q 作为更明显的基础走向，同时把第二位移放大到 6。位移增大后丝状拉伸更强，局部也更容易产生高频压缩；这正是画面更像旋涡颜料、但更依赖过滤的原因。 **3. 四通道保存扭曲过程。** 伪代码…

**独特亮点**

简单噪声也能通过多级 domain warp 变复杂。；把中间 warp 向量保留下来，可以同时用于颜色分区和结构判断。；手动差分法线比直接 dFdx/dFdy 慢，但质量更稳定。；反相和平方可以把暗纹理变成柔和纸面/液体感。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#116 Warping - procedural 1 / 经典二维域扭曲纹理、#507 Warping - procedural 4 / 经典 2D FBM domain warping 示例、#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#322 Noise animation - Electric / 二维电场噪声动画

**边界与注意**

- 作者注释声明了严格教育用途限制，本地文档只用于理解。
- 不是真实流体模拟，不保存速度/压力状态。
- 输出是抽象纹理，语义对象弱。

### #507 Warping - procedural 4 / 经典 2D FBM domain warping 示例

- 原站：https://www.shadertoy.com/view/MdSXzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdSXzz-Warping_-_procedural_4.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. hash 和双线性插值先得到连续 value noise，四个 octave 经旋转、倍频和振幅衰减组成基础 fBM。 2. fbm2 用正常坐标和交换后的坐标各采一次 fBM，形成二维位移向量。 3. 内层位移在 4*p 上取样，中层再读取 2*(p+内层位移)，外层继续读取 p+中层位移；相反方向的时间项让层间缓慢错动。 4. 外层位移两个分量相减得到标量 f，它控制深色区域；未扭曲的基础 fBM 另行控制红色到金色的暖色变化。 5. 主函数对已经调色的 RGB 场采三个位置并转成灰度，一阶差构造伪法线，二阶差单独提取局部弯曲亮线。 6. 红铜亮脊、法线纵向增强和四角压暗叠加，形成金属氧化层或岩浆地图般的最终画面。 ### 关键算法 **1. 交换坐标构造最小二维位移。** 伪代码中的 [1] 复用多频信号叠加。fbm2 不再使用两组常量相位，而是交换输入分量： p.xy=(x,y)，p.yx=(y,x)；两个通道共享同一噪声函数和尺度，却沿不同轴读取，因此得到便宜、相关但不完全相同的二维位移。相比锚点 Warping - procedural 1，它更短，但位移方向的独立性也更弱。 **2. 三层紧凑嵌套域扭曲。** 伪代码中的 [2] 复用多级域扭曲，对应源码的一条压缩表达式： 从内向外读：fbm2(4p) 先制造细位移；p+内层位移 保留基础空间，再以 2 倍尺度进入中层；中层结果再次加回 p 后进入外层。内外时间项符号相反，使两层相对滑动而不是整体平移。最后 dot(v,(1,-1))=v.x-v.y 把二维位移压成有正负的标量，用两个方向的差异突出弯曲边…

**独特亮点**

嵌套 fbm2 是生成复杂有机纹理的核心模板。；只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。；调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、云图或金属。；低行数 shader 适合沉淀为“domain warping 最小范式”。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#116 Warping - procedural 1 / 经典二维域扭曲纹理、#388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader

**边界与注意**

- 没有真实几何深度，所有凹凸都来自图像梯度错觉。
- 版权标记含再分发限制，训练/公开素材要过滤。
- 参数高度耦合，轻微缩放或时间速度变化会改变整体纹理尺度。

### #322 Noise animation - Electric / 二维电场噪声动画

- 原站：https://www.shadertoy.com/view/ldlXRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldlXRS-Noise_animation_-_Electric.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_domain_warp_electric_noise_quality）
- 技术标签：fBM、Ridged 与多频分形信号、闪电、极光、霓虹与发光能量线
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张噪声纹理。fbm 用纹理噪声做 ridged/turbulent 累加。dualfbm 先用两个随时间相反移动的 fbm 结果作为二维偏移，扭曲原始坐标，再对扭曲后的坐标再做 fbm。 circ 对半径取 log(sqrt(r)) 后做周期环形函数。主函数先计算 rz = dualfbm(p)，再把坐标按时间指数缩放，使用 pow(abs(0.1 - circ(p)), .9) 把噪声压成环形电弧。最终颜色是紫色基色除以 rz，距离场越接近亮线越爆亮。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、空间重复、镜像、折叠与分形距离估计。难度 3，定位：核心样本。 学习说明： 一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。 学习要点： - 这篇是 2D domain warp 能量场，不是物理电弧；电感来自噪声裂纹、环形调制和高对比调色。 - dualfbm 先用两组反向移动的 fbm 生成二维偏移，再采样被扭曲后的噪声，是流动裂纹网络的核心。 - Ridged/turbulent fbm 比普通平滑 fbm 更容易出现尖锐脊线，适合电流、裂缝和魔法阵背景。 - 对半径取 log 后周期化会让中心附近环越来越密，能做向内收缩或无限延伸的能量环。 - color / field 倒数调色很容易爆亮，适合屏幕特效，但需要抗闪烁、…

**独特亮点**

双 fbm 位移是生成电流、云纹、能量场的高性价比方法。；对半径取 log 再周期化，可以做无限靠近中心的环形重复。；用 color / field 的倒数式调色能快速制造亮裂缝。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#495 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader、#116 Warping - procedural 1 / 经典二维域扭曲纹理

**边界与注意**

- 依赖噪声纹理输入，不是纯程序无纹理版本。
- 没有真实几何或光照，适合屏幕特效和背景。
- 高对比亮线容易在低分辨率下闪烁。

### #495 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader

- 原站：https://www.shadertoy.com/view/MdlXRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdlXRS-Noise_animation_-_Flow.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：火焰、等离子与燃烧密度场、Shaping、阈值、Mask 与图层混合、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid 场生成旋转位移，让多层噪声形成强烈漩涡，再叠加对数螺旋遮罩得到明亮的火焰曲线。

**做法拆解**

### 当前代码阅读 这个版本同样是 flow noise，但它用 grid(p)=sin(p.x)*cos(p.y) 构造一个简单二维向量场，而不是用噪声梯度。flow 里把两个 grid 采样组成向量 gr，然后做 normalize(gr)*0.4，注释也提醒 normalization 会制造 swirls，但不总是适合所有噪声。这个归一化方向场再经过旋转矩阵和多 octave 累加，得到强旋转流动。 spiral 使用 log(r) 和角度 atan 构造对数螺旋遮罩，主函数把 flow 结果乘以 (6.-spiral(p,3.))，因此画面中出现明亮的螺旋火线。它和 lslXRS 属同一系列：一个偏标准梯度平流，一个偏归一化向量场旋涡。 ### 教学拆解建议 - 教学书中建立 nimitz flow-noise 小节，对照 gradient advection、normalized grid swirl、spiral mask 三个要素。 - 可补参数对照表：Lava 的 .77 平流强度 vs Flow 的 .5 和 normalize。 - 前端标签建议补 flow-noise-series、normalized-vector-field、spiral-mask、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。 学习说明： 一个归一化向量场驱动的 flow-noise 螺旋火焰 shader。它用简单 grid…

**独特亮点**

归一化位移向量会强化旋涡方向，但也可能牺牲噪声自然性。；对数螺旋遮罩可以把普通流动纹理变成明确的图形主题。；与 Lava 版本对照时，可以学习 flow noise 中“梯度场”和“归一化 grid 场”的差异。；使用同一调色公式可以让一组噪声实验形成系列感。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#116 Warping - procedural 1 / 经典二维域扭曲纹理、#322 Noise animation - Electric / 二维电场噪声动画、#388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 程序纹理，不是体积火焰。
- 后续分类应与 lslXRS 合并到 nimitz flow-noise animation 系列。

### #496 Tileable Water Caustic / 极简可平铺水下焦散 shader

- 原站：https://www.shadertoy.com/view/MdlXz8
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdlXz8-Tileable_Water_Caustic.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：2 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_tileable_caustic_texture_quality）
- 技术标签：距离倒数、Glow 与二维发光轮廓、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。

**做法拆解**

### 当前代码阅读 单 Image pass，无输入。代码来自 GLSL sandbox 水波扰动思路，作者改成 tileable。关键是把 uv 映射到 mod(uv*TAU, TAU)-250.0，在周期域内进行 5 次迭代。每次用当前 i 的 sin/cos 更新扰动坐标，再把距离倒数累加到 c。最后 1.17 - pow(c,1.4) 反转并增强对比，pow(abs(c),8.0) 产生细亮焦散线。 SHOW_TILING 宏可以把 uv 放大到 2x2 并闪烁 tile 边界，用来验证无缝性。 ### 教学拆解建议 - 可补一张 SHOW_TILING 打开状态的本地预览。 - 与水体、玻璃和折射章节建立“焦散纹理 vs 真实折射”的对照。 - 源码跳转重点为 mod(uv*TAU, TAU) 和 MAX_ITER 循环。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。 学习说明： 一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。 学习要点： - mod(uv*TAU, TAU) 把坐标放进三角函数周期域，后续 sin/cos 扰动天然在 tile 边界闭合。 - 5 次迭代不断用 sin/cos 更新扰动坐标，再把距离倒数累加到 c，形成焦散线的高能交汇。…

**独特亮点**

周期域 mod(uv*TAU, TAU) 是做无缝动画纹理的关键。；少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。；高次幂压暗底色、突出亮线，非常适合焦散。；加 tile 边界调试宏可以快速验证是否真正无缝。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#116 Warping - procedural 1 / 经典二维域扭曲纹理、#953 70s Melt / 正弦迭代 warp 的迷幻色场、#507 Warping - procedural 4 / 经典 2D FBM domain warping 示例

**边界与注意**

- 不是物理光线焦散模拟，没有真实水面法线/折射。
- 只有 2D 纹理效果，不包含水体深度。
- 参数少但风格固定，变化范围有限。

### #814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader

- 原站：https://www.shadertoy.com/view/wtXXD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtXXD2-liquid_warp.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_domain_warp_fbm_liquid_deep）
- 技术标签：fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、Value、Gradient、Perlin 与 Simplex Noise、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于多层 domain warping 的液态抽象纹理 shader。它用纹理 value noise 构造 fbm，再用 q、r、g 三层 fbm 向量场逐级扭曲输入坐标，最终生成卷曲的主噪声；颜色由主噪声和中间 warp 场共同控制，并在特定噪声阈值处压出暗线，最后叠加对比和暗角。结果像油墨、烟雾和流体混合的动态纹理。 在学习地图里，它是 domain warping 的基础范例。它能帮助学习者理解：自然的流动感不是来自单次噪声，而是来自“用噪声移动采样位置，再采样噪声”的递归结构。

**做法拆解**

### 当前代码阅读 noise(vec2 x) 是 value noise。它把坐标拆成整数格 p 和小数 f，用 f*f*(3-2f) 做平滑插值，再从 iChannel0 的四个邻点取值： fbm 叠加 6 层 noise，每层用矩阵 mtx 旋转/缩放坐标，权重从 0.5 递减到 0.015625。旋转矩阵让噪声 octave 不都沿同一方向排列，避免网格感。 核心在 pattern： 这是一条三层域扭曲链： | 层 | 含义 | 作用 | |---|---|---| | q | 第一层 fbm 向量场 | 提供大尺度流向 | | r | 用 q 扭曲后的 fbm | 形成二级卷曲 | | g | 用 r 扭曲后的 fbm | 生成更细的液态拉丝 | | return | 用 g 扭曲最终 fbm | 得到主图案标量 | 时间 t 以不同倍率加入 r/g/最终层，因此不同尺度的纹理以不同速度流动。fragCoord * .004 让噪声工作在像素坐标的低频空间。 颜色不是单一渐变，而是利用 noise、q、r、g 多个中间量混色。主 noise 在青绿和黄绿之间插值；dot(q,q) 引入暗红；g.y 加蓝；r.g 加深红；g.x 加绿色。这样颜色和不同尺度的扭曲场绑定，画面会有多层色彩结构。 暗线来自两个窄 smoothstep 区间： 这些表达式只在 noise 接近某些阈值时变强，像等值线一样压出深色边界。最后 col *= noise*2.0 提升对比度，暗角用 uv.x*uv.y*(1-uv.x)*(1-uv.y) 的经典 vignette 公式完成。 ### 教学拆解 建议按六步读： 1. 先读…

**独特亮点**

domain warping 的核心是用噪声结果偏移下一次噪声采样坐标。；多层 warp 场可以分别控制大尺度流向、中尺度卷曲和小尺度细节。；中间场 q/r/g 不只可用于坐标，也可用于颜色。；阈值 smoothstep 能把连续噪声变成类似墨线的边界。；简单暗角能把满屏抽象纹理收束成更完整的画面。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#116 Warping - procedural 1 / 经典二维域扭曲纹理、#507 Warping - procedural 4 / 经典 2D FBM domain warping 示例、#388 Warping - procedural 2 / IQ 的 domain warping 教学型 shader、#495 Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader

**边界与注意**

- 这不是物理流体模拟，没有速度场守恒或压力求解。
- 纹理噪声依赖 iChannel0，资源不同会影响基础颗粒。
- 颜色参数偏手调，换主题需要重新设计混色逻辑。

### #819 Rocaille [200] / 200 字符级别的抽象光流 shader

- 原站：https://www.shadertoy.com/view/WXyczK
- 深读：[doc](../../../01-深读源文档/逐篇分析/WXyczK-Rocaille_200_.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：1 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、性能预算、压缩表达与 Demoscene、字形寻址、位图数据与 Shader 排版
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。

**做法拆解**

### 当前代码阅读 单 Image pass，代码极短。坐标 p=(I+I-v)/v.y/.3 把像素居中，并按屏幕高度归一化到较大的局部空间。 外层循环 9 次，每一层把一个颜色相位 (cos(i+vec4(0,1,2,3))+1.)/6. 加到输出。真正的形变来自内层循环：for(v=p,f=0.; f++<9.; v += sin(v.yx*f+i+iTime)/f);。它不断用交换后的 v.yx 乘以频率，再叠加随时间变化的正弦扰动，形成多尺度的折流。 每一层的贡献按 1.0/length(v) 衰减，所以被内层扰动压近原点或曲线骨架的位置会发亮。最后 O = tanh(O*O) 做软截断和提亮，使高亮区域不过曝太多，同时保留鲜艳色彩。 ### 教学拆解建议 - 标签建议：code golf、2D field、sine warp、inverse length glow、phase color、tanh tonemap。 - 手册中建议把内层循环逐步迭代可视化，帮助理解弯曲场如何形成。 - 可与 Rococo/贝壳类真实几何区分：本条只是抽象场纹理。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。 学习说明： 一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。 学习要点： - 这类 200 字符级抽象场要先拆成四件事：坐标归一化、内层坐标反…

**独特亮点**

v += sin(v.yx*f + phase)/f 是很紧凑的二维湍流写法。；多层颜色可以直接用 cos(i + channelOffset) 得到相位错开的 RGB。；tanh(color*color) 是短代码 shader 中常见的软 tonemap。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#30 crumpledWave / 极简坐标反馈 shader、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场、#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader

**边界与注意**

- 画面是纯 2D 场函数，没有明确几何、光照或物理含义。
- 极短代码依赖经验参数，局部调参会明显改变整体图案。

### #953 70s Melt / 正弦迭代 warp 的迷幻色场

- 原站：https://www.shadertoy.com/view/XsX3zl
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsX3zl-70s_Melt.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_source）
- 技术标签：显式图层、插画构图与 NPR 合成、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。

**做法拆解**

### 当前代码阅读 单 Image pass。cosRange 用 cos 把时间映射到指定范围，用来控制扰动强度。主函数把像素坐标归一化成 p，然后循环 39 次，每次根据当前 p.x/p.y、循环序号和时间，把一小段正弦偏移加回 p。因为每次都使用前一次结果，最终得到多频非线性 warp。 颜色直接来自变形后的坐标：sin(3*p.x)、sin(3*p.y) 和 sin(p.x+p.y) 分别进入 RGB，形成强烈互补色块。alpha 不是透明逻辑，而是用颜色平均值乘 vignette 计算出的 extrusion，大概服务于早期 Shadertoy 的材质/模型元数据。 源码的 SHADERDATA 写着 title/description/model，metadata 描述里还明确写了使用限制：Not for personal or professiaonal use. 因此这里按受限源码标记。 ### 教学拆解建议 - 给出三步练习：无 warp、单次 warp、迭代 warp，对比复杂度增长。 - 记录受限源码标记，在前端详情和手册里保持授权提示。 - 和 domain warp noise、reaction-diffusion、fluid sim 类抽象图案区分清楚。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：风格化插画、海报、笔触与非真实感渲染。难度 2，定位：案例样本。 学习说明： 一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。 学…

**独特亮点**

递归式坐标 warp 能用很少代码生成复杂流体纹理。；多个慢速 cosRange 控制不同参数，可让纹理长期变化但不突变。；直接从 warped coordinate 取正弦颜色，适合做抽象背景和音乐可视化底图。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#116 Warping - procedural 1 / 经典二维域扭曲纹理、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader、#814 liquid warp / 基于多层 domain warping 的液态抽象纹理 shader、#507 Warping - procedural 4 / 经典 2D FBM domain warping 示例

**边界与注意**

- 没有几何/材质分层，所有效果都来自屏幕空间颜色场。
- alpha 通道语义不清，普通渲染管线中应直接忽略或重定义。
- 作者描述含使用限制，不能当成无约束素材或训练数据。

### #30 crumpledWave / 极简坐标反馈 shader

- 原站：https://www.shadertoy.com/view/3ttSzr
- 深读：[doc](../../../01-深读源文档/逐篇分析/3ttSzr-crumpledWave.md)
- 学习位置：02 随机信号与程序纹理 / Domain Warp、湍流与嵌套噪声
- 难度与角色：1 / 案例，优先级 82
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_iterative_sine_crumple_deep）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简坐标反馈 shader。它在七次循环中不断用正弦乘积改写 uv.y，并让后续高频正弦读取已经变形的坐标，从而产生密集褶皱和水幕般的折叠感。最终把变形后的 uv.y 直接映射到 RGB 偏移，形成从深蓝到青白的层次。 在学习地图里，它是“短代码也能产生丰富图案”的案例。它不教复杂水体，而教一个重要思想：对坐标场反复做非线性扰动，比单纯叠加颜色函数更容易产生有机结构。

**做法拆解**

### 当前代码阅读 源码从标准屏幕归一化开始： 这里用较短边归一化，所以横竖屏下图案比例比较稳定。接着进入唯一的核心循环： i * 0.1 / i 会约掉，实际振幅恒定为 0.1。真正变化的是频率：uv.x * i * i 和 uv.y * i * i 让第 1 到第 7 层的正弦频率按平方增长。低频层决定大起伏，高频层制造密集褶皱。 关键是第二个 sin 使用了正在被更新的 uv.y。循环第 2 层看到的 uv.y 已经不是原始坐标，而是第 1 层扰动后的结果；第 7 层看到的是前面所有扰动叠加后的坐标。这个反馈让图案不只是几层正弦相加，而是后续频率被前面的位移扭曲，形成更像揉皱、折叠、液面压缩的纹理。 颜色映射也极简： 最终 uv.y 同时扮演高度、亮度和颜色索引。蓝色通道整体偏高，所以画面偏蓝；绿色比红色更早变亮，形成青色高光；当多个通道超过显示范围时，输出被屏幕端钳制成白青色。下方 uv.y 较低，红绿蓝都变暗，于是出现深蓝到黑色的底部。 这里没有显式抗锯齿、gamma、tone map 或 clamp。视觉成立主要靠连续正弦函数和颜色溢出后的自然钳制。 ### 教学拆解 建议按四步读： 1. 先确认归一化坐标。min(iResolution.x, iResolution.y) 保持了画面比例。 2. 再把 i * 0.1 / i 简化成 0.1，避免被表面公式干扰。 3. 再观察 i*i 频率增长。每一层频率越来越高，但振幅不变。 4. 最后注意 uv.y 在循环内被立即写回。这个反馈是褶皱感的来源。 练习时可以把循环上限从 8 改成 2、4、6、8，逐步看褶皱如何增加；也可以把第二个 sin(uv.y…

**独特亮点**

在循环中直接改写坐标，可以用很少代码制造非线性褶皱。；频率按 i*i 增长时，图案会快速获得细节密度。；用同一个标量驱动 RGB 三个偏移，可以快速得到统一色调的抽象图案。；对水、冰、能量幕、山脉剪影等非写实背景，这种方法比完整物理模型更轻。

**学习动作**

- 在源码中定位“Domain Warp、湍流与嵌套噪声”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#819 Rocaille [200] / 200 字符级别的抽象光流 shader、#496 Tileable Water Caustic / 极简可平铺水下焦散 shader、#953 70s Melt / 正弦迭代 warp 的迷幻色场、#116 Warping - procedural 1 / 经典二维域扭曲纹理

**边界与注意**

- 它不是水体模拟，没有法线、反射、折射、阴影或真实波速。
- 颜色依赖输出钳制，移植到 HDR 或后处理管线时需要重新调色。
- 没有抗锯齿和频率限制，高分辨率或大幅改参时可能出现闪烁和摩尔纹。
