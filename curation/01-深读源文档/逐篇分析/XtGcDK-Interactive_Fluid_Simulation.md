# Interactive Fluid Simulation

```yaml
id: XtGcDK
name: Interactive Fluid Simulation
author: wyatt
source_url: https://www.shadertoy.com/view/XtGcDK
local_folder: assets/love-top-1000/000144-XtGcDK-Interactive_Fluid_Simulation
thumbnail: assets/love-top-1000/000144-XtGcDK-Interactive_Fluid_Simulation/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。

## 视觉理解

Interactive Fluid Simulation 是一个白底紫色墨迹流体演示：鼠标拖动会向画面注入速度和 ink，形成卷曲、拉丝、涡旋和逐渐扩散的烟雾状轨迹。

原始标签包括：fluid。

原始描述线索：Interactive demonstration of my new fluid solving algo (shadertoy.com/view/4lyyzc). Best in full screen.

它不是 UI / 游戏条目，核心价值是作者把“粒子离散 + 压力波”直觉压进几个 buffer 的流体求解方法。静态缩略图只能看到紫色涡流，真实学习价值要看反馈 pass、鼠标 trail 和实时演化。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是多 buffer 迭代反馈流体求解器，复杂度为 high。

主要技术归类为：fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；texture-sampling: texture / media sampling。

- GLSL 行数：309
- GLSL 字节数：13662
- 主要函数名：`T`, `ln`, `mainImage`, `t`

- bufferReads: 0
- textureSamples: 8
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 15

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png | 0:4sXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer02.png | 0:XsXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer03.png | 0:XdfGR8 |

核心链路：

- `Buffer A/B/C` 使用几乎相同的 solver 代码，但通过 pass 依赖串起来，相当于一帧内做多次状态推进：A 读 B 和 D，C 读 A，B 读 C。
- 状态打包在 `vec4` 中：`xy` 是速度，`z` 是压力，`w` 是 ink / density；最终 image 主要用 `w` 做底色和纹理调制。
- solver 对中心像素和四邻域采样，先按当前位置速度回溯 `U -= u.xy`，再用邻域距离变化估计“粒子互相挤压/拉开”的压力变化。
- 压力梯度 `g = vec2(a.z-c.z, b.z-d.z)` 会反过来更新速度，`Q.z += sum(p)/10` 更新压力，形成 wave-like pressure 与 particle-like advection 的反馈。
- `Buffer D` 只保存当前和上一帧鼠标位置；solver 用点到线段距离 `ln` 在鼠标路径附近注入速度和 ink。
- `Image` pass 从最终 buffer 取状态，利用 ink 值、密度梯度和正弦调色生成紫色/粉色流线，而不是直接显示压力场。

### 教学拆解建议

- 本地 viewer 应测试鼠标拖动路径是否正确写入 `Buffer D`。
- 可以抽取一个“多 buffer 流体状态布局”文档，作为后续 smoke/ink/liquid 生成的基础模板。
- 前端源码入口应优先展示 `buffer_a.glsl` 和 pass graph，而不是只展示 image pass。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

Interactive Fluid Simulation 可作为“Shadertoy 多 buffer 实时流体”的基础案例。它不依赖外部纹理，只依赖反馈顺序和鼠标输入；复刻时优先保留状态打包、三次 solver 推进和鼠标 trail 注入，调色可以后置替换。

学习要点：
- 用 vec4 同时存速度、压力和密度，减少 pass 间数据搬运。
- 一帧内串联多个同构 solver buffer，可以在不写 compute shader 的情况下增加迭代次数。
- 鼠标输入不要只作为圆形 splat，可以用当前点到上一帧点的线段距离注入连续笔触。
- 先求解物理状态，再单独用 image pass 做可视化，便于替换成墨水、烟雾、火焰等不同风格。

练习方向：
- 第一阶段建立 `vec4` 状态调试。`xy` 显示速度方向和长度，`z` 显示压力灰度，`w` 显示 ink/density，并让 Image pass 可以在这些模式间切换。先确认状态布局清楚，再写 solver。
- 第二阶段写单 buffer solver。按当前速度回溯采样，读取四邻域 `A/B/C/D`，计算邻域距离偏离 1 的挤压/拉开趋势，再用压力梯度修正速度。这个版本只推进一次，用来观察状态是否会形成稳定流动。
- 第三阶段串联同构 solver。让 Buffer A/B/C 在一帧内连续推进多次，对比 1 次、2 次、3 次迭代下墨迹卷曲、扩散速度、压力振荡和稳定性。记录多 buffer 顺序对结果的影响，因为移植时 ping-pong 错了会完全变样。
- 第四阶段实现鼠标线段注入。Buffer D 保存当前和上一帧鼠标点，用点到线段距离 `ln()` 连续写入速度与 ink；快速拖动时检查笔触是否连续，而不是断成一串 splat 点。无输入时保留中心 seed 用来观察自演化。
- 第五阶段分离可视化。Image pass 只读取最终状态，用密度、速度梯度或 pressure 做紫粉墨迹；再替换成烟、颜料、火焰、能量流三种风格，验证求解 buffer 与显示 pass 分离后，状态系统可以服务多种外观。
- 第六阶段写物理边界。把它归为视觉流体/压力反馈，不是严格 Navier-Stokes。和 reaction diffusion、标准投影法流体、简单 feedback ink 对照，明确本例可复用的是状态打包、pass 顺序和鼠标 trail 注入。

## 其他信息

### 可复用技巧

- 用 `vec4` 同时存速度、压力和密度，减少 pass 间数据搬运。
- 一帧内串联多个同构 solver buffer，可以在不写 compute shader 的情况下增加迭代次数。
- 鼠标输入不要只作为圆形 splat，可以用当前点到上一帧点的线段距离注入连续笔触。
- 先求解物理状态，再单独用 image pass 做可视化，便于替换成墨水、烟雾、火焰等不同风格。

### 局限

- 这是作者自定义的流体算法，不是严格 Navier-Stokes 求解器；物理真实性应客观看作“视觉可用的压力/粒子反馈”。
- 稳定性和手感依赖分辨率、反馈顺序、注入强度和边界处理；移植到 WebGL/Three.js 时要保留 ping-pong 顺序。
- 没有鼠标输入时主要靠初始几帧中心 seed 演化，静态预览无法代表交互体验。
- no external media dependency detected

### 二次复查记录

这篇适合放在“多 buffer feedback 流体 / 交互墨迹”的章节。它不是标准 Navier-Stokes 投影法，也没有显式散度清除和 Poisson pressure solve；它更像一个把粒子直觉、压力波和纹理反馈压到 RGBA buffer 里的视觉流体。教学时应先讲状态设计，再讲 pass 链路，最后再讲紫色墨迹的显示。

状态打包非常清楚：每个像素的 `xy` 是局部速度，`z` 是压力，`w` 是 ink/density。Buffer A/B/C 使用几乎相同的 solver，让一帧内连续推进多次；Buffer D 只保存鼠标当前点和上一帧点。Image pass 不参与求解，只读取最终状态，用 `w` 和局部梯度做紫粉色流线显示。这种“求解 buffer 与可视化 pass 分离”的结构很适合后续改成烟、火、颜料或能量流。

solver 的核心不是传统流体方程，而是局部邻域反馈。对中心 `U` 和四邻域 `A/B/C/D`，代码先用当前速度回溯位置 `U -= u.xy`，再用邻域距离偏离 1 的程度累积到 `p`，相当于估计粒子被挤压或拉开的趋势；同时用邻居压力差 `g = vec2(a.z-c.z,b.z-d.z)` 形成压力梯度，反过来修正速度。压力通道再和邻域平均混合，形成视觉上稳定的波动和卷曲。

交互注入也值得学习。鼠标不是一个离散圆点 splat，而是用 `ln(U, mouse.xy, mouse.zw)` 计算像素到上一帧鼠标线段的距离，再沿鼠标位移方向注入速度并写入 ink。这样快速拖动时不会断成点列，而是连续笔触。最初几帧中心 seed 则保证无输入时也能看到状态演化。

手册中可把它和 `Reaction Diffusion - 2 Pass` 对照：RD 是单标量场的自反馈图案，本篇是多通道状态和多次 solver pass 的动态场。想做 AI 可调用的“液体/烟雾效果模板”时，这篇的关键可复用点是状态布局、pass 顺序、鼠标线段注入和 image pass 独立着色，而不是把它误认为严格物理流体。

### 质量审计记录

审计结论：这是多 buffer feedback 的交互墨迹/视觉流体案例，源码没有明确统一许可证。它应放在 simulation-fluid-particles 与 multipass-feedback 的交叉章节，重点是状态打包、pass 顺序和鼠标线段注入，而不是把它解释成严格 Navier-Stokes。

教学拆解应先讲状态：`xy` 为速度，`z` 为压力，`w` 为 ink/density；Buffer A/B/C 串联同构 solver，一帧内推进多次；Buffer D 只记录当前和上一帧鼠标点。solver 用邻域距离偏离估计挤压/拉开趋势，用压力差修正速度，用 `ln` 到鼠标线段的距离连续注入速度和 ink。Image pass 只读取最终状态并做紫粉色可视化。

质量边界：这是视觉可用的压力/粒子反馈，不是严格物理流体；无鼠标时静态截图不能代表交互体验，移植时必须保留 ping-pong 顺序。手册中应把它与 reaction-diffusion、feedback ink、标准投影法流体分开。
