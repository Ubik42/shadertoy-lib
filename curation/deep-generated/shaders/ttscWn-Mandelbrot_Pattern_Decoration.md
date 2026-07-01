# Mandelbrot Pattern Decoration

```yaml
id: ttscWn
name: Mandelbrot Pattern Decoration
author: Shane
source_url: https://www.shadertoy.com/view/ttscWn
local_folder: assets/love-top-1000/000334-ttscWn-Mandelbrot_Pattern_Decoration
render_sample: artifacts/render-samples/ttscWn-Mandelbrot_Pattern_Decoration.png
deep_status: reviewed_visual_and_code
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

