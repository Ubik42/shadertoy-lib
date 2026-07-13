# Rasterizer - Object

```yaml
id: 4slGzn
name: Rasterizer - Object
author: iq
source_url: https://www.shadertoy.com/view/4slGzn
local_folder: assets/love-top-1000/000192-4slGzn-Rasterizer_-_Object
render_sample: artifacts/render-samples/4slGzn-Rasterizer_-_Object.png
deep_status: reviewed_visual_and_code
```

## 简介

一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。

## 视觉理解

截图显示一个由三角面拼成的金属/石质抽象对象，背景为灰色。能看到明显的多边形面、透视投影、光照和纹理采样，视觉上不像 raymarch，而是传统 mesh rasterization 的结果。

这是一个“在 fragment shader 里写软件光栅器”的教学型 shader，画面主体是算法演示对象，不是 SDF 场景。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理。`func` 根据参数生成网格顶点/属性，`setRotation`、`setTranslation` 构造模型视图矩阵，主循环遍历 128 个三角形。每个三角形投影到屏幕后，用 `cross2d` 计算子三角面积判断当前像素是否在三角形内。

通过重心坐标插值法线、遮蔽、UV 和 `1/z`，再用 `pixelShader` 做纹理与光照。它本质上在每个像素里循环所有三角形，维护最近深度，模拟常规 GPU raster pipeline 的 primitive assembly、inside test、perspective-correct interpolation 和 fragment shading。

### 教学拆解建议

- 标签建议：软件三角形光栅器、重心坐标、透视正确插值、深度测试、wire overlay、版权受限学习材料。
- 与 `Da Rasterizer` 做前后章节衔接：先点线投影，再三角形填充。
- 手册中建议配一段公式解释 `attr = (sum bary * attr/z) / (sum bary * 1/z)`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。

学习说明：

一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。

学习要点：
- 用 cross product 的符号可以快速做 2D 三角形 inside test。
- 透视正确插值要插值 attr/z 和 1/z，最后再相除。
- shader 内软件光栅化适合解释传统管线，而不是追求性能。
- 程序 mesh + 软件 rasterizer 可以作为比较 raymarch/SDF 的教学案例。

练习方向：
- 第一阶段用 `func()` 生成 8x8 参数网格顶点、UV 和 occlusion。先把参数网格以点/线方式显示，再用 `calcTriangle128()` 拆成 128 个三角形，确认三角形索引、朝向和 UV 连续。
- 第二阶段对每个像素遍历所有三角形。用三个 `cross2d` 符号做 inside test，并用子三角面积求 barycentric；输出 inside mask、三角形 id 和 barycentric RGB，理解软件光栅化如何在 fragment shader 中完成覆盖测试。
- 第三阶段实现 `w=1/z` 投影和深度测试。把顶点变到 eye space 后投影到屏幕，遍历所有三角形只保留最近深度；显示 depth、三角形 id 和 wire overlay debug，确认遮挡关系正确。
- 第四阶段做透视正确插值。先用错误的屏幕线性插值 UV，再用 `uv/z`、`occ/z` 和 `1/z` 插值后除回属性，并排比较纹理拉伸和透视差异。把公式 `attr = sum(bary*attr/z) / sum(bary*1/z)` 写进教学页。
- 第五阶段进入 `pixelShader()`。用纹理、法线方向、occlusion、barycentric edge distance 和 wire overlay 做材质，比较纯几何、纹理、线框和完整 shading 四种图。
- 最后保留 restricted 学习材料标记。本文适合解释传统 GPU 三角形管线与 raymarch/SDF 的差异，但源码只能作为链接与文字分析，不进入可复用模板。
- 增加 software pipeline viewer。把 parametric mesh、triangle assembly、projection、inside test、barycentric、depth test、pixel shader 按传统 GPU 阶段显示。
- 做 barycentric debugger。每个像素显示三个 `cross2d` 符号、子三角面积、barycentric RGB、inside mask 和当前 triangle id。
- 建 perspective interpolation 对照。屏幕线性 UV、`uv/z` 正确插值、`occ/z`、`1/z`、最终纹理结果和错误差异热力图并排。
- 做 raymarch/SDF 对比页。同一对象学习目标下对照软件三角形 rasterizer、SDF sphere tracing 和真实 GPU 管线的复杂度与适用场景。
- 前端展示建议：提供 raster-pipeline timeline、barycentric pixel inspector、perspective-correct formula card、depth-test table、restricted-source badge 和“教学解释/不进入可复用模板”提示。

## 其他信息

### 可复用技巧

- 用 cross product 的符号可以快速做 2D 三角形 inside test。
- 透视正确插值要插值 `attr/z` 和 `1/z`，最后再相除。
- shader 内软件光栅化适合解释传统管线，而不是追求性能。
- 程序 mesh + 软件 rasterizer 可以作为比较 raymarch/SDF 的教学案例。

### 局限

- 每像素遍历 128 个三角形，复杂度随三角形数线性增长。
- 只有单对象、简单材质和简化深度测试，不是通用渲染器。
- 权利标记含 copyright/redistribution 限制，公开再分发需谨慎。

### 二次复查记录

这条应作为“片元 shader 中实现完整三角形 rasterizer”的核心案例。它和 `Da Rasterizer` 的区别很关键：这里不只是画线段，而是程序生成 8x8 参数网格的 128 个三角形，在每个像素里遍历所有三角形，完成投影、三角形覆盖测试、重心坐标、透视正确插值、深度测试和片元着色。

`calcTriangle128` 用参数面 `func` 生成顶点位置、UV 和遮蔽值，`mainImage` 中再把三角形变到 eye space，并用 `1/z` 得到屏幕坐标。覆盖判断来自三个 2D cross product 的符号；重心坐标则由三个子三角面积归一化得到。最值得讲的是属性插值：代码先插值 `uv/z`、`occ/z` 和 `1/z`，命中最近深度后再乘回 `z`，这正是传统 GPU 管线里透视正确插值的核心。

`pixelShader` 用纹理、法线方向、遮蔽和 barycentric 边缘距离做材质，还用边缘距离显示 wire 效果。它的教学价值很高，但源码顶部版权说明限制非常明确，包括禁止再分发、改写托管、商业/非商业项目使用以及未授权训练神经网络。资料库中应把它当作可链接学习材料和概念讲解对象，不作为可复用代码模板。

### 质量审计记录

审计结论：这篇应归入 restricted-source perspective-correct software rasterizer / barycentric interpolation reference / texture-lit parametric mesh。它是三角形光栅化教学核心条目，但只能作为链接和文字分析材料。

教学手册中建议紧接 `Da Rasterizer` 讲：`func` 生成 8x8 参数网格上的变形顶点、UV 和 occlusion，`calcTriangle128` 把网格拆成 128 个三角形；主函数对每个像素遍历所有三角形，`setTranslation/setRotation` 变到 eye space，`w=1/z` 做投影，`cross2d` 的三个符号判断点是否在三角形内。最重要的是透视正确插值：先插值 `uv/z`、`occ/z` 和 `1/z`，得到最近深度后再把属性乘回 `z`，最后进入 `pixelShader` 做纹理、光照和 wire overlay。

质量边界：源码头部明确限制托管、展示、分发、商用/非商用项目使用、NFT 和 neural network training。知识库中只保留文字解释、来源链接和截图定位；不要抽代码、不要进入可复用模板，也不要用于训练材料。
