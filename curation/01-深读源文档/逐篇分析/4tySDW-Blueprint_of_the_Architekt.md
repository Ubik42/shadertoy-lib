# Blueprint of the Architekt

```yaml
id: 4tySDW
name: Blueprint of the Architekt
author: s23b
source_url: https://www.shadertoy.com/view/4tySDW
local_folder: assets/love-top-1000/000205-4tySDW-Blueprint_of_the_Architekt
render_sample: artifacts/render-samples/4tySDW-Blueprint_of_the_Architekt.png
deep_status: reviewed_visual_and_code
```

## 简介

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

## 视觉理解

截图像一张蓝色建筑/机械蓝图：背景有网格，中心是一个不断变化的白黄线稿结构，边缘有圆形/花形 KIFS 轮廓，也有类似房子、船、飞船、外壳轨道的图形暗示。它不像真实建筑图，而是把 raymarch 几何转成手绘线稿和剖面阴影的音乐可视化。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::音频频段到视觉参数的稳定映射
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f更新平滑频谱(像素坐标):
    频谱坐标 = 像素坐标 / 输出分辨率
    旧值 = f采样(BufferA上一帧, 频谱坐标)
    新值 = f采样(musicstream, 频谱坐标)
    跟随率 = 新值 > 旧值 ? 0.4 : 0.04
    [1] 输出 = f线性插值(旧值, 新值, 跟随率)

函数 f场景距离(世界点):
    物体距离 = f按时间权重组合房屋船飞船与环状结构(世界点)
    分形点 = 世界点; 尺度 = 1
    循环 4 次:
        分形点.xz = f十折扇区映射(分形点.xz)
        分形点 = f绝对值(分形点) - KIFS偏移
        分形点 = KIFS旋转 * 分形点
        尺度 *= 2
    分形距离 = f盒距离(分形点 * 尺度, 尺寸=尺度/17) / 尺度
    [2] 返回 f平滑并集(物体距离, 分形距离, 0.1)

函数 f追踪(射线起点, 射线方向):
    行进距离 = 0; 步数 = 0; 最近距离 = 100
    循环 最多80次:
        当前距离 = f场景距离(射线起点 + 射线方向 * 行进距离)
        最近距离 = f最小值(最近距离, 当前距离)
        行进距离 += 当前距离; 步数 += 1
        [3] 如果 当前距离 < 0.001 或 行进距离 > 5: 停止
    返回 (行进距离, 步数, 最近距离)

函数 f渲染图像(像素坐标):
    屏幕坐标 = f转为中心等比例坐标(像素坐标)
    时间权重 = f由290秒循环和63/167秒折返生成四组暂停波()
    平滑频谱 = BufferA当前帧
    KIFS旋转角 = -f采样(平滑频谱, (0.5,0.25)).x + sin(时间)*0.2 + 0.9
    KIFS偏移 = 0.07 + f采样(平滑频谱, (0.1,0.25)).x * 0.06
    [4] 相机旋转 = 鼠标按下 ? -鼠标坐标 : f自动旋转(时间)
    (距离, 步数, 最近距离) = f追踪(旋转后的起点, 旋转后的方向)
    命中点 = 起点 + 方向 * 距离
    法线 = f六次场景距离中心差分(命中点)
    AO = f沿法线采样4次场景距离(命中点)
    几何边 = f比较法线(命中点, 命中点-法线*0.0015)
    [5] 蓝图遮罩 = f合成步数量化AO斜线光照轮廓网格()
    输出 = fGamma校正(f混合蓝底与暖白线(蓝图遮罩))
