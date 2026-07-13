# Gaussian Blur

```yaml
id: XdfGDH
name: Gaussian Blur
author: mrharicot
source_url: https://www.shadertoy.com/view/XdfGDH
local_folder: assets/love-top-1000/000141-XdfGDH-Gaussian_Blur
thumbnail: assets/love-top-1000/000141-XdfGDH-Gaussian_Blur/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_video_gaussian_blur
```

## 简介

Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。

## 视觉理解

这是一个非常直接的视频 Gaussian blur 教学 shader。缩略图当前帧几乎是黑场，视觉信息有限；从源码看，它的交互意图是用 `iMouse.x` 做左右分屏，鼠标左侧显示原视频，右侧显示模糊结果。它适合作为“视频输入 + 单 pass 卷积滤波”的最小样本，而不是复杂画面参考。

原始描述写明“Could be faster with two passes”，这正是本条的学习重点：代码为了清楚，在单个 pass 里做了 11x11 二维采样；工程上更常见的优化是拆成横向、纵向两个 separable pass。

原始标签：gaussianblur。

## 代码理解与教学拆解

### 当前代码阅读

代码只有 Image pass，输入是一个本地已镜像的 `.ogv` 视频。`normpdf(x, sigma)` 计算一维高斯权重，`mainImage()` 中设置 `mSize=11`、`kSize=5`、`sigma=7.0`，先生成对称一维 kernel，再对 kernel 求归一化系数 `Z`。

真正模糊时，它用两层循环遍历 `[-5,5]` 的邻域，用 `kernel[kSize+j] * kernel[kSize+i]` 作为二维权重采样 `iChannel0`。最后除以 `Z*Z` 得到归一化颜色。因为 kernel 是一维乘积，数学上可分离；这里一次性做 121 次 texture sample，写法清楚但性能不优。

鼠标逻辑很简单：`fragCoord.x < iMouse.x` 时直接输出原视频，否则输出模糊结果。默认没有鼠标时可能全屏显示模糊区域，因此缩略图如果刚好取到暗帧，会显得像黑屏。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: video `c3a0...34c.ogv` | - |

### 教学拆解建议

- 可作为模糊滤镜教学样本，不需要二次深读。
- 如果后续开发 preview 滤镜对照功能，可用它验证 `video` 纹理采样和鼠标分屏。
- 优化版本建议单独生成 two-pass Gaussian blur 条目，和此条对照。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

Gaussian Blur 是一个单 pass 视频高斯模糊示例。它对视频输入构建 11 点一维高斯核，再用二维嵌套循环做 121 次采样，并用鼠标横坐标分屏对比原图和模糊结果。适合作为“视频纹理输入”“屏幕空间卷积”“可分离模糊优化”的入门样本。

学习要点：
- 用 normpdf() 生成对称 kernel，比手写权重更容易调 sigma。
- 用 iMouse.x 做处理前后分屏，适合滤镜教学和调参。
- 单 pass 二维卷积便于理解，但应在性能版本里拆成横向/纵向两 pass。
- 对视频输入做滤镜时，先确认 sampler 的 vflip、wrap 和 frame timing。

