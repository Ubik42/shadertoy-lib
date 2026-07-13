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
```

## 简介

一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。

## 视觉理解

画面像一个向下延伸的方形棱柱迷宫：顶部是灰色方块面，侧边有洋红/红色发光或着色面，整体由大小不一的 quadtree 方格挤出成高低不同的柱体。视觉关键词是 quadtree、网格、棱柱、程序建筑/抽象结构。

原始描述：Raymarching 2D SDF quadtree prisms using a quasi-traversal method。原始标签包括：raymarching, grid, voxel, square, quadtree, subdivide。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 做一张图解释 `gCD` 如何阻止 raymarch 跨 cell 过冲。
- 和 `Abandoned Construction` 建立“2D SDF 图案挤出”专题。
- 本地实现一个可调 `GSCALE` / subdivision 层级的变体，便于学习 quadtree 视觉效果。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。

学习要点：
- 这篇是“有限 quadtree 细分嵌入 SDF raymarch”的准遍历案例，不是真正持久化 quadtree 数据结构。
- `hm` 先给 cell 生成高度，`getGrid` 根据高度规则决定是否继续细分，`map` 再把 2D 方形 SDF 通过 `opExtrusion` 拉成 prism。
- `gCD` 是教学核心：它记录到当前 cell 边界的距离，`rayMarch` 用 `min(d*.9, gCD)` 防止跨 cell 过冲和边界漏判。
- `gSc/gP/gID/gBx` 等全局状态把 cell 尺寸、局部坐标、ID 和高度信息带到 shading，用于边缘线、顶/侧面材质和反射。
- 它适合和 voxel DDA、普通 box field 对照：这里没有显式格子数据遍历，但步长受离散边界约束。

练习方向：
- 先把 shading 改成 cell ID 彩色图，确认 quadtree 细分区域和层级。不要一开始看反射和纹理，先验证每个 cell 的尺寸、id 和细分决策是否稳定。
- 单独输出 `gCD` 灰度图，看 cell 边界附近为什么需要减小步长。`gCD` 是这篇的学习核心：它不是几何表面距离，而是离当前离散 cell 边界的安全距离。
- 将 quadtree 层级限制为 0、1、2，对比 prism 密度、边缘闪烁和性能。层级越高结构越丰富，但全局状态、边界距离和 shading 语义也越容易混乱。
- 把 `t += min(d*.9, gCD)` 改成普通 `t += d` 做对照，记录漏判和闪烁位置。这个对照能直观看出为什么在离散 cell 场景里只靠 SDF 距离不够。
- 缓存命中时的 `gP/gID/gSc/gBx` 并画顶面/侧面边线，理解几何语义如何传到材质层。顶面、侧面、边缘线和反射都应该从命中 cell 的局部信息派生。
- 做高度函数实验。固定 quadtree 细分，只改 `hm` 高度生成规则，观察 prism 从规则台阶、随机建筑块到地形柱状图的变化。高度决定题材语义，quadtree 只提供空间组织。
- 加入材质前后对照。先只看白模 prism，再开启边线、顶面/侧面差异、反射和阴影，记录哪些层负责结构识别，哪些层只是美化。这个案例不要被反射材质抢走学习重点。
- 最后把这个方法和真正 voxel DDA 做并排说明：本篇是程序函数里的有限 quadtree 准遍历，不是访问持久化体素/树结构。这样能避免把它误分类成普通 voxel engine。

### 学习拆解与前端展示补充

- 这篇应作为 quadtree SDF 准遍历案例。前端第一屏要标明它不是持久化 quadtree 数据结构，也不是纯 voxel DDA。
- Cell 调试要完整：`hm` 高度、细分层级、cell id、cell 尺寸 `gSc`、局部坐标 `gP`、高度 `gBx` 和 cell boundary 距离 `gCD`。
- 步进对照要突出 `gCD`：普通 `t+=d`、`t+=d*.9`、`t+=min(d*.9,gCD)` 三版的漏判、闪烁和步数。
- Shading 要从白模开始：白模 prism、边线、顶/侧面材质、cubemap 反射、soft shadow、AO 逐层开关。
- 前端展示建议：做成“2D SDF Quadtree Prisms 准遍历页”，包含 cell id 彩色图、`gCD` 热力图、层级开关、步进失败对照、命中全局状态表和 voxel DDA 对照。

## 其他信息

### 可复用技巧

- 距离场如果跨 cell 容易出错，可以在 `map()` 里额外返回到 cell 边界的距离，raymarch 时取 `min(distance, cellBoundary)`。
- 用全局变量缓存命中 cell 的局部坐标、尺寸和 ID，可以把几何信息带到 shading 阶段做边缘线和材质分面。
- 顶面与侧面可以通过法线主轴判断，再套不同配色逻辑。
- cubemap 反射可以给抽象几何增加空间感，不需要真实环境模型。

### 局限

- `getGrid()` 只有有限层级细分，不是通用可扩展 quadtree 数据结构。
- 几何由 shader 中的高度函数实时生成，没有持久化网格或编辑接口。
- 全局状态较多，改 raymarch 或 shading 时要注意 `gSc/gP/gID/gCD/gBx` 的更新顺序。

### 二次复查记录

### 学习定位

这个条目应放在“结构化空间划分 + SDF raymarch”章节。它不是纯视觉网格，而是在距离函数里携带 cell 尺寸、cell ID、局部坐标和到边界的距离，让学习者理解 SDF 与离散网格结构可以协同工作。

### 源码确认

源码中 `hm` 生成每个 cell 的高度并写入 `gBx`，`getGrid` 从 `GSCALE` 开始按高度规则有限细分，`map` 再用 `sBoxS` 和 `opExtrusion` 把 2D 方形挤成 prism。关键全局量是 `gCD`：它记录当前点到 cell 边界的距离，`rayMarch` 用 `t += min(d*.9, gCD)` 防止跨过 cell 边界产生漏判。

### 和相邻案例的区别

它和常规 raymarched box field 的区别是“准遍历”思想：步长不仅由几何距离决定，也受 cell boundary 限制。它和真正 voxel DDA 不同，没有显式访问体素数据结构，而是在程序函数中即时决定 quadtree 层级。

### 学习建议

建议先把 shading 全部换成 cell ID 彩色，确认细分结构；再显示 `gCD`，观察边界附近步长为何变小。练习时可以把 quadtree 层数减少到一级，比较闪烁、边缘线和棱柱密度如何变化。

### 质量审计记录

- 分类确认：应放在几何/体素网格/结构化空间划分章节。它不是通用 quadtree 数据结构，而是把有限 quadtree 细分嵌进 SDF raymarch 的教学案例。
- 技术可信度：已有分析准确抓住 `hm` 高度、`getGrid` 有限细分、`opExtrusion` 棱柱、`gCD` cell 边界距离和 `min(d*.9,gCD)` 防漏步。全局状态依赖需要在手册里讲清。
- 学习价值：适合讲 SDF 与离散网格边界如何协作。读者能学到仅有距离值不够时，可以把边界/语义信息同步带入 marching 与 shading。
- 对照关系：可与 voxel DDA、普通 box field、程序建筑挤出案例对照；本例代表“准遍历”而非真正体素遍历。
