# Swirly Thing

```yaml
id: 4s23WK
name: Swirly Thing
author: Antonalog
source_url: https://www.shadertoy.com/view/4s23WK
local_folder: assets/love-top-1000/000147-4s23WK-Swirly_Thing
thumbnail: assets/love-top-1000/000147-4s23WK-Swirly_Thing/thumbnail.png
render_sample: artifacts/render-samples/4s23WK-Swirly_Thing.png
deep_status: reviewed_visual_and_code_texture_input_cc_by_nc_sa_component
```

## 简介

Curl noise 纹理流动 shader。它用 simplex noise 构造势函数，通过有限差分得到旋转速度场，在 25 次 UV 扭曲和纹理累积中生成绿色油墨式旋涡，是低成本流体感材质的可复用参考。

## 视觉理解

本地截图是绿色、灰白和深黑混合的流体旋涡纹理：画面没有明确物体边界，像一层油墨或烟雾在二维平面上被旋转流场拖拽，局部出现小涡旋和丝状拉伸。视觉目标不是模拟真实 Navier-Stokes 流体，而是用 curl/noise field 把纹理坐标反复 advect 出“流动感”。

原始描述说明它尝试用多种 curl noise 函数做 flowy fluid，并引用 nikat 和 iq 的 noise 代码。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，metadata 声明两张 texture 输入；当前核心采样主要发生在 `iChannel0`。算法结构是：用程序噪声构造二维速度场，再在一段固定步数循环里不断扭曲 UV、采样纹理并累积颜色。

关键路径：

- `pot(pos)` 把 `pos` 与 `iTime` 组成 3D 坐标，叠加 3D simplex noise、二倍频 noise 和低频 2D noise，形成标量势函数。
- `field(pos)` 对 `pot()` 做有限差分：分别采样 x/y 邻域，用 `vec2(-(ny-n), nx-n)/e` 得到近似旋度方向。这是画面旋涡感的核心。
- `mainImage()` 在 25 次循环中反复采样 `iChannel0`，同时用 `field(uv)` 推进 UV，并根据推进长度增加 `lod`，让强变形区域更糊、更像流体拉伸。
- `d` 和 `e` 是两组不同方向/尺度的纹理累积：一组直接采样 `uv+iTime*0.05`，另一组采样 `-uv.yx*3.+iTime*0.0125`，最后按累积亮度混合回主颜色。
- 下半段包含 nikat 的 3D simplex noise 和 iq 风格 2D simplex noise；其中梯度向量又随时间旋转，进一步增强流场变化。

这个样本适合学习“不用 buffer feedback 也能做流体感纹理”的方法：速度场来自 curl noise，历史感来自多步 UV 扭曲和纹理重采样，而不是上一帧状态。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - |

### 教学拆解建议

- 和 `Paint streams`、`strange fluid`、`Suture Fluid` 做“流体感：UV advection vs feedback simulation”对照。
- 抽出 `pot()` / `field()` 成 curl-noise 工具函数，供后续液体玻璃、烟雾和能量流效果复用。
- 检查多步循环里 LOD 递增对移动端性能和模糊感的影响。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

Curl noise 纹理流动 shader。它用 simplex noise 构造势函数，通过有限差分得到旋转速度场，在 25 次 UV 扭曲和纹理累积中生成绿色油墨式旋涡，是低成本流体感材质的可复用参考。

学习要点：
- 用标量势函数的有限差分构造 vec2(-dy, dx)，可以快速得到近似无散度旋转流场。
- 在一个 pass 内多次推进 UV 并累积纹理，能模拟 advect 后的拖影和拉丝感。
- 根据 UV 推进长度增加 LOD，可以压掉强扭曲区域的 aliasing，让流体更柔和。
- 旋转 noise 梯度向量比单纯平移 noise 更容易形成活的涡旋。

