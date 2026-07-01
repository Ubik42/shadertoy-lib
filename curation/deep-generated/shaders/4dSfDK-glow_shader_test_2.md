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
