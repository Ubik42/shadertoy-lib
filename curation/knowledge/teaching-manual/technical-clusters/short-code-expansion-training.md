# 技术簇：短码展开训练、变量还原与可读改写

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/03-performance-codegolf.md) | [性能/短代码总簇](performance-codegolf.md) | [公式密度隧道](formula-density-tunnels.md)

这一簇不是继续追求更短代码，而是训练把短代码 shader 反向展开成可读教材、可调参数和可改写模板。很多 code-golf shader 只有几十到几百字符，变量名会复用，`for` 头部会同时塞初始化、循环条件、递推和颜色累加，公式里也常把坐标变形、距离近似、亮度、调色和 tone map 合在一起。

学习目标是建立一套固定读法：先反编译，再分类，再调试，最后决定哪些结构值得迁移。短码不是“神秘公式”，也不是工程模板；它是一种把视觉结构压缩到极限后的样本。

## 学习问题

- 如何把一行或极短 mainImage 拆成初始化、循环、场函数、累积、调色和输出。
- 如何识别变量复用：同一个 `p/o/d/s/f` 何时是坐标、距离、状态、颜色或循环计数。
- 如何判断它是严格 SDF、非严格隐式场、密度接近度、纯屏幕公式还是数据压缩建模。
- 如何把 `1/d`、`1/s`、`tanh`、`exp`、有理式压缩这些高动态短码套路变成可控实验。
- 如何在前端给用户展示“原始短码 -> 格式化版 -> 可读版 -> 参数实验”的学习路径。

先用这张表做归类：

| 短码类型 | 代表案例 | 先展开什么 |
|---|---|---|
| 极限 raymarch 语法 | [Microraymarcher](../../../deep-generated/shaders/DlBcz1-Microraymarcher_156_chars_.md) | `fragColor/fragCoord` 被复用成 state、position、loop count 的关系。 |
| 发光体积/密度 | [Phosphor 2](../../../deep-generated/shaders/WXKGRd-Phosphor_2_318_.md)、[Nox](../../../deep-generated/shaders/WfKGRD-Nox.md)、[Mycorrhizae](../../../deep-generated/shaders/33VGzW-Mycorrhizae_294_.md) | ray distance、sample position、density/step、light contribution、tone map。 |
| 奇异亮线/能量场 | [Zippy Zaps](../../../deep-generated/shaders/XXyGzh-Zippy_Zaps_394_Chars_.md) | 坐标迭代、分母接近零的亮度尖峰、循环内 feedback-like 耦合。 |
| 2D 公式图案 | [Rocaille](../../../deep-generated/shaders/WXyczK-Rocaille_200_.md)、[Plasma](../../../deep-generated/shaders/WfS3Dd-Plasma_238_.md)、[Cosmic](../../../deep-generated/shaders/msjXRK-Cosmic_256_Chars_.md) | 屏幕坐标、迭代坐标反馈、ring/arc mask、phase palette、tone map。 |
| 资源/宏压缩 | [Mystery Mountains](../../../deep-generated/shaders/llsGW7-_2TC_15_Mystery_Mountains.md)、[AsciiArt Teapot](../../../deep-generated/shaders/XsSGzG-AsciiArt_Teapot_-_1117ch.md) | 宏、常量表、控制点/纹理频谱、解释器式距离函数。 |
| 时间线压缩 | [[4k] Fantasy Escape](../../../deep-generated/shaders/7lcczj-_4k_Fantasy_Escape.md)、[Then and Before](../../../deep-generated/shaders/3ddGzn-Then_and_Before_-_PC4k_by_Altair.md) | scene/beat/bitmask 表、字体/调色板压缩、分段 storyboard。 |

## 展开流程

### 1. 先格式化，不先解释

把原始短码拆成可读换行：

- `for` 的初始化段。
- 循环条件。
- 循环递推段。
- 循环体。
- 最终输出。

不要急着改逻辑。第一步只让结构可见。`Phosphor 2` 的颜色累加藏在 `for` 第三段，`Mycorrhizae` 的步长和亮度共用 `s`，`Microraymarcher` 的循环次数来自 `f.x-- > 0.`；这些都必须先靠格式化看出来。

