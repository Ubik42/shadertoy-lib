# Rhodium Fractalscape

```yaml
id: ltKGzc
name: Rhodium Fractalscape
author: Virgill
source_url: https://www.shadertoy.com/view/ltKGzc
local_folder: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape
thumbnail: assets/love-top-1000/000143-ltKGzc-Rhodium_Fractalscape/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kifs_fractalscape
```

## 简介

Rhodium Fractalscape 是一个 4k intro 移植的 KIFS 水晶分形场景。Buffer A 用 `kifs` 折叠和 `map` 构造晶体距离场，`castRayx`、`refr`、体积雾和色散折射生成蓝紫色晶体空间；Image pass 再用 80 次旋转采样做 DOF 和开合遮罩。metadata 带 musicstream，但本地 GLSL 没有采样该通道，画面核心不依赖音频。

## 视觉理解

这是一个 4k intro 移植的 KIFS 水晶分形场景，视觉重点是蓝色晶体、彩色折射、体积雾和强景深。学习上应归入“KIFS 分形水晶 / sphere tracing / 色散折射 / DOF 后处理”，不是音频响应或普通抽象纹理。

原始标签包括：demoscene, dof, spheretracing, kifs, colorsplit, crystal。

原始描述线索：Fractalscape effect from Rhodium 4k Intro 4kb executable: http://www.pouet.net/prod.php?which=68239 https://www.youtube.com/watch?v=YK7fbtQw3ZU

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f反号分形场(世界点):
    周期点 = f绝对值(f小数部分(0.2 * 世界点) * 2 - 1)
    尺度补偿 = 1 / 5；最近盒距 = 极大值
    循环 5 次:
        [1] 周期点 = f旋转折叠排序并仿射放大(周期点, 5, (1, 0.75, 0.5))
        最近盒距 = f最小值(最近盒距, f最大分量(周期点) * 尺度补偿)
        尺度补偿 /= 5；第 2 次迭代可置位 晶体分支
    场值 = -0.05 - (最近盒距 - 0.29)
    如果 晶体分支 == 0: 场值 += 0.002 * f三维值噪声(70 * 世界点)
    返回 场值
函数 f缓冲区A(像素坐标):
    (相机位置, 射线方向, 抖动量) = f构造旋转相机(像素坐标, 时间)
    表面光 = (0, 0, 0)
    [2] 命中数据 = f光线步进命中(相机位置, 射线方向, f反号分形场, 120, 0.0001, 12; 起点内外符号)
    命中点 = 相机位置 + 命中数据.距离 * 射线方向；法线 = f前向差分法线(命中点)
    如果 命中数据.距离 < 12: 表面光 = f漫反射高光软阴影(命中点, 法线, 最多22步)
    如果 晶体分支 == 1:
        [3] 表面光.rgb += f三通道内折射(折射率=(0.91, 0.90, 0.89), 每通道最多50步)
    透射率 = 1
    循环 128 个索引:
        如果 索引 < f整数(命中数据.距离 + 110): 继续
        [4] 密度 = f由分形场与噪声计算密度(相机位置, 晶体分支)
        透射率 *= 1 - 密度 / 128 * 100
        如果 透射率 <= 0: 结束循环
        相机位置 += 0.078 * 射线方向
    雾色 = (1/16, 0.25, 1) * f指数(4 * (0.5 - f钳制(透射率, 0, 1.5)) - 0.8)
    景深半径 = f绝对值(0.67 - f钳制(1 - 0.09 * 命中数据.距离, 0, 1)) * 2 + 4 * 抖动量
    输出 (1.3 * (雾色 + 0.8 * 表面光), 景深半径)
函数 f图像输出(像素坐标):
    缓冲坐标, 开合遮罩 = f条带开合变换(像素坐标 / 分辨率, 时间)
    [5] 景深半径 = f采样缓冲区A(缓冲坐标).a
    散景颜色 = f黄金角旋转采样(缓冲区A, 缓冲坐标, 景深半径, 80次)
    输出 (散景颜色, 1) * 开合遮罩
