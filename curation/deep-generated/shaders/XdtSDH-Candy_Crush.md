# Candy Crush

```yaml
id: XdtSDH
name: Candy Crush
author: ciberxtrem
source_url: https://www.shadertoy.com/view/XdtSDH
local_folder: assets/love-top-1000/000166-XdtSDH-Candy_Crush
render_sample: artifacts/render-samples/XdtSDH-Candy_Crush.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图只有蓝灰渐变背景，没有出现棋盘、糖果和 UI，不能代表原作。源码实际上是一个多 Buffer 的 match-3 游戏，依赖状态纹理、鼠标和帧间反馈；当前本地渲染没有跑出完整游戏状态。

## 代码理解

项目由 Image、Buffer A、Buffer B、Buffer C 组成。Buffer A 是游戏逻辑和状态存储，常量设定 `xCells=10`、`yCells=8`。它把棋盘 cell、动画位置、全局 state、两个选中格、鼠标状态和插值状态编码到 buffer 的固定像素区域：`mCellId` 存糖果位置/类型/透明度，`mCellPos` 存动画起点/时间/时长，`mState` 存分数、步数、目标和状态机。

Buffer A 的状态机包括初始化、idle、交换、交换失败回滚、消除、补充、胜负结束。`CalculateSelectedCells` 把鼠标点击映射成相邻两格，`Switch` 交换糖果，`DoKill` 做淡出，`DoRefill` 让上方糖果下落并生成新类型，`DoMove` 用 smoothstep 或 bounce 插值动画。

Buffer B 对每个格子计算横向和纵向连续同类数量，Buffer C 扫描 Buffer B 得到全局最大匹配信息。Image pass 负责绘制：5 种糖果形状、爆炸、背景山和彩虹云、分数/步数/目标面板以及胜负文字。

## 重写简介

一个把完整消除游戏塞进 Shadertoy 多 pass 的例子。它展示了如何用 buffer 像素当内存，保存棋盘状态、鼠标输入、动画和匹配检测，再由 Image pass 画出游戏界面。

## 可复用技巧

- 多 Buffer shader 可以把少量像素当结构化内存使用，适合状态机、游戏棋盘和粒子系统。
- 把“逻辑状态”和“绘制状态”拆到不同 pass，能避免 Image pass 同时承担更新和渲染。
- 匹配检测可以局部并行计算到 Buffer B，再由单像素聚合 Buffer C 给逻辑 pass 使用。

## 局限

- 本地预览没有跑出完整交互状态，视觉侧只能按源码描述整理。
- 这类 shader 对帧间反馈、输入纹理尺寸和初始化顺序敏感，移植到离线渲染器时需要专门适配。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_local_preview_issue`；多 Buffer 状态机、鼠标输入和 `musicstream` 会让单帧离线截图失真。
- Pass / 状态结构：Buffer A 是游戏内存和状态机；Buffer B 并行计算横纵匹配数量；Buffer C 聚合全局最大匹配；Image 读取棋盘状态绘制糖果、背景、分数、步数和胜负 UI。
- 资源判断：没有外部模型资源；视觉资产主要由 GLSL 距离函数绘制，外部输入是背景纹理、cubemap 反射和音乐流。
- 当前预览问题：本地截图只出现背景渐变，说明历史帧初始化、Buffer 尺寸或默认交互状态没有进入棋盘绘制阶段。
- 后续排查动作：增加多帧 warm-up 和固定鼠标输入回放，确认 Buffer A 的 `mCellId` / `mCellPos` 固定像素内存被正确写入，再抽一帧静态棋盘和一段交换/消除短视频样本。
