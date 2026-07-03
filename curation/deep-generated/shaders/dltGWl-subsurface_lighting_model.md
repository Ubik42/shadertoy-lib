# subsurface lighting model

```yaml
id: dltGWl
name: subsurface lighting model
author: Poisson
source_url: https://www.shadertoy.com/view/dltGWl
local_folder: assets/love-top-1000/000121-dltGWl-subsurface_lighting_model
thumbnail: assets/love-top-1000/000121-dltGWl-subsurface_lighting_model/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_subsurface_lighting_model
draft_source: curation/generated/shaders/dltGWl-subsurface_lighting_model.md
```

## 视觉判断

缩略图是两排球体材质测试：上排偏皮肤/蜡质的米色球，下排偏叶片/绿色半透明材质。每排从左到右 subsurface radius 增强，球体暗部逐渐出现更明显的红/绿透光感。

视觉重点是材质模型对比，不是复杂场景。它适合作为“SSS 近似”“材质参数演示”“GGX/Fresnel 教学”参考。

## 代码理解

单 Image pass，无外部输入。`intersect` 用解析 ray-sphere intersection 遍历 10 个球体，布局为 5 列 2 行；命中后根据 `id/5` 区分上排 skin material 和下排 leaf material，并用 `id%5` 控制 SSS 半径。

`lighting(type, n, l, rd, kl, kd, ks, ksr, km, kn)` 是核心。它先计算 Lambert 的正向 `pndl` 和背向 `nndl`，再用两种可选近似产生 subsurface 项：指数式或高斯式。随后计算 half vector、GGX/Trowbridge-Reitz 近似高光，以及 Schlick Fresnel。最终返回 `pndl*(kd + kr*ggx) + kd*ks*ksr*sss` 的经验模型。

`render` 对每个球叠加 key light 和 rim light，`mainImage` 做 3x3 AA、相机环绕、tonemapping、gamma 和 vignette。代码注释也说明这个 subsurface 不是 PBR，只是视觉近似。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个 SSS 近似材质测试 shader。它用 10 个解析球体对比皮肤和叶片材质，通过 Lambert、preintegrated-style SSS、GGX 高光和 Schlick Fresnel 展示不同 subsurface 半径对透光感的影响。

## 可复用技巧

- 用一排相同几何、不同参数的球体做材质模型对比，学习成本很低。
- SSS 可以先用 `N dot L` 的正负两侧做经验曲线，而不是一开始就做真实随机游走。
- 把 SSS 半径设成 RGB 向量，可以模拟红光/绿光在材质中传播距离不同的效果。
- 解析球体求交适合作为材质教学场景，避免 raymarch 误差干扰观察。

## 局限

- 源码明确说这个 subsurface 完全不是 PBR，应当当作视觉近似而非真实皮肤模型。
- 只测试球体，没有厚度、背光距离或多层结构，因此不能代表生产级 SSS。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

## 后续复查重点

- 把 `lighting` 函数拆成 Lambert、SSS、GGX、Fresnel 四个公式笔记。
- 对比 type 0 指数模型和 type 1 高斯模型的视觉差异。
- 建立“皮肤/叶片/蜡质”材质参数表。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dltGWl-subsurface_lighting_model.md`
- Local folder: `assets/love-top-1000/000121-dltGWl-subsurface_lighting_model`
- Thumbnail: `assets/love-top-1000/000121-dltGWl-subsurface_lighting_model/thumbnail.jpg`
