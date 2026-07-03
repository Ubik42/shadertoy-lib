# Traced Minkowski Tube

```yaml
id: 4lSXzh
name: Traced Minkowski Tube
author: Shane
source_url: https://www.shadertoy.com/view/4lSXzh
local_folder: assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube
thumbnail: assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_minkowski_tube_no_raymarch
draft_source: curation/generated/shaders/4lSXzh-Traced_Minkowski_Tube.md
```

## 视觉判断

画面是一个向前延伸的圆角方形隧道，内壁覆盖类似 Voronoi 蜂窝的红橙色块，中心逐渐变暗。它看起来像 raymarched tunnel，但作者明确强调：这个版本不使用 ray marching，而是解析求交后做 3D 函数映射和光照。

原始标签包括：raytracing, voronoi, tunnel, oldschool。它适合作为“老式 tunnel demo 如何提升到带 3D 法线/点光照”的教学样本。

## 代码理解

单 Image pass。源码开头有很长注释，说明核心思想：当相机 `ro.xy` 固定在原点、沿 z 前进时，内圆柱的交点距离可以近似写成 `1/length(rd.xy)`。本 shader 将圆柱距离换成 Minkowski 距离，用 `power=6` 和 `scale=vec2(.75,1)` 得到圆角方形截面：

`sDist = 1.0 / pow(dot(pow(abs(rd.xy)*scale, power), vec2(1)), 1/power)`。

交点 `sp = vec3(0,0,iTime*2) + rd*sDist`，法线由 Minkowski surface 的导数近似得到。`Voronesque()` 是一个 simplex/tetrahedron 风格的 3D Voronoi 近似函数，用同一个值同时做颜色、bump gradient 和反射环境假信息。光照使用相机前方一点光源，包含距离衰减、diffuse、specular 和假反射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

## 可复用技巧

- 对规则 tunnel，先找解析交点比 raymarch 更便宜。
- 通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。
- 同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。
- 法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

## 局限

- 相机假设强：`ro.xy` 固定在隧道中心，这让解析公式简单，但限制了自由飞行。
- 只适合规则 tube/tunnel 类结构，不能直接替代通用 SDF raymarch。
- Voronesque 是低成本近似，不是严格 Voronoi，边界质量服务于视觉而非几何精度。

## 后续复查重点

- 把该条和传统 cylindrical tunnel、raymarched tunnel、Voronoi bump 交叉引用。
- 可补一张 `rd -> sDist -> sp -> uv/function` 的解析流程图。
- 检索标签里应突出“无 raymarch / analytic tunnel intersection”。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lSXzh-Traced_Minkowski_Tube.md`
- Local folder: `assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube`
- Thumbnail: `assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube/thumbnail.jpg`
