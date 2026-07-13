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
```

## 简介

一个纹理化二维 Voronoi 方块 shader。它用动画 seed 生成 cell，再把每个 cell 的局部坐标映射到纹理和图案中，通过距离、邻域差分和遮蔽差值做出类似立体积木城块的视觉。

## 视觉理解

缩略图是一片暖色调的程序方块/小城块图案，单元有不同高度感、纹理、阴影和边线。它不是三维体素渲染，而是二维 Voronoi 单元通过局部坐标、纹理和伪光照做出的“积木块”表面。

视觉重点是可动画的 Voronoi 单元、每个 cell 的局部纹理坐标、边线检测和 faux lighting。适合归入“Voronoi pattern”“程序纹理”“二维伪 3D 方块”参考。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理；也保留了 `FULL_PROCEDURAL` 分支，可用噪声函数替代纹理，但默认未启用。`ANTIALIAS 2` 让主函数以 2x2 子采样抗锯齿，`ANIMATE` 会让 Voronoi seed 随时间摆动。

`voronoi(x, out resUV, out resOcc)` 是核心。它遍历周围 5x5 cell，通过 hash 得到 seed 偏移，并计算与三角/菱形方向相关的局部距离 `d`、局部纹理坐标 `uv`、cell id 和遮蔽差值 `resOcc=m2-m.x`。这些输出不是只用于最近点距离，还直接决定颜色、纹理方向、伪高度和 AO。

`mainImage` 对 `voronoi(3.5*p)` 的结果做颜色 hash、纹理调制、边缘差分 wireframe、cell 内 pattern、暗角和 tint。边线来自对 `c.z` 的邻域差分，而不是真实几何边。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg` | 0:4dfGRr |

### 教学拆解建议

- 对比 `FULL_PROCEDURAL` 开关的画面差异。
- 把 `voronoi` 的多输出结构整理成程序纹理技巧卡。
- 前端如果提供变体实验，应使用自写版本和自有纹理。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

一个纹理化二维 Voronoi 方块 shader。它用动画 seed 生成 cell，再把每个 cell 的局部坐标映射到纹理和图案中，通过距离、邻域差分和遮蔽差值做出类似立体积木城块的视觉。

学习要点：
- Voronoi 函数可以同时返回距离、cell id、局部 uv 和邻近距离差，为后续颜色、纹理和 AO 提供多路信号。
- 对 Voronoi 输出做有限差分，可以得到稳定的 wireframe 边线。
- FULL_PROCEDURAL 分支展示了纹理输入和纯噪声纹理之间的替换接口。
- 子像素循环抗锯齿对硬边图案很有效，成本也可控。
- 这条是受限源码的机制参考，应学习“多输出 Voronoi”接口，而不是复用原始实现。
- 它是二维伪 3D 方块图案，不是体素场景；高度感来自局部 UV、纹理、边线和伪 AO。

练习方向：
- 先写一个多返回值 Voronoi 函数，至少输出最近距离、最近 cell 的 id/random、cell 内局部 UV、最近与次近距离差。这个练习的重点不是只得到蜂窝边界，而是把 Voronoi 当成“块状表面生成器”：id 负责每块的稳定随机性，局部 UV 负责块内纹理，距离差负责边线与缝隙厚度。
- 将邻域搜索从常见的 3x3 扩到 5x5，并让 seed 随时间轻微运动，观察为什么动画 cell 不能只取当前格和周围一圈。记录 seed 运动幅度过大时的跳变、穿插和边界闪烁，这能帮助理解 Voronoi 动画里“看似局部”的点集其实依赖更宽的候选邻域。
- 用 cell id 生成稳定基色，再用局部 UV 分别接一版贴图采样和一版纯程序图案。贴图版本学习如何把随机 cell 映射回局部纹理空间；程序版本学习如何用噪声、条纹或裂纹在每个 cell 内重复但不完全相同。
- 对 Voronoi 距离输出做屏幕邻域有限差分，生成 wireframe 边线与边缘高光。这里可以同时对比 `fwidth`、手写差分和最近/次近距离差三种边线来源，理解它们分别适合抗锯齿轮廓、局部高度变化和几何缝隙。
- 用最近/次近距离差做伪 AO、高度遮蔽和块面法线扰动，让 2D cell 读成石块、墙砖或装甲块。这个效果本质上是从 Voronoi 标量场推导的伪高度，不是真正的体素建模；学习时要把“图案边界”与“真实几何边界”的能力边界写清楚。
- 最后分别实现纹理输入版本和 `FULL_PROCEDURAL` 噪声版本，对比资源依赖、可控性、稳定复现和艺术调整成本。前者更容易获得丰富表面细节，后者更适合无素材环境和参数化变体。
- 增加 Voronoi multi-output inspector。显示最近距离、cell id/random、局部 UV、最近/次近距离差、resOcc 和动画 seed 位置。
- 做 5x5 候选搜索面板。3x3 与 5x5 搜索范围、动画 seed 偏移、边界跳变和闪烁风险并排比较。
- 建局部纹理/程序纹理对照。外部 texture、FULL_PROCEDURAL 噪声、cell 内 UV grid、块内图案和颜色 hash 逐层显示。
- 做边线与伪 AO 来源对比。fwidth 边、邻域有限差分、最近/次近距离差、resOcc 遮蔽和最终二维伪 3D 方块感并排。
- 前端展示建议：提供 Voronoi-output debugger、candidate-neighborhood viewer、texture/procedural switch、wireframe-source compare、AA subsample toggle、restricted-source badge 和“二维伪 3D 非体素场景”提示。

