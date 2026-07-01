# Radiance Cascades 3D

```yaml
id: X3XfRM
name: Radiance Cascades 3D
author: Mathis
source_url: https://www.shadertoy.com/view/X3XfRM
local_folder: assets/love-top-1000/000255-X3XfRM-Radiance_Cascades_3D
render_sample: artifacts/render-samples/X3XfRM-Radiance_Cascades_3D.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图基本是黑底上的白色几何/cubemap 切片，无法代表作者原始目标效果。结合代码和说明看，这个 shader 目标是 3D Radiance Cascades 全局光照实验，而不是抽象黑白图案；当前预览很可能受 cubemap pass、时间累积或本地渲染链路限制。

## 代码理解

Common pass 定义了场景几何、材质、天空光、太阳光、相交函数、GGX BRDF 等基础。Cubemap pass 将探针/方向数据塞进二维 cubemap 布局，逐级合并 radiance cascade。`WeightedSample` 会根据命中距离和 probe 位置估计可见性权重，用上一层级的射线距离帮助合并辐射信息。

Image pass 负责相机视图：先 ray trace 场景，如果命中表面，就从周围 probe 的 cubemap texel 中取间接光，再加太阳直射和材质响应。反射表面还会沿反射方向再次追踪并采样 cascades。作者说明中也提到这个方案有 temporal merging，所以会出现滞后和 flicker。

## 重写简介

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

## 可复用技巧

- 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。
- cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。
- probe 合并时加入命中距离/可见性权重，可减轻漏光。
- 实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

## 局限

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。
