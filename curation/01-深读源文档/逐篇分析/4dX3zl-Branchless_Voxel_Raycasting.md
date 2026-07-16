# Branchless Voxel Raycasting

```yaml
id: 4dX3zl
name: Branchless Voxel Raycasting
author: fb39ca4
source_url: https://www.shadertoy.com/view/4dX3zl
local_folder: assets/love-top-1000/000188-4dX3zl-Branchless_Voxel_Raycasting
render_sample: artifacts/render-samples/4dX3zl-Branchless_Voxel_Raycasting.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

## 视觉理解

截图是灰白色体素房间/通道，墙面、地板和天花板由方块台阶组成。画面没有材质纹理，主要用明暗和体素边界展示 raycasting 算法。

这是典型 DDA voxel traversal 的可视化示例，视觉朴素但结构清楚。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    最大遍历轮数：标量，固定=64

输出
    最终颜色：RGB，显示空间；alpha 未写入

核心数据
    相机起点：三维位置，世界空间
    射线方向：方向，世界空间，源码未归一化
    当前格：三维整数位置，体素网格空间
    下一边界距离：三维距离，非负射线参数，分别对应下一处 x/y/z 格面
    选轴遮罩：三轴布尔遮罩，表示最近格面；初始命中时未初始化

引用 公共逻辑::规则网格DDA与体素边界遍历
顶层流程
    [1] 体素占据规则 = 对任意格坐标调用 f在格中心组合球盒布尔场；只返回占据标识，不返回推进距离
    屏幕坐标 = 2 * 像素坐标 / 分辨率 - 1
    相机起点, 射线方向 = f构造并绕世界纵轴旋转射线(屏幕坐标, 时间)
    当前格 = f向下取整(相机起点)
    [2] 每轴格距, 每轴步向, 下一边界距离 = f初始化三维DDA状态(相机起点, 射线方向, 当前格)
    选轴遮罩 = 未初始化
    循环 步号 = 0 到 63:
        当前格占据 = f在格中心组合球盒布尔场(当前格)
        [3] 如果 当前格占据：continue；本轮及以后都不推进，直到 64 轮耗尽
        [4] 选轴遮罩 = f选择最早格面并推进DDA状态(下一边界距离, 每轴格距, 每轴步向, 当前格)
    [5] 最终颜色 = f按最后选轴遮罩映射灰度(选轴遮罩, X=0.5, Y=1.0, Z=0.75)
    写出 最终颜色.rgb；保持 alpha 未定义

关键子过程
    函数 f在格中心组合球盒布尔场(
        格坐标：三维整数位置<体素网格空间>
    ) -> 标识<是否占据>
        格中心 = 格坐标 + 0.5
        内球距离 = length(格中心) - 7.5
        盒距离 = f估计轴对齐盒有符号距离(格中心, 半尺寸=6)
        外球距离 = length(格中心) - 25
        组合距离 = min(max(-内球距离, 盒距离), -外球距离)
        返回 组合距离 < 0
```

### 逻辑梳理

一句话心智模型：先用程序布尔场决定哪些整数格被填充，再让射线逐格跨过最近网格面，最后把进入体素时的轴向直接映射成灰度。

1. **建立旋转观察射线。** Image Pass 只拿到当前像素、屏幕尺寸和时间，不读取任何通道；它从屏幕位置构造世界空间射线，并把起点与方向一起绕 Y 轴旋转。产出的相机起点和射线方向交给 DDA，时间变化因此表现为相机绕静态体素场穿行。
2. **生成当前格的占据标识。** 射线起点所在的整数格已经确定，`getVoxel` 在格中心组合两个球和一个盒的有符号值，只输出“占据/空”标识。这个标识供每轮遍历判断是否到达实体，连续距离值不会被当成射线步长。
3. **初始化格面事件。** 已有起点、方向和当前格后，源码计算每轴跨一格的参数增量、正负步向以及第一次到达 x/y/z 格面的参数。产出的 `deltaDist`、`rayStep`、`sideDist` 是后续 64 轮共享的 DDA 状态，方向分量接近零时对应增量趋于无穷。
4. **沿最近格面推进。** 当前格为空时，向量比较选择最小 `sideDist` 对应的轴，并同时更新该轴的边界参数与格坐标。每轮产出下一个待查询体素和最后跨越轴；这种离散跨格保证访问顺序稳定，也避免把布尔占据场误作 SDF 步进。
5. **保留源码的冻结命中。** 一旦当前格占据，`continue` 会让剩余轮次重复查询同一格，DDA 状态和进入该格前的选轴遮罩保持不变。它维持可见命中面，却固定支付 64 次占据查询；初始格就占据时遮罩仍未初始化，遍历耗尽时也没有独立未命中状态。
6. **把跨越轴变成画面。** 循环结束后，最后遮罩把 X、Y、Z 面分别映射为 0.5、1.0、0.75 灰度并写入 RGB，形成无需法线和灯光的方块朝向。预算耗尽仍会沿用最后一次跨格轴着色，且 alpha 没有写入，这两点都是最终输出协议的源码边界。

