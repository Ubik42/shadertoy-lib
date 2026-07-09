# Abstract Corridor

```yaml
id: MlXSWX
name: Abstract Corridor
author: Shane
source_url: https://www.shadertoy.com/view/MlXSWX
local_folder: assets/love-top-1000/000414-MlXSWX-Abstract_Corridor
render_sample: artifacts/render-samples/MlXSWX-Abstract_Corridor.png
deep_status: reviewed_visual_and_code_path_tunnel_triplanar_bump_quality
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

## 二次复查记录

这篇适合放在“隧道路径 / 粗几何 + 细 bump”的章节。它的结构很清楚：SDF 只负责一个随 z 摆动的方形隧道和地面，视觉复杂度主要交给 triangle noise、tri-planar bump、曲率和点光源。

`path(z)` 是统一坐标骨架。隧道中心、相机、lookAt 和两个 light position 都用同一个 path 偏移，所以镜头沿走廊前进时，几何、视线和灯光保持一致。如果只移动相机而不把 SDF 也绑定到 path，会出现镜头穿墙或光源漂移。

`map(p)` 用 `abs(p.xy-path(p.z))` 得到相对隧道中心的横截面，再用 `max(tun.x,tun.y)` 构造方形管道距离；`surfFunc()` 的 triangle noise 扰动墙面距离，地面则用 `min(n, p.y + FH)` 合入。这是“粗几何在 SDF，表面破碎在函数扰动”的路线。

细节主要来自 shader 后段。`doBumpMap()` 用 tri-planar texture 采样计算法线扰动，墙和地面分别使用不同纹理；`calculateAO()` 采样法线方向估计遮蔽；`curve()` 用四点采样估计局部曲率，强化硬边、裂缝和低多边形感。最终材质复杂度远高于几何复杂度。

手册中可把它作为隧道类 shader 的工程模板：定义 path，同步相机/光源/几何；SDF 保持低成本；用 bump、AO、curvature 和雾处理表面。它比直接把所有裂纹写进 SDF 更稳定，也更容易换美术风格。

## 后续复查重点

- 可抽取“path(z) 同步相机、灯光和场景”的技术页。
- 与 `Abstract Corridor` 类隧道、地铁、飞行通道条目建立对照。
- 前端源码重点跳转 `path()`、`map()`、`doBumpMap()`、`curve()`。

## 质量审计记录

这篇应归到“路径隧道 / 粗 SDF + tri-planar bump / 曲率线框感”。它不是可语义编辑的建筑走廊，也不是纯纹理效果；几何主体是沿 `path(z)` 摆动的方形管道，破碎网格感来自 triangle noise、贴图 bump 和曲率后处理。

源码的结构很适合教学。`path(z)` 同时驱动相机、lookAt、两个光源和隧道中心；`map()` 用 `abs(p.xy-path(p.z))` 和 `max(tun.x,tun.y)` 构造方形 tunnel，再用 `surfFunc()` 的 triangle noise 扰动墙面。命中后 `doBumpMap()` 对墙面和地面分别做 tri-planar texture bump，`calculateAO()` 和 `curve()` 补遮蔽与硬边读感，最后用曲率再次压出黑色裂缝/网格线。

它的学习价值在工程分层：低成本 SDF 提供可 march 的主体空间，纹理和曲率提供细节。源码没有明确标准许可证声明，且依赖两张纹理输入；复用时应先抽象 path/tunnel/bump/curvature 结构，而不是直接搬整段。
