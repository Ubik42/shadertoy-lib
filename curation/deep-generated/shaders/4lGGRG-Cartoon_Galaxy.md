# Cartoon Galaxy

```yaml
id: 4lGGRG
name: Cartoon Galaxy
author: iapafoto
source_url: https://www.shadertoy.com/view/4lGGRG
local_folder: assets/love-top-1000/000164-4lGGRG-Cartoon_Galaxy
render_sample: artifacts/render-samples/4lGGRG-Cartoon_Galaxy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的卡通星系盘，中央黄色星核明亮，外侧蓝灰旋臂呈烟雾状。右上角可见四个 slider 控件，说明原作允许交互调整旋臂厚度、噪声比例、噪声量和视角旋转。

## 代码理解

两 pass。Buffer A 只做 slider 管理：`sliderVal` 默认存四个参数，`SLIDER_init` 从 self-feedback 的 `(0,0)` 像素恢复旧值，并在鼠标落入右上控件区域时更新对应 slider。`SLIDER_drawAll` 负责绘制四条竖向 slider，并把 slider 值写回首像素。

Image pass 读取 Buffer A 到 `sliderVal`，如果当前像素在 slider 区域则叠加 UI。星系主体基于 Duke 的 Dusty nebula 思路。`spiralArm` 在 xz 平面计算角度、半径、对数半径，用 `fract(.5*(a-lr*loop)/pi)` 形成螺旋臂距离，再用 `fbmdust` 从噪声纹理中扰动径向 blur。`dfGalaxy` 取两组互相旋转的 spiral arm 的最小距离。

主函数构造相机，先求 ray 与球体和薄盒的交区，只在星系体积内 march。循环最多 100 步，`map` 返回距离和 id；距离小于阈值时根据 `h-d` 计算局部密度，`computeColor` 按密度、半径和 id 给星核、边缘和尘埃上色，并用 alpha 累积。中心点光按距离平方衰减叠加，最后加背景 vignette 和 slider overlay。

## 重写简介

一个可调参数的体积卡通星系。它用 slider buffer 存交互参数，用螺旋臂距离场和噪声 dust 做体积 raymarch，生成可旋转、可调厚度和模糊风格的星系盘。

## 可复用技巧

- 简单 UI 状态可以存在 feedback buffer 的首像素，Image pass 再读取控制渲染参数。
- 螺旋星系适合用角度减对数半径的周期函数生成旋臂距离。
- 先求 ray 与包围球/薄盒交区，再在体积内 march，能减少空域采样。

## 局限

- slider 交互在本地截图中只显示默认值，没有系统验证鼠标拖动。
- 体积密度是视觉模型，不模拟真实星系动力学或物理散射。

## 二次复查记录

这条应放进“交互式体积场：参数 buffer、螺旋臂距离与 alpha 累积”章节。Buffer A 是完整教学点：`sliderVal` 默认存四个参数，`SLIDER_init` 从反馈首像素恢复状态，鼠标拖动时更新对应分量，Image pass 再从 `iChannel2` 读取这些参数控制星系厚度、噪声比例、噪声量和视角旋转。

星系主体由距离场和体积累积组成。`spiralArm` 用角度、半径和对数半径构造螺旋臂距离，`fbmdust` 给径向 blur 增加尘埃扰动，`dfGalaxy` 合并两组旋转的 spiral arm。`map` 用 slider 参数调节这些项，`computeColor` 再按密度、半径和 id 区分星核、旋臂和尘埃颜色。

渲染上它先求射线与包围球、薄盒的有效区间，只在星系体积内 march；命中密度后按 alpha 累积，并叠加中心点光。手册中应把它作为“可调体积效果”的案例：重点不是天体物理，而是怎样把 UI 状态、距离场、噪声尘埃和体积合成接起来。

## 后续复查重点

- 标签建议：feedback slider、interactive shader、spiral galaxy、volume march、dust noise、alpha compositing。
- 手册中建议画出 Buffer A 状态回读与 Image pass 参数消费关系。
- 前端可标注“交互依赖 Buffer A feedback”，便于排查本地预览能力。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的交互式体积星系案例。它的教学价值一半在 slider feedback buffer，一半在螺旋臂距离场与 alpha 累积体积渲染。

教学拆解应先讲 Buffer A：四个 slider 值写在反馈纹理首像素，并通过鼠标区域更新；Image pass 从 `iChannel2` 读回参数。星系本体再讲 `spiralArm` 的角度/对数半径周期公式、`fbmdust` 的尘埃扰动、`dfGalaxy` 两组旋臂合成，以及只在包围球/薄盒交区内 march 的优化。

质量边界：slider 交互依赖 feedback 能力；体积密度是美术模型，不是天体物理。前端预览如果不能拖动 slider，也仍应显示四个参数默认值和 UI 状态来源。
