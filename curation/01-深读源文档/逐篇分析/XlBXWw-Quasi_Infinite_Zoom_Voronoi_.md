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

## 简介

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

## 视觉理解

截图是紫红色的连续缩放纹理，中心区域有白蓝色高光，像细胞、矿物晶体或半透明 Voronoi 组织在向内无限放大。表面有明显 bump 和 specular，高光让纯 2D 图案有凹凸材质感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`Voronoi` 是标准 3x3 邻域最近点算法，`hash22` 给 cell 放随机点。无限缩放部分使用 8 层循环：每层用 `s = fract((i - t*2.)/L)` 计算相位，`e = exp2(s*L)*gFreq` 作为频率，`a = (1 - cos(s*TAU))/e` 作为随频率衰减的振幅。层与层之间还通过矩阵 `M *= M` 旋转，减少重复感。

为了做 bump mapping，循环中同时采样当前点、x 偏移点和 y 偏移点，累积出 `f`、`fx`、`fy`。循环结束后用差分梯度扰动平面法线，再加点光衰减、diffuse 和 specular，最后用紫红色映射输出。

### 教学拆解建议

- 标签建议：quasi infinite zoom、Voronoi、multi-octave animation、bump mapping、finite layers、Shane。
- 手册中可把 `s/e/a` 画成层生命周期曲线，说明无缝缩放的来源。
- 可与 noise infinite zoom 对比，强调 Voronoi 带来细胞/矿物边界感。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

一个 Voronoi 版 quasi infinite zoom shader。它把多层按时间循环放大的 Voronoi 纹理平滑叠加，并在同一循环中累积偏移采样来做 bump normal，得到持续向内缩放的细胞/晶体质感。

学习要点：
- Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。
- 旋转每一层能减少缩放纹理的方向重复。
- 若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。
- Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

练习方向：
- 第一阶段固定 Voronoi basis。只显示单层 cell、边界、最近点 id 和颜色，确认输入图案稳定，并记录 Voronoi 带来的细胞/矿物边界感。先不要加无限缩放框架。
- 第二阶段画层生命周期。实现 8 层的 `s=fract((i-t*2)/L)`、频率 `e=exp2(s*L)*gFreq`、振幅 `a=(1-cos(s*TAU))/e`，用曲线或条形图显示每层何时淡入、放大和淡出。这个阶段把 quasi infinite zoom 的数学节奏讲清楚。
- 第三阶段叠加连续缩放。让每层频率随时间放大、首尾淡入淡出，再调层数、相位错开和衰减，观察有限层如何覆盖连续缩放窗口。故意把层数降到 2/4，记录断层和跳变。
- 第四阶段同步构造 bump normal。在同一循环中采样中心、x 偏移和 y 偏移，累积 `f/fx/fy`，用差分构造法线。和“单独封装函数调用三遍”的版本对照成本，理解为什么高成本 basis 要同步采样。
- 第五阶段替换纹理基底。把 Voronoi 换成 value noise、simplex/fbm、checker 或线性纹理，比较细胞矿物感、云雾感、数字网格感在同一 infinite zoom 框架里的差异。总结 basis 决定材质语义，zoom 框架决定运动语义。
- 第六阶段写性能与边界。标明 quasi infinite 只是有限 8 层循环，不是真正无限精度；成本约为层数乘以三次 basis 采样，凹凸来自屏幕空间 bump，没有真实几何深度。
- 增加层生命周期示波器。逐层显示 `s` 相位、`e` 频率、`a` 振幅、旋转矩阵和当前可见贡献，解释有限层如何伪装成连续缩放。
- 做 Voronoi basis inspector。显示最近点、cell id、边界距离、单层颜色和叠加前的频率缩放，让读者区分“细胞纹理”和“无限缩放框架”。
- 建同步 bump 采样对照。中心采样、x 偏移、y 偏移、差分法线、specular 高光五步显示，并和三次完整函数调用版本比较采样成本。
- 做 basis 替换矩阵。Voronoi、value noise、checker、线性条纹四种 basis 在同一 zoom 框架内并排，记录材质语义如何改变。
- 前端展示建议：提供 octave-lifecycle graph、Voronoi-cell inspector、bump-sampling profiler、basis-swap grid、layer-count slider 和“有限层 quasi infinite”提示。

## 其他信息

### 可复用技巧

- Infinite zoom 可理解为多层 fBm：频率随时间放大，振幅反向衰减，层间错相。
- 旋转每一层能减少缩放纹理的方向重复。
- 若要给程序纹理做 bump，可以在主循环内同步计算邻近采样，避免封装函数后重复三遍循环。
- Voronoi 比噪声更有细胞/矿物边界感，适合作为 infinite zoom 的替代纹理源。

### 局限

- “Quasi infinite” 仍是有限 8 层循环，缩放范围和连续性受层数限制。
- 3 次 Voronoi 采样乘 8 层，成本高于普通 2D 纹理。
- 它是屏幕空间材质演示，不包含真实几何深度。

### 二次复查记录

这条应归入“有限层无限缩放纹理”章节。所谓 quasi infinite zoom 实际是 8 层错相叠加：每层用 `s=fract((i-t*2)/L)` 得到生命周期，`e=exp2(s*L)*gFreq` 控制频率从低到高连续放大，`a=(1-cos(s*TAU))/e` 则让新旧层在首尾淡入淡出并随频率衰减。

Voronoi 只是被放进这个缩放框架里的 texture basis。每层采样 `Voronoi(M*sp.xy*e + offs)`，同时对 x/y 偏移点采样并累积 `fx/fy`，最后用差分构造 bump normal。矩阵 `M *= M` 在层间不断旋转/变换坐标，降低所有层沿同一方向缩放造成的重复感。

教学时应把它与普通 fBm 关联：多层频率、振幅和相位叠加类似 fBm，只是这里的频率随时间循环穿越不同尺度。它不是无限精度 zoom，而是用有限层循环覆盖一个足够长的连续缩放窗口。

### 质量审计记录

审计结论：这篇应归入 finite-layer infinite zoom framework / Voronoi texture basis / synchronized bump sampling。它是有限 8 层循环制造的 quasi infinite zoom，不是真正无限精度缩放。

教学手册中建议先抽象层生命周期：`s=fract((i-t*2)/L)` 控制某一层在时间中的相位，`e=exp2(s*L)*gFreq` 让频率持续变高，`a=(1-cos(s*TAU))/e` 同时做淡入淡出和高频衰减。Voronoi 只是一种 basis；同一循环里同步采样中心、x 偏移、y 偏移，累积 `f/fx/fy` 后构造 bump normal，再加点光、specular 和紫红色调。

质量边界：源码未见明确许可证，并引用/改写常见 iq Voronoi 思路。成本是 8 层乘 3 次 Voronoi 采样，明显高于普通 2D 材质；它没有真实几何深度，所有凹凸来自屏幕空间 bump。
