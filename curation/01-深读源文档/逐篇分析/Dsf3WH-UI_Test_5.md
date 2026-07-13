# UI Test 5

```yaml
id: Dsf3WH
name: UI Test 5
author: yasuo
source_url: https://www.shadertoy.com/view/Dsf3WH
local_folder: assets/love-top-1000/000247-Dsf3WH-UI_Test_5
render_sample: artifacts/render-samples/Dsf3WH-UI_Test_5.png
deep_status: reviewed_visual_and_code
```

## 简介

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

## 视觉理解

截图是黑底白线的科幻 HUD/UI 面板：左右有边框、箭头、圆形仪表、点阵背景，中间有一组半透明 3D 环/短条在旋转。它的主体不是游戏场景，而是 3D UI 组件和屏幕覆盖层的组合测试。

## 代码理解与教学拆解

### 当前代码阅读

代码分成两条线：一条是 `ring0` 到 `ring6` 这些 3D ring/segment 距离函数，通过 `RayMarch` 从相机看向中心，将若干灰白环状模块混合到画面中；另一条是 `drawFont`、`numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI` 等 2D UI 函数，最后由 `overlayUI` 叠到屏幕坐标上。

`mainImage` 根据鼠标或 30 秒循环动画调整相机角度：未点击时自动在俯仰/绕行之间切换，点击时用鼠标控制视角。最终先画点阵背景和 raymarched 3D 组件，再用白色 SDF UI 线框覆盖，整体形成“3D 元件嵌在 HUD 里”的效果。

### 教学拆解建议

- 教学书中和 Smiley Tutorial、Bezier neon、debug overlay 分在 2D/interface 技法下。
- 可补一页“2D SDF HUD component -> z-thickened raymarch element”的对照。
- 前端标签建议补 shader-hud、sdf-ui-components、raymarched-interface。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。

学习说明：

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

学习要点：
- 这是 visual HUD prototype，不是完整 UI runtime；学习重点是 SDF HUD primitive 和 3D ring 元件的组合。
- 2D 层由数字笔画、圆形仪表、箭头、侧边框、图表、点阵背景等函数组成，最后集中到 `overlayUI` 合成。
- 3D 层把 `ring0` 到 `ring6` 的 2D 环形 SDF 加上 z 厚度，变成可 raymarch 的半透明界面薄片。
- `RayMarch` 累积接近距离形成 glow，适合 HUD 中心件这种发光半透明结构，而不是普通硬表面物体。
- 自动镜头和鼠标镜头共用相机逻辑，便于做演示循环；它缺少真实数据绑定、布局和事件状态。

练习方向：
- 先把它当成视觉 HUD 原型学习，而不是完整 UI runtime。实现一个数字笔画函数、线段函数、圆形仪表函数和基础 SDF mask，让数字、刻度、圆环都能以统一的距离场方式抗锯齿。
- 写一个 `overlayUI`，把侧边框、箭头、点阵、微型图表和文本占位按屏幕坐标组合起来。这个练习能帮助理解 shader 里做 HUD 的常见方法：所有元素都来自数学图形组合，而不是 DOM、组件状态或真实数据绑定。
- 把一个 2D ring SDF 加上 `abs(p.z)-thickness`，做成 3D 薄片并 raymarch，再加入少量 glow 累积。这样可以把“屏幕叠加线框”和“场景中真实存在的扫描环”区分开，学习两种 UI 语言的空间关系。
- 对比“先画 HUD 再画 3D”和“先画 3D 再覆盖 HUD”的遮挡、层级和可读性差异。前者更像场景内全息物，后者更像屏幕 UI；两者混用时要明确哪些元素应该被模型遮挡，哪些永远贴在屏幕上。
- 给中心 3D ring 做鼠标 orbit 和自动 30 秒循环两种相机模式，记录镜头运动如何影响 HUD 稳定性。鼠标模式适合调试空间结构，自动循环适合展示节奏，但都还没有真实业务数据、按钮状态或交互控件。
- 做数据绑定模拟。用几个 synthetic 数值驱动圆形仪表、图表高度、状态灯和中心 ring 速度，区分“视觉组件可响应参数”和“真实 UI runtime”。这能帮助前端学习如何把 shader HUD 接入业务数据。
- 做分辨率/安全区测试。宽屏、竖屏、小窗口下检查边框、文本和中心环是否重叠。HUD 原型如果要迁移，必须把布局规则从固定像素改成响应式安全区。
- 文档中明确它是 visual HUD prototype，不是 UI 框架；复用要确认授权，并补布局、事件、状态和数据语义。

