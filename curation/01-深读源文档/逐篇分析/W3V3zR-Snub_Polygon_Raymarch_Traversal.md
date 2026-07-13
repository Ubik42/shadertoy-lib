# Snub Polygon Raymarch Traversal

```yaml
id: W3V3zR
name: Snub Polygon Raymarch Traversal
author: Shane
source_url: https://www.shadertoy.com/view/W3V3zR
local_folder: assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal
thumbnail: assets/love-top-1000/000113-W3V3zR-Snub_Polygon_Raymarch_Traversal/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_snub_polygon_raymarch_traversal
```

## 简介

一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。

## 视觉理解

缩略图像一片浅色砂岩/粉彩材质的程序化城邦，镜头从多边形建筑和塔状结构之间穿行。画面不是传统规则网格城市，而是基于 snub polygon 镶嵌的非正交块面，带有一点山城、堡垒和抽象地貌的混合感。

视觉重点是多边形单元遍历、挤出高度、边线和雾化远景。它适合作为“非方格程序城市”“raymarch traversal”“多边形 tessellation 场景”的参考。

## 代码理解与教学拆解

### 当前代码阅读

Common 提供多边形距离、八面体距离、hash 和旋转工具；Image pass 是主体。输入纹理通过 `tex3D` 做三平面采样，用来给地面和建筑表面增加颗粒材质。

`df` 和 `map` 是核心。代码把空间点折算到 snub 3,3,4,3,4 棱柱镶嵌的局部多边形单元中，得到单元 ID、边界距离和局部多边形点集。高度来自 `hm(id)`，多边形被 `opExtrusion` 挤出成柱体；部分单元再生成塔、尖顶或屋顶。`rayLine`/`distLineS` 用于计算到单元边界的距离，并用全局 `gCD` 限制 raymarch 步长，避免穿过 cell 边界漏检。

`trace` 最多 128 步，步长使用 `min(d*.8, gCD)`。命中后 `render` 计算法线、软阴影、AO、bump、边线和 fog，最后在 `mainImage` 做 tone mapping。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Common | common | `common.glsl` | - | - |
| Image | image | `image.glsl` | 0:texture shared image texture | 0:4dfGRr |

### 教学拆解建议

- 把 snub polygon 单元构造单独画成示意图，方便人类学习。
- 比较不使用 `gCD` 限步时的穿透问题，形成 traversal 经验卡。
- 记录纹理输入对材质的影响，判断是否可替换成纯程序噪声。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。

学习要点：
- 这篇是非正交 tessellation traversal，高级点在 snub polygon cell 和 `gCD` 限步，而不是单个建筑 primitive。
- 平面先被划入 snub 3,3,4,3,4 prism tessellation，多边形 cell ID 决定高度、塔、屋顶和材质变化。
- `map` 同时负责 cell 归属、几何生成、材质 ID 和 crossing distance，阅读时要先拆 traversal 再看表面材质。
- 非规则 cell 中仅依赖 SDF 距离可能一步跨过边界；`rayLine/distLineS` 计算当前 ray 到 cell 边界的 crossing distance。
- `trace` 使用 `min(d*.8, gCD)`，同时接近表面和安全穿越空间分区。
- 三平面纹理、AO、边线、soft shadow 和远雾负责把抽象多边形块面包装成程序城市场景。
- 它应和 voxel DDA、Voronoi cell、Polar Grid Traversal 对照，构成空间分区 raymarch 学习组。

