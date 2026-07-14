# 2D SDF Toy

```yaml
id: XsyGRW
name: 2D SDF Toy
author: hughsk
source_url: https://www.shadertoy.com/view/XsyGRW
local_folder: assets/love-top-1000/000119-XsyGRW-2D_SDF_Toy
thumbnail: assets/love-top-1000/000119-XsyGRW-2D_SDF_Toy/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_sdf_debug_distance_trace_deep
```

## 简介

一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracing 的简洁可视化工具。

在学习地图里，它是“距离场概念可视化”的基础案例。它不追求美术复杂度，而是把调试图本身做成学习材料。

## 视觉理解

画面是一个 2D 距离场调试工具：两个橙色圆形合并，背景显示蓝黄渐变的距离值，等距线一圈圈环绕形体，黑色边界清楚标出零等值线。鼠标按下时还能显示 2D raymarch 的步进圆和射线路径。它不是成品视觉作品，而是一个教学/实验用 SDF 可视化器。

这个案例的价值在于它把 2D SDF 的几个概念直接画出来：距离值、正负区域、零边界、等距线、solid mask、smooth union、line/segment、以及基于当前距离前进的 raymarch。它适合当作手册里最基础的“读懂距离场”案例。

它适合放在“2D SDF 调试与可视化”章节。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率

[1] 编译时由 场景编号 选择正弦曲线、圆、偏移圆、硬并集双圆或平滑并集双圆
编译时由 显示编号 选择距离图、步进边缘图、实体图或正负极性图

函数 f当前场距离(点):
    [2] 默认返回 f最小值(
        f圆距离(点 - (f余弦(时间), f余弦(时间))),
        f圆距离(点 + (f正弦(时间), 0)))

函数 f主图像(输出颜色, 像素坐标):
    点 = f中心化并修正宽高比(像素坐标)
    鼠标起点 = f把鼠标映射到同一坐标系(鼠标, 分辨率)
    射线方向 = f归一化(-鼠标起点)
    场距离 = f当前场距离(点)
    [3] 距离颜色 = f距离渐变并叠加0.2、0.05间隔等距线和零等值线(场距离)
    实体颜色 = f按距离正负生成二值实体(场距离)
    极性颜色 = f在正负区域重复绘制加号或减号(场距离, 点)

    如果 鼠标按下:
        当前点 = 鼠标起点
        [4] 循环 最多20次:
            跳距 = f当前场距离(当前点)
            绘制以当前点为圆心、f绝对值(跳距)为半径的安全圆
            绘制当前点标记
            当前点 += 射线方向 * 跳距
            [5] 如果 跳距 < 0.01: 跳出循环
        绘制从鼠标起点到当前点的追踪线段

    [6] 颜色 = f按显示编号选择(距离颜色, 边缘颜色, 实体颜色, 极性颜色)
    如果 鼠标按下: 颜色叠加或减去 追踪圆与追踪线段
    输出颜色 = (颜色, 1)
```

### 逻辑梳理

1. `SCENE` 和 `DISPLAY` 都是编译期宏，每次编译只保留一种距离场和一种主显示方式。
2. 默认场景把两个半径 0.5 的运动圆用 `min` 做硬并集；另一个可选场景用平滑最小值产生融合颈。
3. 同一个 signed distance 分别进入距离渐变、周期等距线、实体内外遮罩和正负号图案，展示距离不只是轮廓 mask。
4. 鼠标按下时，鼠标位置成为二维射线起点，射线始终指向坐标原点。
5. 每次追踪查询当前位置的场距离，把其绝对值画成安全圆，再沿射线前进原始有符号距离。
6. 跳距小于 0.01 或达到 20 步时停止，并把所有安全圆、采样点和整条射线路径叠到当前显示模式。
7. 最终画面是算法调试视图，不含材质、光照或外部资源。

### 关键算法

**1. 两组宏构成编译期实验矩阵。** `[1]` 的 `SCENE` 通过 `SAMPLER(p)` 宏选择距离函数，`DISPLAY` 通过 `#if` 选择颜色路径。改宏必须重新编译，但未选分支没有运行成本。当前 `DISPLAY=0`、`SCENE=3`，默认截图是硬并集双圆的距离图。

