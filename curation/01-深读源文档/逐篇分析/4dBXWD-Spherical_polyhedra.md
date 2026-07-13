# Spherical polyhedra

```yaml
id: 4dBXWD
name: Spherical polyhedra
author: nimitz
source_url: https://www.shadertoy.com/view/4dBXWD
local_folder: assets/love-top-1000/000164-4dBXWD-Spherical_polyhedra
render_sample: artifacts/render-samples/4dBXWD-Spherical_polyhedra.png
deep_status: reviewed_visual_and_code
```

## 简介

一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 dodecahedron/icosahedron/cube/octahedron 的球面 tiling。

## 视觉理解

截图是黑底霓虹线框球，球面被多面体分片图案覆盖，背景也有延伸线条。当前时间点显示的是其中一种正多面体投影，原作会在 dodecahedron、icosahedron、cube、octahedron 间切换。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。作者的核心想法是把正多面体的各个面投影到球面：不是显式构建球面网格，而是对方向向量反复旋转到某个面朝向，再用 `uv = vec2(p.z,p.y)/p.x` 做类似面投影。每种正多面体都有对应函数：`dod`、`ico`、`octa`、`cub`。

纹理函数 `texpent`、`textri`、`textri2`、`texcub` 分别绘制五边形、三角形、方形面内的程序线条和颜色。多面体函数在循环里旋转方向、生成 uv、采样对应纹理，并用 `min` 合并多个面投影，最后 `1-col` 得到亮线。

主函数用 ray-sphere intersection `iSphere2` 判断是否命中单位球。即使命中前，也按视线方向绘制背景投影；命中后同时采样球前表面和后表面，并按当前 `sel` 选择多面体类型混合。鼠标和时间共同旋转相机。

### 教学拆解建议

- 标签建议：spherical projection、regular polyhedra、face UV、transparent sphere、dodecahedron、icosahedron。
- 手册中建议说明“旋转到面朝向”如何替代显式面网格。
- 可和对称折叠 SDF 区分：本条产生的是球面纹理投影，不是实体距离场。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、相机射线与解析几何求交。难度 3，定位：教程样本。

学习说明：

一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 dodecahedron/icosahedron/cube/octahedron 的球面 tiling。

学习要点：
- 球面分片不一定要 mesh；这篇通过方向旋转到正多面体面朝向，再做平面投影得到面内 UV。
- `dod/ico/octa/cub` 分别代表十二面体、二十面体、八面体和立方体的面投影循环，展示同一投影框架可切换不同面族。
- `texpent/textri/texcub` 在面坐标里画五边形、三角形或方形线条，图案是球面纹理投影，不是实体距离场几何。
- ray-sphere intersection 得到前后球面点，前后同时采样让透明球体出现内外两层霓虹结构。
- 手写旋转矩阵适合固定正多面体演示；若要任意 tiling，需要额外生成面朝向和投影数据。

练习方向：
- 第一阶段实现 ray-sphere intersection。显示命中/未命中、前表面深度、后表面深度和球面法线方向颜色，先确认画面确实是在一个透明球壳上承载图案。
- 第二阶段做单一面族投影。先选 cube 或 octahedron，写一组面朝向旋转，把球面方向转到当前面坐标系，再用 `uv = vec2(p.z,p.y)/p.x` 得到面内坐标。
- 第三阶段输出投影调试图。显示当前面编号、局部 UV、面边界距离、面中心方向和接缝位置，观察球面方向如何被分配到不同正多面体面。
- 第四阶段在面 UV 中画图案。先画网格、中心点和边界线，再扩展到方形、三角形、五边形线条；记录极点、面边界、UV 拉伸和接缝如何随面族变化。
- 第五阶段扩展多面体族。实现 `cub/octa/ico/dod` 多组面循环，用同一纹理函数框架切换方形、三角形和五边形面族，整理每类需要的面朝向数量和手写矩阵复杂度。
- 第六阶段加入前后表面采样。分别显示前表面、后表面、按深度衰减后的后表面和最终透明混合，解释内外两层霓虹结构来自两次球面投影采样。
- 第七阶段做动态与稳定性测试。旋转球体或旋转面族，观察接缝、闪烁和透明层叠是否稳定；重点检查后表面图案和前表面图案是否因混合顺序变脏。
- 第八阶段写教学边界。明确它是球面纹理投影和正多面体面 UV，不是实体 SDF 多面体、真实几何折叠或任意 tiling 系统；扩展任意面族时应离线生成面朝向和投影数据。

- 增加 ray-sphere intersection viewer。显示命中/未命中、前表面点、后表面点、法线方向、透明混合顺序和背景方向投影。
- 做面投影 inspector。显示 cube/octa/ico/dod 面朝向、旋转到面局部空间、`uv = vec2(p.z,p.y)/p.x`、面编号、接缝和 UV 拉伸。
- 建面内纹理语法面板。分别展示 `texcub`、`textri`、`textri2`、`texpent` 的边线、中心、面边界、颜色和 `min` 合并结果。
- 做球面投影 vs 实体几何对照。并排显示球面纹理投影、SDF 多面体、icosahedral folding、真实 mesh tiling 的数据差异，避免误归类。
- 前端展示建议：提供 front/back sphere sampler、polyhedron-face projection inspector、face-texture tabs、seam/stretch debug overlay、family switcher、CC BY-NC-SA badge 和“球面纹理投影非实体多面体 SDF”提示。

## 其他信息

### 可复用技巧

- 球面分片不一定要 mesh，可通过方向旋转加平面投影在 fragment shader 中完成。
- 前后球面同时采样能让透明球体出现内外层图案。
- 正多面体面旋转矩阵可预计算，实时 shader 里只保留少量循环。

### 局限

- 注释也指出 tetrahedron 面太少会产生重变形，因此没有纳入。
- 旋转参数手工硬编码，扩展到任意球面 tiling 需要额外生成工具。

### 二次复查记录

这条应放进“球面投影与正多面体分片”章节。它不是构建球面 mesh，也不是 SDF 多面体；核心是把观察方向或球面命中点旋转到若干正多面体面朝向，再用 `uv = vec2(p.z,p.y)/p.x` 得到面内坐标。

`dod`、`ico`、`octa`、`cub` 分别封装十二面体、二十面体、八面体和立方体的面投影循环，`texpent`、`textri`、`textri2`、`texcub` 负责在五边形、三角形或方形面坐标中画线条和颜色。多个面投影用 `min` 合并，得到透明球面上的霓虹分片图案。

主函数先用 `iSphere2` 做 ray-sphere intersection。未命中时仍按方向画背景投影；命中时同时采样前表面 `pos` 和后表面 `pos2`，因此画面有透明球体内外两层结构。手册中可把它作为“方向空间贴图/球面 tiling”案例，而不是几何建模案例。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的球面正多面体投影案例，核心是方向空间/球面贴图，而不是实体多面体建模。它适合放在“球面映射、面投影与 tiling”章节。

教学拆解应先讲 ray-sphere intersection 得到前后球面点，再讲 `dod/ico/octa/cub` 如何通过预设旋转把方向转到不同正多面体面朝向，用 `uv = vec2(p.z,p.y)/p.x` 得到面坐标，并由 `texpent/textri/texcub` 绘制面内线条。前后表面同时采样，是透明球体有内外层图案的原因。

质量边界：旋转和面类型是手写硬编码，不能自动泛化到任意球面 tiling；tetrahedron 因面太少和变形问题未纳入。索引中应与 icosahedral folding/SDF polyhedron 区分，避免把纹理投影误认为距离场几何。
