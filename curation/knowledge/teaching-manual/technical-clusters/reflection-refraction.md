# 技术簇：反射、折射、Fresnel 与透明材质

[返回技术簇目录](README.md)

对应章节：[反射、折射、Fresnel 与玻璃/水/晶体](../03-material/02-reflection-refraction-fresnel.md)

透明材质要按光路复杂度学习。不要把“看起来透明”“用了 cubemap”“真正追踪折射路径”“完整路径追踪”混成一类。

## 透明材质学习判别地图

读透明材质时第一问题不是“有没有 Fresnel”，而是光路到底追到了哪一层。很多 shader 都会写 `reflect`、`refract`、rim light 或 RGB shift，但学习价值完全不同：有的只是一次环境贴图采样，有的维护 inside/outside 状态，有的追进入点和出射点，有的用固定数组模拟 ray tree，有的把透明外壳和内部体积密度拆开，有的已经进入光谱路径追踪。

| 学习分支 | 先问的问题 | 代表案例 | 核心差异 | 适合学到什么 |
|---|---|---|---|---|
| 快速视觉成立的透明球 | 它是否只是固定几何、cubemap 折反射、rim/Fresnel 近似和主题图案？ | [DragonBall](../../../deep-generated/shaders/Mtd3DB-DragonBall_.md)、[Playing marble](../../../deep-generated/shaders/MtX3Ws-Playing_marble.md) | 重点是少量代码把“玻璃感”做出来；没有真实厚度、内部多次反射或多介质状态。 | 最小 SDF 球、环境贴图、反射/折射方向、屏幕空间 decal 的边界。 |
| Fresnel/TIR/Beer 基础光路 | 是否显式处理折射率、全内反射、内部路径长度和吸收？ | [Reflect Refract TIR Fresnel RayT](../../../deep-generated/shaders/4tyXDR-Reflect_Refract_TIR_Fresnel_RayT.md)、[a study of glass](../../../deep-generated/shaders/lttBzN-a_study_of_glass.md) | 这层开始讨论光线如何进出介质，而不是只让边缘变亮；高频 checkerboard/cubemap 用来调试折射。 | Schlick Fresnel、TIR、Beer-Lambert、内部 bounce、透明调试背景。 |
| 透明 SDF 出口追踪 | 命中外表面后，是否继续在 SDF 内部 march 到出射面？ | [IcePrimitives](../../../deep-generated/shaders/MscXzn-IcePrimitives.md)、[Refraction + post proc](../../../deep-generated/shaders/flGyDd-Refraction_post_proc.md)、[Spout](../../../deep-generated/shaders/lsXGzH-Spout.md) | SDF 透明体不是普通表面 shading；进入物体后要反转/切换距离语义，找出口和内部旅行距离。 | entry/exit、内部 sphere tracing、出口法线、厚度 heatmap、折射失败和全反射调试。 |
| 多层透明 ray tree | 是否同时保留反射子光线和折射子光线，并在无递归 GLSL 中管理它们？ | [Multiple Transparency](../../../deep-generated/shaders/XtyGWD-Multiple_Transparency.md) | 固定数组 `RayInfo rayStack[12]` 先展开反射/折射树，再反向合成；比单条 bounce 循环更适合多透明物体静物。 | ray stack、child index、能量阈值、反向合成、stack 截断伪影。 |
| 玻璃容器与液体状态机 | 光线是否需要知道当前处在 air、glass 还是 water？ | [Liquid in glass](../../../deep-generated/shaders/3tfcRS-Liquid_in_glass.md) | 难点不是水面公式，而是界面事件顺序：进入玻璃、进入水、离开水、离开玻璃，每步 IOR 和吸收都不同。 | 介质状态机、玻璃壳 interval、水体平面裁切、feedback texel 保存交互液面状态。 |
| 屏幕空间水膜/雨窗 | 水滴是否只是 2D height field，靠扰动背景 UV 和 mip/focus 成立？ | [Heartfelt](../../../deep-generated/shaders/ltffzl-Heartfelt.md)、[Rain Screen](../../../deep-generated/shaders/4ljXDy-Rain_Screen.md) | 它看起来像透明玻璃，但没有三维水滴体积；核心是水滴 mask/height -> 法线 -> 背景折射/散焦。 | 程序水滴层级、导数/重采样法线、`textureLod` 模糊、背景依赖、叙事后处理。 |
| 角膜与生物湿表面 | 透明层是否服务于特定解剖/材质结构，而不是泛用玻璃？ | [[SH18] The Eye](../../../deep-generated/shaders/MsKBDG-_SH18_The_Eye.md) | 角膜折射的目标是让虹膜在透明湿润层后有深度；它还依赖眼睑、眼白、血丝、皮肤 bump 和 cubemap 反射。 | 角膜折射到虹膜、SDF 解剖分层、湿润高光、多材质 mask、几何动画对折射的影响。 |
| 解析外壳 + 内部体积 | 透明物体内部是否有被壳体限制的云、烟、分形或密度内容？ | [Cloudy crystal](../../../deep-generated/shaders/fdlSDl-Cloudy_crystal.md)、[CURIOUS CRYSTAL](../../../deep-generated/shaders/slccDX-CURIOUS_CRYSTAL.md)、[Creation Stone](../../../deep-generated/shaders/XdcyDM-Creation_Stone.md) | 外壳负责入射/出射边界和 Fresnel，内部密度负责真正可看的内容；这和空玻璃壳不是一类问题。 | shell intersection、近/远表面、厚度、内部 density march、噪声 atlas、Beer/体积贡献分屏。 |
| 抽象液态玻璃/熔融材质 | 是否主要靠薄壳、噪声、glow、DOF 和后期制造“透明/液态”联想？ | [Rhodium liquid carbon](../../../deep-generated/shaders/llK3Dy-Rhodium_liquid_carbon.md)、[Abstract Glassy Field](../../../deep-generated/shaders/4ttGDH-Abstract_Glassy_Field.md) | 这类适合学材质幻觉和镜头包装，但不要当成物理透明介质教材。 | 极简承载几何、折射二次 march、局部发光雾、强后期、物理边界判断。 |
| 光谱/路径追踪透明 | 是否进入随机路径、BSDF lobe、波长相关 IOR 和渐进累积？ | [Spectral Path Tracer Test](../../../deep-generated/shaders/4s3cRr-Spectral_Path_Tracer_Test.md)、[Path Tracing (Disney BSDF)](../../../deep-generated/shaders/Dtl3WS-Path_Tracing_Disney_BSDF_.md) | 这不是实时玻璃小技巧，而是渲染算法课程；噪声、累积、状态 buffer 和色彩科学都是核心成本。 | wavelength -> XYZ/sRGB、Cauchy/Sellmeier IOR、BSDF lobe、inside state、progressive accumulation。 |
| 反射-only 边界 | 它是否只有镜面/粗糙反射，没有真实透射？ | [Raymarched Reflections](../../../deep-generated/shaders/4dt3zn-Raymarched_Reflections.md) | 很多“亮边玻璃感”实际是反射教学；没有折射路径就不应放进透明介质主线。 | 反射 ray、rough reflection、自命中偏移、反射成本控制，以及和透明折射的边界。 |

