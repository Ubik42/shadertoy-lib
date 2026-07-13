# Hybrid SDF-Voxel Traversal

```yaml
id: dtVSzw
name: Hybrid SDF-Voxel Traversal
author: gelami
source_url: https://www.shadertoy.com/view/dtVSzw
local_folder: assets/love-top-1000/000297-dtVSzw-Hybrid_SDF-Voxel_Traversal
render_sample: artifacts/render-samples/dtVSzw-Hybrid_SDF-Voxel_Traversal.png
deep_status: reviewed_code_preview_failed_volume_sampler
```

## 简介

一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。

## 视觉理解

本地截图没有渲染出真实画面，只显示预览器的黑色画布和通道提示。渲染日志里报错集中在 `texture(iChannel1, q)` 的重载匹配上，而这个 shader 的 `iChannel1` 是 `volume` 资源，本地预览链路很可能把它当成 2D sampler 或未正确映射 3D 纹理。

因此这篇的视觉判断主要来自源码和元数据：它不是一个单纯的风景 shader，而是一个“在体素网格中遍历 SDF 地形”的技术演示，场景包含体积噪声地形、隧道、水面、雾、三平面贴图和生物群落着色。

## 代码理解与教学拆解

### 当前代码阅读

Image + Common 两个 pass。`map` 用体积噪声 `iChannel1` 生成基础距离场，再用 `smax` 限制高度并挖出沿相机路径前进的圆形隧道。水面、地貌纹理、生物群落和雾是在命中后叠加的 shading，不是独立几何。

核心是 `trace`：在普通模式下，它先用 sphere tracing 快速向前跳步；当距离小于一个体素包围半径 `VOXEL_SIZE * sqrt(3)` 时，切换到 voxel traversal。进入体素模式后，代码在网格中心 `vpos` 上采样 SDF，用 DDA 的 `t2` 比较找出下一条穿出的体素面；如果 `d < 0` 就命中体素，如果远离表面超过包围半径并且已经走过几个体素，就退出体素模式回到 sphere tracing。

这个设计的重点不是“把 SDF 变成方块”，而是用 SDF 给 DDA 提供接近表面的进入点。远处走大步，近处走格子，因此可以得到体素感的命中法线和更稳定的遍历，同时避免纯体素从相机一路扫格子的高成本。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。

学习要点：
- `map` 从 volume 噪声生成地形距离，再叠加高度限制和路径隧道；视觉截图失败不影响它作为遍历算法案例的学习价值。
- `trace` 先用 SDF 距离远距离快速推进，当距离小于 `VOXEL_SIZE * sqrt(3)` 的包围半径后才切换到 voxel DDA。
- voxel 模式用 `min(t2.x,t2.y,t2.z)` 选择下一次跨面，跨面方向可以直接成为方块化命中法线。
- 如果在体素模式里发现已经远离表面并走过若干格，会退出回 sphere tracing，形成连续/离散之间的双向切换。
- 三平面贴图、biome、水面反射和雾是命中后的材质层；教学时应先讲 traversal，再讲自然场景着色。

练习方向：
- 用一个简单球 SDF 复刻切换条件：远处 sphere trace，距离小于 `VOXEL_SIZE*sqrt(3)` 后进入固定网格 DDA。先用球而不是复杂地形，是为了验证连续/离散切换本身。
- 输出“当前是否处于 voxel 模式”的二值调试图，再输出跨面法线颜色和当前体素坐标。观察切换区域是否包住表面，以及体素法线是否来自 DDA 跨过的网格面。
- 统计每条射线中的 sphere steps、voxel steps、模式切换次数和最终命中类型，比较纯 SDF、纯 DDA、混合方案。这个练习能量化混合 traversal 的意义，而不是只看最终画面。
- 在没有 volume 纹理的 fallback 中改用程序 fBM 地形或简单高度场，保持遍历逻辑可运行。这样即使本地 volume sampler 失败，也能继续学习核心算法。
- 最后再加入三平面材质、水面、biome 和雾，验证材质层和 traversal 层可以拆开。每个材质层都应能在相同命中数据上开关，不影响模式切换逻辑。
- 单独做一次 renderer 兼容验证：确认 volume 通道是否被绑定为 3D texture，`texture(iChannel1, vec3)` 是否可编译，并保存纯 SDF、voxel 模式、最终材质三张调试样张。
- 做切换状态时间线：每条 ray 记录 SDF 模式进入点、voxel 模式格数、退出 voxel 的原因和最终命中。混合 traversal 的价值在模式切换，而不是最终材质。
- 对比三种法线：连续 SDF 法线、DDA 跨面法线、三平面材质法线，分别截图。体素感来自跨面法线，但自然材质又需要贴图法线，两者不能混在一起讲。
- 给前端预览加资源诊断字段：volume 通道类型、GLSL sampler 类型、编译错误、fallback 是否启用。这个条目的黑屏本身就是运行时能力建设的测试用例。

