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

## 视觉判断

本地截图没有渲染出真实画面，只显示预览器的黑色画布和通道提示。渲染日志里报错集中在 `texture(iChannel1, q)` 的重载匹配上，而这个 shader 的 `iChannel1` 是 `volume` 资源，本地预览链路很可能把它当成 2D sampler 或未正确映射 3D 纹理。

因此这篇的视觉判断主要来自源码和元数据：它不是一个单纯的风景 shader，而是一个“在体素网格中遍历 SDF 地形”的技术演示，场景包含体积噪声地形、隧道、水面、雾、三平面贴图和生物群落着色。

## 代码理解

Image + Common 两个 pass。`map` 用体积噪声 `iChannel1` 生成基础距离场，再用 `smax` 限制高度并挖出沿相机路径前进的圆形隧道。水面、地貌纹理、生物群落和雾是在命中后叠加的 shading，不是独立几何。

核心是 `trace`：在普通模式下，它先用 sphere tracing 快速向前跳步；当距离小于一个体素包围半径 `VOXEL_SIZE * sqrt(3)` 时，切换到 voxel traversal。进入体素模式后，代码在网格中心 `vpos` 上采样 SDF，用 DDA 的 `t2` 比较找出下一条穿出的体素面；如果 `d < 0` 就命中体素，如果远离表面超过包围半径并且已经走过几个体素，就退出体素模式回到 sphere tracing。

这个设计的重点不是“把 SDF 变成方块”，而是用 SDF 给 DDA 提供接近表面的进入点。远处走大步，近处走格子，因此可以得到体素感的命中法线和更稳定的遍历，同时避免纯体素从相机一路扫格子的高成本。

## 重写简介

一个混合 SDF 与体素 DDA 的遍历实验：远离表面时用 sphere tracing 快速推进，接近表面后切换到体素格遍历，并在命中后用三平面贴图、生物群落混合、水面反射和雾完成地形着色。本地预览目前缺少对其 volume 通道的兼容，截图不能代表真实效果。

## 可复用技巧

- 用 SDF 的距离值判断何时从连续 raymarch 切换到离散体素遍历。
- 在 DDA 中用 `min(t2.x,t2.y,t2.z)` 选择下一次跨越的体素面，并把跨面方向直接作为体素法线。
- 远距离走 SDF、近距离走 voxel，可以给“程序地形 + 方块化细节”提供一个中间方案。
- 三平面贴图、biome mask、水面法线和雾可以作为命中后的独立材质层，和遍历算法解耦。

## 局限

- 本地渲染失败，原因大概率是 volume texture 与本地预览器的 sampler 类型不匹配。
- 技术重点在 traversal，视觉数据暂时不能作为可靠截图样本。
- 依赖 volume 通道和多张贴图，迁移时要先保证资源类型、采样器和 WebGL 版本一致。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_preview_failed`、volume runtime 和 Top 200 traversal 技术价值；截图失败但源码算法很明确。
- Pass / 状态结构：Common 定义 `VOXEL_SIZE`、camera matrix、`smax` 等基础工具；Image pass 直接完成 `map`、`trace`、triplanar material、biome、水面、反射和雾。`map` 从 `iChannel1` 的 volume 噪声采样三层 fbm，叠加高度限制和沿相机路径挖出的隧道。`trace` 远离表面时按 SDF 距离推进，进入 `VOXEL_SIZE * sqrt(3)` 包围半径后切换到 voxel DDA，并用跨面方向作为体素法线。
- 资源判断：没有模型资源；`volume` 是程序噪声体数据，ch0/ch2/ch3 是 2D 贴图用于 biome/triplanar 材质。它的核心学习价值在遍历算法，不在外部资产。
- 当前预览问题：本地 renderer 把 volume sampler 映射成不兼容类型时，`texture(iChannel1, q)` 会编译失败；需要 WebGL2/3D texture 资源路径正确后才能产出样本。
- 后续排查动作：先补 renderer 的 volume sampler 支持，再导出三张调试图：纯 SDF trace、voxel 模式命中格、最终材质；知识库里拆“混合 SDF-DDA 切换条件”和“体素法线来自跨面方向”两个公式卡片。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“混合 SDF + 体素 DDA 遍历 / volume 噪声地形 / 三平面材质 / 水面与雾”。视觉主类应是体素地形/峡谷水域，不应被后段 fog 逻辑单独归成雾效作品。
- 源码证据：`map` 从 `texture(iChannel1, q)` 的 volume 噪声叠三层 fBM，随后用高度限制和路径隧道构造地形距离场。`trace` 远处用 SDF 距离推进，接近 `VOXEL_SIZE * sqrt(3)` 后进入 voxel 模式，用 DDA 的跨面时间选择下一格；命中时直接得到体素格与跨面法线。
- 材质证据：命中后 `triplanar/triplanarLod` 采样 ch0/ch2/ch3 贴图，`getBiome` 混合岩石、雪、绿色地貌和水域；后段水面反射、AO、shadow 和 height fog 只是着色层，遍历算法与视觉主体仍是体素地形。
- 预览状态：当前 `preview_capability` 报告显示 volume 可加载，但本地样张仍是黑屏，说明能力标记和实际 GLSL/volume sampler 链路没有闭环验证；保留 `preview_failed_volume_sampler`，后续要重新渲染有效样张。
- 教学拆法：先画出 sphere tracing 到 voxel traversal 的切换条件，再解释 DDA 跨格法线，最后才讲三平面材质和水雾；它适合放在“几何遍历算法”而不是“自然雾效”章节。