### 关键算法

**1. 程序占据场是布尔 CSG，不是用来推进的连续距离。** `getVoxel` 在格中心 `p=c+0.5` 计算 `min(max(-sdSphere(p,7.5), sdBox(p,6)), -sdSphere(p,25))<0`。`max(-内球, 盒)` 保留“盒内且内球外”的壳，随后与“半径 25 球外”做并集；函数最终只返回布尔值，SDF 数值没有进入射线步长。删掉外层 `-sdSphere(p,25)` 后，外围封闭占据区消失，但中心盒状球壳和 DDA 流程仍保留。

**2. DDA 初始化把射线参数换成逐轴格面时刻。** 共同状态和边界公式见[规则网格 DDA 与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)。本例源码使用 `deltaDist=abs(length(rayDir)/rayDir)`；`length(rayDir)` 让三个分量对应同一种射线长度尺度，分量接近零时该轴趋于无穷，表示几乎不会跨过该轴格面。`sideDist` 根据起点在当前格内的位置和方向符号，给出第一次 X/Y/Z 边界事件。这里没有纹理、反馈或跨帧状态，每像素都从头初始化。

**3. 命中后的 `continue` 实际是“冻结 64 轮”。** 每轮开头调用一次 `getVoxel`，因此固定执行 64 次占据查询；命中后不再更新 `mask`、`sideDist` 和 `mapPos`，余下查询重复同一占据格。这保留了进入该格之前的面遮罩，但比直接 `break` 多做无效检查。若相机初始就在占据格，`mask` 从未赋值；这是未初始化状态，不是合法命中协议。

**4. 无分支遮罩选择最小边界轴。** 实际式子是 `lessThanEqual(sideDist.xyz, min(sideDist.yzx,sideDist.zxy))`：某分量不大于另外两分量时，该轴为真，再以 `mask*deltaDist` 和 `mask*rayStep` 完成状态更新。源码注释称其选择 “largest component”，与代码相反；它选择的是最小 `sideDist`。完全相等时可同时推进两轴或三轴，避免在棱角事件上任意偏向单轴。

**5. 面色直接读取最后一次 DDA 事件，而非表面法线。** `mask.x/y/z` 依次覆盖颜色为 0.5、1.0、0.75；没有命中布尔值、距离、位置或材质记录。64 步耗尽时仍会把最后一次跨格轴画成表面，初始命中时颜色未定义，而且 `fragColor.a` 始终未写。把耗尽路径改成明确背景色后，真正体素轮廓保留，远处由预算伪造的整屏面色消失。

### 难点效果怎样形成

画面的方块通道由三层组成：程序 CSG 决定哪些整数格被填充，DDA 保证射线按格面顺序访问这些格子，最后的轴遮罩灰度让三个朝向无需法线和光照也能区分。相机绕 Y 轴旋转、Y 位置随时间摆动，静态占据场因此呈现穿行感；视觉上像有明暗照明，实质只是面轴分类。

把 branchless 遮罩替换成源码保留的嵌套 `if` 版本，格子序列和三档面色应基本保留，消失的是向量化选轴写法而不是体素结构。把 `continue` 改成首次占据即 `break`，可见命中面保持不变，同时去掉命中后重复到第 64 轮的占据查询；再补上未命中背景，才能消除预算耗尽仍着色的假表面。

## 其他信息

### 可复用技巧

- DDA 的状态核心是当前格子、每轴步长、每轴到边界距离和步进方向。
- 用向量 mask 代替 if，可以让三轴选择更适合 SIMD/GPU 执行。
- 灰模体素场适合单独验证 traversal，再逐步加材质和光照。
- 这个条目可作为 voxel raycasting 与 SDF raymarching 的对照。

### 局限

- 当前示例只展示占用体素，没有纹理、AO 或复杂光照。
- branchless 写法可读性低于传统 if DDA。
- 性能收益依赖硬件和编译器，实际项目中仍需 profiling。

### 教学拆解建议

- 标签建议：voxel raycasting、DDA、branchless mask、离散网格、axis face shading、SDF 对照。
- 手册中应画出 `sideDist.x/y/z` 哪个最小就跨哪个网格面的示意。
- 可补充一个传统 if DDA 伪代码，再映射到 mask 写法，降低理解门槛。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：核心样本。

学习说明：

一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。

学习要点：
- 这篇是离散体素 DDA traversal 的基础对照条目，重点不是材质，而是格子状态如何推进。
- DDA 状态由 `mapPos`、`deltaDist`、`rayStep`、`sideDist` 组成：当前格、每轴格距、步进方向和到下一网格面的距离。
- 传统 DDA 用 if 选择最小 `sideDist`，这里用 `lessThanEqual(... min(...))` 生成 mask 来无分支选择轴。
- `sideDist += mask*deltaDist` 与 `mapPos += mask*rayStep` 同时完成边界距离更新和格子移动。
- 源码注释中“largest component”按表达式应理解为最小 side distance 轴；教学时要纠正这一点。
- 命中后 `continue` 的写法相当于冻结 traversal 状态，初学应先读传统 `break` 版本再看 branchless 版本。
- 它适合和 SDF raymarch 对比：DDA 每步跨离散边界，SDF 每步走连续距离估计。

