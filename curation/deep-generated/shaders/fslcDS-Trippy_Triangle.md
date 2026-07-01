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

