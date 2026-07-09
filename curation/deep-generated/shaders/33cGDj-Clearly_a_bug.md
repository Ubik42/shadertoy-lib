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

## 视觉判断

截图像一个暗色抽象隧道或机械眼。中心是橙红色发光漩涡，周围有紫、蓝、深黑的弯曲片状结构，光线沿着折叠表面滑动，整体有强烈的“意外生成的科幻核心”质感。

## 代码理解

源码本身把它称为 “Happy Accident”。主循环把屏幕像素转换成 3D 射线，用 `z += .6*d` 按距离推进。每一步里，`p.xy` 先用一个依赖时间和深度的 `mat2(cos(...))` 旋转，接着又使用一个作者承认来自错误矩阵计算的变换。这一处“错误”让空间折叠出更复杂的卷曲图案。

之后 `p = abs(fract(p)-.5)` 做无限重复，距离场把一个圆柱距离 `length(p.xy)-.125` 和两片近似平面/盒面组合起来。颜色来自位置、相位和空间扭曲的正弦调色，再按 `1/d` 累积近表面亮度。最后 `tanh(o/2e4)` 做 HDR 压缩，所以中心很亮但不会直接炸白。

## 重写简介

一个由 raymarch 中的矩阵错误演化出来的抽象发光隧道。它把重复空间、圆柱/平面距离场、两层旋转折叠和正弦调色叠加起来，再用亮度累积与 tanh 压缩形成暗色外壳包围橙红核心的画面。

## 可复用技巧

- 有意保留“错误”的空间变换，可能得到比规则构型更有生命力的抽象形态。
- `fract` 重复加 `abs` 折叠是短代码生成无限结构的高效组合。
- 亮度按距离倒数累积，再用 `tanh` 压缩，适合做发光体和体积感隧道。
- 在射线初值加入小随机量可以减轻 banding。

## 局限

- 源码标注 CC0。
- 作者注释是教学式说明，但效果本身缺少明确具象语义。
- 适合归入 accidental abstract raymarch / glowing tunnel，而不是具体物体建模。

## 二次复查记录

Clearly a bug 是“短码 raymarch 中错误矩阵变换产生抽象结构”的有趣样本。作者明确称它是 Happy Accident，教学价值在于说明：程序 shader 的可探索性不只来自严格建模，也来自保留某些意外空间变换，再把它们稳定整理成可控画面。它适合放在 accidental abstract raymarch / compact tunnel。

主循环 77 步，`z` 初值带 `fract(dot(C,sin(C)))-.5` 的像素随机，减轻 banding。每步 `p = vec4(z*normalize(vec3(C-.5*r,r.y)), .1*iTime)` 建立射线位置，再 `p.z += iTime` 让相机穿行。第一层 `p.xy *= mat2(cos(2.+O.z+vec4(0,11,33,0)))` 类似随深度旋转，第二层 `p.xy *= mat2(cos(O+vec4(0,11,33,0)))` 是作者保留的错误矩阵，它让空间产生非正交、非稳定的折叠扭曲。

几何非常少：`p = abs(fract(p)-.5)` 做无限重复折叠，距离 `d = abs(min(length(p.xy)-.125, min(p.x,p.y)+1e-3))+1e-3` 混合一个小圆柱和两片靠近坐标轴的平面/薄片。颜色 `O = (1+sin(.5*O.z+length(p-O)+vec4(...)))/(.5+2*dot(O.xy,O.xy))` 用原位置、扭曲后位置差和屏幕中心衰减调色；`o += O.w/d*O` 按距离倒数累积亮度。

最后 `tanh(o/2e4)` 把极高动态范围压回屏幕。复用时，最有价值的不是具体距离场，而是“重复折叠 + 非正交矩阵扰动 + 距离倒数 glow + tanh tonemap”的组合。源码 CC0，适合拆成实验模板。

## 后续复查重点

- 教学书中和 Just another cube、Sunset、Accretion 一起讲短码中 HDR 累积与 tanh/sqrt 压缩。
- 可补“保留错误变换时如何判断可控性”的经验段落。
- 前端标签建议补 accidental-raymarch、folded-repeat-tunnel、cc0-template。
## 质量审计记录

审计结论：这篇应归入 accidental abstract raymarch / folded repeat tunnel / CC0 compact template。它的学习价值不是“复刻一个明确物体”，而是观察一次错误矩阵如何被保留下来，并通过重复折叠、近表面发光和 tonemap 变成稳定画面。

教学手册中建议把它放在短码空间变换章节：`fract` 与 `abs` 提供无限重复单元，两个 `mat2(cos(...))` 让局部空间变成非正交卷曲，`min(length(p.xy)-.125,min(p.x,p.y)+1e-3)` 只保留圆柱和薄片两种极简距离，`o += O.w/d*O` 再把靠近表面的采样累计成 glowing tunnel。最后 `tanh(o/2e4)` 是读这类高动态短码时必须注意的压缩出口。

质量边界：源码明确 CC0，可作为实验模板使用。教学上需要强调“可控的意外”要靠后续构图、调色和压缩整理；单纯随机改矩阵并不等于能稳定产出可读画面。
