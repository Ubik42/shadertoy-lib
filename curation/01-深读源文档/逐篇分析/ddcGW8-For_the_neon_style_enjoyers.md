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

## 简介

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

## 视觉理解

截图是合成器浪潮风格的霓虹场景：前景有透视网格地面，中景是发光三角框和球体，远处有山脊、行星和环带。色彩以蓝紫天空、粉色霓虹和青色高光为主。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。虽然 metadata 有 `musicstream` 输入，当前源码没有实际采样音频通道，画面主要由程序化 SDF、噪声和反射组合出来。

基础工具很完整：包含 HSV/RGB、ACES、sRGB、`mod1/mod2`、ray-plane、ray-sphere、三角形/盒子/线段 2D SDF、hash 和 value noise。`skyRender` 负责背景渐变、太阳方向 glow 和远景平面光晕。

远处的行星由 `outerSkyRender` 生成。它先对大球求交，再用 `cityOfKali` 在球面坐标上做 Kali fractal 风格的 2D 迭代，得到类似霓虹城市纹理的表面；环带则通过另一个平面求交补充。

中间的三角框来自 `triRender`：射线与 z=2 的平面相交后，用等边三角形 SDF 判断边缘距离。三角内部调用 `sphereEffect`，球体材质带 Fresnel、反射和双光源高光，边缘再叠加强烈的霓虹 glow。

地面由 `groundRender` 处理，`mod2` 生成网格单元，随后沿反射方向重新采样天空、山脉和三角区域，形成湿润或镜面地面的 synthwave 效果。`mountainRender` 用低频和高频 fbm 组合山脊线，再用线段距离做粉色边光。

### 教学拆解建议

- 与 Hexagone 对照：两者都用 neon，但一个是图案网格，一个是分层场景。
- 前端能力提示应标记 musicstream 未采样，默认视觉不依赖音频。
- 前端源码重点跳转 `cityOfKali()`、`triRender()`、`groundRender()`、`render()`。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：火焰、极光、闪电、等离子与能量线、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个程序化 synthwave 霓虹场景。它用 ray-plane/ray-sphere/SDF 组合三角框、玻璃球、网格地面、分形行星和远山，并通过地面反射把霓虹元素串成完整画面。

学习要点：
- 这篇是解析层合成，不是统一 raymarch 场景：天空、行星、三角框、玻璃球、山脊、网格地面分别独立求交再合成。
- 霓虹轮廓先由 2D/解析 SDF 定义，再把距离反向转成 glow，适合 synthwave 这种轮廓和发光主导的风格。
- `triRender` 在二维三角 mask 内嵌入 `sphereEffect` 小渲染器，是“2D 框架里嵌 3D 物体”的可复用构图。
- `groundRender` 用反射方向重新调用天空、山脉和三角渲染函数，平面反射不物理精确但能统一整张画。
- `cityOfKali` 在行星表面制造高密度发光纹理，远看像城市灯光或科幻地表细节。

练习方向：
- 第一阶段搭分层构图骨架。分别实现天空渐变、远山、网格地面和发光三角框，每层都做开关和颜色调试。先得到 synthwave 构图，不急着加入行星和反射。
- 第二阶段实现 2D 框内 3D 物体。用 `triRender` 式三角 SDF mask 限制一个独立球体渲染函数，观察 mask 内外如何切换，边缘 glow 如何统一 2D 框和 3D 小渲染器。
- 第三阶段做镜面地面近似。根据地面法线反射 ray direction，重复调用天空、远山、三角框和行星渲染函数，比较无反射、弱反射、强反射以及湿地/镜面网格对整体统一度的影响。
- 第四阶段加入远景尺度。用 `cityOfKali` 或其他 fractal 在行星表面生成高密度发光纹理，再加入环带和山脊。分别开关行星、环、山脉、三角框，理解哪些层负责科幻尺度，哪些层负责前景构图。
- 第五阶段拆霓虹工作流。单独输出三角距离、地面网格距离、行星纹理、glow 强度、反射贡献和最终颜色。训练“几何轮廓先定义，发光再按距离反向扩散”的霓虹方法。
- 第六阶段做合成顺序表。列出天空、行星、远山、三角框、球体、地面和反射的遮挡关系，画出每一层的 alpha/深度假设，理解为什么解析层合成能比统一 raymarch 更便宜。
- 第七阶段做风格迁移。保留三角框、镜面地面和远景行星，分别换成赛博城市、复古唱片封面、科幻车库和游戏加载界面，记录 synthwave 风格由构图符号、发光距离场和高饱和调色共同决定。
- 第八阶段写边界和音频说明。标明它是 CC0 程序霓虹解析层合成，musicstream 未参与视觉路径；平面反射和分层遮挡是美术近似，不是统一 3D 遮挡体系。

