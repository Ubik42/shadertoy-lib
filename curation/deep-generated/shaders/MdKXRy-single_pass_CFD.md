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
