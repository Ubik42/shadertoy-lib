# Path traced GI

```yaml
id: Wt3XRX
name: Path traced GI
author: loicvdb
source_url: https://www.shadertoy.com/view/Wt3XRX
local_folder: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI
render_sample: artifacts/render-samples/Wt3XRX-Path_traced_GI.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏，不能代表作者效果。结合代码看，它应是一个实时 path traced GI / 体积雾演示，依赖多 buffer 历史累积和重投影；当前预览链路很可能没有正确积累 Buffer A/C/D 的历史状态。

## 代码理解

Common 定义相机、SDF fractal scene、法线估计、Henyey-Greenstein 相函数、直接光和雾参数。Buffer B 负责主射线追踪，输出每个像素的命中位置。Buffer C 才是 GI 核心：如果命中物体，就用 cosine-weighted hemisphere sample 做间接光采样，并通过 `previousSample(hit)` 将当前 hit 投影回上一帧，在 3x3 邻域里找可接受的历史样本，实现只重投影 GI 的时域累积。

Buffer D 把 GI、直接光、发光项和体积散射合成：未命中处走背景/雾，命中处用 SDF 材质和 directLight，再沿视线分 `FogSteps` 累积体积光。Image pass 做 bloom 和 ACESFilm tonemap。

## 重写简介

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 bloom 分成不同 pass，只对 GI 部分做历史累积，以获得更锐利的实时全局光照结果。

## 可复用技巧

- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- `previousSample` 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。

## 局限

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview limited、多 buffer path traced GI、体积雾、reprojection 和 history accumulation；需要明确黑屏不是普通媒体缺失，而是反馈/历史链路问题。
- Pass / 状态结构：Common 定义 fractal SDF scene、材质、直接光、相机和雾参数。Buffer B 输出当前 hit position/depth；Buffer A 只是把上一帧 Buffer B 线性拷贝成 previous hit buffer。Buffer C 是 GI 历史层，读取当前 hit、previous hit 和上一帧 GI，`previousSample` 用上一帧相机投回屏幕并在 3x3 邻域筛选历史，`sampleIndirectLight` 做 cosine hemisphere indirect samples。Buffer D 合成 GI、directLight、emissive 和 `FogSteps` 体积散射。Image 做 bloom 和 ACESFilm。
- 资源判断：没有模型、音频或外部媒体资源；唯一 texture 是噪声/抖动辅助。效果成败取决于 buffer feedback 顺序、历史重投影和足够帧数。
- 当前预览问题：黑屏应优先查 Buffer B hit、Buffer C history、Buffer D composite 是否逐层有值，而不是按单 Image shader 调试。
- 后续排查动作：导出 Buffer B/C/D 和 Image 的分阶段截图，补“历史 buffer settle 帧数”测试；知识库拆“GI-only temporal reprojection”“path traced indirect + direct/fog composite”“feedback preview failure checklist”三个条目。
