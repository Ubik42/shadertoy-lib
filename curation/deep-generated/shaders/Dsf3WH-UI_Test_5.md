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
