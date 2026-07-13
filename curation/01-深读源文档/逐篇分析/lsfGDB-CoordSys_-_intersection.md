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
```

## 简介

一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。

## 视觉理解

画面是黑底中一组半透明、旋转的彩色圆盘/环形光斑。多个 disk 分布在三维空间中，互相叠加出亮黄、橙、绿的光晕，看起来像抽象的 lens flare 或发光粒子系统。

原始标签包括：3d, raytracing, intersection, disk。源码包含 MIT License，适合作为可复用的射线-局部坐标系相交教学样本。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。核心函数 `intersectCoordSys(ro, rd, dc, du, dv)` 求射线与一个由中心 `dc`、局部基向量 `du/dv` 定义的平面坐标系的相交，返回 `vec3(t, s, r)`：`t` 是射线距离，`s/r` 是落点在局部坐标系中的二维坐标。

启用版本用三重积和 3x3 线性系统直接求解：分母是 `dot(cross(dv,du), rd)`，分子分别用 `cross(du,dv)`、`cross(oc,du)`、`cross(dv,oc)` 组合。源码还保留了 plane + projection 的更快但不那么优雅版本。

`render()` 循环 32 个 disk。每个 disk 的中心由 `hash3(i)` 随机生成，方向基向量由中心向量构造。若 `dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0`，说明射线命中单位圆盘，就调用 `shade()` 根据局部半径、角度和 disk id 生成旋转环纹颜色并加到累积颜色上。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 将本条加入“iq intersectors / ray-surface intersection”学习链。
- 前端可把它作为 MIT 许可、可安全复用的几何交点样本标注。
- 可补一张 `dc/du/dv` 局部坐标系示意图。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。

学习要点：
- 对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。
- 返回 t,s,r 的 intersector 可以同时解决命中排序和局部 UV。
- 多个透明 disk 可用简单 additive 累积实现发光光斑效果。
- 保留“优雅线性系统版”和“plane projection 快速版”便于教学对比。

练习方向：
- 先画出 `dc/du/dv`：平面中心、局部 u 轴和局部 v 轴，并验证 `du/dv` 不退化；用线段或伪色显示局部坐标系方向。
- 实现 `intersectCoordSys(ro, rd, dc, du, dv)` 的三重积版本，返回 `t,s,r`，同时可视化命中距离和局部坐标；重点理解一次解析相交同时得到 UV。
- 保留“优雅线性系统版”和“plane projection 快速版”两种写法，比较可读性、数学含义和性能；这是 iq 教学样本的价值之一。
- 用 `dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0` 做单位 disk 命中，再在局部半径/角度中画环纹、扇区或 portal mask。
- 循环多个随机 disk，比较 additive 累积、按 t 排序混合和带遮挡测试三种透明处理；原例没有真实排序，工程接入时要补。
- 增加射线近平面、`du/dv` 接近平行、背面命中、局部坐标超界等数值保护，整理成贴花/portal/billboard 的可复用 intersector。
- 做一个 billboard sprite、地面 decal、portal 圆盘三种变体，验证同一个局部坐标求交入口可迁移。
- 保留 MIT 来源，并在教学页配 `dc/du/dv` 示意图；它是解析几何工具，不是 SDF/raymarch 案例。
- 增加局部坐标探针。鼠标指向某个 disk 时显示 `t/s/r`、局部半径、局部角度、命中正反面和当前 disk id，让“相交返回 UV”的价值可见。
- 做三重积公式分解图。分别显示 `cross(dv,du)`、`cross(oc,du)`、`cross(dv,oc)` 和分母接近 0 的区域，帮助学习者理解线性系统解的几何意义。
- 做排序与透明对照。把 32 个 disk 分别用 additive、按 t 排序 alpha、前后遮挡三种方式合成，说明原作发光叠加和真实透明的差别。
- 做退化基测试。故意缩短 `du`、让 `du/dv` 接近平行、让 ray 接近平面，显示需要的 epsilon 和 fallback 逻辑。
- 前端学习页建议提供 “basis axes / intersection values / local UV pattern / blend mode / degeneration tests” 五个视图，作为 MIT 解析相交工具卡。

### 学习拆解与前端展示补充

- 学习入口应是“解析相交同时得到局部 UV”。这篇是 MIT 工具卡，适合直接作为 decal、portal、billboard、disk 的几何基础教学。
- 前端应提供 basis axes 可视化：`dc` 中心、`du/dv` 基向量、ray、命中点、返回的 `t/s/r`、局部半径和局部角度。鼠标悬停 disk 时实时显示这些数值。
- 调试图建议包括三重积公式分解、plane projection 快速版、local UV pattern、单位圆 mask、背面剔除、additive/排序/遮挡混合和退化基测试。
- 可交互参数建议包括 disk 数量、`du/dv` 长度和夹角、ray 方向、正反面开关、blend mode、数值 epsilon 和显示公式。它可作为可复用解析相交模板入口。
- 前端展示建议：详情页标注 MIT 可复用，做“解析 intersector 实验台”，上方显示数学示意图，下方同步显示局部坐标图案、透明混合对照和退化保护。

## 其他信息

### 可复用技巧

- 对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。
- 返回 `t,s,r` 的 intersector 可以同时解决命中排序和局部 UV。
- 多个透明 disk 可用简单 additive 累积实现发光光斑效果。
- 保留“优雅线性系统版”和“plane projection 快速版”便于教学对比。

### 局限

- 没有深度排序和真实透明混合，颜色只是简单加和。
- disk 没有遮挡和阴影，适合抽象可视化而非真实场景。
- 如果局部基向量接近平行或射线接近平面，数值稳定性需要额外保护。

### 二次复查记录

### 学习定位

这个 shader 应该放在“解析相交 / 射线到局部二维坐标系”这一类。它不是 SDF，也不是 raymarch，而是展示如何让射线直接命中一个任意位置和朝向的局部平面，并得到局部坐标。

### 源码确认

`intersectCoordSys(ro,rd,dc,du,dv)` 返回 `vec3(t,s,r)`。启用实现用三重积解一个 3x3 线性系统：分母是 `dot(cross(dv,du), rd)`，分子用 `cross(du,dv)`、`cross(oc,du)`、`cross(dv,oc)` 组合。这样一次求解就能得到射线距离和落点在 `du/dv` 基底下的二维坐标。

`render` 循环 32 个 disk，每个 disk 用 `hash3(i)` 生成中心，再由中心方向构建局部基向量。若 `dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0`，说明命中单位圆盘，就用 `shade(vec4(tmp,i))` 按局部半径和角度生成发光环纹并累加。

### 和相邻案例的区别

它和 SDF disk 不同，不需要步进找表面；和 billboard sprite 不同，局部坐标来自真实 ray-plane 交点。适合用在贴花、portal、光斑、粒子片和任意平面 UI。

### 学习建议

读它时画出 `dc/du/dv` 三个量：中心、局部 u、局部 v。复用时要加数值保护，尤其是射线接近平面或 `du/dv` 退化时。

### 质量审计记录

审计结论：这是 MIT 授权的射线到任意局部二维坐标系解析相交样本，应放在 geometry.ray-setup-intersections / local coordinate intersection 节点。它是贴花、portal、disk、billboard 和平面 UI 的基础工具。

教学拆解应以 `intersectCoordSys(ro, rd, dc, du, dv)` 为核心：它直接解 3x3 线性系统，返回射线距离 `t` 以及落点在 `du/dv` 基底下的局部坐标 `s/r`；render 中循环多个随机 disk，用 `dot(tmp.yz,tmp.yz)<1` 判断单位圆命中，再在局部坐标里画环纹并 additive 累积。它展示了“相交和 UV 可以一次得到”，不需要 raymarch。

质量边界：没有真实透明排序、遮挡或阴影；射线接近平面或基向量退化时要做数值保护。手册中应配 `dc/du/dv` 示意图，并保留 MIT 来源。
