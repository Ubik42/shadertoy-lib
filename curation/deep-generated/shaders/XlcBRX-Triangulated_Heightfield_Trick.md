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

## 二次复查记录

Triangulated Heightfield Trick 是“高度场精确三角遍历”的基础算法条目，应放在地形章节的核心位置。它既不是 SDF sphere tracing，也不是普通 height raymarch；它把规则高度场当成真实三角网格，沿 xz grid 做 traversal，每一步只测试当前三角面。

`tr2` 的关键是状态复用。每个方格拆成两个三角形，初始三角需要三个高度样本；之后每跨到相邻三角，只更新新进入的那个顶点高度，另外两个顶点复用。因此 `SINGLE_SAMPLE` 模式下，每一步只调用一次 `height()`，但仍然得到 ray-plane 交点和三角面法线。命中判断不是“高度差足够小”，而是 ray 与当前三角平面的交点是否落在当前 traversal 区间内。

教学上它适合回答“为什么低多边形地形不一定要 mesh buffer”。只要地形是规则高度网格，就可以在 shader 内按 grid cell 逐步穿越，并用同一个 `tr2` 做主射线和 shadow ray。局限也清楚：它不能表达悬垂、洞穴或多层地貌。

## 后续复查重点

- 和 Triangulated Heightfield Trick 2/3、Tetrahedral Voxel Traversal 建立系列引用。
- 把 `SINGLE_SAMPLE` 和三采样版本的差异写成算法说明。
- 对 AI 检索增加“heightfield DDA / ray-plane triangle trick”关键词。
- 教学书中应与 `Terrian` 的 log-bisection height tracing 对照：一个追连续高度函数，一个追三角网格面。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md`
- Local folder: `assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick`
- Thumbnail: `assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick/thumbnail.jpg`

## 质量审计记录

审计结论：这是规则高度场三角网格 traversal 的核心算法案例，源码没有明确统一许可证。它应放在 geometry.heightfield-tracing / triangulated heightfield 节点，并与普通高度场 march、DDA 和低多边形地形章节交叉引用。

教学拆解应以 `tr2` 为中心：射线先进入高度场上界，再沿 xz uniform grid 做 DDA；每个格子被拆成两个三角形，维护当前三角的三个顶点，高度样本在跨三角时只更新新进入的那个顶点；命中测试是 ray-plane 交点是否落在当前 `t0..t1` 区间，而不是距离阈值。主射线和阴影射线共用同一个 traversal，显示了算法的完整性。

质量边界：只适用于规则网格高度场，不能表达悬垂、洞穴或多层结构；最多步数和低角度视线仍有成本。手册中应配 SINGLE_SAMPLE 状态复用示意，和连续高度函数二分追踪做对照。
