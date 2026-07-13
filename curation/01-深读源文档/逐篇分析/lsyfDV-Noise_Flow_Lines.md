# Noise Flow Lines

```yaml
id: lsyfDV
name: Noise Flow Lines
author: Shane
source_url: https://www.shadertoy.com/view/lsyfDV
local_folder: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines
thumbnail: assets/love-top-1000/000139-lsyfDV-Noise_Flow_Lines/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_noise_flow_lines_feedback
```

## 简介

一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。

## 视觉理解

画面是密集的彩色噪声流线，像风场、纤维、毛发或 Perlin noise field 的线积分可视化。线条方向连续但局部有随机扰动，颜色由噪声调色产生，整体是二维程序流场条目。

原始标签包括：noise, line, hair, fur, flow, field, fiber。原始描述是 realtime 渲染 noise flow field lines。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的结构。Common 定义 `distLine()`、`hash22()`、`hash22G()`、`gradN2D()` 和 `fBm()`；其中 `gTime` 是为了绕过 Shadertoy Common tab 不识别 `iTime` 的 workaround。

Buffer A 预计算噪声贴图。它把 `uv` 输入到 `fBm(uv, 6., iTime/1.5)` 得到主流场噪声，把 `(c - .5) * 6.2831 * 2.` 写入 R 通道作为角度；另外用更高尺度的静态 fBm 写入 B/G 相关颜色噪声。作者注释说明某些噪声值会被访问约 300 次，所以预计算很必要。

Image pass 读取 Buffer A 来画线。屏幕先被映射到 `scale = 72 * pow(iResY/450, .333)` 的网格；每个像素只遍历附近 7x7 个 cell，因为每条 strand 会跨多个 cell。每个 cell 有随机偏移 `hash22(o + ip, 64.)*.25`，再连续画 6 段短线：每段从 Buffer A 采样角度，转成 `vec2(cos(a), sin(a))*rl`，用 `distLine()` 得到线段距离，并用 smoothstep 生成细线 alpha。颜色来自额外噪声和 IQ cosine palette，段内用 max blend 减少接缝，cell 间再 additive 累加。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:4dXGR8 |

### 教学拆解建议

- 生成一张“Buffer A 角度图 vs 最终流线图”的对照截图。
- 与 2D Vector Field Flow 交叉引用：一个画箭头，一个画流线。
- 在前端索引中加入 `flow field`, `fiber`, `line rendering`, `precomputed noise buffer`。
- 教学书中和 `Visualizing Curl Noise` 对比：一个画静态重建流线，一个用 curl feedback 积分历史纹理。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。

学习说明：

一个二维噪声流线实时近似方案。它没有真正维护粒子数组，而是用网格 cell 局部重建短线段，并把昂贵的流场角度噪声预先写入 buffer，从而在片元 shader 中画出类似风场纤维的效果。

学习要点：
- 如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。
- 画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。
- 短线段连续推进可以模拟流线积分，但成本固定且易控。
- 对线段层使用 max blend，再对 cell 累加，可以减少连接处过亮或断裂。
- 它不是粒子模拟或严格 LIC，而是固定预算的局部短线段重建。
- Buffer A 的角度图是核心中间产物，前端调试时应单独显示它。

练习方向：
- 先在 Buffer A 中生成一张角度图：把 fBM 标量映射到 `0..TAU`，并用 HSV 或方向色显示 `cos/sin` 方向。这个中间图要单独保存，因为它是最终流线的真正“向量场数据源”。
- 在 Image pass 中把屏幕切成网格 cell，每个 cell 用 hash 给一个局部起点和微小偏移。先只画起点点阵，再画 cell 边界，确认随机偏移不会把线段推到邻域查询范围之外。
- 对每个起点连续采样 6 段方向，每段用 `distLine` 画一条短线，并把段号用颜色渐变显示。这个练习能说明它是固定段数的局部流线重建，不是长期粒子积分。
- 每个像素只遍历附近 7x7 cell，和“全局遍历所有虚拟线段”的朴素版本做成本比较。记录邻域半径变小时的断线问题，以及半径变大时的重复绘制和性能问题。
- 对同一条线段内部使用 max blend，对不同 cell 使用 additive blend，并故意切换成全 additive 或全 max 做对照。观察接缝、过亮、局部断裂如何变化，理解混合策略对线条质量的影响。
- 做一个与真实粒子或 LIC 的对照笔记：本例没有粒子状态、没有长历史积分，优势是成本稳定、实现短；缺点是近看有网格感和局部重复。这个边界要写进学习手册，避免把它误当成流体模拟。
- 做时间一致性测试：缓慢动画化角度场、起点 hash 或线段长度，观察线条是否跳变、断裂或出现网格闪烁。流线类效果不只看静帧，稳定性直接决定它能否用于背景动效。
- 替换向量场数据源：把噪声角度场换成旋涡场、径向场、curl-noise 场和手绘流向贴图，保留同一套短线重建逻辑。这个练习能说明“线条绘制器”和“方向场生成器”是两个可拆模块。
- 前端预览要提供调试模式：角度图、cell id、起点分布、段号渐变和最终合成五种视图。学习者应能直接看到局部邻域查询如何生成看似连续的流线纹理。

