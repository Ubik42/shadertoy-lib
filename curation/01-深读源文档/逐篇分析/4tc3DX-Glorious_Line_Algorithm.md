# Glorious Line Algorithm

```yaml
id: 4tc3DX
name: Glorious Line Algorithm
author: otaviogood
source_url: https://www.shadertoy.com/view/4tc3DX
local_folder: assets/love-top-1000/000140-4tc3DX-Glorious_Line_Algorithm
thumbnail: assets/love-top-1000/000140-4tc3DX-Glorious_Line_Algorithm/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_glorious_line_sdf_cc0_deep
```

## 简介

一个面向实用绘制的 2D SDF 线段库示例。它用 `LineDistField` 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 `dFdy` 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线、填充线、描边线和虚线，`mainImage` 则把这些能力摆成测试板。

在学习地图里，它适合放在“2D SDF 图形与 UI 绘制”分支。相比复杂场景，它更像一个可以直接搬进工具、调试界面和游戏 HUD 的基础组件。

## 视觉理解

缩略图像一张几何绘制测试板：白底上有浅蓝网格，中心是一条旋转的粗圆角胶囊线，内部叠着多层细描边；上方有虚线和一排旋转方块；左右有两条粗竖线；下方有一个黑色圆环。画面里还散布了红色端点标记，用来提示线段起止点。

这个 shader 不是后处理滤镜，而是一个 2D 线段/圆角矩形/虚线/描边的距离场绘图库展示。它的目标非常工程化：把常见的线段需求尽量收进一个函数族，包括抗锯齿、像素单位线宽、UV 单位线宽、方端点、圆端点、圆角矩形、描边和动画虚线。

教学价值在于它把“画线”从普通 `mix` 或贴图采样提升成了可复用的距离场 primitive。对需要在 shader 里画 UI、调试 overlay、流程图、几何标尺或游戏 HUD 的人，这类代码比华丽场景更实用。

## 代码理解与教学拆解

### 当前代码阅读

源码开头明确声明 CC0，并在注释里列出功能：抗锯齿、矩形/正方形/线/圆/圆角矩形、方形或圆形端点、描边、虚线动画、分辨率相关或无关单位。核心函数是 `LineDistField`，其余 `FillLinePix`、`DrawOutlinePix`、`FillLine`、`FillLineDash`、`DrawOutline` 都是围绕它的包装。

`LineDistField(vec2 uv, vec2 pA, vec2 pB, vec2 thick, float rounded, float dashOn)` 的思路很清楚：

1. 先根据端点 `pA/pB` 得到线段中点 `mid`、方向向量 `unit`、长度 `lenD` 和垂直方向 `perp`。
2. 把当前像素 `uv` 投影到线段局部坐标：`dpx` 是沿线方向距离，`dpy` 是垂直线段方向距离。
3. `distx` 描述超过线段长度端点的距离，`disty` 描述超过线宽的距离。
4. `length(vec2(max(0, distx), max(0, disty))) - rounded` 负责圆角区域，`min(dist, max(distx, disty))` 则把内部矩形和圆角外部组合成统一 SDF。
5. 如果启用 dash，就用 `repeat(dpx/dashScale + iTime)` 生成沿线方向的三角波，并通过 `max` 和原线段距离场相交，切出虚线段。

抗锯齿来自导数。像素单位函数里先取 `scale = abs(dFdy(uv).y)`，把用户输入的像素线宽换算到当前 UV 空间；最终用 `saturate(df / scale)` 把 SDF 距离变成覆盖率。UV 单位函数则直接用 `abs(dFdy(uv).y)` 作为边缘宽度。这个设计让同一套距离场可以同时服务“1 像素线”和“0.5 UV 宽的粗线”。

描边的写法也值得学：

```glsl
saturate((abs(df + outlineThick) - outlineThick) / scale)
```

它不是重新画两条线，而是对距离场做绝对值带状选择，得到距离边界一定范围内的 outline。圆点调试函数 `DrawPoint` 用另一种距离衰减方式标出端点，方便检查端点位置和形状是否一致。