推荐学习顺序：

1. 先用 `DragonBall` 做一次 cubemap 反射/折射和 rim/Fresnel 近似，建立透明物体的视觉实验台。
2. 再读 `Reflect Refract TIR Fresnel RayT`，把 Fresnel、TIR、Beer absorption 和内部 bounce 读成明确光路。
3. 接着读 `IcePrimitives` 或 `Spout`，理解 SDF 透明体要找出射面，不是命中表面就结束。
4. 再读 `Liquid in glass` 和 `Multiple Transparency`，把多介质状态机与 ray tree 管理分开学习。
5. 然后读 `Cloudy crystal`、`CURIOUS CRYSTAL`、`Creation Stone`，把透明外壳和内部体积密度拆成两套职责。
6. `Heartfelt`、`The Eye`、`Rhodium liquid carbon` 作为专项扩展：一个讲屏幕空间水膜，一个讲生物湿润层，一个讲材质幻觉。
7. 最后进入 `Spectral Path Tracer Test` 和 `Path Tracing (Disney BSDF)`，把透明材质放进路径采样、波长和累积框架里理解。

常见误分边界：

- Fresnel 是反射/透射能量分配，不等于给边缘加一圈高光。
- RGB shift 后期不等于物理色散；物理色散至少要解释波长相关 IOR 或多通道折射率。
- 一次 cubemap `refract` 没有厚度；只有内部路径长度、出射点或 Beer 吸收参与时，才开始接近体积透明。
- 屏幕空间雨窗和水滴高度场没有三维水体；它们适合学背景折射和散焦，不适合学玻璃杯或晶体。
- 多层透明不能靠 alpha 排序解决；一旦出现玻璃、酒液、多个透明球，就要考虑 ray tree、介质状态和能量截断。
- 体积晶体的主角往往是内部密度，不是外壳反光；关闭内部 march 后仍像空壳，说明它不该只按“玻璃材质”阅读。
- 路径追踪案例不要直接当实时 shader 模板；它们用于理解物理关系、采样状态和收敛成本。

前端和 AI 检索建议：

- 详情页先显示“光路层级”：一次环境折射、Fresnel/TIR、SDF 出口追踪、ray stack、多介质状态、屏幕水膜、内部体积、光谱路径追踪。
- 对每个透明 shader 自动给出 3 个调试入口：反射/折射/Fresnel 分屏、介质事件或 entry/exit 路径、厚度/吸收/内部密度热图。
- AI 查询“液态玻璃”“玻璃杯”“水滴窗”“宝石晶体”“透明球”“光谱色散”时，应先命中不同分支，再返回可改写案例，避免只按 `glass/refraction` 标签混在一起。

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
