# Smooth Voronoi Contours

```yaml
id: 4sdXDX
name: Smooth Voronoi Contours
author: Shane
source_url: https://www.shadertoy.com/view/4sdXDX
local_folder: assets/love-top-1000/000173-4sdXDX-Smooth_Voronoi_Contours
render_sample: artifacts/render-samples/4sdXDX-Smooth_Voronoi_Contours.png
deep_status: reviewed_visual_and_code
```

## 简介

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

## 视觉理解

截图是黑底上的高对比抽象等值线，主体是荧光黄绿、白色和红色的闭合曲线。线条有 Voronoi 的细胞感，但边界非常平滑，像把平滑标量场切成多条 contour bands。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。`smoothVoronoi` 遍历周围 `-1..2` 的 4x4 cell，对每个 feature point 计算距离平方后累积 `1/pow(d, falloff)`，最后再取反幂，得到类似 metaball 的平滑 Voronoi 值。`func2D` 混合两层不同频率的 smooth Voronoi，并 `sqrt` 改变分布。

抗锯齿核心不是多采样，而是数值梯度。主函数用两个偏移点估算 `f` 的梯度长度 `g`，然后取 `1/max(g,0.001)`。等值线由 `cos(f*freq*TAU)` 产生，线宽再乘上 `g*iResolution.y*0.0125`，让函数变化快的地方自动变窄、变化慢的地方自动变宽。最后按 contour value 混合灰白、荧光绿和局部红色。

### 教学拆解建议

- 标签建议：smooth Voronoi、inverse power field、contour AA、数值梯度、等值线、Shane。
- 手册中应对比硬 Voronoi min 与 inverse-power smooth Voronoi 的场形状。
- 可作为“contour 线宽等于像素宽度除以标量场梯度”的公式案例。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。

学习要点：
- 平滑 Voronoi 可用 `sum(1/d^falloff)` 再反幂得到，比硬 min 更适合做等值线和有机细胞场。
- 程序化 contour 的线宽应参考标量场梯度，否则场变化快慢不同的位置会出现粗细跳动、发糊或闪烁。
- `cos(f*freq*TAU)` 比直接 `fract` 更容易做亮线 band，并能自然形成多条等值线。
- 单独保留 `func2D`，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。
- 这条应重点学习“标量场 -> 梯度 -> 等值线宽度”的公式关系，而不是只记 Voronoi 图案。

练习方向：
- 第一阶段实现硬 Voronoi min 距离场，再实现 inverse-power smooth Voronoi。左右对比 cell 边界连续性、中心过渡、feature point 附近行为和 falloff 对场形状的影响。
- 第二阶段把 `func2D` 输出为灰度标量场，不画 contour。先观察场的高低分布、falloff、两层混合和尺度变化，确认等值线将要切割的是一个连续标量场。
- 第三阶段用 `cos(f*freq*TAU)` 生成等值线。调节 `freq`、阈值和亮线宽度，比较它与 `fract` 条纹在抗锯齿、周期连续性和视觉柔和度上的差别。
- 第四阶段估算数值梯度。多采 `func2D(uv-e.xy)` 和 `func2D(uv-e.yx)`，用梯度长度调节线宽或亮度；对比无梯度补偿和有补偿时，场变化快慢不同位置的粗细稳定性。
- 第五阶段迁移 contour 技术。把同一套“标量场 -> 梯度 -> 等值线宽度”应用到 fBM 高度图、简单 SDF slice 或水面高度图，验证它不是 Voronoi 专用技巧。
- 最后记录 epsilon、频率、分辨率和 `smoothFactor` 的关系。尺度变化后线宽闪烁通常来自梯度估计和像素宽度不匹配，教学页应把这点作为主要结论。
- 第六阶段做性能对照。硬 Voronoi、smooth Voronoi、smooth Voronoi + 梯度补偿三版比较调用次数、视觉质量和线宽稳定性，帮助决定何时值得付出成本。
- 第七阶段做动画测试。让 feature points、频率或坐标缓慢移动，观察 contour 是否闪烁、线宽是否跳变，验证梯度补偿在动态中是否足够。
- 第八阶段整理通用函数。把 `func2D`、`gradient`、`contourBand` 拆成可替换模块，方便以后给任意标量场套等值线渲染。
- 增加 smooth-Voronoi field inspector。显示硬 min Voronoi、inverse-power 累积场、falloff 参数、两层 `func2D` 混合和最终标量场。
- 做 contour-gradient 面板。分别展示 `f` 值、数值梯度、梯度长度、`cos(f*freq*TAU)` 等值带、梯度补偿前后线宽和动态闪烁情况。
- 建通用标量场迁移对照。把同一 contour 逻辑套到 fBM、高度场、SDF slice 和水面高度图，说明技术核心不是 Voronoi 图案本身。
- 做性能/质量矩阵。比较硬 Voronoi、smooth Voronoi、smooth + gradient、不同 epsilon、不同频率和分辨率下的调用成本与线宽稳定性。
- 前端展示建议：提供 smooth-Voronoi field viewer、contour-gradient AA graph、hard-vs-smooth comparison、scalar-field source switcher、epsilon/frequency sweep 和“连续标量场等值线教学非材质成品”提示。

