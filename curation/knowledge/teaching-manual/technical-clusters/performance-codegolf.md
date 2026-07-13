# 技术簇：性能、压缩表达、Code Golf 与 Demoscene 技巧

[返回技术簇规范](README.md) | [返回教学手册目录](../README.md) | [对应章节](../06-composition/03-performance-codegolf.md)

这个技术簇的核心不是鼓励写难读代码，而是训练两种能力：读懂作者为了体积、帧率和演出节奏做了哪些取舍；把压缩表达重新展开成可以学习、可以改写、可以迁移的结构。短代码 shader 往往把几何、步进、发光、调色和后期塞进同一个循环。直接照抄没有意义，正确读法是先解压，再归类，再做可控实验。

## 学习问题

- 怎样区分“性能优化”“代码体积压缩”“视觉公式密度”和“演出时间轴”。
- 4K intro / demoscene shader 如何用少量函数复用多个段落、相机、场景和后期。
- 200 到 1000 字符的 code-golf shader 应该怎样展开成可读版。
- 哪些近似可以迁移到工程，哪些只是固定镜头和固定时间线下的视觉技巧。

先用这张表判断案例类型：

| 类型 | 判断标准 | 读法 |
|---|---|---|
| 4K intro 时间轴 | 有 part、beat、section、scene table、logo、intro/outro | 先画时间线，再读几何。 |
| 短码体积/能量场 | 一个循环里同时做坐标扰动、步长、亮度累积和 tone map | 先展开变量含义，再看亮度从哪里爆发。 |
| 可执行图形编码 | 用少量 primitive、数组、阴影或采样编码复杂目标 | 找“数据在哪里”，例如 primitive 参数、bitmask、调色板。 |
| 固定镜头高性价比渲染 | 固定相机、固定题材、固定材质，大量近似被画面遮住 | 比较高质量版和快版，记录近似成立条件。 |
| live coding / code golf | 变量复用强、宏多、控制流压缩、注释少 | 写双栏：原始短码和展开教学版。 |

## 最小案例

### #970 Phosphor 2

这是短代码发光体积的最小入门。它把 ray position、动态轴变换、sine 湍流、球壳距离、距离反比累积和 `tanh` tone map 压到一个主循环里。读它时不要寻找传统 `map/shade` 架构，而是把循环拆成七段：初始化、射线、空间变形、湍流、步长、颜色累积、动态范围压缩。

### #1000 Nox

这是短代码月夜云洞的入门。圆柱式基础距离给构图，多尺度 sine 扰动给云纹，`1./s` 沿 ray 累积亮度，`tanh` 压缩输出。它适合和 #970 对照：两者都靠距离反比累积和 tone map 成立，但 #970 是金色能量壳，#1000 是灰白雾洞。

### #531 Rocaille 或 #622 Plasma

这类 200 字符级样本适合训练“少量三角函数反馈如何生成抽象流体/能量纹理”。它们的价值在公式压缩和调色相位，不在可维护结构。

## 标准案例

### #645 [4k] Fantasy Escape

它是 Pico-8 风格 4K intro 时间轴案例。`Letters[]` 和 `String6()` 把 3x5 字体压成整数 bit mask，`Pal[16]` 固定复古调色板，`beatid/mesureid` 驱动文本、glitch、wave、palette quantization 和 KIFS/SDF 盒子场景。

正确读法是先做 storyboard：开场命令行、Pico-8 调色、几何中段、glitch/wave、outro。metadata 有 musicstream，但源码用 `iTime` 推进，不能把它误判为 FFT 音频响应案例。

### #557 MountainBytes

它是 4KiB intro 风格的多 pass 高度场飞行案例。Buffer A/B 缓存不同尺度的 fBM，Image pass 按 part/beat 渲染山脉、高速飞行、霓虹网格、天空、行星、城市和内发光山体。它说明性能优化经常不是“少算一切”，而是把昂贵信号预缓存到合适的 pass，让主 pass 留预算给场景合成和时间线。

读它时要把高分辨率 fBM 和低分辨率 fBM 分开。前者服务山体细节和法线，后者服务雪线、内发光和大尺度透射。

### #184 Then and Before

这是 PC4k 多场景时间线的标准案例。`SCENES` 和 `cb(n)` 是导演表，森林、城市、毁灭、水面和黑色核心不是独立工程，而是同一个压缩 `map` 函数在不同 bitmask 下的不同皮肤。`map` 返回距离、发光/材质和颜色偏移，不是纯 SDF。

学习重点是“时间线压缩”和“函数复用”。先翻译 `SCENES`，再锁定分支看 forest、city、destruction、water outro 和 black core。单帧很容易落在暗场或过渡段，前端必须按时间段抽帧。

## 变体案例

### #869 [4k] The vanishing of Ashlar

