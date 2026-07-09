# CoordSys - intersection

```yaml
id: lsfGDB
name: CoordSys - intersection
author: iq
source_url: https://www.shadertoy.com/view/lsfGDB
local_folder: assets/love-top-1000/000137-lsfGDB-CoordSys_-_intersection
thumbnail: assets/love-top-1000/000137-lsfGDB-CoordSys_-_intersection/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_coord_system_intersection_mit
draft_source: curation/generated/shaders/lsfGDB-CoordSys_-_intersection.md
```

## 视觉判断

画面是黑底中一组半透明、旋转的彩色圆盘/环形光斑。多个 disk 分布在三维空间中，互相叠加出亮黄、橙、绿的光晕，看起来像抽象的 lens flare 或发光粒子系统。

原始标签包括：3d, raytracing, intersection, disk。源码包含 MIT License，适合作为可复用的射线-局部坐标系相交教学样本。

## 代码理解

单 Image pass。核心函数 `intersectCoordSys(ro, rd, dc, du, dv)` 求射线与一个由中心 `dc`、局部基向量 `du/dv` 定义的平面坐标系的相交，返回 `vec3(t, s, r)`：`t` 是射线距离，`s/r` 是落点在局部坐标系中的二维坐标。

启用版本用三重积和 3x3 线性系统直接求解：分母是 `dot(cross(dv,du), rd)`，分子分别用 `cross(du,dv)`、`cross(oc,du)`、`cross(dv,oc)` 组合。源码还保留了 plane + projection 的更快但不那么优雅版本。

`render()` 循环 32 个 disk。每个 disk 的中心由 `hash3(i)` 随机生成，方向基向量由中心向量构造。若 `dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0`，说明射线命中单位圆盘，就调用 `shade()` 根据局部半径、角度和 disk id 生成旋转环纹颜色并加到累积颜色上。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。

## 可复用技巧

- 对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。
- 返回 `t,s,r` 的 intersector 可以同时解决命中排序和局部 UV。
- 多个透明 disk 可用简单 additive 累积实现发光光斑效果。
- 保留“优雅线性系统版”和“plane projection 快速版”便于教学对比。

## 局限

- 没有深度排序和真实透明混合，颜色只是简单加和。
- disk 没有遮挡和阴影，适合抽象可视化而非真实场景。
- 如果局部基向量接近平行或射线接近平面，数值稳定性需要额外保护。

## 后续复查重点

- 将本条加入“iq intersectors / ray-surface intersection”学习链。
- 前端可把它作为 MIT 许可、可安全复用的几何交点样本标注。
- 可补一张 `dc/du/dv` 局部坐标系示意图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsfGDB-CoordSys_-_intersection.md`
- Local folder: `assets/love-top-1000/000137-lsfGDB-CoordSys_-_intersection`
- Thumbnail: `assets/love-top-1000/000137-lsfGDB-CoordSys_-_intersection/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“解析相交 / 射线到局部二维坐标系”这一类。它不是 SDF，也不是 raymarch，而是展示如何让射线直接命中一个任意位置和朝向的局部平面，并得到局部坐标。

### 源码确认

`intersectCoordSys(ro,rd,dc,du,dv)` 返回 `vec3(t,s,r)`。启用实现用三重积解一个 3x3 线性系统：分母是 `dot(cross(dv,du), rd)`，分子用 `cross(du,dv)`、`cross(oc,du)`、`cross(dv,oc)` 组合。这样一次求解就能得到射线距离和落点在 `du/dv` 基底下的二维坐标。

`render` 循环 32 个 disk，每个 disk 用 `hash3(i)` 生成中心，再由中心方向构建局部基向量。若 `dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0`，说明命中单位圆盘，就用 `shade(vec4(tmp,i))` 按局部半径和角度生成发光环纹并累加。

### 和相邻案例的区别

它和 SDF disk 不同，不需要步进找表面；和 billboard sprite 不同，局部坐标来自真实 ray-plane 交点。适合用在贴花、portal、光斑、粒子片和任意平面 UI。

### 学习建议

读它时画出 `dc/du/dv` 三个量：中心、局部 u、局部 v。复用时要加数值保护，尤其是射线接近平面或 `du/dv` 退化时。

## 质量审计记录

审计结论：这是 MIT 授权的射线到任意局部二维坐标系解析相交样本，应放在 geometry.ray-setup-intersections / local coordinate intersection 节点。它是贴花、portal、disk、billboard 和平面 UI 的基础工具。

教学拆解应以 `intersectCoordSys(ro, rd, dc, du, dv)` 为核心：它直接解 3x3 线性系统，返回射线距离 `t` 以及落点在 `du/dv` 基底下的局部坐标 `s/r`；render 中循环多个随机 disk，用 `dot(tmp.yz,tmp.yz)<1` 判断单位圆命中，再在局部坐标里画环纹并 additive 累积。它展示了“相交和 UV 可以一次得到”，不需要 raymarch。

质量边界：没有真实透明排序、遮挡或阴影；射线接近平面或基向量退化时要做数值保护。手册中应配 `dc/du/dv` 示意图，并保留 MIT 来源。
