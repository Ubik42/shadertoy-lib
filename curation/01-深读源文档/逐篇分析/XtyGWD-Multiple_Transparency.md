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

### 整体流程伪代码

```text
引用 公共逻辑::符号翻转的SDF介质内部出射追踪
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
函数 f缓冲区A(像素坐标):
    世界射线 = f建立世界空间相机射线(像素坐标, 鼠标相机)
    [1] 光线栈 = f初始化固定数组(容量12, 根射线, 空气折射率1, 能量1)
    当前槽 = 0; 下一空槽 = 1
    最多循环 12 次:
        如果 当前槽 >= 12: 结束循环
        当前光线 = f读取槽(光线栈, 当前槽)
        如果 当前光线.剩余长度 <= 0: 继续循环
        [2] 命中 = f场景距离步进(当前光线, 当前介质物体, 最多96步, 阈值0.001, 最远为剩余长度)
        如果 命中天空: 当前光线.颜色 = f采样立方体环境(当前光线.方向)
        否则:
            表面 = f重建材质法线光照(命中, 当前介质物体)
            反射权重 = fSchlick反射率(当前光线, 表面); 透射权重 = (1 - 反射权重) * 表面.透明度
            [3] 如果 透射有效 且 f能量和(透射权重 * 当前光线.能量) > 0.01:
                折射子光线 = f建立折射子光线并切换所在物体与折射率(当前光线, 表面, 命中)
                如果 折射方向有效: f写入子槽(下一空槽, 折射子光线); 当前光线.折射子槽 = 下一空槽; 下一空槽 += 1
            否则如果 f能量和(反射权重 * 当前光线.能量) > 0.01:
                反射子光线 = f建立反射子光线并继承介质(当前光线, 表面)
                f写入子槽(下一空槽, 反射子光线); 当前光线.反射子槽 = 下一空槽; 下一空槽 += 1
        f写入槽(光线栈, 当前槽, 当前光线); 当前槽 += 1
    [4] 对 槽号 从 11 递减到 0:
        当前回收光线 = f读取槽(光线栈, 槽号); 当前回收光线.颜色 += f按子槽索引回收颜色(光线栈, 槽号)
        当前回收光线.颜色 = f按所在玻璃或酒液距离消光(当前回收光线); f写入槽(光线栈, 槽号, 当前回收光线)
    根光线 = f读取槽(光线栈, 0); 根颜色 = 根光线.颜色; 根距离 = 根光线.命中距离
    返回 (根颜色, f弥散圈半径(根距离, 焦平面5))
函数 f图像输出(像素坐标):
    当前颜色与弥散圈 = f采样当前帧缓冲区A(像素坐标)
    [5] 如果 弥散圈 != 0: 颜色 = f黄金角聚集采样(当前帧缓冲区A, 中心1次, 邻域31次)
    返回 f色彩分级与色调映射(3 * 颜色)
```

### 逻辑梳理

1. Buffer A 为每个像素建立世界空间相机射线，并在局部固定数组 `RayInfo[12]` 中保存起点、方向、剩余距离、当前 IOR、所在透明物体、能量、颜色和两个 child 索引。
2. 前向阶段最多处理 12 个槽。每条有效光线用 SDF 最多步进 96 次；命中后再求表面法线、方向光阴影、5 点 AO 和材质，玻璃、酒液与不透明物体分别给出不同透明度和 IOR。
3. 成功折射会更新 `iObjectId`：进入物体时记命中对象，离开同一对象时置 `-1`；距离场也会在当前所在玻璃/酒液内部翻转符号以寻找出口。
4. 虽然结构有反射、折射两个 child 字段，但成功创建折射 child 后源码令 `doReflection=false`，所以同一透明命中不会同时保留反射 child；折射失败/TIR 或不透明命中才创建反射 child，当前实现通常是一条路径链而非分支 ray tree。
5. 反向阶段从槽 11 回到 0，按 child 索引把颜色乘 `vAmount` 加回父槽，并按本段位于玻璃或酒液中的距离做指数消光；Buffer A 把 HDR 根颜色写 RGB，把由根命中距离计算的 CoC 写 alpha。
6. Image 读取当前帧 Buffer A。CoC 非零时做中心加 31 个黄金角邻域样本，共 32 taps；随后曝光、暖色 ColorGrade 和 Tonemap 形成静物摄影观感。
7. Buffer A 的 `iChannel1` 是 cubemap，`iChannel2/3` 是材质纹理；普通 `mainImage()` 不读自反馈 `iChannel0`，只有可选 `mainVR()` 用它读取上一帧双眼相机元数据。

### 关键算法

**1. 固定数组承载路径状态。** `RayStack_Reset()` 先清 12 个槽，根光线使用空气 IOR 1、最大长度 1000 和单位能量。数组避免 GLSL 递归，但 `stackEnd` 写入前没有 `stackEnd<RAY_STACK_SIZE` 检查；一旦生成第 13 条光线就可能越界。另一个边界是无效槽触发 `continue` 时不增加 `stackCurrent`，只靠外层 12 次预算最终结束。

