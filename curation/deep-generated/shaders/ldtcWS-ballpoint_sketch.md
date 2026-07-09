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

## 二次复查记录

ballpoint sketch 应放在“反馈绘画 / 粒子笔尖 / 图像梯度导向 stroke”的分支。它不是普通边缘检测，也不是一次性 hatch filter；它把一组粒子当成笔尖，让粒子在源图像梯度附近游走，把相邻帧位置连成线段，再把线段缓慢累积成纸面墨迹。

Common 里 `Particle` 保存位置、速度和编号，`PNUM` 默认 200。Buffer B 是状态更新：`propagate` 从源图像取亮度梯度 `getGrad`，混合随机扰动、梯度方向和法线方向，让粒子既贴着轮廓走，又保留手绘抖动。每帧还会重置少量粒子，避免所有笔尖最终卡死在同一区域。

Buffer A 把当前粒子与上一批粒子位置连成短线段，`sdLine/segDist` 负责计算像素到 stroke 的距离。Buffer C 将新线段和旧墨迹相加并缓慢衰减，Image pass 再反相、加纸张噪声和暗角。教学上要强调 stroke 的时间性：手绘感来自“笔尖连续移动的痕迹”，不是某个静态边缘公式。

## 后续复查重点

- 教学书中可与 `watercolor`、`tripney spears` 同列为媒体风格化，但本条主轴是粒子笔迹。
- 可补 pass 图：Buffer B 更新笔尖 -> Buffer A 栅格化线段 -> Buffer C 墨迹累积 -> Image 纸面合成。
- 前端可在源码入口优先展示 Buffer B 的 `propagate` 和 Buffer A 的 `segDist`。

## 质量审计记录

审计结论：这篇应归入 feedback drawing system / particle stroke stylization，而不是静态边缘检测滤镜。截图的圆珠笔线条来自粒子笔尖随时间游走、线段栅格化和墨迹反馈累积，源图只提供梯度导向。

教学手册中建议按 pass 讲：Common 定义 `Particle(pos, vel, idx)` 和粒子读写；Buffer B 的 `propagate` 用图像亮度梯度、法线方向、随机扰动和左右弯折更新笔尖；Buffer A 用 `sdLine/segDist` 连接当前/上一帧位置形成短笔画；Buffer C 把新笔画与历史墨迹相加并缓慢衰减；Image 再反相、加纸张噪声和暗角。这个案例能解释“手绘感来自时间过程，而不是一次性边缘公式”。

质量边界：源码为 CC BY-NC-SA 3.0，且性能受 `PNUM`、buffer 分辨率和反馈帧数影响。它依赖输入图像，换图后语义完全变化；前端可标为需要多帧收敛的反馈类 shader。
