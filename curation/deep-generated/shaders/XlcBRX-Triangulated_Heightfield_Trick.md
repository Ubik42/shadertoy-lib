# Triangulated Heightfield Trick

```yaml
id: XlcBRX
name: Triangulated Heightfield Trick
author: fizzer
source_url: https://www.shadertoy.com/view/XlcBRX
local_folder: assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick
thumbnail: assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_triangulated_heightfield
draft_source: curation/generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md
```

## 视觉判断

画面是低多边形山地高度场：三角面片清晰可见，远处有雾化，地形颜色从绿色低地过渡到浅色高峰。视觉重点不是自然材质，而是“高度场被真实三角网格 raytrace”的几何结构。

原始描述说明这是一个 raytrace triangulated heightfield 的技巧：每测试一个三角形只采样一次 heightfield，把 ray-vs-triangle 降成 ray-vs-plane。

## 代码理解

单 Image pass。`height()` 用 value noise + fbm 生成高度场。核心函数是 `tr2(o, r)`：它先把射线推进到高度场上界 `maxh`，再在 xz 平面的 uniform grid 中做 DDA 遍历。

每个 grid cell 被对角线分成两个三角形。算法维护三个三角顶点 `ta/tb/tc`，每走到新 cell 或跨过 cell 对角线，只更新新进入的那个顶点高度。这样每步只需要一次 `height()`，而不是为当前三角形重新采三次高度。命中测试用 `hn = cross(ta-tb, tc-tb)` 得到三角面法线，`hh = dot(ta-o,hn)/dot(r,hn)` 是 ray-plane 交点；如果交点落在本 step 的 `t0..t1` 区间内，就认为命中当前三角。

主函数还用同一个 `tr2()` 发射 shadow ray。命中后用 checkerboard 区分三角边、按高度调色，再加 directional light 和 fog。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。

## 可复用技巧

- 高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。
- 将每个方格拆成两个三角面后，可把 ray-vs-triangle 简化为 ray-vs-plane + 当前 step 区间判断。
- 保留上一步三角顶点，只更新一个新顶点，是减少 height sampling 的关键。
- 主射线和阴影射线可共用同一个 traversal 函数，算法结构清晰。

## 局限

- 仅适用于规则网格高度场，不处理悬垂、洞穴或多层地形。
- `tr2()` 最多 450 步，远距离或低角度视线仍可能成本较高。
- 法线来自命中三角面，刻意保留 low-poly 外观，不适合光滑地形材质。

## 后续复查重点

- 和 Triangulated Heightfield Trick 2/3、Tetrahedral Voxel Traversal 建立系列引用。
- 把 `SINGLE_SAMPLE` 和三采样版本的差异写成算法说明。
- 对 AI 检索增加“heightfield DDA / ray-plane triangle trick”关键词。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md`
- Local folder: `assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick`
- Thumbnail: `assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick/thumbnail.jpg`
