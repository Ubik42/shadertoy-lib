# Radiance Cascades 3D

```yaml
id: X3XfRM
name: Radiance Cascades 3D
author: Mathis
source_url: https://www.shadertoy.com/view/X3XfRM
local_folder: assets/love-top-1000/000255-X3XfRM-Radiance_Cascades_3D
render_sample: artifacts/render-samples/X3XfRM-Radiance_Cascades_3D.png
deep_status: reviewed_code_preview_limited_radiance_cascades_cubemap
```

## 简介

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

## 视觉理解

本地截图基本是黑底上的白色几何/cubemap 切片，无法代表作者原始目标效果。结合代码和说明看，这个 shader 目标是 3D Radiance Cascades 全局光照实验，而不是抽象黑白图案；当前预览很可能受 cubemap pass、时间累积或本地渲染链路限制。

## 代码理解与教学拆解

### 当前代码阅读

Common pass 定义了场景几何、材质、天空光、太阳光、相交函数、GGX BRDF 等基础。Cubemap pass 将探针/方向数据塞进二维 cubemap 布局，逐级合并 radiance cascade。`WeightedSample` 会根据命中距离和 probe 位置估计可见性权重，用上一层级的射线距离帮助合并辐射信息。

Image pass 负责相机视图：先 ray trace 场景，如果命中表面，就从周围 probe 的 cubemap texel 中取间接光，再加太阳直射和材质响应。反射表面还会沿反射方向再次追踪并采样 cascades。作者说明中也提到这个方案有 temporal merging，所以会出现滞后和 flicker。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度。难度 5，定位：参考样本。

学习说明：

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

学习要点：
- 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。
- cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。
- probe 合并时加入命中距离/可见性权重，可减轻漏光。
- 实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

练习方向：
- 第一阶段画 probe 布局。把 Cube A 的 probe、cascade、cubemap 二维铺排做成 debug 图，标出 `probeCascade`、`probeSize`、surface probe position、theta/phi 方向和每层 ray interval。
- 第二阶段只做第一级 cascade。让每个 probe 方向 ray trace 解析场景，存储 radiance 与 hit distance，输出方向可见性和颜色图。先确认探针能“看见”场景。
- 第三阶段加入 cascade merge。实现 `WeightedSample` 合并上一层 probe，对比无可见性权重、距离权重过强、正常权重三版的漏光、变暗和边界 artifact。
- 第四阶段接 Image 读取。主画面先只采 `TextureCube` 的间接光，再逐步叠加太阳直射、GGX BRDF、天空光和反射二次追踪。每一步保留对照，避免把直接光误认为 GI。
- 第五阶段记录 temporal 行为。测试 temporal merge 的滞后、flicker、静态 probe 插值问题和相机移动后稳定时间，输出 Cube A 各 cascade 层与最终 Image 对照。
- 第六阶段写预览边界。当前本地黑白切片不能代表目标 GI；该条是实验性 3D Radiance Cascades / surface probe cache 案例，需要 cubemap pass、mipmap/lod 和累积状态完整支持。
- 增加 cascade/probe atlas viewer。显示 Cube A 中 5 级 cascade、probe position、probeSize、theta/phi 方向、ray interval、cubemap face/texel 和上一帧 ch3 来源。
- 做一级 probe raytrace 面板。每个 probe 方向的解析场景命中、radiance、hit distance、sky/sun contribution 和材质响应分开输出。
- 建 `WeightedSample` 合并调试。上一层 probe radiance、hit distance、可见性权重、距离权重过强/过弱、漏光/变暗 artifact 并排比较。
- 做 Image 光照来源剥离。只间接光、太阳直射、GGX BRDF、天空光、反射二次追踪、temporal merge 后最终图逐层开关。
- 前端展示建议：提供 radiance-cascade atlas debugger、probe-ray direction viewer、visibility-weighted merge panel、GI/direct light layer peel、temporal-flicker timeline、preview-limited cubemap badge 和“当前黑白切片非目标视觉”提示。

## 其他信息

### 可复用技巧

- 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。
- cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。
- probe 合并时加入命中距离/可见性权重，可减轻漏光。
- 实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

### 局限

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、复杂 GI、path/ray tracing、simulation/lighting 和 cubemap multi-pass；需要把“黑白切片截图”与真实 3D Radiance Cascades 实验分开。
- Pass / 状态结构：Common 定义解析 quad/box/sphere/cylinder 相交、场景材质、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心 probe cache，使用 cubemap pass 和上一帧 cubemap ch3，在 5 个 cascade 中按 surface probe position、方向 theta/phi、ray interval 和 `WeightedSample` 合并 radiance 与 hit distance。Image 只负责相机视图，命中表面后从 `TextureCube` 取间接光，结合太阳直射、材质和反射二次追踪。
- 资源判断：没有模型、贴图或音频资源；几何、材质和光照探针都是程序生成。唯一特殊依赖是本地 renderer 对 cubemap pass、mipmap/lod 和 temporal merge 的支持。
- 预览边界：本地截图像 cubemap/debug 切片，说明 Image 对 Cube A 的采样链路或累计状态没有完全稳定；这条不适合用单帧截图训练视觉标签。
- 调试建议：导出 Cube A 各 cascade 层和 Image 对照，加入 cubemap pass 回归；知识库拆“surface probe cubemap layout”“visibility weighted radiance cascade merge”“GI 预览失败诊断”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“3D Radiance Cascades / surface probe cubemap cache / 可见性加权间接光 / temporal merge GI”。它不是 path tracer，也不是普通抽象几何图；当前本地样张只显示黑白遮挡/切片，不能代表缩略图里的绿色房间全局光照效果。
- 源码证据：Common 提供解析几何相交、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心，`mainCubemap` 按 `probeCascade`、`probeSize`、probe position 和 theta/phi 方向铺排 5 级 cascade；`WeightedSample` 用上一层 probe 的 hit distance 估算可见性权重并合并 radiance。
- Image 证据：Image pass ray trace 相机视图，命中表面后用 `TextureCube` 从 cubemap probe 读取间接光，并叠加太阳直射；反射物体还会沿反射方向再次追踪并采样 cascades。源码注释明确讨论 temporal merging、static probe flicker 和插值限制。
- 预览状态：当前本地样张是黑白几何遮挡和切片形态，缩略图才显示房间 GI 目标；保留 `preview_limited_radiance_cascades_cubemap`，后续应导出 Cube A 分层和稳定后的 Image。
- 教学拆法：把它放在“实时 GI / radiance probe”章节，先讲 probe 布局和 ray interval，再讲 cascade merge 和 visibility weight，最后讲 Image 如何读取 probe 间接光；不要把当前黑白预览当视觉主体。
