# Cubescape

```yaml
id: Msl3Rr
name: Cubescape
author: iq
source_url: https://www.shadertoy.com/view/Msl3Rr
local_folder: assets/love-top-1000/000497-Msl3Rr-Cubescape
render_sample: artifacts/render-samples/Msl3Rr-Cubescape.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是低角度望向远处的方块地景，许多圆角方块铺成网格，有木色/石色材质和强光阴影。它像音乐响应的立方体城市/地毯。

## 代码理解

单 Image pass，输入 texture 和 music。`mapH` 根据 2D cell 位置和音频频段生成每个格子的高度、材质/随机值；`trace` 先在 xz 平面的规则网格中做 2D DDA 遍历，找到可能命中的 cell，再在 cell 内对 rounded box 做 raymarch。这比全场景盲目 raymarch 高效。

命中后 `calcNormal`、`softshadow`、`doLighting` 计算光照；`texcube` 三平面采样给方块表面加材质纹理。代码还提供 `mainVR`，可用于 VR 入口。

## 重写简介

一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。

## 可复用技巧

- 大量重复 SDF 物体可先用 DDA 找 cell，再局部 raymarch。
- 每格高度受音乐频段影响，能做结构化音频反应。
- `texcube` 适合给程序方块快速加木/石材质。
- `mainVR` 说明这种格子场景很适合沉浸式视角。

## 局限

- 场景结构局限于规则网格。
- 音频影响主要在高度/节奏，不是完整音乐分析。
- 方块材质和布局依赖固定 hash 规则。
