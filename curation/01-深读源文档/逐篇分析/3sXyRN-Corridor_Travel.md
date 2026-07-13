# Corridor Travel

```yaml
id: 3sXyRN
name: Corridor Travel
author: NuSan
source_url: https://www.shadertoy.com/view/3sXyRN
local_folder: assets/love-top-1000/000262-3sXyRN-Corridor_Travel
render_sample: artifacts/render-samples/3sXyRN-Corridor_Travel.png
deep_status: reviewed_visual_and_code
```

## 简介

一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。

## 视觉理解

截图是高速穿越发光走廊的画面，左侧大面积黑暗，右侧有橙色和紫蓝色发光方块、线条和强噪点。画面有明显运动模糊和粗糙反射，像赛博隧道里的低采样 path tracing。

## 代码理解与教学拆解

### 当前代码阅读

这是一个短小的 corridor path tracing 风格 shader。`cam` 让相机方向随时间摆动，`camtime` 和 `tick` 制造有节奏的推进；每帧有 `steps` 次采样，用随机 DOF offset 和时间偏移做景深与 motion blur。

内部 bounce 循环只处理盒形走廊的 x/y 墙面交点。命中后根据 `cuv` 网格 ID 生成发光块和线条，`curve` 与 `hash2` 决定哪些格子亮起。之后用 Fresnel 衰减更新 `alpha`，并把反射方向和随机方向按 `rough` 混合，形成粗糙反射的多次散射。它是后来许多反射隧道 shader 的简洁原型之一。

### 教学拆解建议

- 教学书中和 Path Tracer MIS、Bidirectional Laser Tracer 区分：本条是艺术化低采样反射，不是完整路径追踪教程。
- 可补“throughput alpha / Fresnel energy”的简化解释。
- 前端标签建议增加 corridor-raybox、rough-reflection、pathtracing-inspired。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。

学习说明：

一个低采样路径追踪风格的赛博走廊 shader。它用盒形墙面交点构造无限隧道，用哈希网格生成发光块，再通过三次粗糙反射 bounce、DOF 和 motion blur 制造高速穿梭的反射空间。

学习要点：
- 这篇把场景限制成无限盒形走廊，只需求 x/y 墙面解析交点，就能避免通用 SDF 或 BVH。
- 外层多样本负责 DOF offset 和 motion-blur 时间偏移，低采样噪点被速度感吸收成风格。
- 内层 3 次 bounce 在墙面 UV 上查询 emissive grid，反射方向在 pure reflect 和随机方向之间按 roughness 混合。
- `alpha` 是路径 throughput，Fresnel 让掠射角保留更多能量，发光 panel 才能在多次反射中延续。
- 它是 path-tracing-inspired 的艺术化走廊，不是严格物理路径追踪；学习重点是解析走廊、emissive grid 和低采样反射。

练习方向：
- 第一阶段只保留解析墙面。用 x/y 两组墙面的解析交点做无限盒形走廊，输出命中轴、命中深度、墙面 UV 和格线。
- 第二阶段检查推进稳定性。让相机持续向前飞行，单独显示 `floor/frac` 后的墙面编号和局部坐标，确认 cell 不会随时间跳裂。
- 第三阶段加入 emissive panel。用墙面 UV 的整数格 hash 选择发光块，把面板亮度、颜色、开关节奏拆成三张调试图，再用 `curve/time` 做沿走廊传播的灯光动画。
- 第四阶段加入粗糙反射 bounce。先固定 roughness 和反射次数，再逐步打开 Fresnel、throughput 衰减、随机半球扰动，观察发光格子在二次/三次反射中如何变软、变暗、变宽。
- 第五阶段拆路径能量。输出每次 bounce 的 `alpha`、Fresnel、emissive 命中和累积颜色，理解低采样路径追踪风格如何维持发光能量。
- 第六阶段做采样实验。并排比较无随机、仅 DOF、仅 motion blur、DOF+motion blur 四种输出，确认速度感主要来自相机时间偏移和镜头随机偏移。
- 第七阶段替换灯光语义。把格子灯换成条形灯、警示灯、断续霓虹三套版本，训练解析几何不变时如何通过 emissive grid 改氛围。
- 第八阶段写艺术化边界。它是 path-tracing-inspired 走廊，不是严格物理 renderer；整理哪些部分是解析几何，哪些是噪声采样，哪些是人为调色。

