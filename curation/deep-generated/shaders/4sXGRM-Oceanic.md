# Oceanic

```yaml
id: 4sXGRM
name: Oceanic
author: frankenburgh
source_url: https://www.shadertoy.com/view/4sXGRM
local_folder: assets/love-top-1000/000324-4sXGRM-Oceanic
render_sample: artifacts/render-samples/4sXGRM-Oceanic.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_ocean_cloud_godrays_quality
```

## 视觉判断

截图是一片强阳光下的海面和云层。水面有远近尺度不同的波纹、银白色反光和透视压缩，地平线附近有淡蓝雾气，上方云层厚而亮，整体是早期但完整的程序海洋/天空渲染。

## 代码理解

单 Image pass。`water` 是海面高度函数：从 `waterlevel` 开始，叠加几组方向不同的正弦大浪，再用 fbm/noise 和多层扰动生成小波。`trace_fog` 做高度云的多层切片采样，沿光线在多个高度层用 fbm 估计云密度，并返回云遮挡/透过率。

`trace` 同时处理两件事：一边沿视线寻找与海面高度场的交点，一边在远距离、朝太阳方向的射线段里累计 god rays。主函数用移动相机穿越海面，若没有打到水就渲染天空、太阳和云；打到水后估算法线，反射天空/太阳/云层颜色，并把水体颜色、雾、云阴影和太阳高光混合起来。

## 重写简介

一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。

## 可复用技巧

- 海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。
- 高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。
- 寻水面交点时顺手累积 god rays，可以让单 pass 海景更丰富。
- 水面反射不必采样真实环境贴图，程序天空和云函数就能闭环。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接进入可训练/商用语料；可作为本地学习笔记。
- 海面高度场不是物理波谱，近景波形和真实海浪仍有差距。
- 所有效果压在单 pass 里，后续复用时应拆成 water、cloud、trace、lighting 模块。

## 二次复查记录

这篇适合放在“单 pass 海洋天空闭环”的章节。它比单独的海面函数更完整：海面、天空、云层、太阳反射、远雾和 god rays 都在同一个 Image pass 中互相查询。教学重点是如何让水面反射的天空/云和天空本身来自同一套程序函数，从而避免贴图环境不一致。

`water(p)` 从基础 waterlevel 开始，叠加多组方向不同的大尺度正弦波，再用 fbm 和时间位移制造小波。它不是物理波谱，但有足够的频率层次：远处大形给地平线起伏，近处小波给高光闪烁。水面法线通过对 `water(wpos.xz±diff)` 做差分得到。

`trace_fog()` 是高度云切片。它沿云层高度遍历少量 layer，用 fbm 得到 cloud alpha，并用 layer 累积近似云遮挡和透过率。`trace()` 寻找海面交点时还会在特定距离、朝太阳方向的射线段累计 fog/god rays。这样水面追踪和大气效果不是两个完全分开的 pass，而是在同一段 ray 里共享距离与太阳方向。

命中水面后，主函数反射 ray，重新查询天空、云遮挡和太阳方向，得到水面反射、高光、云阴影和远雾；未命中水面时则直接渲染天空和云。手册中可把它和 `Seascape` 对照：`Seascape` 更经典地强调海浪高度场和色彩，`Oceanic` 更适合学习海面与高度云/god rays 的单 pass 合成。

## 质量审计记录

这篇应归入“单 pass 海洋 + 高度云 + god rays”。它的海面并非物理波谱，云也不是完整体积散射；真正价值在于把水面高度场、程序天空、云遮挡、太阳方向、反射和远雾放进同一个闭环中。

`water(p)` 用多组方向不同的正弦大浪叠加 fbm 与小尺度扰动，提供远近两层波形。`trace()` 一边寻找海面交点，一边在远距离、朝太阳方向的 ray 段里累积 god rays。`trace_fog()` 用多层高度 slice 估算云密度和透过率，命中水面后再用反射方向查询云/天空，形成水面反光与天空一致的效果。

教材里适合把它拆为“高度场海面 / 高度云切片 / 寻交时累计大气效果 / 水面反射闭环”。和 `Seascape` 相比，它在海浪形态上不一定更经典，但更适合作为水天一体合成的早期完整样本。

源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，且部分 noise/raymarch 思路来自 IQ。知识库可做本地学习分析，商用或训练复用要按许可限制处理。
