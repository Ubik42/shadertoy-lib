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
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个 2D 距离场调试工具：两个橙色圆形合并，背景显示蓝黄渐变的距离值，等距线一圈圈环绕形体，黑色边界清楚标出零等值线。鼠标按下时还能显示 2D raymarch 的步进圆和射线路径。它不是成品视觉作品，而是一个教学/实验用 SDF 可视化器。

这个案例的价值在于它把 2D SDF 的几个概念直接画出来：距离值、正负区域、零边界、等距线、solid mask、smooth union、line/segment、以及基于当前距离前进的 raymarch。它适合当作手册里最基础的“读懂距离场”案例。

它适合放在“2D SDF 调试与可视化”章节。

它没有外部媒体依赖。

## 代码理解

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

## 重写简介

一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracing 的简洁可视化工具。

在学习地图里，它是“距离场概念可视化”的基础案例。它不追求美术复杂度，而是把调试图本身做成学习材料。

## 教学拆解

建议按六步读：

1. 先读 `shape_circle`，理解 `length(p)-r` 的正负意义。
2. 再读 `min(circleA,circleB)`，理解 hard union。
3. 再读 `smin`，理解 smooth union 如何改变连接处。
4. 再读 `draw_distance`，理解等距线和零等值线如何画。
5. 再读 `draw_solid/draw_polarity`，区分实体 mask 和 signed distance。
6. 最后按住鼠标读 `draw_trace`，理解 raymarch 每步为什么可以走当前距离。

练习时可以把 `SCENE` 改成 1、3、4，对比单圆、硬并集和平滑并集；再把 `DISPLAY` 改成 1、2、3，观察同一个距离场的不同调试视图。

## 可复用技巧

- 距离场教学应该先画出数值，而不是只画最终形体。
- `mod(d, interval)` 可以快速绘制等距线。
- 鼠标 trace 是解释 sphere tracing 最直观的方式。
- 用宏切换 scene/display 很适合小型 shader 实验台。
- 2D SDF 的工具函数可以直接迁移到 UI、图标、mask 和调试 overlay。

## 局限

- 它是调试工具，不是完整美术场景。
- 宏切换需要改源码，前端没有运行时菜单。
- `draw_trace` 是 2D 演示，不包含 3D 法线、阴影或相机问题。
- 当前默认只展示 hard union，smooth union 需要切换 `SCENE`。