这是路径追踪/解析几何 intro。Buffer A 用多 bounce path tracing 和少量 `box/frontocta/octaedge/insidedist` 组合 Ashlar 空间；Image pass 做 bloom、调色和淡入淡出。固定镜头、固定段落和固定几何让路径追踪代码可以压缩到 4K intro 审美里。

它适合学习“高成本渲染也可以在固定演出里压缩”。读法是先看 Buffer A 原始结果，再叠 Image bloom/fade，最后看音乐时间线。

### #399 Sync Cord

这是音乐同步的 buffered raytracing intro。Common 放固定 BPM 和随机工具，Buffer A 做 box/cyl/plane 解析求交、DOF、多 sample 和反射，Image 做 25 tap 扩散。metadata 有 musicstream，但 GLSL 主要靠 `StartOffset` 和 170 BPM 对齐，而不是采样 FFT。

它适合学习“时间同步”和“解析 primitive 最近命中”这两件事。读者应区分固定 BPM 同步、musicstream 在线观演体验和真正音频纹理采样。

### #721 Primitive Portrait

这是 executable graphics 的几何投影肖像。人像不是贴图，也不是灰度后处理，而是硬编码的多面体 primitive 数组在墙面上投下阴影，再通过 feedback buffer 渐进收敛。这里的“数据”是 primitive 的位置、旋转、大小和采样权重。

它适合学习“目标图像转译成几何参数”。迁移时不要期待替换一张图片就生成新肖像，而是学习如何用少量 primitive 和阴影表达目标。

### #746 One Way Trip

这是单 pass 分形旅程 intro。`de` 结合 path、Mandelbox/Amazing Surface folding 和缩放生成隧道空间，`campath` 与 `logo` 组织镜头和片头片尾。它说明 code-size 场景常常把距离估计、相机路径和演出段落紧耦合。

读法是把 `de` 拆成路径偏移、folding、缩放、最终距离，再锁定 `campath` 到几个关键时间点。

### #32 Zippy Zaps

这是 code-golf 能量场。电弧不是显式曲线，而是迭代坐标变形中分母接近零的亮度尖峰。累积颜色又参与下一轮坐标扰动，形成内部 feedback-like 观感。它适合训练“奇异亮度场”的阅读方法。

## 边界案例

### 高赞基础教程不一定属于短代码

#2 Raymarching - Primitives 可能带有 optimization-code-golf topic，但主价值是 SDF 基元图鉴。它应归入 SDF 章节，短代码标签只作为辅助。

### 有 musicstream 不等于音频响应

Fantasy Escape、Sync Cord、One Way Trip、Ashlar 这类 intro 可能带 musicstream metadata。要检查源码是否采样音频纹理。如果只是固定 BPM、`iTime` 或在线同步，它们应归入 demoscene 时间轴，不是 FFT 可视化。

### 短不等于快，快不等于可维护

一些 code-golf shader 用不严格距离、位置依赖循环、变量复用和高动态范围爆亮获得视觉冲击。它们适合学习视觉公式，但不适合直接作为工程模板。

### Demoscene 不是普通大型场景

4K intro 的目标是固定时间、固定音乐、固定镜头、固定视觉冲击。很多架构为了体积和演出做了强耦合，不能按普通可维护项目标准照搬。

## 核心读法

### 1. 先解压代码

把短码转写成这几段：

- 坐标初始化。
- 相机或射线。
- 空间变形。
- 距离/密度/亮度场。
- march 或累积循环。
- 调色。
- tone map / bloom / fade。

前端或文档中应保留原版和展开版双栏。学习价值来自理解压缩结构，而不是崇拜短变量。

### 2. 先读时间线

4K intro 的第一入口是时间线：

- `part`、`beat`、`section`、`SCENES`、`seq_code`。
- intro、main、break、destruction、outro。
- logo reveal、fade、letterbox、glitch。
- 固定 BPM、musicstream、`StartOffset`。

读完时间线再读几何，否则会把一个时间段里的分支误解为全局逻辑。

### 3. 找“数据在哪里”

压缩 shader 的数据可能不在图片或模型里，而在：

- primitive 参数数组，例：#721 Primitive Portrait。
- bitmask 场景表，例：#184 Then and Before。
- 3x5 字体整数，例：#645 Fantasy Escape。
- 16 色调色板，例：#645 Fantasy Escape。
- 固定 BPM 与 section 表，例：#399 Sync Cord。
- 多频 fBM buffer，例：#557 MountainBytes。

### 4. 区分近似的成立条件

短代码常用近似：

- `1./distance` 亮度累积。
- `tanh` 压缩高光。
- 不严格 SDF 但低步数可看。
- 三角函数反馈替代噪声。
- 低样本 path tracing 加时间反馈。
- 固定镜头遮住几何简化。
- 同一变量同时做步长、亮度和颜色相位。

每个近似都要记录边界：是否稳定、是否可控、是否只适合抽象效果。

### 5. 比较快版和高质量版

