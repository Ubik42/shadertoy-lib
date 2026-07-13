# Trippy Triangle

```yaml
id: fslcDS
name: Trippy Triangle
author: Tater
source_url: https://www.shadertoy.com/view/fslcDS
local_folder: assets/love-top-1000/000287-fslcDS-Trippy_Triangle
render_sample: artifacts/render-samples/fslcDS-Trippy_Triangle.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

## 视觉理解

截图是一个鲜艳的三角不可能物体，类似 Penrose triangle，蓝绿粉橙色渐变很强。左上角有碎裂的黑色块状碎片，几根小长方体漂浮在主体周围，背景是强紫蓝色，整体像一张故意迷幻的 3D 图形海报。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`map` 用多个 box SDF 拼出三条互相连接的长条，再通过旋转、切割和 tip 结构制造三角错觉。代码里还加入了随时间旋转的小 blocks，它们围绕主体出现，提供截图中漂浮和破碎的块。

一个特殊点是 Voronoi 破碎：`vorMap` 用在已经命中过一次之后的表面区域，把局部位置变换后作为噪声/裂纹遮罩，形成碎裂边。作者注释也说尝试过让 Voronoi 内部法线更准确，最后保留了较混乱但有效的结构。`render` 中正常 raymarch 主体，再用 normal、软阴影/SSS 近似和强色彩后处理塑造“trippy”观感。

### 教学拆解建议

- 教学书中和 Refractive Polyhedron、Tribute to Marc-Antoine Mathieu 等构图型几何对照。
- 可补“固定视角错觉 vs 真实拓扑模型”的说明。
- 前端标签建议增加 impossible-object、orthographic-sdf、voronoi-crumble。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。

学习说明：

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

学习要点：
- 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。
- box 梁、tip 切割和相机角度共同决定错觉是否成立。
- Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。
- 强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

练习方向：
- 第一阶段固定近似正交相机方向，用三条 box 梁和 tip 切割拼出只从目标视角成立的 Penrose triangle；先不加颜色和破碎，只看黑白 silhouette 是否成立。
- 第二阶段将每条梁、端部切割和连接处单独上色调试，确认错觉来自局部 SDF 拼接而不是真实闭合拓扑；不同梁之间可以在空间中不连续，只要目标镜头里接上。
- 第三阶段加入 `vorMap` 式局部 Voronoi 破碎遮罩：第一次命中主体后再计算碎裂 mask，而不是模拟真实碎片拓扑；破碎是表面/局部遮罩，不是完整断裂物理。
- 第四阶段用强色彩渐变覆盖小的 SDF 拼接瑕疵，观察海报化调色如何帮助固定视角错觉成立；调色在这里是构图工具，不只是美化。
- 第五阶段加入漂浮小方块或局部碎片动画时保持它们服务主三角形轮廓，避免装饰遮住不可能结构的阅读。
- 第六阶段做自由相机对照，主动观察错觉如何失效，明确“固定视角图像装置”和“真实 3D 模型”的边界。
- 第七阶段整理 `map` 中历史尝试代码前先分离梁、切割、破碎和调色四层，避免维护时把装饰遮罩误当拓扑结构。
- 第八阶段文档中归为固定视角错觉几何/构图型 SDF，不要把它当作可任意旋转的 Penrose triangle 资产。
- 第九阶段做错觉参数表。记录相机 FOV、三条梁宽度、端部切割角度、梁间错位和颜色分区对 Penrose 读感的影响，找出错觉刚好成立的参数范围。
- 第十阶段做海报化版本。把几何固定后只改 palette、背景渐变、破碎遮罩和 bloom，生成几张不同风格图，说明本例更适合固定镜头图形设计和标题卡，而不是交互模型资产。

### 学习拆解与前端展示补充

- 增加 illusion-construction board。按三条 box 梁、tip 切割、局部错位、遮挡关系、固定相机和最终 silhouette 展示 Penrose triangle 如何只在目标镜头成立。
- 做 fixed-vs-free-camera comparison。提供目标正交视角、轻微偏转、透视相机、自由旋转四种预览，直接展示错觉失效边界。
- 建 Voronoi-crumble panel。分层显示第一次命中主体、`vorMap` mask、黑色碎裂块、旋转小方块、遮罩前后表面和真实拓扑缺失说明。
- 做 poster-color pass。拆 palette、背景渐变、梁面色块、破碎遮罩、软阴影/SSS 近似和最终 trippy 调色。
- 前端展示建议：提供 silhouette validation view、beam/tip toggles、camera-dependency warning, Voronoi crumble overlay、poster palette presets、license-unknown badge 和“固定视角错觉几何非可自由旋转真实 Penrose 模型”提示。

## 其他信息

### 可复用技巧

- 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。
- box 梁、tip 切割和相机角度共同决定错觉是否成立。
- Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。
- 强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

### 局限

- 视觉高度依赖固定视角，开启自由相机后错觉会被破坏。
- `map` 中历史尝试痕迹较多，可读性不算干净。
- 破碎效果更偏装饰遮罩，不是物理碎裂模拟。

### 二次复查记录

Trippy Triangle 是“不可能物体如何用 SDF 和相机约束成立”的样本。它不是构造了真实可转动的 Penrose triangle，而是在固定正交视角下，用几条 box 梁、tip 切割和强颜色遮挡拼出局部自洽的错觉。教学时应把它归入视觉构图/错觉几何，而不是物理三维建模。

`map` 先把坐标偏移、旋转，然后用长 box 拼出三条梁和一段 tip。相机使用近似正交方式：`rd=f` 固定，`ro+=(rd-f)*17.0` 让屏幕 uv 只改变射线起点。这种投影让三角错觉更容易维持，因为每条梁只需要对一个方向的观察成立。

破碎层依赖 `hitonce` 后的二次推进。第一次命中主体后，`vorMap` 以局部位置和 ray length 参与计算，把 Voronoi 差值当作 cut/mask，使部分表面出现碎裂和内侧黑块。它并没有生成真实碎片拓扑，但与旋转小 blocks 和强烈渐变配色叠在一起，足够制造“迷幻破碎”的视觉。

这篇适合讲一个重要经验：某些 shader art 不是为了做可验证的 3D 模型，而是为了从目标视角得到强图像。复用时可以保留 box 梁、固定视角、Voronoi mask 和高饱和渐变的组合，但如果要自由视角不可能物体，需要另做多视角约束或直接接受错觉失效。

### 质量审计记录

审计结论：这篇的分类应落在固定视角错觉几何/构图型 SDF。截图中的彩色不可能三角、黑色碎裂区和漂浮小方块，都不是为了构建可任意观察的真实物体，而是围绕一个固定相机方向组织局部 SDF、遮挡和后处理。

教学手册里应突出“目标图像优先”的 shader art 思路：三条 box 梁、tip 切割和近似正交相机共同制造 Penrose triangle 错觉；`vorMap` 与命中后的局部遮罩负责碎裂感；高饱和渐变把几何接缝转成风格特征。它适合和其他不可能物体、折纸式构图、多面体海报案例放在一起。

复用边界是视角依赖。把这类 shader 改成自由相机时，错觉会暴露；如果工程目标是互动模型，需要重新设计多视角拓扑或接受它只是一个“从指定镜头成立”的视觉装置。
