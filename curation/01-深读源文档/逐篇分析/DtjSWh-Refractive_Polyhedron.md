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

## 简介

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

## 视觉理解

本地截图为黑屏/近黑，渲染报告没有给出明显编译错误，因此更像是预览时间点、反馈缓冲或初始化状态导致的失败。缩略图显示目标效果是一枚暗场中的折射多面体，周围有散景、高光和玻璃/双面镜般的折反射。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是主要三维渲染 pass，包含 `opIcosahedron`、`map`、`trace`、`softShadow`、`calcAO`、`getNormal`、`texBump` 等函数。几何核心是多面体 SDF，`map` 里叠加表面扰动、纹理 bump 和环境结构，`trace` 负责 raymarch 命中。

Image pass 更偏后期摄影效果，包含 `DpthFld`、`bloomBlur`、`bokeh` 等流程，把 Buffer A 的深度/颜色再加工为景深散景和泛光。也就是说它的目标不是普通硬边 polyhedron，而是“暗环境里被镜面和折射材质包裹的多面体摄影”。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

学习要点：
- 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。
- 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。
- bokeh 和景深能显著提升玻璃物体的摄影感。
- 预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。
- Buffer A 负责折射/反射 ray 状态机和历史稳定，Image pass 负责 bokeh、景深和 bloom。
- 当前本地样张近黑，学习时应优先导出 Buffer A 原图、Image 后期图和禁用反馈图定位问题。

练习方向：
- 第一阶段先做白模多面体。用 `opIcosahedron` 或更简单的多面体 SDF 构造主体，只输出命中距离、法线、材质 id、深度和轮廓线，确保 Buffer A 在没有摄影后期时也能清楚显示几何。
- 第二阶段建立折射 ray 状态机。命中玻璃表面后显式记录当前 ray direction、ray power、inside/outside 标记、折射率、Fresnel 权重和 refraction ratio 翻转。用颜色显示每次 bounce 是反射还是折射，方便排查近黑、能量爆掉或 ray 卡在内部的问题。
- 第三阶段分离反射与折射。分别导出仅反射、仅折射、Fresnel 混合、无 cubemap、固定背景色五种图，观察玻璃主体到底依赖环境采样到什么程度。折射材质没有环境时通常很难读出来，这一点要在教学里写明。
- 第四阶段逐层加入表面复杂度。按无 bump、纹理 bump、soft shadow、AO、边缘高光的顺序打开，每一步都保留 Buffer A 原图。重点看 bump 是如何破坏完美多面体边缘、增加摄影质感，同时也可能带来噪声和暗部脏点。
- 第五阶段拆 Image pass。读取 Buffer A 的亮度和深度后，逐步打开景深、bokeh、bloom blur、曝光和暗角，比较原始几何渲染与摄影后期的贡献。这个案例适合说明玻璃感往往由“几何折射 + 高光后期”共同完成。
- 第六阶段为本地近黑预览建立诊断流程。固定时间、禁用历史反馈、提高曝光、直接查看 Buffer A、关掉 bokeh、替换 cubemap、输出 depth/brightness 直方图。每一步结果都保存，判断问题来自 shader 状态、输入纹理、曝光范围还是后期采样。
- 第七阶段做折射材质参数表。记录 IOR、Fresnel 强度、吸收颜色、bounce 次数、bump 强度、背景亮度与画面读感的关系。学习者可以用这张表迁移到水晶、玻璃球、宝石和透明 UI 物件。
- 第八阶段写质量边界。当前本地样张与缩略图不一致，应把它作为“需要拆 pass 调试的折射多面体案例”而不是已验证完整视觉样本；教学价值主要在折射状态机和摄影后期链路。

### 学习拆解与前端展示补充

