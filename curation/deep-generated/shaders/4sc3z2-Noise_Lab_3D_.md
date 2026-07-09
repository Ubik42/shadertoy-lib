# Noise Lab (3D)

```yaml
id: 4sc3z2
name: Noise Lab (3D)
author: candycat
source_url: https://www.shadertoy.com/view/4sc3z2
local_folder: assets/love-top-1000/000184-4sc3z2-Noise_Lab_3D_
render_sample: artifacts/render-samples/4sc3z2-Noise_Lab_3D_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张 3D noise 对照实验图，画面被红色十字分成四象限：不同象限分别展示灰度云、蓝色球面噪声、棕色大理石/云纹和橙色火焰式噪声。中心有球体轮廓，背景也显示对应噪声。

这不是单一艺术效果，而是把 3D noise 的不同组合方式放在同一屏幕比较。

## 代码理解

单 Image pass，无外部资源。代码实现 `value_noise`、`perlin_noise`、`simplex_noise`，再用 `noise_sum`、`noise_sum_abs`、`noise_sum_abs_sin` 组合成不同风格。`draw_simple`、`draw_cloud`、`draw_fire`、`draw_marble` 把同一噪声值映射成不同材质色。

`map` 定义一个球体，`marching` 做最多 50 步的 sphere tracing，命中后根据屏幕象限选择噪声组合和调色函数；`draw_circle_outline` 与红色分割线用于教学界面。

## 重写简介

一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。

## 可复用技巧

- 噪声教学条目最好同时展示函数、组合方式和调色结果。
- `noise_sum_abs` 适合火焰/脊线类效果，普通 `noise_sum` 更适合云。
- 在球体上展示 3D 噪声，比只看平面纹理更容易看出体积连续性。
- 分屏对照是知识库截图的好格式。

## 局限

- 画面是教学面板，不是最终产品级材质。
- 只展示固定几个 noise 组合，缺少频谱/导数/过滤分析。
- 不同象限共享相机和球体，单个效果的最佳参数没有单独优化。

## 二次复查记录

这条应作为“3D noise 入门实验台”收录。源码把 value、Perlin、simplex 三类噪声都放在同一个文件里，并提供 `noise_sum`、`noise_sum_abs`、`noise_sum_abs_sin` 三种 fBm 组合。它的重点不是某个单一材质，而是让学习者比较“基础噪声函数”和“叠加/取绝对值/再取 sin”带来的视觉差异。

`marching` 渲染一个简单球体，命中后根据屏幕 split 选择不同噪声和调色：simple 灰度、cloud 蓝白、fire 橙黄、marble 条纹。球面展示比平面纹理更有价值，因为 3D noise 在球体表面没有 UV 接缝，也能让读者看出噪声是体空间连续的。

教学中应把它定位成对照实验板。它不讨论导数、滤波、tileability 或频谱控制，但非常适合放在 noise 章节前面，用来建立“同一噪声值经过不同组合和调色会变成不同材质”的基本直觉。

## 后续复查重点

- 标签建议：3D noise、value noise、Perlin、simplex、fBm 组合、教学分屏、程序材质。
- 可在手册中列一个表：`noise_sum` 对云，`abs` 对火/脊线，`abs_sin` 对 marble。
- 后续可与 `Analytic Normals 3D` 连接，说明本条只看值，后者进一步看导数。

## 质量审计记录

审计结论：这篇应归入 3D noise comparison lab / fBm combination teaching panel / procedural material palette mapping。它是噪声学习入口，不是单一完成度材质作品。

教学手册中建议按“基础噪声 -> 组合方式 -> 材质映射”三层讲：源码同时保留 value、Perlin、simplex 三类实现，当前宏启用 simplex；`noise_sum` 做普通 fBm，适合云状连续纹理；`noise_sum_abs` 把负值折回，适合火焰、脊线和能量边；`noise_sum_abs_sin` 再加 sin 与坐标项，得到大理石条纹。画面分四象限，把背景平面和球面同时展示，能说明 3D noise 在体空间连续、没有球面 UV 接缝。

质量边界：源码未见明确许可证，并引用多个 hash/simplex 参考来源。它没有导数、频谱、tileability、MIP/filtering 或生产材质参数化；知识库应把它放在 noise 章节开头，作为“同一噪声值通过不同后处理变成不同视觉语言”的对照表。
