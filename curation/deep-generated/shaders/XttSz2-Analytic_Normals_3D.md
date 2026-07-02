# Analytic Normals 3D

```yaml
id: XttSz2
name: Analytic Normals 3D
author: iq
source_url: https://www.shadertoy.com/view/XttSz2
local_folder: assets/love-top-1000/000184-XttSz2-Analytic_Normals_3D
render_sample: artifacts/render-samples/XttSz2-Analytic_Normals_3D.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是在黑色背景中的一团白灰色岩块/噪声体，外部被盒子裁切出平面断面，表面有细碎凹凸和柔和遮蔽。视觉上像一块被程序噪声切出来的 3D 云石或岩石，重点不是造型，而是展示 analytic normal 的稳定高光和遮蔽。

## 代码理解

单 Image pass，源码标注 MIT License。`noised` 是核心：它返回 `vec4(value, derivative.xyz)`，在计算 3D value noise 时同时解析求出平滑插值函数的导数。`fbmd` 叠加 8 层 noise，并同步累加每层导数；`map` 把 noise distance 与 `sdBox` 裁切距离比较，返回距离以及可直接使用的法线/导数方向。

`interesect` 先用 `iBox` 做盒体包围相交，再在盒内最多 128 步 raymarch。命中后默认直接使用 marching 返回的 `tnor.yzw` 作为法线，不再调用中心差分 `calcNormal`。`SHOW_NUMERICAL_NORMALS` 宏可切换到数值法线作对比。`calcAO` 用 32 个 spherical Fibonacci 方向采样环境遮蔽，最后用 Fresnel、高光和 gamma 形成当前岩块效果。

## 重写简介

一个 3D value noise 解析法线教学 shader。它在噪声函数中同时计算值和导数，把 fBm 的导数一路传到 raymarch 命中结果，从而避免每个像素再用多次 `map` 中心差分求法线。

## 可复用技巧

- 噪声如果能返回导数，法线、bump、流向和梯度效果都能直接复用。
- Raymarch 命中时把距离和法线一起返回，可减少后续重复 `map` 调用。
- `iBox` 包围体相交能显著减少空射线 marching。
- Spherical Fibonacci 方向适合做少量均匀 AO 采样。

## 局限

- 解析法线只覆盖可解析求导的噪声部分；复杂 boolean、min/max 和裁切边界仍可能有不连续。
- 数值法线更容易做过滤抗锯齿，源码注释也提醒 analytic normal 并非总是更好。
- 这是 noise distance 教学，不是完整岩石材质或通用几何建模方案。
