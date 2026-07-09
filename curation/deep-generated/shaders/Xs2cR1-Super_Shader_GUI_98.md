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

## 视觉判断

截图是一套 Windows 98 风格的 shader 内 UI：青绿色桌面背景，上面有多个带蓝色标题栏的窗口、滑块、复选框、颜色选择器、图片窗口和滚动区域。它不是展示某个自然场景，而是在 Shadertoy 的 fragment shader 里搭了一个可交互 GUI 框架。

## 代码理解

Common 定义 UI 数据地址和控件 ID。Buffer A 是整个 UI 系统的核心，既负责状态存储，也负责绘制控件。它把 bool、float、color、window rect、active control、mouse state 等写进 iChannelUI 的特定像素地址，使用 `StoreVec4`/`LoadVec4` 做持久化。每一帧从 mouse 和上一帧 UI buffer 读状态，再根据控件交互更新数据。

Buffer A 内部实现了大量 UI 基础设施：矩形和边框绘制、位图字体排版、窗口拖动/关闭/最小化/缩放、按钮、复选框、横纵滑块、滚动条、scroll panel、HSV 颜色选择器、窗口层合成和 shadow。Image pass 读 UI buffer，把背景色或背景图片作为底，再用 `UI_Compose` 合成窗口像素。如果像素属于图像窗口，则按窗口内坐标采样外部图片或纹理，并受亮度/颜色控件影响。

## 重写简介

一个在 Shadertoy 内实现的 Win98 风格 GUI 框架。它用 buffer 像素地址保存 UI 状态和窗口数据，在 shader 中处理鼠标、窗口拖拽、按钮、复选框、滑块、滚动区域与 HSV 色盘，最终由 Image pass 合成背景、图片窗口和控件界面。

## 可复用技巧

- Shadertoy buffer 可以当作小型状态数据库，用固定像素地址保存 UI 状态。
- 交互控件要拆成数据层、事件处理、绘制层和最终合成层，否则复杂 UI 很快失控。
- 窗口像素可用负 alpha 编码额外语义，如窗口 ID、窗口内坐标和 shadow 值。

## 局限

- 这是工程演示型 shader，代码量大且高度专用，复用前需要先抽出 UI 子系统。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这个 shader 是“fragment shader 内即时 GUI”的完整工程样本。它的关键不只是画出了 Win98 风格窗口，而是实现了数据层、事件层、布局层、控件层和合成层。Common 给控件和数据分配固定 ID；Buffer A 用 `StoreVec4/LoadVec4` 在特定像素地址保存 bool、float、color、window rect、active control、mouse state 等持久数据。

UIContext 是读代码的入口。每一帧先从上一帧 buffer 恢复上下文，计算鼠标是否按下、当前像素是否在控件视图里、是否已经被某个控件处理；控件函数如 checkbox、slider、button、color picker 会同时做 hit test、状态更新和绘制。Window 系统再处理标题栏、关闭、最小化、resize、滚动面板和层合成。

一个很巧的点是输出颜色的 alpha 还承担语义编码。普通正 alpha 用作 premultiplied UI 合成；负 alpha 则用于表示窗口 canvas 坐标、窗口 ID、shadow 等额外信息。Image pass 调 `UI_Compose` 读取 UI buffer，把背景颜色/图片和 UI 层合成；如果命中图像窗口，还能根据写出的窗口内坐标采样外部图片或纹理。

迁移时可以把它归纳为“固定地址状态数据库 + immediate-mode 控件调用 + buffer 合成”的架构。它适合研究 shader 内调参面板、演示 UI、无 DOM 控件和调试 overlay；真正复用时应先抽出 ID 分配、数据存储、布局和绘制基础函数，再针对当前项目保留少量控件，直接整体搬运会非常难维护。

## 质量审计记录

审计结论：这篇应归入 shader-resident GUI framework / persistent buffer state database / immediate-mode UI controls。它不是视觉特效 shader，而是在 fragment shader 内实现 Win98 风格窗口系统、控件事件和持久状态的工程样本。

教学手册中建议以架构拆分为主：Common 定义控件 ID 与数据地址；Buffer A 用 `StoreVec4/LoadVec4` 把 bool、float、HSV color、window rect、active control、mouse state 等写进固定像素，`UIContext` 每帧恢复状态并处理鼠标命中、active control、窗口层和绘制上下文；控件层实现 button、checkbox、slider、scrollbar、scroll panel、HSV color picker、窗口拖动/关闭/最小化/缩放；合成层用正 alpha 做 premultiplied UI，负 alpha 编码 canvas 坐标、窗口 ID 或 shadow 语义。Image pass 再读取 UI buffer，把背景、图片窗口和控件层合成。

质量边界：源码未见明确许可证，并依赖示例纹理/键盘/反馈 buffer 资源。它代码量大且高度专用，学习书中应把它归为“shader app / GUI 系统架构”，不应放进普通 2D UI 绘制或贴图采样章节。