### 2. 建变量复用表

每个短变量都写成表：

| 原变量 | 展开命名 | 数据范围 | 视觉作用 | 风险 |
|---|---|---|---|---|
| `d/z/t` | rayDistance/depth/time | 单调或时间驱动 | 决定采样位置、雾深、相位 | 可能同时是步长和亮度权重。 |
| `p/u/v/f` | uv/samplePosition/flowCoord/state | 屏幕或空间坐标 | 坐标域、变形、隐式场输入 | 可能被循环反复覆盖。 |
| `s` | density/stepSize/distanceLike | 接近 0 时危险 | 控制亮度和步进 | 非严格 SDF 时不能求法线。 |
| `o/O/c` | accumulatedColor/outputColor | HDR 累积 | 发光、雾底、最终色 | 可能参与下一轮坐标扰动。 |
| `i/n` | loopIndex/octave/layer | 整数或倍频 | 频率、层、颜色相位 | 可能不是普通计数器。 |

`Microraymarcher` 是变量复用最好的入口：`p` 是输出颜色、位置和状态；`f.x` 是屏幕坐标，也被写成循环计数器。它能训练读者区分“算法骨架”和“工程可读性包装”。

### 3. 判别场类型

短码里有 ray loop，不等于它是 SDF。

| 判别问题 | 如果答案是“否” | 代表 |
|---|---|---|
| 是否有明确命中条件？ | 更可能是密度/亮度积分。 | Mycorrhizae、Nox |
| 是否能稳定求法线？ | 不适合作表面材质案例。 | Phosphor 2、Zippy Zaps |
| 是否有材质 ID 或对象 ID？ | 不要按完整场景组织读。 | Rocaille、Plasma |
| 是否直接由屏幕坐标出图？ | 先按 2D 公式图案读。 | Cosmic、Rocaille |
| 数据是否藏在常量或纹理？ | 先解码数据，再读渲染。 | AsciiArt Teapot、Mystery Mountains |

这一步能避免把短代码的视觉主题误读成物理模拟、真实体积或稳定几何。

### 4. 拆亮度和 tone map

很多短码的画面成立靠两段：

```text
激进累积：1/d、1/s、exp、除法、奇异分母
柔性压缩：tanh、1-exp(-x)、有理式、Reinhard-like
```

读者应把压缩前 HDR 单独输出。`Phosphor 2` 的磷光感来自距离反比累积后 `tanh`；`Nox` 的月夜光洞来自 `1./s`、中心增强和 `tanh`；`Zippy Zaps` 的电弧来自分母接近零的亮度尖峰，再由有理式压回可显示范围；`Plasma` 的红蓝能量带由 `exp/tanh` 重塑数值分布。

### 5. 做可维护版

展开版不追求字符数，要追求可调试：

- 命名变量。
- 单独函数：`makeRay`、`field`、`stepRule`、`accumulateGlow`、`toneMap`。
- 参数边界：步数、步长下限、曝光、迭代次数、频率、调色相位。
- 调试输出：field、step、contribution、accumulated HDR、final。

当可读版和原版画面接近后，再讨论是否要把某些变量压回短写法。训练顺序是“展开 -> 理解 -> 改写 -> 可选压缩”，不是从 golf 版直接改。

## 最小案例

### #121 Microraymarcher

最适合学习变量复用。它把正常 raymarch 的 `ro/rd/t/pos/dist/color` 压成 `p` 和 `f` 两个参数，`f.x-- > 0.` 让屏幕横坐标变成循环次数，非严格隐式场由三角函数组合控制状态递推。

学习动作：

- 写四栏：原始一行、格式化多行、普通变量版、乘法递推版。
- 画 variable-reuse map，标出 `p` 同时承担输出颜色/状态/位置。
- 输出循环次数热力图，说明这种短码会把画面和性能绑定到屏幕位置。

### #164 Rocaille

