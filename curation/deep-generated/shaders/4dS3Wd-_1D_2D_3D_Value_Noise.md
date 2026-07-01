# 1D, 2D & 3D Value Noise

```yaml
id: 4dS3Wd
name: "1D, 2D & 3D Value Noise"
author: morgan3d
source_url: https://www.shadertoy.com/view/4dS3Wd
local_folder: assets/love-top-1000/000218-4dS3Wd-_1D_2D_3D_Value_Noise
render_sample: artifacts/render-samples/4dS3Wd-_1D_2D_3D_Value_Noise.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图被分成三个教学区：左上是 1D 噪声曲线，右上是 2D 噪声纹理，下面是把 3D 噪声映射到球体和地面上的小场景。它的价值不在单一美术效果，而在同一套 value noise 如何跨维度复用。

## 代码理解

文件开头说明 Morgan McGuire，BSD license。`hash(float)` 和 `hash(vec2)` 作为基础随机源，`noise(float)` 在两个整数点之间插值，`noise(vec2)` 在四个角之间插值，`noise(vec3)` 用 3D 到 1D 的包装方式减少重复并提升性能。三个 `fbm` 重载把不同维度的 noise 按 `NUM_NOISE_OCTAVES` 多层叠加。

`mainImage` 明确可视化 1D/2D/3D：上左画高度曲线，上右直接显示二维噪声，下半部分做 ray-sphere intersect，把 3D noise 采样在球和地面上，并用位置颜色做简单着色。这个 shader 更像一页可运行教材。

## 重写简介

一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。

## 可复用技巧

- 同名重载让 `NOISE(coord)` 可以在 float、vec2、vec3 间自然切换。
- 教学 shader 应该同时展示原函数和使用场景，方便理解“噪声从数据到材质”的路径。
- 3D noise 可先通过简单几何映射验证，再迁移到云、岩石、皮肤等复杂材质。

## 局限

- 源码声明 BSD license。
- 这是基础函数库/教材型条目，不应按完整视觉作品来分类。