练习方向：
- 第一阶段只画 snub polygon 分区。输出 cell ID、局部坐标、边界距离和相邻 cell 方向，不做任何建筑挤出，先确认非正交镶嵌的空间归属稳定。
- 第二阶段实现 crossing distance。用 `rayLine/distLineS` 计算当前 ray 到 cell 边界的 `gCD`，比较 `t += d`、`t += d*.8`、`t += min(d*.8,gCD)` 三版，专门记录跨 cell 穿透错误。
- 第三阶段让 cell 驱动几何。给每个 cell 用 hash 高度挤出柱体，再加入塔楼、屋顶、边线和材质概率，确认 cell ID 同时控制几何、样式和 object/material ID。
- 第四阶段输出 traversal 调试图。显示当前最近边、下一次 crossing、march step count、命中对象和边界线，帮助读者理解 `map` 同时做 cell 归属与几何生成。
- 第五阶段恢复场景材质。逐步加入 triplanar texture、AO、soft shadow、edge darkening、远雾和色调，让抽象多边形块面变成程序城邦。
- 第六阶段写空间划分对照。把它归入非正交 tessellation traversal，和 voxel DDA、Voronoi cell、重复格子 SDF 对比，强调它不是 voxel 方格也不是普通建筑 primitive。
- 增加 snub cell atlas。单独展示 3,3,4,3,4 镶嵌的 cell 类型、边、顶点、局部坐标和 ID 生成方式，让人先读懂空间分区。
- 做 `gCD` 安全步长实验。关闭 `gCD`、只用 `d*.8`、使用 `min(d*.8,gCD)` 三版录制穿透/漏检示例，形成 traversal 经验卡。
- 建 `map` 职责拆分图。cell 归属、边界 crossing、建筑高度、塔/屋顶生成、材质 ID、距离返回六个职责从混合函数中拆出来。
- 做非正交城市参数面板。cell 高度分布、塔楼概率、边线强度、纹理粗糙度、fog 距离和路径曲线分别可调，观察程序城邦语义如何形成。
- 前端展示建议：提供 tessellation atlas、gCD crossing debugger、map responsibility graph、cell-id material viewer、space-partition comparison 和“非正交 traversal”标签。

## 其他信息

### 可复用技巧

- 对非规则 cell raymarch，不能只依赖 SDF 距离；用 cell crossing distance 限制步长可以减少穿透错误。
- 多边形 ID 驱动高度、塔楼概率和材质变化，是程序城市场景的核心控制点。
- 三平面纹理采样适合给程序几何快速增加粗糙表面，不需要 UV 展开。
- AO、边线和远雾一起用，能让复杂多边形结构更容易读。

### 局限

- `map` 同时负责 cell 归属、建筑生成、材质 ID 和步长限制，后续维护难度较高。
- 动态路径固定在 `path(z)`，如果改成自由相机，需要重新检查 traversal 稳定性。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### 二次复查记录

这个条目应放在“非规则空间划分与 traversal”章节。它不是简单把 SDF primitive 摆成城市，而是先把平面划入 snub 3,3,4,3,4 prism tessellation 的多边形 cell，再根据 cell id 生成高度、塔、屋顶和边线。学习重点是 cell 坐标系，而不是单个建筑形状。

`gCD` 是必须讲清楚的核心。非规则镶嵌里，距离场给出的表面距离不一定能防止射线一步跨过 cell 边界；代码用 `rayLine` 计算当前 ray 到 cell 边界的 crossing distance，并在 `trace` 里用 `min(d*.8, gCD)` 限制步长。这是 traversal 思维：既要接近表面，也要安全穿越空间分区。

它适合和 voxel DDA、重复 cell SDF、Voronoi cell shader 放在同一学习群组。共同点是“空间被划分后，raymarch 不再只是 t += d”；不同点是本例 cell 不是方格也不是随机 Voronoi，而是规则但非正交的 snub 多边形镶嵌。这个差异对程序城市和非欧几何场景很有启发。

### 质量审计记录

- 分类确认：保持在 `geometry.voxel-grid` 下不够精确，教学书里应细分为“非正交 tessellation traversal / 多边形 cell raymarch”。它不是 voxel 方格，但与 DDA/空间分区遍历同属一组学习问题。
- 技术可信度：现有分析准确抓住 snub polygon cell、cell id 驱动高度、`gCD` 限制步长、三平面纹理和 fog/edge/AO。需要强调 `map` 同时承担 cell 归属和几何生成，阅读时应先拆 traversal 再看材质。
- 学习价值：适合放在空间划分章节的高级案例。读者能学习为什么非规则 cell 场景不能只依赖 `t += d`，还要考虑跨 cell 边界的安全距离。
- 对照关系：可和 voxel DDA、Voronoi cell、重复格子 SDF、程序城市案例对照。它补充的是规则但非正交多边形镶嵌下的 raymarch traversal 思维。
