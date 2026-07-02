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
