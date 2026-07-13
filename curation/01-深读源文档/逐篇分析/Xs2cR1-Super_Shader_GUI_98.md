# Super Shader GUI 98

```yaml
id: Xs2cR1
name: Super Shader GUI 98
author: P_Malin
source_url: https://www.shadertoy.com/view/Xs2cR1
local_folder: assets/love-top-1000/000200-Xs2cR1-Super_Shader_GUI_98
render_sample: artifacts/render-samples/Xs2cR1-Super_Shader_GUI_98.png
deep_status: reviewed_visual_and_code
```

## 简介

一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。

## 视觉理解

截图是一套 Windows 98 风格的 shader 内 UI：青绿色桌面背景，上面有多个带蓝色标题栏的窗口、滑块、复选框、颜色选择器、图片窗口和滚动区域。它不是展示某个自然场景，而是在 Shadertoy 的 fragment shader 里搭了一个可交互 GUI 框架。

## 代码理解与教学拆解

### 当前代码阅读

Common 定义 UI 数据地址和控件 ID。Buffer A 是整个 UI 系统的核心，既负责状态存储，也负责绘制控件。它把 bool、float、color、window rect、active control、mouse state 等写进 iChannelUI 的特定像素地址，使用 `StoreVec4`/`LoadVec4` 做持久化。每一帧从 mouse 和上一帧 UI buffer 读状态，再根据控件交互更新数据。

Buffer A 内部实现了大量 UI 基础设施：矩形和边框绘制、位图字体排版、窗口拖动/关闭/最小化/缩放、按钮、复选框、横纵滑块、滚动条、scroll panel、HSV 颜色选择器、窗口层合成和 shadow。Image pass 读 UI buffer，把背景色或背景图片作为底，再用 `UI_Compose` 合成窗口像素。如果像素属于图像窗口，则按窗口内坐标采样外部图片或纹理，并受亮度/颜色控件影响。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。

学习要点：
- 这是 shader 内即时 GUI 框架，核心价值在状态数据库、事件处理、控件绘制和合成架构。
- Common 为控件 ID 和数据地址做固定分配，Buffer A 用 `StoreVec4/LoadVec4` 在像素里持久化 UI 状态。
- `UIContext` 每帧恢复鼠标、active control、窗口层级和控件命中状态，是读整个系统的入口。
- button、checkbox、slider、scrollbar、scroll panel、HSV picker 和窗口拖拽都同时处理 hit test、状态更新和绘制。
- 正 alpha 用于 premultiplied UI 合成，负 alpha 编码窗口 ID、窗口内坐标或 shadow 等额外语义。

练习方向：
- 先把这个 shader 当作“GPU 常驻 GUI 框架”而不是普通图像效果来读。第一步只保留一个固定像素地址，用 `StoreVec4/LoadVec4` 保存一个 bool 和一个 float，做出跨帧保持状态的 checkbox 与 slider。这里要重点确认数据地址、屏幕像素坐标和 buffer feedback 的关系：控件状态不是存在 JS 里，而是被写回 Buffer A 的若干像素。
- 写一个最小 `UIContext`，只记录鼠标位置、鼠标按下/释放、当前 active control、hover control，以及当前像素是否已经被控件占用。学习重点是 Immediate Mode GUI 在 shader 里的事件分发：每个像素都在执行同一套代码，但只有命中控件 rect 的像素参与绘制，只有少量固定地址像素负责保存状态。
- 实现按钮、复选框、水平滑块三种基础控件，并把每个控件拆成命中测试、状态更新、视觉绘制三部分。按钮练习点击边沿检测，复选框练习 bool 翻转，滑块练习鼠标拖拽时的 active capture。不要急着复刻 Win98 外观，先用调试色显示 hover、active、pressed、disabled 四类状态。
- 做一个可拖拽窗口，使用 buffer 保存窗口 rect、拖拽偏移和 z-order。标题栏拖动时需要把窗口状态写回固定地址；点击窗口时需要把它提升到栈顶。这个练习能说明为什么 shader GUI 很容易变复杂：绘制顺序、输入捕获和持久状态都要自己编码。
- 单独研究 alpha 通道协议：正 alpha 表示 premultiplied UI 颜色，负 alpha 用来编码窗口内坐标、canvas 坐标或阴影信息。可以先把 alpha 输出成灰度调试图，再在 Image pass 中把 UI buffer 与一张图片窗口合成，确认“控件层”和“内容层”如何通过同一个纹理传递信息。
- 抽出可复用 UI 子系统时，至少分出四个文件或四个逻辑块：数据地址分配、输入事件解析、控件状态更新、控件绘制与 premultiplied 合成。复用前要写几个极小 demo：单 checkbox、单 slider、双窗口遮挡、窗口内 canvas 坐标读取。否则后续任何小改动都会变成难以定位的跨帧状态 bug。

