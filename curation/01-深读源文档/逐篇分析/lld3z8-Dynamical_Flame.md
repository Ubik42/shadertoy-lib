# Dynamical Flame

```yaml
id: lld3z8
name: Dynamical Flame
author: cornusammonis
source_url: https://www.shadertoy.com/view/lld3z8
local_folder: assets/love-top-1000/000116-lld3z8-Dynamical_Flame
thumbnail: assets/love-top-1000/000116-lld3z8-Dynamical_Flame/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_dynamical_flame_feedback
manual_focus: nonlinear_feedback_flame_field
```

## 简介

Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代让场产生持续翻卷。最终画面只是把这个场当作折射/扰动坐标，去采样底图并映射成红橙火焰。

它适合放进教学手册的“反馈模拟如何产生生命感运动”章节：同样是火焰，重点不是噪声叠加，而是状态场每帧被自己推进。

## 视觉理解

这是一个动态火焰/岩浆感的反馈场 shader。缩略图呈现红橙色高亮脉络和暗部涡旋，视觉上更接近燃烧、熔融、能量纹理，而不是行星或星云。

原始标签包括：flame, diffusion, advection, reaction。

原始描述线索：A flaming dynamical system. Click to interact, press spacebar to reset.

学习分类建议：主视觉归入“能量、火焰与熔融流动”，技术重点归入“自反馈状态场 / advection-reaction / 纹理折射后处理”。它不是音频响应 shader。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 self-feedback buffer + image，复杂度为 medium。Buffer A 保存二维位移/速度状态场，Image pass 读取这个状态场去偏移底图采样，再用红橙调色和对比度处理得到火焰亮部。

- GLSL 行数：221
- GLSL 字节数：7545
- 主要函数名：`advect`, `contrast`, `diagH`, `diagV`, `gaussian`, `mainImage`, `nl`, `normz`, `reset`

- bufferReads: 0
- textureSamples: 31
- loops: 1
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>1:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>3:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：火焰、极光、闪电、等离子与能量线、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统。难度 4，定位：核心样本。

学习说明：

Dynamical Flame 是一个用非线性反馈场做出来的火焰动态系统。它没有真实粒子，也没有三维体渲染，而是在一张 RGBA buffer 里保存图像空间的位移场，通过邻域传播、高斯模糊、advection 和 reaction 迭代让场产生持续翻卷。最终画面只是把这个场当作折射/扰动坐标，去采样底图并映射成红橙火焰。

它适合放进教学手册的“反馈模拟如何产生生命感运动”章节：同样是火焰，重点不是噪声叠加，而是状态场每帧被自己推进。

学习要点：
- 用一个 buffer 同时保存局部位移和速度，形成可被下一帧继续推进的状态场。
- advect() 从上一帧读取状态并做 Gaussian 邻域混合，负责让扰动随场迁移。
- nl()、diagH()、diagV() 把相邻向量差变成非线性传播项，使纹理出现火焰式卷曲和分叉。
- 鼠标交互不直接画颜色，而是向动力系统注入局部位移，适合做可扰动火焰、熔岩、能量膜。

练习方向：
- 第一阶段建立状态 buffer。用 RGBA 保存图像空间位移和速度，做四象限调试视图：`xy` 位移方向、向量长度、邻域差分、上一帧残留。目标是先证明火焰来自可延续状态场，而不是每帧重新生成的一张噪声图。
- 第二阶段从最小反馈开始。只读取上一帧并乘耗散系数，观察拖影如何衰减；再加入 Gaussian 邻域混合，看局部扰动如何扩散成连续场。每一步都记录耗散、模糊半径和帧率变化，因为反馈模拟的稳定性往往先由这些基础参数决定。
- 第三阶段逐项打开动力项。分别实现 `advect`、`nl`、`diagH`、`diagV`，给每一项做开关和差分显示，记录它负责的视觉现象：迁移、卷曲、分叉、斜向传播或局部能量保持。不要把这些函数合并调参，否则很难知道火焰生命感来自哪一项。
- 第四阶段加入交互注入。鼠标只向动力系统写入局部位移/速度，不直接画红橙颜色；随后观察扰动是否被 advect 和邻域传播继续推进。这个练习可以区分“真正参与模拟的输入”和“停留在屏幕上的笔刷贴图”。
- 第五阶段把状态场转成画面。Image pass 读取位移场折射底图，逐步加入反相、contrast/sigmoid、红橙调色、亮部强化和边缘衰减。每一步保留开关截图，明确颜色只是可视化包装，底层状态并不存温度、燃料或烟尘。
- 第六阶段做边界实验。测试 reset、低帧率、分辨率变化、buffer 精度下降和过高反馈增益，记录何时会爆炸、冻结或产生棋盘伪影。最终把它归纳成“二维图像空间反馈火焰模板”，不要写成三维火焰体积或真实流体求解器。