### 学习拆解与前端展示补充

- 增加 synthwave-layer compositor。分层显示天空渐变、远山、行星/环带、三角框、框内球体、网格地面和反射贡献，说明它是解析层合成。
- 做 triangle-portal inspector。输出三角 SDF、内部 mask、边缘 glow、`sphereEffect` 小渲染器、三角内外切换和球体 Fresnel/高光。
- 建 ground-reflection panel。展示地面平面交点、网格距离、反射方向、二次调用 `outerSkyRender/mountainRender/triRender` 和湿润镜面强度。
- 做 cityOfKali planet breakdown。显示球面求交、球面坐标、Kali fractal 表面纹理、环带平面求交和远景科幻尺度贡献。
- 前端展示建议：提供 sky/mountain/planet/triangle/ground layer toggles、triangle portal mask viewer、reflection ray overlay、neon distance-to-glow controls、musicstream-not-used note、CC0 badge 和“解析层 synthwave 场景合成非统一 3D raymarch/音频响应”提示。

## 其他信息

### 可复用技巧

- 霓虹风格可以先用几何 SDF 定义轮廓，再用距离场反向生成 glow。
- 平面反射不一定要物理准确，重复调用远景渲染函数就能得到足够可信的镜面地面。
- Kali fractal 适合做“远看像城市灯光”的高密度发光纹理。

### 局限

- 音频输入没有在当前代码路径中使用，实际不是音频响应 shader。
- 场景由多个 2D/解析求交拼接，缺少统一的真实 3D 遮挡体系。

### 二次复查记录

这篇适合放在“解析求交场景合成 / synthwave 霓虹风格”的章节。它不是单一 raymarch，而是多个可解析层的组合：外天空、行星和环带、发光三角框、框内玻璃球、远山、地面网格与反射。

`outerSkyRender()` 负责最大视觉背景。它对远处大球做 `raySphere()` 求交，在球面坐标上调用 `cityOfKali()`，用 Kali fractal 迭代生成类似城市灯光/分形纹理的行星表面；环带则通过斜平面 `rayPlane()` 求交，再按半径范围和 Fresnel 淡出。

中景由 `triRender()` 处理。它把射线打到 z=2 平面，在二维平面上用 `equilateralTriangle()` 得到三角形距离；三角形内部直接调用 `sphereEffect()` 渲染一个独立小相机里的球体，外部则用 `gcol/max(abs(dt),0.001)` 把距离场转成强烈 neon glow。这是“2D SDF mask 内嵌 3D 小渲染器”的好例子。

地面是视觉统一的关键。`groundRender()` 先求 y=0 平面交点，用 `mod2()` 生成网格距离，再用反射方向 `grr=reflect(rd,gpn)` 重新调用 `outerSkyRender()`、`mountainRender()`、`triRender()`。它不是完整递归反射，但对湿地/镜面网格已经足够可信。

手册中应把它归为风格化场景合成模板：解析求交比 full raymarch 更容易控制构图，尤其适合 synthwave 这种轮廓、发光和反射主导的画面。

### 质量审计记录

审计结论：这是 CC0 的 synthwave/霓虹风格解析场景合成案例。metadata 中有 musicstream，但当前源码没有采样音频通道，视觉应按纯程序场景理解。

教学拆解应按层组织：`outerSkyRender` 用大球、Kali fractal 和环带做背景行星；`triRender` 用二维三角 SDF 做发光框，并在三角内部嵌入 `sphereEffect` 小渲染器；`mountainRender` 生成霓虹山脊；`groundRender` 用网格平面和反射方向重复调用远景函数，把场景统一到湿润镜面地面上。

质量边界：它不是统一 3D 遮挡体系，而是多个解析求交层的构图合成；平面反射是美术近似。前端应把 musicstream 标为未使用，避免误导用户认为它是音频响应 shader。
