# galaxy spirals: ellipmod +Perlin

```yaml
id: Ms3czX
name: galaxy spirals: ellipmod +Perlin
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Ms3czX
local_folder: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin
thumbnail: assets/love-top-1000/000116-Ms3czX-galaxy_spirals_ellipmod_Perlin/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_galaxy_spiral_elliptic_density
```

## 简介

galaxy spirals: ellipmod +Perlin 用“倾斜椭圆边界 + 噪声调制”生成星系旋臂。它的核心想法很教学化：把星系亮带理解成一组缩放、旋转、变形的椭圆壳，每一层在自己的局部坐标里采样噪声，噪声再扰动密度和亮度。最终通过指数映射把密度累积变成柔和星系图案。

这条适合放在“解析几何生成自然图案”的章节里，作为不依赖 raymarch、粒子或三维模拟也能生成宇宙尺度图像的例子。

## 视觉理解

这是一个程序化星系旋臂/密度波 shader。缩略图呈现灰度银河旋臂结构，主体是由多层倾斜椭圆壳和噪声扰动形成的星系密度分布，不是水体、烟雾、行星表面或真实流体模拟。

原始标签包括：galaxy, quadratic, ellipse, short, form。

原始描述线索：Theory of density wave as tilted bounding ellipses. cf [url]https://www.shadertoy.com/view/4dcyzX[/url] Playing with procedural noise. M: multiplicative vs additive Perlin noise. SPACE: signed, unsigned, abs, 1.-abs change density in exp(-O/d)

学习分类建议：主视觉归入“宇宙与科幻 / 星系与银河”，技术重点归入“解析几何密度场 / 椭圆二次型 / 程序噪声调制 / 键盘状态 buffer”。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是轻量 keyboard-state buffer + image，复杂度为 medium。Buffer A 只保存两个 UI 模式值，Image pass 才是真正的星系生成逻辑：逐层构造椭圆壳，沿椭圆局部坐标读取噪声纹理，用 `smoothstep()` 和指数衰减形成柔和的旋臂密度。

- GLSL 行数：86
- GLSL 字节数：3135
- 主要函数名：`T`, `mainImage`, `t`

- bufferReads: 3
- textureSamples: 1
- loops: 1
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：核心样本。

学习说明：

galaxy spirals: ellipmod +Perlin 用“倾斜椭圆边界 + 噪声调制”生成星系旋臂。它的核心想法很教学化：把星系亮带理解成一组缩放、旋转、变形的椭圆壳，每一层在自己的局部坐标里采样噪声，噪声再扰动密度和亮度。最终通过指数映射把密度累积变成柔和星系图案。

这条适合放在“解析几何生成自然图案”的章节里，作为不依赖 raymarch、粒子或三维模拟也能生成宇宙尺度图像的例子。

学习要点：
- 用椭圆二次型 dot(V,V) 判断像素到某一层椭圆壳的距离。
- 用 smoothstep(e, 0., abs(sqrt(d)-l)) 把亮度集中在壳边附近，形成银河旋臂的窄带结构。
- 在椭圆局部坐标中读取外部噪声纹理，让旋臂有碎裂和颗粒感。
- 用乘法噪声强化局部结构，用加法噪声得到更平滑的密度变化。
- Buffer A 只保存键盘模式，不参与图像累积；这说明多 pass 不一定都是反馈渲染，也可以只是 UI/实验开关状态。
- 它的“Perlin”更接近外部噪声纹理调制，不是完整体积星云，也不是 raymarch 星云，学习时要把它放在 2D 解析构图范畴。

练习方向：
- 第一阶段只画一条椭圆壳。用 `dot(V,V)` 或等价二次型得到椭圆距离，再用 `smoothstep` 做出亮边；先只调半径、厚度、偏心率和倾斜角，不加噪声、不加指数映射。目标是理解星系亮带可以从解析几何密度开始。
- 第二阶段叠多层椭圆壳。逐层增加半径、旋转、局部坐标偏移和强度衰减，把每一层密度贡献单独输出。观察旋臂不是一条手画螺旋线，而是多层椭圆壳在局部坐标中错位、累积后的结果。
- 第三阶段建立局部坐标调试。显示每层的椭圆局部坐标、壳层距离、法向方向和最终密度贡献，帮助学习者判断图案来自哪一层。这个调试能避免把最终星系误读成普通噪声贴图。
- 第四阶段加入噪声调制。用椭圆局部坐标采样外部 noise texture 或自写 value noise，分别扰动壳层厚度、亮度、半径和局部相位。每种扰动都单独截图，比较哪一种更像星系旋臂碎裂和尘埃带。
- 第五阶段比较 additive 与 multiplicative 噪声。加法噪声更像柔和密度波，乘法噪声会强化局部碎裂和暗缝；把两种模式放在同一亮度范围下比较，避免被曝光差异误导。
- 第六阶段处理亮度映射。先输出原始累积密度，再输出 `exp` 或类似映射后的图像，观察高密度核心、暗臂和背景渐变如何被压缩。星系柔和感很大一部分来自密度到亮度的非线性转换。
- 第七阶段实现轻量状态 buffer。用 Buffer A 保存 Space/M 键切换状态，分别控制纹理解释方式和噪声组合方式。这个练习说明多 pass 不一定是反馈模拟，也可以只是 UI/实验状态存储。
- 第八阶段扩展构图。尝试改变星系倾角、核心亮度、旋臂数量、噪声尺度、色温和背景星点密度，做出正面旋涡星系、倾斜盘面、尘埃带星系和抽象星云四个变体。
- 第九阶段写分类边界。它是 2D 解析星系密度场，不是体积 raymarch、流体、粒子系统或真实天体模拟；标题里的 Perlin 实际更接近外部噪声纹理调制。学习书中应把它放在解析自然图案，而不是物理宇宙模拟。

