# [SH17C] Physically Based Shading

```yaml
id: 4sSfzK
name: "[SH17C] Physically Based Shading"
author: knarkowicz
source_url: https://www.shadertoy.com/view/4sSfzK
local_folder: assets/love-top-1000/000618-4sSfzK-_SH17C_Physically_Based_Shading
render_sample: artifacts/render-samples/4sSfzK-_SH17C_Physically_Based_Shading.png
deep_status: reviewed_visual_and_code_pbr_courseware
```

## 简介

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

## 视觉理解

本地截图可信。画面像一个可交互 PBR 课件：左侧菜单列出 Surface/Lighting 参数，中间是可旋转的金属/介质材质物体，右上是解释反射/折射的示意图。它不是单纯展示一个漂亮材质球，而是把教学 UI、示意图和实时渲染场景整合到 shader 里。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 保存交互状态，Image 负责画 UI、课件图和 3D 物体。Buffer A 用前几个像素存 `menuId`、metal、roughness、baseColor、focus、旋转等状态，并读取 keyboard/mouse 输入更新它们。

Image 代码分三层：

- UI/课件层：`TextSDF`、`Diagram`、`MenuText`、`DrawMenuControls` 用 SDF 字体、圆、矩形、箭头画文字菜单和右侧示意图。
- 几何层：`Scene` 用 sphere、torus、box、disc、cylinder 等 SDF 组合出一个带切片/底座的展示物体；`CastRay`、`SceneNormal`、`SceneAO` 做 raymarch、法线和环境遮蔽。
- PBR 层：`VisibilityTerm`、`DistributionTerm`、`FresnelTerm` 分别对应 microfacet 的 V/D/F；`SHIrradiance` 和 `EnvBRDFApprox` 做环境漫反射和镜面近似，cubemap 输入提供环境反射。

截图当前选中 Surface，因此右侧文字解释 Snell's law，左侧有 metal、dielectric、roughness 和 base color 控件。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

学习要点：
- 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。
- SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。
- PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。
- 同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

练习方向：
- 第一阶段只实现状态页。用 Buffer A 的少量 texel 保存 `menuId`、metal、roughness、baseColor、focus 和旋转，输出状态纹理调试图确认交互写入稳定。
- 第二阶段搭 shader 内 UI。分别调试 `TextSDF`、`MenuText`、`DrawMenuControls` 和 `Diagram`，让菜单、滑块、焦点和说明文字都能独立显示。
- 第三阶段建立展示物体。用 `Scene`、`CastRay`、`SceneNormal`、`SceneAO` 渲染同一个 raymarched 展示物体，再接入基础 diffuse/specular 作为 PBR 前的对照。
- 第四阶段拆 PBR 公式页。将 `DistributionTerm`、`VisibilityTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox` 分成页面，逐项切换并输出单项贡献图。
- 第五阶段做参数响应矩阵。固定光照，扫描 metal、roughness、baseColor，导出 3x3 或 4x4 材质矩阵，观察参数如何影响高光、漫反射和环境反射。
- 第六阶段建立教学截图集。按 Surface、Lighting、Distribution、Fresnel、Geometry 等菜单采样截图，形成“2D 图解 + 3D 材质响应”的图集。
- 第七阶段写课件边界。它是交互 PBR 课件，不只是材质球 shader；前端应支持菜单状态切换，否则单张默认页无法覆盖学习价值。
- 增加 interactive-state buffer viewer。显示 Buffer A 中的 `menuId`、metal、roughness、baseColor、focus、旋转和鼠标/键盘更新路径。
- 做 shader-course UI 分层。分别展示 `TextSDF`、菜单文字、滑块控件、焦点状态、右侧 `Diagram` 和 2D 图解层。
- 建 PBR formula contribution 面板。输出 `DistributionTerm`、`VisibilityTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox`、直接光和环境反射贡献。
- 做菜单页截图矩阵。Surface、Lighting、Diffuse、Specular、Distribution、Fresnel、Geometry 等页面分别采样，配合 metal/roughness/baseColor 参数响应。
- 前端展示建议：提供 state-texel inspector、menu/page switcher、D/V/F/IBL contribution views、material-parameter matrix、2D diagram + 3D object linked preview 和“交互 PBR 课件非单张材质球截图”提示。

## 其他信息

### 可复用技巧

- 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。
- SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。
- PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。
- 同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

### 局限

- UI 和渲染逻辑耦合在一个大文件中，复用前需要拆分。
- PBR 是实时近似和教学实现，不是离线路径追踪基准。
- 本地自动截图只捕捉默认状态，未覆盖所有菜单交互分支。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、交互课件、多 pass 反馈和预览能力缺口；需要把它按“教学应用”而不是单个 PBR 球分类。
- Pass / 状态结构：Buffer A 读取 keyboard/mouse preset 与自身历史 buffer，用少量 texel 保存 `menuId`、metal、roughness、baseColor、focus 和旋转。Image 读取 Buffer A、环境 cubemap/纹理和字体/噪声资源，同时绘制 UI、示意图和 3D 展示物体。
- 核心算法：Image 中 `TextSDF`、`MenuText`、`DrawMenuControls` 和 `Diagram` 负责课件 UI；`Scene`、`CastRay`、`SceneNormal`、`SceneAO` 负责 SDF 展示模型；`VisibilityTerm`、`DistributionTerm`、`FresnelTerm` 分别对应 microfacet 的 V/D/F，`SHIrradiance` 与 `EnvBRDFApprox` 负责环境光漫反射和镜面近似。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 cubemap/纹理、keyboard/mouse 状态和反馈 buffer。外部资源用于环境和字体/UI 辅助，PBR 逻辑在源码中。
- 预览边界：默认截图只能证明 Surface 页和初始参数；完整价值在菜单切换、参数调整、示意图变化和材质响应，需要前端支持交互录制或状态采样。
- 知识库用途：适合作为“shader 内 GUI 课件”“实时 PBR D/V/F 拆解”“状态 buffer 保存控件值”“2D 图解 + 3D raymarch 联动”的重点教学案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：默认帧显示 Surface 页面，左侧是自绘菜单/滑块，右侧是折射/反射示意图，中间是 raymarched 材质展示物体。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 教程_技法图鉴”，学习主章节应是“PBR、BRDF、粗糙度与金属度”。它的学习价值不只在材质球，而在把 PBR 公式拆成可交互课程页。
- 源码证据：`TextSDF`、`MenuText`、`DrawMenuControls`、`Diagram` 构成课件界面；`Scene`、`CastRay`、`SceneNormal`、`SceneAO` 构成展示物体；`VisibilityTerm`、`DistributionTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox` 对应 microfacet/IBL 教学模块。
- 运行能力：依赖 cubemap/texture、keyboard/mouse 和反馈 buffer；当前本地静帧只能代表默认课件页，后续若做教学截图集，应按菜单项采样 Surface、Lighting、Distribution、Fresnel、Geometry 等页面。
