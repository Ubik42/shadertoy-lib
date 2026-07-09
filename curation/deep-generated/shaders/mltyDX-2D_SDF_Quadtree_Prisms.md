# 2D SDF Quadtree Prisms

```yaml
id: mltyDX
name: 2D SDF Quadtree Prisms
author: Shane
source_url: https://www.shadertoy.com/view/mltyDX
local_folder: assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms
thumbnail: assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_quadtree_sdf
draft_source: curation/generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md
```

## 视觉判断

画面像一个向下延伸的方形棱柱迷宫：顶部是灰色方块面，侧边有洋红/红色发光或着色面，整体由大小不一的 quadtree 方格挤出成高低不同的柱体。视觉关键词是 quadtree、网格、棱柱、程序建筑/抽象结构。

原始描述：Raymarching 2D SDF quadtree prisms using a quasi-traversal method。原始标签包括：raymarching, grid, voxel, square, quadtree, subdivide。

## 代码理解

这是 single image pass。核心不是常规 voxel traversal，而是在 raymarch 的距离函数里同时计算 quadtree cell 与 cell 边界距离，形成“准遍历”。

关键路径：

- `hm(p)` 用旋转的 2D box SDF 生成高度图，同时把结果写入全局 `gBx` 供颜色使用。
- `getGrid(p, sc)` 从基础尺度 `GSCALE` 开始，根据 `hm(ip)` 决定是否继续细分，最多二级 quadtree，并返回局部坐标和 cell ID。
- `map(q3)` 用 `getGrid()` 得到当前 cell，把 `sBoxS()` 的 2D 方形距离通过 `opExtrusion()` 拉成棱柱。它还计算到下一条 cell 边界的距离 `gCD`，让 raymarch 不会在跨 cell 时过冲。
- `rayMarch()` 每步使用 `t += min(d*.9, gCD)`，结合 iq 的 edge desparkle trick，在方格边界处减少闪烁和漏步。
- `render()` 保存命中时的 cell 尺寸、局部坐标、ID 和 `gBx`，再做顶面/侧面材质、三平面贴图、cubemap 反射、边缘线、soft shadow 和 AO。
- `mainImage()` 相机沿 z 方向缓慢推进，`CAM_Z = 1./3.`，并用 fbm 轻微扭曲 ray 方向，让方格通道更有动态感。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/256f...jpg`<br>1:cubemap `/media/a/793a...png`<br>2:texture `/media/a/cb49...png` | 0:4dfGRr |

## 重写简介

一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。

## 可复用技巧

- 距离场如果跨 cell 容易出错，可以在 `map()` 里额外返回到 cell 边界的距离，raymarch 时取 `min(distance, cellBoundary)`。
- 用全局变量缓存命中 cell 的局部坐标、尺寸和 ID，可以把几何信息带到 shading 阶段做边缘线和材质分面。
- 顶面与侧面可以通过法线主轴判断，再套不同配色逻辑。
- cubemap 反射可以给抽象几何增加空间感，不需要真实环境模型。

## 局限

- `getGrid()` 只有有限层级细分，不是通用可扩展 quadtree 数据结构。
- 几何由 shader 中的高度函数实时生成，没有持久化网格或编辑接口。
- 全局状态较多，改 raymarch 或 shading 时要注意 `gSc/gP/gID/gCD/gBx` 的更新顺序。

## 后续复查重点

- 做一张图解释 `gCD` 如何阻止 raymarch 跨 cell 过冲。
- 和 `Abandoned Construction` 建立“2D SDF 图案挤出”专题。
- 本地实现一个可调 `GSCALE` / subdivision 层级的变体，便于学习 quadtree 视觉效果。

## 二次复查记录

### 学习定位

这个条目应放在“结构化空间划分 + SDF raymarch”章节。它不是纯视觉网格，而是在距离函数里携带 cell 尺寸、cell ID、局部坐标和到边界的距离，让学习者理解 SDF 与离散网格结构可以协同工作。

### 源码确认

源码中 `hm` 生成每个 cell 的高度并写入 `gBx`，`getGrid` 从 `GSCALE` 开始按高度规则有限细分，`map` 再用 `sBoxS` 和 `opExtrusion` 把 2D 方形挤成 prism。关键全局量是 `gCD`：它记录当前点到 cell 边界的距离，`rayMarch` 用 `t += min(d*.9, gCD)` 防止跨过 cell 边界产生漏判。

### 和相邻案例的区别

它和常规 raymarched box field 的区别是“准遍历”思想：步长不仅由几何距离决定，也受 cell boundary 限制。它和真正 voxel DDA 不同，没有显式访问体素数据结构，而是在程序函数中即时决定 quadtree 层级。

### 学习建议

建议先把 shading 全部换成 cell ID 彩色，确认细分结构；再显示 `gCD`，观察边界附近步长为何变小。练习时可以把 quadtree 层数减少到一级，比较闪烁、边缘线和棱柱密度如何变化。

## 质量审计记录

- 分类确认：应放在几何/体素网格/结构化空间划分章节。它不是通用 quadtree 数据结构，而是把有限 quadtree 细分嵌进 SDF raymarch 的教学案例。
- 技术可信度：已有分析准确抓住 `hm` 高度、`getGrid` 有限细分、`opExtrusion` 棱柱、`gCD` cell 边界距离和 `min(d*.9,gCD)` 防漏步。全局状态依赖需要在手册里讲清。
- 学习价值：适合讲 SDF 与离散网格边界如何协作。读者能学到仅有距离值不够时，可以把边界/语义信息同步带入 marching 与 shading。
- 对照关系：可与 voxel DDA、普通 box field、程序建筑挤出案例对照；本例代表“准遍历”而非真正体素遍历。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md`
- Local folder: `assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms`
- Thumbnail: `assets/love-top-1000/000122-mltyDX-2D_SDF_Quadtree_Prisms/thumbnail.jpg`
