# Pretty Hip

```yaml
id: XsBfRW
name: Pretty Hip
author: Hadyn
source_url: https://www.shadertoy.com/view/XsBfRW
local_folder: assets/love-top-1000/000199-XsBfRW-Pretty_Hip
render_sample: artifacts/render-samples/XsBfRW-Pretty_Hip.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝白色的 2D 几何图案，中心最亮，外侧有重复菱形和方框层层扩散。画面像动效背景、音乐视觉元素或 CineShader 风格片头，不涉及 3D 光照。

## 代码理解

代码非常短。它把屏幕坐标按宽度归一化，绕中心旋转 45 度，再放大成 10x10 方格。`fract(pos)` 得到每个格子内坐标，`dist` 表示到最近格子边界的距离，`squareDist` 表示当前格子中心到整体中心的距离。

时间项 `edge = fract((iTime - squareDist*0.5)*0.25)*2` 让波从中心向外或从外向内推进。`value = fract(dist*2.0)` 形成方框线，再用 `step` 和 `smoothstep` 让不同距离的方框翻转明暗。最终在白色和浅蓝之间 mix，并把 alpha 设为 value 的一部分。

## 重写简介

一个极简 2D 菱形方格动效。它把屏幕旋转成 45 度网格，用格内边界距离生成方框线，再按每个格子到中心的距离延迟时间相位，形成蓝白菱形波纹向外扩散的图案。

## 可复用技巧

- `fract` 方格坐标加中心距离相位，能快速做可循环的网格波纹。
- 把正方形网格整体旋转 45 度，就能获得更强的图形设计感。
- 纯 2D 图案适合作为背景、mask、转场或视觉节拍素材。

## 局限

- 技术结构很单一，主要价值在图案构成和简洁性。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
