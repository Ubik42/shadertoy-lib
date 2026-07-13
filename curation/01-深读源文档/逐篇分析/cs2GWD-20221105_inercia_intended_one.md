# 20221105_inercia intended one

```yaml
id: cs2GWD
name: 20221105_inercia intended one
author: 0b5vr
source_url: https://www.shadertoy.com/view/cs2GWD
local_folder: assets/love-top-1000/000559-cs2GWD-20221105_inercia_intended_one
render_sample: artifacts/render-samples/cs2GWD-20221105_inercia_intended_one.png
deep_status: reviewed_visual_and_code_musicstream_sdf_device_generator_quality
```

## 简介

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

## 视觉理解

本地截图可信。画面像一大片程序化电子设备/合成器控制台：方形面板、旋钮、LED 点阵数字、滑轨和按钮组成倾斜的“机器城市”。画面标签显示有 musicstream 输入，但主体视觉是 SDF/程序几何。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`pcg3d/pcg3df` 为网格单元生成稳定随机；`lofi/lofir` 把坐标量化到低精度格点；`sdbox` 是大量面板、槽位、按钮的基础。`map(p, grid)` 根据随机哈希选择当前 cell 的模块类型：小旋钮、大旋钮、点阵屏、滑条、插孔、长条设备等，并返回距离与材质颜色。主函数做 raymarch、差分法线 `nmap`、LED 发光叠加和斜向光照。

它的核心不是“单个物体建模”，而是一个模块化设备生成器：每个格子用随机种子决定组件组合，因此大面积重复但不单调。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM。难度 4，定位：案例样本。

学习说明：

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

学习要点：
- 主体是模块化 SDF 设备生成器：`dogrid()` 管 cell traversal，`pcg3df()` 给每个格子稳定随机，`map()` 按格子类型组合设备模块。
- 每个 cell 可生成 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等组件，形成大面积相似但不重复的控制台。
- `lofi/lofir` 坐标量化适合做 LED 点阵、滑轨刻度、低精度屏幕和工业面板边缘。
- raymarch 步长需要同时受当前格子内 SDF 距离和到下一个 cell 边界的距离约束，避免跨格漏掉小组件。
- musicstream 被实际采样驱动 LED/仪表高度；缺音频时主体控制台仍成立，但音频响应材质会退化。

练习方向：
- 做一个网格 cell 设备生成器：每格用稳定 PCG hash 选择 knob、fader、button、meter、jack、speaker 等模块；调试显示 cell id、模块类型和随机参数。
- 给 `map()` 返回 distance、材质 id、emission 和音频响应权重四类信息，先用调试色确认面板、LED、旋钮、金属和发光分支。
- 实现 cell boundary stepping：步长取当前格子内 SDF 距离和到下一个 cell 边界距离的较小值；对比普通 sphere tracing 跨格漏掉小组件的问题。
- 用 `lofi/lofir` 做 LED 点阵、滑轨刻度、低精度屏幕和工业面板边缘，比较量化前后的工业感、可读性和 aliasing。
- 接入 synthetic FFT 或 musicstream 采样驱动仪表高度、LED 条和 EQ 点阵，同时保留无音频 fallback；导出有音频/无音频对照图。
- 做模块密度扫描。分别增加 knob、fader、button、meter 的概率，观察画面从稀疏控制台到密集电子墙的变化。这个练习能说明随机生成器需要控制分布，而不是只随机选择模块。
- 单独输出音频响应 mask。让受 musicstream 驱动的 LED/仪表变成红色，非音频发光变成蓝色，确认哪些视觉元素真的依赖音频输入。无音频 fallback 应让控制台主体仍成立。
- 教学中归为“grid-cell procedural device generator + audio-driven material channel”，不是完整电子逻辑或真实交互设备。分类要标注 musicstream 输入会影响材质通道，但不是 Sound pass 合成声音。

### 学习拆解与前端展示补充

- 增加 grid-device generator inspector。显示 cell id、PCG 随机值、模块类型、旋钮/滑条/按钮/仪表/jack/speaker 参数和当前 cell 边界。
- 做 cell-boundary stepping debug。比较普通 sphere tracing 与 `dogrid` 边界步进，显示当前格内 SDF 距离、到下一个 cell 的距离和跨格漏小组件风险。
- 建 audio-material channel panel。单独输出 musicstream 采样、synthetic FFT、LED/EQ/仪表高度、音频响应 mask 和无音频 fallback。
- 做 lofi-quantization atlas。展示 `lofi/lofir` 对 LED 点阵、滑轨刻度、低精度屏幕、工业面板边缘和 aliasing 的影响。
- 前端展示建议：提供 cell/module hover inspector、device-type toggles、cell-boundary step visualizer、material/emission/audio masks、synthetic-vs-real FFT comparison、module-density sliders、musicstream dependency badge 和“模块化 SDF 电子控制台生成器非真实交互设备逻辑”提示。

## 其他信息

### 可复用技巧

- 网格 cell 加稳定 hash，适合生成大量相似但不重复的部件。
- `lofi/lofir` 坐标量化可以快速做像素屏、滑轨刻度和工业面板。
- SDF 设备组件可按材质色和发光项分开返回。
- 音乐输入可以作为氛围标签，即使视觉主体不强依赖音频。

### 局限

- 场景是面板集合，没有真实电子逻辑或交互。
- 组件类型高度定制，扩展需要继续补模块。
- 远景密度高，局部细节依赖固定视角。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、缺少音乐流、媒体运行时审计和复杂模块化 SDF；需要确认外部音频是否参与画面，以及是否只是氛围标签。
- Pass / 状态结构：单 Image pass。`dogrid` 沿射线切换当前设备格子，`pcg3df` 给 cell 稳定随机，`map(p, grid)` 按格子类型生成 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等 SDF 面板模块；主循环在 cell boundary 和 SDF 距离之间取较小步长，命中后用 `nmap` 做法线，用材质编号区分面板、LED、旋钮和发光。
- 资源判断：没有模型或贴图资源；外部 musicstream ch0 被实际采样，`texture(iChannel0, vec2(march.grid.h.z,0)).x` 驱动 LED 条的点亮高度。缺音频时主体控制台仍能渲染，但部分音频响应会退化成 fallback 或静态表现。
- 预览边界：静帧可信；资源缺口集中在音频流，不影响模块化 SDF 结构判断。
- 调试建议：导出有 synthetic FFT 和无音频两种对照；知识库拆“grid-cell procedural device generator”“audio-driven LED material channel”“cell boundary stepping for panel fields”三个条目。

### 质量审计记录

本轮复核把它稳定归入“模块化 SDF 设备生成器”，并保留“musicstream 驱动材质通道”的副标签。样张是大量控制台模块构成的倾斜设备平面；源码里 `dogrid()`、`pcg3df()`、`map()`、`sdbox()` 和 `lofi/lofir` 才是主体结构。

它的独特学习点是 cell boundary stepping 与 SDF marching 的结合：射线既要沿网格单元边界前进，也要按当前单元内的设备 SDF 距离前进。每个 cell 用稳定 PCG 随机选择 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等模块，形成“大量相似但不重复”的电子设备景观。

音频判断也已校准：metadata 的 ch0 是 `musicstream`，源码实际用 `texture(iChannel0, vec2(march.grid.h.z,0)).x` 驱动 LED/仪表高度。缺少外部音频时主体控制台仍成立，但 LED 响应会退化。本地源码未见明确开源许可文本，知识库中按学习分析归档。
