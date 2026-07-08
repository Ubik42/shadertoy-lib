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
draft_source: curation/generated/shaders/wdBGWG-FFT_Fluid.md
```

## 视觉判断

缩略图是黑白灰度的烟雾/纤维状流场：大片细丝被流动拉伸，中间有一条更亮的竖向涡带，左右两侧像扩散中的烟羽或染料。它不是太空、行星或星云题材；视觉上应按“灰度流体/烟雾纹理/频域流体模拟”理解。

原始标签包括：fluid、diffusion、advection、fourier、greyscale、multipass。原始描述也明确说明：扩散与质量守恒在频域完成，平流在空间域完成，Space 键可切换 FFT 视图。

本地没有生成 render sample，因此当前视觉判断主要依赖缩略图、metadata 和源码。后续前端若要展示，应补一组正常视图与 FFT 频谱视图截图。

## 代码理解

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

## 重写简介

FFT Fluid 是一个在 Shadertoy 多 buffer 中实现的频域流体模拟。它用四个 buffer 拆分 FFT，把扩散和不可压投影放到频域处理，再回到空间域做平流与扰动输入，最后显示灰度烟雾/染料式流场或 FFT 频谱视图。它适合作为“spectral fluid / shader 内 FFT / 频域扩散与投影”的稀有学习样本。

## 可复用技巧

- 复杂频域算法可以拆成多个 buffer pass，每个 pass 负责一个方向或一个 radix 阶段。
- GLSL 中用 `vec2` 表示复数，再用 `cprod`/`cexp` 实现 FFT twiddle factor。
- 对流体扩散和不可压投影，频域处理可以比空间域 Jacobi 迭代更直接。
- 给前端同时展示空间视图和 FFT 视图，有助于理解“频域处理、空间域平流”的分工。

## 局限

- 当前没有本地 render sample，只能以缩略图和源码为准；后续应补正常流场视图和 FFT view。
- 代码是算法实验，视觉调色很克制，不适合作为“漂亮烟雾材质”直接参考。
- FFT 拆 pass 对 buffer 顺序、帧奇偶和分辨率约束敏感，改动前必须先理解 `FFT_DIR` 与 `setRadix()`。

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是多 buffer 的频域流体模拟，不是星云类视觉。A/B/C/D 四个 buffer 共同完成分解 FFT 管线，Image pass 负责在空间视图和 FFT 视图之间切换显示。
- 关键实现：Common 里用 `FFT_DIR` 按帧在 FORWARD/BACKWARD 之间切换，`setRadix` 按分解因子设置 x/y major/minor DFT 尺寸，`cprod`、`cis`、`cexp` 负责复数乘法和旋转因子。Buffer A/B/C/D 分别处理 x 方向分块、x 方向合并、y 方向分块、y 方向合并。
- 流体步骤：描述和源码一致，扩散和质量守恒在频域完成，平流在空间域完成；Buffer D 在 forward 阶段对频域速度做衰减、去散度/投影和可选长度保持，backward 阶段用鼠标向速度场注入扰动。Space 键切换 FFT 频谱视图。
- 学习价值：适合作为“在 Shadertoy buffer 里实现 FFT / spectral fluid”的稀有样本。后续研究频域扩散、不可压投影、四步 FFT pipeline、shader 内复数运算时优先索引。

## 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是灰度烟雾/纤维状流场，没有行星、卫星或太空结构；旧摘要里的“太空、星云或天体视觉效果”是机器草稿误判。
- 分类结论：视觉主分类应是“抽象与图案 / 噪声纹理”或“灰度流体纹理”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。它的关键教学点是 spectral fluid，而不是宇宙题材。
- 源码证据：Common 的 `FFT_DIR`、`setRadix()`、`cprod()`、`cis()`、`cexp()` 构成 FFT 基础；Buffer A/B/C/D 分别处理 x/y 方向分块与合并；Buffer D 在 FORWARD 阶段做频域衰减、去散度/投影，在 BACKWARD 阶段回到空间域并处理扰动输入；Image 支持 FFT 视图切换。
- 运行能力：依赖 keyboard 和多级反馈 buffer；当前缺本地 render sample，应补正常流场与 FFT 频谱两张参考图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wdBGWG-FFT_Fluid.md`
- Local folder: `assets/love-top-1000/000145-wdBGWG-FFT_Fluid`
- Thumbnail: `assets/love-top-1000/000145-wdBGWG-FFT_Fluid/thumbnail.jpg`
