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

## 二次复查记录

这条属于“2D 水面表层纹理”，不要和几何海洋混在一起。`waterHighlight` 通过 8 次三角坐标反馈生成卷曲亮丝：每轮根据当前坐标的 sin/cos 继续扰动累积变量，再用与长度反比的项加亮，得到泡沫/烟雾式细丝。`MAX_ITER` 是质量和成本旋钮，迭代越多纹理越密。

`mainImage` 的控制逻辑很清楚：屏幕坐标先周期化到 `TAU*TILING_FACTOR`，`dist_center` 决定中心清澈、边缘泡沫更强，`foaminess` 控制高亮复杂度，`clearness` 控制水色与白色泡沫的混合比例。默认泡沫分布是径向的，因此适合水池/圆形边界或抽象液体背景。

教学上它适合说明“水面可以只是一层 foam mask”。如果要接入真实岸线或物体边缘，应把 `foaminess` 从径向距离替换成 SDF、深度差、流速或 flow map。它没有法线、反射、折射、真实流速，只提供颜色层，但作为低成本水泡沫材质层很实用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llcXW7-Foamy_water.md`
- Local folder: `assets/love-top-1000/000141-llcXW7-Foamy_water`
- Thumbnail: `assets/love-top-1000/000141-llcXW7-Foamy_water/thumbnail.jpg`

## 质量审计记录

审计结论：这是低成本 2D 泡沫/有机高亮纹理案例，源码没有明确统一许可证。它应放在 natural.water-ocean 里的“水面表层 foam mask”分支，而不是几何海洋、体积水或真实流体。

教学拆解应围绕 `waterHighlight`：多轮三角函数坐标反馈不断扰动采样点，再累加反比亮度形成卷曲细丝；`MAX_ITER` 控制泡沫密度和性能。`mainImage` 用周期化坐标生成重复水纹，再用 `dist_center`、`foaminess` 和 `clearness` 做中心清澈、边缘泡沫增强的混合控制。这个案例很适合作为“先做一层泡沫颜色，再接入真实边界数据”的练习。

质量边界：默认泡沫由屏幕径向距离驱动，没有流速、法线、反射或折射。手册中应明确它是水面材质层组件，重写时最好把 `foaminess` 接到岸线 SDF、深度差、flow map 或碰撞区域。
