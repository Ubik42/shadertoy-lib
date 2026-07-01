# Cook-Torrance

```yaml
id: XsXXDB
name: Cook-Torrance
author: xbe
source_url: https://www.shadertoy.com/view/XsXXDB
local_folder: assets/love-top-1000/000208-XsXXDB-Cook-Torrance
render_sample: artifacts/render-samples/XsXXDB-Cook-Torrance.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个经典材质测试房间：棋盘地面和墙面里摆放多排黄色球体，中间有一个青色透明/反射球。不同球的粗糙度、反射、折射和密度不同，用来比较 Cook-Torrance 高光与递归反射/折射。

## 代码理解

这是单 pass 传统 ray tracer，不是 SDF raymarch。源码定义 `Material`、`Light`、`Inter`，并提供 sphere/plane intersection。`shadeCookTorrance` 实现 Beckmann roughness、geometric attenuation、Schlick Fresnel 和 diffuse/specular density 混合。场景由三组 5x5 球组成：地面球改变 roughness/density；蓝墙方向的一组开启 reflection；橙墙方向的一组开启 refraction；中心大球同时反射和折射。

`raytraceRay` 找最近 plane/sphere 并做硬阴影；`raytrace` 在命中材质允许时最多追加 3 层 reflection 或 refraction，把递归贡献按 `1-density` 衰减累积。相机绕场景旋转，鼠标可改角度。它适合归入“传统光线追踪/BRDF 教学”，与后来的 IBL/PBR shader 不同。

## 重写简介

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

## 可复用技巧

- 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。
- Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。
- 即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

## 局限

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