**2. 硬并集保留最近圆的距离。** `[2]` 复用[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)。第一个圆的偏移 `vec2(cos(iTime))` 会同时移动 x/y，第二个只沿 x 移动。`min(d1,d2)` 在两圆交界处导数突变；可选 `smin(...,0.8)` 用很大的融合半径生成宽融合颈，也会让距离值偏离严格欧氏距离。

**3. 等距线把距离数值直接画出来。** `[3]` 对 `d` 分别按周期 0.2 和 0.05 取模，再调用抗锯齿线函数；`d=0` 单独形成最强轮廓。外部正距离被映射为暖色到蓝色渐变，内部通过实体遮罩减去青色。等距线间距均匀时才说明距离尺度近似可信。

**4. 二维 sphere tracing 的安全圆。** `[4]` 在严格 SDF 外部，`t=distance(p,surface)>0` 表示以当前点为圆心、半径 t 的圆内不可能有表面，因此沿任意方向前进 t 不会跨过最近边界。可视化把每个安全圆和采样点直接画出，比只看最终命中更容易理解步长来源。

**5. 终止条件对内部起点并不稳健。** `[5]` 用 `t<0.01` 停止，而非 `abs(t)<0.01`。外部接近表面时符合预期；鼠标若位于形体内部，t 为负，代码会先沿反方向移动一次并立即结束。循环也没有最大射程判断，只靠固定 20 步限制成本，因此这是外部射线教学器，不是通用求交器。

**6. 显示层只消费同一个距离。** `[6]` 中 `draw_line` 和 `draw_solid` 返回的是背景透过率：边界/内部接近 0，外部接近 1；不同显示分支因此使用加、减或反色组合。正负极性模式还按 `sign(d)` 让小图案上下反向移动，并在正区画加号、负区画减号。

### 难点效果怎样形成

这篇的教学价值来自“同一距离的四种读法”：颜色显示数值大小，等距线检查尺度，实体图只看符号，安全圆展示 sphere tracing 为什么能跳步。去掉等距线后仍能看到形状，却难以检查距离尺度是否均匀；去掉安全圆与步进点后，读者只能看到最终命中，无法验证每一步为何不应跨过表面。平滑并集虽然轮廓更柔，却会改变距离梯度；内部起点又揭示有符号距离不能直接无条件当正步长。

## 其他信息

### 可复用技巧

- 距离场教学应该先画出数值，而不是只画最终形体。
- `mod(d, interval)` 可以快速绘制等距线。
- 鼠标 trace 是解释 sphere tracing 最直观的方式。
- 用宏切换 scene/display 很适合小型 shader 实验台。
- 2D SDF 的工具函数可以直接迁移到 UI、图标、mask 和调试 overlay。

### 局限

- 它是调试工具，不是完整美术场景。
- 宏切换需要改源码，前端没有运行时菜单。
- `draw_trace` 是 2D 演示，不包含 3D 法线、阴影或相机问题。
- 当前默认只展示 hard union，smooth union 需要切换 `SCENE`。

### 教学拆解

建议按六步读：

1. 先读 `shape_circle`，理解 `length(p)-r` 的正负意义。
2. 再读 `min(circleA,circleB)`，理解 hard union。
3. 再读 `smin`，理解 smooth union 如何改变连接处。
4. 再读 `draw_distance`，理解等距线和零等值线如何画。
5. 再读 `draw_solid/draw_polarity`，区分实体 mask 和 signed distance。
6. 最后按住鼠标读 `draw_trace`，理解 raymarch 每步为什么可以走当前距离。

练习时可以把 `SCENE` 改成 1、3、4，对比单圆、硬并集和平滑并集；再把 `DISPLAY` 改成 1、2、3，观察同一个距离场的不同调试视图。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracing 的简洁可视化工具。

在学习地图里，它是“距离场概念可视化”的基础案例。它不追求美术复杂度，而是把调试图本身做成学习材料。

学习要点：
- 距离场教学应该先画出数值，而不是只画最终形体。
- mod(d, interval) 可以快速绘制等距线。
- 鼠标 trace 是解释 sphere tracing 最直观的方式。
- 用宏切换 scene/display 很适合小型 shader 实验台。

