# One Sample Blur

```yaml
id: MsdGD2
name: One Sample Blur
author: iq
source_url: https://www.shadertoy.com/view/MsdGD2
local_folder: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur
thumbnail: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/thumbnail.jpg
render_sample: artifacts/render-samples/MsdGD2-One_Sample_Blur.png
deep_status: reviewed_visual_and_code_one_sample_blur_feedback_runtime_issue_cc_by_nc_sa_3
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue、self-feedback buffer 和 CC BY-NC-SA 3.0 复用约束；静态 capability 为 `complete`，问题集中在运行时反馈初始化。
- Pass / 输入：Buffer A 的 `iChannel0` 指向自身上一帧；Image 的 `iChannel0` 指向 Buffer A。没有外部 texture、volume、video、sound 或 mesh/model 资源。
- 源码确认：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)` 只采一次，靠 linear filtering 在 texel 角点自动平均 2x2；`iFrame&1` 让采样点在 -0.5/+0.5 之间交替；`iFrame==0` 用 `createTexture()` 生成初始 Mandelbrot/Julia 风格图案。
- 当前预览判断：白屏更像 Buffer A 没有正确 seed、self-feedback 读写顺序不对，或 sampler filter 没按 linear 生效。Image pass 本身只是 `texelFetch` 拷贝，不是问题核心。
- 后续动作：给本地 renderer 增加 self-feedback 用例时，应分别检查第 0 帧 seed、第 1 帧采样结果、`iChannelResolution[0]` 和 Buffer A 的 filter/wrap。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与教学质量审计，可作为“硬件双线性过滤实现 2x2 box blur”的后处理微技巧案例进入教学手册；本地白屏问题保留为 self-feedback runtime 待修项。
- 技术定位：核心只有一行反馈采样：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)`。采样点落在 texel 角点时，linear filtering 会把四个相邻 texel 平均成一次采样结果。
- 教学价值：它适合解释“采样坐标 + sampler filter 本身就是算法的一部分”。这比普通多 tap blur 更适合作为 GPU 纹理采样课程的小节。
- 运行依赖判断：没有外部媒体输入，只有 Buffer A 自反馈和 Image 拷贝。本地白屏优先排查第 0 帧 seed、buffer 读写顺序、linear filter 是否生效，以及 `iChannelResolution[0]` 是否正确。
- 复用边界：源码声明 CC BY-NC-SA 3.0，知识库可讲技术原理和链接引用，避免直接抽取代码作为可复用库片段。