**2. 每槽的 SDF 成本。** 每个槽沿用[符号翻转的 SDF 介质内部出射追踪](../公共逻辑/符号翻转的SDF介质内部出射追踪.md)，但把布尔状态升级为 `iInsideObject` 对象编号。`Scene_Trace()` 每槽最多调用 `Scene_GetDistance()` 96 次，停止于 `abs(distance)<0.001`、累计距离超过剩余长度或预算耗尽。命中槽还需四面体法线 4 次、方向光阴影最多 16 次、AO 5 次场查询，即每个完整命中槽最多 121 次；12 槽理论上限为 1452 次场查询。距离场把地面、彩球、玻璃球/碗/酒杯和酒液合并，并只对当前对象翻转对应介质距离。

**3. 透明命中的单子路径选择。** 折射方向使用 `当前IOR/表面目标IOR`；离开同一对象时 `Scene_GetSurfaceInfo()` 把目标 IOR 设为 1，并把 child 的对象设为空气。能量判定使用 RGB 分量和大于 `0.01`。关键实现差异是成功折射后 `doReflection=false`，所以 Fresnel 反射权重没有生成并行 child；只有 `refract()` 返回零向量时，透射权重才并入反射权重并创建反射路径。`NdotV` 局部变量未使用，钢材分支与 `GetDistanceMug()` 也被注释或未接线。

**4. 反向合成与介质消光。** 介质段长吸收对应[透明介质的 Fresnel、全反射与 Beer 吸收](../公共逻辑/透明介质的Fresnel全反射与Beer吸收.md)，但本例只保留一个透明 child，不是完整反射/透射双分支。每槽最多读取 `iChild0/iChild1` 各一次；有效 child 颜色按 child 自身 `vAmount` 乘回父槽。随后 `Env_ApplyAtmosphere()` 对 `iInsideObject` 为玻璃或酒液的整段使用 `exp(-distance*extinction)`。源码中的 `firstTraceResult` 赋值已被注释，却在反向循环后读取其 `iObjectId`，这是未定义读取；该分支只修改随后未使用的局部值，不影响实际返回的根深度。

**5. CoC 驱动的黄金角景深。** Image 先固定采中心 1 次；`fCoC!=0` 时循环 `i=1..31` 再采 31 次，半径按 `CoC*sqrt(i/32)` 增长，权重取邻样本 alpha 的 `max(0.001,CoC)`。因此每像素是 1 或 32 次 Buffer A 纹理采样。该层只模糊已完成的透明结果，ColorGrade/Tonemap 也只改变摄影表现，不改变介质状态。

### 难点效果怎样形成

多透明静物的可读性来自三层：SDF 和 `iInsideObject` 让路径能连续穿过玻璃/酒液边界，固定槽保存每段 IOR、能量和 child 链并反向回收颜色，环境纹理与路径段消光提供折射参照和厚度染色；景深、暖色分级只在最后包装画面。这里最容易误判的是“两个 child 字段等于实际 ray tree”：当前控制流在成功折射后关闭反射，实际没有同时保留两个 lobe。

可验证删层：删除 Image 的 31 次邻域循环，透明球、酒杯、酒液的折射、路径消光、环境反射和材质颜色全部保留，只会失去焦外散景与静物摄影柔化；删除 Buffer A 中 `iInsideObject` 的距离翻转和出入对象更新，地面与不透明彩球仍可见，但玻璃/酒液射线无法稳定找到出口，多层透明会出现卡面、错误 IOR 或黑块。固定 12 槽、无并行透明反射 child 和越界保护缺失共同限定了它只是演示级多介质路径栈，不是完整路径追踪器。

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

### 教学拆解与改写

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

案例关系：

- 标准角色：本篇是透明材质路线里第一个真正需要“分支光线”的标准案例。它比单 ray inside/outside 状态机更复杂，因为反射和折射同时保留，并在固定数组里形成树。
- 前置依赖：先读 `Liquid in glass` 理解当前介质和 IOR 切换，再读本篇理解多个 child ray 如何继承 `iObjectId`、`fRefractiveIndex` 和 `vAmount`。
- 变体/边界：`Crystal Drops` 也有透明液滴和 DOF，但主体是 cubemap 环境折反射 + 镜头后处理，不维护 ray tree；`2015/12/12` 和 `Cosmic Marble` 是单次折射/内部 SDF 入门，不解决多对象透明互穿。
- 改写方向：先把 `RAY_STACK_SIZE`、能量阈值、反射/折射 child 开关做成可视化调试，再改材质和场景。固定栈最容易出错的不是 Fresnel 公式，而是 child index、inside object 和截断策略。

前端展示建议：提供 ray stack 表、child link 图、当前介质 IOR、`vAmount` 能量、栈截断计数、反向合成步骤和 Buffer A/Image 分屏。景深 pass 要和透明 ray tree 分开开关，避免把摄影后处理误当成多层透明算法的一部分。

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
