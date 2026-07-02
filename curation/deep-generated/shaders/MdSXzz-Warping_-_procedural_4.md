# Warping - procedural 4

```yaml
id: MdSXzz
name: Warping - procedural 4
author: iq
source_url: https://www.shadertoy.com/view/MdSXzz
local_folder: assets/love-top-1000/000188-MdSXzz-Warping_-_procedural_4
render_sample: artifacts/render-samples/MdSXzz-Warping_-_procedural_4.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张红铜色、岩浆/金属氧化层般的程序纹理。明亮边缘沿着弯曲细线流动，中心偏红，左侧偏金橙，整体像被多层噪声扭曲后的流体地图。

它没有三维几何，重点是 2D FBM domain warping 形成的复杂纹理和伪凹凸高光。

## 代码理解

单 Image pass，无外部资源。`hash`、`noise` 和 `fbm` 构建基础 value noise，`fbm2` 返回两个相关噪声通道。`map` 的核心是嵌套 domain warp：`p + fbm2(2.0*(p + fbm2(4.0*p)))` 一类结构让坐标被多级噪声场反复扭曲。

`mainImage` 对当前点和两个偏移点分别调用 `map`，用灰度差近似梯度/高光，从而让 2D 纹理有类似浮雕的边缘亮线。

## 重写简介

一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。

## 可复用技巧

- 嵌套 `fbm2` 是生成复杂有机纹理的核心模板。
- 只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。
- 调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、云图或金属。
- 低行数 shader 适合沉淀为“domain warping 最小范式”。

## 局限

- 没有真实几何深度，所有凹凸都来自图像梯度错觉。
- 版权标记含再分发限制，训练/公开素材要过滤。
- 参数高度耦合，轻微缩放或时间速度变化会改变整体纹理尺度。