练习方向：
- 先写传统 if 版 2D DDA，用颜色显示每步跨过的是 x 轴还是 y 轴边界，并在屏幕角落输出当前 cell、`sideDist` 和 `deltaDist`。这个版本要足够直观，作为后续 branchless 改写的对照基准。
- 扩展到 3D，输出 `sideDist.x/y/z` 中最小轴对应的法线颜色，确认命中面方向、步进方向和当前体素坐标都一致。先用简单平面或盒子体素场验证，不急着写复杂迷宫。
- 把 if 选择改成 vector mask 写法，并和传统版本逐步对照输出：同一条射线每一步的 cell、mask、side distance 都应完全一致。这个练习用于把 `lessThanEqual(... min(...))` 从“看不懂的向量表达式”还原成最小轴选择。
- 做一个简单 `getVoxel(mapPos)` 占用函数，例如周期墙体、台阶或中心房间，只验证命中控制流和最终 face shading。先用传统 `break` 版本讲清命中，再读源码里命中后冻结状态的短写法。
- 加一个对照页说明 voxel DDA 与 SDF raymarch 的状态变量、步长含义和适用场景差异：DDA 跨离散格子边界，SDF 走连续距离估计。用同一个盒子场景各实现一版，比较步数和边界稳定性。
- 最后增加一个小型性能/可读性实验：传统 if、branchless mask、混合写法三者并排保留。记录 branchless 可能减少分支分歧，但可读性和实际收益都需要结合硬件 profiling 判断。
- 增加 DDA state inspector。逐步显示 `mapPos`、`deltaDist`、`rayStep`、`sideDist`、选中 axis mask、当前 voxel 占用和最终 face normal。
- 做 if-vs-mask 对照。传统 if 选择最小 `sideDist`、branchless `lessThanEqual` mask、混合写法三版逐步输出同一条 ray 的 cell 序列。
- 建命中控制流面板。传统 `break` 命中、源码 `continue` 冻结状态、最终 axis mask 上色和 face shading 逐项解释，避免初学者误读。
- 做 DDA/SDF 步长比较。同一盒子/墙体场景中显示 DDA 每步跨网格边界、SDF 每步走距离估计、步数、漏检风险和适用结构。
- 前端展示建议：提供 voxel-DDA stepper、sideDist axis graph、branchless-mask visualizer、hit-flow compare、DDA-vs-SDF lesson card 和“最小 side distance 轴/注释纠偏”提示。

### 二次复查记录

这条应作为“体素 DDA traversal”与 SDF raymarch 的对照案例。它不使用距离场步进，而是维护当前体素 `mapPos`、每轴穿过一个格子的距离 `deltaDist`、射线步进方向 `rayStep`、以及到下一条 x/y/z 网格边界的距离 `sideDist`。每一步只跨到最近的下一个体素边界，因此适合离散网格世界。

branchless 部分的核心是 `lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))`。这个 mask 选出当前最小的 side distance，也就是射线下一次撞到的轴向网格面，然后用向量乘法同时更新 `sideDist` 和 `mapPos`。源码注释中有一句把它说成 largest component，这里按实际表达式应理解为最小轴选择。

命中逻辑也值得说明：`getVoxel(mapPos)` 为真时循环 `continue`，没有立即 `break`，相当于命中后冻结 traversal 状态，保留进入该体素前的 axis mask，最后用 mask 给可见面上色。这个写法很短，但教学中最好改写成传统 `break` 版本和 branchless 版本并列，读者更容易理解状态更新顺序。

### 质量审计记录

审计结论：这篇应归入 branchless voxel DDA traversal / discrete-grid raycasting / SDF raymarch contrast。它画面朴素，但非常适合解释“离散体素 traversal”和“连续 SDF sphere tracing”的不同。

教学手册中建议按 DDA 状态变量讲：`mapPos` 是当前体素格，`deltaDist` 是穿过一个体素在各轴上的射线长度，`rayStep` 是每轴正负方向，`sideDist` 是到下一条网格边界的距离。传统 DDA 用 if 选最小 `sideDist`；这里用 `mask = lessThanEqual(sideDist.xyz, min(sideDist.yzx, sideDist.zxy))` 选轴，再通过 `sideDist += vec3(mask)*deltaDist` 和 `mapPos += ivec3(mask)*rayStep` 完成无分支推进。

质量边界：源码注释把选中的轴称为 largest component，但实际表达式选择的是最小 side distance。循环里 `if (getVoxel(mapPos)) continue` 的写法等价于命中后冻结 traversal 状态，教学书中最好同时给出传统 `break` 版本，避免读者误解命中控制流。源码未见明确许可证，适合概念学习。
