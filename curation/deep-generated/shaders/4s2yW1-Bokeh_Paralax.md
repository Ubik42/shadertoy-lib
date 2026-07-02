# Bokeh Paralax

```yaml
id: 4s2yW1
name: Bokeh Paralax
author: knarkowicz
source_url: https://www.shadertoy.com/view/4s2yW1
local_folder: assets/love-top-1000/000187-4s2yW1-Bokeh_Paralax
render_sample: artifacts/render-samples/4s2yW1-Bokeh_Paralax.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝紫渐变背景上的大量柔焦圆斑，粉色、紫色、暖白和橙色 bokeh 以不同大小和透明度漂浮。画面没有真实景深输入，而是程序生成的抽象散景。

标题里的 Paralax 体现在多层圆斑以不同速度和旋转方向移动，产生前后层次感。

## 代码理解

单 Image pass，无外部资源。`Circle` 是圆形 SDF，`Rand` 为 cell 生成稳定随机，`BokehLayer` 在网格 cell 内决定圆斑位置、半径、亮度和颜色。`mainImage` 先给背景调渐变，再对同一个坐标连续 `Rotate` 并调用多次 `BokehLayer`。

每一层都有不同时间偏移、移动速度和颜色权重，因此无需真实 3D，也能得到类似景深散景的分层运动。

## 重写简介

一个程序化 2D bokeh 背景。它在随机网格中画柔边圆斑，多次旋转和时间平移叠加不同颜色层，形成带视差的抽象柔焦光点。

## 可复用技巧

- Bokeh 背景可用 cell 随机圆形 SDF 实现，不需要输入照片。
- 多层速度差比单层随机点更容易产生空间感。
- `Circle` 输出可直接作为 alpha/亮度曲线，适合调节柔边。
- 可作为 UI 背景或过渡动画素材，但需要控制亮度避免抢主体。

## 局限

- 是程序散景，不是从真实景深图卷积出来的 bokeh。
- 圆点分布有网格基础，极端参数下会露出重复感。
- 文件名保留原拼写 `Paralax`，检索时要注意和 `Parallax` 的拼写差异。
