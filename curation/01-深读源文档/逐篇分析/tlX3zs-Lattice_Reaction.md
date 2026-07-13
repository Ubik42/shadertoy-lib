# Lattice Reaction

```yaml
id: tlX3zs
name: Lattice Reaction
author: wyatt
source_url: https://www.shadertoy.com/view/tlX3zs
local_folder: assets/love-top-1000/000130-tlX3zs-Lattice_Reaction
thumbnail: assets/love-top-1000/000130-tlX3zs-Lattice_Reaction/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simulation
```

## 简介

Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。

## 视觉理解

Lattice Reaction 是一个反应扩散/梯度平流生成的细胞网格视觉。缩略图中黑底上有像显微结构、裂纹玻璃或液态晶格一样的亮边，多色高光集中在单元边界，局部还有竖向流痕和残影。

原始标签包括：diffusion, advection, reaction。

原始描述线索：作者把它描述为实验中得到的系统，涉及沿梯度的 advection 和 reaction diffusion。

画面完全程序生成，不依赖外部媒体；鼠标按下时会清空附近状态，可作为交互扰动。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Buffer A/B/C 三段连续状态更新 + Buffer D 高度/光照转换 + Image 后处理合成，复杂度为 high。A/B/C 使用同一段短小反应扩散代码串联执行，相当于一帧内多次迭代；D 把状态 `x` 当高度场做简化射线/反射着色；Image 从 D 做方向性拖影。

主要技术归类为：reaction-diffusion、gradient advection、multi-step feedback、height-field lighting、iterative simulation、mouse reset、screen-space glow/blur。

- GLSL 行数：166
- GLSL 字节数：4692
- 主要函数名：`A`, `ln`, `mainImage`

- bufferReads: 0
- textureSamples: 5
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer02.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png | 0:XdfGR8 |

核心链路：

- Buffer A/B/C 代码基本相同，但输入输出串成 A <- C、B <- A、C <- B，相当于一个 frame 内跑三次状态更新，提高反应扩散迭代速度。
- 状态 `Q.xy` 可理解为两个反应物浓度，`Q.zw` 是由 `Q.y` 梯度累积出的平流/位移场。
- 每次更新开始先循环 5 次：`U -= a.x*a.zw`，沿当前状态的位移场反向采样，形成 advection。
- 随后取八邻域平均 `dQ` 做扩散项，`Q += vec4(0.5,1,1,1)*dQ` 让不同通道扩散强度不同。
- 反应项 `x=.1*Q.y*Q.x*(1-Q.x)` 在 `Q.x` 和 `Q.y` 之间转移质量，另有 `0.04*Q.y*(1-Q.y)` 的增长项，产生细胞边界。
- `Q.x` 还叠加 `e.z*e.x-w.z*w.x+n.w*n.x-s.w*s.x`，把位移场与浓度耦合成沿梯度的推挤。
- `Q.zw = Q.zw - .025*vec2(e.y-w.y,n.y-s.y)` 把 `Q.y` 的梯度写入位移场，后续又反过来参与 advection。
- 首帧初始化为中心指数衰减 `vec4(exp(-.1*length(U-0.5*R)),1,0,0)`；鼠标按下在 40 像素范围内把状态清零。
- Buffer D 把 `-10*state.x` 当高度函数 `A(U)`，先从相机向高度面迭代 10 次，再从光源方向迭代 40 次，估计可见面、阴影长度、法线和反射高光。
- Image 从 D 做 15 次旋转方向采样叠加，形成缩略图里沿晶格边缘扩散的 glow/drag。

### 教学拆解建议

- 本地预览应重点确认多 buffer 顺序是否和 Shadertoy 一致，否则 A/B/C 迭代链会改变图案。
- 适合归入 reaction-diffusion、simulation-fluid、multi-pass-feedback 专题。
- 后续可录制鼠标清空后的再生过程，用于解释 feedback simulation。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Lattice Reaction 是一个短代码但结构清晰的多 pass 反应扩散样本。它的重点不是复杂函数，而是把同一更新 pass 串联多次：浓度扩散、反应项、梯度平流和高度化着色层层叠加，最终形成明亮的蜂窝/裂纹网络。

学习要点：
- 多个 buffer 轮流执行同一更新公式，可以在一帧内增加迭代次数，适合反应扩散、扩散平滑和状态传播。
- Q.zw 存梯度/位移，Q.xy 存反应物浓度，是把 advection 和 reaction 存在同一 RGBA texture 的紧凑做法。
- 用状态场的一通道直接转高度，再做简化高度面 ray step，可以把 2D 模拟渲染成有厚度的发光结构。
- 鼠标清零扰动比注入常量更适合观察系统如何重新长出纹理。

