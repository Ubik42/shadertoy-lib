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
输入
    当前像素：二维位置，像素空间，单位=像素；Buffer A 内部把 y 轴翻转为左上原点
    屏幕尺寸：二维尺寸，单位=像素
    帧号：整数；帧 0 初始化全部 UI 数据
    鼠标：像素位置与按压状态；按下沿捕获控件，释放沿提交按钮/复选框并结束捕获
    Buffer A 上一帧 iChannel0：UI 反馈纹理；nearest、clamp、vflip=true
    键盘纹理 iChannel1：已绑定但源码未读取
    字体纹理 iChannel2：Buffer A 线性采样的字符图集；local_folder 未包含 shader.json 所指 PNG
    Image 外部纹理：iChannel1=重复背景图，iChannel2=图像A，iChannel3=图像B；三张源图片均未随 local_folder 落地
输出
    Buffer A 当前帧：RGBA；前两行保存状态，其余像素编码预乘 UI 或延迟图像窗口语义
    Image 最终颜色：RGBA，显示空间，alpha=1
核心数据
    UIContext：状态<地址0，上一帧读取/当前帧写回>；x=上帧鼠标按下，y=activeControl，zw=捕获起点
    控件数据库：状态<地址1..15，前两行>；保存布尔、滑块、RGB/HSV、窗口、颜色目标与滚动面板
    窗口绘制上下文：记录<当前片元>；含画布尺寸、屏幕偏移、viewport 与 clip
    activeControl：标识<跨帧>；-1=无捕获，其余值对应唯一控件 ID，鼠标释放后清空
    UI像素协议：RGBA 瞬时 Pass 产物；alpha>=0 为预乘 UI，alpha<0 为窗口坐标/ID/阴影载荷

Pass/模块依赖
    Common：定义 16 个数据地址与控件 ID，不产生纹理
    Buffer A 当前帧：读取 Buffer A 上一帧和字体纹理；键盘通道未使用
    Image 当前帧：读取 Buffer A 当前帧，再按负 alpha 协议延迟采样三张外部图像

顶层流程
    [1] UI上下文 = f从地址零恢复输入捕获与根绘制上下文(当前像素, 鼠标, Buffer A 上一帧, 帧号)
    控件数据 = f从地址一到十五读取或首帧初始化UI数据库(Buffer A 上一帧, 帧号)
    如果 控件数据.颜色编辑目标>=0:
        控件数据 = f处理HSV颜色编辑窗口(UI上下文, 控件数据)
    控件数据 = f处理主控制窗口(UI上下文, 控件数据)
    如果 控件数据.显示图像窗口=真:
        [2] f处理图像A窗口及其512乘512滚动画布(UI上下文, 控件数据)
        f处理滚动画布内的亮度子窗口和图像B子窗口(UI上下文, 控件数据)
    f处理桌面图像窗口复选框(UI上下文, 控件数据)
    [3] f按命中按下与释放沿更新唯一activeControl(UI上下文)
    f按窗口层级与裁剪合成当前片元(UI上下文)
    f按当前片元地址写回控件数据库和UIContext(UI上下文, 控件数据)
    [4] Buffer A 当前值 = f编码普通UI或延迟窗口内容(UI上下文)
    基础色 = f读取背景色或按缩放亮度采样背景图(Buffer A 当前帧, Image iChannel1)
    UI合成结果, 窗口ID, 窗口坐标, 阴影 = f解码并合成BufferA像素(基础色, Buffer A 当前值)
    [5] 最终色 = f按窗口ID延迟采样图像A或图像B(UI合成结果, 窗口ID, 窗口坐标, 阴影)
    输出 最终色, alpha=1

函数 f按命中按下与释放沿更新唯一activeControl(
    UI上下文: 可变状态<当前帧>,
    控件矩形与ID: 配置<当前窗口局部空间>
) -> UI上下文<当前帧>
    如果 当前无 activeControl 且鼠标按下沿命中控件且本片元尚未处理点击:
        保存控件ID和局部抓取位置
    如果 slider 已被捕获:
        捕获期间持续按局部鼠标位置更新归一化值
    如果 button 或 checkbox 已被捕获 且鼠标释放且仍命中:
        提交按钮事件或翻转复选框
    如果 鼠标已释放:
        activeControl = -1
    返回 UI上下文

函数 f编码普通UI或延迟窗口内容(
    UI上下文: 记录<当前片元>
) -> RGBA<Buffer A 当前帧>
    如果 当前片元属于普通控件、边框或文字:
        返回 (预乘RGB, 正alpha)
    如果 当前片元属于图像窗口内容:
        返回 (窗口局部x, 窗口局部y, 窗口ID, -1-阴影)
```

### 逻辑梳理

一句话心智模型：Buffer A 把固定纹素数据库与即时 GUI 绘制合在一次片元执行中，再用负 alpha 把图像窗口的采样请求延迟交给 Image 完成。

1. **先恢复跨帧输入上下文。** 地址 0 消费上一帧鼠标按下态、active control 和抓取位置，并结合当前鼠标建立左上原点的根画布。输出的 `UIContext` 让本帧所有窗口和控件共享同一次按压生命周期。
2. **从前两行恢复控件数据库。** 地址 1..15 产出显示开关、滑块、窗口矩形、颜色目标和滚动状态；颜色的第 0 行是 RGB、第 1 行是 HSV，窗口两行分别保存矩形与最小化/关闭/dirty。首帧默认值覆盖这些读取，之后持续反馈保存。
3. **按窗口树变换并裁剪控件。** 主窗口先消费根上下文，图像 A 窗口再建立 512x512 滚动画布，内部亮度窗与图像 B 窗继续建立局部坐标和 clip。每层输出当前片元的窗口颜色，并在结束时恢复父上下文。
4. **用 active control 推进一次交互。** 矩形命中与按下沿捕获唯一控件，滑块在捕获期持续更新，按钮和复选框在仍命中的释放沿提交，随后清除捕获；`bHandledClick` 阻止同一片元重复消费。更新值供本帧写回固定地址，并在后续帧继续使用。
5. **让状态写回与视觉绘制共用 Buffer。** 每个屏幕片元都执行同一控件树，但 `StoreVec4` 只在当前地址匹配目标槽时覆盖前两行；其余像素输出窗口、文字和控件的预乘颜色。这样同一 Pass 同时产生持久状态与 UI 表现。
6. **把图像内容编码成延迟请求。** 普通 UI 用正 alpha 直接合成，图像窗口内容用负 alpha 携带局部坐标、窗口 ID 和阴影。Image 消费该协议后，分别用整数坐标读取图像 A、归一化坐标读取图像 B，并应用反馈中的亮度或颜色。
7. **形成持续运行的帧循环。** Image 把延迟图像、背景纹理和 UI 合成不透明颜色；下一帧 Buffer A 再从刚写的数据库恢复。流程没有收敛终点，停止一次交互的条件是鼠标释放；绑定的键盘纹理始终未被源码读取。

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
