# Clearly a bug

```yaml
id: 33cGDj
name: Clearly a bug
author: mrange
source_url: https://www.shadertoy.com/view/33cGDj
local_folder: assets/love-top-1000/000235-33cGDj-Clearly_a_bug
render_sample: artifacts/render-samples/33cGDj-Clearly_a_bug.png
deep_status: reviewed_visual_and_code
```

## 简介

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

## 视觉理解

截图像一个暗色抽象隧道或机械眼。中心是橙红色发光漩涡，周围有紫、蓝、深黑的弯曲片状结构，光线沿着折叠表面滑动，整体有强烈的“意外生成的科幻核心”质感。

## 代码理解与教学拆解

### 当前代码阅读

源码本身把它称为 “Happy Accident”。主循环把屏幕像素转换成 3D 射线，用 `z += .6*d` 按距离推进。每一步里，`p.xy` 先用一个依赖时间和深度的 `mat2(cos(...))` 旋转，接着又使用一个作者承认来自错误矩阵计算的变换。这一处“错误”让空间折叠出更复杂的卷曲图案。

之后 `p = abs(fract(p)-.5)` 做无限重复，距离场把一个圆柱距离 `length(p.xy)-.125` 和两片近似平面/盒面组合起来。颜色来自位置、相位和空间扭曲的正弦调色，再按 `1/d` 累积近表面亮度。最后 `tanh(o/2e4)` 做 HDR 压缩，所以中心很亮但不会直接炸白。

### 教学拆解建议

- 教学书中和 Just another cube、Sunset、Accretion 一起讲短码中 HDR 累积与 tanh/sqrt 压缩。
- 可补“保留错误变换时如何判断可控性”的经验段落。
- 前端标签建议补 accidental-raymarch、folded-repeat-tunnel、cc0-template。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。

学习说明：

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

学习要点：
- 这篇的价值是“可控的意外”：错误矩阵不是随机噪声，后续重复折叠、简化距离场和 tonemap 把它整理成稳定画面。
- 像素随机初始 `z` 用于打散 banding，让短步 raymarch 的层纹不那么明显。
- 两层 `mat2(cos(...))` 让空间发生非正交卷曲，第二层是作者保留下来的 bug，也是视觉生命力来源。
- `abs(fract(p)-.5)` 提供无限重复单元，把意外矩阵限制在可读的局部结构里。
- 距离场只混合小圆柱和两片坐标轴薄片，复杂度主要来自空间变换而不是几何数量。
- `o += O.w/d*O` 按近表面距离倒数累积 HDR 亮度，`tanh(o/2e4)` 是最终可显示画面的关键。
- 源码 CC0，可作为实验模板，但要记录哪些意外变换是可控的、哪些只是失控噪声。

练习方向：
- 第一阶段从干净版本开始。只保留直 ray、`fract/abs` repeat、小圆柱距离、`1/d` glow 和 `tanh` 压缩，先建立一个可读的规则隧道。这样后面引入错误矩阵时，变化来源才清楚。
- 第二阶段加入正常空间变换。先加一层随深度变化的正交旋转，再输出局部坐标、repeat cell 和距离场，确认普通旋转如何让规则隧道产生运动和层次。
- 第三阶段加入作者保留的错误矩阵。逐步观察结构从规则到有机的变化，每一步保持同一时间、相机和曝光，记录 bug 改变的是坐标正交性、局部尺度还是重复单元形变。
- 第四阶段做矩阵替换实验。把错误矩阵替换成正交旋转、剪切、非均匀缩放、轻微随机矩阵和完全随机矩阵，记录哪些还能保持可读隧道，哪些变成失控噪声。这个练习用于建立“可控意外”的判断标准。
- 第五阶段拆短码稳定条件。分别关闭像素 jitter、HDR 距离倒数累积、正弦调色和 `tanh` tonemap，观察 banding、过曝、中心亮度失控和结构丢失。短码 glowing tunnel 依赖动态范围压缩才能可读。
- 第六阶段做亮度调试。显示原始累积亮度、压缩前后颜色和最大值热力图，理解 `o += O.w/d*O` 如何把近表面采样推成 HDR 发光结构。
- 第七阶段整理“Happy Accident 复查表”。检查空间是否可控、亮度是否可压缩、构图是否稳定、参数是否可复现、是否能被解释成视觉主题，并用这张表评价其他意外 shader。
- 第八阶段写 CC0 最小模板。保留 repeat、非正交扰动、glow 和 tonemap 四个模块，重写成自己的实验骨架；复用时写清哪些来自概念学习，哪些是自己实现。

