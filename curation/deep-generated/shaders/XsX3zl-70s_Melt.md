# 70s Melt

```yaml
id: XsX3zl
name: 70s Melt
author: tomorrowevening
source_url: https://www.shadertoy.com/view/XsX3zl
local_folder: assets/love-top-1000/000152-XsX3zl-70s_Melt
render_sample: artifacts/render-samples/XsX3zl-70s_Melt.png
deep_status: reviewed_visual_and_code_restricted_source
```

## 视觉判断

截图是高饱和的 70s psychedelic 流体彩色场。绿色、粉色、蓝色和白色像熔化颜料一样在屏幕中流动，没有明确几何主体。

## 代码理解

单 Image pass。`cosRange` 用 cos 把时间映射到指定范围，用来控制扰动强度。主函数把像素坐标归一化成 `p`，然后循环 39 次，每次根据当前 `p.x/p.y`、循环序号和时间，把一小段正弦偏移加回 `p`。因为每次都使用前一次结果，最终得到多频非线性 warp。

颜色直接来自变形后的坐标：`sin(3*p.x)`、`sin(3*p.y)` 和 `sin(p.x+p.y)` 分别进入 RGB，形成强烈互补色块。alpha 不是透明逻辑，而是用颜色平均值乘 vignette 计算出的 `extrusion`，大概服务于早期 Shadertoy 的材质/模型元数据。

源码的 SHADERDATA 写着 title/description/model，metadata 描述里还明确写了使用限制：`Not for personal or professiaonal use.` 因此这里按受限源码标记。

## 重写简介

一个正弦迭代 warp 的迷幻色场。它不断用当前坐标交叉扰动自身，再把最终坐标映射到 RGB 正弦调色，形成 70 年代熔融海报感。

## 可复用技巧

- 递归式坐标 warp 能用很少代码生成复杂流体纹理。
- 多个慢速 `cosRange` 控制不同参数，可让纹理长期变化但不突变。
- 直接从 warped coordinate 取正弦颜色，适合做抽象背景和音乐可视化底图。

## 局限

- 没有几何/材质分层，所有效果都来自屏幕空间颜色场。
- alpha 通道语义不清，普通渲染管线中应直接忽略或重定义。
- 作者描述含使用限制，不能当成无约束素材或训练数据。
