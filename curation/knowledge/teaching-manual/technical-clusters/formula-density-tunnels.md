# 技术簇：公式意象、密度积分与短码飞行隧道

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/03-performance-codegolf.md)

这个技术簇解决一类很容易被误读的 shader：画面像黑洞、菌丝、能量洞、废墟隧道或飞行短片，但源码里不一定有真实物体、物理体积或完整场景系统。它们常用 log-polar 坐标、三角函数扰动、非严格距离、密度接近度、`1/d` 亮度累积和 `tanh`/指数压缩，在极少代码里制造强烈主题感。

学习目标不是背短码，而是把“视觉公式”拆回可理解的层：坐标域、密度场、采样循环、亮度累积、tone map、时间线和预览边界。

## 学习问题

- 公式黑洞、能量洞、菌丝隧道这些效果到底靠几何、密度还是调色成立。
- 如何区分严格 SDF 表面 raymarch 和非 SDF 的接近度/亮度积分。
- 为什么 `1/s`、`1/d`、`exp()`、`tanh()` 这些压缩公式会让短码看起来“高级”。
- 飞行隧道里的路径函数、z 相关旋转、repeat cell 和时间线如何共同制造空间感。
- 哪些做法适合转写成可教学模板，哪些只适合固定镜头、固定时间和抽象主题。

## 快速判别表

| 类型 | 判断标准 | 先看什么 |
|---|---|---|
| 公式意象 | 无真实场景求交，直接由屏幕坐标和公式出颜色 | 坐标变换、半径/角度、最终颜色表达式 |
| 密度积分隧道 | 沿 ray 采样，但没有可靠命中表面、法线或材质 | density/step/light 是否共用同一个标量 |
| 短码发光体积 | 近表面或近密度处用 `1/d` 累积亮度 | 原始 HDR、tone map 前后对照 |
| 路径飞行隧道 | `P(z)` 或 z 相关变换同时驱动相机和场景 | 路径、局部坐标、repeat 单元 |
| PC4k 时间线隧道 | 有 scene table、bitmask、section、musicstream | 先翻译时间线，再看几何 |

## 最小案例

### #939 Mycorrhizae [294]

它是非 SDF 密度积分的好入口。代码沿 ray 采样，把 `sin(p.x+p.y)` 条纹随 z 旋转成隧道，再用多 octave cosine 扰动撕成菌丝。`s` 同时控制步长和亮度：越接近细丝走得越慢，`1/s` 越亮。

学习它时先把 `d/p/s/o/n` 还原成 `rayDistance/samplePosition/density/accumulatedLight/octave`。它没有稳定表面、法线或阴影，视觉来自接近度积分。

### #105 Singularity [381]

它是公式黑洞意象的最小案例。log-radius 进入旋转坐标后形成吸积盘螺旋，9 次正弦循环给波纹，指数调色把中心暗化、盘面高亮和外圈 rim 压到高对比画面。

它不是物理黑洞，也没有光线弯曲积分。学习重点是 log-polar 坐标、wave accumulation 和 `1-exp(-x)` 调色如何制造主题暗示。

## 标准案例

### #259 Clearly a bug

这是“可控意外”的标准案例。作者保留了一个错误矩阵变换，再用 `fract/abs` repeat、小圆柱/薄片距离、`1/d` 亮度累积和 `tanh` 压缩整理成发光隧道。

读法不是追问 bug 对不对，而是判断它是否被后续结构控制住：repeat 单元是否可读，亮度是否可压缩，构图是否稳定，参数是否可复现。

### #497 Dark Transit

这是极短低步数飞行隧道。它用路径函数或 z 相关扰动控制中心线，距离估计不严格，但通过底步、倒数亮度和雾化输出获得稳定穿行感。

它适合和 Mycorrhizae 对照：Mycorrhizae 偏密度细丝，Dark Transit 偏低步数通道；两者都不应按完整 SDF 场景读。

### #970 Phosphor 2

