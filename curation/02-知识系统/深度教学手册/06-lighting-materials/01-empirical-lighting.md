# 6.1 Diffuse、Specular、Rim 与经验补光

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

用法线、光向和视向组织基础直射光与艺术补光。

## 学习定位

### 要掌握的概念

- Diffuse、Specular、Rim 与经验补光
- 用法线、光向和视向组织基础直射光与艺术补光。

### 练习目标

- 在源码中定位“Diffuse、Specular、Rim 与经验补光”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #215 More Fractal Ropes / 分形绳索 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_fractal_rope_fold_cubemap_reflection_deep） | 一个分形绳索 raymarch shader。它在 xz 截面上反复执行 abs mirror、旋转、偏移和尺度递减，把简单圆形距离迭代成多股交织绳索；命中后用差分法线、简单漫反射、cubemap 反射和余弦调色板生成高反射材质。几何复杂… | [doc](../../../01-深读源文档/逐篇分析/7sscW4-More_Fractal_Ropes.md) |
| #535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。 | [doc](../../../01-深读源文档/逐篇分析/MllSDX-Dying_Universe.md) |
| #588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。 | [doc](../../../01-深读源文档/逐篇分析/Mss3WN-MetaHexaBalls.md) |
| #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构 | 已深读，已有二次复查记录（reviewed_visual_and_code_hex_torus_hive_glow_deep） | 一个 hex metric torus hive shader。它用六边形范数 hexa 替代普通长度，构造出硬边蜂巢感的 torus/knot 截面；截面经过旋转和双层 abs 折叠形成多层沟槽；再与一个上下移动的发光球做并集，通过全局… | [doc](../../../01-深读源文档/逐篇分析/NsdXzf-Torus_Hive.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：2 个。先读 #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构、#588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 解析射线求交：1 个。先读 #535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 空间折叠与分形距离估计：1 个。先读 #215 More Fractal Ropes / 分形绳索 raymarch shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。

本章学习目标：用法线、光向和视向组织基础直射光与艺术补光。

## 本章技术分布

- Shader 数量：4
- 难度范围：2-3
- 角色结构：案例 2，核心 2
- 预览能力：完整可预览 4
- 整理质量：初次深读 4，二次复查 4，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 镜面反射、环境贴图与二次射线 | 2 |
| SDF 基元与距离函数语义 | 2 |
| Sphere Tracing、命中条件与法线估计 | 2 |
| 材质载荷、对象装配与复杂 Map 查询 | 1 |
| 镜像、极坐标折叠与万花筒对称 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |
| IFS、KIFS 与固定轮数仿射折叠 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（2）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 SDF 基元与距离函数语义、Sphere Tracing、命中条件与法线估计、材质载荷、对象装配与复杂 Map 查询。 本章目标仍然是：用法线、光向和视向组织基础直射光与艺术补光。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构 | 2 | 案例 | 用多边形范数替换欧氏长度，可以快速改变 SDF 风格。；双层 abs 折叠适合做嵌套台阶、槽线和蜂巢边。；正交 raymarch 适合展示雕塑式几何。；小发光体可以用距离反比在 … |
| #588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | 3 | 核心 | metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse … |

## 案例详解

### #215 More Fractal Ropes / 分形绳索 raymarch shader

- 原站：https://www.shadertoy.com/view/7sscW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/7sscW4-More_Fractal_Ropes.md)
- 学习位置：06 光照、材质与透明介质 / Diffuse、Specular、Rim 与经验补光
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_rope_fold_cubemap_reflection_deep）
- 技术标签：镜面反射、环境贴图与二次射线、IFS、KIFS 与固定轮数仿射折叠、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个分形绳索 raymarch shader。它在 xz 截面上反复执行 abs mirror、旋转、偏移和尺度递减，把简单圆形距离迭代成多股交织绳索；命中后用差分法线、简单漫反射、cubemap 反射和余弦调色板生成高反射材质。几何复杂度来自 folding，材质复杂度来自环境反射。 在学习地图里，它是“折叠形体 + 反射材质”的案例。它说明抽象分形不一定要靠颜色花哨，给它稳定法线和 cubemap 后就会具备雕塑质感。

**做法拆解**

