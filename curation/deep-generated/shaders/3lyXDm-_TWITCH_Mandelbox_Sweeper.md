# [TWITCH] Mandelbox Sweeper

```yaml
id: 3lyXDm
name: "[TWITCH] Mandelbox Sweeper"
author: evvvvil
source_url: https://www.shadertoy.com/view/3lyXDm
local_folder: assets/love-top-1000/000194-3lyXDm-_TWITCH_Mandelbox_Sweeper
render_sample: artifacts/render-samples/3lyXDm-_TWITCH_Mandelbox_Sweeper.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像高速穿过一座黑蓝色金属分形峡谷：前景是长条状结构向远方汇聚，右侧有金橙色发光分形核心，背景带天空和强烈逆光。画面有 live coding/demoscene 的压缩感，结构复杂但方向感很强。

## 代码理解

代码行数不多但高度压缩，函数名如 `mp`、`tr`、`fb`、`bo` 带有 live coding 风格。核心是 Mandelbox/mandelbulb 类分形距离场或密度场，`tr` 负责沿射线推进，`fb` 之类函数叠加发光、雾和后处理。标签中的 particles/beam/glow/starfield 与截图中的金色发光通道相符。

它的重点不是可维护架构，而是现场编码时用短函数快速搭出分形空间、体积发光和镜头速度感。

## 重写简介

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

## 可复用技巧

- Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。
- 短函数 live coding 风格能快速探索视觉，但后续整理要重命名。
- 逆光和高亮核心可以给复杂分形场景建立视觉焦点。
- 黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

## 局限

- 代码压缩明显，可读性低于教学型 shader。
- 视觉高度依赖镜头和曝光，静态截图只能覆盖一个片段。
- 语义类别混合了地形、分形、粒子和能量，不适合单标签归类。
