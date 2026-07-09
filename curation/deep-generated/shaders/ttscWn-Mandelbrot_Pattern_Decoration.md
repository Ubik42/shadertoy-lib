# Mandelbrot Pattern Decoration

```yaml
id: ttscWn
name: Mandelbrot Pattern Decoration
author: Shane
source_url: https://www.shadertoy.com/view/ttscWn
local_folder: assets/love-top-1000/000334-ttscWn-Mandelbrot_Pattern_Decoration
render_sample: artifacts/render-samples/ttscWn-Mandelbrot_Pattern_Decoration.png
deep_status: reviewed_visual_and_code_mandelbrot_derivative_pattern_uv_quality
```

## 视觉判断

截图是装饰化 Mandelbrot 图案：深色背景里有红、青、灰白、奶黄色的层状曲线，每层边缘布满圆点和网格小孔，像蕾丝、珠饰或民族纹样。它不是在展示朴素 Mandelbrot 集，而是把分形迭代后的坐标当成装饰纹理空间。

## 代码理解

单 Image pass。主循环把屏幕点映射到复平面，做标准 `z = z*z + c` Mandelbrot 迭代，同时维护导数 `dz = 2*z*dz + 1`。当 `dot(z,z)` 超出阈值时记录 bailout iteration，用迭代层数、导数长度和距离估计计算边缘羽化、层深和明暗。

装饰图案来自迭代后的 `z` 坐标：代码把它缩放、旋转、取 `mod` 重复，再用圆形距离和方格边界生成点阵/网格 pattern。相邻 bailout 层用奇偶方向切换颜色和图案正反，最后叠加假反射高光、深色边缘、雾化和暗角，让分形层看起来像有厚度的饰面。

## 重写简介

一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 `z` 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。

## 可复用技巧

- Mandelbrot/Julia 不只能按迭代次数上色，也可以把最终 `z` 当作 pattern UV。
- 同步计算导数可以提供距离估计，让边界羽化和图案抗锯齿更稳定。
- bailout 层的奇偶切换可用于交替图案方向、颜色和明暗。
- “分形结构 + 重复圆点/格线”是生成复杂装饰纹样的高性价比组合。

## 局限

- 画面依赖固定 zoom/中心点和时间旋转，不是通用 Mandelbrot 浏览器。
- 装饰光泽是美术假象，不是物理材质。
- 如果用于训练 AI 技能，应归入“分形装饰/复平面迭代/图案映射”，而不是普通距离场场景。

## 二次复查记录

这篇适合放在“分形坐标作为装饰纹理空间”的章节。它不是把 Mandelbrot 集按迭代次数简单上色，而是把逃逸时的复数坐标 `z` 当作一个可重复、可旋转、可镜像的 pattern UV。这样分形边界提供宏观层次，圆点/格线图案提供微观装饰，最终像蕾丝或金属镶嵌。

主迭代是标准 `z=z*z+c`，但同步维护导数 `dz=2*z*dz+1`。逃逸后，`length(dz)` 用于距离估计和抗锯齿宽度：边界越复杂，图案线宽和羽化越需要参考导数，否则装饰小孔会在细节处闪烁。`ik` 记录 bailout layer，奇偶层会切换方向、颜色和明暗。

装饰部分把逃逸后的 `z` 经过缩放、旋转和 `mod`，再用 `length(tuv)` 画圆点，用 `abs(max(tuv.x,tuv.y)-...)` 画格线。后面还做了一套偏移后的 fake reflection pattern，用来模拟饰面高光。分形本身决定大轮廓，pattern UV 决定局部纹样，这是它和普通 fractal coloring 的核心差异。

手册中可把它作为“迭代系统不只输出颜色，也可以输出坐标场”的例子。复用时可以把 Mandelbrot 换成 Julia、Kleinian 或其他逃逸系统，只要保留最终轨道点/导数，就能在分形层上贴装饰语法。

## 质量审计记录

这篇应归入“逃逸分形坐标场 / 装饰纹样生成”，不是普通 Mandelbrot 浏览器。它的核心做法是用 Mandelbrot 逃逸时的 `z` 坐标继续生成圆点、格线、假反射和层次装饰，让分形轨道同时承担宏观轮廓和局部 UV 的角色。

源码中标准迭代 `z = z*z + c` 与导数 `dz = 2*z*dz + 1` 同步推进。逃逸后，`ik` 记录 bailout 层，`length(dz)` 参与距离估计和边缘羽化。随后代码对 `z` 做缩放、旋转、取模重复，用圆形距离和格线距离生成蕾丝状 pattern，并根据层奇偶改变方向、颜色和明暗。

教学上应强调“分形系统不只输出一个迭代次数颜色”。最终轨道点、导数、逃逸层和距离估计都可以成为图案语言的输入。这个观点可迁移到 Julia 集、Mandelbox、Kleinian 等迭代系统。

源码未发现标准许可声明。进入知识库时适合讲结构和公式关系，直接复用原代码需要谨慎。
