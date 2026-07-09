# Cubescape

```yaml
id: Msl3Rr
name: Cubescape
author: iq
source_url: https://www.shadertoy.com/view/Msl3Rr
local_folder: assets/love-top-1000/000497-Msl3Rr-Cubescape
render_sample: artifacts/render-samples/Msl3Rr-Cubescape.png
deep_status: reviewed_visual_and_code_restricted_music_grid_dda_cubescape_quality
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

## 二次复查记录

这篇适合放在“网格 DDA + cell 内 SDF / 音频驱动几何”的章节。它的学习价值很明确：大量圆角方块不靠全场景盲 raymarch，而是先遍历规则网格，再只在可能命中的 cell 内做局部距离求交。

`mapH(pos)` 是 cell 数据生成器。它用 `floor(pos)` 得到 cell id，再用 hash 值选择性响应四个音频频段 `freqs[0..3]`。不同 hash 区间对应不同频段，最后 `h=2.5*pow(f,2)` 变成方块高度，同时返回随机 id 和音频强度。

`trace()` 是核心。它把射线推进到 `tmin`，在 xz 平面上建立 2D DDA：`pos=floor(ro.xz)`、`rds=sign(rd.xz)`、`dis` 记录到下一条网格线的距离。每个 cell 先用包围盒快速求 `tN/tF`，只有射线穿过这个 cell 的 rounded box 扩展体时，才在局部做最多 24 步 `udBox()` raymarch。

这种结构比普通重复 SDF 更适合大范围地景。它可以跳过大量空 cell，并且每格高度和材质由 `mapH()` 独立决定。命中后 `calcNormal()`、`softshadow()`、`doLighting()` 和 `texcube()` 补上法线、阴影和三平面纹理。

它也是音乐响应几何的好案例。`mainImage()` 从 `iChannel0` 的四个频段读取 FFT，几何高度、颜色和材质随频段变化；`mainVR()` 说明这种规则网格地景也能直接进入 VR 入口。

## 后续复查重点

- 前端源码重点跳转 `mapH()`、`trace()` 的 DDA、cell 内 `udBox()` raymarch、`mainVR()`。
- 可补“规则网格 DDA 和全局 raymarch 的成本对比”说明。
- 音频输入缺失时应说明高度会退化为低响应，而不是 shader 结构失效。

## 质量审计记录

本轮复核把它稳定归入“规则网格 DDA / 音频响应 SDF 地景”。本地样张显示大量圆角方块铺成低角度地景；源码读取 `iChannel0` 的四个 music/FFT 频段到 `freqs[0..3]`，再通过 `mapH()` 把每个 cell 的 hash 与频段响应映射成高度。

核心学习点是两阶段求交。`trace()` 先在 xz 平面做 2D DDA 遍历规则网格，只在射线可能穿过当前 cell 的圆角盒包围体时，才进入局部 `udBox()` raymarch。这比把整个无穷方块地景当一个大 SDF 盲走更清晰，也更适合解释重复几何的加速思路。

源码带 iq 严格版权注释，并禁止训练 AI 模型。知识库中记录算法结构、音频输入类型和 VR 入口价值；音频缺失时主要影响高度响应，不改变 DDA + cell SDF 的主体结构。