最适合学习 2D 坐标反馈。它用 `v += sin(v.yx*f+i+iTime)/f` 做多尺度折流，再用 `1/length(v)` 生成彩色光带，最后 `tanh(O*O)` 提高饱和并压住高光。

学习动作：

- 固定外层只看一层，逐步显示内层 1/3/6/9 次迭代。
- 单独显示 `length(v)` 和 `1/length(v)`。
- 对比 `v.xy`、`v.yx`、加入时间相位三种反馈方式。

### #237 Cosmic

最适合学习屏幕公式压缩。它不是轨道模拟，而是倾斜矩阵、同心 ring attenuation、角向 arc mask 和 cosine palette。几十层窄环叠加出“宇宙盘”。

学习动作：

- 拆成 `tiltedCoord`、`ringDistance`、`anglePhase`、`arcMask`、`cosPalette`。
- 按 loop index 输出每一圈 ring contribution。
- 改矩阵预变换，把同一公式迁移到 UI 雷达、唱片盘、魔法阵和宇宙轨道背景。

## 标准案例

### #115 Phosphor 2

它是短码发光体积的标准样本。外层 raymarch、动态轴变换、内层 sine 湍流、球壳距离、`1/d` 颜色累积和 `tanh` 压缩被压在极少变量里。

展开读法：

1. 先把 `for` 第三段里的颜色累加移到循环体末尾。
2. 把 `z`、`d`、`s`、`a` 重命名成 ray depth、stepSize、phaseScalar、warpedPosition。
3. 单独输出球壳项、湍流项、步长项、亮度项和 tone map。
4. 比较 1/4/8 层 sine 湍流和不同 tone map。

### #113 Nox

它和 `Phosphor 2` 共享“基础距离 + 多尺度扰动 + `1/s` 累积 + `tanh` 压缩”，但主题更克制：灰白月夜云洞。它适合训练同一骨架如何通过构图和调色变成完全不同题材。

展开读法：

- 圆柱式基础距离 `5-length(p.xy)` 是构图骨架。
- 多尺度 sine 点积替代标准 fBM。
- `length(u)` 中心增强制造月亮/洞口。
- 需要明确它不是物理云层，没有相位函数、自阴影和真实散射。

### #119 Mycorrhizae

它是非 SDF 密度积分训练样本。`sin(p.x+p.y)` 是基础斜向条纹，z 相关旋转把条纹卷成隧道，多 octave cosine 扰动把条纹撕成菌丝；同一个 `s` 同时控制步长和亮度。

展开读法：

- 先只保留螺旋条纹。
- 逐层打开 `n=1/2/4/8/16` cosine octave。
- 画中心 ray 和边缘 ray 的 `density/step/light/accumulated` 曲线。
- 和严格 SDF tunnel 对照，标出没有命中表面、法线和材质。

## 变体案例

### #150 Plasma

它是屏幕空间径向权重 + 三角函数反馈 + 非线性曝光。球感来自 `dot(p,p)` 的径向约束，不是真体积；亮带来自 `abs(f.x-f.y)` 和 `exp/tanh` 重塑数值分布。

适合作为“把变量展开成 uv/radialWeight/flowCoord/ridgeValue/accumColor/toneMappedColor”的练习。

### #638 Zippy Zaps

它训练奇异亮线阅读法。亮线不是显式曲线，而是三角函数分母接近零处的高亮尖峰；累积颜色又影响后续坐标扰动，产生 feedback-like 观感。

适合作为“singularity heatmap + iteration contribution stack”的前端实验。

### #458 Mystery Mountains

它训练宏和资源依赖展开。宏 `F` 对同一纹理做多频采样，循环中固定步进并用高度阈值命中山体，颜色直接绑定步数和高度。它不是纯数学地形，`iChannel0` 纹理是视觉必需输入。

适合作为“宏展开 + 纹理层贡献 + 深度雾化”的练习。

### #153 AsciiArt Teapot

它训练数据压缩展开。标题容易误导，当前学习重点不是 ASCII 后处理，而是控制点整数打包、二维轮廓距离、旋转体 SDF、附件组合和极简 raymarch。