## 其他信息

### 可复用技巧

- 平滑 Voronoi 可用 `sum(1/d^falloff)` 再反幂得到，比硬 min 更适合做等值线。
- 程序化 contour 的线宽应参考标量场梯度，否则曲率变化处会糊或闪。
- `cos(f*freq*TAU)` 比直接 `fract` 更容易做亮线 band。
- 单独保留 `func2D`，可以把同一套 contour 平滑技术迁移到 noise、SDF slice 或高度场。

### 局限

- 每像素会多次调用 4x4 邻域 Voronoi，虽然是 2D，成本仍高于普通噪声。
- 颜色是展示型调色，不包含材质或空间信息。
- 数值梯度 epsilon 与分辨率、频率相关，换尺度后要重调平滑因子。

### 二次复查记录

这条应放进“连续标量场 contour 的梯度抗锯齿”章节。`smoothVoronoi` 没有取 feature point 距离的硬 min，而是对 4x4 邻域累加 `1.0/pow(d, falloff)`，最后取反幂得到连续的 metaball-like Voronoi 场。这个场比普通 Voronoi 更适合做平滑等值线。

抗锯齿主线要讲清楚：`func2D` 先混合两层 smooth Voronoi，主函数对 `uv-e.xy` 和 `uv-e.yx` 再采两次来估算数值梯度长度 `g`。等值线来自 `cos(f*freq*TAU)`，但亮度会乘上 `g*smoothFactor`，让函数变化快的地方线条变窄，变化慢的地方线条变宽，避免 contour 粗细随场变化乱跳。

它可以和 `Smooth Noise Contours` 配成一组：前者强调对 `fract/floor` 跳变做导数平滑，这条强调对连续场的等值线宽度做梯度补偿。两者都属于程序纹理 AA，但处理的问题不同。

### 质量审计记录

审计结论：这条应放在“标量场等值线与导数感知 AA”章节。它的重点不是 Voronoi 图案本身，而是如何从一个连续 2D 标量场稳定地产生 contour line，并让线宽随梯度自动调整。

教学拆解应先对比硬 Voronoi 与 smooth Voronoi。普通 Voronoi 常取最近 feature point 的硬 min，而这里用 4x4 邻域累加 `1.0/pow(d, falloff)`，再取反幂得到连续场。这个场保留细胞感，但更像 metaball，因此适合用 `cos(f*freq*TAU)` 切出平滑等值线。

最关键公式是数值梯度。主函数多采两次 `func2D(uv-e.xy)` 和 `func2D(uv-e.yx)` 来估算梯度长度，再用其倒数调制 contour 亮度/宽度。手册应把它抽象成通用规则：屏幕上想要近似固定像素宽的等值线，需要知道标量值在屏幕空间变化有多快。

质量边界：每像素多次调用 4x4 smooth Voronoi，成本明显高于普通 noise；epsilon 和 `smoothFactor` 是手调参数，换频率、分辨率或标量场时需要重新校准。源码没有明确开放许可，适合作为算法学习案例和链接引用。
