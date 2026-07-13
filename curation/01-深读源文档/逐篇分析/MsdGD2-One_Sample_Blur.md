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
```

## 简介

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

## 视觉理解

本地预览截图当前是接近纯白的画面，不能可靠展示原 shader 预期效果。结合源码看，它本应显示一张程序生成的图像被 feedback buffer 重复做 2x2 box blur 的过程。这个条目按源码复核为主，前端应标记为“本地预览受限”，读者应把重点放在采样坐标、linear filtering 和自反馈初始化顺序上。

视觉分类不应是几何/SDF，而应是 postprocessing、multi-pass-feedback 和 texture-media。它是一个“采样技巧”教学 shader，不是艺术场景。

## 代码理解与教学拆解

### 当前代码阅读

包含 Buffer A 和 Image 两个 pass。Buffer A 的核心技巧是只做一次 `textureLod` 采样，但采样位置放在 texel 角点附近，让 GPU 的 bilinear filtering 自动平均相邻 2x2 texel。`vec2 s = vec2(float(iFrame&1))-0.5` 在 -0.5 和 +0.5 之间交替，让每帧采样角点发生变化，从而不断扩散 blur。

Buffer A 在 `iFrame == 0` 时用 `createTexture` 生成初始图像。`createTexture` 本身是 Mandelbrot/Julia 风格的迭代图案生成器，用 80 次复平面迭代和多个距离最小值构造有细节的源图。后续帧则从自己的上一帧 buffer 采样，形成重复 box blur。

Image pass 很薄，只用 `texelFetch(iChannel0, ivec2(fragCoord), 0)` 把 Buffer A 复制到屏幕。真正的技术点全部在 Buffer A 和 buffer feedback。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

学习要点：
- 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。
- 用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。
- 初始化图像和反馈更新放在同一个 Buffer pass 里，iFrame==0 负责 seed。
- Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。

练习方向：
- 第一阶段只跑第 0 帧 seed。让 Buffer A 在 `iFrame==0` 时只执行 `createTexture()`，显示 Mandelbrot/Julia 风格初始图案，并检查分辨率、坐标归一化和初始 alpha。先排除白屏来自初始化失败。
- 第二阶段做一次硬件平均。第 1 帧开始只执行一次 `textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)`，把采样点放在 texel 角点。用 2x2 像素放大视图确认一次 linear sample 是否等价于四邻居平均。
- 第三阶段比较 sampler 状态。切换 linear/nearest、clamp/repeat 和不同 LOD，观察一次采样结果如何变化。这个练习要强调“采样坐标 + sampler filter 就是算法的一部分”，不是普通多 tap blur。
- 第四阶段加入反馈累积。用 `iFrame & 1` 交替 `s=-0.5/+0.5`，比较单次 box blur、两帧交替、多帧累积后的扩散程度。记录 feedback 读写顺序错、self channel 未绑定、filter 不生效时的白屏或冻结表现。
- 第五阶段保持 Image pass 简单。Image 只用 `texelFetch` 拷贝 Buffer A，不把调试重点放在显示 pass。需要定位时输出第 0 帧 seed、第 1 帧采样结果、`iChannelResolution[0]` 和 Buffer A 的 filter/wrap。
- 第六阶段写复用边界。它适合讲硬件双线性过滤、feedback blur 和低采样后处理，不适合直接当高质量可控 blur。若做工程版，应补可控半径、多 pass/downsample 结构、边界策略和授权过滤。

### 学习拆解与前端展示补充

- 这篇应作为“采样坐标 + sampler filter 即算法”的后处理微技巧页。前端要标注本地预览白屏/feedback 受限，优先展示源码链路。
- 调试视图要按帧拆：第 0 帧 seed、第一帧 one-sample blur、交替 offset、累积多帧、Image pass texelFetch。
- Sampler 状态要可见：linear/nearest、clamp/repeat、LOD、iChannelResolution、texel 角点采样位置和 2x2 放大结果。
- 反馈错误要列出：seed 未写入、self-feedback 未绑定、读写顺序错误、filter 不生效、buffer 尺寸不一致。
- 前端展示建议：做成“One Sample Blur feedback 调试页”，包含硬件 2x2 平均示意、帧序列、sampler 状态矩阵、本地白屏诊断和 CC BY-NC-SA 3.0 提示。

## 其他信息

### 可复用技巧

- 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。
- 用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。
- 初始化图像和反馈更新放在同一个 Buffer pass 里，`iFrame==0` 负责 seed。
- Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。
- 做本地 renderer 验证时，feedback shader 要专门检查 `iFrame`、buffer 尺寸和 sampler filter。

### 局限

- 当前本地截图是白屏状结果，说明本地渲染链路对这个反馈案例仍需排查。
- 这个技巧依赖线性过滤和准确的 texel 坐标，移植到不同纹理尺寸或 WebGL 设置时要复核。
- 它演示的是 box blur 思路，不是高质量可控半径的 Gaussian blur。
- 源码声明 CC BY-NC-SA 3.0，复用时要注意非商业与同协议限制。

### 复核证据

- 本地截图：`artifacts/render-samples/MsdGD2-One_Sample_Blur.png`
- 本地源码：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/buffer_a.glsl`
- 显示 pass：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/image.glsl`
- Pass：Buffer A self-feedback + Image。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是“采样坐标 + sampler filter 就是算法”的小型后处理案例，预览问题集中在运行时反馈初始化。
- Pass / 输入：Buffer A 的 `iChannel0` 指向自身上一帧；Image 的 `iChannel0` 指向 Buffer A。没有外部 texture、volume、video、sound 或 mesh/model 资源。
- 源码确认：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)` 只采一次，靠 linear filtering 在 texel 角点自动平均 2x2；`iFrame&1` 让采样点在 -0.5/+0.5 之间交替；`iFrame==0` 用 `createTexture()` 生成初始 Mandelbrot/Julia 风格图案。
- 预览判断：白屏更像 Buffer A 没有正确 seed、self-feedback 读写顺序不对，或 sampler filter 没按 linear 生效。Image pass 本身只是 `texelFetch` 拷贝，不是问题核心。
- 调试建议：给本地 renderer 增加 self-feedback 用例时，应分别检查第 0 帧 seed、第 1 帧采样结果、`iChannelResolution[0]` 和 Buffer A 的 filter/wrap。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与教学质量审计，可作为“硬件双线性过滤实现 2x2 box blur”的后处理微技巧案例进入教学手册；当前本地样张白屏，前端应标记为 self-feedback 运行链路受限，并优先展示源码分析。
- 技术定位：核心只有一行反馈采样：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)`。采样点落在 texel 角点时，linear filtering 会把四个相邻 texel 平均成一次采样结果。
- 教学价值：它适合解释“采样坐标 + sampler filter 本身就是算法的一部分”。这比普通多 tap blur 更适合作为 GPU 纹理采样课程的小节。
- 运行依赖判断：没有外部媒体输入，只有 Buffer A 自反馈和 Image 拷贝。本地白屏优先排查第 0 帧 seed、buffer 读写顺序、linear filter 是否生效，以及 `iChannelResolution[0]` 是否正确。
- 复用边界：源码声明 CC BY-NC-SA 3.0，知识库可讲技术原理和链接引用，避免直接抽取代码作为可复用库片段。
