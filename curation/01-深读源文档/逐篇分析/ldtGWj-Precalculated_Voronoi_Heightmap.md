# Precalculated Voronoi Heightmap

```yaml
id: ldtGWj
name: Precalculated Voronoi Heightmap
author: Shane
source_url: https://www.shadertoy.com/view/ldtGWj
local_folder: assets/love-top-1000/000237-ldtGWj-Precalculated_Voronoi_Heightmap
render_sample: artifacts/render-samples/ldtGWj-Precalculated_Voronoi_Heightmap.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

## 视觉理解

截图是一整块高细节岩石/矿物表面：灰蓝石头带红色裂缝和黄绿高光，凹凸明显，像把程序化 heightmap 当成近距离石材来渲染。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 预先生成 heightmap。`voronoi(p)` 是 2D 二阶 Voronoi 的整理版，最终高度把多尺度 Voronoi 相加：大尺度主石块、中尺度破碎、小尺度裂纹/颗粒一起组成纹理。预计算到 buffer 后，Image pass 每帧只需采 heightmap。

Image pass 的 `heightMap(p)` 从 buffer 取高度，`map(vec3 p)` 把一个 XY 平面按高度向 z 方向抬起，形成可 raymarch 的近景表面。命中后用四面体差分求 normal，用 `tex3D` 做 tri-planar blending 取纹理，结合曲率 `curve`、AO、Fresnel、specular 和衰减光照，做出石头的裂缝暗部和闪亮边缘。

### 教学拆解建议

- 教学书中和 Texture Better Filtering、terrain heightfield、Voronoi pattern 交叉引用。
- 可补“Buffer A 预计算 heightmap -> Image pass heightfield raymarch”的数据流图。
- 前端标签建议补 precalculated-heightmap、tileable-voronoi、triplanar-material。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

学习要点：
- 这条是“重程序纹理预计算 -> heightfield raymarch -> 近景材质着色”的工作流样本。
- Buffer A 用 tileable 二阶 Voronoi、多尺度混合和分辨率标记生成可重复 heightmap。
- Image pass 手动 `fract` 采样 heightmap，并把 XY 平面沿 z 方向抬起成可追踪高度场。
- 四面体法线、AO、Nimitz curvature 和 tri-planar 纹理共同把高度图变成有深沟和矿物边缘的表面。
- 它是局部近景材质表面，不是大地形系统；扩展时还需要 LOD、mipmap 和跨 tile 连续性。

练习方向：
- 写一个 Buffer A 预计算 heightmap，先只输出 tileable Voronoi 二阶距离差，并用 `fract/mod` 验证边界可重复。这个阶段只看高度，不加入材质和 raymarch。
- 叠加大尺度石块、中尺度破碎、小尺度颗粒三层高度，并输出每一层贡献和最终混合结果。练习中标清每层控制的是主块面、裂缝还是矿物颗粒。
- 在 Image pass 把 heightmap 作为 z 向位移平面 raymarch，比较“每次实时计算 Voronoi”和“采预计算 buffer”的采样成本。这个对照能说明为什么重程序纹理适合先烘到 buffer。
- 加入四面体法线、AO 和 curvature 暗化，观察裂缝暗部如何增强。先输出 normal/AO/curvature 三张调试图，再做最终矿物材质。
- 用 tri-planar 纹理或程序色带替换纯色材质，整理 heightmap 与表面着色的分工：heightmap 负责凹凸结构，材质层负责色相、边缘高光和表面颗粒。
- 做初始化和 resize 测试。改变分辨率或清空 Buffer A，检查 heightmap 是否重新预计算、是否出现旧帧残留。预计算 buffer 的工程风险在状态生命周期，而不只是公式。
- 做材质 close-up 与远景对照。同一 heightmap 在近景矿物表面和远景地形下分别渲染，观察缺少 LOD/mipmap 时的闪烁、重复和尺度问题。
- 做一个扩展边界清单：局部材质表面可以这样处理；如果要扩成大地形，需要 LOD、mipmap、tile 连续性和真实高度单位。避免把近景材质样本误用成地形系统。

### 学习拆解与前端展示补充

- 学习入口应是“预计算程序纹理到可渲染 heightfield”。这篇的价值不只是 Voronoi 石头纹理，而是展示一个完整工作流：Buffer A 先烘复杂高度，Image pass 再把它当高度场追踪、求法线、算 AO、做材质。
- 前端应把数据流拆成三段：`Buffer A heightmap`、`Image heightfield raymarch`、`material shading`。第一段看多尺度 Voronoi 如何形成裂缝和颗粒，第二段看高度如何变成 z 向表面，第三段看 normal/AO/curvature/tri-planar 如何把高度变成矿物质感。
- 调试图建议包括大尺度 Voronoi、中尺度破碎、小尺度颗粒、最终 height、raymarch step count、normal、AO、curvature、tri-planar blend weight。这样用户能区分“结构来自高度图”和“质感来自着色层”。
- 可交互参数建议包括 tile 周期、各层 Voronoi 权重、高度幅度、raymarch 步数、AO 半径、curvature 强度、Fresnel/specular 强度和纹理缩放。还应提供“实时计算 Voronoi vs 采预计算 buffer”的性能对照。
- 前端展示建议：把它做成“预计算高度场工作流”案例，顶部显示 Buffer A 缩略图和初始化/resize 标记，主视图显示最终材质，侧栏展示 height/normal/AO/curvature 分层；特别标注它是近景材质表面，不是大地形系统。

## 其他信息

### 可复用技巧

- 重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。
- 多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。
- 对高度平面 raymarch 只需要少量步数，因为几何结构很直接。
- 曲率和 AO 可让没有真实阴影的近景表面也有深沟暗部。

### 局限

- 注释引用了 tri-planar/GPU Gems 和 IQ Voronoi 思路，复用时要保留来源。
- 这是局部材质表面，不是完整地形系统。
- Heightmap buffer 不 wrap，需要手动 `fract` 处理重复。

### 二次复查记录

Precalculated Voronoi Heightmap 是“把昂贵程序纹理移到 buffer，再作为 heightfield 渲染”的非常实用样本。它不是完整地形，也不是普通材质贴图展示；核心价值在于把多层 Voronoi 先烘到 Buffer A，每帧主 pass 只做一次 height lookup，从而让复杂高度纹理可以参与 raymarch、法线、AO 和曲率计算。

Buffer A 的 `hash22` 先 `mod(p,5.0)`，这是 tileable Voronoi 的关键；`voronoi` 返回二阶距离差 `d.y-d.x`，适合产生石块边界和裂纹。初始化逻辑用 `iFrame==0`、buffer 尺寸和 alpha 中存的 `iResolution.y` 判断是否重算，重算时把 UV 轻微周期扰动，再混合 `voronoi(p*5-.35)`、`voronoi((p.yx+.5)*10)`、`1-voronoi(p*25)`、`voronoi(p*60)` 和输入纹理灰度细节。`fragColor.w` 存分辨率标记，不是高度。

Image pass 的 `heightMap(p)` 只采 `texture(iChannel0, fract(p/2.), -100.).x`，说明 buffer 不自动 wrap，需要手动 `fract`。`map` 则是一个 z 向平面高度场：`1.0 - p.z - c*.1`。因为几何只是近景 height plane，32 步 raymarch 足够。命中后用 IQ 四面体法线、5 次 AO、Nimitz curvature 暗化沟槽，再用 GPU Gems 风格的 `tex3D` 做 tri-planar 纹理混合。

教学时要强调它是“工作流样本”：预计算、可重复纹理、heightfield raymarch、曲率/AO、三平面贴图共同构成了近景石材表面。复用时可以替换 Voronoi 为其他重纹理，例如地形、裂纹、侵蚀或模拟缓存；如果要大地形，需要 LOD、mipmap、跨 tile 连续性和更明确的高度单位。

### 质量审计记录

审计结论：这篇应归入 multipass preprocessing / tileable Voronoi heightfield / material close-up。它不是大地形系统，而是把昂贵程序高度纹理先烘进 Buffer A，再在 Image pass 中当近景 height plane raymarch 和着色。

教学手册中建议按工作流讲：Buffer A 的 `hash22` 用 `mod(p,5.)` 保证 Voronoi 可重复，初始化时混合多尺度二阶 Voronoi 与输入纹理灰度生成 heightmap，并用 `fragColor.w=iResolution.y` 做 resize/初始化标记；Image 的 `heightMap` 手动 `fract(p/2.)` 采 buffer，`map` 把 XY 平面沿 z 方向抬起；命中后用四面体法线、5 次 AO、Nimitz curvature、GPU Gems 风格 tri-planar `tex3D` 和 Fresnel/specular 做出矿物质感。

质量边界：源码注释引用 IQ Voronoi、GPU Gems tri-planar、Nimitz curvature 等来源，复用时要保留来源链。它适合作为“重程序纹理如何变成可渲染 heightfield”的工作流样本；若扩展到大地形，需要 LOD、mipmap、tile 连续性和物理高度单位。
