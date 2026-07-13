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

### 当前代码阅读

开头两个宏控制实验内容：

```glsl
#define DISPLAY 0
#define SCENE 3
```

`SCENE` 选择采样函数，`DISPLAY` 选择显示方式。当前 `SCENE==3`：

```glsl
#define SAMPLER(p) min(shape_circle(p - vec2(cos(iTime))), shape_circle(p + vec2(sin(iTime), 0)))
```

也就是两个运动圆的 hard union。`SCENE==4` 则使用 `shape_circles_smin` 做 smooth union。

基础 SDF 很标准：

```glsl
float shape_circle(vec2 p) { return length(p) - 0.5; }
float shape_box2d(vec2 p, vec2 b) { ... }
float shape_segment(vec2 p, vec2 a, vec2 b) { ... }
```

`smin` 是平滑并集：

```glsl
float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
return mix(b, a, h) - k * h * (1.0 - h);
```

显示层分四类。`draw_distance` 用距离值做蓝黄渐变，再叠加等距线：

```glsl
float d0 = abs(1.0 - draw_line(mod(d + 0.1, 0.2) - 0.1).x);
float d1 = abs(1.0 - draw_line(mod(d + 0.025, 0.05) - 0.025).x);
float d2 = abs(1.0 - draw_line(d).x);
```

`d2` 是零等值线，`d0/d1` 是粗细不同的 distance contour。`draw_solid` 只显示形体内外；`draw_polarity` 用不同小图案表示正负区域；`draw_line` 负责抗锯齿边线。

`draw_trace` 是教学重点。它从鼠标位置 `ro` 出发，方向指向原点：

```glsl
for (int i = 0; i < TRACE_STEPS; i++) {
    float t = SAMPLER(ro);
    col += ... circle around ro with radius abs(t)
    ro += rd * t;
    if (t < 0.01) break;
}
```

每一步读取当前位置到最近表面的距离 `t`，画出这个安全半径圆，然后沿 ray 前进 `t`。这就是 sphere tracing 在 2D 中的直观版本。鼠标按下时，主函数把这条 trace 叠加到当前显示模式上。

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