它是发光体积短码的标准样本。球壳距离提供主体约束，多层 sine 和通道置换提供撕裂扰动，颜色按距离反比沿 ray 累积，最后用 `tanh` 压成柔和高亮。

它适合训练“原始短码 -> 展开教学版”：把 for 语句尾部的颜色累加拆出来，分别显示球壳距离、湍流项、累积亮度和 tone map。

### #184 Then and Before - PC4k by Altair

这是 PC4k 时间线隧道/多场景 madtracing 的标准案例。它不是一张废墟城市图，而是 `SCENES` 和 `cb(n)` bitmask 驱动的短片结构。森林、城市、毁灭、水面和黑色核心共享同一个压缩 `map`。

学习它时先做 scene timeline 和 bitmask 表，再看 `map` 如何返回 distance/material/colorBias，最后拆 `QN/QD` 两段采样和 feedback 混合。

## 变体案例

### #497 Root Sanctum

Root Sanctum 是路径飞行隧道的有机版本。`P(z)` 同时控制相机和通道方向，`fractal` 生成洞壁，`root` 生成重复根须管线，march glow 和三平面纹理负责绿色圣所氛围。

它比短码隧道更接近可教学模板，因为 path camera、root/cave distance 和材质分层能拆开讲。

### #249 Accretion [312]

Accretion 和 Singularity 同属公式宇宙意象，但更偏吸积盘短码。它适合对比 log-polar 公式、角向扰动、亮环 mask 和曝光压缩在不同黑洞/星盘主题里的复用方式。

### #902 Microraymarcher

它是极限 micro raymarcher。它证明短码里变量可以同时承担输出色、ray state 和循环计数，但教学上必须先展开，否则初学者只会学到不可维护写法。

### #758 Energetic Flyby 或 #380 Mandelbox Sweeper

这类 live coding / 分形飞行隧道适合观察折叠分形、近表面 glow、固定相机路径和高对比后期如何组合成演出感。它们介于空间折叠和 demoscene 之间。

## 边界案例

### 严格 SDF 隧道

有些 tunnel shader 确实有清晰的圆柱、盒体、线段 SDF 和材质 ID。它们应归入 SDF 或大型场景组织，不要因为画面是隧道就放进密度短码。

### 真实体积云雾

体积云雾有密度、透射率、光照方向和散射近似。短码密度隧道通常只做接近度亮度累积，不应把 `1/s` glow 讲成物理散射。

### 物理黑洞

公式黑洞用坐标扭曲和调色制造视觉暗示。物理黑洞需要空间路径、光线弯曲、体积吸积盘或相对论近似，应放到宇宙/路径追踪的更高阶案例里。

### Demoscene 时间线

PC4k intro 的短码不是普通工程架构。时间线、bitmask、固定镜头和音乐节奏会强耦合，不能直接当可维护项目模板。

## 核心读法

### 1. 先判断有没有表面

问三个问题：

- 是否存在明确命中条件。
- 是否能稳定估计法线。
- 是否能输出材质 ID 或对象 ID。

如果答案是否，它更可能是密度/亮度积分，而不是 SDF 表面渲染。

### 2. 把短码变量还原成职责

常见变量映射：

| 短变量 | 常见职责 |
|---|---|
| `d/z/t` | ray distance、深度、时间 |
| `p/u/v` | sample position 或屏幕坐标 |
| `s` | density、step size、距离近似或相位 |
| `o/c/O` | accumulated color 或输出色 |
| `n/i` | octave、iteration、loop index |

还原后再看公式，学习效率会高很多。

### 3. 单独看坐标域

先输出这些中间量：

- center uv。
- radius / angle。
- log(radius)。
- z 相关旋转角。
- repeat cell coordinate。
- density scalar。

很多“黑洞/隧道/菌丝”本质是坐标域被组织好了。

### 4. 单 ray 看亮度累积

沿中心 ray 和边缘 ray 记录：

- step index。
- sample position。
- density 或 distance。
- step size。
- light contribution。
- accumulated HDR。
- tone mapped color。

这能解释亮核、雾洞和发光边缘来自哪里。

