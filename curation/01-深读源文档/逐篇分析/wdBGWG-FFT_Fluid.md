# FFT Fluid

```yaml
id: wdBGWG
name: FFT Fluid
author: rory618
source_url: https://www.shadertoy.com/view/wdBGWG
local_folder: assets/love-top-1000/000145-wdBGWG-FFT_Fluid
thumbnail: assets/love-top-1000/000145-wdBGWG-FFT_Fluid/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_fft_spectral_fluid
manual_focus: spectral_fluid_fft_pipeline
```

## 简介

FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。

## 视觉理解

缩略图是黑白灰度的烟雾/纤维状流场：大片细丝被流动拉伸，中间有一条更亮的竖向涡带，左右两侧像扩散中的烟羽或染料。它不是太空、行星或星云题材；视觉上应按“灰度流体/烟雾纹理/频域流体模拟”理解。

原始标签包括：fluid、diffusion、advection、fourier、greyscale、multipass。原始描述也明确说明：扩散与质量守恒在频域完成，平流在空间域完成，Space 键可切换 FFT 视图。

本地没有生成 本地样张，因此当前视觉判断主要依赖缩略图、metadata 和源码。后续前端若要展示，应补一组正常视图与 FFT 频谱视图截图。

## 代码理解与教学拆解

### 当前代码阅读

这是多 buffer 的 spectral fluid / FFT 流体实验。Common 提供复数运算和 FFT 分解控制：`FFT_DIR` 在 FORWARD/BACKWARD 间按帧切换，`setRadix()` 设置 x/y 方向分块尺寸，`cprod()`、`cis()`、`cexp()` 负责复数乘法和旋转因子。它不是 raymarch/SDF，也不是材质 shading 作品。

四个 buffer 共同执行分解 FFT 管线：Buffer A 做 x 方向第一段变换，Buffer B 做 x 方向合并，Buffer C 做 y 方向第一段变换，Buffer D 做 y 方向合并和流体步骤。由于作者复用了所有 buffer 的 forward/backward 两套流程，运行速度标注为 30fps。

流体逻辑集中在 Buffer D。FORWARD 阶段拿到频域速度后执行扩散衰减、去散度/不可压投影和可选长度保持；BACKWARD 阶段回到空间域并允许鼠标/键盘注入扰动。Image pass 在正常空间视图和 FFT 频谱视图之间切换显示。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:keyboard /presets/tex00.jpg<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 2:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |

### 教学拆解建议

- 先讲数据含义：`xy/zw` 两组通道承载需要做 FFT 的场量，`FFT_DIR` 按帧在 forward/backward 间切换，所以一次模拟步跨两帧。
- 再讲四步 FFT：A/B 处理 x 方向的 minor/major 分解，C/D 处理 y 方向的 minor/major 分解；`setRadix()` 根据分辨率拆 `x_N0/x_N1/y_N0/y_N1`。
- 再讲复数运算：`vec2` 是复数，`cprod()` 做复乘，`W(i,n)=cexp(...)` 是 twiddle factor；宏 `SUM` 在每个像素上求对应 DFT bin。
- 最后讲流体：Buffer D 的 forward 阶段在频域做扩散衰减和速度场去散度，backward 阶段回到空间域并用鼠标注入速度扰动。Space 键切换的是频谱调试视图。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。

学习要点：
- 复杂频域算法可以拆成多个 buffer pass，每个 pass 负责一个方向或一个 radix 阶段。
- GLSL 中用 vec2 表示复数，再用 cprod/cexp 实现 FFT twiddle factor。
- 对流体扩散和不可压投影，频域处理可以比空间域 Jacobi 迭代更直接。
- 给前端同时展示空间视图和 FFT 视图，有助于理解“频域处理、空间域平流”的分工。