`mainImage` 只是测试场。它把屏幕坐标转成方形 UV，再用旋转的端点构造各种样例：1 像素细线、1 像素圆角矩形描边、方角矩形描边、粗圆端点描边、方端虚线、圆端虚线、圆形 outline，以及若干端点标记。最后减去蓝色网格线，帮助观察抗锯齿和像素对齐。

### 教学拆解

建议按五步读：

1. 先读 `LineDistField` 的局部坐标变换。理解 `unit/perp` 后，任意方向线段都会变成“沿 x 的胶囊/矩形”。
2. 再读 `distx/disty`。它们分别控制线段端点方向和线宽方向，是方端点、圆端点和圆角矩形的共同基础。
3. 再读 dash 逻辑。虚线不是多个小线段循环画出来，而是把沿线距离送进周期函数，再与原 SDF 相交。
4. 再读 `FillLinePix` 和 `FillLine` 的区别。前者把像素单位换算成 UV 单位，适合 UI 细线；后者直接使用 UV 尺度，适合几何图形。
5. 最后读 `DrawOutline`。描边可以看作距离场的一条带，而不是独立几何。

练习时可以先删掉 `mainImage` 中大部分测试，只保留一条 `FillLinePix`；随后改变 `rounded` 从 0 到 `thick.y`，观察方端点如何变成圆端点；最后开启 `FillLineDash`，观察 `dashScale` 与线宽的关系。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个面向实用绘制的 2D SDF 线段库示例。它用 `LineDistField` 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 `dFdy` 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线、填充线、描边线和虚线，`mainImage` 则把这些能力摆成测试板。

在学习地图里，它适合放在“2D SDF 图形与 UI 绘制”分支。相比复杂场景，它更像一个可以直接搬进工具、调试界面和游戏 HUD 的基础组件。

学习要点：
- 任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。
- 把圆角半径限制在 thick.y 内，可以防止圆角超过线宽导致形状翻转。
- 用 dFdy 做覆盖率尺度，可以让线条在不同分辨率下保持平滑边缘。
- 描边、虚线、圆端点都能作为同一个 SDF 的变体，而不需要维护多套绘制函数。

练习方向：
- 写 `LineDistField`：把任意端点线段投影到沿线/垂直的局部坐标，再当作轴对齐矩形或胶囊处理。先输出 `dpx/dpy/distx/disty` 调试色，确认局部坐标与端点方向一致。
- 把圆角半径 clamp 到线宽范围内，测试半径过大时形状是否翻转。端点形状要在方端、圆端和圆角矩形之间连续变化，不能因为半径超过线宽产生反向 SDF。
- 在同一个距离场上实现圆端点、方端点、outline、dash 四种变体，避免维护多套绘制函数。dash 应来自沿线距离的周期切分，outline 应来自距离场带状选择。
- 分别做像素单位线宽和 UV 单位线宽版本，并用 `fwidth` 对比 `dFdy` 的抗锯齿稳定性。实际工具里最好保留两种单位，UI 细线用像素单位，几何图形用 UV/世界单位。
- 加端点调试标记、背景网格、旋转线段和缩放测试页，把它作为 CC0 可复用 2D 线条绘制工具验证。测试页要覆盖水平、垂直、斜线、极短线段和高 DPI 缩放。
- 最后把 API 文档写成 `fillLine / strokeLine / dashedLine / roundedRectLikeLine` 四个入口，明确输入端点、线宽单位、圆角半径、dash 参数和返回覆盖率。
- 增加退化线段测试。让两个端点重合、长度小于线宽、dash 长度小于像素和极大线宽四种情况都进测试板，确认工具函数在 UI/HUD 中不会因为输入异常闪烁。
- 做实际用例页。用同一套 API 画折线图、流程箭头、测量标尺和小型 HUD 边框，说明它的价值不是某张 demo 图，而是稳定可复用的 2D shader 绘线组件。

### 学习拆解与前端展示补充

