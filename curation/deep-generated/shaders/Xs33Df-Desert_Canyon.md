# Desert Canyon

```yaml
id: Xs33Df
name: Desert Canyon
author: Shane
source_url: https://www.shadertoy.com/view/Xs33Df
local_folder: assets/love-top-1000/000293-Xs33Df-Desert_Canyon
render_sample: artifacts/render-samples/Xs33Df-Desert_Canyon.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_path_canyon_log_bisection_quality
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

## 二次复查记录

这篇适合放在“沿路径挖洞的地貌 SDF/heightfield 混合”章节。它和 `Canyon` 这类平面高度场不同，核心是用 `path(z)` 把空间弯成一条可飞行的峡谷/隧道，再把隧道距离与地面高度 smooth max 融合。这样同一套场景既有开阔地面，也有被侵蚀出的洞口和岩桥。

`map(p)` 先生成一个带起伏的地形项 `d`，然后执行 `p.xy -= path(p.z)`，把世界点转换到沿 z 前进的局部隧道坐标。`tnl` 类似椭圆隧道距离，包含半径、局部纹理和高度扰动；`smaxP(d, tnl, 2.)` 把地表和隧道做平滑最大，得到“地表被洞穴切开”的效果，而不是两个形体硬相交。

追踪使用 `logBisectTrace()`。它先按距离推进，但遇到符号跨越或复杂表面时，会在上一个距离和当前距离之间二分修正。这对带三平面 bump、凹凸岩石和非严格 SDF 的峡谷很关键，因为单纯 sphere tracing 容易穿过薄洞口或卡在噪声表面。

着色层用三平面纹理 bump 增加沙岩颗粒，`curve()` 用邻域距离估计曲率并压暗缝隙，`softShadow()` 和 AO 给岩壁遮蔽，远处再用 sky/fog 淡出。手册中可把它和 `MdBGzG Canyon` 对照：本篇重在路径隧道和 log-bisection，`MdBGzG` 重在高度地形和纹理 footprint。

## 质量审计记录

这篇应放在“沿路径挖洞的峡谷/隧道地貌”。它不是平面高度场的普通山谷，而是用 `path(z)` 把空间转换到一条弯曲通道的局部坐标，再把通道距离场与地面高度场平滑融合。

`map()` 先生成地形项 `d = p.y + h*6`，随后 `p.xy -= path(p.z)` 得到沿 z 前进的局部隧道坐标。`tnl` 表示椭圆隧道/洞口距离，并加入纹理和噪声扰动；`smaxP(d, tnl, 2.)` 把地面和隧道 smooth max 合并，形成岩桥、洞口和沙岩峡谷。

`logBisectTrace()` 是本篇核心差异。它先按距离推进，一旦检测到符号跨越，就在上一点与当前点之间二分修正。对于这种混合高度、纹理 bump 和非严格 SDF 的顽固表面，比单纯 sphere tracing 更稳。

源码声明 Creative Commons BY-NC-SA 3.0，且 log-bisection 片段来自 nimitz 的同许可来源。知识库可做本地学习分析，直接复用需要遵守非商业与相同方式共享要求。
