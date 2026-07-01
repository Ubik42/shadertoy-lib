# Plasma Globe

```yaml
id: XsjXRm
name: Plasma Globe
author: nimitz
source_url: https://www.shadertoy.com/view/XsjXRm
local_folder: assets/love-top-1000/000765-XsjXRm-Plasma_Globe
render_sample: artifacts/render-samples/XsjXRm-Plasma_Globe.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑紫背景中的玻璃等离子球：中心粉色发光核伸出多条蓝白电弧，电弧末端贴近球壳形成粉色亮斑。外层球壳有淡紫色体积边界。

## 代码理解

单 Image pass，采样一张噪声纹理。核心是两套 march：

- `march` 找到电弧路径附近的距离。
- `vmarch` 做体积发光累积。
- `path` 为每条电弧生成从中心到球壳的弯曲路径。
- `iSphere2` 求射线穿过单位球的进入/退出距离。

`NUM_RAYS` 控制电弧数量，`VOLUMETRIC_STEPS` 控制体积采样。它不是真实电场模拟，而是多条程序曲线的体积发光。

## 重写简介

一个程序化等离子球 shader。它在透明球体内部生成多条从中心伸向球壳的随机弯曲路径，通过体积 march 累积蓝白电弧和粉色端点发光，再加上球壳暗紫边界。适合学习曲线路径体积发光、球体裁剪和电弧类效果。

## 可复用技巧

- 电弧可以建模为“到动态曲线的距离”，不必模拟电磁。
- 先用球体求交限制体积，再在球内 march，能节省计算。
- 端点亮斑能显著增强“电弧打到玻璃壳”的感觉。

## 局限

- 真实物理性弱，主要是视觉拟态。
- 电弧数量增加很快变贵。

