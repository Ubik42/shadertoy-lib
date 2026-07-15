# Where the River Goes (+ PostFX)

```yaml
id: XdG3zd
name: Where the River Goes (+ PostFX)
author: P_Malin
source_url: https://www.shadertoy.com/view/XdG3zd
local_folder: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_
thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_heightfield_river_postfx
```

## 简介

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

## 视觉理解

这是一个程序化河流漫游场景，画面主体是河谷高度场、浅水水面、远处天空雾气和镜头后处理。它适合归入“水体与海面 / 高度场自然场景 / 多 pass 景深后处理”，不应按 `flow` 和 `advection` 标签误归为状态流体模拟。

原始标签包括：water, flow, advection。

原始描述线索：Modification of https://www.shadertoy.com/view/Xl2XRW Now using multipass to add depth of field and (a small amount of) bloom. Plus a couple of other tweaks

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::CoC载荷驱动的屏幕空间景深
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom

函数 f缓冲A(输出场景与焦外半径, 当前像素坐标 F):
    相机目标沿 x 轴前进，并按 f河道中心线(x) 偏移 z
    相机位置绕目标运动，且被限制在地形高度之上
    视线 = f生成相机射线(F, 相机位置, 相机目标)
    [1] 地形命中 = f高度场锥步进(相机位置, 视线, 最大64步, 远裁剪20)
    水面命中 = f射线平面求交(相机位置, 视线, y=0)
    如果 水面命中 比 地形命中 更近:
        [2] 流速与泡沫 = f根据河道梯度计算流场(水面命中.xz)
        流动法线与波高 = f双相位流动法线(水面命中.xz, 流速, 泡沫, iTime)
        折射光 = f追踪地形(水面命中, f折射(视线, 流动法线, 1/1.3333))
        透射光 = (折射光 + f水内散射) * f水体吸收(折射路程与深度)
        [3] 场景色 = f菲涅尔混合(透射光与泡沫, f反射场景, 流动法线)
    否则:
        场景色 = f地形直接光与反射(地形命中)
    场景色 = f距离雾合成(场景色, 命中距离, 天空色)
    [4] 焦外半径 = f薄透镜CoC(命中距离, 相机焦平面)
    场景与焦外半径 = (场景色, 焦外半径)

函数 f缓冲B(输出景深色, 当前像素坐标 F):
    中心样本 = f采样(缓冲A, F)
    [5] 以 中心样本.a 为半径，沿黄金角螺旋读取中心加31个邻点
    只累计与中心 CoC 符号相同的样本，并按各样本的 |CoC| 加权
    景深色 = 加权颜色 / 权重和

函数 f主图像(输出颜色 O, 当前像素坐标 F):
    [6] 在缓冲B的 13×13 邻域做指数距离加权平均
    结果 = f暗角(结果, F / iResolution.xy)
    O = (f有理式色调映射(结果 * 1.5), 1)