```

### 逻辑梳理

1. Buffer A 从像素坐标生成世界空间相机射线；相机沿时间前后摆动，并依次旋转射线的 `xy`、`xz` 平面。
2. `kifs` 先把世界点周期化，再做 5 轮旋转、绝对值镜像、分量排序和 5 倍仿射放大，得到高密度晶体场；第 2 轮还会通过全局 `meep` 记录当前像素是否进入折射分支。
3. `castRayx` 根据相机起点在场内还是场外固定步长符号，最多推进 120 次，达到 `0.0001` 精度或超过 12 个世界单位就停止；命中后才形成直接光、软阴影与可选色散折射。
4. 随后的 128 项循环大部分索引直接跳过，只有索引不小于 `int(t+110)` 的尾段真正查询场和噪声；在 `0<=t<12` 时最多是 18 到 6 个有效体积样本，并可在透射率耗尽时提前结束。
5. Buffer A 把雾光与表面光写入 RGB，把由射线深度和镜头抖动算出的散焦尺度写入 alpha；它不读取任何纹理或上一帧。
6. Image 只读取当前帧 Buffer A：先用条带逻辑改写 UV，再读 1 次 alpha，并围绕该 UV 做 80 次黄金角邻域采样，最后乘开合遮罩。metadata 的 `iChannel1` 音乐流没有被源码读取。

### 关键算法

**1. 五轮 KIFS 折叠与尺度补偿。** 源码 `kifs(.4*p)` 先执行 `abs(fract(p*.5)*2.-1.)`，合起来使世界空间每 5 个单位重复。每轮固定旋转 `xy/yz`，把坐标取绝对值并按大小交换，再执行 `p = p*5 + offs*(1-5)`；候选距离是 `max(p.x,p.y,p.z)*amp`，而 `amp` 每轮除以 5，用来把放大后的盒距近似换回输入尺度。它是经验型分形距离估计，不是严格 SDF；增加轮数会增加细碎晶体层级，也会线性增加每次 `map` 的成本。第 2 轮写全局 `meep`，因此法线、阴影或折射的额外 `map` 查询也可能改变后续分支，这是本例相对纯返回值场函数最重要的执行顺序风险。

**2. 带内外符号的场步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离控制步长骨架，但 `castRayx` 先以 `map(ro)<0` 固定 `function_sign`，随后使用 `h=function_sign*map(...)`，以便从场内或场外都向边界推进。循环最多 120 步，在循环顶部以 `abs(h)<0.0001` 或 `t>12` 停止；它没有公共骨架中的保守步长系数，配合反号、噪声扰动和非严格 KIFS 场存在跨越薄层的可能。命中法线用 1 次中心值加 3 次正向偏移，共 4 次 `map`，不是中心差分的 6 次查询。

**3. 三通道内折射是三条独立路径。** `refr` 分别以 `0.91/0.90/0.89` 调用一次 `refract`，每个通道从 `t2=2` 开始做最多 50 次 `t2 -= map(...)`，当 `abs(h)>3` 才停止，之后再以 4 次场查询计算出口法线。因此最坏是 3 组 `(50+4)` 次 `map`，并非一次折射后调 RGB。最后一次蓝通道调用留下的 `t2`、`nor2` 还会被内层衰减和体积密度分支继续使用；去掉折射率差只保留一个共同方向，会保留透明晶体明暗，但彩色边缘消失且成本显著下降。

**4. 尾段透射率积分。** 体积层使用乘法更新 `T *= 1-density/128*100`，正密度来自 `intensity - map(...) * noise(...)`，所以它近似离散吸收，而不是带散射相函数的物理体积渲染。`continue` 发生在位置更新之前，故前 `int(t+110)` 项既不采样也不前进；有效样本数至多为 `128-int(t+110)`，常见命中区间内为 18 到 6 次，并在 `T<=0` 时提前停止。最终蓝紫雾色由 `exp(4*(0.5-T)-0.8)` 非线性放大，主要作用是把碎裂几何组织成连续发光空间。

**5. alpha 驱动的 81 次 Buffer 读取。** Image 先执行 `texture(iChannel0,uv).w` 取得散焦尺度，再由 `dof` 固定循环 80 次采 RGB，总计 81 次 Buffer A 纹理读取。`dof` 的形参 `rad` 先写进 `angle=(0,rad)`，随后标量 `rad` 被重置为 1；所以 alpha 控制的是整个黄金角采样螺旋的幅度，不是循环中的径向递推变量。Buffer 通道设置为线性过滤和 clamp，条带改写后越界的 UV 会钳到边缘，这也会强化开合时的拖拽边带。

### 难点效果怎样形成

水晶空间由四层共同形成：周期 KIFS 提供大块折叠骨架，`meep` 分支为部分结构加入 RGB 分离的内折射，短尾段体积积分把空隙染成蓝紫发光雾，Image 再用深度 alpha 做大半径散景和条带开合。KIFS 只是非严格距离估计；发亮的“雾”也只是沿相机射线累积的标量吸收，没有真实光源散射或屏幕空间 Bloom。

稳定性主要来自固定 5 轮折叠、`0.0001` 命中阈值、12 单位远裁剪，以及远处越来越大的 alpha 模糊；但全局 `meep` 会被同一像素内后续场查询置位，细噪声也只在它仍为 0 时加入，结果依赖调用顺序。删掉 `refr` 三次调用后，KIFS 轮廓、直接光、雾和景深仍在，晶体彩边与内部出口高光消失；再把 Buffer A alpha 固定为 0，几何和雾色仍在，但 80 tap 不再形成明显景深层次。若只删体积循环，硬质晶体与色散仍可见，空间缝隙会变黑，4k intro 的统一蓝紫纵深明显退化。

## 其他信息

### 可复用技巧

- `kifs()` 折叠函数可以作为高密度晶体空间的紧凑距离场入口。
- 把主渲染 pass 的 alpha 写成 DOF 半径，后处理 pass 就能按景深强度采样。
- `refr()` 用三通道略不同折射制造色散，比完整光谱追踪便宜很多。
- 体积雾和 DOF 一起用，能隐藏短代码分形的局部粗糙并强化镜头感。
- metadata 中的 musicstream 不参与视觉，复用时应把它从渲染依赖中剥离。

### 局限

- 这条记录已完成源码主路径复核，仍需要补多时间点截图来覆盖 4k intro 的节奏变化。
- 如果后续用于 shader 生成参考，应优先复用 `kifs()`、`refr()` 和 Image pass 的 `dof()`，不要把 SoundCloud 输入当作渲染依赖。
- 预览支持： musicstream 缺失只影响原页面配乐，不阻断静态画面学习。

### 当前代码阅读

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：266
- GLSL 字节数：6916
- 主要函数名：`calcNormal`, `castRayx`, `dof`, `kifs`, `mainImage`, `map`, `noise`, `pR`, `refr`, `softshadow`

- bufferReads: 0
- textureSamples: 1
- loops: 6
- noiseMentions: 5
- raymarchMentions: 0
- sdfMentions: 11
- lightingMentions: 4
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:musicstream https://soundcloud.com/virgill/4klang-rhodium | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Rhodium Fractalscape 是一个 4k intro 移植的 KIFS 水晶分形场景。Buffer A 用 `kifs` 折叠和 `map` 构造晶体距离场，`castRayx`、`refr`、体积雾和色散折射生成蓝紫色晶体空间；Image pass 再用 80 次旋转采样做 DOF 和开合遮罩。metadata 带 musicstream，但本地 GLSL 没有采样该通道，画面核心不依赖音频。

学习要点：
- Buffer A 的 `kifs()` 和 `map()` 构成水晶距离场核心，先读折叠与命中分支，再读材质会清楚很多。
- `castRayx()` 处理内外 sphere tracing，`refr()` 以 RGB 三通道略不同折射制造色散，是蓝紫水晶感的主要来源。
- 体积雾和折射不是装饰层，它们用来遮盖短代码分形局部粗糙，并把晶体空间统一成 4k intro 镜头。
- Buffer A 把 DOF 半径写进 alpha，Image pass 再做 80 次旋转采样和开合遮罩，形成“主渲染 + 镜头后期”的分工。
- musicstream 只出现在 metadata，主视觉链路不采样音频；学习时应关注 KIFS、色散、雾和 DOF，而不是把它误标为音频响应。

练习方向：
- 单独输出 KIFS 距离、命中法线和材质/分支 id，先确认水晶几何是否稳定。折叠分形如果距离估计不稳，后面的折射、雾和 DOF 会把问题遮住，调试时应先看裸距离场。
- 逐步拆 `kifs()`：从一次 `abs`/折叠开始，加到多次空间折叠和尺度变化，观察水晶密度如何增长。这个练习能帮助理解 KIFS 不是普通噪声，而是通过反复折叠空间制造高密度结构。
- 关闭 `refr()` 的 RGB 色散，只保留单通道折射，再恢复三通道比较彩边贡献。三通道略不同折射能快速制造水晶彩边，但也会带来强烈风格化痕迹，需要明确它是便宜色散近似。
- 调低/调高体积雾密度，观察雾如何隐藏局部粗糙并强化空间层次。KIFS 场景常靠雾把局部复杂度统一成镜头空间，雾太低会暴露碎面，太高会吞掉晶体结构。
- 把 Buffer A alpha 显示为灰度 DOF 半径，再查看 Image pass 80 tap 旋转采样后期效果。这个练习要把“主渲染结果”和“景深镜头层”拆开看，理解 4k intro 质感很大一部分来自后期组织。
- 移除开合遮罩和音乐相关 metadata，只保留纯几何材质版本，得到可复用的 crystal fractalscape 核心。然后再把遮罩、DOF 和节奏化镜头作为可选展示层加回去。
- 增加 KIFS 参数安全区。扫描折叠次数、缩放、偏移和命中阈值，记录晶体密度、步进稳定性、碎面和空洞的变化，形成分形水晶调参表。
- 做后期贡献消融。Buffer A 原图、单通道折射、RGB 色散、雾、DOF、开合遮罩逐层截图，确认 4k intro 观感是几何和镜头层共同构成。
- 做音频依赖澄清。保留 metadata 中的 musicstream 记录，但在练习中明确主视觉不采样音频；如果要做音频响应，应额外把 beat/FFT 接到 DOF 或开合遮罩。

### 学习拆解与前端展示补充

- 这篇应作为 KIFS 分形水晶与 4k intro 镜头层级案例。前端要把 Buffer A 原图、KIFS 距离/法线/分支、RGB 色散、体积雾、DOF alpha、Image pass 散景和开合遮罩逐层拆开。
- `kifs()` 需要单独做折叠演示：一次折叠、多次折叠、缩放/偏移、命中阈值和最终晶体密度。用户必须先看到高密度结构来自空间折叠，而不是普通噪声纹理。
- 色散折射和雾要做消融对照：单通道折射、RGB 三通道折射、低雾、高雾、无 DOF、强 DOF。这样能说明 4k intro 质感由分形几何和镜头后期共同生成。
- 音频依赖应在前端资源面板中标为非核心：metadata 有 musicstream，但主视觉链路不采样音频。若要做音乐响应，应作为额外改造，把 beat 接到 DOF、遮罩或镜头参数。
- 前端展示建议：做成“KIFS 水晶 intro 拆解台”，包含折叠步骤、距离/法线/分支 id、色散开关、雾密度、DOF alpha、80 tap 后期、开合遮罩、musicstream 非核心标注和参数安全区扫描。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个 4k intro 风格的 KIFS crystal/fractalscape。核心视觉不依赖外部模型，主要由 Buffer A 里的 `kifs()`、`map()`、`castRayx()`、`calcNormal()`、`softshadow()` 和 `refr()` 生成，Image pass 再做 DOF 和开合式遮罩。
- Pass 分工：Buffer A 负责分形距离场、内外 sphere tracing、软阴影、彩色折射和体积雾强度，并把景深半径写进 alpha；Image pass 用 Dave Hoskins 风格的 80 次旋转采样 `dof()` 读取 Buffer A，叠加节奏化开合遮罩。
- 预览缺口：metadata 里有 SoundCloud `musicstream` 输入，因此进入 资源缺口 队列；但本地源码中 Image/Buffer A 的主路径没有实际采样 `iChannel1`，缺音乐更像演示同步缺口，不是几何/材质渲染的硬依赖。
- 可复用价值：适合作为“少 pass 分形 + chromatic refraction + DOF 后处理”的紧凑参考。AI 复用时可先保留 KIFS 折叠和三通道折射，再把 DOF、开场遮罩、音乐同步做成可选后处理层。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应归为 KIFS 分形水晶/4k intro 镜头案例，而不是音频响应案例。缩略图显示蓝色晶体、强景深和折射光斑，教学价值集中在紧凑代码如何制造高密度晶体空间。
- 技术定位：Buffer A 用 `kifs()` 迭代折叠和 `map()` 形成晶体距离场，`castRayx()` 做内外 sphere tracing，`refr()` 以三通道折射制造色散，体积循环叠加蓝紫色雾；Image pass 从 Buffer A 取 alpha 作为 DOF 半径，用 80 次旋转采样做散景并加开合遮罩。
- 运行依赖判断：Image 只采样 `iChannel0` 的 Buffer A 结果，Buffer A 不采样外部资源；musicstream 只存在于 metadata，没有模型资源。
- 学习拆解建议：先单独输出 KIFS 距离、命中法线和 `meep` 分支，再比较三通道折射开关、体积雾密度、DOF 半径和开合遮罩，形成“4k intro 镜头层级拆解”练习。
