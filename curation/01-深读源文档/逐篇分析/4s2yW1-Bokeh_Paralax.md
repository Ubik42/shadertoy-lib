# Bokeh Paralax

```yaml
id: 4s2yW1
name: Bokeh Paralax
author: knarkowicz
source_url: https://www.shadertoy.com/view/4s2yW1
local_folder: assets/love-top-1000/000187-4s2yW1-Bokeh_Paralax
render_sample: artifacts/render-samples/4s2yW1-Bokeh_Paralax.png
deep_status: reviewed_visual_and_code
```

## 简介

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

## 视觉理解

截图是蓝紫渐变背景上的大量柔焦圆斑，粉色、紫色、暖白和橙色 bokeh 以不同大小和透明度漂浮。画面没有真实景深输入，而是程序生成的抽象散景。

标题里的 Paralax 体现在多层圆斑以不同速度和旋转方向移动，产生前后层次感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`Circle` 是圆形 SDF，`Rand` 为 cell 生成稳定随机，`BokehLayer` 在网格 cell 内决定圆斑位置、半径、亮度和颜色。`mainImage` 先给背景调渐变，再对同一个坐标连续 `Rotate` 并调用多次 `BokehLayer`。

每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。

### 教学拆解建议

- 标签建议：程序 bokeh、cell random、圆形 SDF、指数 glow、2D 视差层、UI 背景。
- 可与真实 bokeh blur/DOF shader 对比，区分生成光斑和模糊已有图像。
- 前端搜索同义词里应补 `Parallax`，避免原文件拼写影响检索。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Hash、随机、噪声与 fBM。难度 2，定位：案例样本。

学习说明：

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

学习要点：
- 这条是程序生成 bokeh 背景，不是对已有图像做真实景深卷积。
- `BokehLayer` 用固定尺寸 cell、奇偶行半格错位和 `Rand(cell)` 生成稳定但不死板的圆斑分布。
- 圆斑核心来自 `Circle` 距离场，柔边来自 `smoothstep`，外圈亮晕来自指数衰减。
- 多层视差来自同一坐标系的多次旋转、平移和不同速度，而不是场景深度或遮挡关系。
- 原标题拼写为 `Paralax`，整理检索时应同时关联 `Parallax`，避免学习资料断链。

练习方向：
- 第一阶段实现单层 bokeh。用 450 像素 cell 生成稳定随机圆斑，输出每个 cell 的随机半径、亮度、颜色和椭圆缩放，确认随机值按 cell 稳定而不是每帧闪烁。
- 第二阶段拆圆斑函数。单独调试 `Circle` 距离、软核 mask 和指数 glow，分别显示硬圆、柔边圆、外圈光晕三张图，观察半径、`smoothstep` 阈值和指数衰减对柔焦感的影响。
- 第三阶段降低网格痕迹。加入奇偶行半格错位，对比有无错位时的规则网格感；再故意调大 cell 尺寸和降低随机偏移，观察程序光斑何时暴露规则结构。
- 第四阶段叠多层伪视差。叠加 3 到 5 层不同速度、旋转、缩放和色彩的 layer，每层加开关，记录哪一层负责大光斑、细碎漂浮和颜色丰富度。
- 第五阶段做背景应用。把结果放进 UI 背景、标题过场和音乐可视化底层，检查文本可读性、亮度上限和颜色污染。
- 第六阶段对照真实 DOF。与真实图像 radial/bokeh blur 或 DOF blur 对照，写清“直接生成光斑背景”和“根据已有图像/深度模糊”的区别。
- 第七阶段做镜头光阑变体。把圆形光斑改成六边形、心形、条形或轻微椭圆，观察形状变化是否仍然保留柔焦背景读感；这能帮助区分 bokeh 符号和真实镜头模拟。
- 第八阶段做无闪烁稳定性测试。低帧率播放、暂停拖动时间、改变分辨率，检查随机 cell 是否稳定、亮度是否跳变、边缘是否 alias，作为 UI 背景时稳定性比视觉复杂度更重要。
- 第九阶段整理检索词。文档里同时记录原拼写 `Paralax` 与常用检索词 `Parallax`，避免前端搜索和教学书链接断开。
- 增加 bokeh-cell inspector。显示 cell 网格、奇偶行半格错位、`Rand(cell)`、圆斑半径、颜色、亮度、椭圆缩放和稳定随机状态。
- 做 circle/glow 曲线面板。分别展示硬圆、`smoothstep` 软核、指数 glow、alpha 叠加和过曝控制，解释柔焦光斑不是景深卷积。
- 建多层视差对照。逐层开关 5 个旋转/平移/速度不同的 bokeh layer，显示大光斑、细碎漂浮、颜色层和最终背景。
- 做 UI 背景可读性测试。把散景放在标题、正文、按钮和暗/亮主题后面，扫描亮度、颜色污染、动画速度和文字对比度。
- 前端展示建议：提供 bokeh-cell random viewer、circle/glow profile graph、layer-parallax toggles、aperture-shape variants、UI readability preview、Paralax/Parallax alias 和“程序散景背景非真实 DOF blur”提示。

## 其他信息

### 可复用技巧

- Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。
- 多层速度差比单层随机点更容易产生空间感。
- `Circle` 输出可直接作为 alpha/亮度曲线，适合调节柔边。
- 可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

### 局限

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 `Paralax`，检索时要注意和 `Parallax` 的拼写差异。

### 二次复查记录

这条应放在“2D 程序背景与层级视差”章节。`BokehLayer` 以 450 像素为 cell 尺寸，并对奇偶行做半格错位，减少直线网格感。每个 cell 用 `Rand(cell)` 决定颜色强度、半径和轻微椭圆缩放，再用 `Circle` 的 SDF 生成软圆核和指数 glow。

视差不是来自真实深度图，而是来自多层坐标变换。`mainImage` 连续旋转同一个坐标系，并以不同速度、偏移和颜色调用 5 次 `BokehLayer`。大圆、小圆、快层、慢层叠在一起，形成类似镜头外散景漂浮的前后关系。

教学时应明确它是“程序散景背景”，不是 DOF 后处理。优点是无需输入图像、稳定可控、适合 UI 或转场氛围；缺点是圆点只是一种图形层，不能表达真实场景遮挡、景深卷积或镜头光阑形状。

### 质量审计记录

审计结论：这篇应归入 procedural 2D bokeh layer system / cell-random glow circles / faux-parallax UI background。它不是 DOF 后处理，而是直接生成柔焦光斑背景。

教学手册中建议以 `BokehLayer` 为核心讲：450 像素 cell 提供稳定网格，奇偶行半格错位降低直线感；`Rand(cell)` 决定半径、亮度、颜色和椭圆比例；`Circle` 的 SDF 经 `smoothstep` 生成软圆核，`exp(-sdf*0.025)` 生成外圈 glow。`mainImage` 对同一坐标连续旋转，并用不同速度、偏移和颜色调用 5 层 `BokehLayer`，因此没有真实深度也能获得前后漂浮感。

质量边界：源码未见明确许可证，无外部资源。标题原拼写是 `Paralax`，知识库和前端检索应同时收录 `Parallax`。它适合 UI/过场背景，但不能表达真实景深遮挡、镜头光阑形状或已有图像的 bokeh blur。
