# single pass CFD

```yaml
id: MdKXRy
name: single pass CFD
author: flockaroo
source_url: https://www.shadertoy.com/view/MdKXRy
local_folder: assets/love-top-1000/000194-MdKXRy-single_pass_CFD
render_sample: artifacts/render-samples/MdKXRy-single_pass_CFD.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图几乎是整块纯蓝色，只能确认 shader 正常输出画布，不能确认流体细节。结合原描述和代码看，它需要 buffer 自反馈、初始化图像和可能的按键触发；截图很可能停在未初始化或早期状态。

## 代码理解

结构是 Buffer A 自反馈加 Image 显示。Buffer A 从上一帧、两张纹理和键盘输入取样，`init` 负责初始化场，`getRot`、`getRand4`、`randS` 等函数构造旋转/随机扰动。原描述说 self-advection purely rotational，因此不需要 divergence-free step；这说明它用旋转场近似保持不可压缩，而不是完整压力投影 CFD。

Image pass 只读取 Buffer A 显示结果。要获得可信截图，应按原描述按 `i` 初始化，等待反馈场积累，再重新采样。

## 重写简介

一个单 buffer 自反馈的流体/CFD 实验。它用旋转式自平流更新纹理状态，避免显式 divergence-free pressure step，再由 image pass 显示流场；当前本地截图未能触发有效初始状态，需要交互初始化后复查。

## 可复用技巧

- 旋转式 advection 可作为简化流体的低成本替代方案。
- 自反馈 buffer 适合保存速度/密度一类随时间演化的状态。
- 初始化逻辑要明确暴露给使用者，否则截图会停在空场。
- 对 simulation shader，文档必须记录初始帧、按键和等待时间。

## 局限

- 当前 render sample 不可信，只能作为预览受限记录。
- 需要键盘 `i` 初始化和多帧积累，静态自动截图容易失败。
- 算法是近似 CFD，不包含完整压力求解步骤。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_preview_limited`、keyboard 初始化、多 pass/self feedback 和流体模拟技术价值；当前蓝屏截图不能代表稳定流场。
- Pass / 状态结构：Buffer A 是唯一模拟状态，读取自身上一帧、两张 2D 噪声/初始化纹理和 keyboard；`init` 在 `iFrame<=4` 或 `KEY_I` 时重置场，`getRot` 用邻域速度叉积估算旋转，`randS/getRand4` 做随机采样，主循环用多尺度旋转式 self-advection 更新状态。Image pass 只读取 Buffer A 显示。
- 资源判断：没有模型资源；ch1/ch2 是噪声/初始化类 2D 纹理，ch0 是反馈 buffer，ch3 是 keyboard。核心资产是随时间演化的 buffer state。
- 当前预览问题：离线截图没有按 `i` 初始化和等待足够 feedback 帧，容易输出接近纯蓝的早期场；它需要交互/settle 才能看出涡旋细节。
- 后续排查动作：预览器为 simulation 类增加按键注入和 settle 帧数；知识库拆“旋转式自平流”“无 pressure projection 的近似不可压缩”“feedback buffer 初始化协议”三个学习点。
