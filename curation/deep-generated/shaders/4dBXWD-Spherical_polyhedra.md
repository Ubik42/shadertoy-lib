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
