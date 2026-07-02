# One Sample Blur

```yaml
id: MsdGD2
name: One Sample Blur
author: iq
source_url: https://www.shadertoy.com/view/MsdGD2
local_folder: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur
thumbnail: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/thumbnail.jpg
render_sample: artifacts/render-samples/MsdGD2-One_Sample_Blur.png
deep_status: reviewed_code_local_preview_issue_cc_by_nc_sa_3
draft_source: curation/generated/shaders/MsdGD2-One_Sample_Blur.md
```

## 视觉判断

本地预览截图当前是接近纯白的画面，不能可靠展示原 shader 预期效果。结合源码看，它本应显示一张程序生成的图像被反馈 buffer 重复做 2x2 box blur 的过程。这个条目本轮按源码复核为主，标记为 local preview issue，后续需要单独检查本地 renderer 对 self-feedback buffer、`iFrame` 和 buffer sampler 的初始化顺序。

视觉分类不应是几何/SDF，而应是 postprocessing、multi-pass-feedback 和 texture-media。它是一个“采样技巧”教学 shader，不是艺术场景。

## 代码理解

包含 Buffer A 和 Image 两个 pass。Buffer A 的核心技巧是只做一次 `textureLod` 采样，但采样位置放在 texel 角点附近，让 GPU 的 bilinear filtering 自动平均相邻 2x2 texel。`vec2 s = vec2(float(iFrame&1))-0.5` 在 -0.5 和 +0.5 之间交替，让每帧采样角点发生变化，从而不断扩散 blur。

Buffer A 在 `iFrame == 0` 时用 `createTexture` 生成初始图像。`createTexture` 本身是 Mandelbrot/Julia 风格的迭代图案生成器，用 80 次复平面迭代和多个距离最小值构造有细节的源图。后续帧则从自己的上一帧 buffer 采样，形成重复 box blur。

Image pass 很薄，只用 `texelFetch(iChannel0, ivec2(fragCoord), 0)` 把 Buffer A 复制到屏幕。真正的技术点全部在 Buffer A 和 buffer feedback。

## 重写简介

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

## 可复用技巧

- 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。
- 用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。
- 初始化图像和反馈更新放在同一个 Buffer pass 里，`iFrame==0` 负责 seed。
- Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。
- 做本地 renderer 验证时，feedback shader 要专门检查 `iFrame`、buffer 尺寸和 sampler filter。

## 局限

- 当前本地截图是白屏状结果，说明本地渲染链路对这个反馈案例仍需排查。
- 这个技巧依赖线性过滤和准确的 texel 坐标，移植到不同纹理尺寸或 WebGL 设置时要复核。
- 它演示的是 box blur 思路，不是高质量可控半径的 Gaussian blur。
- 源码声明 CC BY-NC-SA 3.0，复用时要注意非商业与同协议限制。

## 复核证据

- 本地截图：`artifacts/render-samples/MsdGD2-One_Sample_Blur.png`
- 本地源码：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/buffer_a.glsl`
- 显示 pass：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/image.glsl`
- Pass：Buffer A self-feedback + Image。