### 5. 再看 tone map

短码常见的 `tanh`、`1-exp(-x)`、有理式压缩不是末端小修饰，而是画面成立的关键。关闭 tone map 后，如果主体变成一团爆白，说明它本质依赖 HDR 累积和压缩。

## 常见误解

- 误解 1：有 ray loop 就是 SDF raymarch。没有可靠表面和法线时，应按密度积分读。
- 误解 2：黑洞主题就是物理模拟。多数短码黑洞只是 log-polar 视觉公式。
- 误解 3：bug 变换无法学习。可控意外可以学习，但要记录后续结构如何让它稳定。
- 误解 4：短码越短越高级。教学价值来自展开后的结构，不来自变量名有多短。
- 误解 5：tanh 只是调色。对这些案例，tone map 往往决定主体是否可读。

## 练习路线

### 练习 1：密度隧道展开

选择 Mycorrhizae，把短码改写成命名版。分别显示基础条纹、每个 cosine octave、density、step size、HDR 累积和最终 tone map。

### 练习 2：公式黑洞安全版

选择 Singularity，拆成 centerUV、log-polar、wave loop、disk mask、rim mask、color map。给中心半径、分母和曝光加下限，比较安全版和原短码的视觉差异。

### 练习 3：可控意外矩阵实验

选择 Clearly a bug，替换错误矩阵为正交旋转、剪切、非均匀缩放和完全随机矩阵。用同一曝光和时间点比较哪些还保持可读隧道。

### 练习 4：路径飞行模板

选择 Root Sanctum，先只保留 `P(z)` 和直管，再逐步加 root、cave、blend、texture、glow。最终写成一个原创“根系/电缆/菌丝/科幻管道”模板。

### 练习 5：PC4k 时间线抽帧

选择 Then and Before，翻译 `SCENES`，为 forest、city、destruction、water outro 和 black core 各抽 2-3 帧，并显示当前 bitmask 控制项。

## 前端展示建议

### 公式阶段 viewer

适合 Singularity、Accretion、Cosmic：

- center uv。
- radius / angle。
- log-polar grid。
- wave loop stepper。
- linear vs exponential color。
- physical/nonphysical contrast card。

### 密度积分 viewer

适合 Mycorrhizae、Phosphor 2、Nox：

- compressed loop / expanded pseudocode。
- density slice。
- octave toggles。
- single-ray accumulation graph。
- tone map before/after。
- non-SDF boundary badge。

### 路径飞行 viewer

适合 Root Sanctum、Dark Transit、Then and Before：

- path `P(z)` visualizer。
- current camera / look target。
- branch isolation tabs。
- distance/material/colorBias debug。
- multi-time preview strip。
- musicstream / visual dependency note。

## 推荐阅读顺序

1. #939 Mycorrhizae [294]，学习非 SDF 密度积分。
2. #105 Singularity [381]，学习 log-polar 公式黑洞。
3. #259 Clearly a bug，学习可控意外和 repeat glow。
4. #970 Phosphor 2，学习发光体积短码。
5. #497 Root Sanctum，学习路径飞行和 root/cave 分层。
6. #184 Then and Before，学习 PC4k 时间线、bitmask 和 madtracing。

## AI 检索与改写用途

当用户提出“做一个黑洞公式视觉”“做菌丝发光隧道”“把短码展开讲给我”“做一个根系飞行洞穴”“解释这个 shader 为什么不是 SDF”时，AI 应先命中本簇，并返回：

- 先判别：公式意象、密度积分、短码发光体积、路径飞行还是 PC4k 时间线。
- 代表案例：Mycorrhizae、Singularity、Clearly a bug、Phosphor 2、Root Sanctum、Then and Before。
- 可迁移模块：log-polar、z 旋转、repeat cell、density/step/light、`1/d` glow、`tanh`/指数 tone map、`P(z)` 路径。
- 风险提醒：非 SDF 没有可靠法线/材质，公式黑洞不是物理模拟，PC4k 时间线不能只看单帧。
