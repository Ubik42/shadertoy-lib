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
