# Analytic Normals 3D

```yaml
id: XttSz2
name: Analytic Normals 3D
author: iq
source_url: https://www.shadertoy.com/view/XttSz2
local_folder: assets/love-top-1000/000184-XttSz2-Analytic_Normals_3D
render_sample: artifacts/render-samples/XttSz2-Analytic_Normals_3D.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 `map` 中心差分求法线。

## 视觉理解

截图是在黑色背景中的一团白灰色岩块/噪声体，外部被盒子裁切出平面断面，表面有细碎凹凸和柔和遮蔽。视觉上像一块被程序噪声切出来的 3D 云石或岩石，重点不是造型，而是展示 analytic normal 的稳定高光和遮蔽。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，源码标注 MIT License。`noised` 是核心：它返回 `vec4(value, derivative.xyz)`，在计算 3D value noise 时同时解析求出平滑插值函数的导数。`fbmd` 叠加 8 层 noise，并同步累加每层导数；`map` 把 noise distance 与 `sdBox` 裁切距离比较，返回距离以及可直接使用的法线/导数方向。

`interesect` 先用 `iBox` 做盒体包围相交，再在盒内最多 128 步 raymarch。命中后默认直接使用 marching 返回的 `tnor.yzw` 作为法线，不再调用中心差分 `calcNormal`。`SHOW_NUMERICAL_NORMALS` 宏可切换到数值法线作对比。`calcAO` 用 32 个 spherical Fibonacci 方向采样环境遮蔽，最后用 Fresnel、高光和 gamma 形成当前岩块效果。

### 教学拆解建议

- 标签建议：analytic normals、noise derivatives、fbm derivative、raymarch optimization、spherical Fibonacci AO、MIT。
- 手册中应对比一次解析导数与多次中心差分的 map 调用成本。
- 可补充 min/max/box 裁切处法线不连续的问题，避免误解为全场景光滑。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 `map` 中心差分求法线。

学习要点：
- 噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。
- Raymarch 命中时把距离和法线一起返回，可减少后续重复 map 调用。
- iBox 包围体相交能显著减少空射线 marching。
- Spherical Fibonacci 方向适合做少量均匀 AO 采样。

练习方向：
- 第一阶段写可导 3D value noise。先实现普通 value noise，再把 8 个角值整理成多项式系数，返回 `vec4(value, derivative.xyz)` 并显示梯度方向。
- 第二阶段传播 fBm 导数。在 `fbmd` 中同步累加每层噪声值和导数，注意导数乘当前频率；输出每层贡献、总梯度长度和导数过强区域。
- 第三阶段让 `map` 返回距离与 gradient。raymarch 每一步保留 `distance + analytic gradient`，命中后直接使用返回法线，记录减少的 `map` 调用次数。
- 第四阶段与中心差分对照。并排比较 analytic normal 与中心差分 `calcNormal` 的高光稳定性、边缘过滤、噪声颗粒和性能成本。
- 第五阶段测试失败边界。专门检查 box 裁切、min/max 组合、不连续距离场和高频 fBm，记录解析法线何时不再比数值法线质量更好。
- 第六阶段加入 `iBox` 包围体相交，比较无包围、包围后跳过空射线的步数和质量。解析法线常和求交优化一起出现。
- 第七阶段做 spherical Fibonacci AO 小实验，使用少量均匀方向采样计算遮蔽，观察解析法线如何配合 AO 方向基准。
- 第八阶段保留 MIT 来源和边界：解析法线只在函数可导且导数链路保持一致时划算，数值法线在过滤和不连续场景里仍可能更稳。
- 增加 noise derivative inspector。显示 8 个角值、多项式系数、smoothstep 导数、value、gradient.xyz 和 gradient length，帮助读者从插值公式理解解析导数。
- 做 fBM 导数传播表。每层 octave 输出频率、振幅、value 贡献、derivative 贡献和累计梯度，强调导数要乘当前频率。
- 建 analytic/numerical normal 对照。高光图、法线差值图、性能 map 调用次数和 box 裁切边界突变并排展示，说明解析法线不是无条件更好。
- 做不连续边界测试。min/max、box clip、高频 fBM、step mask 四类场景下比较解析梯度和中心差分，整理失败模式。
- 前端展示建议：提供 derivative formula view、octave table、normal compare、map-call cost、AO direction preview 和 MIT 许可提示。

## 其他信息

### 可复用技巧

- 噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。
- Raymarch 命中时把距离和法线一起返回，可减少后续重复 `map` 调用。
- `iBox` 包围体相交能显著减少空射线 marching。
- Spherical Fibonacci 方向适合做少量均匀 AO 采样。

### 局限

- 解析法线只覆盖可解析求导的噪声部分；复杂 boolean、min/max 和裁切边界仍可能有不连续。
- 数值法线更容易做过滤抗锯齿，源码注释也提醒 analytic normal 并非总是更好。
- 这是 noise distance 教学，不是完整岩石材质或通用几何建模方案。

### 二次复查记录

这条应作为“噪声导数与解析法线”重点案例。`noised` 在 value noise 插值时不仅返回噪声值，还返回对 x/y/z 的解析导数：它把 8 个格点值重写成多项式系数 `k0..k7`，再把 smoothstep 的导数 `du=6w(1-w)` 乘进梯度表达式。这样一次 noise 调用就得到 value 和 derivative。

`fbmd` 把 8 层噪声值和导数一起累加，注意导数还要乘当前频率 `f*scale`。`map` 将 fBm 距离与 `sdBox` 裁切组合，返回 `vec4(distance, normalLikeGradient)`；raymarch 的 `interesect` 每步都保留最近的 `hnor.yzw`，命中后可直接作为法线使用，无需再额外调用 4 或 6 次 `map` 做数值差分。

源码也给出了边界：`SHOW_NUMERICAL_NORMALS` 可以切换到数值法线，注释指出解析法线更快，但数值法线更容易做抗锯齿过滤。教学中应把它放在“当函数可导且频繁需要法线时很有价值”的位置，而不是把 analytic normal 说成总优解。MIT 许可使它适合作为可复现学习样例。

### 质量审计记录

审计结论：这篇应归入 MIT analytic noise derivatives / raymarch normal optimization / fBm gradient propagation。它是可导噪声法线教学，不是通用几何法线解决方案。

教学手册中建议把 `noised` 展开讲清楚：3D value noise 的 8 个格点值被整理成多项式系数 `k0..k7`，噪声值和对 x/y/z 的导数一起返回；`fbmd` 在叠 8 层 fBm 时同步累加导数，并乘上当前频率。`map` 把 noise distance 与 `sdBox` 裁切比较，raymarch 的 `interesect` 每一步保留 `hnor.yzw`，命中后直接用解析梯度做法线，省掉中心差分的多次 `map` 调用。

质量边界：源码为 MIT License。作者注释也说明数值法线更容易做抗锯齿过滤；解析法线只在函数可导且导数链路保持一致时划算。box 裁切、min/max 组合和距离场不连续处仍可能产生法线突变，知识库应把它教成性能/结构技巧，而不是全场景质量保证。
