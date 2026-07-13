# Multiple Transparency

```yaml
id: XtyGWD
name: Multiple Transparency
author: P_Malin
source_url: https://www.shadertoy.com/view/XtyGWD
local_folder: assets/love-top-1000/000152-XtyGWD-Multiple_Transparency
render_sample: artifacts/render-samples/XtyGWD-Multiple_Transparency.png
deep_status: reviewed_visual_and_code
```

## 简介

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

## 视觉理解

截图是棋盘桌面上的透明/反射静物：蓝紫玻璃球、红色透明小球和酒杯。透明物体之间有折射、反射和高光，整体偏暖色电影调色。

## 代码理解与教学拆解

### 当前代码阅读

两 pass 结构。Buffer A 是主场景渲染，Image 是景深与 tonemap。Buffer A 顶部定义 camera、SDF trace、surface lighting 和环境函数，核心实验在 `Scene_GetColorAndDepth`：它用固定长度 `RayInfo rayStack[12]` 手动模拟递归光线。

每条 ray 命中后先算 surfaceInfo 和 Fresnel。透明材质会创建折射子 ray，反射材质会创建反射子 ray，并把子 ray 的 index 存在 `iChild0/iChild1`。前向遍历阶段只生成 ray 树，反向遍历阶段从 stack 尾部向前累积子 ray 颜色，再应用玻璃/酒液吸收和 FX。这样在 GLSL 没有递归的情况下也能处理多层透明。

场景 SDF 包括地面、两个 gloss paint 球、玻璃球/碗、酒杯和酒液。`Scene_GetSurfaceInfo` 按 material id 设置 albedo、R0、smoothness、transparency 和 refractive index；玻璃和酒液分别有不同折射率和颜色 extinction。Image pass 从 Buffer A 读取颜色和 CoC，用黄金角 32 taps 做景深 gather，再做暖色 ColorGrade 和 Tonemap。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个手动 ray stack 的多透明物体实验。它在 Buffer A 中构造反射/折射子光线栈，反向累积颜色和吸收，再由 Image pass 做景深和调色，展示多层玻璃、酒液和高光互相穿透的效果。

学习要点：
- GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。
- 透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。
- 子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。
- CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

练习方向：
- 第一阶段先定义固定光线栈。实现 `RayInfo rayStack[12]`，记录 origin、direction、remaining length、IOR、inside object、color、weight、parent/child index 和 termination reason；用调试表显示当前栈内容。
- 第二阶段只做单透明物体。让主 ray 命中一个玻璃球或酒杯，按 Fresnel 创建 reflection child 与 refraction child，记录每条 child ray 的权重、方向和 IOR；先确保出入介质判断正确。
- 第三阶段扩展到多材质静物。加入 glass、wine、gloss paint、背景和桌面，让不同材质有不同 R0、smoothness、transparency、refractive index 与吸收颜色；分屏显示材质 id、inside object 和当前 IOR。
- 第四阶段实现前向展开。主 ray 从栈头开始，命中后按规则分裂或继续，使用能量阈值和 stack size 防止爆炸；统计被截断的 ray 数、低能早停数和最大深度。
- 第五阶段实现反向合成。从栈尾向前合成 child ray 颜色，在父 ray 上应用玻璃/酒液吸收、环境贡献、反射高光和 FX；对比“只正向 throughput”和“固定栈反向合成”的结构差异。
- 第六阶段系统调边界。分别改变 `RAY_STACK_SIZE`、早停阈值、折射率、吸收强度和透明物体数量，观察多层玻璃互相穿透、颜色变暗、丢失反射或截断伪影的边界。
- 第七阶段拆摄影后处理。Buffer A 写颜色和 CoC，Image pass 用黄金角 32 taps 做景深，再比较无景深、景深前、暖色 tonemap 后的静物摄影感；明确 DOF 是后处理层，不是透明栈本体。
- 最后把它作为透明材质高级案例：GLSL 无递归时用固定数组模拟 ray tree，先前向展开，再反向合成；它和 path tracing bounce、单物体折射、屏幕后处理景深要分层学习。

