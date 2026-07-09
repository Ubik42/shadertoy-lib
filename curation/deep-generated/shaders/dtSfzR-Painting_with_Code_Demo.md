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

## 二次复查记录

这条应放进“2D 程序绘画与分层插画”章节。它完全绕开 raymarch 和 3D 几何，用绘画函数组织画面：天空渐变、云层、四层山、田地底色、九层向日葵 field。手册中适合用它提醒学习者，shader 不一定都要从光线和空间开始，也可以像画布一样从背景到前景逐层覆盖。

向日葵的局部结构很完整。`DrawSunFlower` 先用向量 stroke 画茎和叶，再把花头转成极坐标，`DrawPetals` 在角度方向用 `fract/floor` 重复花瓣，最后用多个半径 smoothstep 混出花盘。每朵花的 seed 影响叶片方向、花瓣偏移和内部噪声，所以重复 field 不会像直接复制贴图。

景深感来自多层 tiling 和 offset。`DrawSunFlowerField` 被调用多次，远处使用更高 tiling、更小 flower repetition，近处逐渐变成低 tiling 大花；山脉用 concatenated triangular waves 和不同移动速度做出视差层；云和纸面颗粒来自同一张噪声纹理，统一画面质感。这是很好的“程序插画不是一个公式，而是一套分层绘制系统”的案例。

## 后续复查重点

- 标签建议：2D 程序绘画、分层插画、极坐标花瓣、重复花田、三角波山脉、噪声纸感。
- 手册中应把它放在 raymarch 之外，作为 shader 绘画路径的完整样本。
- 可与 SDF 2D 图形区分：本条更像 painterly compositing pipeline。

## 质量审计记录

审计结论：这篇应归入 procedural 2D illustration / painterly compositing pipeline。它的技术主线是画布式分层绘制，不是 raymarch、SDF 场景或真实植物建模。

教学手册中建议把它拆成“背景到前景”的绘画系统：sky gradient 和噪声纸感打底，`DrawCloudLayer` 用拼接正弦云形覆盖天空，`DrawMountain` 用 concatenated triangular waves 形成多层山脉，field base color 先铺远近色块，随后 9 次 `DrawSunFlowerField` 以不同 tiling/offset/速度叠出花田。局部花朵则由 `DrawSunFlower` 管理茎叶、极坐标花瓣和花盘层次。

质量边界：依赖一张噪声纹理；源码未见明确许可证，但 `shader.json` 提供了作者的 presentation/blog 来源。它适合教学程序插画的组织方式和重复层次，不适合学习可旋转 3D 场景、真实光照或通用植物资产生成。
