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

## 二次复查记录

Noise - value - 3D 是 IQ 的 3D value noise 教程 shader，源码 MIT 许可。它不是艺术场景，而是用球和平面把单层 value noise 与多层 fBm 摆在同一画面比较。教学时应放在 procedural noise reference / 3D value noise，适合作为其他复杂噪声条目的基础前置。

源码提供三种随机 lattice 取值方法：`METHOD==0` 是 WebGL 2 integer hash，`METHOD==1` 是旧式 float hash，`METHOD==2` 是 texture LUT。注释明确指出 float hash 在 WebGL 1 时代常用，但会因平台、浏览器、驱动和 GPU 组合产生不同 aliasing；integer hash 或 LUT 更稳定。这段历史解释对学习很重要，因为很多旧 shader 的噪声差异并不是公式写错，而是随机源不跨平台。

`noise(vec3 x)` 的主体是标准 3D value noise：`i=floor(x)` 找到 lattice cell，`f=fract(x)` 得到局部坐标，再用 `f*f*(3-2*f)` cubic smooth，最后对 8 个角点随机值做三线性插值。METHOD 2 的 LUT 版使用 `i.xy + vec2(37,17)*i.z` 把 3D lattice 映射到 2D texture，并利用 RG 通道减少采样。

画面构造也很适合教学。球和平面用解析 raytrace，不让 raymarch 复杂度干扰噪声观察；左半屏 `p.x<0` 显示单次 `noise(16*pos)`，颗粒和格点感更明显；右半屏把 `q=8*pos` 经矩阵 `m` 旋转后叠 4 层 fBm，权重从 0.5 到 0.0625，显示多频累积如何变成更自然的材质纹理。中间竖线由 `smoothstep(...abs(p.x))` 明确分割。

## 后续复查重点

- 教学书中作为 value noise 基础页，链接到 lava、cloud、terrain 等使用噪声的条目。
- 可补 8 角点插值和 fBm 分层的基础示意。
- 前端标签建议补 value-noise-3d、integer-hash-vs-lut、fbm-comparison、mit-license。
## 质量审计记录

审计结论：这篇应归入 foundational 3D value noise / hash method comparison。它是基础教程，不是最终材质作品；球和平面只是噪声比较载体。

教学手册中建议作为噪声章节前置页：`METHOD` 对比 integer hash、float hash 和 texture LUT；`noise(vec3)` 先取 cell 的 8 个 lattice corner，再用 `f=f*f*(3-2*f)` 做 cubic smooth 三线性插值。左半屏单次 `noise(16*pos)` 暴露格点颗粒，右半屏用矩阵旋转和 4 层 fBm 展示多频累积如何变自然。注释里关于 WebGL 1 float hash 平台差异的说明很重要，应保留。

质量边界：源码为 MIT License，复用需要保留版权和许可声明。前端标签应把它放入基础算法/教程，不要按灰球材质或场景作品排序。