```

### 逻辑梳理

1. Buffer A 先沿弯曲河道布置移动相机；河流不是二维贴图，而是先用 fBM 地形，再按一条正弦中心线从高度场中减去河床深度。
2. 主射线最多做 64 次地形高度场锥步进；同一条视线还与 `y=0` 平面求水面交点，以“谁更近”决定像素先看到水还是陆地。
3. 水面支路从河床深度梯度与中心线导数推导流速，再用两组错开半周期的程序法线和泡沫纹理表现连续流动。
4. 水面会发出一条折射射线寻找河床、一条反射射线寻找地形或天空；折射结果经过距离吸收和经验入射散射，反射与透射再由 Fresnel 混合。
5. 陆地支路使用纹理和法线构造材质，水线附近提高光泽并压暗底色；水和陆地最终都叠加太阳、天空环境光与距离雾。
6. Buffer A 把 RGB 场景色和标量 CoC 一起写出。alpha 在这里是后处理载荷，不是透明度。
7. Buffer B 只读当前帧 Buffer A，以中心 CoC 决定 32 个黄金角样本的搜索半径，输出已经景深模糊的 RGB。
8. Image pass 再读 Buffer B 的 13×13 邻域做小半径柔化，然后施加暗角和色调映射；元数据中的 `musicstream` 没有被任何源码表达式采样。

三段数据流为 `Buffer A: 场景RGB+CoC -> Buffer B: 景深RGB -> Image: 邻域柔化+显示映射`。两个 Buffer 都只读取当前帧上游结果，没有读取自己的上一帧，因此不存在反馈模拟或时间累积。

### 关键算法

**1. 河道语义与高度场锥步进。** 伪代码中的 `[1]` 从 `GetRiverMeander`、`GetRiverBedOffset`、`GetTerrainHeight` 一直对应到 `RaymarchScene`。河道中心是

```text
河道中心z(x) = 1.5 * sin(0.3x)
河床宽度(x) = 2 + cos(0.1x)
地形高度(x,z) = fBM(x,z)^2 - 河道遮罩(x,z) * 河床深度(x)
```

`smoothstep(宽度, 0.5*宽度, abs(z-河道中心))` 在中心为 1、岸外为 0，因此减法确实把地形向下挖成河床。相机目标和相机位置又分别加上同一中心线偏移，镜头会沿河道而不是直线穿过山坡。

`GetSceneDistance(p)=p.y-地形高度(p.xz)` 只是竖直高度差，不是欧氏 SDF。启用 `ENABLE_CONE_STEPPING` 后，源码根据预设最大坡度 `(1,2)` 与射线剖面计算一次 `stepScale`，随后每步执行

```text
t = t + (p.y - 地形高度(p.xz)) * stepScale
```

默认最多 64 步，`高度差<=0.01` 命中，`t>20` 或向上射线升到 `y>1` 判天空。若算出的 `stepScale<0` 也直接判天空。它依赖“地形是单值高度场且最大坡度估计足够保守”；悬挑和洞穴无法表达，过陡噪声也可能被跨过。

**2. 由河床组织流向的双相位法线。** 伪代码中的 `[2]` 对应 `GetFlowRate` 和 `SampleFlowingNormal`。基础流向是河流前进方向与中心线导数：

```text
基础流 = (1, 0.45*cos(0.3x))
修正流 = 基础流 - 40 * 河床距离梯度 / (1 + 1.5*河床距离)
```

梯度把流线推离障碍或岸壁，深度又衰减流速；泡沫量同时依赖流速和到河床/岸线的距离。它并没有求解速度、压力或质量守恒，所谓 flow 是从静态地形即时推导的着色向量场。

程序法线内部的多层 fBM 频带组织复用[多频信号叠加](../公共逻辑/多频信号叠加.md)；本例再用两份错开半周期的结果交叉淡入淡出，使频带细节能够随流向连续更新。

法线采用 `fract(time)` 与 `fract(time+0.5)` 两个生命周期。两份 fBM 法线分别沿流速偏移，周期边界处再交叉淡入淡出；随机平移 `Hash2(floor(time))` 避免每次重生都露出相同图案。屏幕导数会压低远处法线幅度，泡沫区也主动展平法线。若删除第二相位混合，法线每个整数周期会跳回起点；若保留双相位但删除流速偏移，水面仍起伏，却失去顺河道流动的方向性。

**3. 一次折射、一次反射的浅水合成。** 伪代码中的 `[3]` 对应 `GetSceneColour` 的水面分支。水面几何首先是 `y=0` 平面，程序法线的 alpha 才用一小段视线位移伪造波高。折射方向使用空气到水的比值 `1/1.3333`，随后调用一次 `GetRayColour` 命中河床；吸收为

```text
光学厚度 = 6 * (折射命中距离 + |河床点.y|)
透过率 = exp2(-光学厚度 * (0.5, 0.6, 0.9))
```

蓝通道衰减最慢，所以深处偏蓝。反射方向也调用一次 `GetRayColour`，再按光泽在廉价环境渐变与真实追踪结果之间混合。Schlick 型 Fresnel 使用水面 `R0=(0.01,0.01,0.01)`，泡沫则把透射拉向浅色漫反射并压低镜面强度。

水面像素的最重路径可触发主射线、折射射线、水面阴影射线和反射射线四次 `RaymarchScene`，每次最多 64 步，即最多 256 次地形高度查询；这还不包含各次 fBM 层、流场梯度、法线与纹理采样。它是组合质量优先的河流场景，不是轻量水面。

**4. 把 CoC 当作跨 Pass 数据。** 伪代码中的 `[4]` 对应 `GetCoC`。焦平面距离由相机高度除以视线向下分量得到，近似让河面附近保持清晰；源码使用薄透镜形式

```text
CoC = | A * f * (场景距离 - 焦平面距离)
        / (场景距离 * (焦平面距离 - f)) |
