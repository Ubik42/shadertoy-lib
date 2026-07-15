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

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
fBufferA(像素, 上一帧UI, 鼠标, 字体纹理):
  f读取UIContext(地址0)：恢复鼠标按下态、activeControl、抓取起点和绘制上下文 [1]
  f读取控件数据(地址1..15)：布尔值、滑块值、RGB/HSV、窗口矩形、开关/最小化/脏标记
  若首帧：为每种数据写默认值
  如果颜色编辑目标有效：f处理颜色窗口(SV面板, H滑条, OK按钮)
  f处理主控窗口(背景图开关, 亮度/缩放滑块, 两个颜色按钮)
  如果图像窗口开关为真：
    f处理图像A窗口
    f处理512×512滚动面板
    f处理亮度子窗口与图像B子窗口 [2]
  f处理桌面复选框
  对每个控件执行 f命中与捕获(activeControl, 鼠标按下/释放, handledClick) [3]
  f合成窗口层并把当前片元的状态/窗口数据写回固定地址
  若当前片元是普通UI：输出预乘RGB与正alpha
  若当前片元是图像窗口内容：输出(窗口坐标x, 窗口坐标y, 窗口ID, -1-阴影) [4]

fImage(当前UI, 背景纹理, 图像A纹理, 图像B纹理):
  从地址11读取背景色
  若地址3启用背景图：按地址5缩放采样背景纹理，再乘地址4亮度
  f解码UI像素：正alpha直接覆盖合成；负alpha取出窗口坐标、ID和阴影
  若ID是图像A：按整数窗口坐标 texelFetch 图像A，并乘地址7亮度
  若ID是图像B：按归一化窗口坐标采样图像B，并乘地址12颜色
  对图像窗口结果乘阴影，输出不透明最终色 [5]

f帧循环():
  每帧执行 Buffer A -> Image
  交互每帧推进一步；鼠标释放时结束activeControl捕获
  没有模拟收敛循环，数字打印while循环只由十进制位上界终止
```

### 逻辑梳理

1. Common 为 16 个数据地址和控件 ID 建立协议；Buffer A 的 `iChannel0` 读取自身上一帧，`iChannel2` 采样字体。`iChannel1` 虽被命名为键盘纹理，但源码没有读取它。
2. 反馈纹理第 0、1 行充当小型数据库：地址 0 存 `UIContext`，地址 1..15 分别存显示开关、滑块、窗口、颜色编辑目标和滚动面板等状态；颜色用两行同时保存 RGB 与 HSV。
3. 每个屏幕片元都会执行同一套即时 GUI 控件层级。`StoreVec4` 只在当前片元地址等于目标状态地址时覆盖数据，因此视觉绘制与状态更新能共用一个 Buffer。
4. 按钮、复选框和滑块先做矩形命中，再通过持久化 `activeControl` 捕获按压。按钮在仍悬停的释放沿触发，复选框在释放沿翻转，滑块在捕获期间持续按鼠标位置更新；`bHandledClick` 防止同一片元重复消费点击。
5. 窗口系统组合标题栏、拖拽、最小化、关闭、缩放、裁剪和滚动面板。图像 A 的 512×512 画布内部还嵌套亮度窗口与图像 B 窗口。
6. Buffer A 用 alpha 符号区分普通 UI 和“延迟采样窗口”；Image 再结合三张外部纹理完成背景、图像 A、图像 B 与阴影合成。
7. 状态没有一次性重建终点：首帧初始化后，每帧从反馈恢复并推进一次输入事件，active control 在鼠标释放时清除，窗口与滑块值继续保留。

### 关键算法

**1. 两行固定地址 UI 数据库。** [固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md) 与 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 对应 `LoadVec4/StoreVec4`：`DATA_UICONTEXT=0`，其余数据地址连续到 15。bool/value 主要占第 0 行，color 第 0 行存 RGB、第 1 行存 HSV，window 第 0 行存位置尺寸、第 1 行存 minimized/closed/dirty。固定地址让任意视觉片元都能读取全局 UI 状态。

**2. 即时窗口树与裁剪变换。** 主窗口、图像 A、滚动面板、图像控制子窗和图像 B 逐层创建局部 canvas/clip。子控件坐标经父 `UIDrawContext` 变换到屏幕，窗口结束时再恢复父上下文并合成层。滚动区逻辑画布固定为 `512×512`，可视矩形随父窗口尺寸变化。

**3. active-control 输入捕获。** `UIContext.iActiveControl` 把一次按下到释放跨帧关联起来：只有无 active control 且命中时才能捕获；slider 在捕获期根据局部鼠标坐标更新归一化值；button/checkbox 只在释放且仍命中时提交。这里的停止条件不是循环阈值，而是鼠标抬起后清空捕获。

**4. 负 alpha 窗口内容协议。** `UI_GetFinalColor` 对图像内容写 `(canvasPos.x, canvasPos.y, windowId, -1-shadow)`。Image 的 `UI_Compose` 看到 `a<0` 就不按普通透明度处理，而是恢复窗口坐标、整数 ID 和 `clamp(-a-1,0,1)` 阴影。普通 UI 则使用预乘形式 `background*(1-a)+ui.rgb`。

**5. 延迟外部纹理合成。** Image 的 `iChannel0` 是当前 Buffer A，`iChannel1` 是背景图，`iChannel2` 是按像素坐标读取的图像 A，`iChannel3` 是按归一化坐标读取的图像 B。亮度、缩放和颜色全部来自反馈状态地址，因此拖动控件后下一帧即可改变合成结果；Buffer A 自身只需要输出窗口语义，不必绑定具体图像着色。

### 难点效果怎样形成

- **Win98 窗口质感：** 多层矩形边框、标题栏渐变、outdent/inset 边缘、裁剪和阴影共同形成老式桌面层次，字体纹理提供自动字宽与 SDF 抗锯齿。
- **真实可操作性：** active-control 跨帧捕获解决拖拽和滑块连续更新，窗口状态固定落在纹素地址，因此缩放、最小化和滚动不会因当前片元变化而丢失。
- **内容与框架解耦：** 负 alpha 协议把“这个像素属于哪个窗口、窗口内坐标是多少”交给 Image，GUI 框架不用直接采样业务纹理。
- **删层验证：** 把 Buffer A 的自反馈替换为空纹理，窗口位置、滑块和 active control 会每帧回到默认值，界面仍可画出但无法持续交互；只删除负 alpha 分支时，边框和控件仍在，图像 A/B 内容会被当成异常透明度合成而消失或污染背景。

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

### 原教学材料（迁移保留）

#### 当前代码阅读

Common 定义 UI 数据地址和控件 ID。Buffer A 是整个 UI 系统的核心，既负责状态存储，也负责绘制控件。它把 bool、float、color、window rect、active control、mouse state 等写进 iChannelUI 的特定像素地址，使用 `StoreVec4`/`LoadVec4` 做持久化。每一帧从 mouse 和上一帧 UI buffer 读状态，再根据控件交互更新数据。

Buffer A 内部实现了大量 UI 基础设施：矩形和边框绘制、位图字体排版、窗口拖动/关闭/最小化/缩放、按钮、复选框、横纵滑块、滚动条、scroll panel、HSV 颜色选择器、窗口层合成和 shadow。Image pass 读 UI buffer，把背景色或背景图片作为底，再用 `UI_Compose` 合成窗口像素。如果像素属于图像窗口，则按窗口内坐标采样外部图片或纹理，并受亮度/颜色控件影响。

#### 学习拆解与改写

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
