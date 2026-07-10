# 技术簇：反射、折射、Fresnel 与透明材质

[返回技术簇目录](README.md)

对应章节：[反射、折射、Fresnel 与玻璃/水/晶体](../03-material/02-reflection-refraction-fresnel.md)

透明材质要按光路复杂度学习。不要把“看起来透明”“用了 cubemap”“真正追踪折射路径”“完整路径追踪”混成一类。

## 簇 1：单次环境折反射

| 字段 | 内容 |
|---|---|
| 学习问题 | 用最少光路让物体看起来像玻璃/宝石。 |
| 最小案例 | `DragonBall` |
| 标准案例 | `Playing marble` |
| 变体案例 | `Ray Marching Experiment n°35` |
| 边界案例 | `Perspex Web Lattice`：透明感更多来自高度场、假环境和颜色欺骗。 |

核心读法：

1. 先固定几何，通常是球或简单 SDF。
2. 用 `reflect` 和 `refract` 采样 cubemap。
3. 用 Fresnel 混合反射和折射。
4. 用 rim、glow 或 decal 强化主题。

常见误解：

- 单次 cubemap 折射没有真实厚度和内部多次反射。
- 屏幕空间星形、图案和 glow 可能没有绑定到物体表面。

练习路线：

1. 做一个玻璃球。
2. 加 cubemap 背景。
3. 加反射方向采样。
4. 加折射方向采样。
5. 用 Fresnel 控制混合。

前端展示建议：

- 反射方向。
- 折射方向。
- Fresnel 权重。
- 反射/折射/最终色三分屏。

## 簇 2：Fresnel、TIR 和吸收教学

| 字段 | 内容 |
|---|---|
| 学习问题 | 如何真正理解透明介质的入射、折射、全内反射和吸收。 |
| 最小案例 | `Reflect Refract TIR Fresnel RayT` |
| 标准案例 | `a study of glass` |
| 变体案例 | `Refraction + post proc` |
| 边界案例 | `Raymarched Reflections`：重点是反射教学，不是透明介质完整链路。 |

核心读法：

1. 光线进入物体后要切换 inside/outside 状态。
2. IOR 决定折射方向。
3. 全内反射会让折射路径失败，转为反射。
4. Beer-Lambert 吸收依赖内部行进距离。
5. 背景需要高频参照，才能看出折射扭曲。

常见误解：

- Fresnel 不只是边缘变亮，它控制反射和透射能量分配。
- 全内反射不是后期高光，而是折射路径不存在。

练习路线：

1. 用 checkerboard 背景观察折射。
2. 调 IOR，观察折射扭曲变化。
3. 加 Schlick Fresnel。
4. 加内部距离吸收。
5. 处理全内反射分支。

前端展示建议：

- IOR 控制。
- inside/outside 状态。
- TIR 分支标记。
- 内部距离 heatmap。
- 吸收前后颜色。

## 簇 3：多层透明和介质状态机

| 字段 | 内容 |
|---|---|
| 学习问题 | 多个透明物体、玻璃容器和液体如何维护光线状态。 |
| 最小案例 | `Liquid in glass` |
| 标准案例 | `Multiple Transparency` |
| 变体案例 | `Spout` |
| 边界案例 | `IcePrimitives`：更偏可调冰材质基元展示。 |

核心读法：

1. 记录当前介质：air、glass、water。
2. 每次命中边界时更新 IOR。
3. 固定数组模拟 ray stack，避免 GLSL 递归。
4. 反向累积颜色、吸收和反射贡献。

常见误解：

- 多层透明不能靠简单 alpha 排序解决。
- 玻璃杯里的液体需要知道“光线现在在哪个介质里”。

练习路线：

1. 一个玻璃球。
2. 两个重叠透明球。
3. 一个玻璃壳加内部液体。
4. 用固定数组存 4 条子光线。

前端展示建议：

- ray stack 列表。
- 当前介质 ID。
- 每段路径长度。
- 各段吸收颜色。
- 最终反向合成过程。

## 簇 4：体积晶体和内部密度

| 字段 | 内容 |
|---|---|
| 学习问题 | 透明外壳里面有云、晶体、密度场时如何组织渲染。 |
| 最小案例 | `Cloudy crystal` |
| 标准案例 | `CURIOUS CRYSTAL` |
| 变体案例 | `Creation Stone` |
| 边界案例 | `Abstract Glassy Field`：玻璃感和热感主要靠假环境、glow 和后期。 |

核心读法：

1. 外壳先给入射/出射点。
2. 内部沿折射方向或视线 march 密度。
3. 用 3D noise、atlas 或程序密度填充内部。
4. Fresnel、cubemap、吸收、体积散射和后期共同成立。

常见误解：

- 晶体不是只有外壳反射；内部密度和厚度往往更关键。
- 体积纹理可以是程序 noise atlas，不一定是模型资源。

练习路线：

1. 做一个切平面宝石外壳。
2. 找近表面和远表面。
3. 在两点之间采样噪声密度。
4. 加 Beer 吸收和 Fresnel。

前端展示建议：

- 外壳 SDF。
- 近/远表面。
- 厚度 heatmap。
- 内部密度采样。
- Fresnel/cubemap/体积贡献分屏。

## 簇 5：光谱和路径追踪透明

| 字段 | 内容 |
|---|---|
| 学习问题 | 什么时候需要路径追踪、波长采样、BSDF lobe 和渐进累积。 |
| 最小案例 | `Single Scattering` |
| 标准案例 | `Spectral Path Tracer Test` |
| 变体案例 | `Path Tracing (Disney BSDF)` |
| 边界案例 | `Pseudo Realtime Path Tracing`：工程近似优先，不是完整无偏透明路径追踪。 |

核心读法：

1. 每条路径如何采样 lobe。
2. throughput 如何更新。
3. 波长如何映射到 RGB。
4. temporal accumulation 如何降噪。
5. MIS 是否用于光源/BSDF 采样。

常见误解：

- 光谱色散不是 RGB shift 后期的同义词。
- 路径追踪案例的成本和收敛时间通常不适合直接做实时效果。

练习路线：

1. 做一个 diffuse path tracer。
2. 加 specular/refraction lobe。
3. 加 Beer 吸收。
4. 用三组 IOR 模拟粗略色散。
5. 加渐进累积和 reset 条件。

前端展示建议：

- sample count。
- bounce index。
- throughput。
- lobe 选择。
- wavelength/RGB contribution。
- accumulation convergence。
