# Fractal Land

```yaml
id: XsBXWt
name: Fractal Land
author: Kali
source_url: https://www.shadertoy.com/view/XsBXWt
local_folder: assets/love-top-1000/001067-XsBXWt-Fractal_Land
render_sample: artifacts/render-samples/XsBXWt-Fractal_Land.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图并不是普通“分形地形”。它是一个高饱和、卡通化的分形隧道/城市峡谷：两侧是彩色重复拱形结构，中间有道路般的透视线，远处是爆炸状太阳，天空中还有 Nyan Cat 和彩虹尾迹。画面有黑色圆角边框，像老电视或镜头遮罩。

## 代码理解

Image + Sound pass，输入包括 music 和 texture。源码注释称它原本是 “Fractal Cartoon / DE edge detection”。核心结构：

- `formula` / `de` 生成 Amazing Surface 一类的分形距离估计。
- `raymarch` 沿相机路径穿过分形世界。
- `normal` 同时用于法线和边缘检测，画面用深色边线强调卡通感。
- `nyan` 采样纹理贴出 Nyan Cat，并叠加 `rainbow` 尾迹。
- `mainSound` 生成/处理音频，画面中太阳大小会响应音乐纹理。

## 重写简介

一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。

## 可复用技巧

- 分形距离估计不一定要走暗黑金属风，也可以用高饱和色和边缘线做卡通。
- `normal` 差异可以兼作边缘检测。
- 2D sprite/纹理可以直接叠进 3D raymarch 场景，形成混合媒体效果。
- 音频输入可驱动局部参数，而不是整屏频谱可视化。

## 局限

- 有音乐和纹理依赖，离线复现要保证资源完整。
- Nyan Cat 是外部文化符号/纹理，数据库用途要单独标注。
- 画面强风格化，不适合归为自然地形。

