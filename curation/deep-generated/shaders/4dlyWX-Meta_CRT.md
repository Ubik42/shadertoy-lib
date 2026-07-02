# Meta CRT

```yaml
id: 4dlyWX
name: Meta CRT
author: P_Malin
source_url: https://www.shadertoy.com/view/4dlyWX
local_folder: assets/love-top-1000/000400-4dlyWX-Meta_CRT
render_sample: artifacts/render-samples/4dlyWX-Meta_CRT.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏。这个 shader 的 pass 结构非常复杂，默认批量环境可能没有正确驱动内部 BASIC/屏幕模拟、TAA 历史和场景输出，因此当前截图不能代表原作。

## 代码理解

这是一个超大型 CRT/复古电脑/后处理实验。Buffer A 是简化 BASIC/命令行状态机：有 `init_screen`、`parse`、`print`、`list`、`run/goto` 等，使用纹理 texel 作为内存和屏幕字符。Buffer B 渲染低分辨率屏幕图像，包含 C64/Spectrum 风格 loader、字体、像素地址、attribute 地址和屏幕像素读取。

Buffer C 是三维 CRT 电视场景：SDF 电视外壳、屏幕材质、环境光、雾、flare、scanline、RGB pixel matrix、interference noise 和 `SampleScreen`。Buffer D 做 TAA；Image pass 叠加 DOF、motion blur、tonemap 和 vignette。Cube pass 把 LDR cubemap 转成 HDR 过滤环境。

## 重写简介

一个把复古电脑屏幕、CRT 材质和电影级后处理打包在 Shadertoy 里的工程样本。它先模拟文本屏幕和 BASIC 状态，再把屏幕贴到三维 CRT 电视上，通过 scanline、RGB 子像素、干扰噪声、景深、运动模糊和 TAA 表现真实老式显示器质感。

## 可复用技巧

- Texel 可以当内存，实现命令行/文本屏幕状态机。
- CRT 质感不只是 scanline，还包括 RGB 子像素矩阵、干扰、屏幕曲面、玻璃和环境光。
- 复杂后处理链应分 pass：屏幕内容、三维场景、TAA、最终 tonemap。

## 局限

- 当前本地截图失败，需要单独调试初始化和多 pass 历史状态。
- 代码量巨大，应拆成 CRT 材质、屏幕模拟、TAA/DOF 三类独立文档继续分析。
- 不适合作为普通“CRT filter”简单样本，它更像完整小系统。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；多 Pass 历史、keyboard 输入、cubemap 预处理和 TAA/DOF 状态都会影响截图是否出画。
- Pass / 状态结构：Buffer A 是 C64/BASIC 风格屏幕内存和命令解析状态；Buffer B 生成低分辨率屏幕内容；Buffer C 把屏幕采样到三维 CRT 电视 SDF 场景，并输出颜色/深度；Buffer D 做 TAA 历史融合；Image 做景深、运动模糊、tonemap 和暗角；Cube A 把 LDR cubemap 转成 HDR 环境。
- 资源判断：没有外部模型资源；电视机外壳、屏幕曲率、RGB 子像素、scanline、环境反射都由代码和 cubemap/纹理输入组合。当前元数据里 cubemap 路径有 `/media/a//media/previz/...` 形式，需要单独核对资源解析。
- 当前预览问题：黑屏更像初始化/历史 buffer 或 cubemap 输入链路未就绪，不代表源码视觉目标缺失。
- 后续排查动作：先固定 Buffer B 屏幕内容和 Cube A 输出，再单独渲染 Buffer C 的 CRT 场景，最后开启 Buffer D/Image 后处理；学习文档拆成“文本屏幕内存”“CRT 材质”“TAA/DOF 后处理”三页。
