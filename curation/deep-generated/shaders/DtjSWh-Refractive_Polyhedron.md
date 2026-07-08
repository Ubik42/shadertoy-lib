# Refractive Polyhedron

```yaml
id: DtjSWh
name: Refractive Polyhedron
author: Shane
source_url: https://www.shadertoy.com/view/DtjSWh
local_folder: assets/love-top-1000/000272-DtjSWh-Refractive_Polyhedron
render_sample: artifacts/render-samples/DtjSWh-Refractive_Polyhedron.png
deep_status: reviewed_visual_and_code_refractive_polyhedron_preview_failed
```

## 视觉判断

本地截图为黑屏/近黑，渲染报告没有给出明显编译错误，因此更像是预览时间点、反馈缓冲或初始化状态导致的失败。缩略图显示目标效果是一枚暗场中的折射多面体，周围有散景、高光和玻璃/双面镜般的折反射。

## 代码理解

Buffer A 是主要三维渲染 pass，包含 `opIcosahedron`、`map`、`trace`、`softShadow`、`calcAO`、`getNormal`、`texBump` 等函数。几何核心是多面体 SDF，`map` 里叠加表面扰动、纹理 bump 和环境结构，`trace` 负责 raymarch 命中。

Image pass 更偏后期摄影效果，包含 `DpthFld`、`bloomBlur`、`bokeh` 等流程，把 Buffer A 的深度/颜色再加工为景深散景和泛光。也就是说它的目标不是普通硬边 polyhedron，而是“暗环境里被镜面和折射材质包裹的多面体摄影”。

## 重写简介

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

## 可复用技巧

- 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。
- 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。
- bokeh 和景深能显著提升玻璃物体的摄影感。
- 预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。

## 局限

- 本地截图未成功显示主体，后续需要重新尝试不同时间、分辨率或缓冲初始化策略。
- 文档当前对视觉效果依赖缩略图和源码推断。
- 玻璃/折射效果通常对采样和后期参数敏感，迁移时容易变黑或过曝。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、多 pass feedback、preview failed、玻璃折射/反射主题和摄影后期；需要把黑屏归因拆到 Buffer 初始化、反馈和后期链路。
- Pass / 状态结构：Buffer A 是主渲染 pass，`opIcosahedron/map/trace` 构造多面体 SDF，`getNormal/texBump/softShadow/calcAO` 做表面扰动、阴影和 AO；主循环根据 hit 材质计算反射、折射、环境 cubemap、纹理墙面和 ray power，并读取上一帧 buffer 做抗锯齿/历史稳定。Image pass 读取 Buffer A，叠加 bokeh、景深、bloom blur 和最终色彩。
- 资源判断：没有模型资源；依赖本地 texture x2、cubemap x1 和 Buffer A 反馈。视觉失败更可能来自初始帧、分辨率、反馈状态或后期曝光，而不是缺少外部媒体。
- 当前预览问题：本地样张近黑，不足以验证最终外观；源码足以确认目标是暗场折射/反射多面体摄影效果。
- 后续排查动作：固定时间导出 Buffer A 原始图、Image 后期图和禁用反馈图；知识库拆“refractive ray state inside SDF object”“cubemap reflection with texture bump”“bokeh post pass over buffer render”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“折射/反射玻璃多面体 / cubemap 环境反射 / SDF icosahedron / bokeh 后期”。不归入模型资源案例；几何由 `opIcosahedron` 和 SDF/raymarch 构造。
- 源码证据：Buffer A 是主渲染，`opIcosahedron` 生成多面体空间，`map/trace/getNormal/texBump/softShadow/calcAO` 做几何命中、扰动、阴影和 AO；命中后在 `reflection` 与 `refraction` 间切换 ray direction，并用 cubemap `iChannel3` 和纹理 bump 增强玻璃/金属边缘。
- 后期证据：Image pass 读取 Buffer A 后做 `DpthFld`、`bloomBlur`、`bokeh` 等摄影式后期；当前启用的是 bokeh 路径，bloom/depth-field 有注释切换痕迹。
- 预览状态：本地 render sample 仍是近黑，和缩略图中的明亮折射多面体不一致。因此保留 preview failed，后续应导出 Buffer A 原始输出、Image 后期输出和禁用上一帧反馈的对照图。
- 教学拆法：适合作为折射 ray 状态机和后期摄影链路案例。学习时不要只看最终截图，要拆 Buffer A 中“进入/离开玻璃体时 refractionRatio 翻转”和 Image 中“bokeh 放大高光”的关系。
