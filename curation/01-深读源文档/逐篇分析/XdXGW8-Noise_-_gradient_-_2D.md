# Noise - gradient - 2D

```yaml
id: XdXGW8
name: Noise - gradient - 2D
author: iq
source_url: https://www.shadertoy.com/view/XdXGW8
local_folder: assets/love-top-1000/000149-XdXGW8-Noise_-_gradient_-_2D
thumbnail: assets/love-top-1000/000149-XdXGW8-Noise_-_gradient_-_2D/thumbnail.jpg
render_sample: artifacts/render-samples/XdXGW8-Noise_-_gradient_-_2D.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 `lsf3WH` 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。

## 视觉理解

本地截图和 value noise 教学条目结构一致：左侧是单层 2D gradient noise，右侧是 4 octave fBM 结果，中间有黑色分隔线。左侧比 value noise 更连续、更少块状台阶，右侧呈现柔和的灰度云状纹理。

它应归入 procedural-noise、shader-fundamentals 和 visual-composition。这个条目的重点是“格点随机向量 + 点积 + 插值”，不是 Perlin 具体实现本身，也不是分形几何场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。`grad(ivec2 z)` 对格点生成随机梯度方向，默认使用 Perlin-style 的 8 个离散方向，也保留了用 `cos/sin` 生成随机向量的替代分支。`noise(vec2 p)` 找到当前点所在格子，对四个角点分别计算随机梯度与局部位移向量的 dot product，再用 cubic smoothstep 插值。

`mainImage` 的展示逻辑与 value noise 对照条目一致。左侧直接显示 `noise(32.0*uv)`，右侧用旋转缩放矩阵把同一 noise 叠成 4 层 fBM。`iTime*0.25` 让纹理缓慢平移，便于观察信号连续性。

和 value noise 相比，它不是在格点存随机标量再插值，而是在格点存随机方向，并根据采样点相对角点的位置做投影。因此单层图案更少棋盘块感，但成本也更高。

### 教学拆解建议

- 在噪声章节做 value noise 与 gradient noise 的逐项对照表。
- 补一张单 cell 四角 gradient 与位移点积的示意图。
- 后续把 `XsX3zB 3d simplex noise` 接到同一学习链路里。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 `lsf3WH` 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。

学习要点：
- Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。
- Perlin-style 离散梯度方向可以避免昂贵三角函数。
- 同一套分屏展示方式能快速比较 value noise、gradient noise 和 fBM。
- octave 之间使用旋转缩放矩阵，能降低轴向重复和网格感。

练习方向：
- 第一阶段画单个 cell。显示四个角的随机梯度方向、采样点到角点的位移向量、局部坐标和 cell 边界；把方向 hash、位移向量和局部坐标分开显示。
- 第二阶段实现点积贡献。计算 `dot(gradient, displacement)`，单独显示四个角贡献、正负分布和局部等值线，理解 gradient noise 与 value noise 随机标量插值的根本差别。
- 第三阶段插值四角贡献。用 cubic、quintic smootherstep 和线性权重分别插值，对比导数连续性、块感、法线/bump 使用时的接缝问题；把插值曲线画在旁边。
- 第四阶段做左右分屏。左半显示单 octave gradient noise，右半显示 4 octave fBM；每层用旋转缩放矩阵减少轴向重复。单独输出每个 octave 的贡献，避免 fBM 成为黑箱。
- 第五阶段和 value noise 对照。使用同样频率、octave 和调色，比较成本、连续性、块状感、方向伪影，以及它们用于云、bump、domain warp、地形高度时的差异。
- 第六阶段测试梯度方向集合。比较连续随机方向、离散 Perlin-style 梯度方向和劣质 hash 方向，观察各向同性、网格感和性能。梯度方向质量直接影响噪声质量。
- 第七阶段做应用小练习。把 gradient noise 用作 bump height、domain warp 输入、云密度、火焰扰动和材质粗糙度，记录何时它比 value noise 更合适。
- 第八阶段写基础定位。把它作为噪声学习链路基础节点，连接 3D simplex、curl noise、domain warp 和程序材质；本例是 MIT 最小教学实现，不是完整噪声库。

## 其他信息

### 可复用技巧

- Gradient noise 的核心不是随机值，而是格点随机方向与局部位移的 dot product。
- Perlin-style 离散梯度方向可以避免昂贵三角函数。
- 同一套分屏展示方式能快速比较 value noise、gradient noise 和 fBM。
- octave 之间使用旋转缩放矩阵，能降低轴向重复和网格感。
- 噪声教学条目应记录“基础信号”和“fBM 组合”两层用途。

### 局限

- 只输出灰度噪声，没有展示如何接材质、法线、domain warp 或地形高度。
- 使用 cubic 插值，源码也提示可以换成 quintic smoothstep 获得更平滑导数。
- 不是完整现代 Perlin/Simplex 噪声库，只是最小教学实现。
- 本条目已完成源码和本地截图复核，源码声明 MIT 许可证。

### 复核证据

- 本地截图：`artifacts/render-samples/XdXGW8-Noise_-_gradient_-_2D.png`
- 本地源码：`assets/love-top-1000/000149-XdXGW8-Noise_-_gradient_-_2D/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇应和 `lsf3WH` 的 value noise 成对放进“程序噪声基础”。value noise 在格点上存随机标量再插值，gradient noise 则在格点上存随机方向，并把随机方向与当前点到格点的位移做 dot product。这个差异是它比 value noise 更连续、更少块状感的根本原因。

源码里 `grad(i+corner)` 和 `f-corner` 的点积是核心，后面的 `mix` 和插值曲线只是把四个角贡献平滑组合起来。教学时应让读者先画出一个 cell 的四个角梯度，再理解为什么采样点移动时，点积会形成平滑变化的局部坡面。

右侧 fBM 继续说明“基础噪声”和“可用自然纹理”之间还有 octave 组合这一步。它不是单独的完整材质，而是 noise family 的第二个基础砖块，适合后续连接地形、云、火、材质 bump 和 domain warp。

### 质量审计记录

审计结论：这是 2D gradient noise 的基础教学样本，源码为 MIT。它应与 value noise 成对放在程序噪声基础章节，用来说明随机标量插值和随机梯度点积的差别。

教学拆解应从单 cell 四角开始：每个格点生成随机方向，采样点到角点的位移与方向做 dot product，四个角贡献再经过插值混合。右侧 fBM 则展示同一基础信号如何通过多 octave、旋转缩放坐标和递减权重成为自然纹理。

质量边界：这是灰度噪声教学，不是完整材质或现代噪声库；cubic 插值导数连续性有限。手册中应补 value/gradient 对照表和单 cell 梯度示意。
