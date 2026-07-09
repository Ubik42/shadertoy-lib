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

## 视觉判断

截图是一个鲜艳的三角不可能物体，类似 Penrose triangle，蓝绿粉橙色渐变很强。左上角有碎裂的黑色块状碎片，几根小长方体漂浮在主体周围，背景是强紫蓝色，整体像一张故意迷幻的 3D 图形海报。

## 代码理解

单 Image pass。`map` 用多个 box SDF 拼出三条互相连接的长条，再通过旋转、切割和 tip 结构制造三角错觉。代码里还加入了随时间旋转的小 blocks，它们围绕主体出现，提供截图中漂浮和破碎的块。

一个特殊点是 Voronoi 破碎：`vorMap` 用在已经命中过一次之后的表面区域，把局部位置变换后作为噪声/裂纹遮罩，形成碎裂边。作者注释也说尝试过让 Voronoi 内部法线更准确，最后保留了较混乱但有效的结构。`render` 中正常 raymarch 主体，再用 normal、软阴影/SSS 近似和强色彩后处理塑造“trippy”观感。

## 重写简介

一个用 box SDF 和旋转坐标拼出的彩色 Penrose triangle。主体由三条长方体梁构成，通过切割和视角制造不可能三角错觉，局部再用 Voronoi 裂纹和旋转小方块做破碎动画，配合强烈渐变和后处理形成迷幻几何效果。

## 可复用技巧

- 不可能物体可以不追求真实拓扑，而是为固定相机视角拼接局部 SDF。
- box 梁、tip 切割和相机角度共同决定错觉是否成立。
- Voronoi 纹理可作为局部破碎遮罩，不一定要完整改变几何拓扑。
- 强色彩渐变适合掩盖 SDF 拼接处的小瑕疵，同时增强海报感。

## 局限

- 视觉高度依赖固定视角，开启自由相机后错觉会被破坏。
- `map` 中历史尝试痕迹较多，可读性不算干净。
- 破碎效果更偏装饰遮罩，不是物理碎裂模拟。

## 二次复查记录

Trippy Triangle 是“不可能物体如何用 SDF 和相机约束成立”的样本。它不是构造了真实可转动的 Penrose triangle，而是在固定正交视角下，用几条 box 梁、tip 切割和强颜色遮挡拼出局部自洽的错觉。教学时应把它归入视觉构图/错觉几何，而不是物理三维建模。

`map` 先把坐标偏移、旋转，然后用长 box 拼出三条梁和一段 tip。相机使用近似正交方式：`rd=f` 固定，`ro+=(rd-f)*17.0` 让屏幕 uv 只改变射线起点。这种投影让三角错觉更容易维持，因为每条梁只需要对一个方向的观察成立。

破碎层依赖 `hitonce` 后的二次推进。第一次命中主体后，`vorMap` 以局部位置和 ray length 参与计算，把 Voronoi 差值当作 cut/mask，使部分表面出现碎裂和内侧黑块。它并没有生成真实碎片拓扑，但与旋转小 blocks 和强烈渐变配色叠在一起，足够制造“迷幻破碎”的视觉。

这篇适合讲一个重要经验：某些 shader art 不是为了做可验证的 3D 模型，而是为了从目标视角得到强图像。复用时可以保留 box 梁、固定视角、Voronoi mask 和高饱和渐变的组合，但如果要自由视角不可能物体，需要另做多视角约束或直接接受错觉失效。

## 后续复查重点

- 教学书中和 Refractive Polyhedron、Tribute to Marc-Antoine Mathieu 等构图型几何对照。
- 可补“固定视角错觉 vs 真实拓扑模型”的说明。
- 前端标签建议增加 impossible-object、orthographic-sdf、voronoi-crumble。

## 质量审计记录

审计结论：这篇的分类应落在固定视角错觉几何/构图型 SDF。截图中的彩色不可能三角、黑色碎裂区和漂浮小方块，都不是为了构建可任意观察的真实物体，而是围绕一个固定相机方向组织局部 SDF、遮挡和后处理。

教学手册里应突出“目标图像优先”的 shader art 思路：三条 box 梁、tip 切割和近似正交相机共同制造 Penrose triangle 错觉；`vorMap` 与命中后的局部遮罩负责碎裂感；高饱和渐变把几何接缝转成风格特征。它适合和其他不可能物体、折纸式构图、多面体海报案例放在一起。

复用边界是视角依赖。把这类 shader 改成自由相机时，错觉会暴露；如果工程目标是互动模型，需要重新设计多视角拓扑或接受它只是一个“从指定镜头成立”的视觉装置。