- 增加 refractive-state-machine panel。逐跳显示 ray direction、inside/outside、IOR ratio、Fresnel weight、reflection/refraction branch、ray power 和退出原因。
- 做 SDF-polyhedron geometry view。输出 `opIcosahedron` 距离、normal、edge highlight、bump 前后法线、hit depth 和材质 id，先确认主几何不是预览黑屏。
- 建 environment-dependency split。对比 cubemap on/off、texture bump on/off、固定背景色、仅反射、仅折射、Fresnel 混合和吸收颜色，解释玻璃读感对环境的依赖。
- 做 Image-post diagnosis。展示 Buffer A raw、history feedback disabled、bokeh、DOF、bloom blur、exposure histogram 和最终 Image，定位近黑预览来自哪个阶段。
- 前端展示建议：提供 BufferA/Image pass split、bounce branch scrubber、IOR/Fresnel sliders、cubemap/texture dependency indicators、raw-vs-post toggle、black-preview diagnosis checklist、preview-limited badge 和“折射状态机 + 摄影后期案例非已验证稳定样张”提示。

## 其他信息

### 可复用技巧

- 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。
- 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。
- bokeh 和景深能显著提升玻璃物体的摄影感。
- 预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。

### 局限

- 本地截图未成功显示主体，后续需要重新尝试不同时间、分辨率或缓冲初始化策略。
- 文档当前对视觉效果依赖缩略图和源码推断。
- 玻璃/折射效果通常对采样和后期参数敏感，迁移时容易变黑或过曝。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、多 pass feedback、预览失败、玻璃折射/反射主题和摄影后期；需要把黑屏归因拆到 Buffer 初始化、反馈和后期链路。
- Pass / 状态结构：Buffer A 是主渲染 pass，`opIcosahedron/map/trace` 构造多面体 SDF，`getNormal/texBump/softShadow/calcAO` 做表面扰动、阴影和 AO；主循环根据 hit 材质计算反射、折射、环境 cubemap、纹理墙面和 ray power，并读取上一帧 buffer 做抗锯齿/历史稳定。Image pass 读取 Buffer A，叠加 bokeh、景深、bloom blur 和最终色彩。
- 资源判断：没有模型资源；依赖本地 texture x2、cubemap x1 和 Buffer A 反馈。视觉失败更可能来自初始帧、分辨率、反馈状态或后期曝光，而不是缺少外部媒体。
- 预览边界：本地样张近黑，不足以验证最终外观；源码足以确认目标是暗场折射/反射多面体摄影效果。
- 调试建议：固定时间导出 Buffer A 原始图、Image 后期图和禁用反馈图；知识库拆“refractive ray state inside SDF object”“cubemap reflection with texture bump”“bokeh post pass over buffer render”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“折射/反射玻璃多面体 / cubemap 环境反射 / SDF icosahedron / bokeh 后期”。不归入模型资源案例；几何由 `opIcosahedron` 和 SDF/raymarch 构造。
- 源码证据：Buffer A 是主渲染，`opIcosahedron` 生成多面体空间，`map/trace/getNormal/texBump/softShadow/calcAO` 做几何命中、扰动、阴影和 AO；命中后在 `reflection` 与 `refraction` 间切换 ray direction，并用 cubemap `iChannel3` 和纹理 bump 增强玻璃/金属边缘。
- 后期证据：Image pass 读取 Buffer A 后做 `DpthFld`、`bloomBlur`、`bokeh` 等摄影式后期；当前启用的是 bokeh 路径，bloom/depth-field 有注释切换痕迹。
- 预览状态：本地样张仍是近黑，和缩略图中的明亮折射多面体不一致。因此当前样张应标记为预览受限；补图时应导出 Buffer A 原始输出、Image 后期输出和禁用上一帧反馈的对照图。
- 教学拆法：适合作为折射 ray 状态机和后期摄影链路案例。学习时不要只看最终截图，要拆 Buffer A 中“进入/离开玻璃体时 refractionRatio 翻转”和 Image 中“bokeh 放大高光”的关系。
