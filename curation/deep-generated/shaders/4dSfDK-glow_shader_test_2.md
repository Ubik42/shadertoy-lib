# glow shader test 2

```yaml
id: 4dSfDK
name: glow shader test 2
author: remonvv
source_url: https://www.shadertoy.com/view/4dSfDK
local_folder: assets/love-top-1000/000245-4dSfDK-glow_shader_test_2
render_sample: artifacts/render-samples/4dSfDK-glow_shader_test_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上一个紫粉色发光圆环，环边缘有火焰/电浆般的蓝色纹理，内部近乎黑。整体像被选中物体外轮廓的发光边缘实验。

## 代码理解

`polarMap` 把屏幕 uv 转成以中心为轴的极坐标，并用鼠标控制内径/强度。`fire` 和 `shade` 用多层噪声扰动产生火焰状梯度，`ramp`/`color` 将标量梯度映射成紫、蓝、白的高亮色。

`mainImage` 生成两套不同 shift 的极坐标图案，再按 `ff` 混合，得到环形 glow 的流动纹理。它没有真实 SDF 物体，只是把极坐标噪声当成边缘发光测试。

## 重写简介

一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。

## 可复用技巧

- 极坐标映射可以快速把 2D 噪声变成环形边缘效果。
- 两套不同相位的噪声图案混合，能避免 glow 看起来太静态。
- 颜色 ramp 比直接乘单色更容易做出电浆感。
- 鼠标调节参数适合这类视觉实验。

## 局限

- 这是测试 shader，不包含真实几何或对象选择逻辑。
- 中心结构很简单，复用时通常要叠到具体物体轮廓上。
- 未在源码中看到明确许可声明。

## 二次复查记录

glow shader test 2 是“极坐标火焰噪声环”的轻量实验。它没有 SDF 物体、深度、遮挡或 bloom pass；画面全部来自屏幕 uv 转极坐标后生成的噪声渐变。教学时适合当作选中光圈、传送门、能量盾、圆形 UI 边缘 glow 的 2D 原型。

`polarMap` 先把 uv 以中心为原点，`atan` 得到角度作为 x，半径作为 y；`inner` 参数把半径重新缩放成一个环形带宽，因此鼠标 x 可以改变内圈空洞大小。`shade` 把极坐标 x 按上下半区添加不同时间偏移，再用 `fire` 的三层 value noise 叠加出火焰纹理，最后 `pow(...,4.0)` 让高亮集中到边缘。

颜色层是典型 ramp。`ramp(float t)` 把标量映射到紫粉/蓝白亮色，`color` 再对梯度开方并按鼠标 y 或默认强度做归一化。主函数对正向和翻转的 uv 各做一次 `polarMap`，shift 分别是 1.3 和 1.9，再按屏幕 y 的 `ff` 把两套环流混合，避免单一方向的噪声运动太机械。

它的复用边界很明确：可以作为 2D mask 的发光填充，但不是完整轮廓发光系统。真正用于角色外轮廓、技能范围或物体边缘时，需要额外提供对象 mask、深度遮挡、HDR bloom 或和 scene color 的叠加规则。源码未见明确许可，公开复用前需要确认。

## 后续复查重点

- 教学书中和 lens flare、bokeh、neon glow 区分：这是 2D procedural ring glow。
- 可补“cartesian uv -> polar band -> noise fire ramp”的流程图。
- 前端标签建议补 polar-glow-ring、fire-noise-ramp、ui-energy-shield。

## 质量审计记录

审计结论：这篇应归入 2D polar glow / energy ring 原型，而不是对象边缘光照或真实 bloom。截图里的紫粉圆环完全来自屏幕空间极坐标、火焰噪声和颜色 ramp，没有 SDF 物体、深度遮挡、HDR 合成或后处理 bloom。

教学手册中建议把它作为“从笛卡尔 uv 到环形噪声带”的短课：`polarMap` 用 `atan` 与半径把画面改成环形坐标，`inner` 控制空洞和带宽；`fire` 叠三层 value noise，`shade` 对上下半区给不同时间偏移；`ramp` 把标量映射到紫蓝白高亮。主函数对上下翻转的 uv 做两套 shift 再混合，能避免单一噪声方向过于机械。

质量边界：源码未见明确许可证，公开复用前要确认。它适合叠到技能范围、传送门、能量盾、UI 选中环的 mask 上，但真实项目还需要对象 mask、遮挡规则和 HDR/bloom 管线。