- 增加 line-distance-field inspector。显示端点 `pA/pB`、中点、`unit/perp`、局部坐标 `dpx/dpy`、`distx/disty` 和最终 SDF，让任意方向线段如何变成局部胶囊/矩形可视化。
- 做 endpoint-and-corner mode 面板。用同一条线切换方端、圆端、圆角矩形、极短线段、端点重合和超大圆角，检查 `rounded` 与 `thick.y` 的关系。
- 建 dash/outline/AA 调试页。分别展示 fill、outline 带状距离、dash 周期切分、像素单位线宽、UV 单位线宽、`dFdy` 与 `fwidth` 对比。
- 做 practical overlay examples。用同一套函数画折线图、流程连接线、调试标尺、HUD 边框和端点标记，说明它是 2D shader 绘图库而不是单张 demo。
- 前端展示建议：提供 line endpoint draggable demo、SDF component heatmap、cap/corner/dash/outline toggles、pixel-vs-uv width switch、AA method comparison、degenerate-case test board、CC0 badge 和“可复用 2D 绘线 API”提示。

## 其他信息

### 可复用技巧

- 任意方向线段可以先投影到局部坐标，再当作轴对齐矩形/胶囊处理。
- 把圆角半径限制在 `thick.y` 内，可以防止圆角超过线宽导致形状翻转。
- 用 `dFdy` 做覆盖率尺度，可以让线条在不同分辨率下保持平滑边缘。
- 描边、虚线、圆端点都能作为同一个 SDF 的变体，而不需要维护多套绘制函数。
- 端点调试标记对这类几何工具很有价值，能快速发现坐标和单位问题。

### 局限

- 作者注释里也提示 outline 形状可能仍有小 bug，实际工程使用前要按目标场景测试。
- `dFdy(uv).y` 假设局部尺度较规整，复杂非均匀变换下可能需要更稳健的 `fwidth`。
- 这是 2D 屏幕图形工具，不是 3D SDF raymarching 场景。
- 许可为 CC0，是当前知识库里比较适合作为可复用代码范例的条目。

### 二次复查记录

这条应放在“2D SDF 工具库”章节，优先级很高，因为它是 CC0 且工程价值直接。`LineDistField` 先把任意端点线段投影到局部坐标，用沿线距离 `dpx` 和垂直距离 `dpy` 统一表达线段、矩形、圆端胶囊和圆角矩形。这个局部坐标化是所有后续包装函数的基础。

虚线、描边和像素单位都是同一个 SDF 的变体。dash 不是循环画很多小段，而是把 `dpx/dashScale+iTime` 送进周期函数后与原距离场相交；outline 是对距离场做带状选择；`FillLinePix`/`DrawOutlinePix` 用 `dFdy` 把像素线宽换算到 UV 空间。端点调试点和网格背景则让测试板能暴露对齐问题。

教学手册里应把它和纯视觉 shader 区分开：这是一套可进入前端 overlay、debug view、HUD、标尺、流程图线段的基础组件。实际集成时建议把 `dFdy` 升级成更稳健的 `fwidth` 选项，并保留 CC0 来源说明。

### 质量审计记录

审计结论：这是 CC0 的 2D SDF 线段/描边/虚线绘制工具库样本，工程复用价值很高。它应放在 foundation.shaping-2d / UI overlay primitives 核心节点，而不是普通视觉 demo。

教学拆解应以 `LineDistField` 为核心：任意端点线段先投影到局部坐标，`dpx/dpy` 分别描述沿线与垂直距离，圆角、方端、胶囊线和矩形线都从同一个距离场变体得到；dash 用沿线周期函数与原距离场相交，outline 用距离场带状选择，像素单位版本再用导数把线宽换算到 UV 尺度。测试板中的网格、端点和多种线型正好用于验证对齐、抗锯齿和端点行为。

质量边界：作者提示 outline 仍可能有小 bug，非均匀坐标变换下建议提供 `fwidth` 版本。手册中应把它整理成可复用“shader 绘线 API”章节，适合前端调试层、HUD、标尺和流程图。
