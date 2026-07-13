# Raymarching in Raymarching

```yaml
id: wlSGWy
name: Raymarching in Raymarching
author: kaneta
source_url: https://www.shadertoy.com/view/wlSGWy
local_folder: assets/love-top-1000/000304-wlSGWy-Raymarching_in_Raymarching
render_sample: artifacts/render-samples/wlSGWy-Raymarching_in_Raymarching.png
deep_status: reviewed_visual_and_code_raymarching_process_visualization_quality
```

## 简介

一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。

## 视觉理解

截图是一张教学可视化场景：棋盘地面上有红绿蓝球和一个彩色屏幕/矩形，左下角用红色线段和绿色点展示相机/射线/视锥关系。它不是追求美术，而是在 3D 场景里解释 raymarching 如何一步步前进。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`sceneMap` 定义真实场景：几个球和地板；`sceneTrace` 对场景做普通 sphere tracing。`screenMap/screenTrace` 额外定义一个位于 `screenZ` 的屏幕平面，用来在 3D 世界中显示“屏幕/投影面”。这已经是第一层 raymarch。

第二层是 gizmo：`gizmoMarching` 在场景中构造表示 marching 步骤的球和线段。它从 ray origin 沿固定 ray 迭代，每次用 `sceneSpheres(pos).x` 作为半径/步长，画出当前步的球、路由线和命中点。`gizmoTrace` 又对这些可视化对象本身做 raymarch。`render` 按深度顺序先 trace 场景，再 trace 屏幕，再 trace marching radius/gizmo/ray direction 等辅助层，并用不同材质 shading 合成。

### 教学拆解建议

- 教学书中应作为 raymarching/SDF 基础章节的可视化核心案例。
- 可补一张“sceneTrace 与 gizmoTrace 分离”的架构图。
- 前端标签建议增加 sphere-tracing-visualization、debug-gizmo、teaching-shader。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。

学习说明：

一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。

学习要点：
- 教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。
- sceneTrace 与 gizmoTrace 分离，可避免教学对象干扰真实场景命中。
- 对 raymarch 过程，用每一步的距离值作为球半径非常直观。
- 时间线函数可控制不同辅助层渐入，适合做分阶段解释动画。

练习方向：
- 先写普通 `sceneTrace` 渲染一个简单 SDF 场景，再另写 `gizmoTrace` 专门渲染教学辅助几何；真实场景和讲解对象要分两条 trace，避免辅助图形参与被解释对象的命中。
- 在 `gizmoTrace` 中把每一步 raymarch 的当前位置画成球，并用该步距离值作为球半径，直观看到 sphere tracing 的安全步长；距离越大球越大，接近表面时球逐步缩小。
- 将 ray、命中点、法线、距离球、路径线段、屏幕平面和场景对象分别作为独立辅助层；每层都能单独开关，方便做分阶段教学截图。
- 用时间线函数控制辅助层分阶段渐入：先显示相机和 ray，再显示 step sphere，然后显示命中点、法线和距离场含义，形成讲解动画。
- 加一个错误 SDF 演示：故意把距离缩小或放大，观察步进球过保守或穿透表面。这样能解释为什么 sphere tracing 依赖距离场的保守性。
- 做一次固定步长 raymarch 对照，把相同步数的固定小步和 sphere tracing 安全步显示在同一画面；读者能直接看到自适应步长的优势。
- 合成时按深度和 alpha 处理 gizmo，保证教学几何不会遮住最重要的命中关系；这类可视化的清晰度来自层级管理，不只是把东西全画出来。
- 把这条归入 sphere tracing 可视化案例，和普通美术场景区分开；复用时抽取教学结构、时间线和 gizmo 分层，而不是照搬画面。

## 其他信息

### 可复用技巧

- 教学可视化可以把算法状态也建成 SDF 几何，再用同一个 renderer 显示。
- `sceneTrace` 与 `gizmoTrace` 分离，可避免教学对象干扰真实场景命中。
- 对 raymarch 过程，用每一步的距离值作为球半径非常直观。
- 时间线函数可控制不同辅助层渐入，适合做分阶段解释动画。

### 局限

- 画面是教学演示，不是可直接复用的场景美术。
- 代码里维护大量 alpha/anim 全局变量，阅读成本主要在演示时间线。
- 如果用于后续 AI 技能库，应拆成“sphere tracing 教学可视化”独立类别。

### 二次复查记录

Raymarching in Raymarching 是知识库里很少见的“算法过程可视化”样本。它不只是用 raymarch 渲染几个球，而是把 sphere tracing 的中间状态也建成 SDF 几何：屏幕平面、视锥角、射线方向、每一步的安全半径球、行进线段和命中点都在同一个 3D 空间中被再次追踪出来。

代码分层很清楚。`sceneMap/sceneTrace` 是被讲解的真实场景；`screenMap/screenTrace` 是放在空间中的投影面；`gizmoMarching` 根据固定 ray 的每次 `sceneSpheres(pos).x` 生成半径球和红色 route；`gizmoTrace` 再对这些教学对象做 raymarch。最终 `render` 按场景、屏幕、半径、gizmo 的深度顺序合成，避免辅助对象错误覆盖真实对象。

它的独特亮点是“用同一种表达系统解释这个表达系统本身”。sphere tracing 的距离值一般只存在于算法内部，这里把每一步距离画成球，把步长画成线，把 hit point 画成点。对于教学手册，这比单纯文字解释“每步可以安全前进当前 SDF 距离”直观得多。

复用时应把它作为教学动画框架，而不是美术 shader。`timeLine` 里大量 `tl/eio/cio` 控制分阶段演示，适合被拆成课程脚本：先屏幕坐标，再视锥，再场景采样，再步进球，最后命中点。真正项目中不需要这些 gizmo，但它们可以帮助 AI 和人类解释 raymarch 调试结果。

### 质量审计记录

这篇应归入“Raymarch 调试/教学可视化”。它不是为了展示最终美术，而是把 sphere tracing 的算法状态也变成 SDF 几何：屏幕平面、视锥、射线、每一步安全半径球、行进线段和命中点都被同一套 raymarch 技术画出来。

源码分成被解释对象和解释对象两层。`sceneMap/sceneTrace` 渲染真实场景中的球和棋盘地面；`screenMap/screenTrace` 构造空间中的投影屏幕；`gizmoMarching` 根据固定 ray 的每次距离值生成步进球、路径线和辅助点；`gizmoTrace` 再追踪这些 gizmo。`render()` 按深度和 alpha 合成，避免教学辅助层破坏真实场景命中关系。

教材价值在于把“当前 SDF 距离就是可安全前进半径”这件事画成可见物。读者可以直观看到为什么 sphere tracing 不是固定步长，也能看到当距离场不准时调试对象应如何摆出来。

源码未发现标准许可声明。它适合作为 SDF 基础章节的教学动画模板，后续可把时间线拆成“视锥 / 采样 / 步长球 / 命中”的分阶段演示。