不要只问“这个短码怎么写”，要问：

- 如果增加变量名，可读性提升多少。
- 如果增加采样数，噪声下降多少。
- 如果换成严格 SDF，形体是否更稳定。
- 如果拿掉 bloom/tone map，主体是否仍成立。
- 如果固定时间点，单帧是否误导。

## 常见误解

- 误解 1：短代码越短越值得学。真正值得学的是压缩背后的视觉结构。
- 误解 2：code golf 可以直接工程复用。多数需要先重命名、拆循环、加调试输出和参数边界。
- 误解 3：Demoscene shader 是普通场景工程。它更像固定音乐和镜头下的短片。
- 误解 4：有音乐输入就是音频可视化。必须核对源码是否采样 waveform/FFT。
- 误解 5：单张截图能代表 intro。很多 intro 必须按时间线抽帧。
- 误解 6：不严格距离就是错误。对抽象能量场和短码体积，不严格距离可能是风格来源，但要写清边界。

## 练习路线

### 练习 1：短码展开

选择 #970 Phosphor 2、#1000 Nox 或 #32 Zippy Zaps，把原始短码转写成可读变量。要求保留原版输出，逐项输出步长、亮度、颜色和 tone map。

### 练习 2：时间线 storyboard

选择 #645 Fantasy Escape、#184 Then and Before 或 #399 Sync Cord，按 5 到 8 个时间点抽帧。为每一帧标注 section、相机、场景分支、后期、音乐同步状态。

### 练习 3：近似替换

在 #970 或 #1000 的展开版里替换 tone map：`tanh`、clamp、Reinhard、ACES。记录高光、背景、颜色和可控性的变化。

### 练习 4：降低采样

在 #399 Sync Cord 或 #869 Ashlar 中比较 1、8、40 sample 或不同 bounce 数。记录噪声、DOF、反射和耗时。

### 练习 5：从 bitmask 到可读状态机

把 #184 Then and Before 的 `SCENES` 和 `cb(n)` 翻译成 JSON 式分镜表，再按分支输出 distance、material、colorBias 调试图。

### 练习 6：用几何编码一个符号

借鉴 #721 Primitive Portrait，用 5 到 10 个 primitive 在墙面上投出一个字母或图标阴影。目标是理解“图像数据可以被几何参数替代”。

## 前端展示建议

### 短码双栏

为 code-golf 案例提供：

- 原始压缩源码。
- 展开版伪代码。
- 变量职责表。
- 每个循环贡献图。
- tone map 对比。

### Demoscene 时间线

为 4K intro 案例提供：

- fixed-time screenshot strip。
- section / beat / scene table。
- musicstream 状态与源码采样判断。
- logo、main、break、outro 分段。
- Buffer 原始图和 Image 后期图切换。

### 性能/预算面板

可展示：

- pass 分工。
- sample count。
- march steps。
- bounce count。
- buffer feedback 状态。
- 低质量/高质量对照。

### 技术簇匹配关键词

前端匹配应覆盖：

- `composition.performance-codegolf`
- 性能、短代码、压缩表达、Code Golf、Demoscene、4K intro、PC4k、executable graphics、live coding。
- `loop budget`、`cheap approximation`、`macro`、`minified`、`golfed`、`timeline`、`beat`、`section`、`scene table`、`bitmask`。
- `tanh tone map`、`distance reciprocal`、`singularity`、`BPM`、`StartOffset`、`sample count`。

## 推荐阅读顺序

1. #970 Phosphor 2，学习短码发光体积的展开方法。
2. #1000 Nox，对照短码云雾和中心光晕。
3. #32 Zippy Zaps，学习奇异亮线和迭代坐标变形。
4. #645 Fantasy Escape，学习字体、调色板和 intro 时间轴。
5. #557 MountainBytes，学习 fBM buffer 缓存与 4KiB 山脉飞行。
6. #399 Sync Cord，学习固定 BPM、解析求交和多 sample DOF。
7. #184 Then and Before，学习 bitmask 多场景复用和 madtracing。
8. #721 Primitive Portrait，学习 executable graphics 中的几何编码。
9. #869 Ashlar，学习路径追踪 intro 的 pass 分工和演出后期。
10. #746 One Way Trip，学习单 pass 分形旅程和 logo/timeline。

## AI 检索与改写用途

当用户提出“帮我做一个短码风格能量球”“复刻 4K intro 时间轴”“把 shader 优化到更快”“解释这个 300 字符 shader”时，AI 应先命中本簇，并返回：

- 先解压原理：坐标、步进、亮度、调色、tone map。
- 代表案例：#970、#1000、#645、#557、#184、#399、#721。
- 可迁移近似：fBM 缓存、固定时间线、倒数亮度、tanh、bitmask 状态表。
- 风险提醒：musicstream 不等于音频采样，短码不等于稳定工程实现，intro 必须按时间点看。
