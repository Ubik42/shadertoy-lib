# Cook-Torrance

```yaml
id: XsXXDB
name: Cook-Torrance
author: xbe
source_url: https://www.shadertoy.com/view/XsXXDB
local_folder: assets/love-top-1000/000208-XsXXDB-Cook-Torrance
render_sample: artifacts/render-samples/XsXXDB-Cook-Torrance.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

## 视觉理解

截图是一个经典材质测试房间：棋盘地面和墙面里摆放多排黄色球体，中间有一个青色透明/反射球。不同球的粗糙度、反射、折射和密度不同，用来比较 Cook-Torrance 高光与递归反射/折射。

## 代码理解与教学拆解

### 当前代码阅读

这是单 pass 传统 ray tracer，不是 SDF raymarch。源码定义 `Material`、`Light`、`Inter`，并提供 sphere/plane intersection。`shadeCookTorrance` 实现 Beckmann roughness、geometric attenuation、Schlick Fresnel 和 diffuse/specular density 混合。场景由三组 5x5 球组成：地面球改变 roughness/density；蓝墙方向的一组开启 reflection；橙墙方向的一组开启 refraction；中心大球同时反射和折射。

`raytraceRay` 找最近 plane/sphere 并做硬阴影；`raytrace` 在命中材质允许时最多追加 3 层 reflection 或 refraction，把递归贡献按 `1-density` 衰减累积。相机绕场景旋转，鼠标可改角度。它适合归入“传统光线追踪/BRDF 教学”，与后来的 IBL/PBR shader 不同。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

学习要点：
- 这条是传统 ray tracer 中的 Cook-Torrance BRDF 参数实验室，不是现代 IBL/PBR 材质库。
- `shadeCookTorrance` 拆出 Beckmann normal distribution、geometric attenuation 和 Schlick Fresnel 三个 specular 核心项。
- `density` 在本 shader 中更像 diffuse/specular 混合权重，不应误读为物理体积密度。
- 三组 5x5 球阵用参数网格展示 roughness、density、reflection 和 refraction 的视觉变化。
- `raytrace` 用有限深度递归追加反射/折射，并通过 inside 状态切换折射率和法线方向。

练习方向：
- 第一阶段建立传统 ray tracer。只支持 sphere/plane 最近命中、法线、直接光和硬阴影，输出命中对象 id、深度、法线和 shadow mask，先把几何基础和遮挡关系校准。
- 第二阶段拆 Cook-Torrance 公式。实现 Beckmann normal distribution、geometry attenuation、Schlick Fresnel，分别输出 D、G、F、NdotL、NdotV 和最终 specular，避免把公式当黑盒。
- 第三阶段摆参数矩阵。做 5x5 材质球网格，横轴 roughness、纵轴 density/specular mix，观察高光宽度、能量集中、漫反射占比和视觉连续性。
- 第四阶段加入递归反射/折射。给一组球开启 reflection，另一组开启 refraction，显示当前 bounce、inside 状态、折射率切换、法线翻转和 `1-density` 衰减。
- 第五阶段和现代 PBR 对照。把这条作为直接光 BRDF 公式实验，再与 IBL/PBR 材质样本比较环境采样、roughness map、能量守恒和实时引擎材质参数。
- 第六阶段写实现边界。记录 `density` 在此处更像 diffuse/specular 混合权重，不是体积密度；场景没有 BVH、没有随机路径追踪，也不是完整 PBR 材质库。
- 增加 BRDF component dashboard。逐像素显示 D/Beckmann、G/geometry attenuation、F/Schlick、diffuse、specular、shadow mask 和最终混合颜色，让 Cook-Torrance 从公式变成可观察分量。
- 做材质参数网格编辑器。把 roughness、density、reflection、refraction、IOR 四个轴做成可调矩阵，前端保存当前组合截图，帮助学习者比较参数连续性。
- 建递归 ray tree 视图。选中一个像素后展开 primary、reflection bounce、refraction bounce、inside/outside 状态和每层贡献权重，避免把它误读成随机 path tracing。
- 做现代 PBR 对照页。同一粗糙度下比较本 shader 的 Beckmann 直接光、GGX 近似、IBL roughness map 和能量守恒差异，标出历史教学写法与引擎实践的差距。
- 前端展示建议：提供公式分量、参数矩阵、递归树、球阵视角锁定和 PBR 对照，明确这是 BRDF 教学 ray tracer。

## 其他信息

### 可复用技巧

- 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。
- Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。
- 即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

### 局限

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这篇应放在“BRDF 参数教学 / 传统 ray tracer”的基础到中级衔接处。它不像现代 PBR demo 那样依赖环境贴图，而是在一个棋盘房间里用大量球体把 roughness、density、reflection、refraction 的变化直接排成矩阵。对学习者来说，这比单个漂亮材质球更适合观察参数如何改变高光形状、反射强度和透明感。

`shadeCookTorrance()` 是核心公式。它先计算光线、视线、半程向量和 NdotL/NdotH/NdotV/VdotH；几何项用 `min(1, 2*NdotH*NdotV/VdotH, 2*NdotH*NdotL/VdotH)`，粗糙项用 Beckmann distribution，Fresnel 用 Schlick 五次方近似。最终颜色是 `NdotL * ((1-K)*spec + K*diffuseColor)`，其中 `density` 在这里更像 diffuse/specular 混合权重，不是物理体积密度。

场景组织是这篇的教学亮点。地面 5x5 球阵逐行/逐列改变 `roughness` 和 `density`；蓝墙方向一组球开启 reflection，用来比较反射材质在不同粗糙度/密度下的表现；橙墙方向一组球开启 refraction，展示折射率和透明贡献；中心青色大球同时开启反射和折射，成为综合例子。它用重复摆放替代 UI，读图成本很低。

`raytrace()` 不是路径追踪，而是有限深度的传统递归式 ray tracing 展开。第一次命中后先算直接光和硬阴影；如果材质允许 reflection，就最多追 3 次反射光线，并按 `1-density` 衰减；如果允许 refraction，就用 Snell 公式计算透射方向、根据 inside 状态切换折射率，也最多追 3 次。它没有能量严格守恒和随机采样，但逻辑足够清楚，适合讲反射/折射递归的基本控制流。

手册中应把它作为 `Image Based PBR Material` 之前的“公式实验室”。先在这里看 Cook-Torrance 公式如何影响直接光，再到 IBL/PBR 条目看环境采样和 roughness map 如何让同一类材质走向实时引擎实践。它的缺点也正好清楚：没有 BVH、没有复杂几何、透明不是物理路径追踪，但教学对比度很高。

### 质量审计记录

审计结论：这篇应归入 Cook-Torrance BRDF teaching ray tracer / analytic sphere-plane scene / reflection-refraction recursion。它不是现代 IBL/PBR 材质库，而是传统 ray tracing 中直接观察 Cook-Torrance 参数、硬阴影、反射和折射的实验室。

教学手册中建议按“公式 + 参数矩阵 + 递归”组织：`shadeCookTorrance` 拆出 Beckmann distribution、geometric attenuation、Schlick Fresnel，并用 `density` 在 specular 与 diffuse color 间混合；三组 5x5 球分别展示基础 roughness/density、reflection、refraction 的参数变化；`raytrace` 在命中材质允许时最多追加 3 次反射或折射，按 `1-density` 衰减，并用 inside 状态切换折射率和法线方向。它适合作为 IBL PBR 之前的 BRDF 公式实验。

质量边界：源码未见明确许可证。场景没有 BVH、没有能量严格守恒、也不是随机路径追踪；教学书应把它定位为参数可视化 ray tracer，而不是实时引擎 PBR 完整实现。
