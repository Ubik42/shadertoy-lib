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
