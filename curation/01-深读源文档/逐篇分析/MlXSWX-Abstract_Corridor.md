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

## 简介

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

## 视觉理解

截图是一个由灰黑多边形岩面/金属面组成的抽象走廊，墙面像破碎三角网格，表面有大量细密划痕。黑色边界和强点光让它像低多边形洞穴、科幻隧道或碎裂水晶管道。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`path(z)` 让隧道中心沿 z 方向按正弦摆动；`map` 是方形隧道距离场，用 `max(abs(tun.x), abs(tun.y))` 得到方洞，并用 `surfFunc` 的 triangle noise 扰动墙面。地面通过 `min(n, p.y + FH)` 加入。

细节不是全部写进 SDF，而是 `doBumpMap` 用 tri-planar texture 做法线扰动。`calculateAO` 做环境遮蔽，`curve` 用周围 SDF 采样估计曲率，用来强化边和凹凸。主函数让相机沿 path 前进，两个点光源也沿同一路径同步。

### 教学拆解建议

- 可抽取“path(z) 同步相机、灯光和场景”的技术页。
- 与 `Abstract Corridor` 类隧道、地铁、飞行通道条目建立对照。
- 前端源码重点跳转 `path()`、`map()`、`doBumpMap()`、`curve()`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个抽象破碎隧道 raymarch。它用随 z 摆动的方形管道 SDF 生成走廊，用 triangle noise 破坏墙面，用 tri-planar bump、AO 和曲率高光伪造低多边形网格/岩面质感，最后用跟随相机的点光源照亮隧道。

学习要点：
- `path(z)` 是隧道类 shader 的坐标骨架：相机、lookAt、光源和 SDF 中心必须同步沿它移动。
- 粗几何保持简单，方形管道和地面由 SDF 表达；墙面破碎感由 triangle noise、bump 和曲率补充。
- Tri-planar bump 适合没有稳定 UV 的隧道/岩面，可以用贴图在三轴投影后扰动法线。
- 曲率采样能把局部凹凸、裂缝和低多边形硬边压出来，让抽象隧道更有网格/岩面读感。
- 这种分层比把所有划痕写进距离场更稳定：march 成本低，材质细节可替换，风格更容易重调。

练习方向：
- 第一阶段写统一 `path(z)`，同步驱动相机、lookAt、两个点光和隧道中心。用调试线显示当前 z 截面，先避免镜头穿墙、光源漂移和场景中心不同步。
- 第二阶段 SDF 只做方形管道、地面和少量粗裂缝，墙面破碎先用 triangle noise 扰动距离，再把细划痕交给 tri-planar bump。对比“几何裂缝”和“表面划痕”的成本差异。
- 第三阶段单独显示 triangle noise、粗距离扰动和最终距离，观察墙面破碎如何从规则方形管道过渡到抽象岩面。先看距离层，后面材质层才不会掩盖问题。
- 第四阶段可视化 `curve()` 曲率、AO、原始 normal、bump normal 和最终 normal，确认低多边形裂缝感主要来自后段表面包装，而不是距离场里塞满细节。
- 第五阶段做一版关闭 bump/curvature 的走廊，再逐项打开 AO、bump、曲率、雾和后期调色，记录每层对岩面、网格感和空间深度的贡献。
- 第六阶段把方形管道改成圆形、六边形或扭曲矩形，验证同一个 path/bump/curvature 框架能换几何主体。保留 path 与材质层不变，观察主体几何替换成本。
- 第七阶段做相机速度与光源跟随实验：慢速巡视、快速飞行、光源滞后三版。隧道类 shader 的空间可信度很依赖 path、相机和光源是否同步。
- 第八阶段教学中把它归为“路径隧道 + 表面包装”案例，和真实建筑场景区分；可复用的是 path 同步、tri-planar bump 和曲率增强，不是具体无限走廊造型。

### 学习拆解与前端展示补充

