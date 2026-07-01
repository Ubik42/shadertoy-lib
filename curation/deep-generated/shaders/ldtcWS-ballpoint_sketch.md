# ballpoint sketch

```yaml
id: ldtcWS
name: ballpoint sketch
author: flockaroo
source_url: https://www.shadertoy.com/view/ldtcWS
local_folder: assets/love-top-1000/000240-ldtcWS-ballpoint_sketch
render_sample: artifacts/render-samples/ldtcWS-ballpoint_sketch.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张蓝色圆珠笔速写：建筑街景轮廓由大量凌乱但有方向性的线段组成，纸底有噪声和暗角。线条不是简单边缘检测，而像许多笔尖沿图像梯度不断游走后留下的轨迹。

## 代码理解

Common 定义 `Particle`，每个粒子存位置、速度和编号。Buffer B 是笔尖模拟：`propagate` 从源图像取亮度梯度 `getGrad`，加入随机扰动，让速度趋向梯度、法线方向和左右偏转；每隔若干帧会重置部分粒子到随机位置。

Buffer A 读取当前粒子和上一批粒子位置，用 `sdLine`/`segDist` 把前后位置画成短线段；Buffer C 把这些线段随时间累积并慢慢衰减。Image pass 再把累积墨迹反相、加纸张噪声和暗角，形成圆珠笔纸面效果。

## 重写简介

一个粒子笔尖驱动的圆珠笔速写 shader。它让大量粒子沿源图像亮度梯度和法线方向游走，把连续位置连成短线段并在 buffer 中累积，最后叠加纸张噪声与暗角，生成手绘街景草图。

## 可复用技巧

- 用粒子状态保存“当前笔尖”和“上一笔尖”，能自然生成连续手绘线。
- 沿图像梯度和梯度法线混合移动，可以让线条贴合轮廓又保留乱笔触。
- 墨迹累积 buffer 需要缓慢衰减，否则线会越画越满。
- 最终纸张噪声和 vignette 对“像手画”非常重要。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 全屏高粒子数不算快，作者也提示高 PNUM 时性能较重。
- 依赖输入图片/纹理，换源图后效果语义会完全变化。
