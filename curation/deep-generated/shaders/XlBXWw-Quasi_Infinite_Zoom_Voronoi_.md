# Quasi Infinite Zoom Voronoi

```yaml
id: XlBXWw
name: Quasi Infinite Zoom Voronoi
author: Shane
source_url: https://www.shadertoy.com/view/XlBXWw
local_folder: assets/love-top-1000/000182-XlBXWw-Quasi_Infinite_Zoom_Voronoi_
render_sample: artifacts/render-samples/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫红色的连续缩放纹理，中心区域有白蓝色高光，像细胞、矿物晶体或半透明 Voronoi 组织在向内无限放大。表面有明显 bump 和 specular，高光让纯 2D 图案有凹凸材质感。

## 代码理解

单 Image pass。`Voronoi` 是标准 3x3 邻域最近点算法，`hash22` 给 cell 放随机点。无限缩放部分使用 8 层循环：每层用 `s = fract((i - t*2.)/L)` 计算相位，`e = exp2(s*L)*gFreq` 作为频率，`a = (1 - cos(s*TAU))/e` 作为随频率衰减的振幅。层与层之间还通过矩阵 `M *= M` 旋转，减少重复感。

为了做 bump mapping，循环中同时采样当前点、x 偏移点和 y 偏移点，累积出 `f`、`fx`、`fy`。循环结束后用差分梯度扰动平面法线，再加点光衰减、diffuse 和 specular，最后用紫红色映射输出。

## 重写简介

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

## 可复用技巧

- Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。
- 旋转每一层能减少缩放纹理的方向重复。
- 若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。
- Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

## 局限

- “Quasi infinite” 仍是有限 8 层循环，缩放范围和连续性受层数限制。
- 3 次 Voronoi 采样乘 8 层，成本高于普通 2D 纹理。
- 它是屏幕空间材质演示，不包含真实几何深度。

## 二次复查记录

这条应归入“有限层无限缩放纹理”章节。所谓 quasi infinite zoom 实际是 8 层错相叠加：每层用 `s=fract((i-t*2)/L)` 得到生命周期，`e=exp2(s*L)*gFreq` 控制频率从低到高连续放大，`a=(1-cos(s*TAU))/e` 则让新旧层在首尾淡入淡出并随频率衰减。

Voronoi 只是被放进这个缩放框架里的 texture basis。每层采样 `Voronoi(M*sp.xy*e + offs)`，同时对 x/y 偏移点采样并累积 `fx/fy`，最后用差分构造 bump normal。矩阵 `M *= M` 在层间不断旋转/变换坐标，降低所有层沿同一方向缩放造成的重复感。

教学时应把它与普通 fBm 关联：多层频率、振幅和相位叠加类似 fBm，只是这里的频率随时间循环穿越不同尺度。它不是无限精度 zoom，而是用有限层循环覆盖一个足够长的连续缩放窗口。

## 后续复查重点

- 标签建议：quasi infinite zoom、Voronoi、multi-octave animation、bump mapping、finite layers、Shane。
- 手册中可把 `s/e/a` 画成层生命周期曲线，说明无缝缩放的来源。
- 可与 noise infinite zoom 对比，强调 Voronoi 带来细胞/矿物边界感。

## 质量审计记录

审计结论：这篇应归入 finite-layer infinite zoom framework / Voronoi texture basis / synchronized bump sampling。它是有限 8 层循环制造的 quasi infinite zoom，不是真正无限精度缩放。

教学手册中建议先抽象层生命周期：`s=fract((i-t*2)/L)` 控制某一层在时间中的相位，`e=exp2(s*L)*gFreq` 让频率持续变高，`a=(1-cos(s*TAU))/e` 同时做淡入淡出和高频衰减。Voronoi 只是一种 basis；同一循环里同步采样中心、x 偏移、y 偏移，累积 `f/fx/fy` 后构造 bump normal，再加点光、specular 和紫红色调。

质量边界：源码未见明确许可证，并引用/改写常见 iq Voronoi 思路。成本是 8 层乘 3 次 Voronoi 采样，明显高于普通 2D 材质；它没有真实几何深度，所有凹凸来自屏幕空间 bump。