适合作为“常量表 -> 数据解释器 -> 距离函数 -> 渲染器”的练习。

### #148 Fantasy Escape

它训练时间线和 bitmask 展开。`Letters[]`、`String6()`、`Pal[16]`、`beatid/mesureid` 和 Pico-8 palette 把字体、调色和短片节奏压进一个 4K intro。metadata 有 musicstream，但源码主要用 `iTime` 推进，不应误分成 FFT 响应。

适合作为“storyboard + 字体 bitmask inspector + palette quantization + beat timeline”的练习。

## 边界案例

### 短码不是低阶教程

很多短码只适合在读者掌握普通写法后阅读。`Microraymarcher` 必须先知道常规 raymarch，`AsciiArt Teapot` 必须先知道 SDF 和旋转体，`Fantasy Escape` 必须先知道时间轴和 palette。短，不等于简单。

### 非严格场不是错误，但要写清用途

`Phosphor 2`、`Nox`、`Mycorrhizae`、`Zippy Zaps` 都不适合作稳定几何模板。它们是视觉公式、密度接近度或奇异亮度场。可学的是结构和取舍，不是安全步进。

### 数据压缩不等于无需资源

`Mystery Mountains` 的短码依赖纹理高度，`AsciiArt Teapot` 依赖常量表，`Fantasy Escape` 依赖整数 bitmask 字体和调色板。要先找“数据藏在哪里”。

### 有 musicstream 不等于音频响应

`Fantasy Escape` 和许多 4K intro 会带 musicstream metadata，但源码可能只用 `iTime` 或固定 BPM。前端和 AI 索引要把“音频观看语境”和“源码采样音频纹理”分开。

## 核心读法

### 1. 反编译为七段

任何短码先拆成：

1. 坐标初始化。
2. 时间/相位。
3. 场函数或数据解码。
4. 步进/迭代。
5. 亮度或颜色累积。
6. 调色。
7. tone map / 输出。

如果某一段找不到，记录它是真的没有，还是被压到 `for` 头部、宏、常量表或变量复用里。

### 2. 原版和可读版双栏

教学文档和前端应固定展示：

- 原始短码。
- 格式化多行版。
- 可读变量版。
- 每个变量的生命周期。
- 与原版的画面对照。

没有可读版的短码只适合观赏，不适合教学。

### 3. 输出中间量

短码训练最有用的 debug 输出：

| 中间量 | 用途 |
|---|---|
| normalized uv / transformed uv | 看构图和矩阵预变换。 |
| field / density / distanceLike | 判断是否 SDF、密度还是公式。 |
| stepSize | 找漏步、条带和非严格步进。 |
| lightContribution | 解释高光从哪里来。 |
| accumulated HDR | 看 tone map 前是否爆白。 |
| toneMapped final | 比较压缩曲线。 |
| loop/layer contribution | 解释多层叠加和频率作用。 |

### 4. 做安全区扫描

短码参数常常没有边界。每个可迁移结构都应扫：

- 步数。
- 步长下限。
- 频率和相位。
- 分母 bias。
- 曝光。
- tone map 强度。
- 分辨率和宽高比。

记录爆白、黑块、闪烁、过密噪线、漏步和主题丢失的位置。

## 常见误解

- 误解 1：短代码就是基础。很多短码是高阶压缩，应该在学完普通版后读。
- 误解 2：变量名短说明算法简单。变量可能同时是坐标、颜色、状态和循环计数。
- 误解 3：有 ray loop 就是 SDF。短码里常见非严格场、密度接近度和奇异亮度。
- 误解 4：tone map 只是最后修色。对短码，`tanh/exp/有理式` 经常决定主体是否可读。
- 误解 5：短码可以直接复用。工程复用前必须重命名、加参数边界、调试输出和授权检查。

## 练习路线

### 练习 1：四栏反编译

选 `Microraymarcher` 或 `Rocaille`，做原版、格式化版、普通变量版、带注释教学版四栏。要求画面尽量一致，并写出每个压缩点牺牲了什么。

