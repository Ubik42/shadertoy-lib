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
```

## 简介

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

## 视觉理解

画面是一个向前延伸的圆角方形隧道，内壁覆盖类似 Voronoi 蜂窝的红橙色块，中心逐渐变暗。它看起来像 raymarched tunnel，但作者明确强调：这个版本不使用 ray marching，而是解析求交后做 3D 函数映射和光照。

原始标签包括：raytracing, voronoi, tunnel, oldschool。它适合作为“老式 tunnel demo 如何提升到带 3D 法线/点光照”的教学样本。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。源码开头有很长注释，说明核心思想：当相机 `ro.xy` 固定在原点、沿 z 前进时，内圆柱的交点距离可以近似写成 `1/length(rd.xy)`。本 shader 将圆柱距离换成 Minkowski 距离，用 `power=6` 和 `scale=vec2(.75,1)` 得到圆角方形截面：

`sDist = 1.0 / pow(dot(pow(abs(rd.xy)*scale, power), vec2(1)), 1/power)`。

交点 `sp = vec3(0,0,iTime*2) + rd*sDist`，法线由 Minkowski surface 的导数近似得到。`Voronesque()` 是一个 simplex/tetrahedron 风格的 3D Voronoi 近似函数，用同一个值同时做颜色、bump gradient 和反射环境假信息。光照使用相机前方一点光源，包含距离衰减、diffuse、specular 和假反射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 把该条和传统 cylindrical tunnel、raymarched tunnel、Voronoi bump 交叉引用。
- 可补一张 `rd -> sDist -> sp -> uv/function` 的解析流程图。
- 检索标签里应突出“无 raymarch / analytic tunnel intersection”。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

学习要点：
- 对规则 tunnel，先找解析交点比 raymarch 更便宜。
- 通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。
- 同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。
- 法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

练习方向：
- 先从圆柱 tunnel 解析交点开始，推导相机居中时 `sDist` 为什么可由 `rd.xy` 直接算出。规则隧道的截面和相机关系足够简单时，不需要循环 raymarch；射线方向在 xy 平面上的分量就能决定撞到内壁所需的距离。
- 把圆形截面替换为 Minkowski 距离，调 `power` 和 `scale`，观察圆形、圆角方形和硬边 tube 的过渡。Minkowski power 越接近圆形，边缘越柔；power 增大后截面会向方形和硬边过渡。这个参数化很适合做 oldschool tunnel、管道和抽象通道。
- 用 `sDist` 得到交点 `sp` 后，先只显示解析法线，再加入 Minkowski surface derivative。解析交点只告诉你撞到哪里，法线才决定光照和立体感；对于非圆截面，法线不能简单用圆柱径向方向，需要使用截面函数的导数。
- 在 `sp` 上采 `Voronesque()`，分别用它驱动 albedo、bump gradient 和伪反射，理解“先求交、再铺程序纹理”的流程。同一个程序函数可以同时提供颜色变化、局部凹凸和反射扰动，这让规则隧道在很低成本下显得复杂。
- 最后测试相机离开中心、左右偏移和自由旋转，记录解析公式的适用边界与 raymarch tunnel 的自由度差异。解析 tunnel 便宜但依赖规则几何和受控相机；复杂洞穴、分岔通道、任意 SDF 组合或大幅偏离中心的镜头，通常还是要回到 raymarch 或网格。
- 增加 `rd -> sDist -> sp` 流程图。显示屏幕 ray、xy 截面方向、Minkowski 距离、解析交点和 z 向滚动，让“没有 raymarch”成为第一眼可见的教学重点。
- 做截面 power/scale 面板。圆形、圆角方形、近似硬方管三种截面并排，标出对应法线变化和高光集中区域。
- 建法线/凹凸分离图。基础 Minkowski derivative normal、Voronesque gradient bump、最终合成法线三栏显示，说明纹理细节不是几何求交的一部分。
- 做解析 tunnel vs SDF raymarch 对比。相同截面下比较步数、可自由移动相机范围、分岔能力和成本，帮助学习“几何约束决定求交策略”。
- 前端展示建议：提供 analytic-intersection diagram、cross-section controls、voronesque layer toggles、camera-boundary test、raymarch comparison 和“no raymarch”标签。

## 其他信息

### 可复用技巧

- 对规则 tunnel，先找解析交点比 raymarch 更便宜。
- 通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。
- 同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。
- 法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

### 局限

- 相机假设强：`ro.xy` 固定在隧道中心，这让解析公式简单，但限制了自由飞行。
- 只适合规则 tube/tunnel 类结构，不能直接替代通用 SDF raymarch。
- Voronesque 是低成本近似，不是严格 Voronoi，边界质量服务于视觉而非几何精度。

### 二次复查记录

这条是“不要一看到 tunnel 就 raymarch”的反例教学。相机在管道中心附近且沿 z 方向看时，圆柱 tunnel 的交点可以直接从 `rd.xy` 推出；这里进一步把圆形截面换成 Minkowski 距离，`power=6` 和 `scale` 让截面变成圆角方形。`sDist=1/pow(dot(pow(abs(rd.xy)*scale,power)),1/power)` 就是从视线到内壁交点的解析距离。

得到交点 `sp` 后，shader 才在表面上做内容：`Voronesque(sp*2.5)` 提供颜色、bump gradient 和伪反射，Minkowski surface derivative 给基础法线，再叠加 `Voronesque` 梯度形成内壁凹凸。它继承 oldschool tunnel demo 的效率，又比纯 2D tunnel 多了 3D 法线和点光照。

教学手册里应把它放在解析求交章节：规则 tube、球、平面等能解析求交的形体，不必总用通用 SDF march。局限是相机假设很强，不能自由离开中心，也不适合复杂分岔隧道。它的价值是让学习者理解“求交策略要匹配几何约束”。

### 质量审计记录

审计结论：这是解析求交的圆角方形隧道案例，源码没有明确统一许可证。它应放在 geometry.ray-setup-intersections / analytic tunnel 节点，用来反向提醒学习者：规则几何不必总用 SDF raymarch。

教学拆解应先讲相机约束：当相机位于隧道中心附近并沿 z 方向观察时，内壁交点可由 `rd.xy` 直接推导；将圆柱距离替换为 Minkowski 距离后，`power` 和 `scale` 控制圆形到圆角方形截面的过渡。得到 `sp` 交点后，再用 `Voronesque` 同时驱动颜色、bump gradient 和伪反射，基础法线来自 Minkowski surface derivative。这里的主线是“先解析求交，再在表面上铺程序纹理”。

质量边界：公式强依赖相机居中和规则管道，不能替代复杂洞穴、分岔 tunnel 或自由飞行场景。手册中应配 `rd -> sDist -> sp -> Voronesque` 流程图，和 raymarched tunnel 做成本/自由度对比。
