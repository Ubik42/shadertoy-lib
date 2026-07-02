# Painting with Code Demo

```yaml
id: dtSfzR
name: Painting with Code Demo
author: ircss
source_url: https://www.shadertoy.com/view/dtSfzR
local_folder: assets/love-top-1000/000176-dtSfzR-Painting_with_Code_Demo
render_sample: artifacts/render-samples/dtSfzR-Painting_with_Code_Demo.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张程序绘制的向日葵风景：前景是密集花田，中景有蓝绿色山峦，远处是蓝天白云和雪山。画面不是 raymarch，而是分层 2D 绘画函数叠加出来的扁平插画。

## 代码理解

单 Image pass，输入一张纹理用于给天空、山、花和田地添加纸面/噪声质感。代码像演示课件，前半部分定义绘画 primitive：线段、半向量 stroke、茎叶、花瓣、向日葵、云层、山脉和花田。

`DrawSunFlower` 先画茎和两片叶，再把局部坐标转成极坐标，用 `DrawPetals` 画两层花瓣，最后用几个半径 smoothstep 混出花盘颜色。`DrawSunFlowerField` 对横向 UV 做 fract/floor repetition，用 seed 随机偏移和缩放每朵花。`mainImage` 从 sky gradient 开始，叠加多层云、多层三角波山脉、field base color，再以不同 tiling 和 offset 调用多次 `DrawSunFlowerField`，形成从远到近的花田密度。

## 重写简介

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

## 可复用技巧

- 程序绘画适合按画面层级组织函数，而不是按物理对象组织。
- 花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。
- 远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。
- 外部噪声纹理少量混入每一层，可以统一画面质感。

## 局限

- 构图固定，主要服务演示和插画，不适合自由相机。
- 函数名清晰但参数很多，艺术调参仍然是手工过程。
- 依赖纹理输入提供颗粒感；缺失纹理时画面会更平。