练习方向：
- 第一阶段建立复数与 FFT 基础。用 `vec2`、`cprod`、`cexp/cis` 写小尺寸 1D DFT/FFT 调试 pass，显示实部、虚部、幅度谱和反变换恢复误差。
- 第二阶段画清多帧调度。把 `FFT_DIR`、FORWARD/BACKWARD、`setRadix()` 分块尺寸和当前帧状态整理成表，说明一次模拟步为什么跨多个 buffer/帧推进。
- 第三阶段拆四个 buffer。把 x 方向 minor/major、y 方向 minor/major 变换拆到 A/B/C/D，记录每个 pass 的输入、输出、采样坐标和当前处于空间域还是频域。
- 第四阶段做频域流体操作。在频域加入扩散衰减和不可压投影，单独显示速度谱、投影前散度、投影后散度和高频衰减，确认 spectral 方法处理质量守恒的入口。
- 第五阶段回到空间域交互。做鼠标扰动、平流和染料显示，用 Space 在普通流场与 FFT 频谱视图间切换，观察频域处理如何影响空间烟雾。
- 第六阶段做正确性检查。用一个已知低频速度场做输入，经过 forward FFT、频域操作和 backward FFT 后，比较恢复误差、能量衰减和散度变化。这个练习能避免只看画面像烟雾，却不知道 FFT 管线是否正确。
- 第七阶段与空间域 Jacobi fluid 对照。用同样的鼠标扰动跑一版空间域压力投影，再比较频域投影在步数、边界处理、稳定性和视觉扩散上的差异。重点是理解 spectral 方法的工程约束，不是证明某一类绝对更好。
- 第八阶段写算法边界。把它作为 Shadertoy 多 pass 频域计算管线，而不是漂亮烟雾；前端应补正常流场和 FFT 频谱两类预览，并明确它依赖 keyboard、多 buffer 调度和状态帧推进。

## 其他信息

### 可复用技巧

- 复杂频域算法可以拆成多个 buffer pass，每个 pass 负责一个方向或一个 radix 阶段。
- GLSL 中用 `vec2` 表示复数，再用 `cprod`/`cexp` 实现 FFT twiddle factor。
- 对流体扩散和不可压投影，频域处理可以比空间域 Jacobi 迭代更直接。
- 给前端同时展示空间视图和 FFT 视图，有助于理解“频域处理、空间域平流”的分工。

### 局限

- 当前没有本地样张，只能以缩略图和源码为准；后续应补正常流场视图和 FFT view。
- 代码是算法实验，视觉调色很克制，不适合作为“漂亮烟雾材质”直接参考。
- FFT 拆 pass 对 buffer 顺序、帧奇偶和分辨率约束敏感，改动前必须先理解 `FFT_DIR` 与 `setRadix()`。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是多 buffer 的频域流体模拟，不是星云类视觉。A/B/C/D 四个 buffer 共同完成分解 FFT 管线，Image pass 负责在空间视图和 FFT 视图之间切换显示。
- 关键实现：Common 里用 `FFT_DIR` 按帧在 FORWARD/BACKWARD 之间切换，`setRadix` 按分解因子设置 x/y major/minor DFT 尺寸，`cprod`、`cis`、`cexp` 负责复数乘法和旋转因子。Buffer A/B/C/D 分别处理 x 方向分块、x 方向合并、y 方向分块、y 方向合并。
- 流体步骤：描述和源码一致，扩散和质量守恒在频域完成，平流在空间域完成；Buffer D 在 forward 阶段对频域速度做衰减、去散度/投影和可选长度保持，backward 阶段用鼠标向速度场注入扰动。Space 键切换 FFT 频谱视图。
- 学习价值：适合作为“在 Shadertoy buffer 里实现 FFT / spectral fluid”的稀有样本。后续研究频域扩散、不可压投影、四步 FFT pipeline、shader 内复数运算时优先索引。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是灰度烟雾/纤维状流场，没有行星、卫星或太空结构；旧摘要里的“太空、星云或天体视觉效果”是自动分类误判。
- 分类结论：视觉主分类应是“抽象与图案 / 噪声纹理”或“灰度流体纹理”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。它的关键教学点是 spectral fluid，而不是宇宙题材。
- 源码证据：Common 的 `FFT_DIR`、`setRadix()`、`cprod()`、`cis()`、`cexp()` 构成 FFT 基础；Buffer A/B/C/D 分别处理 x/y 方向分块与合并；Buffer D 在 FORWARD 阶段做频域衰减、去散度/投影，在 BACKWARD 阶段回到空间域并处理扰动输入；Image 支持 FFT 视图切换。
- 运行能力：依赖 keyboard 和多级反馈 buffer；当前缺本地样张，应补正常流场与 FFT 频谱两张参考图。
- 教学定位：放在“频域流体/算法工程”小节。读者不应把它当漂亮烟雾 shader，而应把它当 Shadertoy 多 pass 计算管线案例。
