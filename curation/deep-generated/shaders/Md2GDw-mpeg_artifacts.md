# mpeg artifacts

```yaml
id: Md2GDw
name: mpeg artifacts
author: kusma
source_url: https://www.shadertoy.com/view/Md2GDw
local_folder: assets/love-top-1000/000165-Md2GDw-mpeg_artifacts
render_sample: artifacts/render-samples/Md2GDw-mpeg_artifacts.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

历史本地截图同样是黑底，原因是原作依赖视频输入 `iChannel0` 和噪声纹理 `iChannel1`，旧预览没有正常拿到视频帧。当前索引层已识别 video 输入，仍需重新跑实际渲染确认。源码实际是视频 glitch/mpeg artifact 后处理。

## 代码理解

单 Image pass。代码先按 16x16 像素划分 block，得到 `block` id，再用 `block/64` 加时间 seed 去噪声纹理中取随机值。多个 `fract(iTime*...)` 形成时间阈值，控制某些帧、某些块、某些扫描线是否触发故障。

触发 block 故障时，RGB 三个通道会分别从偏移后的 `uv_r/uv_g/uv_b` 采样，产生色差和错位。有些块会丢失色彩，只保留灰度或绿色；有些横线会被染绿；还有一段逻辑用 scanline mask 交替保留 R/G/B，模拟视频编码坏块和压缩条纹。

这种实现不是 MPEG 解码模拟，而是把最容易被人识别的压缩故障特征拆成块随机、通道偏移、亮度丢失和横向线条几类视觉规则。

## 重写简介

一个视频故障后处理 shader。它用块级随机、通道错位、灰度/绿色污染和扫描线 mask，模拟 MPEG 压缩坏块和数字视频 glitch。

## 可复用技巧

- 压缩伪影适合以编码块为单位做随机，而不是对每个像素独立随机。
- RGB 通道采用不同 uv 偏移，可以低成本制造色散和画面撕裂。
- 多个时间阈值叠加能让故障“偶发”，比持续噪声更像真实视频问题。

## 局限

- 历史本地视频输入未正常出图，截图无法验证最终视觉；当前需要重渲染确认 video frame 上传。
- 这是风格化故障，不模拟真实 MPEG 编码流程、运动补偿或量化误差。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue 和 video 输入；静态 capability 为 `complete`。
- Pass / 输入：单 Image pass；`iChannel0` 是 `.ogv` video，`iChannel1` 是噪声/随机 texture。没有 sound、volume 或 mesh/model 资源。
- 源码确认：按 16x16 block 取 `uv_noise`，用 `fract(iTime*1236.0453)` 和 `fract(iTime*2236.0453)` 生成块/线故障阈值；触发后分别偏移 `uv_r/uv_g/uv_b`，再做灰度丢失、绿色线污染和 RGB scanline mask。
- 当前预览判断：黑屏说明视频帧没有上传或初始帧为空；shader 本身没有复杂依赖，重渲染时先确认 `iChannel0` 的 video frame 是否非黑。
- 后续动作：视频类样本需要保存一帧输入预览和一张处理后输出，方便前端区分“视频资源缺失”和“后处理效果失败”。

## 质量审计记录

审计结论：这是一个单 pass 视频 glitch/mpeg artifact 风格化后处理，依赖 video 输入和噪声纹理。它不是 MPEG 编码流程模拟，而是提取“块错误、通道错位、扫描线、绿色污染、灰度丢失”等视觉特征重新组合。

教学拆解应按编码块思路讲：先把屏幕划成 16x16 block，再用噪声纹理和时间阈值决定哪些块/线触发故障。触发后 RGB 通道分别偏移采样，局部再被灰度化、绿色化或扫描线 mask 处理，因此画面有数字压缩坏块的直观识别度。

质量边界：源码没有明确统一许可证；旧样张黑屏来自 video 输入缺失。手册中应强调它是美术化 glitch recipe，不包含真实运动补偿、DCT、量化或码率控制。
