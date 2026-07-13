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

## 简介

一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。

## 视觉理解

本地截图可信。画面是低角度望向远处的方块地景，许多圆角方块铺成网格，有木色/石色材质和强光阴影。它像音乐响应的立方体城市/地毯。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 texture 和 music。`mapH` 根据 2D cell 位置和音频频段生成每个格子的高度、材质/随机值；`trace` 先在 xz 平面的规则网格中做 2D DDA 遍历，找到可能命中的 cell，再在 cell 内对 rounded box 做 raymarch。这比全场景盲目 raymarch 高效。

命中后 `calcNormal`、`softshadow`、`doLighting` 计算光照；`texcube` 三平面采样给方块表面加材质纹理。代码还提供 `mainVR`，可用于 VR 入口。

### 教学拆解建议

- 前端源码重点跳转 `mapH()`、`trace()` 的 DDA、cell 内 `udBox()` raymarch、`mainVR()`。
- 可补“规则网格 DDA 和全局 raymarch 的成本对比”说明。
- 音频输入缺失时应说明高度会退化为低响应，而不是 shader 结构失效。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制。难度 4，定位：进阶样本。

学习说明：

一个音乐响应的圆角方块地景 shader。它把世界分成 2D 网格，每格根据 hash 和音频生成不同高度/材质的 rounded cube，渲染时先 DDA 穿格，再在单元内 raymarch 方块，最后加纹理、阴影和光照。适合学习 grid DDA 与 cell 内 SDF 混合、音频驱动几何和 VR 兼容渲染。

学习要点：
- 大量圆角方块不应全场景盲目 raymarch，`trace` 先在 xz 平面做 2D DDA 找候选 cell。
- `mapH` 用 cell id/hash 和四个音乐频段生成每格高度、随机材质和音频强度，是结构化音频反应的核心。
- 每个 DDA cell 先做包围盒近远交点测试，只有可能命中的 cell 才进入局部 `udBox` raymarch。
- `texcube` 三平面采样给程序方块快速附着木/石材质，命中后再接 normal、softshadow 和 lighting。
- `mainVR` 说明规则格子地景天然适合沉浸式视角，但源码授权边界严格，只做算法学习。

练习方向：
- 第一阶段只写 xz 平面 2D DDA 穿格。把经过的 cell id、到下一条 x/z 网格线的距离、DDA 步数和当前推进方向画成调试色，确认射线真的按网格顺序访问候选方块。
- 第二阶段实现每格高度函数 `mapH`。用 hash 决定基础高度、材质和频段选择；有音频时读取四个频段控制动态高度，无音频时用 synthetic 时间参数或固定曲线作为 fallback。输出高度热力图和频段归属图。
- 第三阶段加入候选 cell 包围盒测试。每个 DDA cell 先求 rounded box 扩展体的 near/far 区间，只有可能命中时才进入局部 `udBox` raymarch；与全局盲 march 做步数和时间对比，量化 DDA 的价值。
- 第四阶段给命中方块补渲染链。接入 `calcNormal`、soft shadow、AO、`texcube` 三平面纹理和材质颜色，观察几何求交加速和材质/光照补完是两层不同职责。
- 第五阶段做音频响应对照。固定相机下播放低频、中频、高频和无音频 fallback，观察不同频段如何改变方块高度和颜色；文档中说明音频缺失只会降低响应，不会破坏 DDA + cell SDF 主体结构。
- 第六阶段增加固定相机与 VR/双眼入口的最小结构。让规则格子地景在普通 viewer 和 VR 入口中共享 map/trace，理解为什么离散网格地景适合沉浸式视角。
- 增加 DDA/cell SDF 分层调试。先显示经过的 cell 序列，再显示每个候选 cell 的包围盒 near/far，最后显示局部 `udBox` 命中，讲清两阶段求交。
- 做 `mapH` 音频归属图。每个格子显示 hash、选择的频段、FFT 值、生成高度、材质随机值和 fallback 值，避免把音频响应写成黑箱。
- 建步数成本对照。比较全局 SDF raymarch、只 DDA 无局部 march、DDA + cell 内 march 三种版本的步数、漏检和视觉质量。
- 做 `texcube` 三平面纹理面板。显示 x/y/z 三向采样、混合权重、命中面法线和最终材质，让方块表面纹理不被误解为外部模型细节。
- 前端展示建议：提供 cell traversal、candidate AABB、local rounded-box march、audio frequency ownership、texture triplanar 和 VR camera toggle。

## 其他信息

### 可复用技巧

- 大量重复 SDF 物体可先用 DDA 找 cell，再局部 raymarch。
- 每格高度受音乐频段影响，能做结构化音频反应。
- `texcube` 适合给程序方块快速加木/石材质。
- `mainVR` 说明这种格子场景很适合沉浸式视角。

### 局限

- 场景结构局限于规则网格。
- 音频影响主要在高度/节奏，不是完整音乐分析。
- 方块材质和布局依赖固定 hash 规则。

### 二次复查记录

这篇适合放在“网格 DDA + cell 内 SDF / 音频驱动几何”的章节。它的学习价值很明确：大量圆角方块不靠全场景盲 raymarch，而是先遍历规则网格，再只在可能命中的 cell 内做局部距离求交。

`mapH(pos)` 是 cell 数据生成器。它用 `floor(pos)` 得到 cell id，再用 hash 值选择性响应四个音频频段 `freqs[0..3]`。不同 hash 区间对应不同频段，最后 `h=2.5*pow(f,2)` 变成方块高度，同时返回随机 id 和音频强度。

`trace()` 是核心。它把射线推进到 `tmin`，在 xz 平面上建立 2D DDA：`pos=floor(ro.xz)`、`rds=sign(rd.xz)`、`dis` 记录到下一条网格线的距离。每个 cell 先用包围盒快速求 `tN/tF`，只有射线穿过这个 cell 的 rounded box 扩展体时，才在局部做最多 24 步 `udBox()` raymarch。

这种结构比普通重复 SDF 更适合大范围地景。它可以跳过大量空 cell，并且每格高度和材质由 `mapH()` 独立决定。命中后 `calcNormal()`、`softshadow()`、`doLighting()` 和 `texcube()` 补上法线、阴影和三平面纹理。

它也是音乐响应几何的好案例。`mainImage()` 从 `iChannel0` 的四个频段读取 FFT，几何高度、颜色和材质随频段变化；`mainVR()` 说明这种规则网格地景也能直接进入 VR 入口。

### 质量审计记录

本轮复核把它稳定归入“规则网格 DDA / 音频响应 SDF 地景”。本地样张显示大量圆角方块铺成低角度地景；源码读取 `iChannel0` 的四个 music/FFT 频段到 `freqs[0..3]`，再通过 `mapH()` 把每个 cell 的 hash 与频段响应映射成高度。

核心学习点是两阶段求交。`trace()` 先在 xz 平面做 2D DDA 遍历规则网格，只在射线可能穿过当前 cell 的圆角盒包围体时，才进入局部 `udBox()` raymarch。这比把整个无穷方块地景当一个大 SDF 盲走更清晰，也更适合解释重复几何的加速思路。

源码带 iq 严格版权注释，并禁止训练 AI 模型。知识库中记录算法结构、音频输入类型和 VR 入口价值；音频缺失时主要影响高度响应，不改变 DDA + cell SDF 的主体结构。