- 这篇应作为路径隧道 + 表面包装案例。前端要把 `path(z)` 同步相机、lookAt、光源和 SDF 中心的关系画出来。
- 距离层要拆：方形 tunnel、地面、triangle noise 扰动、粗距离和最终 map；先看灰模再看材质。
- 表面层要可开关：原始 normal、bump normal、tri-planar 纹理、AO、curve 曲率、雾和后期调色。
- 同步失效要做负例：只动相机不动 SDF、光源不跟随 path、相机速度过快导致穿墙或高频闪烁。
- 前端展示建议：做成“Abstract Corridor 路径隧道页”，包含 path 同步图、距离/材质分层、curve 热力图、bump 关闭对照、几何截面替换和纹理依赖提示。

## 其他信息

### 可复用技巧

- 隧道中心线 `path(z)` 应同时作用于相机、光源和距离场。
- 粗几何放 SDF，细划痕放 bump map，可以控制成本。
- 曲率函数很适合给抽象 SDF 增加“网格/硬边”读感。

### 局限

- 场景是无限走廊，不含可分辨物体。
- 贴图输入对墙面质感影响很大。
- 高密度 bump 在低分辨率下容易闪烁。

### 二次复查记录

这篇适合放在“隧道路径 / 粗几何 + 细 bump”的章节。它的结构很清楚：SDF 只负责一个随 z 摆动的方形隧道和地面，视觉复杂度主要交给 triangle noise、tri-planar bump、曲率和点光源。

`path(z)` 是统一坐标骨架。隧道中心、相机、lookAt 和两个 light position 都用同一个 path 偏移，所以镜头沿走廊前进时，几何、视线和灯光保持一致。如果只移动相机而不把 SDF 也绑定到 path，会出现镜头穿墙或光源漂移。

`map(p)` 用 `abs(p.xy-path(p.z))` 得到相对隧道中心的横截面，再用 `max(tun.x,tun.y)` 构造方形管道距离；`surfFunc()` 的 triangle noise 扰动墙面距离，地面则用 `min(n, p.y + FH)` 合入。这是“粗几何在 SDF，表面破碎在函数扰动”的路线。

细节主要来自 shader 后段。`doBumpMap()` 用 tri-planar texture 采样计算法线扰动，墙和地面分别使用不同纹理；`calculateAO()` 采样法线方向估计遮蔽；`curve()` 用四点采样估计局部曲率，强化硬边、裂缝和低多边形感。最终材质复杂度远高于几何复杂度。

手册中可把它作为隧道类 shader 的工程模板：定义 path，同步相机/光源/几何；SDF 保持低成本；用 bump、AO、curvature 和雾处理表面。它比直接把所有裂纹写进 SDF 更稳定，也更容易换美术风格。

### 质量审计记录

这篇应归到“路径隧道 / 粗 SDF + tri-planar bump / 曲率线框感”。它不是可语义编辑的建筑走廊，也不是纯纹理效果；几何主体是沿 `path(z)` 摆动的方形管道，破碎网格感来自 triangle noise、贴图 bump 和曲率后处理。

源码的结构很适合教学。`path(z)` 同时驱动相机、lookAt、两个光源和隧道中心；`map()` 用 `abs(p.xy-path(p.z))` 和 `max(tun.x,tun.y)` 构造方形 tunnel，再用 `surfFunc()` 的 triangle noise 扰动墙面。命中后 `doBumpMap()` 对墙面和地面分别做 tri-planar texture bump，`calculateAO()` 和 `curve()` 补遮蔽与硬边读感，最后用曲率再次压出黑色裂缝/网格线。

它的学习价值在工程分层：低成本 SDF 提供可 march 的主体空间，纹理和曲率提供细节。源码没有明确标准许可证声明，且依赖两张纹理输入；复用时应先抽象 path/tunnel/bump/curvature 结构，而不是直接搬整段。