练习方向：
- 第一阶段复刻 A/B/C 三个相同公式串联的 feedback 链。先只跑一个 buffer，再增加到两段、三段串联，比较一帧内多次迭代对收敛速度、纹理锐度、边界稳定性和运行成本的影响。
- 第二阶段拆 RGBA 状态。分别显示 `Q.x`、`Q.y`、`Q.zw`、八邻域平均 `dQ`、反向平流后的采样坐标和鼠标清零 mask，确认浓度、位移、扩散和交互各自占用哪些通道。
- 第三阶段逐项开关更新项。关闭八邻域扩散、reaction 转移、`Q.zw` 梯度写入、沿 `Q.zw` 反向平流和增长项，比较普通扩散斑点、晶格边界、竖向流痕、蜂窝亮线分别由哪一项产生。
- 第四阶段录制扰动恢复过程。鼠标清零一块区域后，保存第 1、30、120、300 帧，观察系统如何从局部空洞重新长出反应纹理；这个时间过程比静态截图更能说明 feedback simulation 的性质。
- 第五阶段进入 Buffer D 高度渲染。把 `state.x` 当作高度场，先做灰度高度图，再加简化法线、阴影、反射和发光；最后打开 Image pass 的方向性多采样拖影，观察数值状态如何被渲染成发光晶格。
- 最后在文档中写清模型边界：它不是标准 Gray-Scott，也不是流体压力求解，而是经验化 reaction/advection feedback。通道职责和 buffer 顺序比最终画面更值得学。
- 增加 pass order validator。明确 A <- C、B <- A、C <- B、D <- A/Image <- D 的读写顺序，并提供“顺序错一格”的对照截图，因为此类反馈 shader 最容易被本地运行器接线错误破坏。
- 做通道职责 dashboard。每帧显示 `Q.x`、`Q.y`、`Q.zw` 向量场、`dQ`、reaction 项、advection 后采样坐标和 mouse reset mask，让读者从状态而非颜色理解系统。
- 建逐项贡献开关。单独关闭扩散、反应、梯度写入、反向平流、增长项、erosion/拖影，记录蜂窝边界、竖向流痕、裂纹亮线分别消失在哪一步。
- 做高度化渲染分解。Buffer D 里依次显示高度、法线、光源可见性、阴影长度、反射高光和 Image 方向性拖影，避免把数值模拟和后期发光混在一起。
- 前端展示建议：必须提供重置、暂停、单步、通道切换和扰动恢复时间轴；此篇的学习重点是 feedback 状态演化，不是最终彩色缩略图。

## 其他信息

### 可复用技巧

- 多个 buffer 轮流执行同一更新公式，可以在一帧内增加迭代次数，适合反应扩散、扩散平滑和状态传播。
- `Q.zw` 存梯度/位移，`Q.xy` 存反应物浓度，是把 advection 和 reaction 存在同一 RGBA texture 的紧凑做法。
- 用状态场的一通道直接转高度，再做简化高度面 ray step，可以把 2D 模拟渲染成有厚度的发光结构。
- 鼠标清零扰动比注入常量更适合观察系统如何重新长出纹理。
- Image 末端的方向性多采样可以把模拟结果从“数值图”变成视觉作品。

### 局限

- 反应项是经验公式，不对应标准 Gray-Scott 参数化模型。
- A/B/C 的 pass 名义不同但代码重复，理解时应按“迭代次数”而不是独立职责来看。
- 高度着色是视觉近似；Buffer D 的 shadow/reflection 迭代不是严格的物理光照。
- feedback 初始化和边界条件会强烈影响图案，换分辨率或清空状态后需要重新收敛。
- no external media dependency detected

### 二次复查记录

### 学习定位

这个条目应放在“多 pass feedback simulation”和“反应扩散视觉化”章节。它的重点不是标准 Gray-Scott 模型，而是 RGBA 状态如何同时保存浓度与位移场，并通过一帧内多次迭代长出晶格纹理。

### 源码确认

源码中 A/B/C 三个 buffer 公式相同，只是输入输出串成连续迭代。每次更新先循环 5 次 `U -= a.x*a.zw` 做沿位移场的反向采样，然后用八邻域平均 `dQ` 扩散，`Q.xy` 做反应转移与增长，`Q.zw` 由 `Q.y` 的梯度更新成位移场。鼠标按下会在 40 像素范围清空状态。Buffer D 把 `-10*state.x` 当高度做简化表面追踪、反射和阴影，Image 再沿旋转方向多采样形成拖影。

### 和相邻案例的区别

它和普通单 pass procedural pattern 的区别是画面来自历史状态演化；它和流体模拟的区别是没有速度压力求解，只有经验化的梯度平流与反应扩散耦合。分类上应贴近 simulation / reaction-diffusion / feedback，而不是静态噪声图案。

### 学习建议

教学时先只看 A/B/C 的 RGBA 状态，分别显示 `Q.x`、`Q.y`、`Q.zw`；再接 Buffer D 的高度渲染。练习可以关掉 `Q.zw` 更新，观察没有 advection 时纹理是否变成更普通的扩散斑点。

### 质量审计记录

审计结论：这是多 pass feedback reaction/advection 的核心 simulation 案例，应放在 systems.simulation-fluid-particles / reaction diffusion feedback 节点。它不是标准 Gray-Scott 模型，也不是流体压力求解，而是用 RGBA 状态同时保存浓度和梯度位移，经过历史反馈长出晶格纹理。

教学拆解应先看 A/B/C 三个相同更新 pass 的串联：它们相当于一帧内多跑几次迭代；`Q.xy` 是反应物浓度，`Q.zw` 是由 `Q.y` 梯度写入的位移场；更新时先沿 `Q.zw` 反向采样做 advection，再做八邻域扩散和经验 reaction。Buffer D 把 `state.x` 转成高度做简化表面追踪、阴影和反射，Image 再做方向性拖影，把数值状态变成发光晶格。

质量边界：模型是经验化视觉系统，边界条件、初始化和 buffer 顺序都会强烈影响结果。手册中应要求先单独显示 `Q.x/Q.y/Q.zw`，再接高度渲染，避免只从最终画面倒推错误物理含义。
