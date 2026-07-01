# 20221105_inercia intended one

```yaml
id: cs2GWD
name: 20221105_inercia intended one
author: 0b5vr
source_url: https://www.shadertoy.com/view/cs2GWD
local_folder: assets/love-top-1000/000559-cs2GWD-20221105_inercia_intended_one
render_sample: artifacts/render-samples/cs2GWD-20221105_inercia_intended_one.png
deep_status: reviewed_visual_and_code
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
