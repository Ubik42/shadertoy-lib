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

## 视觉判断

本地历史截图是黑底，只有播放器或画面边缘的少量 UI 亮度，不能代表原作。源码依赖 `iChannel0` 视频输入；当前 capability 报告已显示 video texture 可支持，但这个条目还需要用有效视频帧重新导出代表性样张。

## 代码理解

单 Image pass，目标是对视频画面做 Sobel 边缘检测并叠加发光。全局 `d = sin(iTime*5)*.5 + 1.5` 控制采样核偏移，让边缘光随时间轻微呼吸。

`lookup` 用当前 uv 加上 `dx/dy*d` 偏移采样视频，把 RGB 转成 luma。`gx` 和 `gy` 是标准 3x3 Sobel 卷积，分别检测水平和垂直梯度。最终 `g = gx*gx + gy*gy`，`g2 = g*(sin(iTime)/2+.5)` 作为第二层动态强度，然后把 `vec4(0,g,g2,1)` 加到原视频颜色上，形成绿/青色边缘辉光。

注释提到使用平方后的梯度是为了掩盖视频噪声，避免弱纹理全部发光。

## 重写简介

一个视频后处理边缘发光 shader。它对视频 luma 做 Sobel 梯度检测，再把梯度平方后的结果叠加到绿色和青色通道，形成动态 edge glow。

## 可复用技巧

- 对 noisy video 做 edge detect 时，梯度平方能压低弱噪声、突出强边缘。
- Sobel 核偏移可随时间轻微变化，让后处理有呼吸感但不改变主画面。
- 视频后处理 shader 的文档要记录输入类型，否则本地黑屏容易被误判为代码问题。

## 局限

- 历史截图缺少有效视频内容，视觉效果仍需用当前 video 支持能力重跑。
- 只基于 luma 梯度，没有做阈值、方向色彩或时间滤波，适合轻量 demo。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 video input 和历史 preview issue；原队列还把它误归到 multi-pass，需要确认 pass 结构和主题分类。
- Pass / 状态结构：单 Image pass，无 buffer。`lookup` 对 video ch0 做偏移采样并转 luma；`gx/gy` 是标准 3x3 Sobel 卷积，`d = sin(iTime*5)*.5+1.5` 让采样核轻微呼吸；`g = gx*gx + gy*gy` 抑制弱视频噪声，`g2` 做动态第二层强度，最终把绿色/青色 edge glow 加回原视频。
- 资源判断：没有模型或外部贴图，唯一核心输入是 video ch0。当前工程支持 video texture，历史黑屏应重跑验证。
- 当前预览问题：需要选高对比视频帧导出 before/after；没有有效视频时只能看到背景黑或播放器边缘。
- 后续排查动作：导出静态帧、运动帧和低对比帧三组结果；知识库拆“Sobel luma edge glow”“squared gradient noise suppression”“single-pass video postprocess classification”三个条目。

## 质量审计记录

审计结论：这是一个单 pass 视频 Sobel edge glow 后处理，核心输入是 `iChannel0` video。它适合放在“视频纹理后处理”章节，用来讲最基础的 luma edge detect 和发光叠加。

教学拆解应从 `lookup` 开始：偏移采样视频并转 luma，然后用标准 3x3 Sobel 得到 `gx/gy`，用 `g = gx*gx + gy*gy` 强调强边缘并压低弱噪声，最后把绿色/青色发光加回原视频。`d = sin(iTime*5)*.5+1.5` 是轻量动态核半径，可解释为后处理呼吸感。

质量边界：源码没有明确统一许可证；旧样张黑屏是视频帧缺失导致，不应代表作品效果。前端文档应把 video 输入与 before/after 预览放在一起，否则用户会误以为 shader 本身坏了。