### 当前代码阅读 Common 里提供几个工具：pal 是 IQ 风格余弦调色板，thc/ths 是 tanh 压缩的 cos/sin，h21 是 hash。这份 shader 实际主线主要用到 pal。 GetDist(vec3 p) 是几何核心。它取 p.xz 作为截面： uv.x = abs(uv.x) 先做左右镜像。循环 9 次，每次把 uv 向一个方向偏移、按 y 和时间旋转、再镜像： 这是一种迭代 folding：每轮把空间折回一侧，再旋转和缩小尺度。m 决定下一轮偏移尺度，并被 cos(8*length(uv)) 轻微调制，因此绳索半径和间距会产生波纹。 最终距离是： 也就是到当前折叠后圆形截面的距离。乘 0.5 让 raymarch 更保守。 Raymarch、normal 和 camera 都是标准模板：RayMarch 累加 GetDist，GetNormal 三轴差分，GetRayDir 根据相机位置和目标生成射线。相机当前固定在半径 5.5 的位置，y 随时间上升，目标也随 y 上升，因此画面像沿绳索结构向上移动。 材质命中后先做 diffuse： 然后用反射方向采样 cubemap： 抽象绳索之所以显得像金属或玻璃，很大程度来自 cubemap 反射和 r.y 调色，而不是复杂 BRDF。 ### 教学拆解 建议按六步读： 1. 先读 uv = p.xz，确认几何主要在截面空间生成。 2. 再读 uv.x=abs(uv.x)，理解镜像 folding。 3. 再读循环里的 uv -= m*q 和 Rot(th)，理解绳索为何弯曲交织。 4. 再读 m *= ...，理解尺度递减和波纹调…

**独特亮点**

复杂绳索可以由 2D 截面 folding 生成，不一定要扫掠曲线。；abs 镜像加旋转是构造 kaleidoscopic/fractal 结构的基本积木。；对不严格距离函数乘小于 1 的系数能提高 raymarch 稳定性。；抽象几何加 cubemap 反射能快速获得金属/玻璃质感。；Common pass 适合放调色板、hash、数学工具，主 pass 更清晰。

**学习动作**

- 在源码中定位“Diffuse、Specular、Rim 与经验补光”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...、#647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构、#535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

**边界与注意**

- 几何没有真实绳股拓扑，只是折叠距离场形成的视觉绳索。
- cubemap 决定了很多质感，换环境贴图会明显改变画面。
- 没有阴影、AO 或多次反射，结构层次主要靠法线和反射。

### #535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

- 原站：https://www.shadertoy.com/view/MllSDX
- 深读：[doc](../../../01-深读源文档/逐篇分析/MllSDX-Dying_Universe.md)
- 学习位置：06 光照、材质与透明介质 / Diffuse、Specular、Rim 与经验补光
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个解析星点和反射地面的宇宙粒子 shader。它用 bounce 曲线让 100 个星点反复升降，沿相机 ray 计算到每颗星的最近距离生成亮度，并在地面上叠加漫反射和高光反射。

**做法拆解**

### 当前代码阅读 单 Image pass，主体不是 SDF 场景，而是 ray 与程序化星点的解析距离。代码定义 100 个 star，每个 star 由 seed 决定位置、颜色、大小和 bounce 时间。BounceNorm 根据衰减参数构造多次弹跳曲线，CalcStarPos(i) 把星点放在 x/z 随机、y 按 bounce 高度变化的位置上，并返回 fade。 Star(ray, seed) 对每颗星求 ray 上最近点 ClosestPoint(r,sparkPos)，用最近距离平方的倒数得到亮度。Stars(ray) 遍历 NUM_STARS=100 叠加所有星光。颜色在 COOLCOLOR、HOTCOLOR、MIDCOLOR 之间随时间和 fade 变化，HOTCOLOR 还会周期性混向白色。 Ground(ray) 处理地面。若 ray 向下，先求与 y=0 平面的交点，然后对每颗星计算到地面点的方向和距离，叠加弱 diffuse light；开启 FLOOR_REFLECT 时还用反射方向与星光方向的高次幂做细长 specular，并用 fresnel 加强低角度反光。 相机围绕原点旋转，camHeight 用 PeriodicPulse 在高处和近地之间变化。最终输出就是 Ground(cam.ray) + Stars(cam.ray)，没有后期 tone mapping，所以画面保持暗背景和稀疏高亮点。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、音频、鼠标、键盘与交互控制。难度 3…

**独特亮点**

点光/星点可用 ray 到点的最近距离直接渲染，不必建 SDF 球。；Bounce 曲线函数适合做粒子出生、弹跳和衰减动画。；地面反射可以只对点光方向做 specular 估计，成本比反射场景低很多。；颜色 ramp 随时间改写全局冷热色，可让简单粒子场有音乐可视化感。

**学习动作**

- 在源码中定位“Diffuse、Specular、Rim 与经验补光”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构、#215 More Fractal Ropes / 分形绳索 raymarch shader、#588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...

**边界与注意**

- 星点数量固定为 100，密度和亮度主要靠手调。
- 缺少真实曝光控制，静态截图可能显得偏暗。
- 推荐搭配音乐/暗环境观看，本地截图只保留视觉结构。

### #588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...

- 原站：https://www.shadertoy.com/view/Mss3WN
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mss3WN-MetaHexaBalls.md)
- 学习位置：06 光照、材质与透明介质 / Diffuse、Specular、Rim 与经验补光
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线、Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

**做法拆解**