练习方向：
- 第一阶段只显示原视频。确认 `iChannel0` 的 vflip、wrap、时间帧、采样坐标和鼠标分屏逻辑正常，排除黑场来自视频帧、鼠标位置或输入绑定，而不是 blur 算法本身。
- 第二阶段用 `normpdf()` 生成 11 点一维高斯核。输出 kernel 权重条形图、sigma、归一化系数 `Z` 和对称性检查，理解高斯权重为什么中心大、两边小，以及 sigma 如何改变模糊半径。
- 第三阶段实现 11x11 单 pass 二维卷积。逐步检查 `kernel[x]*kernel[y]` 权重、121 次采样位置和 `Z*Z` 归一化；用棋盘格、文字、视频帧三种输入测试边缘糊化和亮度是否保持。
- 第四阶段把同一个核拆成横向/纵向 two-pass 版本。比较采样次数从 121 降到约 22 后的性能、视觉一致性、边缘处理、缓存友好性和 shader pass 复杂度，理解高斯核可分离性的工程价值。
- 第五阶段扩展成 bloom。先做亮度阈值，只模糊高亮部分，再加入多级降采样/上采样，把它和普通全图 Gaussian blur 明确区分。记录 bloom 需要 HDR/阈值/合成，而不是简单模糊全画面。
- 最后在前端滤镜教学中保留鼠标前后分屏，并标注边界：它没有边缘保护、深度保护、运动向量或亮度选择时只是普通图像模糊；不是 DOF、bilateral blur 或完整 bloom。
- 增加 kernel 可视化面板。显示 sigma、11 点一维权重、二维外积权重热力图、归一化前后亮度，帮助读者把卷积核从代码变量变成图形。
- 做采样 footprint overlay。在视频帧上标出当前像素的 11x11 采样位置和权重大小，说明模糊不是魔法，而是周围像素加权平均。
- 建 single-pass/separable 对照。左侧 121 sample 单 pass，右侧 horizontal + vertical two pass，并列显示采样次数、视觉差异和性能预期。
- 做视频输入诊断。显示当前视频时间、帧亮度、vflip/wrap 设置、鼠标分屏位置和黑场判断，避免把暗帧误判成 shader 失败。
- 前端展示建议：提供原/模糊 split、kernel plot、sampling footprint、separable compare、bloom extension note 和视频输入诊断。

## 其他信息

### 可复用技巧

- 用 `normpdf()` 生成对称 kernel，比手写权重更容易调 sigma。
- 用 `iMouse.x` 做处理前后分屏，适合滤镜教学和调参。
- 单 pass 二维卷积便于理解，但应在性能版本里拆成横向/纵向两 pass。
- 对视频输入做滤镜时，先确认 sampler 的 `vflip`、`wrap` 和 frame timing。

### 局限

- 当前实现每像素 121 次采样，实时性能不如 separable blur。
- 没有边缘保护、深度保护或亮度阈值，因此只是普通图像模糊，不是 bloom。
- 缩略图黑场来自视频帧和交互状态，不能代表算法本身坏掉。
- Image pass 在 metadata 里没有显式 output id，但 Shadertoy 运行时仍是最终画面。

### 二次复查记录

这条是图像处理课程里的“先理解，再优化”样本。`normpdf` 根据 sigma 生成一维高斯权重，`mSize=11`、`kSize=5` 定义 11x11 邻域；主函数先构建对称 kernel 和归一化系数 `Z`，再用双层循环做 121 次视频纹理采样，权重为 `kernel[x]*kernel[y]`。数学上这是可分离核，但源码故意放在单 pass 中写清楚二维卷积。

交互上，`fragCoord.x < iMouse.x` 时显示原视频，否则显示 blur 结果，这种左右分屏非常适合滤镜教学。缩略图黑场不代表算法失效，而是视频帧和鼠标状态造成的信息不足。它的学习价值是连接视频输入、kernel 生成、二维卷积、归一化和交互对照。

手册中应把它作为 Gaussian blur 的基础解释，再明确工程优化：实际实时版本通常拆成 horizontal pass 和 vertical pass，把 121 次采样降到 22 次左右；如果做 bloom，还需要亮度阈值和多级降采样。这个样本是普通模糊，不是景深、不保护边缘、不做 HDR。

### 质量审计记录

审计结论：这是视频输入上的单 pass Gaussian blur 教学样本，重点是让读者看懂卷积核、归一化和分屏对照。它应放在 material.postprocess-color / 图像处理基础节点，而不是 bloom、DOF 或复杂后期。

教学拆解应从 `normpdf` 生成一维高斯核开始：`mSize=11` 和 `sigma=7.0` 得到 11 点权重，双层循环把 `kernel[x]*kernel[y]` 变成 11x11 二维采样，最后用 `Z*Z` 归一化。`fragCoord.x < iMouse.x` 的左右分屏能直接比较原视频和模糊结果。它非常适合引出 separable blur：同一个高斯核拆成横向/纵向两 pass 后，采样量可从 121 次降到约 22 次。

质量边界：当前缩略图黑场来自视频帧和鼠标状态，不代表算法不可用；它没有亮度阈值、多级降采样、深度保护或边缘保护。手册中应把它作为“普通 Gaussian blur 的清晰版本”，再单独讲工程优化版本。