```

### 逻辑梳理

1. Buffer A 的 `iChannel0` 是外部 musicstream，`iChannel1` 是 Buffer A 上一帧；每个频谱 texel独立做 attack/release 式反馈平滑，再把同一标量复制到 RGBA。
2. Image 只在 `(0.5,0.25)` 与 `(0.1,0.25)` 两点读取平滑结果，分别控制三轴共用的 KIFS 旋转角和偏移；这是单 bin 控制，不是频段平均。
3. `mainImage` 把像素转到中心化等比例屏幕空间，并把鼠标坐标做同样的宽高比修正；鼠标按下时直接控制场景旋转，否则使用时间自动旋转。
4. `pausingWave` 从折返后的时间生成 house、boat、spaceship、atmosphere 权重；`map` 先按权重并入可识别 SDF，再固定执行 4 层十折扇区、绝对值、平移与旋转。
5. `trace` 从旋转后的 `(0,0,-2)` 出发，最多走 80 步，在距离小于 `0.001` 或累计距离超过 `5` 时结束，同时保留步数和沿途最小距离。
6. 主追踪之后源码无命中分支，仍计算一次 6 点法线、一次偏移点 6 点法线和 4 个 AO 样本；最坏情况下是 80+6+6+4=96 次 `map`。
7. 最终不用物理材质直接出图，而把 march 步数、AO、漫反射/高光、法线差边缘、最近距离轮廓、双向斜线和 20/100 像素网格量化合成为蓝图线稿。

### 关键算法

**1. 非对称频谱反馈。** 这对应 [音频频段到视觉参数的稳定映射](../公共逻辑/音频频段到视觉参数的稳定映射.md) 的跨帧稳定化接口，但本例没有聚合频段、动态压缩或显式范围钳制，而是对每个原始 texel 使用 `mix(old,new,new>old?.4:.04)`。上升约 40% 跟随、下降约 4% 跟随，状态每帧推进一次；musicstream 缺失时会逐渐回落到输入纹理提供的基线。

**2. 可识别 SDF 与四层 KIFS 的平滑并集。** `map` 的输入输出都是世界空间点到场景的近似距离。房屋、船、飞船和环状结构使用 `min/max` 布尔组合；之后固定 4 次扇区折叠，每次尺度翻倍，最终盒距离除回累计尺度并以 `k=.1` 平滑并入。每次 `map` 都完整重算启用物体和四层折叠，成本会被 march、法线和 AO 成倍放大。

**3. 带诊断量的 sphere tracing。** 主循环对应 [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，但本例除累计距离外，还通过 `out` 参数返回步数与沿程最小 `d`。停止条件是 `d<EPS`、`total>RENDER_DIST` 或耗尽 80 步；源码没有返回独立命中标记，也没有把“超出 5”单独标成 miss，因此后续依然求法线，最终主要靠 `step(length(p),1)` 和 fog 抑制远处贡献。

**4. 相机与场景共旋转。** 光、射线和起点按同一 `rot` 旋转，相当于围绕原点观察固定几何；鼠标分支用已经中心化并乘 2 的坐标，自动分支则让方位角线性增长、俯仰角在开场约 10.5 秒内过渡后摆动。这一变换发生在追踪前，不会改变 `map` 的局部建模坐标。

**5. Raymarch 中间量直接转线稿。** 主法线需要 6 次 `map`，偏移法线再需 6 次，AO 固定 4 次；`outline` 来自追踪沿途最小距离，`edge` 来自相邻法线点积，`highlights` 把步数和 `sqrt(1-ao)` 分五档量化，另一组光照也分五档，再与屏幕空间斜线和网格取最大值。蓝图风因此依赖追踪内部状态，而不是最终颜色上的通用边缘滤镜。

### 难点效果怎样形成

- **结构层**：暂停波让四类小物体错时进入，四层 KIFS 始终提供高密度对称骨架；小物体负责可辨识轮廓，折叠盒负责机械花纹。
- **节奏层**：两个平滑频谱 texel只改 KIFS 的旋转和偏移，主体不会在静音时完全消失，但结构张力和转动节奏会减弱。
- **线稿层**：最近距离给外轮廓，法线差给折角，步数和 AO 给内部密度，两组斜线把量化明暗改造成剖面排线。
- **版式层**：深蓝径向底色、20/100 像素双尺度网格、暖白线和 gamma 共同建立工程图纸观感。
- 删掉 `strokes` 后，几何边和网格仍完整，但面内明暗会退化成块状分级；把 `outline` 设为 0 后外侧擦边射线不再形成白色轮廓；把 Buffer A 替换为常量纹理后，蓝图结构仍可渲染，但音频驱动的 KIFS 变化消失。

## 其他信息

### 可复用技巧

- 音频可先在 buffer 中做非对称平滑，上升快、下降慢，适合驱动几何参数。
- raymarch 过程中记录最小距离和步数，可以直接转化为 outline、轮廓和 hatch 明暗。
- SDF 小物体和 KIFS 分形混合，能做出“可识别物体被抽象结构吞并”的视觉。

### 局限

- 它是音乐可视化，静态截图只能看到某个时间点，无法完整体现音频驱动节奏。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 原学习拆解与展示建议

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：音频、鼠标、键盘与交互控制、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个音乐驱动的蓝图风 raymarch。它把房子、船、飞船和环状结构等 SDF 小物体混入 KIFS 分形，再用音频平滑数据控制分形旋转和偏移，最后用网格、边缘检测、斜线明暗和低色阶高光把 3D 结构转成工程蓝图式线稿。

学习要点：
- 这条是 musicstream 驱动的蓝图风 raymarch，静态截图只能说明线稿风格，不能覆盖核心节奏变化。
- Buffer A 把 FFT 做非对称平滑：新值上升时快速跟随，下降时慢速衰减，适合驱动几何而不抖。
- Image pass 用时间窗切换 house、boat、spaceship、atmosphere 等 SDF 小物体，再叠加 4 层 KIFS box 分形。
- `_kifsRot` 和 `_kifsOffset` 从平滑频谱读取，让音频改变分形旋转、偏移和结构张力。
- `trace` 记录步数与最近距离，最终转成网格、outline、edge、AO、specular 和斜向 hatch 的 blueprint 输出。

练习方向：
- 做一个 Buffer A 音频平滑小实验，用 synthetic FFT 比较上升快/下降慢与普通线性平滑的差异；先输出原始频谱、平滑频谱和衰减曲线，确认音频状态稳定。
- 用 2 到 3 个简单 SDF 物体加一个 KIFS 分形，观察“可识别主体被抽象结构包裹”的视觉关系；主体负责叙事，KIFS 负责复杂结构张力。
- 将 `_kifsRot`、`_kifsOffset` 等音频驱动参数单独显示或打印成曲线，理解频谱如何进入几何旋转、偏移和形态变化，而不只是控制亮度。
- 在 raymarch 中输出步数、最小距离和命中距离三张调试图，再转成线稿、轮廓、明暗 hatch；蓝图风输出依赖 trace 中间数据，不是单纯边缘滤镜。
- 分别渲染无音频、假音频和真实 musicstream 三版，记录 KIFS 参数和画面节奏差异；缺音频时仍能看到线稿，但核心节奏会退化。
- 把网格背景、蓝图色板、斜向 hatch、outline、edge、AO 和高光量化拆开成独立开关，理解风格化输出的构成。
- 做一个静态截图与短动画对照：截图验证蓝图线稿质量，动画验证音频驱动节奏。这个案例不能只凭单帧评价。
- 标清 musicstream 是核心输入；前端资源状态、音频平滑 Buffer 和 Image pass 几何都要一起检查，才算完整复现。
- 做音频缺失矩阵：无音频、合成低频脉冲、合成高频脉冲、真实 musicstream 四种输入下记录 `_kifsRot`、`_kifsOffset` 和最终图形变化。这样能客观说明缺音频时退化到什么程度。
- 输出 Buffer A 平滑曲线：原始 FFT、上升快平滑、下降慢衰减和上一帧残留同时显示。音频驱动几何前必须先理解平滑状态。
- 建立线稿贡献图：march steps、最小距离、normal/AO、outline、hatch、grid、specular 分开显示，再合成 blueprint。这个案例的风格不是屏幕后处理滤镜，而是 raymarch 中间量转线稿。
- 做可识别物体时间窗表：house、boat、spaceship、atmosphere 在哪些时间出现，和 KIFS 分形如何交叠。否则学习者只会看到抽象蓝图，不知道主体对象何时进入。
- 前端学习视图建议同时播放短动画、频谱曲线和 KIFS 参数曲线。音乐可视化核心是“声音如何进几何”，单张静帧只能作为线稿风格证明。

原前端展示补充：

- 增加 audio-smoothing buffer viewer。显示 musicstream 原始 FFT、Buffer A 上一帧、上升快/下降慢非对称平滑、`_kifsRot`、`_kifsOffset` 和合成/真实音频输入差异。
- 做 KIFS-object timeline。列出 house、boat、spaceship、atmosphere 时间窗，显示 SDF 小物体如何与 4 层 KIFS box 分形交叠。
- 建 raymarch-to-linework inspector。输出命中距离、步数、最小距离、AO、normal、edge、outline、hatch strokes、grid 和最终 blueprint 调色。
- 做 audio-missing matrix。比较无音频、合成低频脉冲、合成高频脉冲、真实 musicstream 四种输入下的分形旋转、偏移和线稿节奏。
- 前端展示建议：提供 FFT smoothing graph、KIFS parameter curves、object time-window scrubber、trace-to-outline layer switches、blueprint style controls、musicstream/fallback monitor、license-unknown badge 和“音频驱动蓝图风 raymarch 非静态分形图案”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括缺少音乐流、多 pass 反馈、music FFT 驱动 KIFS、fractal/postprocess 主题和预览能力缺口；需要确认音频缺口对几何的影响。
- Pass / 状态结构：Buffer A 是音频平滑 pass，读取 musicstream ch0 和上一帧 Buffer A；新 FFT 上升时快混合、下降时慢衰减，输出稳定频谱。Image pass 用 `_house/_boat/_spaceship/_atmosphere` 时间窗控制可识别 SDF 小物体，再叠加 4 层 KIFS box 分形；`_kifsRot` 和 `_kifsOffset` 从平滑后的 `iChannel0` 读取。`trace` 同时记录步数和最近距离，用于 outline、edge、AO、grid、hatch strokes 和 blueprint 调色。
- 资源判断：没有模型或贴图资源；外部 musicstream 是核心视觉输入，缺失时 KIFS 的旋转/偏移和节奏会退化，不能只靠静态截图判断音乐可视化效果。
- 预览边界：静帧能验证蓝图风和 SDF/KIFS 结构，但不能验证真实音频节奏；需要 synthetic/真实 FFT 对照。
- 调试建议：导出无音频、synthetic FFT 和真实音频三组 KIFS 变化；知识库拆“asymmetric FFT smoothing buffer”“audio-driven KIFS architecture sketch”“raymarch distance-to-outline blueprint rendering”三个条目。

### 质量审计记录

审计结论：这篇应归入 audio-smoothed KIFS blueprint visualization / raymarch-to-linework rendering / musicstream-dependent shader。它不是静态分形图案，而是用平滑 FFT 控制 KIFS 参数，并把 raymarch 结果转成蓝图线稿的音乐可视化。

教学手册中建议按“音频状态、几何状态、线稿输出”拆解：Buffer A 读取 musicstream 与上一帧 Buffer A，新频谱上升时用 `.4` 快速跟随、下降时用 `.04` 慢速衰减，生成稳定频谱纹理；Image pass 用 `_house/_boat/_spaceship/_atmosphere` 的时间窗切换可识别 SDF 小物体，再叠加 4 层 KIFS box 分形，`_kifsRot` 与 `_kifsOffset` 从平滑后的音频纹理读取；`trace` 同时记录步数和最近距离，最终用网格背景、edge、outline、AO、march steps、specular 和斜向 hatch strokes 合成 blueprint 风格。

质量边界：源码未见明确许可证，musicstream 是核心输入。缺失音频时仍能看到蓝图图形，但 KIFS 的节奏、旋转和偏移会退化；前端和学习书中应标成“音频驱动核心案例”，并与普通 KIFS 分形、静态蓝图后处理区分。
