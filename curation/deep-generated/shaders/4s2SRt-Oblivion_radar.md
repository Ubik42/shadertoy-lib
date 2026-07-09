# Oblivion radar

```yaml
id: 4s2SRt
name: Oblivion radar
author: ndel
source_url: https://www.shadertoy.com/view/4s2SRt
local_folder: assets/love-top-1000/000353-4s2SRt-Oblivion_radar
render_sample: artifacts/render-samples/4s2SRt-Oblivion_radar.png
deep_status: reviewed_visual_and_code_2d_sdf_hud_radar_quality
```

## 视觉判断

截图是黑底科幻雷达 HUD。中央有同心圆、十字线、旋转扫描扇区、外圈弧线、白色目标点和一个红色报警目标，整体是干净的 2D 仪表盘。

## 代码理解

单 Image pass，完全由 2D 距离函数叠加。`circle`/`circle2`/`circle3` 画同心圆、带开口的圆弧和分段外圈；`triangles` 画外侧四个箭头；`_cross` 和 `dots` 画中心十字/刻度点。

`movingLine` 根据时间角度计算扫描线，并用角度差做渐隐扇形尾迹。`bip1` 是小目标点，`bip2` 是红色目标的闪烁圆环和扩散波。主函数把这些组件按固定半径叠加，目标位置用 `MOV` 宏的正弦轨道生成。

## 重写简介

一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。

## 可复用技巧

- HUD 类 shader 可以用距离到圆、线段、角度区间来模块化构建。
- 扫描扇形只需要当前角度和像素角度差，不必做纹理动画。
- 目标报警效果可由点亮、环形扩张和周期闪烁三层组成。

## 局限

- UI 坐标使用像素半径，分辨率/画幅变化时需要适配。
- 没有真实数据输入，目标点是正弦轨道动画。
- 视觉简单但模块清晰，适合作为 2D shader UI/HUD 样本。

## 二次复查记录

Oblivion radar 是“2D 距离函数 HUD”的基础教材。它没有纹理、没有多 pass，也不需要复杂几何；所有元素都由像素坐标到圆、弧、线段、角度区间的距离判断组合出来。它适合放在学习路径前半段，用来训练 shader 中的形状函数、mask 叠加和时间驱动 UI。

结构上可以拆成三个层级。第一层是静态仪表：`circle` 画同心圆，`circle2` 用方向开口裁掉部分圆弧，`circle3` 用角度 mod 做分段外圈，`triangles`、`_cross`、`dots` 补出箭头、十字和刻度。第二层是扫描器：`movingLine` 根据当前角度 `theta0` 与像素角度差做扇形渐隐，再叠加一条亮扫描线。第三层是目标反馈：`bip1` 是白色目标点，`bip2` 是红色闪烁目标与扩散环。

这篇的亮点在于模块非常清楚：每个函数都对应一个 HUD 元件，最终只是把 mask 乘颜色加起来。它能让学习者理解，UI shader 的复杂度往往来自“很多简单 SDF 组件的规范化叠加”，而不是单个高深公式。`MOV` 宏把目标点放在 Lissajous/正弦轨道上，也展示了如何用少量参数做看似随机的仪表动画。

复用时最大问题是坐标系统。源码直接使用像素半径，例如 240、313、315，画幅变了需要统一尺度或转成以短边归一化的坐标。若接入真实玩法或工具数据，应把目标点数组、报警状态和扫描速度做成外部输入，保留这套 shape 函数作为渲染层。

## 后续复查重点

- 教学书中作为 2D shape/HUD 入门样本，和 iResolution/iMouse 调试面板、Meta CRT、雷达/扫描类 UI 对照。
- 可补“像素坐标版 -> 归一化坐标版”的改写建议，便于前端网页复用。
- 前端标签建议增加 HUD、2D SDF UI、radar sweep、mask composition。

## 质量审计记录

这篇应归到“2D SDF HUD / 雷达扫描 / UI mask 组合”。本地样张是黑底同心圆雷达，有旋转扫描扇区、外圈分段弧、白色目标点和红色报警点；它没有真实数据输入，也不是 3D 场景。

源码完全由 2D 几何函数构成：`circle()`/`circle2()`/`circle3()` 画圆环、开口弧和分段外圈，`triangles()` 画四向箭头，`_cross()`/`dots()` 画十字与刻度，`movingLine()` 根据时间角度和像素角度差生成扫描扇形，`bip1()`/`bip2()` 分别是普通目标点和红色扩散报警圈。目标坐标由 `MOV` 宏的正弦轨道生成。

教学价值是让初学者理解 UI shader 的复杂度来自大量简单 mask 的规范叠加。主要工程限制是源码使用像素半径，移植到前端或游戏 HUD 时应改成短边归一化坐标并把目标数组作为输入。源码未见明确标准许可证。
