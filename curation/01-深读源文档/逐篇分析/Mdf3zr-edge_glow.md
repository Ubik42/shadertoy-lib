# edge glow

```yaml
id: Mdf3zr
name: edge glow
author: jmk
source_url: https://www.shadertoy.com/view/Mdf3zr
local_folder: assets/love-top-1000/000165-Mdf3zr-edge_glow
render_sample: artifacts/render-samples/Mdf3zr-edge_glow.png
deep_status: reviewed_code_local_preview_issue
```

## 简介

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。

## 视觉理解

本地历史截图是黑底，只有播放器或画面边缘的少量 UI 亮度，不能代表原作。源码依赖 `iChannel0` 视频输入；没有有效视频帧时，Sobel 后处理只能处理黑画面或播放器边缘。读者应把它看成视频后处理技巧卡，而不是静态黑屏 shader。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，目标是对视频画面做 Sobel 边缘检测并叠加发光。全局 `d = sin(iTime*5)*.5 + 1.5` 控制采样核偏移，让边缘光随时间轻微呼吸。

`lookup` 用当前 uv 加上 `dx/dy*d` 偏移采样视频，把 RGB 转成 luma。`gx` 和 `gy` 是标准 3x3 Sobel 卷积，分别检测水平和垂直梯度。最终 `g = gx*gx + gy*gy`，`g2 = g*(sin(iTime)/2+.5)` 作为第二层动态强度，然后把 `vec4(0,g,g2,1)` 加到原视频颜色上，形成绿/青色边缘辉光。

注释提到使用平方后的梯度是为了掩盖视频噪声，避免弱纹理全部发光。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿。难度 2，定位：教程样本。

学习说明：

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。

学习要点：
- 这篇是单 pass 视频后处理，唯一核心输入是 `iChannel0` video；黑屏样张通常表示缺有效视频帧。
- `lookup` 对视频做偏移采样并转 luma，后续 Sobel 只处理亮度梯度，不处理颜色边缘。
- `gx/gy` 是标准 3x3 Sobel 卷积，`g = gx*gx + gy*gy` 用平方梯度压低弱噪声、突出强边缘。
- `d = sin(iTime*5)*.5+1.5` 让采样核半径轻微呼吸，增加动态感但不改变主画面结构。
- 最终把绿色/青色 edge glow 加回原视频；教学展示应使用 before/after 高对比视频帧。

练习方向：
- 第一阶段对静态图片或视频帧实现 luma Sobel，分别输出原图、luma、`gx`、`gy` 和 edge magnitude。先确认输入帧有效，否则后续所有边缘逻辑都会只处理黑屏。
- 第二阶段比较 `sqrt(gx^2+gy^2)`、`gx^2+gy^2` 和阈值版边缘，观察噪声抑制差异。平方梯度会压低弱纹理和视频噪声，更适合做 glow 源。
- 第三阶段给 Sobel 采样核半径接入时间，做轻微 breathing edge glow。核半径变化应很小，只增加呼吸感，不应让边缘位置明显游移。
- 第四阶段将边缘叠加到绿色、青色、白色三种通道方案，比较风格化强度。绿色/青色更像电子 HUD，白色更像普通锐化发光。
- 第五阶段加入强度 clamp、gamma/tonemap 或简单 bloom 之前/之后对照，观察 edge glow 如何与后处理链路互动。边缘发光很容易叠加过曝。
- 第六阶段做不同视频源测试：高对比舞台、低对比人像、快速运动画面、压缩噪声画面，记录 Sobel glow 的稳定性和噪声敏感度。
- 第七阶段为前端预览准备输入帧 + 输出帧对照，避免把缺视频黑屏误判为 shader 失败。
- 第八阶段明确这是单 pass video postprocess，算法不需要 warm-up；旧样张黑屏是视频帧缺失导致，不代表作品效果。
- 增加输入有效性检查。前端或调试版先显示 ch0 平均亮度、是否有视频帧、当前时间和第一帧缩略图，避免把资源缺失当成 Sobel 算法错误。
- 做 Sobel 方向可视化。把 `gx` 映射到红色、`gy` 映射到蓝色、magnitude 映射到亮度，帮助学习者区分水平/垂直边缘和最终 glow 源。
- 做噪声阈值实验。对比原始梯度、平方梯度、阈值后梯度、轻微模糊后梯度四版，记录压缩视频噪声、纹理细节和强边缘保留之间的取舍。
- 做后处理链路位置测试。把 edge glow 放在 tone mapping 前、tone mapping 后、bloom 前、bloom 后四个位置，观察发光强度和颜色是否被过度放大。
- 前端学习页建议强制展示 before/after 和 luma/edge/glow 三个中间层；这条的核心不是黑底截图，而是视频输入驱动的单 pass 后处理流程。

