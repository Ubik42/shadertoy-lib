# Buoy

```yaml
id: XdsGDB
name: Buoy
author: TekF
source_url: https://www.shadertoy.com/view/XdsGDB
local_folder: assets/love-top-1000/000373-XdsGDB-Buoy
render_sample: artifacts/render-samples/XdsGDB-Buoy.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_buoy_ocean_interaction_quality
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

## 二次复查记录

这篇适合放在“水面与简单物体交互”的章节，和纯海面 shader 区分开。它的价值不在海浪有多物理，而在于把三类求交混合在一起：海面用高度场 raymarch，浮标用解析球相交，水面反射/折射再二次查询浮标。这样可以学习“水体遮挡物体、反射物体、折射物体”的最小实现。

`Waves()`、`WavesDetail()`、`WavesSmooth()` 是同一套旋转噪声波的三种分辨率。粗波用于 ocean distance field，细波用于 `OceanNormal()`，平滑低频波用于 `ComputeBoatTransform()`。后者在浮标附近采样中心、前后、左右五个水面高度，平均得到 `boatPosition`，用左右点差和前后点差构造 `boatRight/boatForward/boatUp`。这不是刚体/浮力模拟，但能让球体随局部浪面升降和倾斜，视觉上足够表达漂浮。

浮标本体 `TraceBoat()` 是球相交，`ShadeBoat()` 把世界点转到浮标局部坐标后，用 `abs(pos.y)`、`atan(pos.x,pos.z)` 和 smoothstep 画红黄黑条带，并加入高光、天空反射和 Fresnel 混合。水面 `TraceOcean()` 用 `OceanDistanceField(pos)=pos.y-Waves(pos)` march；`ShadeOcean()` 算细节法线后构造 reflectedRay 和 refractedRay，反射路径先看天空再查 `TraceBoat()`，折射路径从水下颜色开始，若打到浮标就用 `exp(-t)` 混入被水吸收后的浮标颜色，最后用 Fresnel 在透射和反射间混合。

它的独特亮点是教学上的组合完整性：同一画面里能看见物体在水面上方、下方、倒影和折射变形四种关系。局限是 `BoatToWorld()` 源码里三个分量都乘了 `dir.x`，实际主要使用的是 `WorldToBoat()`，说明这个 shader 是视觉 demo 取向；手册中应强调“局部采样估姿态 + 二次查询物体”这个方法，而不是把它当真实海洋或刚体浮力方案。

## 质量审计记录

这篇应归到“海面与简单物体交互 / 解析物体求交 / 反射折射二次查询”。本地样张中红黄黑浮标半浸在粗糙海面里，能同时看到水上主体、水下遮挡、反射和折射变形，和源码目标一致。

源码用 `Waves()`/`WavesDetail()`/`WavesSmooth()` 生成不同用途的海面高度。`ComputeBoatTransform()` 在浮标周围采样中心、前后、左右五个水面高度，构造局部姿态；`TraceBoat()` 用解析球求交，`ShadeBoat()` 在局部坐标中画条带材质；`TraceOcean()` raymarch 高度场水面，`ShadeOcean()` 再分别用反射 ray 和折射 ray 二次查询浮标，把水体吸收、Fresnel、天空反射混合起来。

教学上它的重点不是海浪模型多真实，而是“同一画面如何组织不同求交方式和遮挡关系”。源码标注 CC BY-NC-SA 3.0，可学习和非商用署名相同方式参考；前端分类应避免把它只放进普通海面或纯材质标签。
