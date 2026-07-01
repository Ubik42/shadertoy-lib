# Circuits

```yaml
id: XlX3Rj
name: Circuits
author: Kali
source_url: https://www.shadertoy.com/view/XlX3Rj
local_folder: assets/love-top-1000/000264-XlX3Rj-Circuits
render_sample: artifacts/render-samples/XlX3Rj-Circuits.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像被投影到弯曲表面上的电路板或神秘机械纹样。背景是深色，细线组成复杂网络，许多圆环节点和放射状连接重复排列，还有几条较亮的纵横光带穿过画面。

## 代码理解

这是一个很短的 2D 分形。`formula` 对二维点做 9 次迭代：`z = abs(z) / clamp(dot(z,z), .1, .5) - c` 会把空间反复翻折、反演和偏移。每次迭代都记录到线条距离 `ot`、圆环距离 `ot2` 和最小迭代层 `minit`，随后根据这些距离累积 `shape` 和 `color`。

`mainImage` 先把屏幕坐标映射到一个球面/广角表面，再做旋转、平移和缩放。为了抗锯齿和景深质感，它对同一像素做 36 次小偏移采样。颜色来自纹理和音乐通道，圆形节点会随音频加强，最终形成像线路板又像分形仪式图案的 2D 效果。

## 重写简介

一个短小的 2D 分形线路 shader。它用反复的 abs/inversion 迭代生成细线网络和圆形节点，再把图案投影到弯曲视角中，并通过多重采样、纹理配色和音频响应做出电路板式发光纹样。

## 可复用技巧

- `abs(z)/dot(z,z)-c` 一类反演迭代很适合生成电路/符号感图案。
- 同时记录线距离和圆距离，可以把“线路”和“节点”分开着色。
- 2D 图案投到球面坐标后，能立刻获得镜头纵深感。
- 小型分形也可以用多采样获得柔和景深。

## 局限

- 源码标注 MIT License，复用相对宽松但仍应保留许可信息。
- 图案是抽象线路感，不对应真实 PCB 拓扑。
- 音频通道会影响亮度，本地无音乐时动态表现不完整。

