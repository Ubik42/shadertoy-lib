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

## 视觉判断

截图是黑底霓虹线框球，球面被多面体分片图案覆盖，背景也有延伸线条。当前时间点显示的是其中一种正多面体投影，原作会在 dodecahedron、icosahedron、cube、octahedron 间切换。

## 代码理解

单 Image pass。作者的核心想法是把正多面体的各个面投影到球面：不是显式构建球面网格，而是对方向向量反复旋转到某个面朝向，再用 `uv = vec2(p.z,p.y)/p.x` 做类似面投影。每种正多面体都有对应函数：`dod`、`ico`、`octa`、`cub`。

纹理函数 `texpent`、`textri`、`textri2`、`texcub` 分别绘制五边形、三角形、方形面内的程序线条和颜色。多面体函数在循环里旋转方向、生成 uv、采样对应纹理，并用 `min` 合并多个面投影，最后 `1-col` 得到亮线。

主函数用 ray-sphere intersection `iSphere2` 判断是否命中单位球。即使命中前，也按视线方向绘制背景投影；命中后同时采样球前表面和后表面，并按当前 `sel` 选择多面体类型混合。鼠标和时间共同旋转相机。

## 重写简介

一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 dodecahedron/icosahedron/cube/octahedron 的球面 tiling。

## 可复用技巧

- 球面分片不一定要 mesh，可通过方向旋转加平面投影在 fragment shader 中完成。
- 前后球面同时采样能让透明球体出现内外层图案。
- 正多面体面旋转矩阵可预计算，实时 shader 里只保留少量循环。

## 局限

- 注释也指出 tetrahedron 面太少会产生重变形，因此没有纳入。
- 旋转参数手工硬编码，扩展到任意球面 tiling 需要额外生成工具。

## 二次复查记录

这条应放进“球面投影与正多面体分片”章节。它不是构建球面 mesh，也不是 SDF 多面体；核心是把观察方向或球面命中点旋转到若干正多面体面朝向，再用 `uv = vec2(p.z,p.y)/p.x` 得到面内坐标。

`dod`、`ico`、`octa`、`cub` 分别封装十二面体、二十面体、八面体和立方体的面投影循环，`texpent`、`textri`、`textri2`、`texcub` 负责在五边形、三角形或方形面坐标中画线条和颜色。多个面投影用 `min` 合并，得到透明球面上的霓虹分片图案。

主函数先用 `iSphere2` 做 ray-sphere intersection。未命中时仍按方向画背景投影；命中时同时采样前表面 `pos` 和后表面 `pos2`，因此画面有透明球体内外两层结构。手册中可把它作为“方向空间贴图/球面 tiling”案例，而不是几何建模案例。

## 后续复查重点

- 标签建议：spherical projection、regular polyhedra、face UV、transparent sphere、dodecahedron、icosahedron。
- 手册中建议说明“旋转到面朝向”如何替代显式面网格。
- 可和对称折叠 SDF 区分：本条产生的是球面纹理投影，不是实体距离场。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的球面正多面体投影案例，核心是方向空间/球面贴图，而不是实体多面体建模。它适合放在“球面映射、面投影与 tiling”章节。

教学拆解应先讲 ray-sphere intersection 得到前后球面点，再讲 `dod/ico/octa/cub` 如何通过预设旋转把方向转到不同正多面体面朝向，用 `uv = vec2(p.z,p.y)/p.x` 得到面坐标，并由 `texpent/textri/texcub` 绘制面内线条。前后表面同时采样，是透明球体有内外层图案的原因。

质量边界：旋转和面类型是手写硬编码，不能自动泛化到任意球面 tiling；tetrahedron 因面太少和变形问题未纳入。索引中应与 icosahedral folding/SDF polyhedron 区分，避免把纹理投影误认为距离场几何。
