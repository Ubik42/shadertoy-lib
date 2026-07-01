# Magnetismic

```yaml
id: XlB3zV
name: Magnetismic
author: nimitz
source_url: https://www.shadertoy.com/view/XlB3zV
local_folder: assets/love-top-1000/000359-XlB3zV-Magnetismic
render_sample: artifacts/render-samples/XlB3zV-Magnetismic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景里的发光体积结构，中心有红粉色能量团，外侧有蓝色弧带和喷流状流线。整体像磁场线、天体喷流或被扭曲的等离子云。

## 代码理解

单 Image pass 的体积渲染。`map` 先对空间点做反演、旋转和再次缩放，得到一个强烈变形的场坐标；再用纹理噪声构成的 `fbm` 计算密度 `r`，并用到原点的距离调节颜色和 alpha。鼠标 y 会影响场的缩放/频率，符合原描述里的“上下擦动控制 frequency”。

`vmarch` 从相机射线起点开始做固定步进体积累积。每步采样 `map(pos)`，把 alpha 乘以权重后前向合成，并在密度高处缩短步长，让细节区域采样更密。相机围绕原点旋转，最终只做轻微 gamma。它不是 SDF 表面，而是完全靠体积密度累积形成发光结构。

## 重写简介

一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。

## 可复用技巧

- 对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。
- 体积 march 中根据密度缩短步长，能把采样预算集中在亮区。
- 鼠标参数可以直接映射到场频率，适合做可探索的体积视觉。

## 局限

- 不是真实磁流体或天体物理模拟，结构来自空间变形和噪声。
- 依赖噪声纹理输入；脱离 Shadertoy 环境要替换 noise source。
- 单 pass 体积采样对步数敏感，低性能环境下可能丢细节。