### 学习拆解与前端展示补充

- 这篇应作为 2D 解析星系密度场案例。前端要标明它不是体积 raymarch、粒子系统或真实天体动力学模拟。
- 椭圆壳要分层显示：单层二次型、壳边 `smoothstep`、多层旋转/缩放、局部坐标、每层密度贡献和最终累积密度。
- 噪声调制要对照：无噪声、additive noise、multiplicative noise、不同纹理解释模式和外部 noise texture 依赖。
- Buffer A 要解释成 UI 状态：Space/M 键模式值、当前 `TEX/MUL`、并说明它不是画面反馈模拟。
- 前端展示建议：做成“Galaxy Spirals 解析密度页”，包含椭圆壳调试、噪声组合矩阵、密度到亮度指数映射、键盘状态 buffer、星系倾角/核心/旋臂预设和非科学模拟提示。

## 其他信息

### 可复用技巧

- 用椭圆二次型 `dot(V,V)` 判断像素到某一层椭圆壳的距离。
- 用 `smoothstep(e, 0., abs(sqrt(d)-l))` 把亮度集中在壳边附近，形成银河旋臂的窄带结构。
- 在椭圆局部坐标中读取外部噪声纹理，让旋臂有碎裂和颗粒感。
- 用乘法噪声强化局部结构，用加法噪声得到更平滑的密度变化。
- Buffer A 只保存键盘模式：Space 切换四种纹理解释方式，M 键切换 additive / multiplicative noise。

### 局限

- 这是二维解析密度图案，不是三维星云体积、真实 N-body 星系模拟或流体求解。
- 标题写 Perlin，但源码实际依赖外部 value/noise texture；复用时要确认噪声资源和采样模式。
- Buffer A 只保存键盘 UI 模式，不代表时间反馈模拟。
- 旋臂结构服务视觉和教学，不能用来解释真实天体动力学或物理尺度。

### 质量审计记录

复查日期：2026-07-08

- 旧摘要把它写成水体/海面，是明显误判；当前按星系旋臂处理。
- 它没有真正的时间反馈模拟，buffer 只保存键盘状态。
- 标题里写 Perlin，但源码注释说明使用的是 value noise texture，并非真正 Perlin 函数。
- 技术主线是解析几何密度场，不是体积 raymarch 或流体模拟。

### 二次复查记录

复查日期：2026-07-03

这是一个程序星系密度波 shader，核心是用一组倾斜椭圆壳和噪声调制生成旋臂。它不是水体、烟雾或真实流体模拟；Buffer A 也不是画面反馈模拟，而是很小的键盘状态存储，用来切换纹理模式和噪声混合方式。

源码关键路径：

- Buffer A 把键盘状态写进 buffer：`O.x` 存 `TEX` 模式，`O.y` 存 `MUL` 模式。
- Space 会循环切换四种纹理解释方式，M 键切换 additive / multiplicative 噪声组合。
- Image pass 中的主循环从 `l=.1` 到 `l<3.` 逐层生成椭圆壳，每层都有局部旋转、半径和噪声扰动。
- 椭圆坐标里通过 `dot(V,V)` 得到壳层距离，再用 `smoothstep()` 把密度集中在壳边附近，形成星系旋臂的亮带。
- 噪声来自外部 noise texture，源码注释也提示它并不是真正的 Perlin，而是纹理噪声在椭圆局部坐标中的重复使用。
- 最终用 `exp(-O/2)` 或 `exp(-O/8)` 映射密度，让累积亮度带有星云/银河的柔和衰减。

可学习点：

- 可以把星系理解成“多层椭圆密度场 + 局部噪声扰动”，不需要 raymarch 或粒子系统。
- 键盘状态 buffer 是很轻量的 UI 状态保存方式，适合学习 Shadertoy 中跨帧保存模式开关。
- multiplicative noise 会强化局部结构，additive noise 更平滑，适合对比学习程序纹理的组合方式。
