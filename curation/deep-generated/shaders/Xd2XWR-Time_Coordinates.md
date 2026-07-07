# Time Coordinates

```yaml
id: Xd2XWR
name: Time Coordinates
author: burito
source_url: https://www.shadertoy.com/view/Xd2XWR
local_folder: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates
thumbnail: assets/love-top-1000/000139-Xd2XWR-Time_Coordinates/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_drwho_time_coordinates_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是黑底白线的圆形仪表/星图结构，灵感来自 Doctor Who 的 Time Coordinates。画面由大量圆环、填充点、线段和连接线组成：中心有多层同心圆，四周有大小不同的轨道圆和节点，若干线段把节点连成几何网络。整体像科幻导航图、时间机器控制盘或星座图。

这个 shader 不是角色/生物案例，也不是普通时间输入教程。它是“用时间驱动的 2D 线框图形系统”：每个节点位置由 `sin/cos(iTime * rate + phase)` 生成，圆、点和线段作为 primitive 被叠加到画面上。视觉上的“tick”来自时间被量化或分段加速，而不是物理动画。

它适合放在“2D 线框 UI / 时间驱动机械图案”章节。它没有外部纹理，也没有字体；所有元素都是 `circle`、`circleFill`、`line` 这类简单图元的组合。

## 代码理解

源码是单 Image pass，标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。核心工具函数有四个：

- `rot(p,a)`：二维旋转。
- `circle(pos,radius)`：画一个细圆环。
- `circleFill(pos,radius)`：画实心点或小圆盘。
- `line(p,a,b)`：来自 iq 的点到线段距离函数，返回一条抗锯齿感较硬的白线 mask。

`circle` 和 `line` 都用类似：

```glsl
clamp(((1.0 - d) - 0.99) * 100.0, 0.0, 1.0)
```

把距离变成 0..1 mask。写法不如 SDF + `fwidth` 通用，但对于黑白线框足够直接。源码里还保留了 `EvilLine`，作者称这是早期“特殊”的线段函数，文档价值在于能对比标准投影式线段距离更稳健。

主函数先把屏幕坐标变成居中的 aspect-corrected `p`，然后累加变量 `c`。静态部分先画大圆、中心圆、半圆、固定节点等构图骨架。动态部分大量使用：

```glsl
vec2 angle = vec2(sin(t), cos(t));
point = angle * radius;
```

这相当于把时间转成圆周运动。不同节点使用不同速度和相位：`t`、`t*0.5`、`t*-0.01`、`t*0.03`、`t3+4.0` 等，让各个圆环和指针不同步。

“tick”效果来自分段时间：

```glsl
tm = mod(tt, 0.5);
tmt = tt - tm;
if(tm > 0.4) tmt += (tm-0.4)*5.0;
```

它先把时间拆成周期内小数部分，再在周期末尾加速推进，形成停顿后跳动的机械感。后面多个 `tangle` 都用类似方法生成离散或不匀速的指针。

最后代码把这些动态点之间连线，并添加小圆点。`c = clamp(c,0,1)` 后输出白色线框。整个画面没有复杂状态，所有运动都由当前 `iTime` 即时计算。

## 重写简介

一个 Doctor Who 风格的时间坐标线框 shader。它用圆环、实心节点和点到线段距离函数构成科幻仪表盘，再用多组 `sin/cos(iTime * rate + phase)` 生成轨道节点和指针位置；部分时间变量经过 `mod` 分段处理，形成停顿、跳动和突然加速的 tick 运动。画面是黑底白线的程序 UI/星图，不依赖外部资源。

在学习地图里，它适合作为“2D primitive 如何被时间编排成复杂界面”的案例。它不难，但能说明图形复杂度可以来自大量简单图元的层次、连接和时间节奏。

## 教学拆解

建议按五步读：

1. 先读 `circle`、`circleFill` 和 `line`。明确每个元素只是 mask primitive。
2. 再读静态圆环和固定点。它们提供图案骨架。
3. 再读 `vec2(sin(t), cos(t))`。这是所有转动节点的基础。
4. 再读 `mod` 分段时间。这里决定“tick”而不是匀速旋转。
5. 最后读连线部分。复杂 UI 感来自动态节点之间的拓扑连接。

练习时可以先只保留中心圆和一条动态指针；再逐步增加节点；最后把分段时间改为线性时间，对比机械跳动和普通旋转的差别。

## 可复用技巧

- 科幻 UI 可以由圆、点、线段三类 2D primitive 组合出来。
- `sin/cos` 生成的单位圆向量是最简单的轨道/指针动画。
- `mod` + 条件加速可以做机械式 tick，而不是连续匀速。
- 多个不同速度和相位的节点连线，比单个旋转图形更有“系统感”。

## 局限

- 许可为 CC BY-NC-SA 3.0，复用需保留署名、非商用和相同方式共享约束。
- 线条抗锯齿较原始，移植时可改成 SDF + `fwidth`。
- 这是单帧时间函数驱动，不保存历史，也没有真实交互或数据输入。