- 增加 happy-accident 变换对照。并排显示无变换、正常正交旋转、作者保留的错误矩阵、剪切/非均匀缩放替代版本，帮助判断哪些“错误”还能保持可读空间。
- 做重复单元距离场 viewer。显示 `fract/abs` 后的 cell coordinate、小圆柱距离、坐标轴薄片距离、`min` 合成结果和局部接缝，让短码几何从发光隧道中剥离出来。
- 建 HDR 累积曲线。沿单 ray 记录 step index、distance、`1/d` contribution、raw accumulated color、screen-center falloff、`tanh` 后颜色，解释中心亮核不是一次命中，而是近表面亮度堆积。
- 做稳定性开关。分别关闭像素 jitter、错误矩阵、距离倒数 glow、正弦调色和 tonemap，观察 banding、过曝、结构失控和色彩丢失，形成“可控意外”检查表。
- 前端展示建议：提供 matrix-sandbox、repeat-cell SDF viewer、single-ray HDR accumulator、tonemap before/after、accident-control checklist 和 CC0 template badge。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“可控意外与短码发光隧道”的案例样本。学习者应把它当作空间变换实验，而不是明确物体建模；重点是理解 bug 矩阵如何被 repeat、glow 和 tonemap 整理成稳定画面。
- 前端分层建议：拆成 pixel jitter、正常旋转、错误矩阵、fract/abs repeat cell、极简距离场、HDR 亮度累积、tanh 压缩。核心标签应是 accidental-raymarch、folded-repeat-tunnel、CC0 template。
- 关键运行展示：提供无变换、正交旋转、作者错误矩阵、剪切/非均匀缩放替代的对照；再显示 raw HDR 与 tanh 后画面，说明亮核不是一次命中，而是近表面贡献累积。
- 参数实验建议：调矩阵相位、repeat 尺度、圆柱半径、薄片距离、march 步数、`1/d` 贡献强度和 tonemap 除数。记录哪些设置仍保持隧道读感，哪些变成过曝或杂乱噪声。
- 前端展示建议：给它加 happy-accident checklist：空间可控、构图稳定、亮度可压缩、参数可复现、视觉主题可解释。源码入口优先跳到两层 `mat2(cos(...))`、`fract/abs` 和 `tanh` 段。

## 其他信息

### 可复用技巧

- 有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。
- `fract` 重复加 `abs` 折叠是短代码生成无限结构的高效组合。
- 亮度按距离倒数累积，再用 `tanh` 压缩，适合做发光体和体积感隧道。
- 在射线初值加入小随机量可以减轻 banding。

### 局限

- 源码标注 CC0。
- 作者注释是教学式说明，但效果本身缺少明确具象语义。
- 适合归入 accidental abstract raymarch / glowing tunnel，而不是具体物体建模。

### 二次复查记录

Clearly a bug 是“短码 raymarch 中错误矩阵变换产生抽象结构”的有趣样本。作者明确称它是 Happy Accident，教学价值在于说明：程序 shader 的可探索性不只来自严格建模，也来自保留某些意外空间变换，再把它们稳定整理成可控画面。它适合放在 accidental abstract raymarch / compact tunnel。

主循环 77 步，`z` 初值带 `fract(dot(C,sin(C)))-.5` 的像素随机，减轻 banding。每步 `p = vec4(z*normalize(vec3(C-.5*r,r.y)), .1*iTime)` 建立射线位置，再 `p.z += iTime` 让相机穿行。第一层 `p.xy *= mat2(cos(2.+O.z+vec4(0,11,33,0)))` 类似随深度旋转，第二层 `p.xy *= mat2(cos(O+vec4(0,11,33,0)))` 是作者保留的错误矩阵，它让空间产生非正交、非稳定的折叠扭曲。

几何非常少：`p = abs(fract(p)-.5)` 做无限重复折叠，距离 `d = abs(min(length(p.xy)-.125, min(p.x,p.y)+1e-3))+1e-3` 混合一个小圆柱和两片靠近坐标轴的平面/薄片。颜色 `O = (1+sin(.5*O.z+length(p-O)+vec4(...)))/(.5+2*dot(O.xy,O.xy))` 用原位置、扭曲后位置差和屏幕中心衰减调色；`o += O.w/d*O` 按距离倒数累积亮度。

最后 `tanh(o/2e4)` 把极高动态范围压回屏幕。复用时，最有价值的不是具体距离场，而是“重复折叠 + 非正交矩阵扰动 + 距离倒数 glow + tanh tonemap”的组合。源码 CC0，适合拆成实验模板。

### 质量审计记录

审计结论：这篇应归入 accidental abstract raymarch / folded repeat tunnel / CC0 compact template。它的学习价值不是“复刻一个明确物体”，而是观察一次错误矩阵如何被保留下来，并通过重复折叠、近表面发光和 tonemap 变成稳定画面。

教学手册中建议把它放在短码空间变换章节：`fract` 与 `abs` 提供无限重复单元，两个 `mat2(cos(...))` 让局部空间变成非正交卷曲，`min(length(p.xy)-.125,min(p.x,p.y)+1e-3)` 只保留圆柱和薄片两种极简距离，`o += O.w/d*O` 再把靠近表面的采样累计成 glowing tunnel。最后 `tanh(o/2e4)` 是读这类高动态短码时必须注意的压缩出口。

质量边界：源码明确 CC0，可作为实验模板使用。教学上需要强调“可控的意外”要靠后续构图、调色和压缩整理；单纯随机改矩阵并不等于能稳定产出可读画面。
