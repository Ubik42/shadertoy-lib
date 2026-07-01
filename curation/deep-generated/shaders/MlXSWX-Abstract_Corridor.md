# Abstract Corridor

```yaml
id: MlXSWX
name: Abstract Corridor
author: Shane
source_url: https://www.shadertoy.com/view/MlXSWX
local_folder: assets/love-top-1000/000414-MlXSWX-Abstract_Corridor
render_sample: artifacts/render-samples/MlXSWX-Abstract_Corridor.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个由灰黑多边形岩面/金属面组成的抽象走廊，墙面像破碎三角网格，表面有大量细密划痕。黑色边界和强点光让它像低多边形洞穴、科幻隧道或碎裂水晶管道。

## 代码理解

单 Image pass。`path(z)` 让隧道中心沿 z 方向按正弦摆动；`map` 是方形隧道距离场，用 `max(abs(tun.x), abs(tun.y))` 得到方洞，并用 `surfFunc` 的 triangle noise 扰动墙面。地面通过 `min(n, p.y + FH)` 加入。

细节不是全部写进 SDF，而是 `doBumpMap` 用 tri-planar texture 做法线扰动。`calculateAO` 做环境遮蔽，`curve` 用周围 SDF 采样估计曲率，用来强化边和凹凸。主函数让相机沿 path 前进，两个点光源也沿同一路径同步。

## 重写简介

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

## 可复用技巧

- 隧道中心线 `path(z)` 应同时作用于相机、光源和距离场。
- 粗几何放 SDF，细划痕放 bump map，可以控制成本。
- 曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。

## 局限

- 场景是无限走廊，不含可分辨物体。
- 贴图输入对墙面质感影响很大。
- 高密度 bump 在低分辨率下容易闪烁。

