# Generators

```yaml
id: Xtf3Rn
name: Generators
author: Kali
source_url: https://www.shadertoy.com/view/Xtf3Rn
local_folder: assets/love-top-1000/000373-Xtf3Rn-Generators
render_sample: artifacts/render-samples/Xtf3Rn-Generators.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗色科幻场景，画面中有发光球体、重复结构和类似能量发生器的柱状/拱状形体，整体带有扫描线、暗角和旧显示器质感。它更像一个抽象机器空间，而不是自然景观。

## 代码理解

单 Image pass 的 raymarch 场景。`path` 定义相机和发光球沿时间移动的路径，`de` 是主距离估计函数：先把 `xz` 坐标周期折叠，再对 `p` 做多次 `abs` 折叠、反演缩放和旋转，得到重复的细长分形支架；同时用上下平面限制空间。`hid` 用来区分地板/结构/特殊表面，供光照阶段选择材质。

`raymarch` 还混入一个解析求交的微小球体。球体会 wobble，并在命中时反射射线；未命中但接近时贡献 glow。距离场命中后，`normal` 差分估算法线，`calcAO` 做环境遮蔽，`shadow` 可做硬阴影或用 AO 近似软阴影。`light` 将能量色、地板色、分形纹理和 specular 混合。最后 `mainImage` 加上畸变、雨噪声、扫描线和 vignette 后处理。

## 重写简介

一个抽象科幻发生器场景。它用折叠分形距离场生成重复机械结构，用移动发光球和能量带提供主视觉焦点，再通过 raymarch 光照、AO、glow、反射和 CRT 风格后处理形成暗色、发光、带扫描线的机器空间。

## 可复用技巧

- 折叠分形距离场适合快速生成复杂机械/外星结构。
- 小型解析球体可以和距离场混合，用来做高亮反射焦点。
- glow 可在 raymarch 循环里按“接近距离场但未命中”的程度积累。

## 局限

- 场景语义是抽象的，代码没有独立的“发电机部件”建模。
- 后处理风格较强，截图中的扫描线和暗角会影响几何细节判断。
- 参数高度耦合，适合学习分形空间塑形，不适合直接改成真实机械模型。