### 学习拆解与前端展示补充

- 学习入口应是“二维反馈状态场如何产生火焰运动”。这篇不是噪声火焰、粒子火焰或体积火焰，而是把上一帧 buffer 作为动力系统状态，经过 advection、非线性传播和折射调色形成火焰感。
- 前端应提供 Buffer A 状态检查器：位移 xy、速度/强度、邻域差分、Gaussian 混合、`advect` 结果、`nl/diagH/diagV` 贡献和 reset 状态。用户需要看到状态如何被自己推进。
- Image pass 展示应拆成状态场、折射底图、contrast/sigmoid、红橙调色和最终亮部。这样能明确颜色是可视化包装，底层没有温度、燃料、烟尘等物理变量。
- 可交互参数建议包括耗散、Gaussian 半径、advection 强度、非线性增益、鼠标注入半径、reset、反馈步数和曝光。还应提供稳定性提示：过高反馈增益会爆炸，低帧率或分辨率变化会改变状态。
- 前端展示建议：详情页做“状态场实验台”，左侧显示火焰最终图，右侧显示四象限状态 buffer；鼠标拖动时同时在状态图中标出注入区域，说明交互是在改动力系统而不是直接画颜色。

## 其他信息

### 可复用技巧

- 用一个 buffer 同时保存局部位移和速度，形成可被下一帧继续推进的状态场。
- `advect()` 从上一帧读取状态并做 Gaussian 邻域混合，负责让扰动随场迁移。
- `nl()`、`diagH()`、`diagV()` 把相邻向量差变成非线性传播项，使纹理出现火焰式卷曲和分叉。
- 鼠标交互不直接画颜色，而是向动力系统注入局部位移，适合做可扰动火焰、熔岩、能量膜。
- Image pass 的色彩工作相对轻：位移折射底图后，用红橙混合和 contrast/sigmoid 强化亮区。

### 局限

- 这是二维图像空间反馈场，不是三维火焰体积、粒子火焰或物理燃烧模拟。
- 火焰颜色主要来自后处理映射，底层状态并不存温度、燃料或烟尘浓度。
- 交互输入只注入局部扰动，不能像流体求解器那样保持真实速度场或压力约束。
- 视觉稳定性依赖上一帧 buffer；重置、低帧率或分辨率变化会明显改变动力系统状态。

### 质量审计记录

复查日期：2026-07-08

- 旧摘要把它写成太空/星云/天体效果，会干扰分类；当前按火焰反馈场处理。
- `iChannel3` 是 keyboard，Space 用于 reset；没有 music、musicstream 或 mic 输入。
- 这条更适合当作“图像空间反馈模拟”案例，不适合作为物理燃烧或真实流体求解案例。

### 二次复查记录

复查日期：2026-07-03

这不是太空星云类 shader，而是一个 self-feedback 反应-扩散 / 动力系统火焰。核心状态存在 Buf A 中，Image pass 只是把这个二维位移/速度场转成纹理折射和火焰色。后续检索时应优先标记为“动态火焰”“反馈模拟”“advection/reaction”，而不是按缩略图颜色误归到 astronomy。

源码关键路径：

- Buf A 维护反馈场，主要函数是 `nl`、`gaussian`、`advect`、`diagH`、`diagV` 和 `mainImage`。
- `reset()` 读取 keyboard 输入，Space 会把状态重置到初始纹理驱动的场。
- `advect()` 从上一帧 buffer 采样，并结合邻域高斯模糊做场的迁移。
- 主循环把相邻向量差送入 `nl()` 非线性函数，再通过 `diagH()` / `diagV()` 组合对角方向传播，形成五步左右的 advection/reaction 迭代。
- 鼠标按下时会把鼠标位置附近的位移注入 `du`，因此画面可被交互扰动。
- Image pass 从 buffer 读取场，用它偏移底图采样，再用红橙混合、sigmoid/contrast 之类的后处理生成火焰亮部。

可学习点：

- 用一个 RGBA buffer 同时存位移和速度，适合学习“图像空间状态场”如何被反馈驱动。
- 火焰不是粒子系统，而是通过非线性场、邻域传播和纹理折射生成，适合作为程序火焰的轻量参考。
- 交互输入没有直接绘制图形，而是修改动力系统状态，这类写法更适合做“可扰动流体/火焰/能量场”。
- 本条不应归为音频响应；自动分类里的 audio-reactive 是误判。
