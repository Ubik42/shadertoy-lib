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

## 视觉判断

本地截图可信。画面像一大片程序化电子设备/合成器控制台：方形面板、旋钮、LED 点阵数字、滑轨和按钮组成倾斜的“机器城市”。画面标签显示有 musicstream 输入，但主体视觉是 SDF/程序几何。

## 代码理解

单 Image pass。`pcg3d/pcg3df` 为网格单元生成稳定随机；`lofi/lofir` 把坐标量化到低精度格点；`sdbox` 是大量面板、槽位、按钮的基础。`map(p, grid)` 根据随机哈希选择当前 cell 的模块类型：小旋钮、大旋钮、点阵屏、滑条、插孔、长条设备等，并返回距离与材质颜色。主函数做 raymarch、差分法线 `nmap`、LED 发光叠加和斜向光照。

它的核心不是“单个物体建模”，而是一个模块化设备生成器：每个格子用随机种子决定组件组合，因此大面积重复但不单调。

## 重写简介

一个 livecoding/音乐主题的程序化电子控制台 shader。它把平面切成随机格子，每格用 SDF 组合旋钮、屏幕、滑条、插孔和点阵 LED，通过量化坐标、PCG 随机和 raymarch 光照形成密集的合成器/设备景观。适合学习模块化 SDF 资产生成和程序控制台美术。

## 可复用技巧

- 网格 cell 加稳定 hash，适合生成大量相似但不重复的部件。
- `lofi/lofir` 坐标量化可以快速做像素屏、滑轨刻度和工业面板。
- SDF 设备组件可按材质色和发光项分开返回。
- 音乐输入可以作为氛围标签，即使视觉主体不强依赖音频。

## 局限

- 场景是面板集合，没有真实电子逻辑或交互。
- 组件类型高度定制，扩展需要继续补模块。
- 远景密度高，局部细节依赖固定视角。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、missing musicstream、media-runtime-audit 和复杂模块化 SDF；需要确认外部音频是否参与画面，以及是否只是氛围标签。
- Pass / 状态结构：单 Image pass。`dogrid` 沿射线切换当前设备格子，`pcg3df` 给 cell 稳定随机，`map(p, grid)` 按格子类型生成 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等 SDF 面板模块；主循环在 cell boundary 和 SDF 距离之间取较小步长，命中后用 `nmap` 做法线，用材质编号区分面板、LED、旋钮和发光。
- 资源判断：没有模型或贴图资源；外部 musicstream ch0 被实际采样，`texture(iChannel0, vec2(march.grid.h.z,0)).x` 驱动 LED 条的点亮高度。缺音频时主体控制台仍能渲染，但部分音频响应会退化成 fallback 或静态表现。
- 当前预览问题：静帧可信；资源缺口集中在音频流，不影响模块化 SDF 结构判断。
- 后续排查动作：导出有 synthetic FFT 和无音频两种对照；知识库拆“grid-cell procedural device generator”“audio-driven LED material channel”“cell boundary stepping for panel fields”三个条目。

## 质量审计记录

本轮复核把它稳定归入“模块化 SDF 设备生成器”，并保留“musicstream 驱动材质通道”的副标签。样张是大量控制台模块构成的倾斜设备平面；源码里 `dogrid()`、`pcg3df()`、`map()`、`sdbox()` 和 `lofi/lofir` 才是主体结构。

它的独特学习点是 cell boundary stepping 与 SDF marching 的结合：射线既要沿网格单元边界前进，也要按当前单元内的设备 SDF 距离前进。每个 cell 用稳定 PCG 随机选择 speaker、EQ、kaosspad、knob、fader、button、meter、jack 等模块，形成“大量相似但不重复”的电子设备景观。

音频判断也已校准：metadata 的 ch0 是 `musicstream`，源码实际用 `texture(iChannel0, vec2(march.grid.h.z,0)).x` 驱动 LED/仪表高度。缺少外部音频时主体控制台仍成立，但 LED 响应会退化。本地源码未见明确开源许可文本，知识库中按学习分析归档。
