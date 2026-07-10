# Shiny Circle

```yaml
id: ltBXRc
name: Shiny Circle
author: phil
source_url: https://www.shadertoy.com/view/ltBXRc
local_folder: assets/love-top-1000/000193-ltBXRc-Shiny_Circle
render_sample: artifacts/render-samples/ltBXRc-Shiny_Circle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的蓝紫色发光圆环。圆边不是硬边，而是由多层渐变、扰动和 glow 叠加出来的呼吸感边缘，局部有青色和紫色的色相偏移。

主体很适合归入 2D SDF/glow 小品：它不追求几何复杂度，而是把一个圆形轮廓做成有生命感的能量环。

## 代码理解

单 Image pass，没有外部资源。代码里 `paintCircle` 负责根据半径距离生成圆形边缘强度，`variation` 提供随时间变化的扰动，`rotate2d` 用来给采样坐标做旋转。`mainImage` 把归一化屏幕坐标送入这些函数，再把结果映射到蓝紫色 glow。

这里的关键不是 lighting，而是距离函数到颜色的映射：先得到“离圆边多近”的标量，再用非线性增强、渐变色和时间扰动把这个标量做亮。

## 重写简介

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

## 可复用技巧

- 用 `abs(length(uv)-r)` 表达圆环，比直接画圆更容易加 glow。
- 先做单通道强度，再统一调色，便于快速替换视觉风格。
- 小幅坐标旋转和时间扰动足以避免静态 UI 图标感。
- 适合作为 HUD、传送门、音频响应圆环等效果的最小模板。

## 局限

- 结构只有一个圆，耐看度主要依赖调色和动画。
- 没有抗锯齿策略时，高分辨率缩放外的边缘品质可能不稳定。
- 缺少外部输入，若要做交互需要把半径、扰动或色相绑定到鼠标/音频。

## 二次复查记录

这条应放在“2D 距离场小品 / UI 能量环”章节。`paintCircle` 的结构很干净：先求片元到圆心的长度，再用两个 `smoothstep` 相减得到一圈带宽度的环形 mask。所有视觉变化都围绕这个单通道 mask 展开，因此它适合讲“先做形状强度，再做颜色和动画”的基本方法。

`variation` 不是噪声函数，而是用归一化方向与固定方向的点积生成轻微正弦偏移。它分别沿两个轴给圆半径加减很小的扰动，让圆边缘有呼吸感，但不会破坏主体结构。`rotate2d(iTime) * uv` 只影响后续渐变颜色，不等于圆本身在旋转，这一点适合拿来说明形状空间和着色空间可以分开控制。

教学时不宜把它夸成复杂 glow 系统。它真正的亮点是少量代码把“圆环、边缘宽度、动态扰动、旋转渐变、白色高亮线”组合成完整小效果。对于初学者，它比复杂传送门 shader 更容易看清 SDF 到 UI 特效的路径。

## 教学拆解建议

- 标签建议：2D SDF、环形 mask、smoothstep 带宽、动态边缘扰动、渐变着色、HUD 特效。
- 可补充对 `smoothstep(a,b,x)-smoothstep(b,c,x)` 的图解，说明圆环厚度如何形成。
- 若用于练习，可要求读者添加鼠标控制半径、音频控制宽度或调色板切换。

## 学习地图定位

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：火焰、极光、闪电、等离子与能量线、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。

学习说明：

一个低复杂度的 2D 发光圆环。它以圆形距离场作为结构，用时间变化的旋转和扰动打破完美圆形，再通过蓝紫渐变和 glow 强化边缘，得到会呼吸的能量圈。

学习要点：
- 这篇是 2D SDF/UI glow 入门：先得到“离圆环边缘多近”的单通道强度，再做颜色、扰动和高亮。
- `paintCircle` 用两个 `smoothstep` 相减形成有宽度的 ring mask，比硬圆边更适合 glow。
- `variation` 用方向点积和时间正弦轻微扰动半径，让圆环呼吸但不破坏主体结构。
- 形状空间和着色空间是分开的：圆环本体不一定旋转，`rotate2d(iTime)*uv` 主要服务渐变配色。
- 它不是完整 bloom 系统，而是“mask -> gradient -> glow line”的最小能量环模板。

练习方向：
- 第一阶段写圆环距离。实现 `abs(length(uv)-r)`，用两个 `smoothstep` 相减控制内外边缘宽度；分别输出距离场、ring mask、窄高亮线。
- 第二阶段先 mask 后调色。输出单通道 ring strength，再映射到蓝紫、橙红、单色 HUD 三种调色，练习形状和风格分离。
- 第三阶段加入半径扰动。比较无扰动、轻微方向点积扰动、过强正弦扰动三版，观察何时有呼吸感、何时主体轮廓被破坏。
- 第四阶段加入交互参数。给半径、边缘宽度、扰动强度或颜色相位接入鼠标/音频变量；音频不可用时用时间或手动滑块替代。
- 第五阶段做用途变体。把同一圆环参数化为 HUD 选中圈、传送门、技能蓄力反馈和音乐脉冲环，记录每种用途需要调哪些参数。
- 第六阶段补画质处理。加入 `fwidth` 抗锯齿和简单后期 bloom，对比原始 mask glow、非线性亮度 glow 和真正后期 bloom 的差异。
- 第七阶段写类型边界。它是 2D SDF/UI 能量环入门模板，不是完整 glow/bloom 系统或高阶能量门户案例。
- 第八阶段做响应曲线。把时间/鼠标/音频值先通过 linear、smoothstep、spring 三种曲线再驱动半径，比较 UI 反馈的手感差异。
- 第九阶段整理可复用参数表。保留 radius、width、edgeSoftness、disturbance、palette、glowGain、aaWidth 七个核心参数，作为后续 UI 特效模板入口。

## 学习拆解与前端展示补充

- 这篇适合作为 2D SDF/UI glow 的第一课。前端应把圆环距离、ring mask、颜色渐变、扰动和高亮线分层，而不是只显示最终蓝紫圆环。
- `paintCircle` 的两个 `smoothstep` 相减需要图解。建议展示距离曲线、内外边缘阈值、带宽和最终 alpha，让初学者理解圆环不是画圆填色，而是从距离到边缘强度的映射。
- 形状空间和着色空间要分开讲：圆环主体来自 `length(uv)`，渐变旋转来自后续 `rotate2d(iTime)*uv`。前端可以让用户分别开关形状扰动和颜色旋转，避免把两者混在一起。
- 它适合做参数化 UI 小组件：radius、width、edgeSoftness、disturbance、palette、glowGain、aaWidth。前端可提供 HUD 选中圈、传送门、蓄力环、音乐脉冲环几个 preset。
- 前端展示建议：做成“2D 发光圆环入门实验台”，包含距离场/mask/gradient/glow 分层、smoothstep 曲线、扰动强度、调色板、交互输入绑定和抗锯齿/bloom 改进槽位。

## 质量审计记录

审计结论：这篇应归入 beginner 2D SDF glow ring / smoothstep band mask / HUD-energy-circle exercise。它的价值在清晰展示“形状强度先行、调色和动画后置”的小型特效流程。

教学手册中建议保留 `paintCircle` 的简洁结构：先算 `len = length(center-uv)`，用两个 `smoothstep` 相减得到圆环带宽；`variation` 通过方向点积和时间正弦给半径做极小扰动，使圆边缘呼吸但不失控；主函数先画一层宽环，再用 `rotate2d(iTime)*uv` 生成蓝紫渐变，最后叠一层窄白环作为高亮线。整个效果不依赖贴图，适合初学者改半径、宽度、色相和音频响应。

质量边界：源码未见明确许可证。它不是完整 glow/bloom 系统，环形边缘也没有显式基于像素宽度的抗锯齿；学习书中应把它作为 2D SDF/UI 特效入门练习，而不是高阶能量门户案例。
