# Noise - value - 3D

```yaml
id: 4sfGzS
name: Noise - value - 3D
author: iq
source_url: https://www.shadertoy.com/view/4sfGzS
local_folder: assets/love-top-1000/000227-4sfGzS-Noise_-_value_-_3D
render_sample: artifacts/render-samples/4sfGzS-Noise_-_value_-_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个灰度球体和地面噪声对照，中间有清晰竖线。左侧噪声颗粒更块状，右侧更平滑、像多层 fBm 累积后的材质。它是教学/算法对比图，不是艺术场景。

## 代码理解

源码是 3D value noise 实现对比。顶部 `METHOD` 可选 0 integer hash、1 float hash、2 texture LUT。注释解释了 WebGL 1 时代 float hash 容易因平台/驱动/GPU 组合导致不同 aliasing，WebGL 2 integer hash 或 texture LUT 更稳。`noise(vec3)` 对 3D lattice 取八个角点值，并用 cubic smooth 的 `f=f*f*(3-2*f)` 做三线性插值。

画面中左半屏 `p.x<0.0` 直接显示单次 `noise(16*pos)`，右半屏则用旋转矩阵 `m` 叠四层 fBm。球和平面是解析 raytrace，不是 raymarch；它们只是承载噪声的测试表面。

## 重写简介

一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。

## 可复用技巧

- 3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。
- 用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。
- integer hash 或 LUT 比早期 float hash 更跨平台稳定。
- 简单 sphere/plane raytrace 足以做材质噪声验证。

## 局限

- 源码标注 MIT License，需要保留版权和许可声明。
- 这是基础噪声算法，不是最终材质或场景。
- 分类时应作为 procedural noise reference / value noise 3D。