## 其他信息

### 可复用技巧

- GLSL 中无法递归时，可以用固定数组模拟 ray tree，再反向合成子 ray。
- 透明材质需要同时记录当前 inside object 和 refractive index，才能判断出入介质。
- 子 ray 的能量阈值可用于早停，防止反射/折射栈爆满。
- CoC 写入 alpha 后再做单独景深 pass，是 Shadertoy 多 pass 中常见结构。

### 局限

- `RAY_STACK_SIZE` 固定为 12，多层复杂透明会被截断。
- 折射、吸收和景深均为演示级近似，不是完整 path tracing。
- 代码把材质、场景和 stack 调度放在一个大 Buffer 中，后续维护成本高。

### 二次复查记录

这篇适合放在“多层透明 / GLSL 无递归 ray tree”的高级材质章节。它的画面里有蓝色玻璃球、红色透明碗、酒杯、酒液和反射地面，重点不是单个折射公式，而是多个透明物体互相遮挡、反射、折射时，如何在 Shadertoy 的固定循环和无递归限制下管理光线分支。

核心结构是 `RayInfo rayStack[12]`。每个 `RayInfo` 保存 origin、direction、剩余长度、当前介质折射率、所在物体 id、当前颜色、能量权重以及两个 child index。`Scene_GetColorAndDepth()` 先从主相机光线开始向前遍历 stack：每条光线命中表面后计算 surfaceInfo、Fresnel、直接光，并按透明度创建折射 child，按反射率创建反射 child。这样它实际生成了一棵被固定数组截断的反射/折射树。

前向生成之后，代码从 stack 尾部倒序合成颜色。父 ray 会读取 `iChild0/iChild1` 指向的子 ray，把子 ray 颜色按 `vAmount` 累加回来，再对本 ray 应用 atmosphere 和 FX。这个“先展开树、再反向折叠”的模式，是 GLSL 中替代递归函数的关键技巧。它比简单循环 bounce 更适合多个透明物体，因为每次命中都可以同时保留反射与折射两条贡献。

材质层也支撑了多透明表现。`Scene_GetSurfaceInfo()` 为 glass、wine、gloss paint 等物体设置不同 R0、smoothness、transparency 和 refractive index；玻璃区域还会根据局部位置和纹理调整透明度，酒液单独使用高透明度和颜色。Image pass 再读取 Buffer A 的颜色与 CoC，使用黄金角 32 taps 做景深 gather，最后用暖色 tonemap/color grade 把技术 demo 变成静物摄影感。

手册中可把它和 `Refraction + post proc` 对照：`Refraction + post proc` 是单条光线在一个抽象玻璃体内有限反弹，代码短、流程集中；本篇是多个透明对象的栈式分支和反向合成，代码更重，但更接近真实场景里“杯子、液体、玻璃球同时出现”的问题。学习重点应是 ray tree 管理，而不是把它误读成完整 path tracing。

### 质量审计记录

审计结论：这是多层透明、反射/折射 ray tree 和景深后处理的高级案例，源码没有明确统一许可证。它应作为透明材质章节的核心工程样本，重点是 GLSL 无递归环境中的光线栈管理。

教学拆解应围绕 `RayInfo rayStack[12]`：前向阶段从主光线展开反射/折射 child，记录介质折射率、所在对象、能量权重和 child index；反向阶段从 stack 尾部合成子光线颜色，并叠加吸收、环境和 FX。材质层再讲 glass/wine/gloss paint 的 R0、smoothness、transparency 和 refractive index 差异。

质量边界：固定栈大小会截断复杂透明，折射/吸收/DOF 都是演示级近似；代码结构较重。手册中应把它与单物体折射、普通 path tracing bounce 和屏幕后处理景深分层对照。
