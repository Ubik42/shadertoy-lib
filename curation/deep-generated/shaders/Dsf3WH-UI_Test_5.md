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

## 视觉判断

截图是黑底白线的科幻 HUD/UI 面板：左右有边框、箭头、圆形仪表、点阵背景，中间有一组半透明 3D 环/短条在旋转。它的主体不是游戏场景，而是 3D UI 组件和屏幕覆盖层的组合测试。

## 代码理解

代码分成两条线：一条是 `ring0` 到 `ring6` 这些 3D ring/segment 距离函数，通过 `RayMarch` 从相机看向中心，将若干灰白环状模块混合到画面中；另一条是 `drawFont`、`numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI` 等 2D UI 函数，最后由 `overlayUI` 叠到屏幕坐标上。

`mainImage` 根据鼠标或 30 秒循环动画调整相机角度：未点击时自动在俯仰/绕行之间切换，点击时用鼠标控制视角。最终先画点阵背景和 raymarched 3D 组件，再用白色 SDF UI 线框覆盖，整体形成“3D 元件嵌在 HUD 里”的效果。

## 重写简介

一个科幻 HUD 组件实验 shader。它用 SDF 字体、线框、箭头、图表和圆形仪表构成 2D 覆盖层，同时用 raymarch 渲染中心的 3D ring 组件，展示如何把屏幕空间 UI 与可旋转的 3D 界面零件合成到同一画面。

## 可复用技巧

- HUD 可以拆成许多小型 SDF UI 函数，再由 overlay 函数统一合成。
- 3D UI 元件与 2D 线框叠加时，先渲染 raymarch 主体，再用屏幕空间 mask 覆盖最稳。
- 自动镜头和鼠标镜头共用一套相机逻辑，便于演示和交互调试。
- 点阵背景、仪表圆环和自定义数字字体是构建科幻界面的基础素材。

## 局限

- 代码更像 UI 组件库草图，缺少数据绑定或真实交互状态。
- 大量函数手写，复用时应拆成更清晰的模块。
- 未在源码中看到明确许可声明，公开复用前需要回到原页面确认。

## 二次复查记录

UI Test 5 是“屏幕空间 HUD + raymarched 3D UI 元件”的组件库式样本。它不是游戏 UI 系统，也没有真实数据输入；价值在于把一整套科幻界面常见元素拆成纯 shader 函数：数字、分段字形、圆形仪表、点阵背景、箭头、侧边框、图表条、旋转环和中心 3D 组件。

2D 部分的基础是 signed distance mask。宏 `B` 画矩形框，`Tri` 画三角箭头，`DF` 做径向重复；`seg0` 到 `seg9` 手写数字笔画，`drawFont` 通过 int 选择字形。`overlayUI` 把 `numberWithCIrcleUI`、`blockUI`、`smallCircleUI`、`rectUI`、`graphUI`、`staticUI`、`arrowUI`、`sideUI` 等函数按屏幕坐标叠加，最终用 `S(d,0.0)` 混成白线。它是典型“距离场组件拼装 HUD”的写法。

3D 部分则把同样的 2D ring SDF 扩展成有厚度的 z 层。`GetDist` 把 `ring0` 到 `ring6` 放在不同 z 深度，每层用 `max(abs(p.z)-thickness, ringD)` 形成薄片；`RayMarch` 不追求硬表面命中，而是沿射线累计 `1.0 - smoothstep(0.0, glowVal, d)`，得到中心环组的灰白半透明 glow。镜头在 30 秒周期内从倾斜视角切到正面，也可以由鼠标控制。

教学手册要把它拆成两个学习目标：一是 HUD primitive 的组织方式，二是 2D SDF 元件如何变成 3D 薄片和发光体。它没有数据绑定、布局系统、事件状态和可访问性，因此不等同于前端 UI 框架；但很适合做 shader HUD 视觉素材库的原型。源码未见明确许可证，公开复用需确认授权。

## 后续复查重点

- 教学书中和 Smiley Tutorial、Bezier neon、debug overlay 分在 2D/interface 技法下。
- 可补一页“2D SDF HUD component -> z-thickened raymarch element”的对照。
- 前端标签建议补 shader-hud、sdf-ui-components、raymarched-interface。

## 质量审计记录

审计结论：这篇应归入 shader HUD / SDF interface component reference。它不是可用的前端 UI 框架，也没有真实数据绑定，而是把科幻界面的图形语言拆成纯 fragment shader 组件。

教学手册中建议分两条线讲：2D 线框层由 `drawFont`、数字笔画、圆形仪表、箭头、侧边框、图表和点阵背景组成，最后集中在 `overlayUI` 中合成；3D 中心件由 `ring0` 到 `ring6` 的二维环形 SDF 经 `max(abs(p.z)-thickness, ringD)` 变成薄片，`RayMarch` 再累积接近距离形成半透明 glow。它是“2D UI primitive 如何升级成 3D HUD 元件”的好样本。

质量边界：源码未见明确许可证，公开复用需确认；功能层面缺少布局、事件、状态和数据语义。前端知识库应标为 visual HUD prototype，而不是 UI runtime。