- 增加 UI state atlas。显示 bool/float/color/window rect/active control/mouse state 的固定像素地址、当前值和上一帧反馈来源，先让用户看到 shader 内部的“内存布局”。
- 做 `UIContext` 事件流面板。mouse down/up、hover、active control、capture、window z-order、control consumed 状态逐帧显示，把即时模式 UI 中最难读的输入消费过程显式化。
- 建控件三分法调试。button/checkbox/slider/scrollbar/HSV picker 的 hit test、state update、draw output 分成三列展示，避免用户只看到最终 UI 而看不到控件生命周期。
- 做窗口合成协议查看器。正 alpha premultiplied UI、负 alpha window id/canvas coordinate/shadow 语义、Image pass `UI_Compose` 合成结果分层展示，说明它怎样把普通颜色通道扩展成界面协议。
- 前端展示建议：提供 state-pixel database viewer、immediate-mode event debugger、control hit/update/draw tabs、window-layer compositor、alpha-protocol inspector 和“shader resident GUI framework 非普通贴图 UI”提示。

## 其他信息

### 可复用技巧

- Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。
- 交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。
- 窗口像素可用负 alpha 编码额外语义，如窗口 ID、窗口内坐标和 shadow 值。

### 局限

- 这是工程演示型 shader，代码量大且高度专用，复用前需要先抽出 UI 子系统。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这个 shader 是“fragment shader 内即时 GUI”的完整工程样本。它的关键不只是画出了 Win98 风格窗口，而是实现了数据层、事件层、布局层、控件层和合成层。Common 给控件和数据分配固定 ID；Buffer A 用 `StoreVec4/LoadVec4` 在特定像素地址保存 bool、float、color、window rect、active control、mouse state 等持久数据。

UIContext 是读代码的入口。每一帧先从上一帧 buffer 恢复上下文，计算鼠标是否按下、当前像素是否在控件视图里、是否已经被某个控件处理；控件函数如 checkbox、slider、button、color picker 会同时做 hit test、状态更新和绘制。Window 系统再处理标题栏、关闭、最小化、resize、滚动面板和层合成。

一个很巧的点是输出颜色的 alpha 还承担语义编码。普通正 alpha 用作 premultiplied UI 合成；负 alpha 则用于表示窗口 canvas 坐标、窗口 ID、shadow 等额外信息。Image pass 调 `UI_Compose` 读取 UI buffer，把背景颜色/图片和 UI 层合成；如果命中图像窗口，还能根据写出的窗口内坐标采样外部图片或纹理。

迁移时可以把它归纳为“固定地址状态数据库 + immediate-mode 控件调用 + buffer 合成”的架构。它适合研究 shader 内调参面板、演示 UI、无 DOM 控件和调试 overlay；真正复用时应先抽出 ID 分配、数据存储、布局和绘制基础函数，再针对当前项目保留少量控件，直接整体搬运会非常难维护。

### 质量审计记录

审计结论：这篇应归入 shader-resident GUI framework / persistent buffer state database / immediate-mode UI controls。它不是视觉特效 shader，而是在 fragment shader 内实现 Win98 风格窗口系统、控件事件和持久状态的工程样本。

教学手册中建议以架构拆分为主：Common 定义控件 ID 与数据地址；Buffer A 用 `StoreVec4/LoadVec4` 把 bool、float、HSV color、window rect、active control、mouse state 等写进固定像素，`UIContext` 每帧恢复状态并处理鼠标命中、active control、窗口层和绘制上下文；控件层实现 button、checkbox、slider、scrollbar、scroll panel、HSV color picker、窗口拖动/关闭/最小化/缩放；合成层用正 alpha 做 premultiplied UI，负 alpha 编码 canvas 坐标、窗口 ID 或 shadow 语义。Image pass 再读取 UI buffer，把背景、图片窗口和控件层合成。

质量边界：源码未见明确许可证，并依赖示例纹理/键盘/反馈 buffer 资源。它代码量大且高度专用，学习书中应把它归为“shader app / GUI 系统架构”，不应放进普通 2D UI 绘制或贴图采样章节。
