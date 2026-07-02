# Futuristic 3D circle

```yaml
id: WsG3D3
name: Futuristic 3D circle
author: jaszunio15
source_url: https://www.shadertoy.com/view/WsG3D3
local_folder: assets/love-top-1000/000176-WsG3D3-Futuristic_3D_circle
render_sample: artifacts/render-samples/WsG3D3-Futuristic_3D_circle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深色背景上的蓝色未来感圆形 HUD，中心像悬浮平台，周围有点阵、网格、虚线圆、旋转扇区和数据文本块。多级 blur 让 UI 有体积发光和焦外扩散感。

## 代码理解

六 pass。Buffer A 负责绘制原始 HUD，Common 提供 hash 和 3x3 blur。Buffer B/C/D 连续对上一层做 blur，Image 读取最后一层并 smoothstep 增强，所以最终是多级 glow pipeline。

Buffer A 并不是 raymarch 3D 物体，而是把相机 ray 投到多个不同高度的水平 plane。`raycastPlane` 得到各层 plane UV 后，分别画 `dottedGrid`、`lineGrid`、`dottedCircle`、`circle`、`dashedCircle`、`cutSector`、`writingsGrid` 等元素。相机围绕中心旋转并带俯仰/roll，多个 plane 高度略有差异，于是 2D HUD 元素有了透视层次。最后所有元素合成 `UI_COLOR * UIMerge`。

## 重写简介

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

## 可复用技巧

- 伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。
- HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。
- 多级 ping-pong blur 能把普通线框变成有体积感的 glow。
- 随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。

## 局限

- 多 buffer 只是做 blur 链，效果依赖 pass 顺序和分辨率。
- HUD 形态高度硬编码，通用编辑性不强。
- glow 没有 HDR 管线，只是多次模糊和 smoothstep 的视觉近似。