### 当前代码阅读 单 Image pass。代码声明 object_count = 9，每帧用不同频率的 sin 把 9 个 metaball 位置写入 bpos。dist 对每个位置同时计算近似 box 形和 sphere 形，使用 smoothstep(-1, 1, d-nd) 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。 渲染是 33 步 raymarch。命中后 normal 差分法线，object_material 计算环境、漫反射和反射：occlusion 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。 ### 教学拆解建议 - 标签建议：metaball-like、smooth distance blending、hexa ball、raymarch、directional occlusion、NC-SA。 - 可与传统势场 metaballs 对比，说明这里的混合是距离层面的视觉近似。 - 手册中应指出 occlusion(p,n/light/r) 分别服务环境、阴影和反射。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。 学…

**独特亮点**

metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。；低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。；背景色函数参与反射，能让简单物体看起来更有环境。；鼠标旋转相机是检查隐式体三维结构的低成本交互。

**学习动作**

- 在源码中定位“Diffuse、Specular、Rim 与经验补光”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构、#215 More Fractal Ropes / 分形绳索 raymarch shader、#535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

**边界与注意**

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- dist 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

### #647 Torus Hive / 蓝紫色的环形蜂巢/扭结结构

- 原站：https://www.shadertoy.com/view/NsdXzf
- 深读：[doc](../../../01-深读源文档/逐篇分析/NsdXzf-Torus_Hive.md)
- 学习位置：06 光照、材质与透明介质 / Diffuse、Specular、Rim 与经验补光
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_torus_hive_glow_deep）
- 技术标签：Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义、闪电、极光、霓虹与发光能量线、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 hex metric torus hive shader。它用六边形范数 hexa 替代普通长度，构造出硬边蜂巢感的 torus/knot 截面；截面经过旋转和双层 abs 折叠形成多层沟槽；再与一个上下移动的发光球做并集，通过全局 glow 累积、AO、specular 和蓝紫配色形成等轴测发光装置。 在学习地图里，它是“改变距离度量改变造型语言”的案例。普通 torus 一旦从 Euclidean length 换成 hex norm，就会从圆润甜甜圈变成蜂巢/折纸/硬表面结构。

**做法拆解**

### 当前代码阅读 hexa(vec2 p) 是关键基础： 它不是 length(p)，而是六边形范数。用它做距离时，圆会变成六边形/蜂巢状轮廓。 torus(vec3 p, vec2 rs) 先在 xy 平面计算 hex 半径： 普通 torus 通常用 length(p.xy)-R，这里改成 hexa(p.xy)-R，所以环的主轮廓有六边形截面感。之后它把局部截面旋转、折叠成层状槽： 两层 abs 把截面折出重复嵌套边，最终再用 hexa(q)-rs.y 得到六边形管壁。 SDF(vec3 p) 先对视角/场景做固定旋转： 这让画面呈现等轴测角度。随后计算 torus hive： 注意这里使用 p.xzy 调整轴向。球体随时间在 y 方向上下移动： min(t,s) 是 torus 和球的并集。g1 是全局光晕累积，每次 SDF 被采样都会根据到球的距离加一点亮度。严格来说这不是纯函数式 SDF，因为它有副作用；但在短 shader 中用来快速得到中心发光。 主函数是正交风格 raymarch：相机 origin 根据屏幕 uv 平铺在 z=-50 平面，方向固定向 +z： 命中后用差分法线、三次 AO 采样、半角 specular 和蓝紫/青色混合着色。最后 col += g1*0.5 加上中心球的 glow。 ### 教学拆解 建议按五步读： 1. 先对比 hexa(p) 和 length(p)，理解六边形度量。 2. 再读 torus 的 hexa(p.xy)-rs.x，理解主环形轮廓。 3. 再读 abs(abs(q)-.6)-.3，理解层叠槽如何产生。 4. 再读 SDF 中 torus 与 sph…

**独特亮点**

用多边形范数替换欧氏长度，可以快速改变 SDF 风格。；双层 abs 折叠适合做嵌套台阶、槽线和蜂巢边。；正交 raymarch 适合展示雕塑式几何。；小发光体可以用距离反比在 SDF 采样时累积 glow。；多个 AO 半径叠加能给简单几何增加层次。

**学习动作**

- 在源码中定位“Diffuse、Specular、Rim 与经验补光”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#588 MetaHexaBalls / 早期 metaball/hexa-ball raymarch...、#215 More Fractal Ropes / 分形绳索 raymarch shader、#535 Dying Universe / 解析星点和反射地面的宇宙粒子 shader

**边界与注意**

- g1 是全局副作用，SDF 不再是纯函数；复杂化后容易导致调试困难。
- 没有真实阴影或反射，材质主要靠 AO/specular 和配色。
- hexa 度量带来硬边美感，但不适合需要真实圆形截面的 torus。