练习方向：
- 第一阶段生成标量势函数。用 simplex/fBM 做一张随时间变化的 potential field，分别显示标量势、x/y 梯度、梯度长度和时间变化。先确认涡旋结构来自势函数，不是随机 UV 抖动。
- 第二阶段构造 curl-like 速度。对势函数做有限差分并旋转梯度，得到 `vec2(-dy, dx)`，再和直接使用噪声梯度、纯噪声 offset、固定旋转场做对照，比较环流、发散和拉伸方向。
- 第三阶段显示流场。画速度箭头、流线种子点、速度长度和局部旋转方向，验证它更接近无散度环流。这个阶段不要采样纹理，只看 field。
- 第四阶段在单 pass 内推进 UV。推进 20 次以上并累积纹理采样，记录每次 advect 后的位置、颜色混合和亮度累积；观察拖影和拉丝如何由多步采样构成。
- 第五阶段加入 LOD 控制。根据每次 UV 推进长度逐步提高 LOD，关闭/开启 LOD 递增录屏，观察强扭曲区域 aliasing 如何被模糊压掉，以及画面何时变得过糊。
- 第六阶段测试输入纹理。更换照片、噪声、色带、文字和纯色纹理，记录纹理色彩和频率对最终流体感的影响。这个效果的可复用性很依赖被扭曲的底图。
- 第七阶段和真实 feedback 流体对照。与多 buffer fluid、粒子流线和 reaction diffusion 并排比较：本例没有速度/压力状态，也不与边界或物体交互，只是纹理空间多步变形。
- 第八阶段写复用边界。它是单 pass curl-noise UV advection 配方，适合绿色油墨、魔法流体、能量纹理和转场背景；同时保留 simplex noise 组件的 CC BY-NC-SA 许可提醒。
- 增加 curl-field inspector。显示 `pot(pos)` 标量势、x/y 有限差分、`vec2(-dy,dx)` 速度、速度长度、流线和局部旋转方向。
- 做 UV advection timeline。逐步显示 25 次循环中的 uv 位置、field 推进量、纹理采样、`lod` 递增、`d/e` 两组颜色累积和最终混合。
- 建输入纹理对照。切换照片、噪声、色带、文字、纯色和不同 mip 行为，说明最终“流体感”依赖被扭曲内容的频率与色彩。
- 做 visual-flow vs feedback-fluid 对照。并排展示单 pass curl-noise 重采样、多 buffer 速度反馈、粒子流线和真实边界交互差异。
- 前端展示建议：提供 potential/curl field viewer、UV-advection step timeline、LOD/aliasing compare、input-texture swapper、feedback-fluid comparison、CC BY-NC-SA component badge 和“视觉流动纹理非物理流体模拟”提示。

## 其他信息

### 可复用技巧

- 用标量势函数的有限差分构造 `vec2(-dy, dx)`，可以快速得到近似无散度旋转流场。
- 在一个 pass 内多次推进 UV 并累积纹理，能模拟 advect 后的拖影和拉丝感。
- 根据 UV 推进长度增加 LOD，可以压掉强扭曲区域的 aliasing，让流体更柔和。
- 旋转 noise 梯度向量比单纯平移 noise 更容易形成活的涡旋。

### 局限

- 源码包含 Nikita Miropolskiy simplex noise 的 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 组件，复用时要按该组件限制处理。
- 它不是物理流体模拟，没有速度/压力状态，也不会和边界或物体交互。
- 视觉强依赖输入纹理色彩；换纹理后流体观感会明显变化。
- 第二张 texture 在本地 metadata 中存在，但当前源码关键路径主要采样 `iChannel0`，移植时要确认通道是否真的需要。

### 二次复查记录

这篇应归入“单 pass 流体感纹理 / curl-noise advection”，而不是严格 fluid simulation。它没有速度场 buffer、压力投影、边界条件或上一帧状态；所有“流动历史感”都来自同一帧内 25 次 UV 推进和纹理重采样。教学上应把它当作“低成本液态玻璃、烟雾、能量纹理”的配方，而不是 Navier-Stokes 入门。

核心关系非常清楚：`pot(pos)` 是标量势函数，叠加带时间维度的 3D simplex noise、二倍频 noise 和低频 2D noise；`field(pos)` 在 x/y 两个方向对 `pot` 做有限差分，然后返回 `vec2(-(ny-n), nx-n)/e`。这个 90 度旋转的梯度近似 curl field，视觉上会产生环流和涡旋，而不是简单的坐标抖动。源码里 noise 的随机梯度还随时间旋转，所以流场本身也有活性。

`mainImage()` 的 25 次循环是效果成立的第二层：每一步先采样当前 `uv` 和旋转过的 `-uv.yx*3.` 两组纹理，把颜色累积到 `d/e`，再用 `field(uv)*.00625*.5` 推进 UV。`lod += length(new_uv)*5.` 是一个小但很实用的抗锯齿处理，强扭曲处自动采更模糊的 mip，使拉丝区域更柔和。最后主纹理、直接累积和旋转累积按亮度混合，得到油墨/烟雾一样的层次。

这篇的独特亮点是“用空间重采样制造时间感”。它没有真实反馈，所以不会保存用户交互、不会绕开障碍物，也不会产生守恒的流体运动；但正因为没有反馈，它移植简单、稳定、便宜。学习时可以先用它掌握 curl-noise 纹理扭曲，再和多 buffer fluid shader 对照，理解什么时候需要真实状态，什么时候只需要视觉上的流动。

### 质量审计记录

审计结论：这是单 pass curl-noise UV advection 的流体感纹理案例，包含 CC BY-NC-SA 3.0 噪声组件并依赖外部纹理。它应放在“视觉流动感”章节，而不是物理流体模拟章节。

教学拆解应围绕 `pot -> field -> main loop`：`pot` 用带时间维度的 simplex/低频噪声构造标量势函数，`field` 对势函数做有限差分并旋转梯度得到近似无散度流场，`mainImage` 在 25 次循环中推进 UV、采样纹理、累积颜色并按推进长度增加 LOD。这样产生拖影和拉丝，但没有上一帧状态。

质量边界：无速度/压力场、无边界交互、无反馈存储；视觉强依赖输入纹理和 mip 行为。手册中应与真实多 buffer fluid shader 对照，说明何时只需要 curl-noise 视觉配方。
