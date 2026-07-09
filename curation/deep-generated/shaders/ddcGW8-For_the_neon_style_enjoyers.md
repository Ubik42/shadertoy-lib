# For the neon style enjoyers

```yaml
id: ddcGW8
name: For the neon style enjoyers
author: mrange
source_url: https://www.shadertoy.com/view/ddcGW8
local_folder: assets/love-top-1000/000164-ddcGW8-For_the_neon_style_enjoyers
render_sample: artifacts/render-samples/ddcGW8-For_the_neon_style_enjoyers.png
deep_status: reviewed_visual_and_code_cc0
```

## 视觉判断

截图是合成器浪潮风格的霓虹场景：前景有透视网格地面，中景是发光三角框和球体，远处有山脊、行星和环带。色彩以蓝紫天空、粉色霓虹和青色高光为主。

## 代码理解

单 Image pass。虽然 metadata 有 `musicstream` 输入，当前源码没有实际采样音频通道，画面主要由程序化 SDF、噪声和反射组合出来。

基础工具很完整：包含 HSV/RGB、ACES、sRGB、`mod1/mod2`、ray-plane、ray-sphere、三角形/盒子/线段 2D SDF、hash 和 value noise。`skyRender` 负责背景渐变、太阳方向 glow 和远景平面光晕。

远处的行星由 `outerSkyRender` 生成。它先对大球求交，再用 `cityOfKali` 在球面坐标上做 Kali fractal 风格的 2D 迭代，得到类似霓虹城市纹理的表面；环带则通过另一个平面求交补充。

中间的三角框来自 `triRender`：射线与 z=2 的平面相交后，用等边三角形 SDF 判断边缘距离。三角内部调用 `sphereEffect`，球体材质带 Fresnel、反射和双光源高光，边缘再叠加强烈的霓虹 glow。

地面由 `groundRender` 处理，`mod2` 生成网格单元，随后沿反射方向重新采样天空、山脉和三角区域，形成湿润或镜面地面的 synthwave 效果。`mountainRender` 用低频和高频 fbm 组合山脊线，再用线段距离做粉色边光。

## 重写简介

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

## 可复用技巧

- 霓虹风格可以先用几何 SDF 定义轮廓，再用距离场反向生成 glow。
- 平面反射不一定要物理准确，重复调用远景渲染函数就能得到足够可信的镜面地面。
- Kali fractal 适合做“远看像城市灯光”的高密度发光纹理。

## 局限

- 音频输入没有在当前代码路径中使用，实际不是音频响应 shader。
- 场景由多个 2D/解析求交拼接，缺少统一的真实 3D 遮挡体系。

## 二次复查记录

这篇适合放在“解析求交场景合成 / synthwave 霓虹风格”的章节。它不是单一 raymarch，而是多个可解析层的组合：外天空、行星和环带、发光三角框、框内玻璃球、远山、地面网格与反射。

`outerSkyRender()` 负责最大视觉背景。它对远处大球做 `raySphere()` 求交，在球面坐标上调用 `cityOfKali()`，用 Kali fractal 迭代生成类似城市灯光/分形纹理的行星表面；环带则通过斜平面 `rayPlane()` 求交，再按半径范围和 Fresnel 淡出。

中景由 `triRender()` 处理。它把射线打到 z=2 平面，在二维平面上用 `equilateralTriangle()` 得到三角形距离；三角形内部直接调用 `sphereEffect()` 渲染一个独立小相机里的球体，外部则用 `gcol/max(abs(dt),0.001)` 把距离场转成强烈 neon glow。这是“2D SDF mask 内嵌 3D 小渲染器”的好例子。

地面是视觉统一的关键。`groundRender()` 先求 y=0 平面交点，用 `mod2()` 生成网格距离，再用反射方向 `grr=reflect(rd,gpn)` 重新调用 `outerSkyRender()`、`mountainRender()`、`triRender()`。它不是完整递归反射，但对湿地/镜面网格已经足够可信。

手册中应把它归为风格化场景合成模板：解析求交比 full raymarch 更容易控制构图，尤其适合 synthwave 这种轮廓、发光和反射主导的画面。

## 后续复查重点

- 与 Hexagone 对照：两者都用 neon，但一个是图案网格，一个是分层场景。
- 前端能力提示应标记 musicstream 未采样，默认视觉不依赖音频。
- 前端源码重点跳转 `cityOfKali()`、`triRender()`、`groundRender()`、`render()`。

## 质量审计记录

审计结论：这是 CC0 的 synthwave/霓虹风格解析场景合成案例。metadata 中有 musicstream，但当前源码没有采样音频通道，视觉应按纯程序场景理解。

教学拆解应按层组织：`outerSkyRender` 用大球、Kali fractal 和环带做背景行星；`triRender` 用二维三角 SDF 做发光框，并在三角内部嵌入 `sphereEffect` 小渲染器；`mountainRender` 生成霓虹山脊；`groundRender` 用网格平面和反射方向重复调用远景函数，把场景统一到湿润镜面地面上。

质量边界：它不是统一 3D 遮挡体系，而是多个解析求交层的构图合成；平面反射是美术近似。前端应把 musicstream 标为未使用，避免误导用户认为它是音频响应 shader。
