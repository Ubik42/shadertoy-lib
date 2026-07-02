# Tileable Perlin-Worley 3D

```yaml
id: 3dVXDc
name: Tileable Perlin-Worley 3D
author: piyushslayer
source_url: https://www.shadertoy.com/view/3dVXDc
local_folder: assets/love-top-1000/000180-3dVXDc-Tileable_Perlin-Worley_3D
render_sample: artifacts/render-samples/3dVXDc-Tileable_Perlin-Worley_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个噪声诊断面板，被蓝色竖线分成五列。左侧是 Perlin-Worley，后面三列是不同频率的 Worley FBM，最右列是通过重映射得到的云形状遮罩。它不是完整云景，而是体积云纹理生成流程的可视化。

## 代码理解

Common 是核心，包含 tileable 版本的 `gradientNoise`、`worleyNoise`、`perlinfbm`、`worleyFbm` 和 `remap`。tileable 的关键是对网格点和 neighbor id 使用 `mod(..., freq)`，让三维噪声在频率周期处闭合。

Buffer A 把 3D 噪声的一个切片写进 RGBA：`r` 是 Perlin-Worley，`g/b/a` 是三档 Worley FBM。鼠标 y 方向选择 `128` 层切片之一。Image pass 读取 Buffer A，把五种结果横向排列：第一列显示 `r`，中间三列显示 `g/b/a`，最后用 `wfbm` 重映射 `perlinWorley` 并加 coverage 阈值，模拟 GPU Pro / Horizon Zero Dawn 风格的体积云 shape texture。

## 重写简介

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

## 可复用技巧

- 3D 噪声要可平铺，哈希取样点必须按频率周期 `mod`。
- 体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。
- 诊断 shader 应直接并排展示中间通道，方便调参。
- 鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

## 局限

- 这里展示的是噪声切片，不包含真实体积 raymarch 和光照。
- Shadertoy 只有 2D buffer，不能直接替代生产管线中的 3D texture asset。
- 频率、coverage 和 remap 阈值固定，作为云系统还需要天气图、高度剖面和光照模型。
