# Desert Canyon

```yaml
id: Xs33Df
name: Desert Canyon
author: Shane
source_url: https://www.shadertoy.com/view/Xs33Df
local_folder: assets/love-top-1000/000293-Xs33Df-Desert_Canyon
render_sample: artifacts/render-samples/Xs33Df-Desert_Canyon.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条暖色沙岩峡谷，前景有粗糙岩石纹理，中景有岩桥和洞口，远处被雾气淡化。整体像低空穿过干燥峡谷，日光从一侧打来，暗部仍保留沙岩细节。

## 代码理解

单 Image pass。场景由 `path(z)` 控制，它用两组不同频率和振幅的正弦函数决定峡谷/隧道中心线。`map` 先做一个带正弦起伏的地表高度，再把点的 `xy` 减去 `path(p.z)`，得到沿 z 方向弯曲的局部隧道坐标。隧道项 `tnl` 和地形项 `d` 用 smooth max 合并，因此峡谷会自然切入丘陵。

追踪使用 `logBisectTrace`，先按距离推进，一旦符号跨越但没直接命中，就在前后区间里做二分。这适合这种带洞穴、岩面凹凸、细节贴图的“顽固表面”。命中后通过三平面纹理 bump 给岩石增加颗粒，用 soft shadow、曲率、AO 和 sky/fog 做日间峡谷光照。

## 重写简介

一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡谷质感。

## 可复用技巧

- 对“沿路径延伸”的洞穴/峡谷，可以先用 `path(z)` 把空间变成局部隧道坐标。
- 地面高度场和隧道距离场用 smooth max 融合，能得到自然切入感。
- 符号跨越后的二分修正很适合有凹凸细节的 SDF/高度混合场。
- 沙岩质感主要来自三平面 bump、曲率暗化和低频地形起伏的叠加。

## 局限

- 源码含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 许可声明；复用要遵守非商业和相同方式共享要求。
- 场景是假想峡谷，作者也说明并不遵守真实物理地质。
- 路径和相机绑定较紧，想做自由漫游需要重构 `path` 与 camera。

