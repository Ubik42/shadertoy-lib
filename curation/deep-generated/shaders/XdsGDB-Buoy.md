# Buoy

```yaml
id: XdsGDB
name: Buoy
author: TekF
source_url: https://www.shadertoy.com/view/XdsGDB
local_folder: assets/love-top-1000/000373-XdsGDB-Buoy
render_sample: artifacts/render-samples/XdsGDB-Buoy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一只红黄黑相间的圆形浮标漂在海面上。海面有起伏、反射和折射，浮标下半部分被水面遮挡并产生水中变形，整体重点是物体与程序海洋的交互。

## 代码理解

单 Image pass，但同时做了 ocean raymarch 和 sphere raytrace。`Waves` 用多层旋转噪声构造海面高度，`WavesDetail` 给近处法线增加细节。`ComputeBoatTransform` 在浮标附近采样五个水面点，估算浮标的位置、right/forward/up，从而让浮标跟随浪面倾斜。

浮标本体用 `TraceBoat` 做球相交，`ShadeBoat` 根据局部坐标画红黄分区、黑色带和高光，并加入类似塑料/半透明材质的光照。海面由 `OceanDistanceField` 和 `TraceOcean` 追踪，`ShadeOcean` 合成反射、折射、菲涅尔、泡沫和浮标在水面的倒影/折射。最终主逻辑比较海面和浮标命中的距离，选择最近表面并混合天空。

## 重写简介

一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。

## 可复用技巧

- 漂浮物不必做刚体模拟，采样周围水面高度就能估算姿态。
- 水面渲染要同时处理反射、折射和被水遮挡的物体颜色。
- 球体/简单物体用解析相交，海面用 raymarch，可以混合不同求交方式。

## 局限

- 浮标是球形近似，绳索、锚点和真实浮力没有模拟。
- 海浪是视觉噪声高度场，不是 Navier-Stokes 或谱浪。
- 单 pass 中水、物体、反射逻辑耦合较紧，后续拆分会更适合复用。

