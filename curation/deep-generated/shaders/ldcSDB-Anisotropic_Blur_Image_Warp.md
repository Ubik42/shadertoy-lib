# Anisotropic Blur Image Warp

```yaml
id: ldcSDB
name: Anisotropic Blur Image Warp
author: cornusammonis
source_url: https://www.shadertoy.com/view/ldcSDB
local_folder: assets/love-top-1000/000231-ldcSDB-Anisotropic_Blur_Image_Warp
render_sample: artifacts/render-samples/ldcSDB-Anisotropic_Blur_Image_Warp.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张照片被油画笔触和流场搅拌过，橙、蓝、灰、黑的色块沿局部方向被拉伸成旋涡状叶片。它保留了原图的整体色彩分布，但细节被各向异性模糊核重组成大块笔触。

## 代码理解

Buffer A 维护一个二维向量场，注释里可以看到 reverse advection、divergence、laplacian 和 curl。它会读取 3x3 邻域，对向量场做反向平流、扩散、旋度增强和鼠标扰动，按空格或初始化 reset。这个 buffer 不是图像本身，而是后续决定“往哪个方向糊”的控制场。

Buffer B 才处理图像。它读取原始图片、向量场和上一帧结果，在 3x3 邻域上构造一个由局部向量控制的高斯权重，注释明确写着 normalize the blur kernel。这样模糊不是各方向等价，而是沿向量方向更强。Image pass 只做最终对比度/显示。结果像“图像被流体化的定向笔刷反复重绘”。

## 重写简介

一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。

## 可复用技巧

- 把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。
- 3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。
- curl 项能让普通 blur warp 产生更自然的旋转笔触。
- reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢复。

## 局限

- 源码中未看到明确许可声明。
- 效果依赖输入图片，本地截图只代表当前 texture 样本。
- 更适合归入 image processing / anisotropic blur / vector-field warp，而不是纯生成图像。

## 二次复查记录

- 复查日期：2026-07-03
- 队列原因：P1 来自 complex-technique、interaction-audit、multi-pass feedback 和 preview-capability-gap；需要把可交互向量场与各向异性图像模糊的关系固定下来。
- Pass / 状态结构：Buffer A 读取 noise texture、keyboard 和自身历史，维护二维向量场与 divergence；Buffer B 读取原始图片、向量场、自身历史和 keyboard，执行方向性 blur/warp；Image 只做 sigmoid contrast 和显示。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A 使用 reverse advection、3x3 邻域、curl、divergence、laplacian 和鼠标扰动生成流场，space reset 重新初始化。Buffer B 根据向量场邻域构造 3x3 anisotropic blur kernel，源码明确 normalize blur kernel，再反复把输入图像沿局部方向拉伸成笔触。
- 资源判断：原始图片是被处理素材，noise texture 是流场种子；核心技术是反馈向量场驱动的图像处理，不是资产生成。
- 当前预览问题：静态截图只代表一个输入图和一个历史状态；要学习交互，需要展示鼠标扰动、reset 和不同原图。
- 知识库用途：适合作为“vector-field image warp”“anisotropic blur kernel”“feedback painterly filter”“interactive image-processing shader”的案例。
## 质量审计记录

审计结论：这篇应归入 vector-field image processing / anisotropic blur feedback / interactive painterly filter。它不是纯生成图像，而是用一个可演化的二维向量场持续重写输入图片，形成油画笔触式图像变形。

教学手册中建议按 pass 数据流讲：Buffer A 维护向量场和 divergence，使用 reverse advection、laplacian、curl、divergence update、鼠标扰动与 space reset；Buffer B 读取原图、向量场和自身历史，把向量 `ab` 转成 3x3 高斯权重中心，normalize blur kernel 后做方向性模糊；Image pass 只负责最终对比度显示。这个案例很适合说明 feedback shader 中“控制场”和“被处理图像”分离的工程价值。

质量边界：源码未见明确许可证，且效果依赖输入图片与历史帧状态。前端预览应标为需要 mouse/keyboard 与反馈稳定帧；单张样张只能说明某个输入图上的笔触结果。
