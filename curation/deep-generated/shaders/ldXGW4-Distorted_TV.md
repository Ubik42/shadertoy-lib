# Distorted TV

```yaml
id: ldXGW4
name: Distorted TV
author: ehj1
source_url: https://www.shadertoy.com/view/ldXGW4
local_folder: assets/love-top-1000/000156-ldXGW4-Distorted_TV
render_sample: artifacts/render-samples/ldXGW4-Distorted_TV.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗色电视噪声/故障画面：整体偏黑，横向细线、底部静电、轻微竖向滚动和 RGB 偏移都很明显。这是后处理失真 shader，不是黑屏。

## 代码理解

单 Image pass，描述也明确是 horizontal wiggle distortion、static、vertical movement、scanlines 和 RGB offset 的组合。开头一组 `vertJerkOpt`、`bottomStaticOpt`、`scalinesOpt` 等开关可以分别关闭效果。

噪声基础来自 Ashima 2D simplex noise。`staticV(uv)` 用多组 `snoise` 控制静电高度、强度和阈值，再对 x/y 和时间构造高频 noise，返回一条条随机静电亮度。主函数会在 `uv.y` 附近三个采样行累积 static，形成底部/局部横向雪花。

垂直失真由多个时间噪声触发：`vertMovementOn` 控制连续向上/向下滚动，`vertJerk` 与 `vertJerk2` 叠加突发跳帧，最终 `y=mod(uv.y+yOffset,1)`。水平失真由 `fuzzOffset` 和 `largeFuzzOffset` 组成，分别是细密水平抖动和大尺度行偏移。

最终分别采样红、绿、蓝三个通道：red 使用 `uv.x+xOffset-0.01`，green 居中，blue 使用 `uv.x+xOffset+0.01`，再加 static。最后用 `sin(uv.y*800)*0.04` 减掉扫描线亮度。

## 重写简介

一个电视故障后处理 shader。它用 2D simplex noise 驱动竖向滚动、突发跳帧、横向行抖动和静电噪声，再对 RGB 通道使用不同 x 偏移，并叠加高频 scanlines。

## 可复用技巧

- TV glitch 可拆成可开关的 vertical jerk、movement、static、scanline、RGB offset 和 horizontal fuzz。
- RGB 分通道采样偏移是最直接的色散/老电视错位效果。
- 行级噪声适合用 `snoise(time, uv.y*freq)` 构造。
- 静电可对邻近几行加权采样，避免单行太薄。

## 局限

- 依赖 `iChannel0` 输入；输入本身暗时输出也会偏暗。
- 没有模拟 CRT 曲面、磷光衰减或真实模拟信号链。
- 参数全是硬编码 float，缺少运行时 UI。

## 二次复查记录

这条应放进“图像后处理故障：TV static、vertical jerk、RGB offset 与 scanline”章节。它是模块化后处理，不是场景 shader。开头一组 `vertJerkOpt`、`vertMovementOpt`、`bottomStaticOpt`、`scalinesOpt` 等开关让每个故障层可以单独启停，适合教学拆解。

`staticV` 使用 Ashima simplex noise 生成静电高度、强度和阈值，主函数在当前 uv.y 附近多行累积静电，形成横向雪花。垂直方向由 `vertMovementOn`、`vertJerk`、`vertJerk2` 决定 `yOffset`，再 `mod` 到 0..1；水平方向由行相关 `fuzzOffset` 和 `largeFuzzOffset` 共同生成。

最后的老电视感来自分通道采样：red/green/blue 用不同 x 偏移读取 `iChannel0`，再减去 `sin(uv.y*800)` scanline。手册中应把它作为“故障后处理由多个简单偏移/噪声层叠成”的案例，而不是 CRT 物理模拟。

## 后续复查重点

- 标签建议：TV glitch、static noise、vertical jerk、RGB offset、scanline、postprocess。
- 手册中建议逐层截图或说明：原图、x fuzz、y jerk、static、RGB split、scanline。
- 前端可标注“依赖 iChannel0 输入图像”，避免空输入时误判为黑屏。

## 质量审计记录

审计结论：这是一个 video 输入依赖的 TV glitch 后处理案例，源码没有明确统一许可证。它的价值在模块化分解老电视故障，而不是模拟完整 CRT 信号链。

教学拆解应逐层讲开关：vertical movement/jerk 改 yOffset，horizontal fuzz 做行偏移，staticV 生成横向雪花，RGB 三通道错位采样制造色散，scanline 再压暗高频横线。每层都可以单独观察，适合做后处理拆解。

质量边界：依赖有效 `iChannel0` 视频/图像；没有曲面 CRT、磷光衰减或模拟电路模型。手册中应把它放在 image/video postprocess，而不是场景渲染。
