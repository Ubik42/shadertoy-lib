# Shield [284]

```yaml
id: cltfRf
name: Shield [284]
author: Xor
source_url: https://www.shadertoy.com/view/cltfRf
local_folder: assets/love-top-1000/000172-cltfRf-Shield_284_
render_sample: artifacts/render-samples/cltfRf-Shield_284_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色科幻能量盾，中央是六边形蜂窝状空洞，周围有向外发散的蓝色光束。画面像从球面上投影出的 hex shield，结构清晰但代码极短。

## 代码理解

单 Image pass，无外部输入，主体是 284 字符左右的 code-golf 写法。循环 `i` 从 0 到 1，步长 `.01`，相当于 100 层累积。屏幕坐标 `p` 先按层级 `i` 缩放，再用 `sqrt(max(1-dot(p,p),0))` 近似球面深度 `z`，并用它对 `p` 做球面扭曲。

随后 `p.x = p.x/.9 + t`，`p.y += fract(ceil(p.x)*.5)+t*.2` 让行错位，`v=abs(fract(p)-.5)` 得到重复 cell 局部坐标。亮度分母 `abs(max(v.x*1.5+v, v+v).y-1.)+.1-i*.09` 是六边形边界距离的紧凑近似。每层把 `vec4(2,3,5,1)/2e3*z/d` 累加，最后 `tanh(O*O)` 做压缩和发光。

## 重写简介

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

## 可复用技巧

- code-golf 光效常用多层累积替代显式体积 raymarch。
- `sqrt(1-dot(p,p))` 可快速给 2D 屏幕图案加球面感。
- 六边形网格可以通过 staggered rows 加 `max` 距离近似压到很短。
- `tanh(col*col)` 是短代码里常见的高光压缩和饱和处理。

## 局限

- 可读性低，很多表达式同时承担坐标、距离和亮度功能。
- 没有独立的材质、相机和几何层，扩展到复杂盾牌交互需要重写。
- 字符数优化牺牲了抗锯齿和参数命名。