### 学习拆解与前端展示补充

- 这篇应作为单 pass 视频 Sobel edge glow 教学卡。前端必须显示视频输入有效性、原帧、luma、`gx`、`gy`、edge magnitude、glow 和最终输出。
- 黑屏样张应被标记为资源问题。前端可先显示 ch0 平均亮度、当前时间和第一帧缩略图，帮助用户区分视频缺失和 Sobel 算法失败。
- Sobel 细节要可调：采样核半径、平方梯度/开方梯度、阈值、绿色/青色/白色 glow、tone mapping 前后位置。每项都影响噪声和发光强度。
- 方向可视化也应提供：`gx` 红、`gy` 蓝、magnitude 白，帮助学习者理解水平/垂直边缘如何合成 glow 源。
- 前端展示建议：做成“Video Edge Glow 后处理实验台”，包含输入检查、Sobel 分层、噪声阈值实验、glow 颜色、后处理链路位置、before/after 和视频资源缺失告警。

## 其他信息

### 可复用技巧

- 对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。
- Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。
- 视频后处理 shader 的文档要记录输入类型，否则本地黑屏容易被误判为代码问题。

### 局限

- 历史截图缺少有效视频内容，前端展示时应配输入帧与输出帧对照。
- 只基于 luma 梯度，没有做阈值、方向色彩或时间滤波，适合轻量 demo。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是单 pass 视频后处理，不是 multi-pass 反馈案例；输入帧有效时算法立即可见。
- Pass / 状态结构：单 Image pass，无 buffer。`lookup` 对 video ch0 做偏移采样并转 luma；`gx/gy` 是标准 3x3 Sobel 卷积，`d = sin(iTime*5)*.5+1.5` 让采样核轻微呼吸；`g = gx*gx + gy*gy` 抑制弱视频噪声，`g2` 做动态第二层强度，最终把绿色/青色 edge glow 加回原视频。
- 资源判断：没有模型或外部贴图，唯一核心输入是 video ch0。历史黑屏应按“输入帧无效”理解。
- 展示建议：选择高对比视频帧导出 before/after；没有有效视频时只能看到背景黑或播放器边缘。
- 教学拆分：可拆成“Sobel luma edge glow”“squared gradient noise suppression”“single-pass video postprocess classification”三个条目。

### 质量审计记录

审计结论：这是一个单 pass 视频 Sobel edge glow 后处理，核心输入是 `iChannel0` video。它适合放在“视频纹理后处理”章节，用来讲最基础的 luma edge detect 和发光叠加。

教学拆解应从 `lookup` 开始：偏移采样视频并转 luma，然后用标准 3x3 Sobel 得到 `gx/gy`，用 `g = gx*gx + gy*gy` 强调强边缘并压低弱噪声，最后把绿色/青色发光加回原视频。`d = sin(iTime*5)*.5+1.5` 是轻量动态核半径，可解释为后处理呼吸感。

质量边界：源码没有明确统一许可证；旧样张黑屏是视频帧缺失导致，不应代表作品效果。前端文档应把 video 输入与 before/after 预览放在一起，否则用户会误以为 shader 本身坏了。
