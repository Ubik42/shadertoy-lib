# Stockholms Ström

```yaml
id: 4dd3Rl
name: Stockholms Ström
author: trapcode
source_url: https://www.shadertoy.com/view/4dd3Rl
local_folder: assets/love-top-1000/000186-4dd3Rl-Stockholms_Str_m
render_sample: artifacts/render-samples/4dd3Rl-Stockholms_Str_m.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中的一块蓝色水面体块，顶部水面波纹复杂，有橙色反光斑，侧面是深青色实体截面。它不像无限海面，而像一块被裁出来的“水流高度场样本”。

视觉重点是 Stockholm 水流那种混乱水面：细碎起伏、多方向扰动和强反射高光。

## 代码理解

单 Image pass，无外部资源。代码包含 simplex noise 相关函数，`getHeight` 通过多组旋转坐标和噪声叠加构造水面高度；`trace_heightfield` 做高度场求交，最多 20 步；`intersect_box` 限制水体块的边界。

`shade` 和 `shadeBox` 分别处理水面与截面。水面法线来自高度场差分，着色中使用 Fresnel、太阳方向、高光和天空色，使橙色反射只出现在合适的波峰/视角上。

## 重写简介

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

## 可复用技巧

- 水面高度场可以先用 `intersect_box` 限定体积，方便做截块展示。
- 多组旋转噪声能减少水波方向单一的问题。
- Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。
- 截面块体有助于把“高度场”作为算法对象展示，而不只是海面风景。

## 局限

- 不是真实流体模拟，水流混乱感来自噪声叠加。
- 权利标记含多种限制，公开再利用需要过滤。
- 单张截图展示的是块体视角，完整水面运动还需视频或多帧复查。
