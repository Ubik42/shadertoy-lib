# Rounded Voxels

```yaml
id: 4djGWR
name: Rounded Voxels
author: iq
source_url: https://www.shadertoy.com/view/4djGWR
local_folder: assets/love-top-1000/000158-4djGWR-Rounded_Voxels
render_sample: artifacts/render-samples/4djGWR-Rounded_Voxels.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是由圆角方块组成的体素城市/洞穴。近处墙体能看到每个 voxel 都不是硬立方，而是带圆角、凹凸和发光材质的单元；远处有大量亮色方块，像沿相机路径生成的发光体素地形。

## 代码理解

单 Image pass，源码说明思路是“regular voxel renderer + cell 内距离场”。`map(c)` 先在整数体素坐标上决定该 cell 是否存在：高度来自 `iChannel0` 纹理，沿相机 `path` 附近压低形成通道，还会从 `iChannel2` 采样额外高度扰动。返回值 `h - p.y` 大于 0 表示该 voxel 被占用。

`castRay` 是整数网格 DDA。它沿射线进入一个个 voxel cell，一旦 `map(pos)>0`，先求 ray 与当前 cube 的精确入口距离，再在 cell 局部坐标里调用 `map2` 做几步内部 SDF march。`map2` 是圆角盒距离场，圆角半径由 `hash31(pos)` 控制，所以每个 voxel 的圆润程度不同。命中后返回距离、voxel 坐标和进入面。

阴影 `castShadowRay` 也分两段：前几步对占用 cell 做内部圆角 SDF 细查，后面用粗 voxel 占用快速判断遮挡。`render` 对命中点取局部法线，用 `LIG_SAMPLES` 个半球采样估计来自周围发光 voxel 的间接光和 specular response。发光颜色由 `getVoxelColor(vos)` 的 hash、sin 闪烁和高度决定。

材质混合了 voxel 自发光、纹理采样、triplanar texture、AO/visibility、specular 和雾。主函数用多次 `VIS_SAMPLES` 做 Monte Carlo 抖动抗锯齿/运动采样，相机沿 `path(time)` 在体素空间飞行，并有 VR 入口。

## 重写简介

一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。

## 可复用技巧

- 体素 DDA 负责宏观加速，cell 内 SDF 负责微观形状，这是硬 voxel 到软 voxel 的有效桥接。
- 阴影可先细查少量近处 voxel，再用粗占用判断远处遮挡。
- 周围发光 voxel 的半球采样能低成本模拟局部 GI。
- 每个 cell 用 hash 控制圆角半径和材质，可让规则网格不显得重复。

## 局限

- 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 多重 Monte Carlo 与光照采样成本高，低质量模式才适合实时预览。
- 依赖多个纹理通道，输入不完整会改变地形和材质。

## 二次复查记录

这条应放进“软体素渲染：DDA 宏观遍历、cell 内 SDF 与局部 GI”章节。它的核心不是普通 cube voxel，而是“先用 `map(c)` 判断整数 cell 是否占用，再在命中 cell 里用 `map2` 做圆角盒 SDF 细查”。`hash31(pos)` 控制每个 voxel 的圆角半径，让规则网格保持体素结构但边缘有几何法线和高光。

`castRay` 先做 256 步体素 DDA，遇到占用 cell 后求 ray 进入该 cube 的局部位置，再连续执行几步 `map2` 内部 sphere tracing。`castShadowRay` 也分层处理：近处用内部圆角 SDF 细查，远处退回粗体素占用，避免阴影成本失控。

渲染上它比普通体素多一层局部光照系统。`render` 在命中点周围用 `LIG_SAMPLES` 半球采样周围发光 voxel，通过 `getVoxelColor` 的 hash/闪烁/高度生成间接光和 specular response；`VIS_SAMPLES` 则给主视线做 Monte Carlo 抖动。手册中必须保留受限授权提示，只作为阅读分析，不作为可复用代码模板。

## 后续复查重点

- 标签建议：rounded voxel、cell SDF、voxel DDA、local GI、Monte Carlo samples、restricted license。
- 手册中建议与 Minecraft 对比：Minecraft 命中 cube 面，本条进入 cell 后继续求圆角几何。
- 前端可醒目标注“restricted”，避免被纳入训练或复用素材。

## 质量审计记录

审计结论：这是受限授权的 soft voxel renderer，仅作为阅读分析材料。技术重点是“整数体素 DDA 做宏观遍历，cell 内 SDF 做圆角细查”，并叠加局部发光 voxel 采样。

教学拆解应按两级命中讲：`map(c)` 判断整数 cell 是否占用；`castRay` 进入占用 cube 后转入局部坐标，用 `map2` 的 rounded box SDF 做几步 sphere tracing，从而得到圆角法线和高光。阴影也近处细查、远处粗查；`render` 再用 `LIG_SAMPLES` 采样周围发光 voxel 做局部 GI。

质量边界：源码有严格限制声明，不能纳入训练/复用；依赖多个纹理通道和较高采样成本。手册中应只讲架构思想，并与 Minecraft 和 when voxels wed pixels 做三方对比。
