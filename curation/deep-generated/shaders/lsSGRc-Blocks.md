# Blocks

```yaml
id: lsSGRc
name: Blocks
author: iq
source_url: https://www.shadertoy.com/view/lsSGRc
local_folder: assets/love-top-1000/000144-lsSGRc-Blocks
thumbnail: assets/love-top-1000/000144-lsSGRc-Blocks/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voronoi_blocks_iq_restricted
draft_source: curation/generated/shaders/lsSGRc-Blocks.md
```

## 视觉判断

缩略图是一片暖色调的程序方块/小城块图案，单元有不同高度感、纹理、阴影和边线。它不是三维体素渲染，而是二维 Voronoi 单元通过局部坐标、纹理和伪光照做出的“积木块”表面。

视觉重点是可动画的 Voronoi 单元、每个 cell 的局部纹理坐标、边线检测和 faux lighting。适合归入“Voronoi pattern”“程序纹理”“二维伪 3D 方块”参考。

## 代码理解

单 Image pass，输入一张纹理；也保留了 `FULL_PROCEDURAL` 分支，可用噪声函数替代纹理，但默认未启用。`ANTIALIAS 2` 让主函数以 2x2 子采样抗锯齿，`ANIMATE` 会让 Voronoi seed 随时间摆动。

`voronoi(x, out resUV, out resOcc)` 是核心。它遍历周围 5x5 cell，通过 hash 得到 seed 偏移，并计算与三角/菱形方向相关的局部距离 `d`、局部纹理坐标 `uv`、cell id 和遮蔽差值 `resOcc=m2-m.x`。这些输出不是只用于最近点距离，还直接决定颜色、纹理方向、伪高度和 AO。

`mainImage` 对 `voronoi(3.5*p)` 的结果做颜色 hash、纹理调制、边缘差分 wireframe、cell 内 pattern、暗角和 tint。边线来自对 `c.z` 的邻域差分，而不是真实几何边。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg` | 0:4dfGRr |

## 重写简介

一个纹理化二维 Voronoi 方块 shader。它用动画 seed 生成 cell，再把每个 cell 的局部坐标映射到纹理和图案中，通过距离、邻域差分和遮蔽差值做出类似立体积木城块的视觉。

## 可复用技巧

- Voronoi 函数可以同时返回距离、cell id、局部 uv 和邻近距离差，为后续颜色、纹理和 AO 提供多路信号。
- 对 Voronoi 输出做有限差分，可以得到稳定的 wireframe 边线。
- `FULL_PROCEDURAL` 分支展示了纹理输入和纯噪声纹理之间的替换接口。
- 子像素循环抗锯齿对硬边图案很有效，成本也可控。

## 局限

- 视觉高度是二维伪光照，不是真实体积或可旋转 3D 模型。
- 默认依赖外部纹理，纹理风格会强烈影响结果。
- 源码注释写明版权限制很严格，禁止托管、分发、改作使用、商用/非商用产品使用、NFT 或训练神经网络；知识库中仅作为学习参考。

## 后续复查重点

- 对比 `FULL_PROCEDURAL` 开关的画面差异。
- 把 `voronoi` 的多输出结构整理成程序纹理技巧卡。
- 前端如果提供变体实验，应使用自写版本和自有纹理。

## 二次复查记录

这条适合放入“Voronoi 输出不只是距离”的课程节点，也同样需要 restricted 标记。它的 `voronoi(x, out resUV, out resOcc)` 并不只返回最近 cell 距离，而是同时输出局部 uv、cell id/随机值、边界相关距离和遮蔽差值。后续颜色、纹理方向、格内图案、wireframe 边线和伪 AO 都来自这些副产品，所以它比“画一个 Voronoi 图案”的样本更有教学价值。

实现细节上，`voronoi` 遍历 5x5 邻域，用 `hash2` 得到 seed 偏移；`ANIMATE` 让 seed 随时间摆动；主函数用 `ANTIALIAS 2` 做 2x2 子采样，降低硬边闪烁。边线不是几何线，而是对 `c.z` 做邻域有限差分后得到的 wireframe 信号。`FULL_PROCEDURAL` 分支说明纹理可以替换为噪声程序纹理，默认版本则用外部纹理给每个 cell 增加表面细节。

它的独特亮点是把二维 Voronoi 做成“有高度感的积木/城市块”。学习时应关注“多输出 Voronoi -> 局部坐标纹理 -> 边线差分 -> 伪光照”的链路，而不是把它误认成 3D 体素或真实建筑。受源码限制，前端若要做可编辑实验，应使用自写 Voronoi 和自有纹理；这条在知识库中承担机制解释和阅读参考角色。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsSGRc-Blocks.md`
- Local folder: `assets/love-top-1000/000144-lsSGRc-Blocks`
- Thumbnail: `assets/love-top-1000/000144-lsSGRc-Blocks/thumbnail.jpg`

## 质量审计记录

审计结论：这是受限源码的二维 Voronoi 多输出程序纹理案例，应作为机制阅读参考，而不是可复用代码。它适合放在“Voronoi 不只返回距离”的基础章节。

教学拆解应围绕 `voronoi(x, out resUV, out resOcc)`：5x5 邻域搜索不仅求最近 cell，还输出局部 UV、cell id/随机值、邻近距离差和遮蔽信号；主函数再用这些信号做局部纹理采样、颜色 hash、格内图案、wireframe 有限差分、伪高度和 AO。`FULL_PROCEDURAL` 分支可作为纹理替换接口的概念说明。

质量边界：视觉是二维伪 3D 方块，不是真实体素；默认依赖外部纹理，源码限制严格。手册中应总结“多输出 Voronoi -> 局部坐标纹理 -> 边线差分 -> 伪光照”的链路，并提示实验需自写版本。
