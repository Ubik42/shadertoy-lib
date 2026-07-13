# Cellular Tiled Tunnel

```yaml
id: MscSDB
name: Cellular Tiled Tunnel
author: Shane
source_url: https://www.shadertoy.com/view/MscSDB
local_folder: assets/love-top-1000/000192-MscSDB-Cellular_Tiled_Tunnel
render_sample: artifacts/render-samples/MscSDB-Cellular_Tiled_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 简介

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

## 视觉理解

本地截图是一条铜橙色蜂窝隧道。墙面由大量带倒角的细胞块构成，沿隧道方向扭转收束；表面有高光、凹凸和暗部遮蔽，因此不是平面贴图，而是有厚度的程序表面。

视觉重点是“近似二阶 Voronoi 表面”的廉价构造：看起来像复杂 cellular/Voronoi 几何，但代码用可控的 tile routine 避免完整 3D 二阶 Voronoi 的高成本。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理用于 triplanar/bump 细节。`cellTile` 构造 cellular 距离，`cellTileID` 给局部 tile 编号，`map` 把 cellular 表面嵌入弯曲隧道，`path(z)` 控制隧道中心线，`trace` 做最多 96 步的 sphere tracing。

着色链路比较完整：`calcNormal` 从 SDF 采样法线，`doBumpMap` 用 `tex3D` 做三向投影凹凸，`calculateAO` 做环境遮蔽，末端再按 tile id 和纹理混合出铜色表面。代码注释明确说明它用几个球的最小距离组合去近似二阶 Voronoi 的 bevel 感。

### 教学拆解建议

- 标签建议：cellular tile、近似二阶 Voronoi、弯曲隧道、path 同步、triplanar bump、AO、曲率线。
- 可与真正 Voronoi shader 对照，说明视觉相似、成本差异和重复伪影。
- 教学中建议单列“距离循环只算必要信息，命中后再做材质”的优化原则。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个以廉价 3D cellular tile 近似二阶 Voronoi 的 raymarched 隧道。它把 cellular 距离场贴到弯曲 tunnel SDF 上，再用 bump、AO、雾化和暖色调色得到厚重的金属/陶瓷蜂窝通道。

学习要点：
- 用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。
- path(z) 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。
- 三向纹理投影适合给 SDF 表面加无 UV 的细节。
- tile id 可用于分块调色、随机材质和局部高光变化。

练习方向：
- 第一阶段实现廉价 `cellTile`。在重复立方体 tile 中布置少量球形距离，分别显示最近距离、次近距离、二者组合出的倒角块外观和 tile id。先看结构，不加隧道。
- 第二阶段与严格 3D Voronoi 对照。小尺寸实现完整邻域检查版本，记录邻域数量、视觉相似度、重复伪影和耗时。明确本例是成本受控的 cellular/Voronoi 近似。
- 第三阶段把 cellular 表面嵌入弯曲隧道。用统一 `path(z)` 同步隧道中心线、相机、lookAt 和灯光，再把 `cellTile` 起伏叠到管壁距离。调试转弯处几何和镜头是否错位。
- 第四阶段练习 raymarch 成本分层。循环中只算必要距离和粗结构，命中后再调用 `cellTileID` 做分块调色；三向纹理 bump、AO、曲率线、双光源和雾都放到命中之后。
- 第五阶段拆材质贡献。输出纯管壁、cellular 几何、cell id、tri-planar bump、AO/curve、完整铜色材质五张调试图，区分结构、纹理和雾化各自的贡献。
- 第六阶段写近似边界。记录重复 tile 规律、非严格 Voronoi 伪影和纹理依赖；把它归为视觉近似与 raymarch 成本控制案例，而不是 Voronoi 数学精确实现。
- 第七阶段做 tile 周期可见性测试。关闭雾、降低材质噪声、固定相机速度，观察重复 cell 何时暴露，再逐步加回扰动、调色和雾来隐藏模式。
- 第八阶段做隧道路径变体。直线、轻微弯曲、强弯曲、螺旋四种 path(z) 对照，检查相机同步和 cellular 表面在转弯处是否保持连续。
- 第九阶段迁移到其它表面。把 cellTile 表面从圆管改到平面墙、球面壳和方形管道，判断它是通用装饰材质还是只适合 tunnel 场景。

### 学习拆解与前端展示补充

- 这篇应作为 cheap cellular/Voronoi surface approximation 案例。前端要把近似 cellular tile 和严格 3D Voronoi 成本/视觉对照放在一起。
- 结构层要拆：最近距离、次近距离、倒角组合、cellTileID、tile 周期和重复伪影。
- Tunnel 层要显示 `path(z)` 同步：相机、lookAt、灯光、SDF 中心线和 cellular 表面在转弯处的连续性。
- 材质层要逐项开关：纯管壁、cellular 几何、cell id、tri-planar bump、AO/curve、铜色调色和雾。
- 前端展示建议：做成“Cellular Tiled Tunnel 成本取舍页”，包含 cellTile/真实 Voronoi 对照、路径同步图、材质分层、tile 周期可见性测试和纹理依赖提示。

## 其他信息

### 可复用技巧

- 用定制 cellular tile 替代完整 Voronoi，可显著降低实时三维表面的开销。
- `path(z)` 是隧道类 shader 的关键抽象，可同时驱动相机、灯光和 SDF 中心线。
- 三向纹理投影适合给 SDF 表面加无 UV 的细节。
- tile id 可用于分块调色、随机材质和局部高光变化。

### 局限

- 单 pass 中包含 tracing、AO、bump 和完整着色，阅读和移植成本较高。
- 近似 cellular tile 不是严格二阶 Voronoi，特定角度会出现重复结构。
- 外部纹理影响表面质感，换资源时需要复查 bump 强度和色阶。

### 二次复查记录

这条应放在“程序隧道与廉价 cellular/Voronoi 表面”章节。作者在注释里明确说明目标是模仿二阶 Voronoi 表面的外观，但避免在 raymarch 循环里做完整 3D Voronoi 的大量邻域检查。`cellTile` 只在可重复立方体 tile 中放置少量包裹球形距离，并通过最近和次近距离的组合得到倒角细胞块的感觉。

`map` 把这个 cellular 表面嵌入弯曲隧道。`path(z)` 同时影响距离场中心线、相机位置、lookAt 和灯光位置，因此隧道转弯时画面、光照和几何保持同步。`trace` 使用随距离放宽的命中阈值和 0.8 步长系数，是典型演示：为了实时效果接受少量精度损失，把预算留给表面 bump、AO、曲率线和双光源着色。

后半段的三向投影纹理与 `doBumpMap` 很适合教学。SDF 表面没有传统 UV，`tex3D` 根据法线权重混合三个平面采样，随后用灰度梯度扰动法线。`cellTileID` 只在命中后调用一次，用来给局部块赋色，这体现了一个重要优化原则：raymarch 循环里只做距离，材质 ID 和贵的视觉细节尽量放到命中之后。

### 质量审计记录

审计结论：这篇应归入 cheap cellular/Voronoi surface approximation / curved tunnel SDF / triplanar bump material。它的价值是用低成本 cell tile 近似二阶 Voronoi 表面，而不是实现严格 3D Voronoi。

教学手册中建议先讲作者的成本取舍：完整二阶 3D Voronoi 在 raymarch 循环里要做大量邻域检查；`cellTile` 只在可重复立方体 tile 内布置少量包裹球形距离，并用最近/次近距离组合出倒角细胞块外观。`map` 把这个表面扰动嵌进弯曲 tunnel：`path(z)` 控制中心线，`p.xy -= path(p.z)` 后计算管壁距离，再把 `(.5-sf)*.35` 叠成蜂窝起伏。命中后才调用 `cellTileID` 做块颜色，`tex3D`/`doBumpMap` 做无 UV 三向纹理 bump，`calculateAO` 和 `curve` 加深缝隙。

质量边界：源码未见明确许可证，且依赖 `iChannel0` 纹理塑造铜色/拉丝细节。学习书中应把它作为“视觉近似与 raymarch 成本控制”的案例，并明确近似 tile 会出现重复规律和非严格 Voronoi 伪影。
