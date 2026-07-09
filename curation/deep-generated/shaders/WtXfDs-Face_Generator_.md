# Face Generator

```yaml
id: WtXfDs
name: Face Generator
author: Pidhorskyi
source_url: https://www.shadertoy.com/view/WtXfDs
local_folder: assets/love-top-1000/000162-WtXfDs-Face_Generator_
render_sample: artifacts/render-samples/WtXfDs-Face_Generator_.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是一组 32x32 风格的人脸缩略图网格。每个格子的人脸不同，五官和肤色有变化，但分辨率很低，带有生成网络小模型的模糊和块状特征。

## 代码理解

多 pass，MIT。Image 注释直接说明这是训练在 FFHQ downsampled 到 32x32 上的 generator。网络结构是：32 维正态潜变量，dense 到 64，reshape 为 4x4x4，然后三次 2x upscale + 3x3 conv + leaky ReLU，最后 1x1 conv 输出 RGB。

Common 里放了通用卷积和所有权重。`conv2d(in_coord,b,w,upscale)` 对输入纹理做 3x3 采样，每次输出 4 个通道。`skip` 和 `_skip` 用当前层级 `l` 把屏幕切成许多小 tile：每个 tile 的有效区域是 `2^l` 大小，外加间隔；`g_coord` 是网格中第几张脸，`l_coord` 是该脸内部坐标。

Buffer B 是 dense 层。`gaussian_rand` 先用 hash 生成两个随机数，再按秒插值，并通过 `inv_error_function` 近似转为高斯分布。每个 tile 对应一个 32 维 z，随后归一化到固定长度。根据 `l_coord.x + 4*l_coord.y` 选择 16 组 dense 权重，把 z 映射到 4x4x4 特征图并做 leaky ReLU。

Buffer C 对 Buffer B 做第一层 2x 上采样卷积，层级从 4x4 到 8x8。Buffer D 对 Buffer C 做第二层，上到 16x16。Image pass 再对 Buffer D 做第三层，上到 32x32，并使用 `to_rgb` 和 `to_rgb_bias` 做最后的 1x1 RGB 输出。

最终 `fragCoord.y = iResolution.y - fragCoord.y` 翻转 y 轴，超出有效 tile 的区域输出灰色背景。由于每个 tile 的潜变量由 `g_coord` 和时间生成，画面会形成一整屏随时间缓慢变化的随机脸。

## 重写简介

一个把小型 FFHQ 生成器完整写进 GLSL 的 shader。它用多 pass 纹理保存中间特征图，将 32 维潜变量经过 dense、三层上采样卷积和 1x1 RGB 卷积，生成一格格 32x32 人脸。

## 可复用技巧

- 小神经网络可以拆成多个 buffer pass，把每层特征图写进纹理再给下一层读取。
- `skip` 式 tile 管理能在同一屏同时运行许多独立 latent sample。
- 用逆误差函数把 hash 均匀随机数近似映射到正态分布，适合 shader 内生成 latent。

## 局限

- 输出只有 32x32，人脸细节主要靠训练权重先验，放大后会明显模糊。
- 权重大量内嵌在 GLSL 常量数组中，可读性和手工维护成本都很高。

## 二次复查记录

这条应放进“Shader 内神经网络推理：多 pass 特征图、卷积权重与 latent 采样”章节。它是真正把一个小型生成器搬进 GLSL：Common 里有 `conv2d`、tile 管理、逆误差函数和所有权重；Buffer B/C/D/Image 分别承担 dense、8x8 conv、16x16 conv、32x32 conv 与最终 RGB 输出。

Buffer B 的教学价值很高。`gaussian_rand` 用 hash 生成均匀随机，再通过 `inv_error_function` 近似正态潜变量；每个 tile 由 `g_coord` 拥有独立 latent，`l_coord` 决定该 tile 内部 4x4 特征位置。随后 dense 权重把 32 维 z 映射到 4x4x4 特征图，并通过 leaky ReLU 激活。

后续 pass 用 `_skip/skip` 保持一屏多张脸的 tile 排布，`conv2d` 从前一层纹理读取 3x3 邻域并输出 4 通道特征，Image pass 再做最后的 1x1 `to_rgb`。手册中应把它作为“GPU shader 也能做小型神经网络推理”的系统案例，同时明确它是低分辨率模型展示，不是实时高质量人脸生成器。

## 后续复查重点

- 标签建议：neural shader、multi-pass inference、latent vector、conv2d、FFHQ 32x32、embedded weights、MIT。
- 手册中建议画出 `z -> dense -> 8x8 -> 16x16 -> 32x32 -> RGB` 的 pass 图。
- 前端可标注“多 pass + 大量权重常量”，用于解释加载和源码阅读成本。

## 质量审计记录

审计结论：这是 MIT 授权的 shader 内神经网络推理案例，真正把一个低分辨率人脸 generator 拆成多 pass 运行。它应归入系统/多 pass/神经网络推理，而不是普通程序纹理。

教学拆解应画出 pass 图：Buffer B 生成 32 维正态 latent 并 dense 到 4x4x4，Buffer C/D 分别上采样卷积到 8x8 与 16x16，Image pass 再上到 32x32 并做 1x1 RGB 输出。Common 里的 `conv2d`、`skip/_skip` tile 布局、`inv_error_function` 和内嵌权重是主要学习点。

质量边界：输出只有 32x32，权重常量巨大且不适合手工维护；这不是现代高质量生成模型部署方案。手册中应把它作为“GLSL 能否承载小型推理图”的系统案例。
