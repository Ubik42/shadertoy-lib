# glyphspinner

```yaml
id: XsVcDy
name: glyphspinner
author: mattz
source_url: https://www.shadertoy.com/view/XsVcDy
local_folder: assets/love-top-1000/000224-XsVcDy-glyphspinner
render_sample: artifacts/render-samples/XsVcDy-glyphspinner.png
deep_status: reviewed_visual_and_code
```

## 简介

一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。

## 视觉理解

截图中央是一个巨大的紫色字母 D，边缘有橙黄和粉色轮廓，背景是青绿色的几何符号纹样。整体像 90 年代配色的转动字体/符号玩具。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 把字体纹理当作距离场来做 3D 化。`font_from_screen` 把局部屏幕坐标映射到 16x16 glyph atlas，`sample_dist_gaussian` 从纹理中采样近似字体距离。`approx_font_dist` 用 glyph atlas 和一个矩形外框估计字符距离，`map` 会在当前字母和相邻字母之间根据时间插值，形成从 A 到 Z 的旋转/切换。

`castRay` 是 IQ 风格的距离 marcher，用 `map(ro+rd*t)` 追踪字形表面。`shade` 对命中处上色，`scribble` 则生成背景手绘符号/涂鸦纹理。鼠标可沿字母表 zig-zag，左下点击回到自动动画。

### 教学拆解建议

- 教学书中和 text/glyph atlas、SDF font、distance-field typography 放在同一小节。
- 可补“两个正交 2D 字形距离场求交得到 3D 字母”的示意。
- 前端标签建议补 glyph-distance-field、typography-raymarch、atlas-texture-input、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。

学习说明：

一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。

学习要点：
- 这篇是 glyph atlas distance field 进入 raymarch 的案例，不是普通 2D 文本贴图。
- `font_from_screen` 把局部坐标映射到 16x16 glyph atlas，`sample_dist_gaussian` 从 alpha/w 通道近似采样字形距离。
- `approx_font_dist` 用矩形外框和 glyph 距离合成单个字符距离，边缘质量受 atlas 分辨率和采样核限制。
- `map` 把 `pos.xy` 与 `pos.zy` 两个正交平面的字形距离取 `max`，相当于两个 2D 字形距离场相交成 3D 厚字母。
- 当前/下一/再下一字母距离场随时间插值，背景 `scribble` 复用符号语言，鼠标路径可映射字母索引。

练习方向：
- 第一阶段准备 glyph atlas。先在 2D 屏幕上采样单个字符的近似距离，输出 atlas cell、局部 UV、alpha/w 通道和采样后的距离值。
- 第二阶段写 `approx_font_dist`。把字符距离和矩形外框结合成稳定局部 glyph SDF，分别测试字母、数字、空白字符和边界外区域。
- 第三阶段排查 atlas 质量。放大显示低分辨率边缘、采样核、alpha/w 差异和 atlas cell 边界，确认字体资源本身足够稳定。
- 第四阶段构造 3D 字母。将同一字符距离分别放到 `xy` 与 `zy` 平面，取 `max` 得到正交相交的厚字母，单独显示两个平面距离和交集距离。
- 第五阶段实现字形 morph。在相邻两个字符距离之间插值，观察断裂、过渡穿插和边缘平滑问题，再加入当前/下一/再下一字母的过渡阶段。
- 第六阶段加入旋转和材质。让 3D 字母旋转，测试轮廓色、高饱和边缘、背面遮挡和法线稳定性，避免 atlas 噪声在斜角被放大。
- 第七阶段复用背景符号。用 glyph atlas 生成背景 scribble，让主体字体和背景语言一致，同时保留主体/背景亮度层级。
- 第八阶段写资源边界。记录 CC BY-NC-SA 与 atlas 纹理依赖，说明近似 atlas distance 不等于高质量 SDF font，极端角度受纹理质量限制。
- 增加 atlas/glyph inspector。选择任意 ASCII 后显示 atlas cell、局部 UV、采样距离、alpha/w 通道和 gaussian kernel footprint，定位字形边缘为什么会抖动。
- 做正交平面相交调试。分别显示 `pos.xy` glyph distance、`pos.zy` glyph distance 和 `max(da, db)` 形成的体积，解释二维字形如何被抬成可旋转的三维厚字母。
- 建 morph 时间线。截取当前、下一、再下一 glyph 的 phase 样本，观察插值时的断裂、重叠和边缘收缩，区分“字形变形”和“字母切换”。
- 补鼠标 zig-zag 索引图。把屏幕路径映射到 glyph index，比较自动播放和手动模式，让交互逻辑和字形序列在前端可追踪。
- 前端展示建议：提供 atlas panel、glyph distance slices、3D raymarch、morph timeline 和 CC BY-NC-SA 资源提示，突出它是 texture-dependent typography shader。