- 增加解析走廊求交面板。显示 x/y 墙面候选距离、最近墙轴、命中 UV、cell id、局部格线和相机 forward tick，说明无限走廊不需要完整 SDF。
- 做 emissive grid 调试。分别显示 `hash2(id)`、`curve(time)`、sin 条件、灯块 mask、灯色和沿走廊传播节奏，把发光面板从反射噪声里剥离出来。
- 建 bounce 能量追踪。每次反射显示 pure reflection、随机半球方向、roughness mix、Fresnel、throughput `alpha`、命中发光贡献和累计颜色。
- 做采样风格对照。比较无随机、仅 DOF、仅 motion blur、DOF+motion blur、低/高 sample 数，解释噪点如何被速度感和景深吸收。
- 前端展示建议：提供 ray-box corridor stepper、emissive-grid viewer、bounce-throughput graph、DOF/motion-blur sampling compare、noise/style controls、unknown-license badge 和“艺术化低采样反射走廊非严格路径追踪”提示。

## 其他信息

### 可复用技巧

- 无限走廊可以只求 x/y 墙面交点，不必完整建模。
- 发光图案可由墙面 UV 的整数格 ID 哈希生成。
- Fresnel 适合控制每次反射后的能量留存。
- 少量路径采样加 motion blur 能把噪点转化为速度感。

### 局限

- 视觉噪点明显，属于低采样风格的一部分。
- 场景结构固定为盒形走廊。
- 光照是启发式累积，不是严格物理路径追踪。

### 二次复查记录

Corridor Travel 是“极简路径追踪语法做赛博走廊”的样本。它不使用通用 BVH 或复杂 SDF，而是把场景限制成无限盒形走廊，直接求射线和 x/y 墙面的解析交点，再用几次粗糙反射 bounce 积累发光格子。教学时应把它归入 path-tracing-inspired，而不是严格物理 renderer。

主循环有两层随机性：外层 `steps=30` 做多样本，给每个样本随机 DOF offset 和 motion blur 时间偏移；内层 3 次 bounce 求墙面命中。由于走廊只有 x/y 墙，`box = max((size-s)/r, (-size-s)/r)` 后取 `min(box.x, box.y)` 就能得到最近墙面，避免了完整几何查询。

发光内容来自墙面 UV 的整数格 `id`。`hash2(id)`、`curve(time,...)`、`sin(p2.x)*sin(p2.z*.4)` 决定哪些格子亮起，再把颜色按当前 throughput `alpha` 加到 `col`。反射方向先取纯反射 `pure=reflect(r,n)`，再和随机半球方向按 `rough` 混合；`alpha *= fresnel*.9` 让掠射角保留更多能量。

它的好处是短小、有速度感、噪点本身也像风格；坏处是结构非常固定。复用时可保留“解析盒走廊 + emissive grid + stochastic rough reflection”的框架，再替换格子发光规则和相机节奏。

### 质量审计记录

审计结论：这篇应归入 path-tracing-inspired 反射走廊，而不是完整物理路径追踪。截图的高速、噪点、橙紫发光和粗糙反射，来自固定盒形走廊、发光网格、30 次随机采样和 3 次反射 bounce。

教学重点是几何约束带来的简洁性：走廊只检查 x/y 墙，`max((size-s)/r,(-size-s)/r)` 后取最近墙面即可；墙面 UV 的整数格 `id` 通过 `hash2`、`curve` 和 sin 条件生成发光块；每次 bounce 用 Fresnel 更新 throughput `alpha`，并把随机方向和 `reflect` 混合成 rough reflection。DOF offset 和 `camtime/tick` 给画面速度感。

质量边界：没有标准许可证信息可见，应谨慎复用；噪点和能量累积是艺术化低采样效果。教学上可把它作为 Traced Tunnel 的简洁前置样本，说明从极小代码到更完整反射隧道的演化。