### 学习拆解与前端展示补充

- 增加 HUD-component atlas。把数字笔画、矩形框、三角箭头、圆形仪表、点阵背景、侧边栏、图表条和静态装饰分别渲染成小图，标注对应函数入口。
- 做 2D-to-3D-ring conversion panel。展示同一 ring SDF 在屏幕空间、加入 `abs(p.z)-thickness` 后的薄片、raymarch 距离场和 glow 累积结果。
- 建 layering-order comparison。对比 background dots、raymarched center object、overlayUI white line mask 三层顺序，解释哪些元素属于场景内全息物，哪些属于屏幕覆盖 HUD。
- 做 camera-and-layout safety check。展示自动镜头、鼠标镜头、正面/斜视角和不同宽高比下 HUD 元素是否遮挡中心 ring。
- 前端展示建议：提供 HUD primitive gallery、overlay layer toggles、ring0-ring6 depth stack inspector、2D/3D SDF comparison、mouse/auto camera switch、synthetic data binding sliders、responsive safe-area preview、license-unknown badge 和“视觉 HUD 原型非完整 UI runtime”提示。

## 其他信息

### 可复用技巧

- HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。
- 3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask 覆盖最稳。
- 自动镜头和鼠标镜头共用一套相机逻辑，便于演示和交互调试。
- 点阵背景、仪表圆环和自定义数字字体是构建科幻界面的基础素材。

### 局限

- 代码更像 UI 组件库草图，缺少数据绑定或真实交互状态。
- 大量函数手写，复用时应拆成更清晰的模块。
- 未在源码中看到明确许可声明，公开复用前需要回到原页面确认。

### 二次复查记录

UI Test 5 是“屏幕空间 HUD + raymarched 3D UI 元件”的组件库式样本。它不是游戏 UI 系统，也没有真实数据输入；价值在于把一整套科幻界面常见元素拆成纯 shader 函数：数字、分段字形、圆形仪表、点阵背景、箭头、侧边框、图表条、旋转环和中心 3D 组件。

2D 部分的基础是 signed distance mask。宏 `B` 画矩形框，`Tri` 画三角箭头，`DF` 做径向重复；`seg0` 到 `seg9` 手写数字笔画，`drawFont` 通过 int 选择字形。`overlayUI` 把 `numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI`、`staticUI`、`arrowUI`、`sideUI` 等函数按屏幕坐标叠加，最终用 `S(d,0.0)` 混成白线。它是典型“距离场组件拼装 HUD”的写法。

3D 部分则把同样的 2D ring SDF 扩展成有厚度的 z 层。`GetDist` 把 `ring0` 到 `ring6` 放在不同 z 深度，每层用 `max(abs(p.z)-thickness, ringD)` 形成薄片；`RayMarch` 不追求硬表面命中，而是沿射线累计 `1.0 - smoothstep(0.0, glowVal, d)`，得到中心环组的灰白半透明 glow。镜头在 30 秒周期内从倾斜视角切到正面，也可以由鼠标控制。

教学手册要把它拆成两个学习目标：一是 HUD primitive 的组织方式，二是 2D SDF 元件如何变成 3D 薄片和发光体。它没有数据绑定、布局系统、事件状态和可访问性，因此不等同于前端 UI 框架；但很适合做 shader HUD 视觉素材库的原型。源码未见明确许可证，公开复用需确认授权。

### 质量审计记录

审计结论：这篇应归入 shader HUD / SDF interface component reference。它不是可用的前端 UI 框架，也没有真实数据绑定，而是把科幻界面的图形语言拆成纯 fragment shader 组件。

教学手册中建议分两条线讲：2D 线框层由 `drawFont`、数字笔画、圆形仪表、箭头、侧边框、图表和点阵背景组成，最后集中在 `overlayUI` 中合成；3D 中心件由 `ring0` 到 `ring6` 的二维环形 SDF 经 `max(abs(p.z)-thickness, ringD)` 变成薄片，`RayMarch` 再累积接近距离形成半透明 glow。它是“2D UI primitive 如何升级成 3D HUD 元件”的好样本。

质量边界：源码未见明确许可证，公开复用需确认；功能层面缺少布局、事件、状态和数据语义。前端知识库应标为 visual HUD prototype，而不是 UI runtime。