## 其他信息

### 可复用技巧

- 字体 atlas 可转成近似距离场，直接参与 raymarch。
- 在相邻字母距离场之间插值，可以做连续字形变形。
- 背景符号可复用同一 glyph atlas，保持视觉语言一致。
- 鼠标路径映射字母索引，适合做可玩 typography toy。

### 局限

- 源码中未看到明确许可声明。
- 依赖外部字体/符号纹理，字体来源也需要追踪。
- 近似字体距离不等于高质量 SDF 字体，边缘在极端视角下可能不稳定。

### 二次复查记录

glyphspinner 是“glyph atlas 距离采样做可 raymarch 字体玩具”的案例。它不是简单把字体贴到屏幕上，而是把 atlas alpha/距离信息变成三维距离场，在两个正交平面上取字母距离并求交，形成可旋转的厚字母。教学时应放在 typography shader / glyph distance field，而不是普通 2D text effect。

源码标注 CC BY-NC-SA 3.0。`iChannel0` 是 1024x1024、16x16 glyph atlas，`sample_dist_gaussian` 对 alpha/w 通道做 3x3 高斯采样，并减去 `TEX_BIAS=127/255` 得到近似距离。`approx_font_dist` 先用一个矩形外框限制字形区域，再从 atlas 中取指定 ASCII 字符，`max(d,fd)` 把 glyph 距离和外框合成。

`map(vec3 pos)` 选择当前字母 `ca`、下一个 `cb`、再下一个 `cc`。`da` 来自 `pos.xy` 平面的当前/过渡字母，`db` 来自 `pos.zy` 平面的下一个字母，返回 `max(da,db)`。这相当于把两个二维字形距离场正交相交，做出一种 3D 字母截面。`ft>0.9/0.95` 时会用 `min(da,dc)` 平滑加入再切到下一字母，避免硬跳。

交互上，自动时间 `t=0.45*max(0,iTime-2)` 让字母持续旋转，鼠标可以沿屏幕上的 zig-zag 字母路径选择索引。`shade` 用 `d.y/d.z` 的比较决定两种主色，并在 `abs(d.y-d.z)` 边界混入 outline。背景 `scribble` 使用噪声纹理生成方形、线、圆、三角符号，让字体和背景保持同一“符号玩具”语言。边缘抗锯齿不完美，作者也在注释中说明把背景保持粗糙来统一风格。

### 质量审计记录

审计结论：这篇应归入 glyph atlas distance field / typography raymarch toy / texture-dependent UI shader。它不是普通 2D 文本贴图，而是把 glyph atlas 采样成近似距离场，再把两个正交字形距离相交成可旋转的 3D 字母。

教学手册中建议重点讲 atlas 到距离场：`font_from_screen` 将局部坐标映射到 16x16 glyph atlas；`sample_dist_gaussian` 做小核采样得到近似字形距离；`approx_font_dist` 结合矩形外框和 glyph 距离；`map` 在当前/下一字母之间随时间插值，并把 `pos.xy` 与 `pos.zy` 两个平面的字形距离取 `max`，形成厚字母截面。背景 `scribble` 复用符号语言，鼠标则映射到字母索引路径。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。它依赖 1024x1024 glyph atlas 的 alpha/w 通道，近似 atlas 距离不等于高质量 SDF font，极端角度和边缘抗锯齿会受纹理质量限制。
