# Origami [318]

```yaml
id: ctGyWK
name: Origami [318]
author: Xor
source_url: https://www.shadertoy.com/view/ctGyWK
local_folder: assets/love-top-1000/000235-ctGyWK-Origami_318_
render_sample: artifacts/render-samples/ctGyWK-Origami_318_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一组层层嵌套的圆角彩色方片，像纸片或薄软垫叠在浅色背景上。每层都有柔和阴影和轻微的边缘遮挡，内层逐渐旋转，颜色从黄绿、青蓝、紫红到橙色过渡。虽然代码很短，但画面有明显的软材质和反弹光感觉。

## 代码理解

这是 Xor 的短代码折纸/纸片实验。宏 `R` 用 `mat2(cos(a/4.+vec4(0,11,33,0)))` 生成旋转矩阵，循环从外到内绘制多个圆角方形层。每层先用 `a-=sin(a-=sin(...))` 让角度以接近四分之一转的方式平滑变化，再把坐标缩放居中，并用 `clamp(u*R,-i,i)` 计算圆角方形 SDF。

颜色 `h` 来自 `sin(i+a/3.+vec4(1,3,5,0))`，alpha `A` 使用 SDF 与分辨率做抗锯齿。最后的乘法 `(l + h + .5*A*u.y/L)/L` 把距离、颜色和垂直方向混在一起，产生类似纸面阴影和局部反弹光的软 shading。它没有真实光照模型，却用非常短的表达式模拟出了堆叠纸片的体积感。

## 重写简介

一个 318 字符级别的软阴影纸片 shader。它在循环中绘制多个旋转的圆角方形，用 SDF 抗锯齿、正弦调色和距离驱动的亮度衰减制造出彩色纸片层层叠放的折纸/软垫效果。

## 可复用技巧

- `mat2(cos(angle + vec4(...)))` 是极短的 2D 旋转写法。
- 用 `clamp` 到盒子边界再取长度，可以快速构造圆角方形 SDF。
- 短代码里可用同一个距离量同时控制 alpha、阴影和亮度。
- 分层循环加轻微旋转能在 2D 中模拟堆叠深度。

## 局限

- 源码没有看到明确许可声明。
- 这是短代码视觉技巧，不是物理折纸模拟。
- 分类时应标为 short-code 2D SDF / layered paper shading。
