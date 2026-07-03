# Foamy water

```yaml
id: llcXW7
name: Foamy water
author: k_mouse
source_url: https://www.shadertoy.com/view/llcXW7
local_folder: assets/love-top-1000/000141-llcXW7-Foamy_water
thumbnail: assets/love-top-1000/000141-llcXW7-Foamy_water/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_foam
draft_source: curation/generated/shaders/llcXW7-Foamy_water.md
```

## 视觉判断

画面是俯视的蓝绿色水面，中间较清澈，边缘出现白色泡沫和卷曲细丝。它不是几何水面，而是纯 2D 的程序泡沫纹理，可用于水池、海岸边缘或抽象液体背景。

原始标签包括：water, foam。原始描述提示提高 `MAX_ITER` 后会更像烟雾。

## 代码理解

这是单 Image pass 的 2D 程序纹理。核心函数 `waterHighlight(p, time, foaminess)` 做 8 次迭代：每轮用 `sin/cos` 根据上一次坐标扰动 `i`，再累加一个和 `length(...)` 反比的亮度项。这个迭代会产生卷曲、细丝状的高亮纹路。

`mainImage()` 先把屏幕坐标转成保持宽高比的 `uv_square`，再按 `TAU` 做周期化。`dist_center` 控制泡沫强度：越靠边 `foaminess` 越高，中心通过 `clearness` 保持更接近纯水色。最终颜色是 `water_color` 与白色高亮的混合。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个低成本 2D 水面泡沫纹理。它用多次三角函数坐标反馈生成亮色泡沫丝，再用径向 mask 让边缘更浑浊、中心更清澈，完全不依赖外部纹理或 buffer。

## 可复用技巧

- 三角坐标反馈可以快速生成泡沫、烟雾、能量丝等有机纹理。
- 用径向或 SDF mask 控制 `foaminess`，能把同一纹理约束到岸线、物体边缘或水池边。
- `MAX_ITER` 是质量和性能旋钮；提高迭代会更细、更像烟。
- 水色与泡沫高亮分层混合，比直接输出灰度纹理更容易重配色。

## 局限

- 没有真实流速、法线、反射或折射，只是表面颜色纹理。
- 泡沫分布由屏幕中心距离控制，默认不适合任意形状岸线。
- 周期化坐标可能在大面积铺展时暴露重复感。

## 后续复查重点

- 把 `foaminess` 改成由 SDF/深度/flow map 驱动，适配真实水岸。
- 生成几组 `MAX_ITER` 对比图，标注从水泡沫到烟雾的变化。
- 与 3D water / ocean shader 区分：本条是 2D texture layer。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llcXW7-Foamy_water.md`
- Local folder: `assets/love-top-1000/000141-llcXW7-Foamy_water`
- Thumbnail: `assets/love-top-1000/000141-llcXW7-Foamy_water/thumbnail.jpg`
