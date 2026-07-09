# Cyber Fuji 2020

```yaml
id: Wt33Wf
name: Cyber Fuji 2020
author: kaiware007
source_url: https://www.shadertoy.com/view/Wt33Wf
local_folder: assets/love-top-1000/000460-Wt33Wf-Cyber_Fuji_2020
render_sample: artifacts/render-samples/Wt33Wf-Cyber_Fuji_2020.png
deep_status: reviewed_visual_and_code_cc_by_2d_sdf_synthwave_poster_quality
```

## 视觉判断

截图是非常明确的 synthwave/80s 复古海报：前景粉色透视网格，左侧条纹落日，右侧富士山和雪顶，中景是蓝白霓虹云线。画面平面化、干净、图标感强。

它不是复杂 3D 场景，而是用 SDF 和屏幕空间变换搭出的动态图形设计。

## 代码理解

单 Image pass。下半屏先把 `uv.y` 反比变换成透视网格坐标，`grid` 函数画出向地平线收敛的粉色网格和雾。上半屏分别用 `sun` 画横向切条太阳，用 `sdTrapezoid`/`sdLine`/`sdBox`/`opSmoothUnion` 组合富士山轮廓、雪顶和云线。

变量 `battery` 在代码里固定为 1.0，但注释显示原本可用鼠标控制构图强度。整体调色靠大面积黑蓝底、粉紫网格和白色雪顶形成复古电子感。

## 重写简介

一个 2D SDF 复古富士山海报。它用透视变换生成霓虹网格，用条纹圆盘画落日，用梯形、线段、盒子和平滑并集画富士山、雪顶和云线，最终组成一张干净的 synthwave 风格动态图形。

## 可复用技巧

- 复古网格可以用屏幕坐标反比变换模拟透视，不必建 3D 地面。
- 海报式场景适合用多个简单 SDF 图形分层组合。
- 大色块 + glow 线条比复杂噪声更适合 synthwave 主题。

## 局限

- 主要是图形设计，不包含真实山体或体积光照。
- 构图固定，作为素材更适合“风格/海报/图标化场景”分类。
- 若用于生成任务，需要把“富士山、落日、霓虹网格、复古色彩”拆成可控语义。

## 二次复查记录

这篇应放在“2D SDF 海报/复古合成”的章节，而不是 3D 自然景观。它非常清楚地说明：强风格画面不一定需要复杂几何，透视网格、条纹太阳、SDF 富士山和霓虹配色就能构成完整视觉符号。学习重点是平面图形层如何组织，而不是 raymarch 或物理光照。

下半屏通过 `uv.y = 3.0/(abs(uv.y+0.2)+0.05)` 把屏幕坐标变成透视地面，`grid(uv,battery)` 用 `fract` 和 smoothstep 画出随时间向前流动的线条。这个技巧很适合复古网格：没有 3D 相机，但视觉上有地平线和深度。

上半屏分层绘制。`sun()` 画条纹圆盘，条纹来自随 y 和时间变化的 cut 函数；富士山用 `sdTrapezoid()` 画主体，再用 `waveVal` 和 `wave_width` 切出雪顶，轮廓用 `abs(fujiVal)` 的 smoothstep 增亮。云线由 `sdCloud()` 把多个 `sdLine` 和 `sdBox` 通过 `opSmoothUnion` 合并，形成横向霓虹云。

`battery` 虽然固定为 1.0，但保留了原本交互控制强度的痕迹；它同时影响太阳、网格和整体饱和度。手册中可把它作为“可控图形海报”的参考：先列出语义层，地面网格、太阳、山、雪、云，再分别用简单 SDF/坐标变换实现。复用到生成任务时，应该控制构图元素，而不是只说 synthwave。

## 质量审计记录

这篇应归到“2D SDF 图形海报 / synthwave 构图”。它不是自然山体、地形或真实 3D 场景；它是一套平面视觉符号系统：粉色透视网格、条纹落日、富士山、雪顶、霓虹云线和深蓝背景。本地样张与源码完全对应，适合作为“如何用简单图形层构成强风格画面”的教学案例。

代码证据很直接。下半屏用 `uv.y = 3.0/(abs(uv.y + 0.2) + 0.05)` 把屏幕空间改造成透视地面，再用 `grid()` 的 `fract` 和 smoothstep 画网格。上半屏 `sun()` 生成条纹太阳；`sdTrapezoid()`、`sdLine()`、`sdBox()`、`opSmoothUnion()` 组合富士山、雪顶和云线。所有元素都在 Image pass 中按屏幕空间分层合成。

教学书中可以把它放在“先做平面设计再写 shader”的小节：先确定构图符号，再给每个符号选最简单的 SDF 或坐标变换。源码标注 Shader License: CC BY 3.0，复用时需要署名；由于画面使用强烈的富士山与 synthwave 文化符号，生成任务里也应显式暴露“网格、条纹太阳、山体、云线、配色”这些可控层。