练习方向：
- 第一阶段固定单圆。用 `length(p)-r` 同时显示 signed distance 色带、inside/outside mask、零等值线和原始数值采样点，让读者先理解距离的正负意义。
- 第二阶段加入基础形状。逐个实现 circle、box、line、segment 和 sine distance，输出同一套距离色带与零边界，比较“形状函数”和“绘制函数”的分工。
- 第三阶段比较组合方式。用 `min` 做 hard union，再用 `smin` 做 smooth union，观察等距线、零边界、连接处膨胀和距离值被改写的位置。
- 第四阶段整理显示模式。用 `mod(d, interval)` 绘制粗细等距线，专门标出 `d=0` 边界、solid mask 和 polarity view，记录 interval 与抗锯齿宽度对读图的影响。
- 第五阶段实现 2D trace。按住鼠标时从射线起点出发，每步画当前安全半径圆、前进距离和命中点；再用非严格 distance 做反例，说明为什么 SDF 才能稳定 sphere tracing。
- 第六阶段变成教学实验台。把 `SCENE` 和 `DISPLAY` 从宏改成前端参数，作为 3D raymarch、soft shadow、AO 之前的 signed distance、等值线和安全步进基础课。
- 增加 signed distance 数值探针。鼠标指向任意点时显示 `d`、最近形体、inside/outside、到零等值线的估计距离和当前显示色，帮助学习者把颜色和真实数值对应起来。
- 做布尔组合对照表。并排显示 union、intersection、subtraction、smooth union、smooth subtraction 的距离色带与零边界，解释 SDF 组合改变的是标量场而不只是 mask。
- 做非 SDF 反例。用普通 alpha mask、错误缩放的距离、过度 smooth 的距离进行 trace，显示安全步进圆穿透或过慢，强调严格距离对 sphere tracing 的意义。
- 做 2D 到 3D 迁移页。把 circle/box/segment 对应到 sphere/box/capsule，并展示等距线、法线和 sphere tracing 步进的概念如何一一迁移。
- 前端学习页建议把宏切换改成可点控件：Scene、Display、Trace、Boolean、Probe 五组按钮，让这篇真正作为 SDF 入门互动教材使用。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D SDF 概念可视化 / 距离场调试工具”这一类。它不是为了做一个漂亮成品，而是把 signed distance 的数值意义画出来：正负区域、零等值线、等距线、实体 mask、smooth union，以及 sphere tracing 每一步的安全半径。

### 源码确认

源码通过 `SCENE` 和 `DISPLAY` 两组宏组织实验。当前 `SCENE == 3` 使用两个运动圆的 hard union：`min(shape_circle(...), shape_circle(...))`；`SCENE == 4` 则切到 `smin` 平滑并集。基础形状包括 circle、sine、box、line、segment，这些都保持为短小的 2D 距离函数。

显示层是这个案例的重点。`draw_distance` 用距离值混合蓝黄渐变，并用 `mod(d, interval)` 画粗细不同的等距线，其中 `draw_line(d)` 标出零边界。`draw_polarity` 用正负区域的移动小图案强调 inside/outside。`draw_trace` 从鼠标位置出发，每一步读取当前距离 `t`，画出半径为 `abs(t)` 的圆，然后沿 ray 前进 `t`，这就是 sphere tracing 的 2D 直观解释。

### 和相邻案例的区别

它和 3D SDF 场景的区别在于，它不隐藏中间量。很多复杂 raymarch shader 只给最终光照结果，初学者很难理解距离值怎么工作；这个案例直接把距离场本身作为画面内容，因此更适合放在学习路径早期。它也和普通 2D logo mask 不同，因为这里的核心不是形状填充，而是 signed distance 的连续数值。

### 学习建议

读它时建议先固定单圆，再切到两个圆 hard union，最后改成 smooth union。每一步都观察零等值线和等距线如何变化。按住鼠标看 trace 时，要注意每个步进圆都不能穿过表面，这正是 SDF 能支持 sphere tracing 的原因。这个案例应该作为后续 3D SDF、soft shadow、AO 的前置概念图。

### 质量审计记录

- 分类确认：应放在基础 shaping/2D SDF 教学章节的最前段。它不是美术作品，而是 signed distance、等值线和 sphere tracing 的可视化工具。
- 技术可信度：现有分析准确覆盖基础形状、hard union、smooth union、distance/polarity/solid 显示、鼠标 trace 和安全步进圆。需要提示宏切换仍是源码级操作。
- 学习价值：非常适合作为后续 3D SDF、soft shadow、AO、raymarch 课程的前置图。读者能直接看到距离值如何决定步长。
- 对照关系：可与 3D raymarch 起步、cheap curvature、SDF AO/softshadow 和 UI mask 案例串联；本例负责建立基础直觉。