### 学习拆解与前端展示补充

- 增加 traversal-mode timeline。逐 ray 显示 sphere-tracing step、距离值、进入 voxel 半径、DDA cell、跨面时间、退出 voxel 原因和最终命中。
- 做 SDF-to-voxel switch visualizer。对比纯 SDF、纯 DDA、混合 traversal 三版的 step count、hit normal、表面颗粒感和性能估计。
- 建 volume-resource diagnostics。显示 iChannel1 类型、sampler 维度、`texture(iChannel1, vec3)` 编译状态、volume size、fallback fBM 是否启用和当前预览错误。
- 做 shading-layer separation。分别输出 traversal hit、DDA face normal、continuous SDF normal、triplanar material、biome mask、水面反射和 height fog。
- 前端展示建议：提供 mode-state overlay、step-count heatmap、DDA cell path view、volume sampler status panel、fallback terrain switch、preview-failed badge、resource dependency badges 和“混合遍历算法案例非可靠现成视觉样张”提示。

## 其他信息

### 可复用技巧

- 用 SDF 的距离值判断何时从连续 raymarch 切换到离散体素遍历。
- 在 DDA 中用 `min(t2.x,t2.y,t2.z)` 选择下一次跨越的体素面，并把跨面方向直接作为体素法线。
- 远距离走 SDF、近距离走 voxel，可以给“程序地形 + 方块化细节”提供一个中间方案。
- 三平面贴图、biome mask、水面法线和雾可以作为命中后的独立材质层，和遍历算法解耦。

### 局限

- 本地渲染失败，原因大概率是 volume 纹理与本地预览器的 sampler 类型不匹配。
- 技术重点在 traversal，视觉数据暂时不能作为可靠截图样本。
- 依赖 volume 通道和多张贴图，迁移时要先保证资源类型、采样器和 WebGL 版本一致。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 `reviewed_code_preview_failed`、volume 运行时 和 Top 200 traversal 技术价值；截图失败但源码算法很明确。
- Pass / 状态结构：Common 定义 `VOXEL_SIZE`、camera matrix、`smax` 等基础工具；Image pass 直接完成 `map`、`trace`、triplanar material、biome、水面、反射和雾。`map` 从 `iChannel1` 的 volume 噪声采样三层 fbm，叠加高度限制和沿相机路径挖出的隧道。`trace` 远离表面时按 SDF 距离推进，进入 `VOXEL_SIZE * sqrt(3)` 包围半径后切换到 voxel DDA，并用跨面方向作为体素法线。
- 资源判断：没有模型资源；`volume` 是程序噪声体数据，ch0/ch2/ch3 是 2D 贴图用于 biome/triplanar 材质。它的核心学习价值在遍历算法，不在外部资产。
- 预览边界：本地 renderer 把 volume sampler 映射成不兼容类型时，`texture(iChannel1, q)` 会编译失败；需要 WebGL2/3D texture 资源路径正确后才能产出样本。
- 调试建议：先补 renderer 的 volume sampler 支持，再导出三张调试图：纯 SDF trace、voxel 模式命中格、最终材质；知识库里拆“混合 SDF-DDA 切换条件”和“体素法线来自跨面方向”两个公式卡片。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“混合 SDF + 体素 DDA 遍历 / volume 噪声地形 / 三平面材质 / 水面与雾”。视觉主类应是体素地形/峡谷水域，不应被后段 fog 逻辑单独归成雾效作品。
- 源码证据：`map` 从 `texture(iChannel1, q)` 的 volume 噪声叠三层 fBM，随后用高度限制和路径隧道构造地形距离场。`trace` 远处用 SDF 距离推进，接近 `VOXEL_SIZE * sqrt(3)` 后进入 voxel 模式，用 DDA 的跨面时间选择下一格；命中时直接得到体素格与跨面法线。
- 材质证据：命中后 `triplanar/triplanarLod` 采样 ch0/ch2/ch3 贴图，`getBiome` 混合岩石、雪、绿色地貌和水域；后段水面反射、AO、shadow 和 height fog 只是着色层，遍历算法与视觉主体仍是体素地形。
- 预览状态：当前预览能力报告显示 volume 可加载，但本地样张仍是黑屏，说明能力标记和实际 GLSL/volume sampler 链路没有闭环验证；保留 `preview_failed_volume_sampler`，后续要重新渲染有效样张。
- 教学拆法：先画出 sphere tracing 到 voxel traversal 的切换条件，再解释 DDA 跨格法线，最后才讲三平面材质和水雾；它适合放在“几何遍历算法”而不是“自然雾效”章节。