### 练习 2：密度和 SDF 对照

选 `Mycorrhizae` 或 `Nox`，把它和一个严格 SDF tunnel 并排。输出 field、step、normal availability、material ID 和 final，说明为什么前者是接近度亮度积分。

### 练习 3：tone map 实验

选 `Phosphor 2`、`Plasma` 或 `Zippy Zaps`，比较 clamp、Reinhard、`tanh`、`1-exp(-x)` 和原作压缩。记录白芯、彩边、背景雾和动态范围。

### 练习 4：数据在哪里

选 `Mystery Mountains`、`AsciiArt Teapot` 或 `Fantasy Escape`，先解出数据：纹理频谱、控制点表、字体 bitmask、palette、scene/beat 表。只有数据可读后再讲渲染。

### 练习 5：可维护迁移

从任意短码抽出一个可迁移模块，例如 ring attenuation、三角反馈、球壳发光、字体 bitmask、纹理高度山脉。写成带参数、注释和调试输出的 80-150 行版本，再说明哪些短码技巧被保留，哪些被丢弃。

## 前端展示建议

### 短码反编译面板

为命中的短码案例提供：

- raw source。
- formatted source。
- readable rewrite / pseudocode。
- variable lifetime map。
- compression-step table。
- 原版/展开版画面对照。

### 中间量实验台

根据类型显示：

- 密度/步长/亮度/tone map。
- 迭代贡献堆叠。
- ring contribution。
- singularity heatmap。
- texture octave contribution。
- bitmask/font/control-point decoder。

### 风险提示

在学习卡片中显示：

- 非 SDF / non-surface。
- 许可未明或非商业许可。
- 外部纹理必要。
- musicstream 仅观看语境。
- 非工程模板，需要可读版重构。

### 技术簇匹配关键词

前端匹配应覆盖：

- `short-code-expansion-training`
- 短码展开、变量还原、短代码反编译、可读改写、code-golf decompile、golfed shader readable rewrite。
- raw/format/readable、variable reuse、variable lifetime、for-header compression、macro expansion、bitmask decode、integer packed data。
- Microraymarcher、Rocaille、Plasma、Cosmic、Phosphor、Nox、Mycorrhizae、Zippy Zaps、Mystery Mountains、AsciiArt Teapot、Fantasy Escape。

## 推荐阅读顺序

1. #164 Rocaille，先学最小 2D 坐标反馈和反距离发光。
2. #121 Microraymarcher，学变量复用和极限 raymarch 语法。
3. #237 Cosmic，学 ring attenuation、arc mask 和相位调色。
4. #150 Plasma，学径向权重、三角反馈和 `exp/tanh` 调色。
5. #115 Phosphor 2，学发光体积短码和球壳/湍流/累积。
6. #113 Nox，学同一密度骨架如何变成灰白云洞。
7. #119 Mycorrhizae，学非 SDF 接近度密度积分。
8. #638 Zippy Zaps，学奇异亮线和循环内 feedback-like 耦合。
9. #458 Mystery Mountains，学宏展开、纹理高度和深度雾。
10. #153 AsciiArt Teapot，学常量表驱动 SDF 建模。
11. #148 Fantasy Escape，学 4K intro 的字体、palette 和时间线压缩。

## AI 检索与改写用途

当用户提出“解释这个 200 字符 shader”“帮我把短码改成可读版”“我想学 code golf 里的发光体积”“把这个短码迁移成可调参数效果”时，AI 应先命中本簇，并返回：

- 反编译步骤：格式化、变量表、场类型、亮度/tone map、可维护版。
- 代表案例：Microraymarcher、Rocaille、Cosmic、Plasma、Phosphor 2、Nox、Mycorrhizae、Zippy Zaps、Mystery Mountains、AsciiArt Teapot。
- 可改写模块：ring attenuation、trig feedback、density glow、singularity line、texture heightfield、bitmask font、packed control points。
- 风险提醒：短码不等于简单，非严格场不等于 SDF，许可和资源依赖需要单独审查。
