# Tileable Water Caustic

```yaml
id: MdlXz8
name: Tileable Water Caustic
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdlXz8
local_folder: assets/love-top-1000/000505-MdlXz8-Tileable_Water_Caustic
render_sample: artifacts/render-samples/MdlXz8-Tileable_Water_Caustic.png
deep_status: reviewed_visual_and_code_tileable_caustic_texture_quality
```

## 视觉判断

本地截图可信。画面是蓝色水底焦散纹理：明亮线条在水面般的扭曲区域交汇，整体可作为循环纹理。

## 代码理解

单 Image pass，无输入。代码来自 GLSL sandbox 水波扰动思路，作者改成 tileable。关键是把 uv 映射到 `mod(uv*TAU, TAU)-250.0`，在周期域内进行 5 次迭代。每次用当前 `i` 的 sin/cos 更新扰动坐标，再把距离倒数累加到 `c`。最后 `1.17 - pow(c,1.4)` 反转并增强对比，`pow(abs(c),8.0)` 产生细亮焦散线。

`SHOW_TILING` 宏可以把 uv 放大到 2x2 并闪烁 tile 边界，用来验证无缝性。

## 重写简介

一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。

## 可复用技巧

- 周期域 `mod(uv*TAU, TAU)` 是做无缝动画纹理的关键。
- 少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。
- 高次幂压暗底色、突出亮线，非常适合焦散。
- 加 tile 边界调试宏可以快速验证是否真正无缝。

## 局限

- 不是物理光线焦散模拟，没有真实水面法线/折射。
- 只有 2D 纹理效果，不包含水体深度。
- 参数少但风格固定，变化范围有限。

## 二次复查记录

这篇适合放在“可平铺程序纹理 / 焦散近似”的短案例。它不是水体渲染，也不追踪真实折射光线，而是生成一张可以循环播放的 2D 蓝色焦散纹理。它的教学价值在于：用极少代码说明怎样让三角函数扰动在 tile 边界处闭合。

无缝性的关键是 `p = mod(uv*TAU, TAU)-250.0`。`uv` 先进入 0 到 `TAU` 的周期域，后续 `sin()` / `cos()` 都在这个周期坐标上运行，因此左右、上下边界天然相接。`SHOW_TILING` 分支把 uv 放大到 2x2 并用黄色边界闪烁验证 tile seam，是非常实用的调试手段。

焦散线来自 5 次迭代。每次根据时间和上一轮 `i` 生成新的扰动坐标，再把一个距离倒数加到 `c`。这些倒数项会在局部形成非常尖的亮线，最后 `1.17 - pow(c,1.4)` 反转对比，`pow(abs(c),8.0)` 把大部分区域压暗，只保留高能细线。

这篇适合和真实水面条目区分：海面 shader 通常要法线、反射、折射、Fresnel、天空反射和深度雾；本篇只负责“水光投影纹理”。在游戏或网页里，它更适合作为贴花、投影纹理、池底 emissive mask 或后处理 overlay。

手册中可把它放在 2D procedural texture 路线里，前置知识是 `mod`、周期函数、距离反比和高次幂对比增强。它也是解释“看起来像物理现象，但算法是视觉近似”的好样本。

## 后续复查重点

- 可补一张 `SHOW_TILING` 打开状态的本地预览。
- 与水体、玻璃和折射章节建立“焦散纹理 vs 真实折射”的对照。
- 源码跳转重点为 `mod(uv*TAU, TAU)` 和 `MAX_ITER` 循环。

## 质量审计记录

本轮复核把它稳定归入“可平铺 2D 程序纹理 / 水下焦散”。样张是单张蓝色焦散贴图效果；源码没有水面法线、折射光线、深度或体积，只在周期三角函数域里合成亮线。

学习价值在无缝性和对比增强。`p = mod(uv*TAU, TAU)-250.0` 把屏幕 uv 放进周期域，`MAX_ITER` 循环用 sin/cos 迭代扰动坐标并累加距离倒数，最后 `pow(abs(c),8.0)` 压暗大面积底色、保留焦散高光线。`SHOW_TILING` 分支是很好的 seam 调试模板。

本地源码未见明确开源许可文本；知识库中按学习分析记录。它应作为水体章节的辅助贴图条目，而不是完整海面/水体渲染案例。