## 其他信息

### 可复用技巧

- Voronoi 函数可以同时返回距离、cell id、局部 uv 和邻近距离差，为后续颜色、纹理和 AO 提供多路信号。
- 对 Voronoi 输出做有限差分，可以得到稳定的 wireframe 边线。
- `FULL_PROCEDURAL` 分支展示了纹理输入和纯噪声纹理之间的替换接口。
- 子像素循环抗锯齿对硬边图案很有效，成本也可控。

### 局限

- 视觉高度是二维伪光照，不是真实体积或可旋转 3D 模型。
- 默认依赖外部纹理，纹理风格会强烈影响结果。
- 源码注释写明版权限制很严格，禁止托管、分发、改作使用、商用/非商用产品使用、NFT 或训练神经网络；知识库中仅作为学习参考。

### 二次复查记录

这条适合放入“Voronoi 输出不只是距离”的课程节点，也同样需要 restricted 标记。它的 `voronoi(x, out resUV, out resOcc)` 并不只返回最近 cell 距离，而是同时输出局部 uv、cell id/随机值、边界相关距离和遮蔽差值。后续颜色、纹理方向、格内图案、wireframe 边线和伪 AO 都来自这些副产品，所以它比“画一个 Voronoi 图案”的样本更有教学价值。

实现细节上，`voronoi` 遍历 5x5 邻域，用 `hash2` 得到 seed 偏移；`ANIMATE` 让 seed 随时间摆动；主函数用 `ANTIALIAS 2` 做 2x2 子采样，降低硬边闪烁。边线不是几何线，而是对 `c.z` 做邻域有限差分后得到的 wireframe 信号。`FULL_PROCEDURAL` 分支说明纹理可以替换为噪声程序纹理，默认版本则用外部纹理给每个 cell 增加表面细节。

它的独特亮点是把二维 Voronoi 做成“有高度感的积木/城市块”。学习时应关注“多输出 Voronoi -> 局部坐标纹理 -> 边线差分 -> 伪光照”的链路，而不是把它误认成 3D 体素或真实建筑。受源码限制，前端若要做可编辑实验，应使用自写 Voronoi 和自有纹理；这条在知识库中承担机制解释和阅读参考角色。

### 质量审计记录

审计结论：这是受限源码的二维 Voronoi 多输出程序纹理案例，应作为机制阅读参考，而不是可复用代码。它适合放在“Voronoi 不只返回距离”的基础章节。

教学拆解应围绕 `voronoi(x, out resUV, out resOcc)`：5x5 邻域搜索不仅求最近 cell，还输出局部 UV、cell id/随机值、邻近距离差和遮蔽信号；主函数再用这些信号做局部纹理采样、颜色 hash、格内图案、wireframe 有限差分、伪高度和 AO。`FULL_PROCEDURAL` 分支可作为纹理替换接口的概念说明。

质量边界：视觉是二维伪 3D 方块，不是真实体素；默认依赖外部纹理，源码限制严格。手册中应总结“多输出 Voronoi -> 局部坐标纹理 -> 边线差分 -> 伪光照”的链路，并提示实验需自写版本。