### 学习拆解与前端展示补充

- 这篇应作为“固定预算流线重建”来学，而不是粒子模拟或严格 LIC。前端需要先显示 Buffer A 的角度场，因为最终彩色纤维线条只是 Image pass 对这个方向场的局部采样和重建。
- 学习拆解建议分成缓存层和绘制层：Buffer A 生成 fBM 角度与颜色噪声，Image pass 把屏幕切成 cell，只查询附近 cell，并在每个 cell 起点上连续画 6 段短线。这个结构能讲清“为什么多 pass 是性能优化，而不是为了视觉炫技”。
- 线条构建可以做成分段调试：起点分布、cell id、段号渐变、每段方向、`distLine` 距离、max blend 和 additive blend。用户看到这些中间层后，会更容易理解局部短线为什么远看像连续流场。
- 前端应提供与粒子/LIC 的边界说明：没有粒子状态、没有长历史积分、没有真实流体输运；优点是成本稳定、可控，缺点是近看有网格重复和局部断裂。
- 前端展示建议：做成“噪声流线生成器”，左侧显示角度场/颜色噪声 buffer，中间显示 cell 与线段重建，右侧提供邻域半径、段数、线宽、blend 模式、向量场源和时间一致性测试开关。

## 其他信息

### 可复用技巧

- 如果一个噪声值会被多次访问，先做 buffer 预计算，Image pass 只采样结果。
- 画跨 cell 的线段时，遍历邻近 cell 比遍历全局粒子便宜得多。
- 短线段连续推进可以模拟流线积分，但成本固定且易控。
- 对线段层使用 max blend，再对 cell 累加，可以减少连接处过亮或断裂。

### 局限

- 它是网格近似，不是真正的粒子追踪或高精度 LIC，近看会有局部重复和网格感。
- Buffer A 虽然是自输入结构，但主要用途是预计算当前噪声，不是传统时间反馈积累。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### 二次复查记录

Noise Flow Lines 应放在“流场线条渲染 / 预计算噪声角度图”的分支。它不是粒子模拟，也不是严格 line integral convolution；它在每个 cell 局部重建短流线段，并把昂贵的 fBm 角度场提前写到 Buffer A，换取 Image pass 的实时性。

Buffer A 把 `fBm(uv, 6., iTime/1.5)` 转成角度写入 R 通道，同时把更高尺度的静态 fBm 作为颜色噪声写入其他通道。Image pass 把屏幕映射到约 72 格的网格，每个像素只检查附近 7x7 cell。每个 cell 取随机 offset 后，连续 6 次读取角度、转成方向 `vec2(cos(a), sin(a))`，用 `distLine` 把短线段画出来。

这条最适合教“固定预算近似流线”。真正的粒子积分会维护粒子状态，LIC 会沿向量场做较长积分；这里每个像素只看邻近 cell 和固定段数，因此成本稳定、实现短，但会有局部重复和网格结构。对毛发、风场、纤维背景、抽象流线图，它是很实用的近似。

### 质量审计记录

审计结论：这是预计算噪声角度场并在 Image pass 中局部重建短流线的二维流场线条案例，源码没有明确统一许可证。它应放在 foundation.hash-random-noise / flow line rendering 节点，而不是粒子模拟或严格 LIC。

教学拆解应按缓存和绘制两层讲：Buffer A 把昂贵 fBm 结果转成方向角和颜色噪声，避免 Image pass 对同一噪声重复计算；Image pass 把屏幕分成 cell，只遍历附近 7x7 个 cell，每个 cell 从随机偏移开始连续采样 6 段方向，用 `distLine` 绘制短线段，并用 max/additive 混合组织线段和 cell 间亮度。它适合讲“固定预算近似流线”。

质量边界：它不是维护粒子状态的流体，也不是沿向量场长积分的 LIC，近看会有网格与局部重复。手册中应和 `2D Vector Field Flow` 对照：一个画箭头，一个画流线。