A=0.5, f=0.02
```

结果写进 Buffer A 的 alpha。这里没有把 CoC 限制到固定像素半径，后续直接把它当 UV 偏移尺度；场景距离接近 0 或焦平面接近焦距时分母会变得敏感，不过当前相机布置通常避开该区域。

**5. 中心半径驱动的黄金角景深。** 伪代码中的 `[5]` 复用[CoC载荷驱动的屏幕空间景深](../公共逻辑/CoC载荷驱动的屏幕空间景深.md)。Buffer B 读取中心一次，再循环 31 次，总计 32 次 Buffer A 采样。第 `k` 个样本满足

```text
角度(k) = k * 黄金角
半径(k) = 中心CoC * sqrt(k / 32)
```

平方根让圆盘面积中的样本密度更均匀。权重取邻点自身 `max(0.001, |CoC|)`，因此焦外样本更容易贡献颜色。源码还比较中心与邻点 CoC 的符号，但 Buffer A 已对 CoC 取绝对值，正常路径全部非负，这个符号门在当前实现中不会分离前景和背景；删除它通常不改变画面。

**6. 169 次当前帧邻域加权。** 伪代码中的 `[6]` 复用[当前帧屏幕空间加权邻域Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)。Image pass 的双层循环从 `-6` 到 `+6`，精确读取 13×13=169 个 Buffer B texel，权重为

```text
w(dx,dy) = exp2(-80 * ((dx/6)^2 + (dy/6)^2))
```

它没有亮度阈值，也没有把模糊结果与原图相加，所以严格说更接近很窄的全图低通，而不是典型“提亮部 -> 模糊 -> 加回”的 bloom。强权重集中在中心附近，视觉上只产生轻微软化。Image 的 `iChannel1` 音频从未出现在 `texture`、`texelFetch` 或其他读取表达式中，删除该通道绑定不会改变视觉输出。

### 难点效果怎样形成

**河水为什么看起来顺着河谷走。** 河床、相机轨迹、基础流向和流速梯度都共享同一条 `GetRiverMeander` 语义。画面不是把任意水纹铺在弯曲颜色遮罩上，而是让地形形状、观察路径和法线运动使用同一个河道坐标系。

**浅滩、深水和急流为什么能被区分。** 折射射线提供真实河床颜色，传播距离控制吸收，河床梯度与流速控制泡沫，Fresnel 控制反射占比。四种信号分别回答“水下是什么、隔了多厚、哪里湍急、当前角度看见多少天空”。

**泡沫为什么不只是白色贴花。** 泡沫量会展平水面法线、把透射光混向漫反射，并降低镜面强度；纹理只决定泡沫内部破碎形状。若只把颜色加白而不改变法线和镜面，泡沫会像发光油漆。

**电影感来自哪里。** Buffer A 的水体着色已经提供空间关系，Buffer B 的 CoC 模糊负责焦点层次，Image 的窄邻域柔化、暗角和色调映射负责镜头收束。关闭后两级不会破坏河流几何，只会去掉景深和整体柔和感。

**主要质量边界。** 水面交点仍是平面，波高只轻微移动命中距离；流场也不是流体求解。镜头贴近大浪、要求物体真实切开水面，或需要守恒的涡流时，这套方法会暴露几何与动力学不足。

## 其他信息

### 可复用技巧

- `GetRiverMeander` 和 `GetRiverBedOffset` 可把普通地形高度场切成弯曲河谷。
- `GetFlowRate` 从河床深度和梯度推导水流方向，比单纯平移水纹更稳定。
- `SampleFlowingNormal` 用两组错相时间采样混合法线，能减少水流纹理跳变。
- Buffer A 把 CoC 写进 alpha，后续 Buffer B 可以直接用 golden-angle blur 做景深。
- Image pass 的 musicstream 没有参与核心视觉采样，水体学习应聚焦高度场、泡沫、吸收和 DOF 链路。

### 局限

- Image pass 带有 musicstream metadata，但核心 GLSL 未采样该音频；预览重点应检查本地纹理映射、DOF 和 bloom 链路。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Where the River Goes (+ PostFX) 是一个程序化河流漫游场景。Buffer A 负责高度场河谷、水面求交、泡沫、反射折射和 CoC 输出；Buffer B 做 golden-angle DOF；Image pass 做 bloom、tonemap 和暗角。Buffer A 使用两张纹理作为地表/天空云纹理，Image pass metadata 中带有 musicstream，但源码未采样该音频通道。

学习要点：
- `GetTerrainHeight` 与 `GetRiverBedOffset` 负责从高度场中挖出河谷，而不是做状态流体模拟。
- 用高度场求交和法线估计构造地形、河床和浅水面。
- `GetFlowRate` 和 `SampleFlowingNormal` 用河床深度、梯度和错相法线制造水流方向感。
- Buffer A 输出 CoC，Buffer B 用 golden-angle blur 做景深，Image pass 再处理 bloom、tonemap 和暗角。
- metadata 中的 musicstream 没有参与核心视觉采样；它的水流感来自地形梯度、法线动画、泡沫和吸收，不是音频驱动。
- 这条的价值在“河谷地形 + 浅水材质 + 镜头后期”组合，和开放海面类 shader 应分开学习。

练习方向：
- 先写一个基础高度场地形，再用 `GetRiverMeander` 式的弯曲中心线和 `GetRiverBedOffset` 式的河床偏移从地形中挖出河道。第一步只输出河道 mask、河床深度和地形高度，确认河流不是贴图贴上去的，而是改变了地形语义。
- 根据河床深度和高度梯度推导 flow rate，只显示流向颜色或箭头场，确认水流方向跟地形坡度、河道弯曲一致。这个练习能区分“水纹平移”与“根据地形组织水流”的差别。
- 用两组错相时间采样的水面 normal 做流动混合，比较单组平移水纹和双组混合的跳变差异。单组法线容易出现周期性滑动，错相混合可以让水面变化更连续、更像流动。
- 加入水体 extinction、Fresnel 和泡沫 mask，让浅滩、深水和激流边界能被区分。浅水应更多透出河床，深水应颜色更厚，泡沫应出现在流速变化、边界或高扰动区域。
- 把 Buffer A 的 CoC 写入 alpha，另一个 pass 做 golden-angle DOF，再和无景深版本对比镜头感。这个练习要单独显示 alpha 灰度图，理解景深半径如何从场景 pass 传给后处理 pass。
- 最后把 Image pass 的 bloom、tonemap、暗角逐项打开，记录“水体材质本身”和“镜头后期”分别贡献了什么。这样阅读时不会把后处理带来的电影感误认为水体算法本身更高级。
- 增加河道语义调试。显示 `GetRiverMeander` 中心线、河床 offset、河道 mask、地形高度和水面高度，证明河流是高度场结构的一部分。
- 做 flow rate 向量场。用箭头、HSV 方向色和强度热图显示 `GetFlowRate`，并与河床梯度、弯曲方向和泡沫位置对齐，解释水流感来自地形组织。
- 做水材质分层表。分别输出折射河床、Fresnel 反射、水体 extinction、foam mask、水面 normal 和最终水色，区分浅滩、深水和激流边缘。
- 做 PostFX pass 对照。显示 Buffer A 原图+CoC、Buffer B golden-angle DOF、Image bloom/tonemap/vignette 三阶段，确认景深和 bloom 是镜头层而非水体求解。
- 前端学习页建议把它归入“河谷地形 + 浅水材质 + 多 pass 后期”，提供场景层和后期层双面板，并标注 musicstream 未参与视觉采样。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是一个三段式河流场景。Buffer A 负责地形、水体、天空和景深 CoC 的主渲染；Buffer B 读取 Buffer A 做 32 taps golden-angle DOF；Image pass 再做 bloom、tonemap、暗角和最终调色。
- 关键实现：`GetTerrainHeight` / `GetTerrainHeightSimple` 构造河谷高度场，`GetRiverMeander`、`GetFlowRate` 和 `TraceWater` 负责河道弯曲、水流速度与水面求交，`SampleFlowingNormal`、`SampleWaterFoam`、`GetWaterExtinction` 用来叠加流动法线、泡沫和水体吸收。
- 资源与运行：Image pass metadata 里带 `musicstream`，但源码复查未看到它参与核心视觉采样；当前预览能力缺口主要来自运行时对 musicstream 通道的保守拦截，而不是这个水体效果本身强依赖音频。
- 学习价值：适合作为“高度场地形 + 河流水面 + 多 pass 景深后处理”的组合案例。后续生成类似河流、溪谷、水体漫游效果时，优先复用它的河道 meander、flow gradient、foam mask 和 CoC 后处理拆分。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“高度场自然场景 / 河流水面材质 / 多 pass 景深后处理 / 纹理采样”。不作为音频响应 shader，也不作为迭代流体模拟案例；`flow` 和 `advection` 标签描述的是水面法线与泡沫的程序流动感。
- 源码证据：`GetTerrainHeight` 叠加 fBM 并用 `GetRiverBedOffset` 挖出河床；`GetRiverMeander` 控制河道弯曲；`GetFlowRate` 由河床深度和梯度推导水流方向；`SampleFlowingNormal` 用两组错相时间采样混合法线，避免水波跳变。
- 材质重点：`TraceWater` 求水面平面交点，再通过折射射线采样河床，`GetWaterExtinction` 做水体吸收，Fresnel 在透射光和反射光之间混合，泡沫会压低高光并把颜色拉向浅色。
- 后处理重点：Buffer A 把 CoC 写入 alpha；Buffer B 用 32 taps golden-angle blur 按 CoC 做景深；Image pass 再做小范围 bloom、vignetting 和 tonemap。教学时应把“场景渲染”和“镜头后处理”拆成两个阶段看。
- 资源判断：Buffer A 的 `iChannel0` / `iChannel1` 是纹理输入，其中 `iChannel1` 被 `GetSkyColour` 当云纹理采样；Image pass 的 SoundCloud `musicstream` 没有在 Image 源码中读取。
